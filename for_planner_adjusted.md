You've hit on a very important point about flexibility and future-proofing! Making `Runtime` accessible or responsive to multiple agents (or their event streams) rather than being solely "Executor-centric" is indeed a more robust long-term design.

**Why a more flexible Runtime interaction is better:**

1.  **Single Agent Operation:** As you said, if you want to run *only* the Planner (and it needs to execute commands), it shouldn't be forced to delegate to a non-existent or inactive Executor just to interact with the `Runtime`.
2.  **Agent Capabilities:** Different agents might naturally need `Runtime` access. For example, a "CodeWriterAgent" might write files and run linters, while an "InformationGathererAgent" might use `curl` or browse. Forcing all such actions through one Executor could become a bottleneck or an awkward abstraction.
3.  **Decentralization:** A more decentralized approach to `Runtime` interaction aligns better with a multi-agent philosophy where agents have more autonomy over their required tools.

**The Challenge of `Runtime` with Multiple Event Streams:**

The core issue is that `Runtime` (specifically `DockerRuntime` in its current form) subscribes to *one* `EventStream` to listen for executable actions (`CmdRunAction`, `FileWriteAction`, etc.).

**Solution: `Runtime` listens to multiple streams OR a unified "action bus".**

Let's explore how to adjust the previous plan. The simplest modification for now, without introducing a completely new "action bus" abstraction, is to make `Runtime` subscribe to the event streams of *all* core agents that might need to execute actions.

**Adjustments to Phase 2 Plan (Focusing on Runtime Interaction):**

**I. `openhands/server/session/agent_session.py` (`AgentSession`):**

*   **`_create_runtime()` method:**
    *   This method will still be responsible for creating the single `Runtime` instance.
    *   **Crucial Change:** Instead of passing a single `event_stream_for_runtime`, the `Runtime` itself will need to be modified to accept a *list* of event streams to subscribe to, or have a method to add subscriptions post-initialization.

**II. `openhands/runtime/base.py` (`Runtime` class):**

*   **`__init__()` method:**
    *   Change `event_stream: EventStream` to `event_streams: list[EventStream]`.
    *   Inside `__init__`, iterate through `event_streams` and subscribe to each one:
        ```python
        self.event_streams = event_streams # Store the list
        for i, stream in enumerate(self.event_streams):
            # Ensure a unique callback_id for each subscription if the Runtime instance is the same
            # The sid of the runtime is already unique per session. We need unique subscription ID within that runtime.
            subscription_id = f"{self.sid}-runtime_sub_to_{stream.agent_name or f'stream{i}'}"
            stream.subscribe(
                EventStreamSubscriber.RUNTIME, 
                self.on_event, # The same on_event handler can process actions from any subscribed stream
                subscription_id 
            )
        ```
    *   Alternatively, add a method `add_event_stream_subscription(self, stream: EventStream)`.
*   **`on_event(self, event: Event)`:** This method remains largely the same. It will now receive events from any of an N number of streams it's subscribed to. The source of the event (which stream it came from) isn't directly available in the `event` object itself in the current design, but the `event.id` and `event.source` are. The critical part is that the observation resulting from the action needs to be published back to the *correct originating agent's event stream*.

**III. `openhands/runtime/impl/docker/docker_runtime.py` (`DockerRuntime`):**

*   Update its `__init__` to accept `event_streams: list[EventStream]` and pass it to `super().__init__()`.

**IV. `AgentSession._create_runtime()` (Detailed Change):**

```python
# In openhands/server/session/agent_session.py

async def _create_runtime(
    self,
    runtime_name: str,
    config: AppConfig,
    # agent: Agent, # We might not need a single 'agent' for runtime if it serves multiple
    # Instead, pass the list of streams it should listen to.
    # The plugins might need to be a consolidated list from all agents that might use the runtime,
    # or the runtime needs to be flexible enough. For now, let's assume executor_agent's plugins are sufficient.
    executor_agent_for_plugins: Agent, # Agent whose plugins are used for runtime setup
    streams_for_runtime: list[EventStream], 
    git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
    selected_repository: str | None = None,
    selected_branch: str | None = None,
) -> bool:
    if self.runtime is not None:
        raise RuntimeError('Runtime already created')
    
    self.logger.info(f"Creating runtime, subscribing to event streams for agents: {[s.agent_name for s in streams_for_runtime]}")

    provider_handler = ProviderHandler(
        provider_tokens=git_provider_tokens or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({}))
    )
    env_vars = await provider_handler.get_env_vars(expose_secrets=True)

    self.runtime = DockerRuntime( 
        config=config,
        event_streams=streams_for_runtime, # MODIFIED: Pass list of streams
        user_id=self.user_id,
        sid=self.sid, 
        plugins=executor_agent_for_plugins.sandbox_plugins, # Use a representative agent for plugins
        status_callback=self._status_callback,
        headless_mode=False, 
        attach_to_existing=False,
        env_vars=env_vars,
    )
    
    try:
        await self.runtime.connect()
        # Cloning repo and setup script are session-level, not agent-specific to runtime
        if selected_repository and git_provider_tokens:
            await call_sync_from_async(
                self.runtime.clone_repo,
                git_provider_tokens,
                selected_repository,
                selected_branch,
            )
            await call_sync_from_async(self.runtime.maybe_run_setup_script)
        return True
    # ... (rest of the error handling) ...
```

**V. `AgentSession.start()` (Caller of `_create_runtime`):**

```python
# In openhands/server/session/agent_session.py (inside start method)

# ...
            # 1. Initialize Runtime (subscribes to both Planner and Executor streams)
            t_runtime_start = time.perf_counter()
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                executor_agent_for_plugins=executor_agent, # executor_agent's plugins for runtime setup
                streams_for_runtime=[self.planner_event_stream, self.executor_event_stream], # MODIFIED
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
            )
# ...
```

**VI. `Runtime._handle_action()` - Directing Observations Back:**

This is the trickiest part of this adjustment. When `Runtime` executes an action (e.g., `CmdRunAction`) that came from `planner_event_stream`, the resulting `CmdOutputObservation` must go back into `planner_event_stream`. If it came from `executor_event_stream`, it goes back there.

The `event` object processed by `Runtime.on_event` and then `Runtime._handle_action` doesn't inherently know *which specific stream instance* it was pulled from if the `Runtime` is subscribed to multiple via the same `on_event` callback method.

**Solutions for Observation Routing:**

1.  **Modify `Event` to carry its `EventStream` reference (Complex):**
    *   When an event is put onto a queue by an `EventStream`, embed a reference to that stream instance (or its `agent_name`) within the event.
    *   `Runtime._handle_action` would then use this reference to publish the observation. This is a significant change to the `Event` lifecycle.

2.  **Modify `EventStream.subscribe` and `Runtime.on_event` (More Feasible):**
    *   When `Runtime` subscribes to an `EventStream`, the stream could wrap the callback:
        ```python
        # In EventStream.subscribe
        # original_callback = callback 
        # def wrapped_callback(event: Event):
        #     event._originating_stream_agent_name = self.agent_name # Inject agent_name of this stream
        #     original_callback(event)
        # pool.submit(wrapped_callback, event) 
        ```
        Then `Runtime.on_event` would receive an event that has `_originating_stream_agent_name` (or similar).
    *   `Runtime._handle_action` would then use `event._originating_stream_agent_name` to find the correct `EventStream` instance from `self.event_streams` (which it now stores) and add the observation there.
        ```python
        # In Runtime._handle_action
        # ...
        # observation._cause = event.id
        # observation.tool_call_metadata = event.tool_call_metadata
        #
        # originating_agent_name = getattr(event, '_originating_stream_agent_name', None)
        # target_stream = None
        # if originating_agent_name:
        #     for stream in self.event_streams:
        #         if stream.agent_name == originating_agent_name:
        #             target_stream = stream
        #             break
        #
        # if target_stream:
        #     target_stream.add_event(observation, source)
        # else:
        #     # Fallback or error: perhaps add to a default stream or log an error
        #     self.logger.error(f"Could not determine originating stream for event id {event.id}, observation not published correctly.")
        #     # self.event_streams[0].add_event(observation, source) # Example: fallback to first stream
        ```

    *   **Simpler Variation for `Runtime._handle_action`:**
        If the `event_stream` passed to `AgentController` is the one that controller's agent *emits actions on*, then we can assume that any action arriving at the `Runtime` should have its observation go back to the *same stream that the original action's AgentController is using for its agent*.
        This means the `AgentController` that *generated* the `Action` already knows which stream to listen on for the `Observation`.
        The `Runtime` adds the `Observation` to the stream of the agent that *caused* the action. How does Runtime know this?
        The `event.source` is `EventSource.AGENT`. The `AgentController` adds events with `source=EventSource.AGENT`.
        This doesn't directly tell `Runtime` which agent *instance's* stream to use.

        **Let's refine Solution 2 (Modifying `EventStream.subscribe` and `Runtime.on_event`) as it seems most viable without overhauling `Event`):**

        *   **In `EventStream.subscribe(..., callback, callback_id)`:**
            When `pool.submit(callback, event)` happens, the `callback` is `Runtime.on_event`.
            We need `Runtime.on_event` to know *which* stream triggered it.
            We can use `functools.partial` to wrap `Runtime.on_event`.
            ```python
            # In EventStream._process_queue
            # ...
            # callback = callbacks[callback_id] # This is Runtime.on_event
            # stream_agent_name = self.agent_name # Agent name of THIS stream instance
            # wrapped_callback = functools.partial(callback, _originating_stream_agent_name=stream_agent_name)
            # future = pool.submit(wrapped_callback, event)
            # ...
            ```
        *   **In `Runtime.on_event(self, event: Event, _originating_stream_agent_name: str | None = None)`:**
            The `_originating_stream_agent_name` is now directly available.
        *   **In `Runtime._handle_action(self, event: Event, _originating_stream_agent_name: str | None = None)`:**
            Pass `_originating_stream_agent_name` through.
            When adding the observation:
            ```python
            # In Runtime._handle_action
            # ...
            # source = event.source if event.source else EventSource.AGENT # This source is about WHO initiated the action
            #
            # target_stream_for_observation = None
            # if _originating_stream_agent_name:
            #     for stream_instance in self.event_streams: # self.event_streams is the list of streams Runtime listens to
            #         if stream_instance.agent_name == _originating_stream_agent_name:
            #             target_stream_for_observation = stream_instance
            #             break
            #
            # if target_stream_for_observation:
            #     target_stream_for_observation.add_event(observation, EventSource.ENVIRONMENT) # Observations from runtime are from ENVIRONMENT
            # else:
            #     self.logger.error(f"Runtime: Could not find originating stream '{_originating_stream_agent_name}' to publish observation for event {event.id}.")
            #     # Fallback: maybe publish to the first stream or a default? Or raise error?
            #     # For now, let's assume this is an error if no stream is found.
            ```

This routing of observations is the most critical new complexity introduced by Runtime listening to multiple streams.

**Summary of Adjustments:**

1.  `Runtime.__init__` takes `list[EventStream]`.
2.  `Runtime` subscribes to each of these streams.
3.  `EventStream` (when calling a subscriber's callback like `Runtime.on_event`) will use `functools.partial` to pass its own `agent_name` to the callback.
4.  `Runtime.on_event` and `Runtime._handle_action` will receive this `_originating_stream_agent_name`.
5.  `Runtime._handle_action` uses `_originating_stream_agent_name` to find the correct `EventStream` instance from its list (`self.event_streams`) to publish the resulting `Observation`.
6.  `AgentSession._create_runtime` will be called with `streams_for_runtime=[self.planner_event_stream, self.executor_event_stream]`.
7.  `AgentSession._create_security_analyzer` can now also subscribe to multiple streams if needed, or we make it subscribe to `planner_event_stream` and `executor_event_stream` separately (requiring `SecurityAnalyzer` to handle multiple stream inputs or instantiate it twice). For simplicity in this step, let's keep `SecurityAnalyzer` listening to `executor_event_stream` as decided previously, as that's where direct environment-interacting actions will come from. If Planner starts emitting executable actions directly, this decision needs revisit.

This makes the `Runtime` more universally available. The other parts of the Phase 2 plan (new delegation actions/observations, controller logic for them) would remain the same.

Yes, you are right. This revised approach for `Runtime` interaction is more flexible and scalable.

Let's proceed with these adjustments. I will start by modifying `Runtime` and `EventStream` to support this multi-stream subscription and correct observation routing. Then, I'll adjust `AgentSession`'s `_create_runtime` call.

**Files to be modified for this Runtime adjustment:**

1.  `openhands/runtime/base.py` (`Runtime`)
2.  `openhands/runtime/impl/docker/docker_runtime.py` (`DockerRuntime`) - (minor, just constructor signature)
3.  `openhands/events/stream.py` (`EventStream`)
4.  `openhands/server/session/agent_session.py` (`AgentSession`)

After these are done, the rest of the Phase 2 plan (inter-core agent delegation logic in controllers, etc.) can build on this more flexible runtime.Okay, you're right to reconsider the "Executor-centric" approach for `Runtime` access. Making `Runtime` more broadly accessible or responsive to multiple agents offers greater flexibility, especially for scenarios where:

1.  You want to run a single agent (e.g., Planner) that might need to execute commands directly without delegating.
2.  Future agents, beyond just an "Executor," might need direct runtime access for their specific tasks (e.g., a "CodeExecutionAgent", "FileManagementAgent").

Let's adjust the plan to reflect this. The main challenge is how the `Runtime` (which is a single instance per session) handles actions from multiple agents and ensures observations go back to the correct originating agent's event stream.

**Revised Approach for Runtime Interaction:**

Instead of `Runtime` subscribing to only one agent's stream, it will subscribe to the event streams of *all* core agents that are expected to perform executable actions.

**Key Changes:**

1.  **`openhands/runtime/base.py` (`Runtime` class):**
    *   **`__init__`:**
        *   Modify the constructor to accept `event_streams: list[EventStream]` instead of a single `event_stream`.
        *   Store this list as `self.event_streams`.
        *   In the constructor, iterate through `self.event_streams` and subscribe `self.on_event` to each stream. It's crucial that each subscription has a unique `callback_id` if the `Runtime` instance is the same object being subscribed multiple times (e.g., `f"{self.sid}-runtime_sub_to_{stream.agent_name or f'stream{i}'}"`).
    *   **`on_event(self, event: Event, _originating_stream_agent_name: str | None = None)`:**
        *   This method will now be called by any of the subscribed streams. We need a way to know *which* stream an event came from to route the observation correctly. The `_originating_stream_agent_name` parameter will be key.
    *   **`_handle_action(self, event: Action, _originating_stream_agent_name: str | None = None)`:**
        *   This method will also receive `_originating_stream_agent_name`.
        *   When an `Observation` is created, it must be added to the `EventStream` corresponding to `_originating_stream_agent_name`. The `Runtime` will need to iterate through its `self.event_streams` list to find the matching stream.

2.  **`openhands/runtime/impl/docker/docker_runtime.py` (`DockerRuntime` class):**
    *   Update its `__init__` to accept `event_streams: list[EventStream]` and pass it to `super().__init__()`.

3.  **`openhands/events/stream.py` (`EventStream` class):**
    *   **`_process_queue()`:** When a callback (like `Runtime.on_event`) is submitted to the `ThreadPoolExecutor`, we need to inject information about which stream (`self`) is making the call. We can use `functools.partial` for this:
        ```python
        # Inside EventStream._process_queue loop
        # callback is, e.g., Runtime.on_event
        # stream_agent_name = self.agent_name 
        # wrapped_callback = functools.partial(callback, _originating_stream_agent_name=stream_agent_name)
        # future = pool.submit(wrapped_callback, event) 
        ```
        This means `Runtime.on_event` will receive the `_originating_stream_agent_name` as a keyword argument.

4.  **`openhands/server/session/agent_session.py` (`AgentSession` class):**
    *   **`_create_runtime()` method:**
        *   It will now be called with a list of event streams that the `Runtime` should listen to. For instance: `streams_for_runtime=[self.planner_event_stream, self.executor_event_stream]`.
        *   The `agent` argument (used for plugins) could be a "primary" executor agent, or plugin requirements might need to be aggregated if multiple agents contribute different plugins. For now, let's assume `executor_agent.sandbox_plugins` is sufficient.
    *   **`_create_security_analyzer()` method:**
        *   Similarly, if `SecurityAnalyzer` needs to monitor actions from multiple agents, it would also need to subscribe to multiple streams or have its `on_event` adapted. For now, let's keep it simple: if its primary concern is executable actions, and those can now come from Planner or Executor, it should subscribe to both `planner_event_stream` and `executor_event_stream`. This implies `SecurityAnalyzer` also needs to be adapted like `Runtime` to handle events from multiple streams and know their origin.
        *   **Decision for this step:** Let `SecurityAnalyzer` subscribe to both `planner_event_stream` and `executor_event_stream`. It will also need the `_originating_stream_agent_name` logic if its responses need to be routed. However, `SecurityAnalyzer` typically doesn't emit observations back to the agent's specific stream in the same way `Runtime` does; it might raise exceptions or log. So, simply subscribing it to multiple streams might be enough, and its `on_event` might not need the `_originating_stream_agent_name`. *Let's assume for now it doesn't need to route responses back and can just process events.*

**Impact:**

*   **Flexibility:** Planner can now directly issue `CmdRunAction` (or other executable actions) on its own event stream, and `Runtime` will pick it up. Executor can do the same on its stream.
*   **Observation Routing:** This is the most complex new piece. `Runtime` needs to be careful about putting the `Observation` back onto the *correct* agent's stream.
*   **Security Analyzer:** If it needs to act on events from multiple agents, its subscription logic needs to be updated.

**Let's proceed with these modifications.** I'll start with `Runtime` and `EventStream`, then `AgentSession`.

**Step 1: Modify `openhands/runtime/base.py` and `openhands/runtime/impl/docker/docker_runtime.py`**
**Step 2: Modify `openhands/events/stream.py`**
**Step 3: Modify `openhands/server/session/agent_session.py` (for `_create_runtime` and potentially `_create_security_analyzer`)**

This is a good refinement. Your intuition about runtime flexibility is spot on for a growing multi-agent system.

```python
# /* FILE STATUS: COMPLETE
#  * Path: openhands/runtime/base.py
#  * Action: REPLACE
#  */
import asyncio
import atexit
import copy
import functools # Required for partial
import json
import os
import random
import shutil
import string
import tempfile
from abc import abstractmethod
from pathlib import Path
from types import MappingProxyType
from typing import Callable, cast, List # Added List

import httpx
from pydantic import SecretStr

from openhands.core.config import AppConfig, SandboxConfig
from openhands.core.exceptions import AgentRuntimeDisconnectedError
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventSource, EventStream, EventStreamSubscriber
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.event import Event
from openhands.events.observation import (
    AgentThinkObservation,
    CmdOutputObservation,
    ErrorObservation,
    FileReadObservation,
    NullObservation,
    Observation,
    UserRejectObservation,
)
from openhands.events.serialization.action import ACTION_TYPE_TO_CLASS
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderHandler,
    ProviderType,
)
from openhands.microagent import (
    BaseMicroAgent,
    load_microagents_from_dir,
)
from openhands.runtime.plugins import (
    JupyterRequirement,
    PluginRequirement,
    VSCodeRequirement,
)
from openhands.runtime.utils.edit import FileEditRuntimeMixin
from openhands.utils.async_utils import (
    GENERAL_TIMEOUT,
    call_async_from_sync,
    call_sync_from_async,
)

STATUS_MESSAGES = {
    'STATUS$STARTING_RUNTIME': 'Starting runtime...',
    'STATUS$STARTING_CONTAINER': 'Starting container...',
    'STATUS$PREPARING_CONTAINER': 'Preparing container...',
    'STATUS$CONTAINER_STARTED': 'Container started.',
    'STATUS$WAITING_FOR_CLIENT': 'Waiting for client...',
    'STATUS$SETTING_UP_WORKSPACE': 'Setting up workspace...',
}


def _default_env_vars(sandbox_config: SandboxConfig) -> dict[str, str]:
    ret = {}
    for key in os.environ:
        if key.startswith('SANDBOX_ENV_'):
            sandbox_key = key.removeprefix('SANDBOX_ENV_')
            ret[sandbox_key] = os.environ[key]
    if sandbox_config.enable_auto_lint:
        ret['ENABLE_AUTO_LINT'] = 'true'
    return ret


class Runtime(FileEditRuntimeMixin):
    """The runtime is how the agent interacts with the external environment.
    This includes a bash sandbox, a browser, and filesystem interactions.

    sid is the session id, which is used to identify the current user session.
    """

    sid: str
    config: AppConfig
    initial_env_vars: dict[str, str]
    attach_to_existing: bool
    status_callback: Callable | None
    event_streams: List[EventStream] # MODIFIED: To hold multiple event streams

    def __init__(
        self,
        config: AppConfig,
        event_streams: List[EventStream], # MODIFIED: Takes a list of event streams
        user_id: str | None, # user_id can be None
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = False,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
    ):
        self.sid = sid
        self.event_streams = event_streams # Store the list
        
        # Subscribe to each event stream
        for i, stream in enumerate(self.event_streams):
            # The callback_id for subscription needs to be unique for this Runtime instance
            # across all streams it subscribes to, if the same method (`self.on_event`) is used.
            # The agent_name in the stream can make it unique.
            subscription_id = f"{self.sid}-runtime_sub_to_{stream.agent_name or f'stream{i}'}"
            logger.info(f"Runtime subscribing to stream: {stream.agent_name or f'stream{i}'} with subscription_id: {subscription_id}")
            stream.subscribe(
                EventStreamSubscriber.RUNTIME, 
                self.on_event, # self.on_event will need to handle _originating_stream_agent_name
                subscription_id 
            )

        self.plugins = (
            copy.deepcopy(plugins) if plugins is not None and len(plugins) > 0 else []
        )
        if not headless_mode: # Assuming headless_mode is passed correctly
            self.plugins.append(VSCodeRequirement())

        self.status_callback = status_callback
        self.attach_to_existing = attach_to_existing

        self.config = copy.deepcopy(config)
        atexit.register(self.close)

        self.initial_env_vars = _default_env_vars(config.sandbox)
        if env_vars is not None:
            self.initial_env_vars.update(env_vars)

        self.provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens
            or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({})),
        )
        # Assuming get_env_vars is synchronous or wrapped appropriately if it's async
        # For safety, if it might be async, it should be awaited by the caller.
        # Here, assuming it's effectively sync as called from __init__.
        raw_env_vars: dict[str, str] = call_async_from_sync(
             self.provider_handler.get_env_vars, GENERAL_TIMEOUT, True, None, False
        ) # Defaulting to not get latest here, can be refreshed later
        self.initial_env_vars.update(raw_env_vars)


        self._vscode_enabled = any(
            isinstance(plugin, VSCodeRequirement) for plugin in self.plugins
        )

        FileEditRuntimeMixin.__init__(
            self, enable_llm_editor=config.get_agent_config_by_name("PlannerAgent").codeact_enable_llm_editor # Example: Use Planner's config
        )

        self.user_id = user_id
        self.prev_token: SecretStr | None = None

    def setup_initial_env(self) -> None:
        if self.attach_to_existing:
            return
        logger.debug(f'Adding env vars: {list(self.initial_env_vars.keys())}') # Log keys only
        self.add_env_vars(self.initial_env_vars)
        if self.config.sandbox.runtime_startup_env_vars:
            self.add_env_vars(self.config.sandbox.runtime_startup_env_vars)

    def close(self) -> None:
        # Unsubscribe from all event streams
        for i, stream in enumerate(self.event_streams):
            subscription_id = f"{self.sid}-runtime_sub_to_{stream.agent_name or f'stream{i}'}"
            try:
                stream.unsubscribe(EventStreamSubscriber.RUNTIME, subscription_id)
                logger.info(f"Runtime unsubscribed from stream: {stream.agent_name or f'stream{i}'}")
            except ValueError: # May happen if already unsubscribed or callback_id mismatch
                logger.warning(f"Could not unsubscribe runtime from stream {stream.agent_name or f'stream{i}'} (subscription_id: {subscription_id}), already unsubscribed or not found.")
        pass # DockerRuntime has more specific close logic for containers

    @classmethod
    async def delete(cls, conversation_id: str) -> None:
        pass

    def log(self, level: str, message: str) -> None:
        message = f'[runtime {self.sid}] {message}'
        getattr(logger, level)(message, stacklevel=2)

    def send_status_message(self, message_id: str):
        if self.status_callback:
            msg = STATUS_MESSAGES.get(message_id, '')
            self.status_callback('info', message_id, msg)

    def send_error_message(self, message_id: str, message: str):
        if self.status_callback:
            self.status_callback('error', message_id, message)

    def add_env_vars(self, env_vars: dict[str, str]) -> None:
        env_vars_upper = {key.upper(): value for key, value in env_vars.items()}

        if any(isinstance(plugin, JupyterRequirement) for plugin in self.plugins):
            code = 'import os\n'
            for key, value in env_vars_upper.items():
                code += f'os.environ["{key}"] = {json.dumps(value)}\n'
            self.run_ipython(IPythonRunCellAction(code)) # Assumes run_ipython is available
            logger.debug(f'Added env vars to IPython: {list(env_vars_upper.keys())}')

        cmd = ''
        bashrc_cmd = ''
        for key, value in env_vars_upper.items():
            cmd += f'export {key}={json.dumps(value)}; '
            bashrc_cmd += f'grep -q "^export {key}=" ~/.bashrc || echo "export {key}={json.dumps(value)}" >> ~/.bashrc; '
        
        if cmd:
            cmd = cmd.strip()
            logger.debug(f'Adding env vars to bash: {list(env_vars_upper.keys())}')
            obs_run = self.run(CmdRunAction(cmd)) # Assumes run is available
            if not isinstance(obs_run, CmdOutputObservation) or obs_run.exit_code != 0:
                # Log sensitive info only at higher debug levels if necessary
                logger.error(f'Failed to add env vars to environment: {obs_run.content if obs_run else "No observation"}')
                # Not raising an error here to allow other setup, but logging it.

        if bashrc_cmd:
            bashrc_cmd = bashrc_cmd.strip()
            logger.debug(f'Adding env vars to .bashrc: {list(env_vars_upper.keys())}')
            obs_bashrc = self.run(CmdRunAction(bashrc_cmd))
            if not isinstance(obs_bashrc, CmdOutputObservation) or obs_bashrc.exit_code != 0:
                logger.error(f'Failed to add env vars to .bashrc: {obs_bashrc.content if obs_bashrc else "No observation"}')


    def on_event(self, event: Event, _originating_stream_agent_name: str | None = None) -> None:
        # _originating_stream_agent_name is injected by EventStream using functools.partial
        if isinstance(event, Action):
            # Pass _originating_stream_agent_name to _handle_action
            asyncio.get_event_loop().run_until_complete(
                self._handle_action(event, _originating_stream_agent_name)
            )


    async def _export_latest_git_provider_tokens(self, event: Action) -> None:
        if not self.user_id: # Only for user-specific sessions where tokens might change
            return

        providers_called = ProviderHandler.check_cmd_action_for_provider_token_ref(event)
        if not providers_called:
            return

        self.log('info', f'Potentially refreshing provider tokens for runtime: {self.sid} due to action: {type(event).__name__}')
        
        # Get the primary event stream (e.g., planner's) for setting secrets.
        # This is a simplification; a more robust system might require agent-specific secret management.
        primary_event_stream = self.event_streams[0] if self.event_streams else None
        if not primary_event_stream:
            self.log('error', "No primary event stream found for updating provider token secrets.")
            return

        env_vars = await self.provider_handler.get_env_vars(
            providers=providers_called, expose_secrets=False, get_latest=True
        )

        if not env_vars:
            self.log('info', "No new provider tokens to export.")
            return
            
        # Example for GitHub, extend if other providers are used
        if ProviderType.GITHUB in env_vars:
            raw_token = env_vars[ProviderType.GITHUB].get_secret_value()
            if not self.prev_token or self.prev_token.get_secret_value() != raw_token:
                self.log('info', f'Updating GitHub token in runtime {self.sid}. New token length: {len(raw_token)}')
                self.prev_token = SecretStr(raw_token)
            else:
                self.log('debug', 'GitHub token in runtime is current.')


        try:
            # Secrets should be set on the stream associated with the agent that might use them,
            # or broadcast if all agents share the same secret scope.
            # For now, setting on the primary_event_stream.
            await self.provider_handler.set_event_stream_secrets(
                primary_event_stream, env_vars=env_vars
            )
            self.add_env_vars(self.provider_handler.expose_env_vars(env_vars))
            self.log('info', f"Successfully exported latest provider tokens to runtime and primary event stream.")
        except Exception as e:
            self.log('warning', f'Failed to export latest provider tokens to runtime: {self.sid}, {e}', exc_info=True)


    async def _handle_action(self, event: Action, _originating_stream_agent_name: str | None = None) -> None:
        if event.timeout is None:
            event.set_hard_timeout(self.config.sandbox.timeout, blocking=False)
        assert event.timeout is not None
        
        observation: Observation | None = None
        try:
            # Ensure provider tokens are up-to-date before running the action
            await self._export_latest_git_provider_tokens(event)
            
            # run_action is synchronous, wrap with call_sync_from_async
            observation = await call_sync_from_async(self.run_action, event)

        except Exception as e:
            err_id = ''
            if isinstance(e, httpx.NetworkError) or isinstance(e, AgentRuntimeDisconnectedError):
                err_id = 'STATUS$ERROR_RUNTIME_DISCONNECTED'
            error_message = f'{type(e).__name__}: {str(e)}'
            self.log('error', f'Unexpected error while running action: {error_message} from agent stream: {_originating_stream_agent_name}')
            self.log('error', f'Problematic action: {str(event)}')
            self.send_error_message(err_id, error_message) # This goes to UI via session's status_callback
            
            # Create an ErrorObservation to send back to the originating agent's stream
            observation = ErrorObservation(content=f"Runtime error executing action: {error_message}")
            # No return here, we want to publish the error observation

        if observation is None: # Should not happen if error case creates an ErrorObservation
            observation = ErrorObservation(content="Runtime failed to produce an observation.")

        observation._cause = event.id
        observation.tool_call_metadata = event.tool_call_metadata

        if isinstance(observation, NullObservation):
            return # Don't add null observations

        # Find the originating stream to publish the observation
        target_stream_for_observation: EventStream | None = None
        if _originating_stream_agent_name:
            for stream_instance in self.event_streams:
                if stream_instance.agent_name == _originating_stream_agent_name:
                    target_stream_for_observation = stream_instance
                    break
        
        if target_stream_for_observation:
            # Observations from runtime are from ENVIRONMENT source
            target_stream_for_observation.add_event(observation, EventSource.ENVIRONMENT)
            logger.debug(f"Runtime published observation {type(observation).__name__} to stream for agent: {_originating_stream_agent_name}")
        else:
            self.log('error', f"Runtime: Could not find originating stream '{_originating_stream_agent_name}' to publish observation for event {event.id}. Observation not published to specific agent stream.")
            # Fallback: if no specific stream, maybe a default or log. Critical not to lose observations.
            # For now, if this happens, it's a logic error in routing.
            # Consider adding to a default stream if one exists, e.g., self.event_streams[0]
            # if self.event_streams:
            #    self.event_streams[0].add_event(observation, EventSource.ENVIRONMENT)
            #    self.log('warning', f"Observation for event {event.id} published to default stream: {self.event_streams[0].agent_name}")


    def clone_repo(
        self,
        git_provider_tokens: PROVIDER_TOKEN_TYPE,
        selected_repository: str,
        selected_branch: str | None,
    ) -> str:
        # This method is usually called once at session setup, so it doesn't need routing logic.
        # It uses self.run() which will internally use the correct stream if it were to emit events.
        # However, clone_repo itself doesn't emit events to the agent streams.
        if (
            ProviderType.GITHUB not in git_provider_tokens
            or not git_provider_tokens[ProviderType.GITHUB].token
            or not selected_repository
        ):
            raise ValueError(
                'github_token and selected_repository must be provided to clone a repository'
            )

        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$SETTING_UP_WORKSPACE', 'Setting up workspace...'
            )

        github_token: SecretStr = git_provider_tokens[ProviderType.GITHUB].token
        # Ensure token is string for command construction
        token_value = github_token.get_secret_value() if github_token else ""
        if not token_value:
             raise ValueError("GitHub token value is missing.")

        url = f'https://{token_value}@github.com/{selected_repository}.git'
        dir_name = selected_repository.split('/')[-1]

        random_str = ''.join(random.choices(string.ascii_lowercase + string.digits, k=8))
        openhands_workspace_branch = f'openhands-workspace-{random_str}'

        clone_command = f'git clone {url} {dir_name}'
        checkout_command = (
            f'git checkout {selected_branch}'
            if selected_branch
            else f'git checkout -b {openhands_workspace_branch}'
        )

        action = CmdRunAction(
            command=f'{clone_command} && cd {dir_name} && {checkout_command}',
        )
        self.log('info', f'Cloning repo: {selected_repository}')
        obs = self.run_action(action) # run_action will handle observation routing if it were needed for this specific action
        if isinstance(obs, ErrorObservation) or (isinstance(obs, CmdOutputObservation) and obs.exit_code != 0):
            error_content = obs.content if obs else "Unknown error during repo clone."
            self.log('error', f"Failed to clone repository {selected_repository}: {error_content}")
            raise RuntimeError(f"Failed to clone repository: {error_content}")
        return dir_name


    def maybe_run_setup_script(self):
        setup_script = '.openhands/setup.sh'
        read_obs = self.read(FileReadAction(path=setup_script))
        if isinstance(read_obs, ErrorObservation):
            self.log('info', f"No setup script found at {setup_script} or failed to read it.")
            return

        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$SETTING_UP_WORKSPACE', 'Running setup script...'
            )

        action = CmdRunAction(command=f'chmod +x {setup_script} && {setup_script}') # Changed source to direct execution
        obs = self.run_action(action)
        if isinstance(obs, CmdOutputObservation) and obs.exit_code != 0:
            self.log('error', f'Setup script failed: {obs.content}')
        elif isinstance(obs, ErrorObservation):
            self.log('error', f'Error running setup script: {obs.content}')
        else:
            self.log('info', f"Successfully executed setup script: {setup_script}")


    def get_microagents_from_selected_repo(
        self, selected_repository: str | None
    ) -> list[BaseMicroAgent]:
        loaded_microagents: list[BaseMicroAgent] = []
        workspace_root = Path(self.config.workspace_mount_path_in_sandbox)
        microagents_dir_name = '.openhands/microagents'
        
        repo_root = None
        paths_to_check = []

        if selected_repository:
            repo_name = selected_repository.split('/')[-1]
            repo_root = workspace_root / repo_name
            paths_to_check.append(repo_root / microagents_dir_name)
        paths_to_check.append(workspace_root / microagents_dir_name) # Check workspace root as fallback or primary

        legacy_instruction_file_name = '.openhands_instructions'
        # Check for legacy .openhands_instructions first in repo, then in workspace
        instruction_obs = None
        if repo_root:
            instruction_obs = self.read(FileReadAction(path=str(repo_root / legacy_instruction_file_name)))
        if not isinstance(instruction_obs, FileReadObservation): # If not found in repo or no repo
             instruction_obs = self.read(FileReadAction(path=str(workspace_root / legacy_instruction_file_name)))

        if isinstance(instruction_obs, FileReadObservation):
            self.log('info', f'{legacy_instruction_file_name} microagent loaded.')
            loaded_microagents.append(
                BaseMicroAgent.load(path=legacy_instruction_file_name, file_content=instruction_obs.content)
            )
        
        microagents_found_in_dir = False
        for microagents_path_in_sandbox in paths_to_check:
            self.log('info', f'Checking for microagents in {microagents_path_in_sandbox}')
            # Use list_files to check if the directory exists and has content.
            # This is more reliable than trying to copy and handling errors if dir is empty/missing.
            try:
                files_in_dir = self.list_files(str(microagents_path_in_sandbox))
                if not files_in_dir:
                    self.log('info', f'No files found in microagent directory: {microagents_path_in_sandbox}')
                    continue # Try next path
            except Exception: # list_files might raise if path doesn't exist depending on implementation
                self.log('info', f'Microagent directory not found or error listing: {microagents_path_in_sandbox}')
                continue

            self.log('info', f'Found microagents at {microagents_path_in_sandbox}. Attempting to load.')
            zip_path = self.copy_from(str(microagents_path_in_sandbox)) # This zips the directory
            microagent_local_temp_folder = tempfile.mkdtemp()

            try:
                with ZipFile(zip_path, 'r') as zip_file:
                    zip_file.extractall(microagent_local_temp_folder)
                
                repo_agents, knowledge_agents, task_agents = load_microagents_from_dir(microagent_local_temp_folder)
                self.log('info', f'Loaded {len(repo_agents)} repo, {len(knowledge_agents)} knowledge, {len(task_agents)} task agents from {microagents_path_in_sandbox}')
                loaded_microagents.extend(repo_agents.values())
                loaded_microagents.extend(knowledge_agents.values())
                loaded_microagents.extend(task_agents.values())
                microagents_found_in_dir = True
                break # Found and loaded, no need to check other paths

            except Exception as e:
                self.log('error', f"Error processing microagents from {microagents_path_in_sandbox} (local path: {zip_path}): {e}", exc_info=True)
            finally:
                if zip_path.exists():
                    zip_path.unlink()
                shutil.rmtree(microagent_local_temp_folder)
        
        if not microagents_found_in_dir and not any(ma.name == legacy_instruction_file_name for ma in loaded_microagents):
            self.log('info', 'No microagents or legacy instructions file found in repository or workspace.')
            
        return loaded_microagents


    def run_action(self, action: Action) -> Observation:
        if not action.runnable:
            if isinstance(action, AgentThinkAction):
                return AgentThinkObservation('Your thought has been logged.')
            return NullObservation('')
        if (
            hasattr(action, 'confirmation_state')
            and action.confirmation_state == ActionConfirmationStatus.AWAITING_CONFIRMATION
        ):
            return NullObservation('')
        
        action_type = getattr(action, 'action', None) # Safely get action type
        if action_type not in ACTION_TYPE_TO_CLASS:
            return ErrorObservation(f'Action type {action_type} does not exist or is not defined for the action.')
        if not hasattr(self, action_type): # Check if self (the Runtime instance) has a method for this action
            return ErrorObservation(
                f'Action {action_type} is not supported in the current runtime.'
            )
        if getattr(action, 'confirmation_state', None) == ActionConfirmationStatus.REJECTED:
            return UserRejectObservation('Action has been rejected by the user! Waiting for further user input.')
        
        # Execute the action by calling the method named after the action_type
        observation = getattr(self, action_type)(action)
        return observation

    def __enter__(self) -> 'Runtime':
        return self

    def __exit__(self, exc_type, exc_value, traceback) -> None:
        self.close()

    @abstractmethod
    async def connect(self) -> None:
        pass

    @abstractmethod
    def run(self, action: CmdRunAction) -> Observation:
        pass

    @abstractmethod
    def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        pass

    @abstractmethod
    def read(self, action: FileReadAction) -> Observation:
        pass

    @abstractmethod
    def write(self, action: FileWriteAction) -> Observation:
        pass

    @abstractmethod
    def browse(self, action: BrowseURLAction) -> Observation:
        pass

    @abstractmethod
    def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
        pass

    @abstractmethod
    def copy_to(self, host_src: str, sandbox_dest: str, recursive: bool = False):
        raise NotImplementedError

    @abstractmethod
    def list_files(self, path: str | None = None) -> list[str]:
        raise NotImplementedError

    @abstractmethod
    def copy_from(self, path: str) -> Path:
        raise NotImplementedError

    @property
    def vscode_enabled(self) -> bool:
        return self._vscode_enabled

    @property
    def vscode_url(self) -> str | None:
        raise NotImplementedError

    @property
    def web_hosts(self) -> dict[str, int]:
        return {}

    @property
    def additional_agent_instructions(self) -> str:
        return ''

```

```python
# /* FILE STATUS: COMPLETE
#  * Path: openhands/runtime/impl/docker/docker_runtime.py
#  * Action: REPLACE
#  */
from functools import lru_cache
from typing import Callable, List # Added List
from uuid import UUID

import docker
import httpx
import tenacity
from docker.models.containers import Container

from openhands.core.config import AppConfig
from openhands.core.exceptions import (
    AgentRuntimeDisconnectedError,
    AgentRuntimeNotFoundError,
)
from openhands.core.logger import DEBUG, DEBUG_RUNTIME # Keep these
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventStream # Keep this (type hint for list)
from openhands.runtime.base import Runtime # Import base Runtime
from openhands.runtime.builder import DockerRuntimeBuilder
from openhands.runtime.impl.action_execution.action_execution_client import (
    ActionExecutionClient,
)
from openhands.runtime.impl.docker.containers import stop_all_containers
from openhands.runtime.plugins import PluginRequirement
from openhands.runtime.utils import find_available_tcp_port
from openhands.runtime.utils.command import get_action_execution_server_startup_command
from openhands.runtime.utils.log_streamer import LogStreamer
from openhands.runtime.utils.runtime_build import build_runtime_image
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.shutdown_listener import add_shutdown_listener
from openhands.utils.tenacity_stop import stop_if_should_exit

CONTAINER_NAME_PREFIX = 'openhands-runtime-'

EXECUTION_SERVER_PORT_RANGE = (30000, 39999)
VSCODE_PORT_RANGE = (40000, 49999)
APP_PORT_RANGE_1 = (50000, 54999)
APP_PORT_RANGE_2 = (55000, 59999)


def _is_retryable_wait_until_alive_error(exception):
    if isinstance(exception, tenacity.RetryError):
        cause = exception.last_attempt.exception()
        return _is_retryable_wait_until_alive_error(cause)

    return isinstance(
        exception, (ConnectionError, httpx.NetworkError, httpx.RemoteProtocolError)
    )


class DockerRuntime(ActionExecutionClient, Runtime): # Inherit from Runtime
    _shutdown_listener_id: UUID | None = None

    def __init__(
        self,
        config: AppConfig,
        event_streams: List[EventStream], # MODIFIED: Takes a list of event streams
        user_id: str | None, # user_id can be None
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = True, # Default to True for DockerRuntime if not specified
    ):
        if not DockerRuntime._shutdown_listener_id:
            DockerRuntime._shutdown_listener_id = add_shutdown_listener(
                lambda: stop_all_containers(CONTAINER_NAME_PREFIX)
            )

        # Initialize Runtime base class first (handles event_streams subscription)
        Runtime.__init__(self, 
            config=config, 
            event_streams=event_streams, 
            user_id=user_id, 
            sid=sid, 
            plugins=plugins, 
            env_vars=env_vars, 
            status_callback=status_callback, 
            attach_to_existing=attach_to_existing, 
            headless_mode=headless_mode
            # git_provider_tokens are handled by Runtime's __init__ if passed through
        )
        
        # Initialize ActionExecutionClient specific parts
        ActionExecutionClient.__init__(self, 
            config=config, 
            # event_stream param for ActionExecutionClient is not directly used for subscription
            # as Runtime base class handles this now. We can pass the primary stream if needed,
            # or None if its internal usage is minimal.
            event_stream=event_streams[0] if event_streams else None,
            user_id=user_id, 
            sid=sid, 
            plugins=plugins, 
            env_vars=env_vars, 
            status_callback=status_callback, 
            attach_to_existing=attach_to_existing, 
            headless_mode=headless_mode
        )


        self._runtime_initialized: bool = False
        # self.status_callback is already set by Runtime base

        self._host_port = -1
        self._container_port = -1
        self._vscode_port = -1
        self._app_ports: list[int] = []

        self.docker_client: docker.DockerClient = self._init_docker_client()
        # self.api_url will be set after port finding in _init_container
        # self.api_url = f'{self.config.sandbox.local_runtime_url}:{self._container_port}' 
                                                                    # (Placeholder, set later)

        self.base_container_image = self.config.sandbox.base_container_image
        self.runtime_container_image = self.config.sandbox.runtime_container_image
        self.container_name = CONTAINER_NAME_PREFIX + sid
        self.container: Container | None = None

        self.runtime_builder = DockerRuntimeBuilder(self.docker_client)
        self.log_streamer: LogStreamer | None = None

        # Logging for extra deps is already in Runtime base if self.config is accessible there
        if self.config.sandbox.runtime_extra_deps: # Access self.config from Runtime base
            self.log(
                'debug',
                f'Installing extra user-provided dependencies in the runtime image: {self.config.sandbox.runtime_extra_deps}',
            )

    def _get_action_execution_server_host(self):
        # This should be correctly set after _init_container or _attach_to_container
        if self._host_port == -1 : # Check if port is initialized
             self.log('warning', '_get_action_execution_server_host called before port initialization. API URL might be incorrect.')
        return f'{self.config.sandbox.local_runtime_url}:{self._host_port}'


    async def connect(self):
        # self.send_status_message('STATUS$STARTING_RUNTIME') # Handled by session
        try:
            await call_sync_from_async(self._attach_to_container)
        except docker.errors.NotFound as e:
            if self.attach_to_existing:
                self.log('error', f'Container {self.container_name} not found.')
                raise AgentRuntimeDisconnectedError(f"Container {self.container_name} not found during attach.") from e
            
            if self.runtime_container_image is None:
                if self.base_container_image is None:
                    raise ValueError('Neither runtime_container_image nor base_container_image is set in config.')
                self.send_status_message('STATUS$STARTING_CONTAINER') # UI status
                self.runtime_container_image = build_runtime_image(
                    self.base_container_image,
                    self.runtime_builder,
                    platform=self.config.sandbox.platform,
                    extra_deps=self.config.sandbox.runtime_extra_deps,
                    force_rebuild=self.config.sandbox.force_rebuild_runtime,
                    extra_build_args=self.config.sandbox.runtime_extra_build_args,
                )

            self.log('info', f'Starting runtime with image: {self.runtime_container_image}')
            await call_sync_from_async(self._init_container)
            self.log('info', f'Container started: {self.container_name}. VSCode URL: {self.vscode_url}')

        if DEBUG_RUNTIME and self.container: # Ensure container is not None
            self.log_streamer = LogStreamer(self.container, self.log)
        else:
            self.log_streamer = None

        if not self.attach_to_existing:
            self.log('info', f'Waiting for client to become ready at {self._get_action_execution_server_host()}...')
            self.send_status_message('STATUS$WAITING_FOR_CLIENT')

        await call_sync_from_async(self._wait_until_alive)

        if not self.attach_to_existing:
            self.log('info', 'Runtime is ready.')
            await call_sync_from_async(self.setup_initial_env) # From Runtime base

        self.log('debug', f'Container initialized with plugins: {[plugin.name for plugin in self.plugins]}. VSCode URL: {self.vscode_url}')
        if not self.attach_to_existing:
            self.send_status_message(' ') # Clear status
        self._runtime_initialized = True


    @staticmethod
    @lru_cache(maxsize=1)
    def _init_docker_client() -> docker.DockerClient:
        try:
            return docker.from_env()
        except Exception as ex:
            logger.error('Launch docker client failed. Docker might not be running or installed.', exc_info=True)
            raise ex

    def _init_container(self):
        self.send_status_message('STATUS$PREPARING_CONTAINER')
        self._host_port = self._find_available_port(EXECUTION_SERVER_PORT_RANGE)
        self._container_port = self._host_port # In Docker, container port can be same as host if not remapped
        
        if self.vscode_enabled: # Check if VSCode is actually enabled via plugins
            self._vscode_port = self._find_available_port(VSCODE_PORT_RANGE)
        else:
            self._vscode_port = -1 # Explicitly set to -1 if not enabled

        self._app_ports = [
            self._find_available_port(APP_PORT_RANGE_1),
            self._find_available_port(APP_PORT_RANGE_2),
        ]
        # self.api_url is not used by DockerRuntime directly for ActionExecutionClient calls,
        # as it uses self._get_action_execution_server_host() which constructs it.
        # Set it for logging/informational purposes.
        # self.api_url = f'{self.config.sandbox.local_runtime_url}:{self._host_port}'


        use_host_network = self.config.sandbox.use_host_network
        network_mode: str | None = 'host' if use_host_network else None
        port_mapping: dict[str, list[dict[str, str]]] | None = None

        if not use_host_network:
            port_mapping = {
                f'{self._container_port}/tcp': [{'HostPort': str(self._host_port), 'HostIp': self.config.sandbox.runtime_binding_address}]
            }
            if self.vscode_enabled and self._vscode_port != -1:
                port_mapping[f'{self._vscode_port}/tcp'] = [{'HostPort': str(self._vscode_port), 'HostIp': self.config.sandbox.runtime_binding_address}]
            for port in self._app_ports:
                port_mapping[f'{port}/tcp'] = [{'HostPort': str(port), 'HostIp': self.config.sandbox.runtime_binding_address}]
        else:
            self.log('warning', 'Using host network mode. Ensure Docker host networking is correctly configured.')


        environment = {
            'PORT': str(self._container_port), # Action Execution Server uses PORT
            'PYTHONUNBUFFERED': "1",
        }
        if self.vscode_enabled and self._vscode_port != -1:
            environment['VSCODE_PORT'] = str(self._vscode_port)
        if self.config.debug or DEBUG:
            environment['DEBUG'] = 'true'
        environment.update(self.config.sandbox.runtime_startup_env_vars)

        # User-specific workspace path logic (ensure it's robust)
        base_workspace_path = Path(self.config.workspace_base_path) # Host path
        user_specific_part = Path(self.user_id, self.sid) if self.user_id else Path(self.sid)
        host_workspace_path = base_workspace_path / user_specific_part
        
        try:
            host_workspace_path.mkdir(parents=True, exist_ok=True)
            if not host_workspace_path.is_dir():
                raise RuntimeError(f"Failed to create or access host workspace directory: {host_workspace_path}")
        except Exception as e:
            self.log('error', f'Failed to create host workspace at {host_workspace_path}: {e}', exc_info=True)
            # Fallback or error handling: Using a generic session-based path in a central writable location
            fallback_workspace_root = Path(tempfile.gettempdir()) / "openhands_workspaces"
            host_workspace_path = fallback_workspace_root / self.sid
            host_workspace_path.mkdir(parents=True, exist_ok=True)
            self.log('warning', f'Falling back to temporary workspace: {host_workspace_path}')

        volumes = {
            str(host_workspace_path): {
                'bind': self.config.workspace_mount_path_in_sandbox, # e.g., /workspace
                'mode': 'rw',
            }
        }

        command = get_action_execution_server_startup_command(
            server_port=self._container_port, # Server inside container listens on this
            plugins=self.plugins,
            app_config=self.config,
        )

        try:
            self.container = self.docker_client.containers.run(
                self.runtime_container_image,
                command=command,
                network_mode=network_mode,
                ports=port_mapping,
                working_dir='/openhands/code/', 
                name=self.container_name,
                detach=True,
                environment=environment,
                volumes=volumes,
                device_requests=(
                    [docker.types.DeviceRequest(capabilities=[['gpu']], count=-1)]
                    if self.config.sandbox.enable_gpu
                    else None
                ),
                **(self.config.sandbox.docker_runtime_kwargs or {}),
            )
            self.log('debug', f'Container started. Host port: {self._host_port}, VSCode host port: {self._vscode_port if self.vscode_enabled else "N/A"}')
            self.send_status_message('STATUS$CONTAINER_STARTED')
        except docker.errors.APIError as e:
            if '409' in str(e): # Conflict
                self.log('warning', f'Container {self.container_name} already exists. Removing and retrying...')
                try:
                    existing_container = self.docker_client.containers.get(self.container_name)
                    existing_container.remove(force=True)
                except docker.errors.NotFound:
                    pass # Already gone
                except Exception as remove_exc:
                    self.log('error', f"Error removing existing container {self.container_name}: {remove_exc}")
                    raise e # Re-raise original APIError if removal fails critically
                return self._init_container() # Retry
            else:
                self.log('error', f'Docker APIError starting container {self.container_name}: {e}', exc_info=True)
                raise
        except Exception as e:
            self.log('error', f'Unexpected error starting container {self.container_name}: {e}', exc_info=True)
            self.close() # Attempt cleanup
            raise


    def _attach_to_container(self):
        self.container = self.docker_client.containers.get(self.container_name)
        if self.container.status == 'exited':
            self.log('info', f"Container {self.container_name} was exited, attempting to start.")
            self.container.start()

        attrs = self.container.attrs
        config = attrs.get('Config', {})
        env_vars_list = config.get('Env', [])
        
        # Determine host port for action execution server
        # This logic needs to be robust if network_mode is 'host' vs bridged.
        # For bridged mode, we look at PortBindings. For host mode, the container port is the host port.
        network_settings = attrs.get('NetworkSettings', {})
        ports_data = network_settings.get('Ports', {})

        # Default to container port if host port cannot be determined (e.g. host network mode)
        self._host_port = self._container_port 

        if f'{self._container_port}/tcp' in ports_data and ports_data[f'{self._container_port}/tcp']:
            self._host_port = int(ports_data[f'{self._container_port}/tcp'][0]['HostPort'])
        else: # Potentially host network mode or port not exposed in typical way
            for env_var_str in env_vars_list:
                if env_var_str.startswith('PORT='):
                    try:
                        self._container_port = int(env_var_str.split('PORT=')[1])
                        self._host_port = self._container_port # Assume same in host mode
                        break
                    except ValueError:
                        pass
            if self._host_port == -1: # Still not found
                 self.log('warning', f"Could not reliably determine host port for action server for container {self.container_name}. Using container port {self._container_port} as fallback.")
                 self._host_port = self._container_port if self._container_port != -1 else EXECUTION_SERVER_PORT_RANGE[0]


        # Determine VSCode port
        self._vscode_port = -1 # Default if not found
        if self.vscode_enabled:
            # Try to get from env first (might be set for host mode)
            for env_var_str in env_vars_list:
                if env_var_str.startswith('VSCODE_PORT='):
                    try:
                        self._vscode_port = int(env_var_str.split('VSCODE_PORT=')[1])
                        break
                    except ValueError:
                        pass
            # If not in env, try from port bindings (bridged mode)
            if self._vscode_port == -1:
                for container_port_protocol, host_bindings in ports_data.items():
                    container_p = int(container_port_protocol.split('/tcp')[0])
                    # Check if this port is in the VSCODE_PORT_RANGE and not the exec server port
                    if VSCODE_PORT_RANGE[0] <= container_p <= VSCODE_PORT_RANGE[1] and container_p != self._container_port:
                         if host_bindings and len(host_bindings) > 0:
                            self._vscode_port = int(host_bindings[0]['HostPort'])
                            break
            if self._vscode_port == -1:
                self.log('warning', f"Could not determine VSCode port for {self.container_name}")


        # App ports - this part is more complex as there's no fixed env var
        self._app_ports = []
        for container_port_protocol, host_bindings in ports_data.items():
            container_p = int(container_port_protocol.split('/tcp')[0])
            if host_bindings and len(host_bindings) > 0:
                host_p = int(host_bindings[0]['HostPort'])
                is_exec_port = (host_p == self._host_port or container_p == self._container_port)
                is_vscode_port = self.vscode_enabled and (host_p == self._vscode_port or container_p == self._vscode_port)
                if not is_exec_port and not is_vscode_port:
                    self._app_ports.append(host_p) # Store the host port

        self.log('debug', f'Attached to container: {self.container_name}. Exec Host Port: {self._host_port}, VSCode Host Port: {self._vscode_port}, App Host Ports: {self._app_ports}')


    @tenacity.retry(
        stop=tenacity.stop_after_delay(120) | stop_if_should_exit(),
        retry=tenacity.retry_if_exception(_is_retryable_wait_until_alive_error),
        reraise=True,
        wait=tenacity.wait_fixed(2),
    )
    def _wait_until_alive(self):
        try:
            container = self.docker_client.containers.get(self.container_name)
            if container.status == 'exited':
                logs = container.logs().decode('utf-8', errors='replace')
                self.log('error', f"Container {self.container_name} has exited unexpectedly. Logs:\n{logs[-2000:]}") # Log last 2000 chars
                raise AgentRuntimeDisconnectedError(f'Container {self.container_name} has exited.')
        except docker.errors.NotFound:
            raise AgentRuntimeNotFoundError(f'Container {self.container_name} not found during liveness check.')

        self.check_if_alive() # From ActionExecutionClient

    def close(self, rm_all_containers: bool | None = None):
        # Call Runtime base class close first to handle stream unsubscriptions
        Runtime.close(self)
        # Then ActionExecutionClient close
        ActionExecutionClient.close(self)

        if self.log_streamer:
            self.log_streamer.close()

        if rm_all_containers is None:
            rm_all_containers = self.config.sandbox.rm_all_containers

        if self.config.sandbox.keep_runtime_alive or self.attach_to_existing:
            return
        close_prefix = CONTAINER_NAME_PREFIX if rm_all_containers else self.container_name
        stop_all_containers(close_prefix)
        self.log('info', f"DockerRuntime closed. Container(s) matching '{close_prefix}' stopped and removed (if not keep_runtime_alive).")


    def _is_port_in_use_docker(self, port_to_check: int) -> bool:
        # This checks if *any* container is using the port on the host.
        # It's a bit broad but can help avoid host port conflicts.
        try:
            containers = self.docker_client.containers.list(all=True)
            for container_obj in containers:
                container_attrs = container_obj.attrs
                if not container_attrs: continue

                network_settings = container_attrs.get('NetworkSettings')
                if not network_settings: continue
                
                ports = network_settings.get('Ports')
                if ports:
                    for _container_port, host_configs in ports.items():
                        if host_configs:
                            for host_config in host_configs:
                                if host_config.get('HostPort') == str(port_to_check):
                                    self.log('debug', f"Port {port_to_check} is in use by container {container_obj.name or container_obj.id[:12]} on host.")
                                    return True
        except docker.errors.DockerException as e:
            self.log('error', f"Error checking Docker port usage: {e}")
        return False


    def _find_available_port(self, port_range: tuple[int, int], max_attempts=10) -> int:
        # Try to find a port not used by Docker on the host and also generally free on the host.
        # This is a best-effort attempt.
        for attempt in range(max_attempts):
            port = find_available_tcp_port(port_range[0], port_range[1]) # Checks general host availability
            if not self._is_port_in_use_docker(port): # Checks if Docker is already using it for another container
                self.log('debug', f"Found available port {port} (attempt {attempt+1}/{max_attempts}).")
                return port
            self.log('debug', f"Port {port} (from find_available_tcp_port) is in use by Docker. Retrying...")
            # If the port from find_available_tcp_port is used by Docker, it implies a conflict we want to avoid.
            # We might need to slightly adjust port_range for next find_available_tcp_port call or just retry.
            # For simplicity, just retrying find_available_tcp_port which picks randomly in range.
        
        self.log('warning', f"Could not find an available port not used by Docker in range {port_range} after {max_attempts} attempts. Using last found generally available port: {port}. This might lead to conflicts if another Docker container is started concurrently and grabs this port for host binding.")
        return port # Return last found generally available port as fallback


    @property
    def vscode_url(self) -> str | None:
        if not self.vscode_enabled or self._vscode_port == -1:
            return None
        token = super().get_vscode_token() # From ActionExecutionClient
        if not token:
            return None
        # Use the host port for VSCode URL
        return f'http://{self.config.sandbox.local_runtime_url}:{self._vscode_port}/?tkn={token}&folder={self.config.workspace_mount_path_in_sandbox}'


    @property
    def web_hosts(self) -> dict[str, int]:
        hosts: dict[str, int] = {}
        for port in self._app_ports: # These should be host ports
            # Assuming http for local dev; adjust if https is set up via reverse proxy etc.
            hosts[f'http://{self.config.sandbox.local_runtime_url}:{port}'] = port
        return hosts

    # pause and resume methods are not directly in ActionExecutionClient,
    # but DockerRuntime can implement them by interacting with self.container.
    def pause(self):
        if not self.container:
            raise RuntimeError('Container not initialized, cannot pause.')
        try:
            self.container.pause()
            self.log('info', f'Container {self.container_name} paused.')
        except docker.errors.APIError as e:
            self.log('error', f"Error pausing container {self.container_name}: {e}")
            raise

    def resume(self):
        if not self.container:
            raise RuntimeError('Container not initialized, cannot resume.')
        try:
            self.container.unpause()
            self.log('info', f'Container {self.container_name} unpaused/resumed.')
        except docker.errors.APIError as e:
            self.log('error', f"Error unpausing/resuming container {self.container_name}: {e}")
            raise

    @classmethod
    async def delete(cls, conversation_id: str):
        # This class method is for cleanup, independent of an instance.
        docker_client = cls._init_docker_client() # Use static method to get client
        try:
            container_name = CONTAINER_NAME_PREFIX + conversation_id
            container = docker_client.containers.get(container_name)
            container.remove(force=True)
            logger.info(f"Container {container_name} removed for conversation_id: {conversation_id}")
        except docker.errors.NotFound:
            logger.info(f"Container {container_name} not found for deletion (conversation_id: {conversation_id}).")
        except docker.errors.APIError as e:
            logger.error(f"APIError removing container {container_name} for conversation_id: {conversation_id}: {e}")
        except Exception as e:
            logger.error(f"Unexpected error removing container {container_name} for conversation_id: {conversation_id}: {e}", exc_info=True)
        finally:
            if 'docker_client' in locals() and hasattr(docker_client, 'close'):
                 docker_client.close()

```

```python

