I have the sandbox that run my code but i see it took more second than it expect for this reason I'll give you the agent session file and sandbox files to see what we need to do to reduce the time form 17 almost to 2-3 second or less.
I want you to inspect the files and then try to detect why the time is more than 16 not 2 seconds or less. 
I added some logs to these files and I got this result that you will notice it take almost 17 seconds to make the sandbox runtime ready and this so bad it must be within 2-3 seconds mixumim.

I'll give you my docker compose.yml and nginx file for additional information.


this code that I have it that have all these things vscode plugins and everything there is another develpor who use the same code but he make it run with 3 secondds, if I want to do so what I need to do, I run this code in production.

I hope you tell me everything need like do I need to increase anything in the instace or anything else to meet this target 2-3 second maximum
Additional information:-
'''
I already set use_host_network to true, but I want you to look if anything needed to be adjusted in the nginx or docker.compose file
'''

I tried to run this benchmark in my EC2 instace:-
'''
#!/bin/bash
echo "--- Starting Docker Port-Ready Benchmark ---"
# Record start time with nanoseconds
T_START=$(date +%s.%N)
# Run a simple, lightweight container (nginx) in the background.
# -d: detached mode
# --rm: remove container when it stops
# -p 8080:80: publish port 80 inside to port 8080 on the host
echo "Starting nginx container..."
CONTAINER_ID=$(docker run -d --rm -p 8080:80 nginx)
# Check if container started successfully
if [ -z "$CONTAINER_ID" ]; then
  echo "ERROR: Failed to start nginx container."
  exit 1
fi
echo "Container started with ID: ${CONTAINER_ID:0:12}. Waiting for port 8080 to be ready..."
# Loop until we can successfully connect to the port
# Use a silent curl with a short timeout
until curl --output /dev/null --silent --head --fail --max-time 0.5 http://127.0.0.1:8080; do
  printf '.'
  sleep 0.2
done
# Record end time
T_END=$(date +%s.%N)
echo
echo "Port 8080 is now accessible!"
# Clean up the container
echo "Stopping container..."
docker stop $CONTAINER_ID > /dev/null
# Calculate the duration
DURATION=$(echo "$T_END - $T_START" | bc)
echo "--- Benchmark Complete ---"
echo "Time until port was ready: $DURATION seconds"
'''
and i got this result:-
'''
I got this result:-'''root@ip-172-31-78-173:~# ./benchmark.sh--- Starting Docker Port-Ready Benchmark ---Starting nginx container...Container started with ID: d68953ea7b61. Waiting for port 8080 to be ready....Port 8080 is now accessible!Stopping container...--- Benchmark Complete ---Time until port was ready: .466768586 seconds'''
'''

openhands\server\session\agent_session.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/session/agent_session.py
#  * Action: REPLACE
#  * Changes: [Updated _create_controller to accept and pass other_agent_streams.
#  *           Modified start method to provide other_agent_streams when creating controllers.]
#  */
import asyncio
import time
from logging import LoggerAdapter
from types import MappingProxyType
from typing import Callable, cast, List, Optional, Dict

from openhands.controller import AgentController
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig, AppConfig, LLMConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema.agent import AgentState
from openhands.events.action import ChangeAgentStateAction, MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream 
from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderHandler
from openhands.memory.memory import Memory
from openhands.microagent.microagent import BaseMicroAgent
from openhands.runtime import DockerRuntime
from openhands.runtime.base import Runtime
# from openhands.runtime.impl.remote.remote_runtime import RemoteRuntime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import EXECUTOR, call_sync_from_async
from openhands.utils.shutdown_listener import should_continue

WAIT_TIME_BEFORE_CLOSE = 90
WAIT_TIME_BEFORE_CLOSE_INTERVAL = 5


class AgentSession:
    sid: str
    user_id: str | None
    file_store: FileStore
    
    # Event Streams for different agents
    planner_event_stream: EventStream
    executor_event_stream: EventStream
    
    # Controllers for different agents
    planner_controller: Optional[AgentController] = None
    executor_controller: Optional[AgentController] = None
    
    # Shared components
    memory: Optional[Memory] = None
    runtime: Optional[Runtime] = None
    security_analyzer: Optional[SecurityAnalyzer] = None # TODO: How will this interact with multiple streams? For now, primary.

    # Primary stream/controller for some session-level ops (e.g. initial messages, overall state)
    # In this setup, Planner is considered the primary.
    event_stream: EventStream # Alias to planner_event_stream
    controller: Optional[AgentController] = None # Alias to planner_controller

    _starting: bool = False
    _started_at: float = 0
    _closed: bool = False
    loop: Optional[asyncio.AbstractEventLoop] = None
    logger: LoggerAdapter
    _status_callback: Optional[Callable]

    def __init__(
        self,
        sid: str,
        user_id: str | None,
        file_store: FileStore,
        status_callback: Optional[Callable] = None,
    ):
        self.sid = sid
        self.user_id = user_id
        self.file_store = file_store
        self._status_callback = status_callback
        
        self.logger = OpenHandsLoggerAdapter(
            extra={'session_id': sid, 'user_id': user_id or 'global'}
        )

        self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="KooderAgent")
        self.executor_event_stream = EventStream(sid, file_store, user_id, agent_name="ExecutorAgent")

        # Alias primary stream/controller for convenience and minimal changes to some existing logic
        self.event_stream = self.planner_event_stream 
        # self.controller will be aliased after planner_controller is created in start()

        self.loop = asyncio.get_event_loop() # Get loop in init

    async def start(
        self,
        runtime_name: str,
        config: AppConfig,
        planner_agent: Agent, # Specific agent instance for the planner
        executor_agent: Agent, # Specific agent instance for the executor
        max_iterations: int,
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        max_budget_per_task: Optional[float] = None,
        agent_to_llm_config: Optional[dict[str, LLMConfig]] = None,
        agent_configs: Optional[dict[str, AgentConfig]] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
        initial_message: Optional[MessageAction] = None,
    ):
        if self.planner_controller or self.executor_controller or self.runtime:
            raise RuntimeError(
                'Session already started. You need to close this session and start a new one.'
            )

        if self._closed:
            self.logger.warning('Session closed before starting')
            return
        
        self._starting = True
        started_at_wall = time.time()
        started_at_perf = time.perf_counter()
        self._started_at = started_at_wall
        
        self.logger.info(f"🔍kooder_debugging: AgentSession.start() initiated for sid={self.sid}")
        
        finished_planner_setup = False
        finished_executor_setup = False
        runtime_connected = False
        
        # List of all event streams for shared components
        all_event_streams = [self.planner_event_stream, self.executor_event_stream]
        self.logger.info(f"🔍kooder_debugging: Created {len(all_event_streams)} event streams")

        try:
            # Security Analyzer might need to subscribe to multiple streams or a combined one.
            # For now, let's assume it's tied to the primary (planner) stream if it's used.
            # self._create_security_analyzer(config.security.security_analyzer, self.planner_event_stream)

            # Runtime creation timing
            t_runtime_start = time.perf_counter()
            self.logger.info(f"🔍kooder_debugging: Starting runtime creation...")
            
            # Runtime needs to listen to events from all agents that can issue commands.
            # The `agent` parameter here is for sandbox plugin configuration. Planner's plugins are used.
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                agent=planner_agent, 
                event_streams=all_event_streams, # Pass all streams
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
            )
            runtime_init_duration = time.perf_counter() - t_runtime_start
            self.logger.info(f"🔍kooder_debugging: Runtime creation finished in {runtime_init_duration:.3f}s, connected={runtime_connected}")
            self.logger.info(
                '[Performance] Runtime initialization finished in %.3f seconds',
                runtime_init_duration,
            )

            if runtime_connected and self.runtime:
                # Memory creation timing
                t_memory_start = time.perf_counter()
                self.logger.info(f"🔍kooder_debugging: Starting memory creation...")
                
                # Memory needs to listen to recall actions from all agents.
                memory_creation_task = self._create_memory(
                    event_streams=all_event_streams, # Pass all streams
                    selected_repository=selected_repository,
                    repo_directory=selected_repository.split('/')[-1] if selected_repository else None,
                )
                
                # Controller creation timing
                t_controllers_start = time.perf_counter()
                self.logger.info(f"🔍kooder_debugging: Starting controller creation...")
                
                # Create Planner Controller
                # For Phase 1, state restoration is global and applies to Planner.
                planner_initial_state = self._maybe_restore_state()
                
                # Define other_agent_streams for Planner
                planner_other_streams = {"ExecutorAgent": self.executor_event_stream}
                
                t_planner_start = time.perf_counter()
                planner_controller_task = call_sync_from_async(
                    self._create_controller,
                    agent=planner_agent,
                    event_stream=self.planner_event_stream, # Planner's own stream
                    confirmation_mode=config.security.confirmation_mode,
                    max_iterations=max_iterations, # Max iterations is per-session for now
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                    initial_state=planner_initial_state, # Planner gets potentially restored state
                    controller_id_suffix="KooderAgent", # Use agent name for suffix
                    other_agent_streams=planner_other_streams # Pass other streams
                )

                # Create Executor Controller
                # Executor starts with a fresh state in Phase 1.
                # Define other_agent_streams for Executor
                executor_other_streams = {"KooderAgent": self.planner_event_stream}
                
                t_executor_start = time.perf_counter()
                executor_controller_task = call_sync_from_async(
                    self._create_controller,
                    agent=executor_agent,
                    event_stream=self.executor_event_stream, # Executor's own stream
                    confirmation_mode=config.security.confirmation_mode, # Use global config for now
                    max_iterations=max_iterations,
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                    initial_state=None, # Executor starts fresh
                    controller_id_suffix="ExecutorAgent", # Use agent name for suffix
                    other_agent_streams=executor_other_streams # Pass other streams
                )
                
                self.logger.info(f"🔍kooder_debugging: Planner controller task created in {time.perf_counter() - t_planner_start:.3f}s")
                self.logger.info(f"🔍kooder_debugging: Executor controller task created in {time.perf_counter() - t_executor_start:.3f}s")
                
                # Wait for all components
                t_gather_start = time.perf_counter()
                self.logger.info(f"🔍kooder_debugging: Waiting for memory and controllers to complete...")
                
                # Wait for memory and both controllers
                created_memory, created_planner_controller, created_executor_controller = await asyncio.gather(
                    memory_creation_task,
                    planner_controller_task,
                    executor_controller_task,
                )
                
                gather_duration = time.perf_counter() - t_gather_start
                memory_duration = time.perf_counter() - t_memory_start
                controllers_duration = time.perf_counter() - t_controllers_start
                
                self.logger.info(f"🔍kooder_debugging: Memory creation completed in {memory_duration:.3f}s")
                self.logger.info(f"🔍kooder_debugging: Controllers creation completed in {controllers_duration:.3f}s")
                self.logger.info(f"🔍kooder_debugging: Async gather completed in {gather_duration:.3f}s")
                
                self.logger.info(
                    '[Performance] Controllers & Memory ready in %.3f seconds',
                    controllers_duration,
                )

                self.memory = created_memory
                self.planner_controller = created_planner_controller
                self.executor_controller = created_executor_controller
                
                # Alias primary controller
                self.controller = self.planner_controller 
                finished_planner_setup = True
                finished_executor_setup = True
                self.logger.info(f"🔍kooder_debugging: All components initialized successfully")

            else: # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.executor_controller = None
                self.logger.warning(
                    'Runtime did not connect. Controllers and Memory will not be initialized.'
                )
                self.logger.info(f"🔍kooder_debugging: Runtime not connected - skipping memory and controller initialization")

            if not self._closed: # If session not closed during setup
                # Initial message handling
                t_initial_msg_start = time.perf_counter()
                # Initial message and state change go to the primary agent (Planner)
                if initial_message:
                    self.planner_event_stream.add_event(initial_message, EventSource.USER)
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.RUNNING, ''),
                        EventSource.ENVIRONMENT,
                    )
                    self.logger.info(f"🔍kooder_debugging: Added initial message to planner stream")
                else:
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.AWAITING_USER_INPUT, ''),
                        EventSource.ENVIRONMENT,
                    )
                    self.logger.info(f"🔍kooder_debugging: Set planner to awaiting user input")
                
                initial_msg_duration = time.perf_counter() - t_initial_msg_start
                self.logger.info(f"🔍kooder_debugging: Initial message handling completed in {initial_msg_duration:.3f}s")
        finally:
            self._starting = False
            total_start_duration = time.perf_counter() - started_at_perf
            success = (
                runtime_connected
                and finished_planner_setup
                and finished_executor_setup
                and bool(self.memory)
            )
            self.logger.info(f"🔍kooder_debugging: AgentSession.start() COMPLETE | success={success} | total={total_start_duration:.3f}s")
            self.logger.info(
                '[Performance] AgentSession start complete | success=%s | total=%.3f seconds',
                success,
                total_start_duration,
            )

    async def close(self):
        self.logger.warning(f"==> AgentSession.close() called for sid={self.sid}")
        if self._closed:
            return
        self._closed = True
        self.logger.info(f"Closing AgentSession {self.sid}...")

        while self._starting and should_continue():
            self.logger.debug(f'Waiting for AgentSession {self.sid} initialization to finish before closing...')
            await asyncio.sleep(WAIT_TIME_BEFORE_CLOSE_INTERVAL)
            if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE:
                self.logger.error(f'Waited too long for AgentSession {self.sid} initialization to finish.')
                break
        
        # Close event streams
        if self.planner_event_stream:
            self.planner_event_stream.close()
        if self.executor_event_stream:
            self.executor_event_stream.close()

        # Close controllers
        controllers_to_close = {
            "planner_controller": self.planner_controller,
            "executor_controller": self.executor_controller,
        }
        for name, controller_instance in controllers_to_close.items():
            if controller_instance:
                try:
                    end_state = controller_instance.get_state() # This is a State object
                    if end_state:
                         # State saving path needs to be controller-specific if states are separate
                         # For now, using session_id (self.sid) means they might overwrite or use the same file
                         # if not managed carefully. The `agent_name` in State helps differentiate if loaded.
                         # However, AgentSession._maybe_restore_state currently only loads one state file.
                         # This needs to be addressed if separate state persistence per agent is required.
                         # For Phase 2A, let's assume state saving is still primarily for the Planner via self.sid.
                         if name == "planner_controller": # Only save planner's state for now, or make it controller_id specific
                            end_state.save_to_session(self.sid, self.file_store, self.user_id) 
                    await controller_instance.close()
                    self.logger.debug(f"Closed {name} for session {self.sid}")
                except Exception as e:
                    self.logger.error(f"Error closing {name} for session {self.sid}: {e}", exc_info=True)

        if self.runtime:
            await call_sync_from_async(self.runtime.close) # Assuming runtime.close() can be sync
            self.logger.debug(f"Closed runtime for session {self.sid}")


        if self.security_analyzer:
            await self.security_analyzer.close()
            self.logger.debug(f"Closed security_analyzer for session {self.sid}")
        
        self.logger.info(f"AgentSession {self.sid} closed.")

    def _create_security_analyzer(self, security_analyzer_name: Optional[str], event_stream_for_analyzer: EventStream):
        # Associates security analyzer with a specific stream (e.g., primary/planner)
        if security_analyzer_name:
            self.logger.debug(f'Using security analyzer: {security_analyzer_name} on stream for {event_stream_for_analyzer.agent_name}')
            self.security_analyzer = options.SecurityAnalyzers.get(
                security_analyzer_name, SecurityAnalyzer
            )(event_stream_for_analyzer) # Pass the specific stream

    async def _create_runtime(
        self,
        runtime_name: str,
        config: AppConfig,
        agent: Agent, # Agent for plugin configuration
        event_streams: List[EventStream], # List of streams for runtime to subscribe to
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
    ) -> bool:
        if self.runtime:
            raise RuntimeError('Runtime already created')

        provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({}))
        )
        env_vars = await provider_handler.get_env_vars(expose_secrets=True)
        
        # Runtime is initialized with ALL event_streams it needs to listen to
        self.runtime = DockerRuntime( # Assuming DockerRuntime, adjust if other types
            config=config,
            event_streams=event_streams, 
            user_id=self.user_id,
            sid=self.sid,
            plugins=agent.sandbox_plugins, # Plugins from one representative agent (e.g., Planner)
            status_callback=self._status_callback,
            headless_mode=False, 
            attach_to_existing=False,
            env_vars=env_vars,
        )
        
        try:
            await self.runtime.connect()
        except AgentRuntimeUnavailableError as e:
            self.logger.error(f'Runtime initialization failed: {e}')
            if self._status_callback:
                self._status_callback('error', 'STATUS$ERROR_RUNTIME_DISCONNECTED', str(e))
            return False

        if selected_repository and git_provider_tokens:
            await call_sync_from_async(
                self.runtime.clone_repo, git_provider_tokens, selected_repository, selected_branch
            )
            await call_sync_from_async(self.runtime.maybe_run_setup_script)
        return True

    def _create_controller(
        self,
        agent: Agent, 
        event_stream: EventStream, # Specific event stream for this controller
        confirmation_mode: bool,
        max_iterations: int,
        max_budget_per_task: Optional[float],
        agent_to_llm_config: Optional[dict[str, LLMConfig]],
        agent_configs: Optional[dict[str, AgentConfig]],
        initial_state: Optional[State], # Can be None for fresh state
        controller_id_suffix: str = "", # To make controller SID unique if needed for logging/tracking
        other_agent_streams: Optional[Dict[str, EventStream]] = None # New parameter
    ) -> AgentController:
        if not self.runtime: # Ensure runtime is up
            raise RuntimeError('Runtime must be initialized before agent controllers')

        # Construct a unique ID for this controller instance, e.g., "session123-KooderAgent"
        # This sid is passed to AgentController and can be used for its State's session_id if states are per-controller.
        controller_instance_id = f"{self.sid}-{controller_id_suffix}" 

        # Controller is initialized with ITS OWN agent-specific event_stream
        controller = AgentController(
            sid=controller_instance_id, # Pass unique ID for this controller 
            agent=agent,
            event_stream=event_stream, 
            max_iterations=max_iterations,
            max_budget_per_task=max_budget_per_task,
            agent_to_llm_config=agent_to_llm_config,
            agent_configs=agent_configs,
            confirmation_mode=confirmation_mode,
            headless_mode=False, 
            status_callback=self._status_callback,
            initial_state=initial_state, # Use provided initial state
            other_agent_streams=other_agent_streams or {} # Pass other streams here
        )
        self.logger.info(f"Created controller ({controller_instance_id}) for agent: {agent.name} using its event stream (agent: {event_stream.agent_name})")
        return controller

    async def _create_memory(
        self, 
        event_streams: List[EventStream], # List of streams for memory to subscribe to
        selected_repository: Optional[str], 
        repo_directory: Optional[str]
    ) -> Memory:
        # Memory is initialized with ALL event_streams it needs to listen to
        memory = Memory(
            event_streams=event_streams, 
            sid=self.sid, # Memory is session-global for now
            status_callback=self._status_callback,
        )

        if self.runtime:
            memory.set_runtime_info(self.runtime)
            microagents: list[BaseMicroAgent] = await call_sync_from_async(
                self.runtime.get_microagents_from_selected_repo, selected_repository
            )
            memory.load_user_workspace_microagents(microagents)
            if selected_repository and repo_directory:
                memory.set_repository_info(selected_repository, repo_directory)
        
        stream_names = [s.agent_name for s in event_streams if s.agent_name]
        self.logger.info(f"Created memory instance listening to event streams for agents: {stream_names}")
        return memory

    def _maybe_restore_state(self) -> Optional[State]:
        restored_state = None
        try:
            # For Phase 2A, this still loads a single session-global state file.
            # This state is intended for the Planner. Executor starts fresh.
            # If agent-specific state files are needed, this logic (and State.restore_from_session pathing)
            # would need to use a controller-specific ID.
            restored_state = State.restore_from_session(self.sid, self.file_store, self.user_id)
            if restored_state:
                self.logger.info(f'Restored global state from session: {self.sid}. This will be used for KooderAgent.')
        except FileNotFoundError:
             self.logger.info(f'No global state file found for session {self.sid}. KooderAgent will start with a fresh state.')
        except Exception as e:
            # It's normal for state to not be found on first run.
            # Check primary stream (Planner's) for existing events to decide if warning is needed.
            if self.planner_event_stream.get_latest_event_id() > -1:
                self.logger.warning(f'Global state could not be restored for session {self.sid}: {e}', exc_info=True)
            else:
                self.logger.debug(f'No prior events in Planner\'s stream, no global state to restore for session {self.sid}.')
        return restored_state

    def get_state(self) -> Optional[AgentState]:
        # Returns the state of the primary (Planner) controller
        if self.planner_controller and self.planner_controller.state:
            return self.planner_controller.state.agent_state
        # Fallback logic if planner_controller isn't ready or has no state
        if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE and not self._starting :
            return AgentState.ERROR
        return AgentState.LOADING # Default if no controller state available yet

    def is_closed(self) -> bool:
        return self._closed
'''
openhands\runtime\base.py:-
'''
import asyncio
import atexit
import copy
import json
import os
import random
import shutil
import string
import tempfile
from abc import abstractmethod
from pathlib import Path
from types import MappingProxyType
from typing import Callable, cast, List, TYPE_CHECKING
from zipfile import ZipFile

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

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType # For type hinting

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
    event_streams: List["EventStreamType"]

    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"], # Changed from single EventStream to List[EventStream]
        user_id: str | None,
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = False,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
    ):
        self.sid = sid
        self.event_streams = event_streams # Store the list of event streams
        for i, stream in enumerate(self.event_streams):
            # Create a unique callback_id for each stream subscription, e.g., runtime-KooderAgent
            # Ensure agent_name is not None for this to be fully unique, or use index as fallback.
            agent_id_suffix = stream.agent_name if stream.agent_name else f"stream_{i}"
            callback_id = f"{EventStreamSubscriber.RUNTIME.value}-{agent_id_suffix}"
            stream.subscribe(
                EventStreamSubscriber.RUNTIME, self.on_event, callback_id
            )
            logger.info(f"Runtime subscribed to event stream for agent: {stream.agent_name or f'stream_{i}'} with callback_id: {callback_id}")

        self.plugins = (
            copy.deepcopy(plugins) if plugins is not None and len(plugins) > 0 else []
        )
        # add VSCode plugin if not in headless mode
        if not headless_mode:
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
            # external_auth_id=user_id,
            # external_token_manager=True,
        )
        raw_env_vars: dict[str, str] = call_async_from_sync(
            self.provider_handler.get_env_vars, GENERAL_TIMEOUT, True, None, False
        )
        self.initial_env_vars.update(raw_env_vars)

        self._vscode_enabled = any(
            isinstance(plugin, VSCodeRequirement) for plugin in self.plugins
        )

        # Load mixins
        FileEditRuntimeMixin.__init__(
            self, enable_llm_editor=config.get_agent_config().codeact_enable_llm_editor
        )

        self.user_id = user_id

        # TODO: remove once done debugging expired github token
        self.prev_token: SecretStr | None = None

    def setup_initial_env(self) -> None:
        if self.attach_to_existing:
            return
        logger.debug(f'Adding env vars: {list(self.initial_env_vars.keys())}') # Log keys only for security
        self.add_env_vars(self.initial_env_vars)
        if self.config.sandbox.runtime_startup_env_vars:
            self.add_env_vars(self.config.sandbox.runtime_startup_env_vars)

    def close(self) -> None:
        """
        This should only be called by conversation manager or closing the session.
        If called for instance by error handling, it could prevent recovery.
        """
        pass

    @classmethod
    async def delete(cls, conversation_id: str) -> None:
        pass

    def log(self, level: str, message: str) -> None:
        message = f'[runtime {self.sid}] {message}'
        getattr(logger, level)(message, stacklevel=2)

    def send_status_message(self, message_id: str):
        """Sends a status message if the callback function was provided."""
        if self.status_callback:
            msg = STATUS_MESSAGES.get(message_id, '')
            self.status_callback('info', message_id, msg)

    def send_error_message(self, message_id: str, message: str):
        if self.status_callback:
            self.status_callback('error', message_id, message)

    # ====================================================================

    def add_env_vars(self, env_vars: dict[str, str]) -> None:
        env_vars_upper = {key.upper(): value for key, value in env_vars.items()}
        logger.debug(f"Adding env vars to runtime: {list(env_vars_upper.keys())}") # Log keys

        # Add env vars to the IPython shell (if Jupyter is used)
        if any(isinstance(plugin, JupyterRequirement) for plugin in self.plugins):
            code = 'import os\n'
            for key, value in env_vars_upper.items():
                # Note: json.dumps gives us nice escaping for free
                code += f'os.environ["{key}"] = {json.dumps(value)}\n'
            code += '\n'
            # This action will be processed by the runtime and its observation sent back via an event stream.
            # The specific stream doesn't matter as much for this internal setup action, 
            # but ideally, it's tied to a primary or system-level stream if one exists.
            # For now, this synchronous call implies direct execution within the runtime's context.
            self.run_ipython(IPythonRunCellAction(code=code))
            logger.debug('Added env vars to IPython')

        # Add env vars to the Bash shell and .bashrc for persistence
        cmd = ''
        bashrc_cmd = ''
        for key, value in env_vars_upper.items():
            # Note: json.dumps gives us nice escaping for free
            cmd += f'export {key}={json.dumps(value)}; '
            # Add to .bashrc if not already present
            bashrc_cmd += f'grep -q "^export {key}=" ~/.bashrc || echo "export {key}={json.dumps(value)}" >> ~/.bashrc; '
        if not cmd:
            return
        cmd = cmd.strip()
        
        obs = self.run(CmdRunAction(command=cmd))
        if not isinstance(obs, CmdOutputObservation) or obs.exit_code != 0:
            # Log specific env vars that failed if possible, or at least the keys
            logger.error(f'Failed to add env vars [{list(env_vars_upper.keys())}] to environment: {obs.content}')
            raise RuntimeError(f'Failed to add env vars to environment: {obs.content}')

        # Add to .bashrc for persistence
        bashrc_cmd = bashrc_cmd.strip()
        obs_bashrc = self.run(CmdRunAction(command=bashrc_cmd))
        if not isinstance(obs_bashrc, CmdOutputObservation) or obs_bashrc.exit_code != 0:
            logger.error(f'Failed to add env vars [{list(env_vars_upper.keys())}] to .bashrc: {obs_bashrc.content}')
            raise RuntimeError(f'Failed to add env vars to .bashrc: {obs_bashrc.content}')
        logger.debug(f"Successfully added env vars to bash and .bashrc: {list(env_vars_upper.keys())}")

    # Modified signature to include originating_stream
    def on_event(self, event: Event, originating_stream: "EventStreamType") -> None:
        if isinstance(event, Action):
            if originating_stream._queue_loop is None:
                logger.error(
                    f"EventStream for agent {originating_stream.agent_name} has no queue loop to schedule coroutine."
                )
                return

            # Schedule the async _handle_action coroutine to run on the event stream's loop
            asyncio.run_coroutine_threadsafe(
                self._handle_action(event, originating_stream),
                originating_stream._queue_loop,
            )

    # Modified signature for _export_latest_git_provider_tokens
    async def _export_latest_git_provider_tokens(self, event: Action, originating_stream: "EventStreamType") -> None:
        """
        Refresh runtime provider tokens when agent attemps to run action with provider token
        """
        if not self.user_id:
            return

        providers_called = ProviderHandler.check_cmd_action_for_provider_token_ref(
            event
        )

        if not providers_called:
            return

        logger.info(f'Fetching latest git provider tokens for runtime: {self.sid} due to action on stream: {originating_stream.agent_name}')
        env_vars = await self.provider_handler.get_env_vars(
            providers=providers_called, expose_secrets=False, get_latest=True
        )

        if not env_vars:
            return
        
        # Example for GitHub, extend if other providers are used similarly
        if ProviderType.GITHUB in env_vars:
            raw_token = env_vars[ProviderType.GITHUB].get_secret_value()
            # Simplified logging for token change
            logger.info(f"Updating GitHub token in runtime {self.sid} (length: {len(raw_token)})")
            self.prev_token = SecretStr(raw_token)

        try:
            # Secrets should be associated with the specific stream that triggered this action, if applicable,
            # or all streams if secrets are global to the runtime session.
            # For now, updating all, but this could be refined.
            for stream in self.event_streams:
                 await self.provider_handler.set_event_stream_secrets(stream, env_vars=env_vars)
            self.add_env_vars(self.provider_handler.expose_env_vars(env_vars))
        except Exception as e:
            logger.warning(f'Failed to export latest git provider tokens to runtime: {self.sid}, {e}')

    # Enhanced error handling with comprehensive logging and proper observation flow

    async def _handle_action(self, event: Action, originating_stream: "EventStreamType") -> None:
        logger.info(f"🔍 RUNTIME_DEBUG: Starting _handle_action for {event.action} on stream {originating_stream.agent_name}")
        
        if event.timeout is None:
            event.set_hard_timeout(self.config.sandbox.timeout, blocking=False)
        assert event.timeout is not None
        
        try:
            logger.info(f"🔍 RUNTIME_DEBUG: About to export git tokens for action {event.id}")
            await self._export_latest_git_provider_tokens(event, originating_stream)
            
            logger.info(f"🔍 RUNTIME_DEBUG: About to call run_action for {event.action}")
            observation: Observation = await call_sync_from_async(
                self.run_action, event
            )
            logger.info(f"🔍 RUNTIME_DEBUG: run_action completed successfully, got observation type: {type(observation).__name__}")
            
        except Exception as e:
            error_message = f'{type(e).__name__}: {str(e)}'
            logger.info(f"🔍 RUNTIME_DEBUG: Exception caught in _handle_action: {error_message}")
            logger.info(f"🔍 RUNTIME_DEBUG: Exception type: {type(e)}")
            logger.info(f"🔍 RUNTIME_DEBUG: Full exception: {repr(e)}")
            
            # Check if this is a recoverable error that should just be sent to LLM
            if self._is_recoverable_error(e):
                logger.info(f"🔍 RUNTIME_DEBUG: Error classified as RECOVERABLE, creating ErrorObservation")
                # Return ErrorObservation through normal flow instead of directly adding to stream
                observation = ErrorObservation(
                    content=f"Action failed: {error_message}. Please try a different approach."
                )
                observation._cause = event.id
                observation.tool_call_metadata = event.tool_call_metadata
                logger.info(f"🔍 RUNTIME_DEBUG: Created ErrorObservation, will process normally")
            else:
                logger.info(f"🔍 RUNTIME_DEBUG: Error classified as CRITICAL, using system error handling")
                # Critical errors - use existing error handling
                err_id = self._get_error_id(e)
                self.log('error', f'CRITICAL error while running action: {error_message} on stream {originating_stream.agent_name}')
                self.log('error', f'Problematic action: {str(event)}')
                self.send_error_message(err_id, error_message)
                return

        # Normal observation processing flow
        logger.info(f"🔍 RUNTIME_DEBUG: Processing observation normally, setting cause and metadata")
        observation._cause = event.id
        observation.tool_call_metadata = event.tool_call_metadata

        source = event.source if event.source else EventSource.AGENT
        if isinstance(observation, NullObservation):
            logger.info(f"🔍 RUNTIME_DEBUG: Got NullObservation, returning without adding to stream")
            return
        
        logger.info(f"🔍 RUNTIME_DEBUG: Adding observation to stream for agent {originating_stream.agent_name}")
        originating_stream.add_event(observation, source)
        logger.info(f"🔍 RUNTIME_DEBUG: Successfully added observation to stream")

    def _is_recoverable_error(self, error: Exception) -> bool:
        """Check if error should be silently sent to LLM instead of stopping system."""
        
        error_msg_lower = str(error).lower()
        
        # Recoverable errors - send to LLM silently
        recoverable_patterns = [
            'tree_sitter',           # Missing syntax highlighting packages
            'language not supported',
            'language css is not supported',
            'module not found',      # Missing optional modules  
            'import error',          # Import issues for optional features
            'no module named',
            'syntax error',          # Code syntax issues
            'invalid syntax',
            'indentation error',
        ]
        
        if any(pattern in error_msg_lower for pattern in recoverable_patterns):
            return True
            
        # Critical errors that should stop system
        critical_patterns = [
            'permission denied',
            'connection refused', 
            'no space left on device',
            'out of memory',
            'cannot allocate memory',
        ]
        
        if any(pattern in error_msg_lower for pattern in critical_patterns):
            return False
            
        # Check error types
        critical_error_types = (
            httpx.NetworkError,
            AgentRuntimeDisconnectedError, 
            ConnectionError,
        )
        
        if isinstance(error, critical_error_types):
            return False
            
        # Default to recoverable - let LLM handle unknown errors
        return True

    def _get_error_id(self, error: Exception) -> str:
        """Get appropriate error ID for critical errors."""
        if isinstance(error, (httpx.NetworkError, AgentRuntimeDisconnectedError)):
            return 'STATUS$ERROR_RUNTIME_DISCONNECTED'
        elif isinstance(error, (OSError, PermissionError)):
            return 'STATUS$ERROR_FILESYSTEM'
        elif 'memory' in str(error).lower():
            return 'STATUS$ERROR_OUT_OF_MEMORY'
        else:
            return 'STATUS$ERROR_CRITICAL'

    def clone_repo(
        self,
        git_provider_tokens: PROVIDER_TOKEN_TYPE,
        selected_repository: str,
        selected_branch: str | None,
    ) -> str:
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
        url = f'https://{github_token.get_secret_value()}@github.com/{selected_repository}.git'
        dir_name = selected_repository.split('/')[-1]

        # Generate a random branch name to avoid conflicts
        random_str = ''.join(
            random.choices(string.ascii_lowercase + string.digits, k=8)
        )
        openhands_workspace_branch = f'openhands-workspace-{random_str}'

        # Clone repository command
        clone_command = f'git clone {url} {dir_name}'

        # Checkout to appropriate branch
        checkout_command = (
            f'git checkout {selected_branch}'
            if selected_branch
            else f'git checkout -b {openhands_workspace_branch}'
        )

        action = CmdRunAction(
            command=f'{clone_command} ; cd {dir_name} ; {checkout_command}',
        )
        self.log('info', f'Cloning repo: {selected_repository}')
        self.run_action(action)
        return dir_name

    def maybe_run_setup_script(self):
        """Run .openhands/setup.sh if it exists in the workspace or repository."""
        setup_script = '.openhands/setup.sh'
        read_obs = self.read(FileReadAction(path=setup_script))
        if isinstance(read_obs, ErrorObservation):
            return

        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$SETTING_UP_WORKSPACE', 'Setting up workspace...'
            )

        action = CmdRunAction(f'chmod +x {setup_script} && source {setup_script}')
        obs = self.run_action(action)
        if isinstance(obs, CmdOutputObservation) and obs.exit_code != 0:
            self.log('error', f'Setup script failed: {obs.content}')

    def get_microagents_from_selected_repo(
        self, selected_repository: str | None
    ) -> list[BaseMicroAgent]:
        """Load microagents from the selected repository.
        If selected_repository is None, load microagents from the current workspace.
        This is the main entry point for loading microagents.
        """

        loaded_microagents: list[BaseMicroAgent] = []
        workspace_root = Path(self.config.workspace_mount_path_in_sandbox)
        microagents_dir = workspace_root / '.openhands' / 'microagents'
        repo_root = None
        if selected_repository:
            repo_root = workspace_root / selected_repository.split('/')[-1]
            microagents_dir = repo_root / '.openhands' / 'microagents'
        self.log(
            'info',
            f'Selected repo: {selected_repository}, loading microagents from {microagents_dir} (inside runtime)',
        )

        # Legacy Repo Instructions
        # Check for legacy .openhands_instructions file
        obs = self.read(
            FileReadAction(path=str(workspace_root / '.openhands_instructions'))
        )
        if isinstance(obs, ErrorObservation) and repo_root is not None:
            # If the instructions file is not found in the workspace root, try to load it from the repo root
            self.log(
                'debug',
                f'.openhands_instructions not present, trying to load from repository {microagents_dir=}',
            )
            obs = self.read(
                FileReadAction(path=str(repo_root / '.openhands_instructions'))
            )

        if isinstance(obs, FileReadObservation):
            self.log('info', 'openhands_instructions microagent loaded.')
            loaded_microagents.append(
                BaseMicroAgent.load(
                    path='.openhands_instructions', file_content=obs.content
                )
            )

        # Load microagents from directory
        files = self.list_files(str(microagents_dir))
        if files:
            self.log('info', f'Found {len(files)} files in microagents directory.')
            zip_path = self.copy_from(str(microagents_dir))
            microagent_folder = tempfile.mkdtemp()

            # Properly handle the zip file
            with ZipFile(zip_path, 'r') as zip_file:
                zip_file.extractall(microagent_folder)

            # Add debug print of directory structure
            self.log('debug', 'Microagent folder structure:')
            for root, _, files in os.walk(microagent_folder):
                relative_path = os.path.relpath(root, microagent_folder)
                self.log('debug', f'Directory: {relative_path}/')
                for file in files:
                    self.log('debug', f'  File: {os.path.join(relative_path, file)}')

            # Clean up the temporary zip file
            zip_path.unlink()
            # Load all microagents using the existing function
            repo_agents, knowledge_agents, task_agents = load_microagents_from_dir(
                microagent_folder
            )
            self.log(
                'info',
                f'Loaded {len(repo_agents)} repo agents, {len(knowledge_agents)} knowledge agents, and {len(task_agents)} task agents',
            )
            loaded_microagents.extend(repo_agents.values())
            loaded_microagents.extend(knowledge_agents.values())
            loaded_microagents.extend(task_agents.values())
            shutil.rmtree(microagent_folder)

        return loaded_microagents

    # Enhanced run_action with logging
    def run_action(self, action: Action) -> Observation:
        """Run an action and return the resulting observation.
        If the action is not runnable in any runtime, a NullObservation is returned.
        If the action is not supported by the current runtime, an ErrorObservation is returned.
        """
        logger.info(f"🔍 RUNTIME_DEBUG: run_action called for {action.action}")
        
        if not action.runnable:
            logger.info(f"🔍 RUNTIME_DEBUG: Action not runnable, returning appropriate observation")
            if isinstance(action, AgentThinkAction):
                return AgentThinkObservation('Your thought has been logged.')
            return NullObservation('')
            
        if (
            hasattr(action, 'confirmation_state')
            and action.confirmation_state
            == ActionConfirmationStatus.AWAITING_CONFIRMATION
        ):
            logger.info(f"🔍 RUNTIME_DEBUG: Action awaiting confirmation, returning NullObservation")
            return NullObservation('')
            
        action_type = action.action  # type: ignore[attr-defined]
        if action_type not in ACTION_TYPE_TO_CLASS:
            logger.info(f"🔍 RUNTIME_DEBUG: Unknown action type {action_type}")
            return ErrorObservation(f'Action {action_type} does not exist.')
            
        if not hasattr(self, action_type):
            logger.info(f"🔍 RUNTIME_DEBUG: Action {action_type} not supported in current runtime")
            return ErrorObservation(
                f'Action {action_type} is not supported in the current runtime.'
            )
            
        if (
            getattr(action, 'confirmation_state', None)
            == ActionConfirmationStatus.REJECTED
        ):
            logger.info(f"🔍 RUNTIME_DEBUG: Action rejected by user")
            return UserRejectObservation(
                'Action has been rejected by the user! Waiting for further user input.'
            )
        
        logger.info(f"🔍 RUNTIME_DEBUG: Calling specific action method: {action_type}")
        
        # Add try-catch here to catch any exceptions from the specific action methods
        try:
            observation = getattr(self, action_type)(action)
            logger.info(f"🔍 RUNTIME_DEBUG: Action method completed, got observation: {type(observation).__name__}")
            return observation
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: Exception in action method {action_type}: {type(e).__name__}: {str(e)}")
            
            # Check if it's a recoverable error at this level too
            if self._is_recoverable_error(e):
                logger.info(f"🔍 RUNTIME_DEBUG: Creating ErrorObservation for recoverable error in action method")
                error_obs = ErrorObservation(
                    content=f"Action {action_type} failed: {str(e)}. Please try a different approach."
                )
                error_obs._cause = action.id
                return error_obs
            else:
                logger.info(f"🔍 RUNTIME_DEBUG: Re-raising critical error from action method")
                raise  # Re-raise critical errors to be handled at higher level


    # ====================================================================
    # Context manager
    # ====================================================================

    def __enter__(self) -> 'Runtime':
        return self

    def __exit__(self, exc_type, exc_value, traceback) -> None:
        self.close()

    @abstractmethod
    async def connect(self) -> None:
        pass

    # ====================================================================
    # Action execution
    # ====================================================================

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

    # ====================================================================
    # File operations
    # ====================================================================

    @abstractmethod
    def copy_to(self, host_src: str, sandbox_dest: str, recursive: bool = False):
        raise NotImplementedError('This method is not implemented in the base class.')

    @abstractmethod
    def list_files(self, path: str | None = None) -> list[str]:
        """List files in the sandbox.

        If path is None, list files in the sandbox's initial working directory (e.g., /workspace).
        """
        raise NotImplementedError('This method is not implemented in the base class.')

    @abstractmethod
    def copy_from(self, path: str) -> Path:
        """Zip all files in the sandbox and return a path in the local filesystem."""
        raise NotImplementedError('This method is not implemented in the base class.')

    # ====================================================================
    # VSCode
    # ====================================================================

    @property
    def vscode_enabled(self) -> bool:
        return self._vscode_enabled

    @property
    def vscode_url(self) -> str | None:
        raise NotImplementedError('This method is not implemented in the base class.')

    @property
    def web_hosts(self) -> dict[str, int]:
        return {}

    @property
    def additional_agent_instructions(self) -> str:
        return ''
'''
openhands\runtime\action_execution_server.py:-
'''
# /* FILE STATUS: PARTIAL
#  * Path: openhands/runtime/action_execution_server.py
#  * Action: UPDATE
#  * Lines: 160-230
#  * Changes: [Refactored ainit for better parallelization of initialization steps]
#  */
import argparse
import asyncio
import base64
import mimetypes
import os
import shutil
import tempfile
import time
import traceback
from contextlib import asynccontextmanager
from pathlib import Path
from zipfile import ZipFile

from fastapi import Depends, FastAPI, HTTPException, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.security import APIKeyHeader
from openhands_aci.editor.editor import OHEditor
from openhands_aci.editor.exceptions import ToolError
from openhands_aci.editor.results import ToolResult
from openhands_aci.utils.diff import get_diff
from pydantic import BaseModel
from starlette.background import BackgroundTask
from starlette.exceptions import HTTPException as StarletteHTTPException
from uvicorn import run

from openhands.core.exceptions import BrowserUnavailableException
from openhands.core.logger import openhands_logger as logger
from openhands.events.action import (
    Action,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileEditAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.event import FileEditSource, FileReadSource
from openhands.events.observation import (
    CmdOutputObservation,
    ErrorObservation,
    FileEditObservation,
    FileReadObservation,
    FileWriteObservation,
    IPythonRunCellObservation,
    Observation,
)
from openhands.events.serialization import event_from_dict, event_to_dict
from openhands.runtime.browser import browse
from openhands.runtime.browser.browser_env import BrowserEnv
from openhands.runtime.plugins import ALL_PLUGINS, JupyterPlugin, Plugin, VSCodePlugin
from openhands.runtime.utils.bash import BashSession
from openhands.runtime.utils.file_viewer import generate_file_viewer_html
from openhands.runtime.utils.files import insert_lines, read_lines
from openhands.runtime.utils.memory_monitor import MemoryMonitor
from openhands.runtime.utils.runtime_init import init_user_and_working_directory
from openhands.runtime.utils.system_stats import get_system_stats
from openhands.utils.async_utils import call_sync_from_async, wait_all


class ActionRequest(BaseModel):
    action: dict


ROOT_GID = 0

SESSION_API_KEY = os.environ.get('SESSION_API_KEY')
api_key_header = APIKeyHeader(name='X-Session-API-Key', auto_error=False)


def verify_api_key(api_key: str = Depends(api_key_header)):
    if SESSION_API_KEY and api_key != SESSION_API_KEY:
        raise HTTPException(status_code=403, detail='Invalid API Key')
    return api_key


def _execute_file_editor(
    editor: OHEditor,
    command: str,
    path: str,
    file_text: str | None = None,
    view_range: list[int] | None = None,
    old_str: str | None = None,
    new_str: str | None = None,
    insert_line: int | None = None,
    enable_linting: bool = False,
) -> tuple[str, tuple[str | None, str | None]]:
    """Execute file editor command and handle exceptions.

    Args:
        editor: The OHEditor instance
        command: Editor command to execute
        path: File path
        file_text: Optional file text content
        view_range: Optional view range tuple (start, end)
        old_str: Optional string to replace
        new_str: Optional replacement string
        insert_line: Optional line number for insertion
        enable_linting: Whether to enable linting

    Returns:
        tuple: A tuple containing the output string and a tuple of old and new file content
    """
    result: ToolResult | None = None
    try:
        result = editor(
            command=command,
            path=path,
            file_text=file_text,
            view_range=view_range,
            old_str=old_str,
            new_str=new_str,
            insert_line=insert_line,
            enable_linting=enable_linting,
        )
    except ToolError as e:
        result = ToolResult(error=e.message)

    if result.error:
        return f'ERROR:\n{result.error}', (None, None)

    if not result.output:
        logger.warning(f'No output from file_editor for {path}')
        return '', (None, None)

    return result.output, (result.old_content, result.new_content)


class ActionExecutor:
    """ActionExecutor is running inside docker sandbox.
    It is responsible for executing actions received from OpenHands backend and producing observations.
    """

    def __init__(
        self,
        plugins_to_load: list[Plugin],
        work_dir: str,
        username: str,
        user_id: int,
        browsergym_eval_env: str | None,
    ) -> None:
        self.plugins_to_load = plugins_to_load
        self._initial_cwd = work_dir
        self.username = username
        self.user_id = user_id
        _updated_user_id = init_user_and_working_directory(
            username=username, user_id=self.user_id, initial_cwd=work_dir
        )
        if _updated_user_id is not None:
            self.user_id = _updated_user_id

        self.bash_session: BashSession | None = None
        self.lock = asyncio.Lock()
        self.plugins: dict[str, Plugin] = {}
        self.file_editor = OHEditor(workspace_root=self._initial_cwd)
        self.browser: BrowserEnv | None = None
        self.browser_init_task: asyncio.Task | None = None
        self.browsergym_eval_env = browsergym_eval_env
        self.start_time = time.time()
        self.last_execution_time = self.start_time
        self._initialized = False

        self.max_memory_gb: int | None = None
        if _override_max_memory_gb := os.environ.get('RUNTIME_MAX_MEMORY_GB', None):
            self.max_memory_gb = int(_override_max_memory_gb)
            logger.info(
                f'Setting max memory to {self.max_memory_gb}GB (according to the RUNTIME_MAX_MEMORY_GB environment variable)'
            )
        else:
            logger.info('No max memory limit set, using all available system memory')

        self.memory_monitor = MemoryMonitor(
            enable=os.environ.get('RUNTIME_MEMORY_MONITOR', 'False').lower()
            in ['true', '1', 'yes']
        )
        self.memory_monitor.start_monitoring()

    @property
    def initial_cwd(self):
        return self._initial_cwd

    async def _init_browser_async(self):
        """Initialize the browser asynchronously."""
        logger.debug('Initializing browser asynchronously')
        try:
            self.browser = BrowserEnv(self.browsergym_eval_env)
            logger.debug('Browser initialized asynchronously')
        except Exception as e:
            logger.error(f'Failed to initialize browser: {e}')
            self.browser = None

    async def _ensure_browser_ready(self):
        """Ensure the browser is ready for use."""
        if self.browser is None:
            if self.browser_init_task is None:
                # Start browser initialization if it hasn't been started
                self.browser_init_task = asyncio.create_task(self._init_browser_async())
            elif self.browser_init_task.done():
                # If the task is done but browser is still None, restart initialization
                self.browser_init_task = asyncio.create_task(self._init_browser_async())

            # Wait for browser to be initialized
            if self.browser_init_task:
                logger.debug('Waiting for browser to be ready...')
                await self.browser_init_task

            # Check if browser was successfully initialized
            if self.browser is None:
                raise BrowserUnavailableException('Browser initialization failed')

        # If we get here, the browser is ready
        logger.debug('Browser is ready')
    
    async def ainit(self):
        t_ainit_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: ActionExecutor.ainit() started")
        logger.info(f"🔍kooder_debugging: Working directory: {self._initial_cwd}")
        logger.info(f"🔍kooder_debugging: Username: {self.username}")
        logger.info(f"🔍kooder_debugging: User ID: {self.user_id}")
        
        # Create BashSession
        t_bash_create_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: Creating BashSession...")
        
        self.bash_session = BashSession(
            work_dir=self._initial_cwd,
            username=self.username,
            no_change_timeout_seconds=int(os.environ.get('NO_CHANGE_TIMEOUT_SECONDS', 5)),
            max_memory_mb=self.max_memory_gb * 1024 if self.max_memory_gb else None,
        )
        
        bash_create_duration = time.perf_counter() - t_bash_create_start
        logger.info(f"🔍kooder_debugging: BashSession created in {bash_create_duration:.3f}s")

        # Initialize bash session
        t_bash_init_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: Initializing BashSession...")
        
        await call_sync_from_async(self.bash_session.initialize)
        
        bash_init_duration = time.perf_counter() - t_bash_init_start
        logger.info(f"🔍kooder_debugging: BashSession initialization completed in {bash_init_duration:.3f}s")
        logger.info(f"🔍kooder_debugging: BashSession CWD: {self.bash_session.cwd}")
    
        # Initialize plugins in parallel
        t_plugins_start = time.perf_counter()
        plugin_names = [plugin.name for plugin in self.plugins_to_load]
        logger.info(f"🔍kooder_debugging: Starting parallel plugin initialization for {len(self.plugins_to_load)} plugins: {plugin_names}")
        
        await wait_all(
            (self._init_plugin(plugin) for plugin in self.plugins_to_load),
            timeout=60, 
        )
        
        plugins_duration = time.perf_counter() - t_plugins_start
        logger.info(f"🔍kooder_debugging: All plugins initialized in {plugins_duration:.3f}s")

        # Post-plugin initialization
        t_post_plugin_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: Starting post-plugin initialization...")
        
        post_plugin_tasks = []
        post_plugin_tasks.append(self._init_bash_commands())

        if post_plugin_tasks:
            await asyncio.gather(*post_plugin_tasks)
            
        post_plugin_duration = time.perf_counter() - t_post_plugin_start
        logger.info(f"🔍kooder_debugging: Post-plugin initialization completed in {post_plugin_duration:.3f}s")

        self._initialized = True
        
        total_ainit_duration = time.perf_counter() - t_ainit_start
        logger.info(f"🔍kooder_debugging: ActionExecutor.ainit() COMPLETE in {total_ainit_duration:.3f}s")
        
        # Log final readiness state
        logger.info(f"🔍kooder_debugging: ActionExecutor ready to accept requests")
        logger.info(f"🔍kooder_debugging: Server will be available on port {os.environ.get('port', 'unknown')}")

    @property
    def initialized(self) -> bool:
        return self._initialized

    async def _init_plugin(self, plugin: Plugin):
        assert self.bash_session is not None
        t_plugin_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: Initializing plugin: {plugin.name}")
        
        await plugin.initialize(self.username)
        self.plugins[plugin.name] = plugin
        
        plugin_duration = time.perf_counter() - t_plugin_start
        logger.info(f"🔍kooder_debugging: Plugin {plugin.name} initialized in {plugin_duration:.3f}s")

        # Special handling for Jupyter CWD
        if isinstance(plugin, JupyterPlugin):
            t_jupyter_cwd_start = time.perf_counter()
            logger.info(f"🔍kooder_debugging: Setting Jupyter CWD to: {self.bash_session.cwd}")
            
            await self.run_ipython(
                IPythonRunCellAction(
                    code=f'import os; os.chdir("{self.bash_session.cwd}")'
                )
            )
            
            jupyter_cwd_duration = time.perf_counter() - t_jupyter_cwd_start
            logger.info(f"🔍kooder_debugging: Jupyter CWD sync completed in {jupyter_cwd_duration:.3f}s")

    async def _init_bash_commands(self):
        t_bash_cmd_start = time.perf_counter()
        INIT_COMMANDS = [
            'git config --file ./.git_config user.name "openhands" && git config --file ./.git_config user.email "openhands@all-hands.dev" && alias git="git --no-pager" && export GIT_CONFIG=$(pwd)/.git_config'
            if os.environ.get('LOCAL_RUNTIME_MODE') == '1'
            else 'git config --global user.name "openhands" && git config --global user.email "openhands@all-hands.dev" && alias git="git --no-pager"'
        ]
        
        logger.info(f"🔍kooder_debugging: Running {len(INIT_COMMANDS)} bash initialization commands...")
        
        for command_idx, command in enumerate(INIT_COMMANDS):
            t_cmd_start = time.perf_counter()
            action = CmdRunAction(command=command)
            action.set_hard_timeout(300)
            
            obs = await self.run(action)
            
            cmd_duration = time.perf_counter() - t_cmd_start
            logger.info(f"🔍kooder_debugging: Init command {command_idx + 1}/{len(INIT_COMMANDS)} completed in {cmd_duration:.3f}s (exit_code: {getattr(obs, 'exit_code', 'N/A')})")

            if not isinstance(obs, CmdOutputObservation) or obs.exit_code != 0:
                logger.warning(f"🔍kooder_debugging: Init command failed: {command}. Observation: {obs}")

        bash_cmd_duration = time.perf_counter() - t_bash_cmd_start
        logger.info(f"🔍kooder_debugging: All bash init commands completed in {bash_cmd_duration:.3f}s")

    async def run_action(self, action) -> Observation:
        async with self.lock:
            action_type = action.action
            logger.debug(f'Running action:\n{action}')
            observation = await getattr(self, action_type)(action)
            logger.debug(f'Action output:\n{observation}')
            return observation

    async def run(
        self, action: CmdRunAction
    ) -> CmdOutputObservation | ErrorObservation:
        assert self.bash_session is not None
        obs = await call_sync_from_async(self.bash_session.execute, action)
        return obs

    async def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        assert self.bash_session is not None
        if 'jupyter' in self.plugins:
            _jupyter_plugin: JupyterPlugin = self.plugins['jupyter']  # type: ignore
            # This is used to make AgentSkills in Jupyter aware of the
            # current working directory in Bash
            jupyter_cwd = getattr(self, '_jupyter_cwd', None)
            if self.bash_session.cwd != jupyter_cwd:
                logger.debug(
                    f'{self.bash_session.cwd} != {jupyter_cwd} -> reset Jupyter PWD'
                )
                reset_jupyter_cwd_code = (
                    f'import os; os.chdir("{self.bash_session.cwd}")'
                )
                _aux_action = IPythonRunCellAction(code=reset_jupyter_cwd_code)
                _reset_obs: IPythonRunCellObservation = await _jupyter_plugin.run(
                    _aux_action
                )
                logger.debug(
                    f'Changed working directory in IPython to: {self.bash_session.cwd}. Output: {_reset_obs}'
                )
                self._jupyter_cwd = self.bash_session.cwd

            obs: IPythonRunCellObservation = await _jupyter_plugin.run(action)
            obs.content = obs.content.rstrip()

            if action.include_extra:
                obs.content += (
                    f'\n[Jupyter current working directory: {self.bash_session.cwd}]'
                )
                obs.content += f'\n[Jupyter Python interpreter: {_jupyter_plugin.python_interpreter_path}]'
            return obs
        else:
            raise RuntimeError(
                'JupyterRequirement not found. Unable to run IPython action.'
            )

    def _resolve_path(self, path: str, working_dir: str) -> str:
        filepath = Path(path)
        if not filepath.is_absolute():
            return str(Path(working_dir) / filepath)
        return str(filepath)

    async def read(self, action: FileReadAction) -> Observation:
        assert self.bash_session is not None
        if action.impl_source == FileReadSource.OH_ACI:
            result_str, _ = _execute_file_editor(
                self.file_editor,
                command='view',
                path=action.path,
                view_range=action.view_range,
            )

            return FileReadObservation(
                content=result_str,
                path=action.path,
                impl_source=FileReadSource.OH_ACI,
            )

        # NOTE: the client code is running inside the sandbox,
        # so there's no need to check permission
        working_dir = self.bash_session.cwd
        filepath = self._resolve_path(action.path, working_dir)
        try:
            if filepath.lower().endswith(('.png', '.jpg', '.jpeg', '.bmp', '.gif')):
                with open(filepath, 'rb') as file:  # noqa: ASYNC101
                    image_data = file.read()
                    encoded_image = base64.b64encode(image_data).decode('utf-8')
                    mime_type, _ = mimetypes.guess_type(filepath)
                    if mime_type is None:
                        mime_type = 'image/png'  # default to PNG if mime type cannot be determined
                    encoded_image = f'data:{mime_type};base64,{encoded_image}'

                return FileReadObservation(path=filepath, content=encoded_image)
            elif filepath.lower().endswith('.pdf'):
                with open(filepath, 'rb') as file:  # noqa: ASYNC101
                    pdf_data = file.read()
                    encoded_pdf = base64.b64encode(pdf_data).decode('utf-8')
                    encoded_pdf = f'data:application/pdf;base64,{encoded_pdf}'
                return FileReadObservation(path=filepath, content=encoded_pdf)
            elif filepath.lower().endswith(('.mp4', '.webm', '.ogg')):
                with open(filepath, 'rb') as file:  # noqa: ASYNC101
                    video_data = file.read()
                    encoded_video = base64.b64encode(video_data).decode('utf-8')
                    mime_type, _ = mimetypes.guess_type(filepath)
                    if mime_type is None:
                        mime_type = 'video/mp4'  # default to MP4 if MIME type cannot be determined
                    encoded_video = f'data:{mime_type};base64,{encoded_video}'

                return FileReadObservation(path=filepath, content=encoded_video)

            with open(filepath, 'r', encoding='utf-8') as file:  # noqa: ASYNC101
                lines = read_lines(file.readlines(), action.start, action.end)
        except FileNotFoundError:
            return ErrorObservation(
                f'File not found: {filepath}. Your current working directory is {working_dir}.'
            )
        except UnicodeDecodeError:
            return ErrorObservation(f'File could not be decoded as utf-8: {filepath}.')
        except IsADirectoryError:
            return ErrorObservation(
                f'Path is a directory: {filepath}. You can only read files'
            )

        code_view = ''.join(lines)
        return FileReadObservation(path=filepath, content=code_view)

    async def write(self, action: FileWriteAction) -> Observation:
        assert self.bash_session is not None
        working_dir = self.bash_session.cwd
        filepath = self._resolve_path(action.path, working_dir)

        insert = action.content.split('\n')
        if not os.path.exists(os.path.dirname(filepath)):
            os.makedirs(os.path.dirname(filepath))

        file_exists = os.path.exists(filepath)
        if file_exists:
            file_stat = os.stat(filepath)
        else:
            file_stat = None

        mode = 'w' if not file_exists else 'r+'
        try:
            with open(filepath, mode, encoding='utf-8') as file:  # noqa: ASYNC101
                if mode != 'w':
                    all_lines = file.readlines()
                    new_file = insert_lines(insert, all_lines, action.start, action.end)
                else:
                    new_file = [i + '\n' for i in insert]

                file.seek(0)
                file.writelines(new_file)
                file.truncate()

        except FileNotFoundError:
            return ErrorObservation(f'File not found: {filepath}')
        except IsADirectoryError:
            return ErrorObservation(
                f'Path is a directory: {filepath}. You can only write to files'
            )
        except UnicodeDecodeError:
            return ErrorObservation(f'File could not be decoded as utf-8: {filepath}')

        # Attempt to handle file permissions
        try:
            if file_exists:
                assert file_stat is not None
                # restore the original file permissions if the file already exists
                os.chmod(filepath, file_stat.st_mode)
                os.chown(filepath, file_stat.st_uid, file_stat.st_gid)
            else:
                # set the new file permissions if the file is new
                os.chmod(filepath, 0o664)
                os.chown(filepath, self.user_id, self.user_id)
        except PermissionError as e:
            return ErrorObservation(
                f'File {filepath} written, but failed to change ownership and permissions: {e}'
            )
        return FileWriteObservation(content='', path=filepath)

    async def edit(self, action: FileEditAction) -> Observation:
        assert action.impl_source == FileEditSource.OH_ACI
        result_str, (old_content, new_content) = _execute_file_editor(
            self.file_editor,
            command=action.command,
            path=action.path,
            file_text=action.file_text,
            old_str=action.old_str,
            new_str=action.new_str,
            insert_line=action.insert_line,
            enable_linting=False,
        )

        return FileEditObservation(
            content=result_str,
            path=action.path,
            old_content=action.old_str,
            new_content=action.new_str,
            impl_source=FileEditSource.OH_ACI,
            diff=get_diff(
                old_contents=old_content or '',
                new_contents=new_content or '',
                filepath=action.path,
            ),
        )

    async def browse(self, action: BrowseURLAction) -> Observation:
        await self._ensure_browser_ready()
        return await browse(action, self.browser)

    async def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
        await self._ensure_browser_ready()
        return await browse(action, self.browser)

    def close(self):
        self.memory_monitor.stop_monitoring()
        if self.bash_session is not None:
            self.bash_session.close()
        if self.browser is not None:
            self.browser.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('port', type=int, help='Port to listen on')
    parser.add_argument('--working-dir', type=str, help='Working directory')
    parser.add_argument('--plugins', type=str, help='Plugins to initialize', nargs='+')
    parser.add_argument(
        '--username', type=str, help='User to run as', default='openhands'
    )
    parser.add_argument('--user-id', type=int, help='User ID to run as', default=1000)
    parser.add_argument(
        '--browsergym-eval-env',
        type=str,
        help='BrowserGym environment used for browser evaluation',
        default=None,
    )
    # example: python client.py 8000 --working-dir /workspace --plugins JupyterRequirement
    args = parser.parse_args()

    logger.info(f"🔍kooder_debugging: Starting action execution server...")
    logger.info(f"🔍kooder_debugging: Port: {args.port}")
    logger.info(f"🔍kooder_debugging: Working dir: {args.working_dir}")
    logger.info(f"🔍kooder_debugging: Plugins: {args.plugins}")
    logger.info(f"🔍kooder_debugging: Username: {args.username}")
    logger.info(f"🔍kooder_debugging: User ID: {args.user_id}")

    port_path = '/tmp/oh-server-url'
    os.makedirs(os.path.dirname(port_path), exist_ok=True)
    with open(port_path, 'w') as f:
        f.write(f'http://127.0.0.1:{args.port}')
    logger.info(f"🔍kooder_debugging: Port file written to {port_path}")

    plugins_to_load: list[Plugin] = []
    if args.plugins:
        for plugin in args.plugins:
            if plugin not in ALL_PLUGINS:
                raise ValueError(f'Plugin {plugin} not found')
            plugins_to_load.append(ALL_PLUGINS[plugin]())  # type: ignore

    client: ActionExecutor | None = None

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        global client
        client = ActionExecutor(
            plugins_to_load,
            work_dir=args.working_dir,
            username=args.username,
            user_id=args.user_id,
            browsergym_eval_env=args.browsergym_eval_env,
        )
        await client.ainit()
        yield
        # Clean up & release the resources
        client.close()

    app = FastAPI(lifespan=lifespan)

    # TODO below 3 exception handlers were recommended by Sonnet.
    # Are these something we should keep?
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        logger.exception('Unhandled exception occurred:')
        return JSONResponse(
            status_code=500,
            content={'detail': 'An unexpected error occurred. Please try again later.'},
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(request: Request, exc: StarletteHTTPException):
        logger.error(f'HTTP exception occurred: {exc.detail}')
        return JSONResponse(status_code=exc.status_code, content={'detail': exc.detail})

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ):
        logger.error(f'Validation error occurred: {exc}')
        return JSONResponse(
            status_code=422,
            content={'detail': 'Invalid request parameters', 'errors': exc.errors()},
        )

    @app.middleware('http')
    async def authenticate_requests(request: Request, call_next):
        if request.url.path != '/alive' and request.url.path != '/server_info':
            try:
                verify_api_key(request.headers.get('X-Session-API-Key'))
            except HTTPException as e:
                return JSONResponse(
                    status_code=e.status_code, content={'detail': e.detail}
                )
        response = await call_next(request)
        return response

    @app.get('/server_info')
    async def get_server_info():
        assert client is not None
        current_time = time.time()
        uptime = current_time - client.start_time
        idle_time = current_time - client.last_execution_time

        response = {
            'uptime': uptime,
            'idle_time': idle_time,
            'resources': get_system_stats(),
        }
        logger.info('Server info endpoint response: %s', response)
        return response

    @app.post('/execute_action')
    async def execute_action(action_request: ActionRequest):
        assert client is not None
        try:
            action = event_from_dict(action_request.action)
            if not isinstance(action, Action):
                raise HTTPException(status_code=400, detail='Invalid action type')
            client.last_execution_time = time.time()
            observation = await client.run_action(action)
            return event_to_dict(observation)
        except Exception as e:
            logger.error(f'Error while running /execute_action: {str(e)}')
            raise HTTPException(
                status_code=500,
                detail=traceback.format_exc(),
            )

    @app.post('/upload_file')
    async def upload_file(
        file: UploadFile, destination: str = '/', recursive: bool = False
    ):
        assert client is not None

        try:
            # Ensure the destination directory exists
            if not os.path.isabs(destination):
                raise HTTPException(
                    status_code=400, detail='Destination must be an absolute path'
                )

            full_dest_path = destination
            if not os.path.exists(full_dest_path):
                os.makedirs(full_dest_path, exist_ok=True)

            if recursive or file.filename.endswith('.zip'):
                # For recursive uploads, we expect a zip file
                if not file.filename.endswith('.zip'):
                    raise HTTPException(
                        status_code=400, detail='Recursive uploads must be zip files'
                    )

                zip_path = os.path.join(full_dest_path, file.filename)
                with open(zip_path, 'wb') as buffer:  # noqa: ASYNC101
                    shutil.copyfileobj(file.file, buffer)

                # Extract the zip file
                shutil.unpack_archive(zip_path, full_dest_path)
                os.remove(zip_path)  # Remove the zip file after extraction

                logger.debug(
                    f'Uploaded file {file.filename} and extracted to {destination}'
                )
            else:
                # For single file uploads
                file_path = os.path.join(full_dest_path, file.filename)
                with open(file_path, 'wb') as buffer:  # noqa: ASYNC101
                    shutil.copyfileobj(file.file, buffer)
                logger.debug(f'Uploaded file {file.filename} to {destination}')

            return JSONResponse(
                content={
                    'filename': file.filename,
                    'destination': destination,
                    'recursive': recursive,
                },
                status_code=200,
            )

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @app.get('/download_files')
    def download_file(path: str):
        logger.debug('Downloading files')
        try:
            if not os.path.isabs(path):
                raise HTTPException(
                    status_code=400, detail='Path must be an absolute path'
                )

            if not os.path.exists(path):
                raise HTTPException(status_code=404, detail='File not found')

            with tempfile.NamedTemporaryFile(suffix='.zip', delete=False) as temp_zip:
                with ZipFile(temp_zip, 'w') as zipf:
                    for root, _, files in os.walk(path):
                        for file in files:
                            file_path = os.path.join(root, file)
                            zipf.write(
                                file_path, arcname=os.path.relpath(file_path, path)
                            )
                return FileResponse(
                    path=temp_zip.name,
                    media_type='application/zip',
                    filename=f'{os.path.basename(path)}.zip',
                    background=BackgroundTask(lambda: os.unlink(temp_zip.name)),
                )

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @app.get('/alive')
    async def alive():
        if client is None or not client.initialized:
            return {'status': 'not initialized'}
        return {'status': 'ok'}

    # ================================
    # VSCode-specific operations
    # ================================

    @app.get('/vscode/connection_token')
    async def get_vscode_connection_token():
        assert client is not None
        if 'vscode' in client.plugins:
            plugin: VSCodePlugin = client.plugins['vscode']  # type: ignore
            return {'token': plugin.vscode_connection_token}
        else:
            return {'token': None}

    # ================================
    # File-specific operations for UI
    # ================================

    @app.post('/list_files')
    async def list_files(request: Request):
        """List files in the specified path.

        This function retrieves a list of files from the agent's runtime file store,
        excluding certain system and hidden files/directories.

        To list files:
        ```sh
        curl http://localhost:3000/api/list-files
        ```

        Args:
            request (Request): The incoming request object.
            path (str, optional): The path to list files from. Defaults to '/'.

        Returns:
            list: A list of file names in the specified path.

        Raises:
            HTTPException: If there's an error listing the files.
        """
        assert client is not None

        # get request as dict
        request_dict = await request.json()
        path = request_dict.get('path', None)

        # Get the full path of the requested directory
        if path is None:
            full_path = client.initial_cwd
        elif os.path.isabs(path):
            full_path = path
        else:
            full_path = os.path.join(client.initial_cwd, path)

        if not os.path.exists(full_path):
            # if user just removed a folder, prevent server error 500 in UI
            return []

        try:
            # Check if the directory exists
            if not os.path.exists(full_path) or not os.path.isdir(full_path):
                return []

            entries = os.listdir(full_path)

            # Separate directories and files
            directories = []
            files = []
            for entry in entries:
                # Remove leading slash and any parent directory components
                entry_relative = entry.lstrip('/').split('/')[-1]

                # Construct the full path by joining the base path with the relative entry path
                full_entry_path = os.path.join(full_path, entry_relative)
                if os.path.exists(full_entry_path):
                    is_dir = os.path.isdir(full_entry_path)
                    if is_dir:
                        # add trailing slash to directories
                        # required by FE to differentiate directories and files
                        entry = entry.rstrip('/') + '/'
                        directories.append(entry)
                    else:
                        files.append(entry)

            # Sort directories and files separately
            directories.sort(key=lambda s: s.lower())
            files.sort(key=lambda s: s.lower())

            # Combine sorted directories and files
            sorted_entries = directories + files
            return sorted_entries

        except Exception as e:
            logger.error(f'Error listing files: {e}')
            return []

    @app.get('/view')
    async def view_file(path: str, request: Request):
        """View a file using an embedded viewer.

        Args:
            path (str): The absolute path of the file to view.
            request (Request): The FastAPI request object.

        Returns:
            HTMLResponse: An HTML page with an appropriate viewer for the file.
        """
        # Security check: Only allow requests from localhost
        client_host = request.client.host if request.client else None
        if client_host not in ['127.0.0.1', 'localhost', '::1']:
            logger.warning(f'Unauthorized file view attempt from {client_host}')
            return HTMLResponse(
                content='<h1>Access Denied</h1><p>This endpoint is only accessible from localhost</p>',
                status_code=403,
            )

        if not os.path.isabs(path):
            return HTMLResponse(
                content=f'<h1>Error: Path must be absolute</h1><p>{path}</p>',
                status_code=400,
            )

        if not os.path.exists(path):
            return HTMLResponse(
                content=f'<h1>Error: File not found</h1><p>{path}</p>', status_code=404
            )

        if os.path.isdir(path):
            return HTMLResponse(
                content=f'<h1>Error: Path is a directory</h1><p>{path}</p>',
                status_code=400,
            )

        try:
            html_content = generate_file_viewer_html(path)
            return HTMLResponse(content=html_content)

        except Exception as e:
            logger.error(f'Error serving file viewer: {str(e)}')
            return HTMLResponse(
                content=f'<h1>Error viewing file</h1><p>{path}</p><p>{str(e)}</p>',
                status_code=500,
            )

    logger.info(f"🔍kooder_debugging: Starting FastAPI server on 0.0.0.0:{args.port}")
    run(app, host='0.0.0.0', port=args.port)
'''
openhands\runtime\impl\action_execution\action_execution_client.py:-
'''
import os
import tempfile
import threading
import time
from abc import abstractmethod
from pathlib import Path
from typing import Any, List, TYPE_CHECKING
from zipfile import ZipFile

import httpcore
import httpx
from tenacity import retry, retry_if_exception, stop_after_attempt, wait_exponential

from openhands.core.config import AppConfig
from openhands.core.exceptions import (
    AgentRuntimeTimeoutError,
)
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventStream
from openhands.events.action import (
    ActionConfirmationStatus,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileEditAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.action.action import Action
from openhands.events.action.files import FileEditSource
from openhands.events.observation import (
    AgentThinkObservation,
    ErrorObservation,
    NullObservation,
    Observation,
    UserRejectObservation,
)
from openhands.events.serialization import event_to_dict, observation_from_dict
from openhands.events.serialization.action import ACTION_TYPE_TO_CLASS
from openhands.integrations.provider import PROVIDER_TOKEN_TYPE
from openhands.runtime.base import Runtime
from openhands.runtime.plugins import PluginRequirement
from openhands.runtime.utils.request import send_request
from openhands.utils.http_session import HttpSession
from openhands.utils.tenacity_stop import stop_if_should_exit

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType

def _is_retryable_check_alive_error(exception):
    return isinstance(
        exception, (httpx.RemoteProtocolError, httpcore.RemoteProtocolError)
    )

def _is_recoverable_error(error: Exception) -> bool:
    """Check if error should be silently sent to LLM instead of stopping system."""

    error_msg_lower = str(error).lower()

    # Recoverable errors - send to LLM silently
    recoverable_patterns = [
        'tree_sitter',           # Missing syntax highlighting packages
        'language not supported',
        'language css is not supported',
        'module not found',      # Missing optional modules
        'import error',          # Import issues for optional features
        'no module named',
        'syntax error',          # Code syntax issues
        'invalid syntax',
        'indentation error',
    ]

    if any(pattern in error_msg_lower for pattern in recoverable_patterns):
        return True

    # Critical errors that should stop system
    critical_patterns = [
        'permission denied',
        'connection refused',
        'no space left on device',
        'out of memory',
        'cannot allocate memory',
    ]

    if any(pattern in error_msg_lower for pattern in critical_patterns):
        return False

    # Check error types
    critical_error_types = (
        httpx.NetworkError,
        httpcore.RemoteProtocolError,
        ConnectionError,
    )

    if isinstance(error, critical_error_types):
        return False

    # Default to recoverable - let LLM handle unknown errors
    return True


class ActionExecutionClient(Runtime):
    """Base class for runtimes that interact with the action execution server.

    This class contains shared logic between DockerRuntime and RemoteRuntime
    for interacting with the HTTP server defined in action_execution_server.py.
    """

    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"],
        user_id: str,
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Any | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = True,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
        ):
        logger.info(f"🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ called for sid={sid}")
        self.session = HttpSession()
        self.action_semaphore = threading.Semaphore(1)  # Ensure one action at a time
        self._runtime_initialized: bool = False
        self._runtime_closed: bool = False
        self._vscode_token: str | None = None  # initial dummy value
        super().__init__(
            config,
            event_streams,
            user_id,
            sid,
            plugins,
            env_vars,
            status_callback,
            attach_to_existing,
            headless_mode,
            git_provider_tokens,
        )
        logger.info(f"🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ completed")

    @abstractmethod
    def _get_action_execution_server_host(self) -> str:
        pass

    def _send_action_server_request(
        self,
        method: str,
        url: str,
        **kwargs,
    ) -> httpx.Response:
        """Send a request to the action execution server.

        Args:
            method: HTTP method (GET, POST, etc.)
            url: URL to send the request to
            **kwargs: Additional arguments to pass to requests.request()

        Returns:
            Response from the server

        Raises:
            AgentRuntimeError: If the request fails
        """
        logger.info(f"🔍 RUNTIME_DEBUG: _send_action_server_request {method} {url}")
        try:
            response = send_request(self.session, method, url, **kwargs)
            logger.info(f"🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: {response.status_code}")
            return response
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: _send_action_server_request failed: {type(e).__name__}: {str(e)}")
            raise

    @retry(
        retry=retry_if_exception(_is_retryable_check_alive_error),
        stop=stop_after_attempt(5) | stop_if_should_exit(),
        wait=wait_exponential(multiplier=1, min=4, max=15),
    )
    def check_if_alive(self) -> None:
        api_url = self._get_action_execution_server_host()
        logger.info(f"🔍kooder_debugging: check_if_alive() started - target: {api_url}")
        
        # Try to parse the URL for additional debugging
        parsed_url = None # Initialize parsed_url
        try:
            from urllib.parse import urlparse
            parsed_url = urlparse(api_url)
            logger.info(f"🔍kooder_debugging: Parsed URL - host: {parsed_url.hostname}, port: {parsed_url.port}")
        except Exception as e:
            logger.warning(f"🔍kooder_debugging: Could not parse URL {api_url}: {e}")
        
        try:
            response = self._send_action_server_request(
                'GET',
                f'{api_url}/alive',
                timeout=5,
            )
            assert response.is_closed

            
        except Exception as e:
            
            # Additional network debugging
            if "Connection refused" in str(e):
                logger.info(f"🔍kooder_debugging: Connection refused - checking network connectivity...")
                # Ensure parsed_url is defined or handle cases where URL parsing failed
                hostname = parsed_url.hostname if parsed_url and parsed_url.hostname else None
                port = parsed_url.port if parsed_url and parsed_url.port else None
                self._debug_network_connectivity(hostname, port)
            
            raise

    def _debug_network_connectivity(self, host: str | None, port: int | None):
        """Debug network connectivity issues"""
        if host is None or port is None:
            logger.warning(f"🔍kooder_debugging: Cannot debug network connectivity without valid host and port.")
            return

        try:
            import socket
            
            # Test basic socket connection
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(1)
                    
        except Exception as e:
            logger.warning(f"🔍kooder_debugging: Network debugging failed: {e}")

    def list_files(self, path: str | None = None) -> list[str]:
        """List files in the sandbox.

        If path is None, list files in the sandbox's initial working directory (e.g., /workspace).
        """
        logger.info(f"🔍 RUNTIME_DEBUG: list_files called with path={path}")

        try:
            data = {}
            if path is not None:
                data['path'] = path

            response = self._send_action_server_request(
                'POST',
                f'{self._get_action_execution_server_host()}/list_files',
                json=data,
                timeout=10,
            )
            assert response.is_closed
            response_json = response.json()
            assert isinstance(response_json, list)
            logger.info(f"🔍 RUNTIME_DEBUG: list_files completed, found {len(response_json)} files")
            return response_json
        except httpx.TimeoutException:
            logger.info(f"🔍 RUNTIME_DEBUG: list_files timeout")
            raise TimeoutError('List files operation timed out')
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: list_files failed: {type(e).__name__}: {str(e)}")
            raise

    def copy_from(self, path: str) -> Path:
        """Zip all files in the sandbox and return as a stream of bytes."""
        logger.info(f"🔍 RUNTIME_DEBUG: copy_from called with path={path}")

        try:
            params = {'path': path}
            with self.session.stream(
                'GET',
                f'{self._get_action_execution_server_host()}/download_files',
                params=params,
                timeout=30,
            ) as response:
                with tempfile.NamedTemporaryFile(
                    suffix='.zip', delete=False
                ) as temp_file:
                    for chunk in response.iter_bytes():
                        temp_file.write(chunk)
                    temp_file.flush()
                    result_path = Path(temp_file.name)
                    logger.info(f"🔍 RUNTIME_DEBUG: copy_from completed, saved to {result_path}")
                    return result_path
        except httpx.TimeoutException:
            logger.info(f"🔍 RUNTIME_DEBUG: copy_from timeout")
            raise TimeoutError('Copy operation timed out')
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: copy_from failed: {type(e).__name__}: {str(e)}")
            raise

    def copy_to(
        self, host_src: str, sandbox_dest: str, recursive: bool = False
    ) -> None:
        logger.info(f"🔍 RUNTIME_DEBUG: copy_to called: {host_src} -> {sandbox_dest}, recursive={recursive}")

        if not os.path.exists(host_src):
            logger.info(f"🔍 RUNTIME_DEBUG: copy_to source file not found: {host_src}")
            raise FileNotFoundError(f'Source file {host_src} does not exist')

        try:
            if recursive:
                with tempfile.NamedTemporaryFile(
                    suffix='.zip', delete=False
                ) as temp_zip:
                    temp_zip_path = temp_zip.name

                with ZipFile(temp_zip_path, 'w') as zipf:
                    for root, _, files in os.walk(host_src):
                        for file in files:
                            file_path = os.path.join(root, file)
                            arcname = os.path.relpath(
                                file_path, os.path.dirname(host_src)
                            )
                            zipf.write(file_path, arcname)

                upload_data = {'file': open(temp_zip_path, 'rb')}
            else:
                upload_data = {'file': open(host_src, 'rb')}

            params = {'destination': sandbox_dest, 'recursive': str(recursive).lower()}

            response = self._send_action_server_request(
                'POST',
                f'{self._get_action_execution_server_host()}/upload_file',
                files=upload_data,
                params=params,
                timeout=300,
            )
            logger.info(f"🔍 RUNTIME_DEBUG: copy_to completed successfully, response: {response.text}")
            self.log(
                'debug',
                f'Copy completed: host:{host_src} -> runtime:{sandbox_dest}. Response: {response.text}',
            )
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: copy_to failed: {type(e).__name__}: {str(e)}")
            raise
        finally:
            if recursive:
                os.unlink(temp_zip_path)
            self.log(
                'debug', f'Copy completed: host:{host_src} -> runtime:{sandbox_dest}'
            )

    def get_vscode_token(self) -> str:
        logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token called, vscode_enabled={self.vscode_enabled}")

        if self.vscode_enabled and self._runtime_initialized:
            if self._vscode_token is not None:  # cached value
                logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token returning cached token")
                return self._vscode_token
            response = self._send_action_server_request(
                'GET',
                f'{self._get_action_execution_server_host()}/vscode/connection_token',
                timeout=10,
            )
            response_json = response.json()
            assert isinstance(response_json, dict)
            if response_json['token'] is None:
                logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token got null token")
                return ''
            self._vscode_token = response_json['token']
            logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token got new token")
            return response_json['token']
        else:
            logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token returning empty (not enabled or not initialized)")
            return ''

    def send_action_for_execution(self, action: Action) -> Observation:
        t_action_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: send_action_for_execution() started for {action.action}")

        if (
            isinstance(action, FileEditAction)
            and action.impl_source == FileEditSource.LLM_BASED_EDIT
        ):
            llm_obs = self.llm_based_edit(action)
            llm_duration = time.perf_counter() - t_action_start
            logger.info(f"🔍kooder_debugging: LLM-based edit completed in {llm_duration:.3f}s")
            return llm_obs

        # set timeout to default if not set
        if action.timeout is None:
            # We don't block the command if this is a default timeout action
            action.set_hard_timeout(self.config.sandbox.timeout, blocking=False)

        with self.action_semaphore:
            # Pre-execution checks
            # t_checks_start = time.perf_counter()
            if not action.runnable:
                logger.info(f"🔍 RUNTIME_DEBUG: Action not runnable in send_action_for_execution")
                if isinstance(action, AgentThinkAction):
                    return AgentThinkObservation('Your thought has been logged.')
                return NullObservation('')

            if (
                hasattr(action, 'confirmation_state')
                and action.confirmation_state
                == ActionConfirmationStatus.AWAITING_CONFIRMATION
            ):
                logger.info(f"🔍 RUNTIME_DEBUG: Action awaiting confirmation in send_action_for_execution")
                return NullObservation('')

            action_type = action.action  # type: ignore[attr-defined]
            if action_type not in ACTION_TYPE_TO_CLASS:
                logger.info(f"🔍 RUNTIME_DEBUG: Invalid action type in send_action_for_execution: {action_type}")
                raise ValueError(f'Action {action_type} does not exist.')

            if not hasattr(self, action_type):
                logger.info(f"🔍 RUNTIME_DEBUG: Unsupported action in send_action_for_execution: {action_type}")
                return ErrorObservation(
                    f'Action {action_type} is not supported in the current runtime.',
                    error_id='AGENT_ERROR$BAD_ACTION',
                )

            if (
                getattr(action, 'confirmation_state', None)
                == ActionConfirmationStatus.REJECTED
            ):
                logger.info(f"🔍 RUNTIME_DEBUG: Action rejected in send_action_for_execution")
                return UserRejectObservation(
                    'Action has been rejected by the user! Waiting for further user input.'
                )

            # checks_duration = time.perf_counter() - t_checks_start
            logger.info(f"🔍kooder_debugging: Pre-execution checks completed in {checks_duration:.3f}s")

            assert action.timeout is not None

            try:
                # t_http_start = time.perf_counter()
                logger.info(f"🔍kooder_debugging: Sending HTTP request to action execution server...")
                response = self._send_action_server_request(
                    'POST',
                    f'{self._get_action_execution_server_host()}/execute_action',
                    json={'action': event_to_dict(action)},
                    # wait a few more seconds to get the timeout error from client side
                    timeout=action.timeout + 5,
                )
                assert response.is_closed

                # http_duration = time.perf_counter() - t_http_start
                logger.info(f"🔍kooder_debugging: HTTP request completed in {http_duration:.3f}s")

                # t_parse_start = time.perf_counter()
                output = response.json()
                obs = observation_from_dict(output)
                obs._cause = action.id  # type: ignore[attr-defined]

                # parse_duration = time.perf_counter() - t_parse_start
                # total_action_duration = time.perf_counter() - t_action_start

                logger.info(f"🔍kooder_debugging: Response parsing completed in {parse_duration:.3f}s")
                logger.info(f"🔍kooder_debugging: send_action_for_execution() COMPLETE in {total_action_duration:.3f}s for {action.action}")

                return obs

            except httpx.TimeoutException:
                timeout_duration = time.perf_counter() - t_action_start
                logger.info(f"🔍kooder_debugging: HTTP timeout after {timeout_duration:.3f}s")
                raise AgentRuntimeTimeoutError(
                    f'Runtime failed to return execute_action before the requested timeout of {action.timeout}s'
                )
            except Exception as e:
                error_duration = time.perf_counter() - t_action_start
                logger.info(f"🔍kooder_debugging: Exception after {error_duration:.3f}s: {type(e).__name__}: {str(e)}")
                raise

    def run(self, action: CmdRunAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: run(CmdRunAction) called")
        return self.send_action_for_execution(action)

    def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: run_ipython called")
        return self.send_action_for_execution(action)

    def read(self, action: FileReadAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: read called")
        return self.send_action_for_execution(action)

    def write(self, action: FileWriteAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: write called")
        return self.send_action_for_execution(action)

    def edit(self, action: FileEditAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: edit called")
        return self.send_action_for_execution(action)

    def browse(self, action: BrowseURLAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: browse called")
        return self.send_action_for_execution(action)

    def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: browse_interactive called")
        return self.send_action_for_execution(action)

    def close(self) -> None:
        logger.info(f"🔍 RUNTIME_DEBUG: close called")
        # Make sure we don't close the session multiple times
        # Can happen in evaluation
        if self._runtime_closed:
            logger.info(f"🔍 RUNTIME_DEBUG: close already called, skipping")
            return
        self._runtime_closed = True
        self.session.close()
        logger.info(f"🔍 RUNTIME_DEBUG: close completed")
'''
openhands\runtime\impl\docker\docker_runtime.py:-
'''
from functools import lru_cache
from typing import Callable, List, TYPE_CHECKING
from uuid import UUID
import time # ADD: Import time module for performance counter
import socket # ADD: Import socket module for connection testing

import docker
import httpx
import tenacity
from docker.models.containers import Container
from urllib.parse import urlparse

from openhands.core.config import AppConfig
from openhands.core.exceptions import (
    AgentRuntimeDisconnectedError,
    AgentRuntimeNotFoundError,
)
from openhands.core.logger import DEBUG, DEBUG_RUNTIME
from openhands.core.logger import openhands_logger as logger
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
if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType
    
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


class DockerRuntime(ActionExecutionClient):
    """This runtime will subscribe the event stream.

    When receive an event, it will send the event to runtime-client which run inside the docker environment.

    Args:
        config (AppConfig): The application configuration.
        event_stream (EventStream): The event stream to subscribe to.
        sid (str, optional): The session ID. Defaults to 'default'.
        plugins (list[PluginRequirement] | None, optional): List of plugin requirements. Defaults to None.
        env_vars (dict[str, str] | None, optional): Environment variables to set. Defaults to None.
    """

    _shutdown_listener_id: UUID | None = None

    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"],
        user_id: str,
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = True,
    ):
        if not DockerRuntime._shutdown_listener_id:
            DockerRuntime._shutdown_listener_id = add_shutdown_listener(
                lambda: stop_all_containers(CONTAINER_NAME_PREFIX)
            )

        self.config = config
        self._runtime_initialized: bool = False
        self.status_callback = status_callback

        self._host_port = -1
        self._container_port = -1
        self._vscode_port = -1
        self._app_ports: list[int] = []

        self.docker_client: docker.DockerClient = self._init_docker_client()
        self.api_url = f'{self.config.sandbox.local_runtime_url}:{self._container_port}'

        self.base_container_image = self.config.sandbox.base_container_image
        self.runtime_container_image = self.config.sandbox.runtime_container_image
        self.container_name = CONTAINER_NAME_PREFIX + sid
        self.container: Container | None = None

        self.runtime_builder = DockerRuntimeBuilder(self.docker_client)

        # Buffer for container logs
        self.log_streamer: LogStreamer | None = None

        super().__init__(
            config,
            event_streams,
            user_id,
            sid,
            plugins,
            env_vars,
            status_callback,
            attach_to_existing,
            headless_mode,
        )

        # Log runtime_extra_deps after base class initialization so self.sid is available
        if self.config.sandbox.runtime_extra_deps:
            self.log(
                'debug',
                f'Installing extra user-provided dependencies in the runtime image: {self.config.sandbox.runtime_extra_deps}',
            )

    def _get_action_execution_server_host(self):
        return self.api_url

    async def connect(self):
        t_connect_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: DockerRuntime.connect() started for {self.container_name}")
        
        try:
            t_attach_start = time.perf_counter()
            logger.info(f"🔍kooder_debugging: Attempting to attach to existing container...")
            
            await call_sync_from_async(self._attach_to_container)
            
            attach_duration = time.perf_counter() - t_attach_start
            logger.info(f"🔍kooder_debugging: Container attach completed in {attach_duration:.3f}s")
            
        except docker.errors.NotFound as e:
            logger.info(f"🔍kooder_debugging: Container not found, creating new container...")
            
            if self.attach_to_existing:
                logger.error(f"🔍kooder_debugging: Container {self.container_name} not found for attach_to_existing=True")
                raise AgentRuntimeDisconnectedError from e
                
            if self.runtime_container_image is None:
                if self.base_container_image is None:
                    raise ValueError('Neither runtime container image nor base container image is set')
                
                t_build_start = time.perf_counter()
                logger.info(f"🔍kooder_debugging: Building runtime image from base: {self.base_container_image}")
                
                self.runtime_container_image = build_runtime_image(
                    self.base_container_image,
                    self.runtime_builder,
                    platform=self.config.sandbox.platform,
                    extra_deps=self.config.sandbox.runtime_extra_deps,
                    force_rebuild=self.config.sandbox.force_rebuild_runtime,
                    extra_build_args=self.config.sandbox.runtime_extra_build_args,
                )
                
                build_duration = time.perf_counter() - t_build_start
                logger.info(f"🔍kooder_debugging: Runtime image build completed in {build_duration:.3f}s")

            t_init_start = time.perf_counter()
            logger.info(f"🔍kooder_debugging: Initializing new container with image: {self.runtime_container_image}")
            
            await call_sync_from_async(self._init_container)
            
            init_duration = time.perf_counter() - t_init_start
            logger.info(f"🔍kooder_debugging: Container initialization completed in {init_duration:.3f}s")

        # Wait for container to be alive
        t_alive_start = time.perf_counter()
        
        await call_sync_from_async(self._wait_until_alive)
        
        alive_duration = time.perf_counter() - t_alive_start
        logger.info(f"🔍kooder_debugging: Container alive check completed in {alive_duration:.3f}s")

        # Setup initial environment
        if not self.attach_to_existing:
            t_env_start = time.perf_counter()
            logger.info(f"🔍kooder_debugging: Setting up initial environment...")
            
            await call_sync_from_async(self.setup_initial_env)
            
            env_duration = time.perf_counter() - t_env_start
            logger.info(f"🔍kooder_debugging: Initial environment setup completed in {env_duration:.3f}s")

        if not self.attach_to_existing:
            self.send_status_message(' ')
        self._runtime_initialized = True
        
        total_connect_duration = time.perf_counter() - t_connect_start
        logger.info(f"🔍kooder_debugging: DockerRuntime.connect() COMPLETE in {total_connect_duration:.3f}s")


    @staticmethod
    @lru_cache(maxsize=1)
    def _init_docker_client() -> docker.DockerClient:
        try:
            return docker.from_env()
        except Exception as ex:
            logger.error(
                'Launch docker client failed. Please make sure you have installed docker and started docker desktop/daemon.',
            )
            raise ex

    def _init_container(self):
        t_container_init_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: _init_container() started")
        
        self.send_status_message('STATUS$PREPARING_CONTAINER')
        
        # Port allocation timing
        t_ports_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: Finding available ports...")
        self._host_port = self._find_available_port(EXECUTION_SERVER_PORT_RANGE)
        self._container_port = self._host_port
        self._vscode_port = self._find_available_port(VSCODE_PORT_RANGE)
        self._app_ports = [
            self._find_available_port(APP_PORT_RANGE_1),
            self._find_available_port(APP_PORT_RANGE_2),
        ]
        ports_duration = time.perf_counter() - t_ports_start
        logger.info(f"🔍kooder_debugging: Port allocation completed in {ports_duration:.3f}s - host_port={self._host_port}")
        
        self.api_url = f'http://host.docker.internal:{self._container_port}'
        logger.info(f"🔍kooder_debugging: API URL set to: {self.api_url}")

        # Workspace setup timing
        t_workspace_start = time.perf_counter()
        import os
        user_workspace_path = f"/opt/workspace_base/{self.user_id}/{self.sid}"
        logger.info(f"🔍kooder_debugging: Creating workspace directory: {user_workspace_path}")
        
        try:
            os.makedirs(user_workspace_path, exist_ok=True)
            if not os.path.exists(user_workspace_path):
                raise RuntimeError(f"Failed to create workspace directory: {user_workspace_path}")
            logger.info(f"🔍kooder_debugging: Workspace directory created successfully")
        except Exception as e:
            logger.warning(f"🔍kooder_debugging: Failed to create user workspace: {e}")
            user_workspace_path = self.config.workspace_mount_path
            logger.warning(f"🔍kooder_debugging: Falling back to base workspace: {user_workspace_path}")
        
        workspace_duration = time.perf_counter() - t_workspace_start
        logger.info(f"🔍kooder_debugging: Workspace setup completed in {workspace_duration:.3f}s")

        # Network configuration timing
        t_network_start = time.perf_counter()
        use_host_network = self.config.sandbox.use_host_network
        network_mode: str | None = 'host' if use_host_network else None
        logger.info(f"🔍kooder_debugging: Network mode: {network_mode}")

        # Initialize port mappings
        port_mapping: dict[str, list[dict[str, str]]] | None = None
        if not use_host_network:
            logger.info(f"🔍kooder_debugging: Setting up port mappings for bridge network...")
            port_mapping = {
                f'{self._container_port}/tcp': [
                    {
                        'HostPort': str(self._host_port),
                        'HostIp': self.config.sandbox.runtime_binding_address,
                    }
                ],
            }

            if self.vscode_enabled:
                port_mapping[f'{self._vscode_port}/tcp'] = [
                    {
                        'HostPort': str(self._vscode_port),
                        'HostIp': self.config.sandbox.runtime_binding_address,
                    }
                ]

            for port in self._app_ports:
                port_mapping[f'{port}/tcp'] = [
                    {
                        'HostPort': str(port),
                        'HostIp': self.config.sandbox.runtime_binding_address,
                    }
                ]
        else:
            self.log(
                'warn',
                'Using host network mode. If you are using MacOS, please make sure you have the latest version of Docker Desktop and enabled host network feature: https://docs.docker.com/network/drivers/host/#docker-desktop',
            )
        
        network_duration = time.perf_counter() - t_network_start
        logger.info(f"🔍kooder_debugging: Network configuration completed in {network_duration:.3f}s")

        # Environment variables setup
        t_env_start = time.perf_counter()
        environment = {
            'port': str(self._container_port),
            'PYTHONUNBUFFERED': 1,
            'VSCODE_PORT': str(self._vscode_port),
        }
        if self.config.debug or DEBUG:
            environment['DEBUG'] = 'true'
        environment.update(self.config.sandbox.runtime_startup_env_vars)
        logger.info(f"🔍kooder_debugging: Environment variables prepared ({len(environment)} vars)")
        
        env_duration = time.perf_counter() - t_env_start
        logger.info(f"🔍kooder_debugging: Environment setup completed in {env_duration:.3f}s")

        # Volumes setup
        t_volumes_start = time.perf_counter()
        volumes = {
            user_workspace_path: {
                'bind': self.config.workspace_mount_path_in_sandbox,
                'mode': 'rw',
            }
        }
        volumes_duration = time.perf_counter() - t_volumes_start
        logger.info(f"🔍kooder_debugging: Volumes configuration completed in {volumes_duration:.3f}s")

        # Command preparation
        t_command_start = time.perf_counter()
        command = get_action_execution_server_startup_command(
            server_port=self._container_port,
            plugins=self.plugins,
            app_config=self.config,
        )
        command_duration = time.perf_counter() - t_command_start
        logger.info(f"🔍kooder_debugging: Command preparation completed in {command_duration:.3f}s")
        logger.info(f"🔍kooder_debugging: Container command: {command}")

        # Docker container creation
        t_create_start = time.perf_counter()
        logger.info(f"🔍kooder_debugging: Starting Docker container creation...")
        logger.info(f"🔍kooder_debugging: Image: {self.runtime_container_image}")
        logger.info(f"🔍kooder_debugging: Container name: {self.container_name}")

        try:
            self.container = self.docker_client.containers.run(
                self.runtime_container_image,
                command=command,
                network_mode=network_mode,
                ports=port_mapping,
                working_dir='/openhands/code/',  # do not change this!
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
            
            create_duration = time.perf_counter() - t_create_start
            total_init_duration = time.perf_counter() - t_container_init_start
            
            logger.info(f"🔍kooder_debugging: Docker container creation completed in {create_duration:.3f}s")
            logger.info(f"🔍kooder_debugging: Container ID: {self.container.id}")
            logger.info(f"🔍kooder_debugging: Container status: {self.container.status}")
            logger.info(f"🔍kooder_debugging: _init_container() COMPLETE in {total_init_duration:.3f}s")
            
            # Log container details
            self._log_container_details()
            
        except docker.errors.APIError as e:
            if '409' in str(e):
                self.log(
                    'warning',
                    f'Container {self.container_name} already exists. Removing...',
                )
                stop_all_containers(self.container_name)
                return self._init_container()

            else:
                error_duration = time.perf_counter() - t_container_init_start
                logger.error(f"🔍kooder_debugging: Container creation failed after {error_duration:.3f}s: {e}")
                raise e
        except Exception as e:
            error_duration = time.perf_counter() - t_container_init_start
            logger.error(f"🔍kooder_debugging: Container creation failed after {error_duration:.3f}s: {e}")
            self.close() # Keeping this as it's a cleanup step in the original code.
            raise e

    def _log_container_details(self):
        """Log detailed container information for debugging"""
        try:
            container_info = self.container.attrs
            logger.info(f"🔍kooder_debugging: Container NetworkMode: {container_info.get('NetworkSettings', {}).get('NetworkMode', 'unknown')}")
            
            # Log port bindings
            port_bindings = container_info.get('NetworkSettings', {}).get('Ports', {})
            for container_port, host_bindings in port_bindings.items():
                if host_bindings:
                    for binding in host_bindings:
                        logger.info(f"🔍kooder_debugging: Port mapping: {container_port} -> {binding.get('HostIp', '0.0.0.0')}:{binding.get('HostPort', 'unknown')}")
                else:
                    logger.info(f"🔍kooder_debugging: Port {container_port} not bound to host")
                    
            # Log network settings
            networks = container_info.get('NetworkSettings', {}).get('Networks', {})
            for network_name, network_info in networks.items():
                ip_address = network_info.get('IPAddress', 'unknown')
                logger.info(f"🔍kooder_debugging: Network {network_name}: IP={ip_address}")
                
        except Exception as e:
            logger.warning(f"🔍kooder_debugging: Could not log container details: {e}")

    def _attach_to_container(self):
        self.container = self.docker_client.containers.get(self.container_name)
        if self.container.status == 'exited':
            self.container.start()

        config = self.container.attrs['Config']
        for env_var in config['Env']:
            if env_var.startswith('port='):
                self._host_port = int(env_var.split('port=')[1])
                self._container_port = self._host_port
            elif env_var.startswith('VSCODE_PORT='):
                self._vscode_port = int(env_var.split('VSCODE_PORT=')[1])

        self._app_ports = []
        exposed_ports = config.get('ExposedPorts')
        if exposed_ports:
            for exposed_port in exposed_ports.keys():
                exposed_port = int(exposed_port.split('/tcp')[0])
                if (
                    exposed_port != self._host_port
                    and exposed_port != self._vscode_port
                ):
                    self._app_ports.append(exposed_port)

        self.api_url = f'http://host.docker.internal:{self._container_port}'
        self.log(
            'debug',
            f'attached to container: {self.container_name} with port {self._container_port} and API URL {self.api_url}',
        )

    @tenacity.retry(
        stop=tenacity.stop_after_delay(20) | stop_if_should_exit(), # Total wait time for the container to become responsive
        retry=tenacity.retry_if_exception(_is_retryable_wait_until_alive_error),
        reraise=True,
        wait=tenacity.wait_fixed(0.25),  # Check frequently
    )
    def _wait_until_alive(self):
        """Optimized health check that directly uses the correct URL and expects a fast response."""
        t_wait_start = time.perf_counter()
        
        # Check container status first
        try:
            if self.container is None:
                self.container = self.docker_client.containers.get(self.container_name)
            
            if self.container.status == 'exited':
                logs = self.container.logs(tail=50).decode('utf-8', errors='ignore')
                logger.error(f"🔍kooder_debugging: Container exited! Last 50 lines:\n{logs}")
                raise AgentRuntimeDisconnectedError(f'Container {self.container_name} has exited.')
        except docker.errors.NotFound:
            logger.error(f"🔍kooder_debugging: Container {self.container_name} not found during alive check!")
            raise AgentRuntimeNotFoundError(f'Container {self.container_name} not found.')

        # Directly try to connect to the known-good API URL.
        # The action_execution_server is now configured to respond to /alive immediately.
        try:
            # A quick socket test can be faster than a full HTTP request for checking port availability
            parsed_url = urlparse(self.api_url)
            port = parsed_url.port
            if port and parsed_url.hostname:
                 with socket.create_connection((parsed_url.hostname, port), timeout=0.2):
                    pass # If this succeeds, the port is open
            else:
                # Fallback or error if URL is not as expected
                logger.warning(f"Could not parse hostname or port from {self.api_url}, proceeding with HTTP request directly.")

            # Follow up with a definitive HTTP check to ensure the server is responding
            response = self._send_action_server_request('GET', f'{self.api_url}/alive', timeout=2)
            response.raise_for_status() # Raises exception for non-2xx status codes

            # The server may still be initializing in the background
            status_data = response.json()
            logger.info(f"🔍kooder_debugging: /alive endpoint responded with status: {status_data.get('status')}")

            wait_duration = time.perf_counter() - t_wait_start
            logger.info(f"🔍kooder_debugging: ✅ SUCCESSFUL connection to {self.api_url} after {wait_duration:.3f}s")
            return  # Success!
                    
        except Exception as e:
            wait_duration = time.perf_counter() - t_wait_start
            logger.info(f"🔍kooder_debugging: ❌ Connection to {self.api_url} failed after {wait_duration:.3f}s, will retry... | Error: {type(e).__name__}: {e}")
            raise # Re-raise the exception to let tenacity handle the retry


    def close(self, rm_all_containers: bool | None = None):
        """Closes the DockerRuntime and associated objects

        Parameters:
        - rm_all_containers (bool): Whether to remove all containers with the 'openhands-sandbox-' prefix
        """
        super().close()
        if self.log_streamer:
            self.log_streamer.close()

        if rm_all_containers is None:
            rm_all_containers = self.config.sandbox.rm_all_containers

        if self.config.sandbox.keep_runtime_alive or self.attach_to_existing:
            return
        close_prefix = (
            CONTAINER_NAME_PREFIX if rm_all_containers else self.container_name
        )
        stop_all_containers(close_prefix)

    def _is_port_in_use_docker(self, port):
        containers = self.docker_client.containers.list()
        for container in containers:
            container_ports = container.ports
            if str(port) in str(container_ports):
                return True
        return False

    def _find_available_port(self, port_range, max_attempts=5):
        port = port_range[1]
        for _ in range(max_attempts):
            port = find_available_tcp_port(port_range[0], port_range[1])
            if not self._is_port_in_use_docker(port):
                return port
        # If no port is found after max_attempts, return the last tried port
        return port

    @property
    def vscode_url(self) -> str | None:
        token = super().get_vscode_token()
        if not token:
            return None

        vscode_url = f'https://{self._vscode_port}.kooder.dev/?tkn={token}&folder={self.config.workspace_mount_path_in_sandbox}'
        return vscode_url

    @property
    def web_hosts(self):
        hosts: dict[str, int] = {}

        for port in self._app_ports:
            hosts[f'https://{port}.kooder.dev'] = port

        return hosts

    def pause(self):
        """Pause the runtime by stopping the container.
        This is different from container.stop() as it ensures environment variables are properly preserved."""
        if not self.container:
            raise RuntimeError('Container not initialized')

        # First, ensure all environment variables are properly persisted in .bashrc
        # This is already handled by add_env_vars in base.py

        # Stop the container
        self.container.stop()
        self.log('debug', f'Container {self.container_name} paused')

    def resume(self):
        """Resume the runtime by starting the container.
        This is different from container.start() as it ensures environment variables are properly restored."""
        if not self.container:
            raise RuntimeError('Container not initialized')

        # Start the container
        self.container.start()
        self.log('debug', f'Container {self.container_name} resumed')

        # Wait for the container to be ready
        self._wait_until_alive()

    @classmethod
    async def delete(cls, conversation_id: str):
        docker_client = cls._init_docker_client()
        try:
            container_name = CONTAINER_NAME_PREFIX + conversation_id
            container = docker_client.containers.get(container_name)
            container.remove(force=True)
        except docker.errors.APIError:
            pass
        except docker.errors.NotFound:
            pass
        finally:
            docker_client.close()
'''

docker-compose.yml:-
'''
services:
  reverse-proxy:
    image: nginx:latest
    network_mode: host
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - kooder
  kooder:
    # build:
    #   context: ./
    #   dockerfile: ./containers/app/Dockerfile
    image: ahmedatefabdelaziz62054/atef_hands:1.0
    container_name: kooder-app
    environment:
      # SANDBOX_RUNTIME_CONTAINER_IMAGE: ${SANDBOX_RUNTIME_CONTAINER_IMAGE:-docker.all-hands.dev/all-hands-ai/runtime:0.29-nikolaik}
      WORKSPACE_BASE: "/opt/workspace_base"
      WORKSPACE_MOUNT_PATH: "/opt/workspace_base"
      WORKSPACE_MOUNT_PATH_IN_SANDBOX: "/workspace"
      #- SANDBOX_USER_ID=${SANDBOX_USER_ID:-1234} # enable this only if you want a specific non-root sandbox user but you will have to manually adjust permissions of openhands-state for this user
      # WORKSPACE_MOUNT_PATH: ${WORKSPACE_BASE:-$PWD/workspace}
      GITHUB_APP_CLIENT_ID: 'xxxx'
      # Supabase Credentials
      SUPABASE_URL: "https://itfmemhnvkilnfqdmaye.supabase.co"
      SUPABASE_SERVICE_ROLE_KEY: 'x.x.x-x-x>
      SUPABASE_ANON_KEY: 'x.x.x'
      # AWS Credentials
      AWS_ACCESS_KEY_ID: "xxxxx"
      AWS_SECRET_ACCESS_KEY: "xxx/xxx"
      AWS_S3_ENDPOINT: "https://s3.eu-west-3.amazonaws.com"
      AWS_S3_SECURE: "true"
      AWS_S3_BUCKET: "testkooder"
      AWS_REGION: "eu-west-3"
      # APP MODE
      APP_MODE: "oss"
      # Domain
      MY_DOMAIN: "https://kooder.dev"
      # Logging
      # DEBUG: "true"
      LOG_TO_FILE: "true"
      # LLM API
      GOOGLE_API_KEY: "xxxx"
      # BILLING
      ENABLE_BILLING: "true"
      # STRIPE
      STRIPE_SECRET_KEY: "xxxx"
      STRIPE_WEBHOOK_SECRET: "xxxx"
      # REDIS
      REDIS_HOST: "master.kr-redis.05uotg.use1.cache.amazonaws.com:6379"
      ANTHROPIC_API_KEY: "sk-xxxx"
    ports:                 # ← NEW
      - "3000:3000"
    extra_hosts:
      - "host.docker.internal:host-gateway"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - ~/.openhands-state:/.openhands-state
      - /opt/workspace_base:/opt/workspace_base
    pull_policy: build
    stdin_open: true
    tty: true

'''
./nginx/conf.d/default.conf:-
'''
# /etc/nginx/conf.d/default.conf

# Define connection upgrade variable
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

# Redirect all HTTP traffic to HTTPS
server {
    listen 80;
    server_name kooder.dev www.kooder.dev *.kooder.dev;
    # Permanently redirect to HTTPS
    return 301 https://$host$request_uri;
}

# Main server block for primary domain
server {
    listen 443 ssl;
    server_name kooder.dev www.kooder.dev;

    # SSL cert settings
    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Enable debug logging for troubleshooting
    error_log /var/log/nginx/kooder-debug.log debug;

    # Socket.IO handling
    location /socket.io/ {
        # Forward all Socket.IO traffic to backend
        proxy_pass http://127.0.0.1:3000/socket.io/;
        
        # Enable WebSockets
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        
        # Critical for proper routing
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Long connection timeouts for Socket.IO
        proxy_connect_timeout 7d;
        proxy_send_timeout 7d; 
        proxy_read_timeout 7d;
        
        # Disable buffering to ensure real-time delivery
        proxy_buffering off;
        
        # Important for Socket.IO events
        tcp_nodelay on;
        
        # Allow web socket connections to stay open
        keepalive_timeout 65;
        
        # No client body size limit for websocket
        client_max_body_size 0;
    }

    # Standard traffic
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
    }
}

# Wildcard server block for subdomains
server {
    listen 443 ssl;
    server_name ~^(?<appsubdomain>[^.]+)\.kooder\.dev$;

    # SSL cert settings
    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Higher timeouts for sandbox applications - MOVED OUTSIDE THE LOCATION BLOCK
    proxy_connect_timeout 300s;
    proxy_send_timeout 300s;
    proxy_read_timeout 300s;

    # Socket.IO handling with subdomain awareness
    location /socket.io/ {
        # Route based on subdomain - IMPORTANT: Changed to 127.0.0.1
        if ($appsubdomain ~ ^[0-9]+$) {
            proxy_pass http://127.0.0.1:$appsubdomain/socket.io/;
        }
        # Default fallback
        proxy_pass http://127.0.0.1:3000/socket.io/;
        
        # Enable WebSockets
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        
        # Critical for proper routing
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Standard traffic - IMPORTANT: Changed to 127.0.0.1 
    location / {
        # Route based on subdomain
        if ($appsubdomain ~ ^[0-9]+$) {
            proxy_pass http://127.0.0.1:$appsubdomain;
        }
        # Default fallback
        proxy_pass http://127.0.0.1:3000;
        
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
        
        # WebSocket support
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
    }
}
'''
I got these logs:-
'''
19:43:52 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:43:52 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:43:53 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:43:53 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:43:53 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:43:53 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:43:53 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:43:53 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:43:53 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.005s, will retry...
19:43:53 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:43:53 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:43:54 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:43:54 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:43:54 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:43:54 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:43:54 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:43:54 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:43:54 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.004s, will retry...
19:43:54 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:43:54 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:43:55 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:43:55 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:43:55 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:43:55 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:43:55 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:43:55 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:43:55 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.004s, will retry...
19:43:55 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:43:55 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:43:56 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:43:56 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:43:56 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:43:56 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:43:56 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:43:56 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:43:56 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.005s, will retry...
19:43:56 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:43:56 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:43:57 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:43:57 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:43:57 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:43:57 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:43:57 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:43:57 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:43:57 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.004s, will retry...
19:43:57 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:43:57 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:43:58 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:43:58 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:43:58 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:43:58 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:43:58 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:43:58 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:43:58 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.004s, will retry...
19:43:58 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:43:58 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:43:59 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:43:59 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:43:59 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:43:59 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:43:59 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:43:59 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:43:59 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.005s, will retry...
19:43:59 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:43:59 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:44:00 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:44:00 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:44:00 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:44:00 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:44:00 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:44:00 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:44:00 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.004s, will retry...
19:44:00 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:44:00 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:44:01 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:44:01 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:44:01 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:44:01 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:44:01 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:44:01 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:44:01 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.004s, will retry...
19:44:01 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:44:01 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:44:02 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:44:02 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:44:02 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:44:02 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:44:02 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:44:02 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:44:02 - openhands:INFO: docker_runtime.py:562 - 🔍kooder_debugging: ❌ All 3 strategies failed after 0.004s, will retry...
19:44:02 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:44:02 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:44:03 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:44:03 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:44:03 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:44:03 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:44:03 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:44:03 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:44:03 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://host.docker.internal:30406/alive
19:44:03 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:03 - openhands:INFO: docker_runtime.py:553 - 🔍kooder_debugging: ✅ SUCCESSFUL connection to http://host.docker.internal:30406 after 0.041s
19:44:03 - openhands:INFO: docker_runtime.py:183 - 🔍kooder_debugging: Container alive check completed in 11.092s
19:44:03 - openhands:INFO: docker_runtime.py:200 - 🔍kooder_debugging: DockerRuntime.connect() COMPLETE in 11.099s
19:44:03 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://localhost:30406/alive
19:44:03 - openhands:INFO: action_execution_client.py:173 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
19:44:03 - openhands:INFO: manage_conversations.py:663 - Auto-generating title for conversation 3abe1cb9e8584f2b9440a7a56df4c043
INFO:     172.18.0.1:56144 - "GET /api/conversations/3abe1cb9e8584f2b9440a7a56df4c043 HTTP/1.1" 200 OK
19:44:04 - openhands:WARNING: docker_runtime.py:233 - 🔍kooder_debugging: Container monitoring timeout after 15s
19:44:04 - openhands:INFO: docker_runtime.py:429 - 🔍kooder_debugging: Container NetworkMode: unknown
19:44:04 - openhands:INFO: docker_runtime.py:444 - 🔍kooder_debugging: Network host: IP=
19:44:04 - openhands:INFO: docker_runtime.py:175 - 🔍kooder_debugging: Container initialization completed in 15.400s
19:44:04 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:44:04 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:44:04 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:44:04 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:44:04 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:44:04 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:44:04 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://host.docker.internal:30406/alive
19:44:04 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:04 - openhands:INFO: docker_runtime.py:553 - 🔍kooder_debugging: ✅ SUCCESSFUL connection to http://host.docker.internal:30406 after 0.008s
19:44:04 - openhands:INFO: docker_runtime.py:183 - 🔍kooder_debugging: Container alive check completed in 0.009s
19:44:04 - openhands:INFO: docker_runtime.py:188 - 🔍kooder_debugging: Setting up initial environment...
19:44:04 - openhands:INFO: action_execution_client.py:498 - 🔍 RUNTIME_DEBUG: run(CmdRunAction) called
19:44:04 - openhands:INFO: action_execution_client.py:399 - 🔍kooder_debugging: send_action_for_execution() started for ActionType.RUN
19:44:04 - openhands:INFO: action_execution_client.py:454 - 🔍kooder_debugging: Pre-execution checks completed in 0.000s
19:44:04 - openhands:INFO: action_execution_client.py:460 - 🔍kooder_debugging: Sending HTTP request to action execution server...
19:44:04 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request POST http://host.docker.internal:30406/execute_action
19:44:05 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:05 - openhands:INFO: action_execution_client.py:471 - 🔍kooder_debugging: HTTP request completed in 0.627s
19:44:05 - openhands:INFO: action_execution_client.py:481 - 🔍kooder_debugging: Response parsing completed in 0.000s
19:44:05 - openhands:INFO: action_execution_client.py:482 - 🔍kooder_debugging: send_action_for_execution() COMPLETE in 0.631s for ActionType.RUN
19:44:05 - openhands:INFO: action_execution_client.py:498 - 🔍 RUNTIME_DEBUG: run(CmdRunAction) called
19:44:05 - openhands:INFO: action_execution_client.py:399 - 🔍kooder_debugging: send_action_for_execution() started for ActionType.RUN
19:44:05 - openhands:INFO: action_execution_client.py:454 - 🔍kooder_debugging: Pre-execution checks completed in 0.000s
19:44:05 - openhands:INFO: action_execution_client.py:460 - 🔍kooder_debugging: Sending HTTP request to action execution server...
19:44:05 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request POST http://host.docker.internal:30406/execute_action
19:44:06 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:06 - openhands:INFO: action_execution_client.py:471 - 🔍kooder_debugging: HTTP request completed in 0.627s
19:44:06 - openhands:INFO: action_execution_client.py:481 - 🔍kooder_debugging: Response parsing completed in 0.000s
19:44:06 - openhands:INFO: action_execution_client.py:482 - 🔍kooder_debugging: send_action_for_execution() COMPLETE in 0.628s for ActionType.RUN
19:44:06 - openhands:INFO: docker_runtime.py:193 - 🔍kooder_debugging: Initial environment setup completed in 1.261s
19:44:06 - openhands:INFO: docker_runtime.py:200 - 🔍kooder_debugging: DockerRuntime.connect() COMPLETE in 16.714s
19:44:06 - openhands:INFO: agent_session.py:153 - 🔍kooder_debugging: Runtime creation finished in 16.735s, connected=True
19:44:06 - openhands:INFO: agent_session.py:154 - [Performance] Runtime initialization finished in 16.735 seconds
19:44:06 - openhands:INFO: agent_session.py:162 - 🔍kooder_debugging: Starting memory creation...
19:44:06 - openhands:INFO: agent_session.py:173 - 🔍kooder_debugging: Starting controller creation...
19:44:06 - openhands:INFO: state.py:146 - No state file found for session 3abe1cb9e8584f2b9440a7a56df4c043. A new state will be created.
19:44:06 - openhands:INFO: agent_session.py:482 - No global state file found for session 3abe1cb9e8584f2b9440a7a56df4c043. KooderAgent will start with a fresh state.
19:44:06 - openhands:INFO: agent_session.py:217 - 🔍kooder_debugging: Planner controller task created in 0.000s
19:44:06 - openhands:INFO: agent_session.py:218 - 🔍kooder_debugging: Executor controller task created in 0.001s
19:44:06 - openhands:INFO: agent_session.py:222 - 🔍kooder_debugging: Waiting for memory and controllers to complete...
19:44:06 - openhands:INFO: stream.py:394 - Subscribed memory/memory-KooderAgent to event stream for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=KooderAgent
19:44:06 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: KooderAgent with callback_id: memory-KooderAgent
19:44:06 - openhands:INFO: stream.py:394 - Subscribed memory/memory-ExecutorAgent to event stream for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=ExecutorAgent
19:44:06 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: ExecutorAgent with callback_id: memory-ExecutorAgent
19:44:06 - openhands:INFO: base.py:499 - [runtime 3abe1cb9e8584f2b9440a7a56df4c043] Selected repo: None, loading microagents from /workspace/.openhands/microagents (inside runtime)
19:44:06 - openhands:INFO: action_execution_client.py:506 - 🔍 RUNTIME_DEBUG: read called
19:44:06 - openhands:INFO: action_execution_client.py:399 - 🔍kooder_debugging: send_action_for_execution() started for ActionType.READ
19:44:06 - openhands:INFO: stream.py:394 - Subscribed agent_controller/3abe1cb9e8584f2b9440a7a56df4c043-KooderAgent to event stream for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=KooderAgent
emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
19:44:06 - openhands:INFO: stream.py:394 - Subscribed agent_controller/3abe1cb9e8584f2b9440a7a56df4c043-ExecutorAgent to event stream for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=ExecutorAgent
INFO:socketio.server:emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
19:44:06 - openhands:INFO: action_execution_client.py:454 - 🔍kooder_debugging: Pre-execution checks completed in 0.000s
-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
19:44:06 - openhands:INFO: agent_controller.py:154 - AgentController 3abe1cb9e8584f2b9440a7a56df4c043-KooderAgent for agent KooderAgent subscribed to its event stream KooderAgent
19:44:06 - openhands:INFO: agent_controller.py:154 - AgentController 3abe1cb9e8584f2b9440a7a56df4c043-ExecutorAgent for agent ExecutorAgent subscribed to its event stream ExecutorAgent
19:44:06 - openhands:INFO: action_execution_client.py:460 - 🔍kooder_debugging: Sending HTTP request to action execution server...
19:44:06 - openhands:INFO: agent_session.py:442 - Created controller (3abe1cb9e8584f2b9440a7a56df4c043-ExecutorAgent) for agent: ExecutorAgent using its event stream (agent: ExecutorAgent)
19:44:06 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request POST http://host.docker.internal:30406/execute_action
19:44:06 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:06 - openhands:INFO: action_execution_client.py:471 - 🔍kooder_debugging: HTTP request completed in 0.007s
19:44:06 - openhands:INFO: action_execution_client.py:481 - 🔍kooder_debugging: Response parsing completed in 0.000s
19:44:06 - openhands:INFO: action_execution_client.py:482 - 🔍kooder_debugging: send_action_for_execution() COMPLETE in 0.013s for ActionType.READ
19:44:06 - openhands:INFO: action_execution_client.py:267 - 🔍 RUNTIME_DEBUG: list_files called with path=/workspace/.openhands/microagents
19:44:06 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request POST http://host.docker.internal:30406/list_files
19:44:06 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:06 - openhands:INFO: action_execution_client.py:283 - 🔍 RUNTIME_DEBUG: list_files completed, found 0 files
19:44:06 - openhands:INFO: memory.py:240 - Loading user workspace microagents: []
19:44:06 - openhands:INFO: agent_session.py:468 - Created memory instance listening to event streams for agents: ['KooderAgent', 'ExecutorAgent']
19:44:06 - openhands:INFO: agent_session.py:442 - Created controller (3abe1cb9e8584f2b9440a7a56df4c043-KooderAgent) for agent: KooderAgent using its event stream (agent: KooderAgent)
19:44:06 - openhands:INFO: agent_session.py:235 - 🔍kooder_debugging: Memory creation completed in 0.221s
19:44:06 - openhands:INFO: agent_session.py:236 - 🔍kooder_debugging: Controllers creation completed in 0.221s
19:44:06 - openhands:INFO: agent_session.py:237 - 🔍kooder_debugging: Async gather completed in 0.120s
19:44:06 - openhands:INFO: agent_session.py:239 - [Performance] Controllers & Memory ready in 0.221 seconds
19:44:06 - openhands:INFO: agent_session.py:252 - 🔍kooder_debugging: All components initialized successfully
19:44:06 - openhands:INFO: base.py:308 - 🔍 RUNTIME_DEBUG: Starting _handle_action for ActionType.MESSAGE on stream KooderAgent
19:44:06 - openhands:INFO: base.py:315 - 🔍 RUNTIME_DEBUG: About to export git tokens for action 1
19:44:06 - openhands:INFO: base.py:318 - 🔍 RUNTIME_DEBUG: About to call run_action for ActionType.MESSAGE
19:44:06 - openhands:INFO: base.py:569 - 🔍 RUNTIME_DEBUG: run_action called for ActionType.MESSAGE
19:44:06 - openhands:INFO: base.py:572 - 🔍 RUNTIME_DEBUG: Action not runnable, returning appropriate observation
19:44:06 - openhands:INFO: base.py:322 - 🔍 RUNTIME_DEBUG: run_action completed successfully, got observation type: NullObservation
19:44:06 - openhands:INFO: base.py:350 - 🔍 RUNTIME_DEBUG: Processing observation normally, setting cause and metadata
19:44:06 - openhands:INFO: base.py:356 - 🔍 RUNTIME_DEBUG: Got NullObservation, returning without adding to stream
19:44:06 - openhands:INFO: agent_session.py:273 - 🔍kooder_debugging: Added initial message to planner stream
19:44:06 - openhands:INFO: agent_session.py:282 - 🔍kooder_debugging: Initial message handling completed in 0.412s
19:44:06 - openhands:INFO: agent_session.py:292 - 🔍kooder_debugging: AgentSession.start() COMPLETE | success=True | total=17.372s
19:44:06 - openhands:INFO: agent_session.py:293 - [Performance] AgentSession start complete | success=True | total=17.372 seconds
emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
INFO:socketio.server:emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
INFO:socketio.server:emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-06-11T19:44:06.300780","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false},"timeout":120.0}]
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-06-11T19:44:06.300780","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false},"timeout":120.0}]
-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-06-11T19:44:06.498170","source":"environment","message":"Agent state changed to AgentState.RUNNING","action":"change_agent_state","args":{"agent_state":"running","thought":""}}]
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-06-11T19:44:06.498170","source":"environment","message":"Agent state changed to AgentState.RUNNING","action":"change_agent_state","args":{"agent_state":"running","thought":""}}]
-GCk-mg7JdI8WnqQAAAA: Sending packet PING data None
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet PING data None
19:44:06 - openhands:INFO: base.py:308 - 🔍 RUNTIME_DEBUG: Starting _handle_action for ActionType.CHANGE_AGENT_STATE on stream KooderAgent
19:44:06 - openhands:INFO: base.py:315 - 🔍 RUNTIME_DEBUG: About to export git tokens for action 2
19:44:06 - openhands:INFO: base.py:318 - 🔍 RUNTIME_DEBUG: About to call run_action for ActionType.CHANGE_AGENT_STATE
19:44:06 - openhands:INFO: base.py:569 - 🔍 RUNTIME_DEBUG: run_action called for ActionType.CHANGE_AGENT_STATE
19:44:06 - openhands:INFO: base.py:572 - 🔍 RUNTIME_DEBUG: Action not runnable, returning appropriate observation
19:44:06 - openhands:INFO: base.py:322 - 🔍 RUNTIME_DEBUG: run_action completed successfully, got observation type: NullObservation
19:44:06 - openhands:INFO: base.py:350 - 🔍 RUNTIME_DEBUG: Processing observation normally, setting cause and metadata
19:44:06 - openhands:INFO: base.py:356 - 🔍 RUNTIME_DEBUG: Got NullObservation, returning without adding to stream
-GCk-mg7JdI8WnqQAAAA: Received packet PONG data 
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Received packet PONG data 
19:44:07 - openhands:INFO: agent_controller.py:597 - [Agent Controller 3abe1cb9e8584f2b9440a7a56df4c043-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.LOADING to AgentState.RUNNING
emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
INFO:socketio.server:emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-06-11T19:44:06.983479","source":"user","message":"Retrieving content for: hi","action":"recall","args":{"recall_type":"workspace_context","query":"hi","thought":""}}]
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-06-11T19:44:06.983479","source":"user","message":"Retrieving content for: hi","action":"recall","args":{"recall_type":"workspace_context","query":"hi","thought":""}}]
19:44:07 - openhands:INFO: base.py:308 - 🔍 RUNTIME_DEBUG: Starting _handle_action for ActionType.RECALL on stream KooderAgent
19:44:07 - openhands:INFO: base.py:315 - 🔍 RUNTIME_DEBUG: About to export git tokens for action 3
19:44:07 - openhands:INFO: base.py:318 - 🔍 RUNTIME_DEBUG: About to call run_action for ActionType.RECALL
19:44:07 - openhands:INFO: base.py:569 - 🔍 RUNTIME_DEBUG: run_action called for ActionType.RECALL
19:44:07 - openhands:INFO: base.py:572 - 🔍 RUNTIME_DEBUG: Action not runnable, returning appropriate observation
19:44:07 - openhands:INFO: base.py:322 - 🔍 RUNTIME_DEBUG: run_action completed successfully, got observation type: NullObservation
19:44:07 - openhands:INFO: base.py:350 - 🔍 RUNTIME_DEBUG: Processing observation normally, setting cause and metadata
19:44:07 - openhands:INFO: base.py:356 - 🔍 RUNTIME_DEBUG: Got NullObservation, returning without adding to stream
[Agent Controller 3abe1cb9e8584f2b9440a7a56df4c043-KooderAgent (KooderAgent)] LEVEL 0 LOCAL_STEP 0 GLOBAL_STEP 0
emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
INFO:socketio.server:emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
INFO:socketio.server:emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":4,"timestamp":"2025-06-11T19:44:07.192832","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running","reason":""}}]
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":4,"timestamp":"2025-06-11T19:44:07.192832","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running","reason":""}}]
-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":5,"timestamp":"2025-06-11T19:44:07.293332","source":"environment","message":"Added workspace context","cause":3,"observation":"recall","content":"Added workspace context","extras":{"recall_type":"workspace_context","repo_name":"","repo_directory":"","repo_instructions":"","runtime_hosts":{"https://50108.kooder.dev":50108,"https://59492.kooder.dev":59492},"additional_agent_instructions":"","date":"2025-06-11","microagent_knowledge":[]}}]
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":5,"timestamp":"2025-06-11T19:44:07.293332","source":"environment","message":"Added workspace context","cause":3,"observation":"recall","content":"Added workspace context","extras":{"recall_type":"workspace_context","repo_name":"","repo_directory":"","repo_instructions":"","runtime_hosts":{"https://50108.kooder.dev":50108,"https://59492.kooder.dev":59492},"additional_agent_instructions":"","date":"2025-06-11","microagent_knowledge":[]}}]
19:44:08 - openhands:INFO: action_execution_client.py:124 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.init called for sid=3abe1cb9e8584f2b9440a7a56df4c043
19:44:08 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=KooderAgent
19:44:08 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
19:44:08 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=ExecutorAgent
19:44:08 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
19:44:08 - openhands:INFO: action_execution_client.py:142 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.init completed
19:44:08 - openhands:INFO: docker_runtime.py:132 - 🔍kooder_debugging: DockerRuntime.connect() started for openhands-runtime-3abe1cb9e8584f2b9440a7a56df4c043
19:44:08 - openhands:INFO: docker_runtime.py:136 - 🔍kooder_debugging: Attempting to attach to existing container...
19:44:08 - openhands:INFO: docker_runtime.py:141 - 🔍kooder_debugging: Container attach completed in 0.003s
19:44:08 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:44:08 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:44:08 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:44:08 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:44:08 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:44:08 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:44:08 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://host.docker.internal:30406/alive
19:44:08 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:08 - openhands:INFO: docker_runtime.py:553 - 🔍kooder_debugging: ✅ SUCCESSFUL connection to http://host.docker.internal:30406 after 0.008s
19:44:08 - openhands:INFO: docker_runtime.py:183 - 🔍kooder_debugging: Container alive check completed in 0.010s
19:44:08 - openhands:INFO: docker_runtime.py:200 - 🔍kooder_debugging: DockerRuntime.connect() COMPLETE in 0.015s
19:44:08 - openhands:INFO: action_execution_client.py:267 - 🔍 RUNTIME_DEBUG: list_files called with path=None
19:44:08 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request POST http://host.docker.internal:30406/list_files
19:44:08 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:08 - openhands:INFO: action_execution_client.py:283 - 🔍 RUNTIME_DEBUG: list_files completed, found 0 files
19:44:08 - openhands:INFO: base.py:569 - 🔍 RUNTIME_DEBUG: run_action called for ActionType.READ
19:44:08 - openhands:INFO: base.py:605 - 🔍 RUNTIME_DEBUG: Calling specific action method: ActionType.READ
19:44:08 - openhands:INFO: action_execution_client.py:506 - 🔍 RUNTIME_DEBUG: read called
19:44:08 - openhands:INFO: action_execution_client.py:399 - 🔍kooder_debugging: send_action_for_execution() started for ActionType.READ
19:44:08 - openhands:INFO: action_execution_client.py:454 - 🔍kooder_debugging: Pre-execution checks completed in 0.000s
19:44:08 - openhands:INFO: action_execution_client.py:460 - 🔍kooder_debugging: Sending HTTP request to action execution server...
19:44:08 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request POST http://host.docker.internal:30406/execute_action
19:44:08 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:08 - openhands:INFO: action_execution_client.py:471 - 🔍kooder_debugging: HTTP request completed in 0.003s
19:44:08 - openhands:INFO: action_execution_client.py:481 - 🔍kooder_debugging: Response parsing completed in 0.000s
19:44:08 - openhands:INFO: action_execution_client.py:482 - 🔍kooder_debugging: send_action_for_execution() COMPLETE in 0.004s for ActionType.READ
19:44:08 - openhands:INFO: base.py:610 - 🔍 RUNTIME_DEBUG: Action method completed, got observation: ErrorObservation
INFO:     172.18.0.1:52892 - "GET /api/conversations/3abe1cb9e8584f2b9440a7a56df4c043/list-files HTTP/1.1" 200 OK
19:44:09 - openhands:INFO: action_execution_client.py:374 - 🔍 RUNTIME_DEBUG: get_vscode_token called, vscode_enabled=True
19:44:09 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://host.docker.internal:30406/vscode/connection_token
19:44:09 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:09 - openhands:INFO: action_execution_client.py:391 - 🔍 RUNTIME_DEBUG: get_vscode_token got new token
INFO:     172.18.0.1:52902 - "GET /api/conversations/3abe1cb9e8584f2b9440a7a56df4c043/vscode-url HTTP/1.1" 200 OK
19:44:09 - openhands:INFO: manage_conversations.py:663 - Auto-generating title for conversation 3abe1cb9e8584f2b9440a7a56df4c043
INFO:     172.18.0.1:52876 - "GET /api/conversations/3abe1cb9e8584f2b9440a7a56df4c043/web-hosts HTTP/1.1" 200 OK
emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
INFO:socketio.server:emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":6,"timestamp":"2025-06-11T19:44:09.350475","source":"agent","message":"Hello! How can I help you today?","action":"message","llm_metrics":{"accumulated_cost":0.011393750000000001,"accumulated_token_usage":{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":9043,"completion_tokens":9,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":""},"costs":[],"response_latencies":[],"token_usages":[{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":9043,"completion_tokens":9,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":"chatcmpl-e75a8ff9-a5cd-4a31-b051-6d7c38b619dc"}]},"args":{"content":"Hello! How can I help you today?","image_urls":null,"wait_for_response":true}}]
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":6,"timestamp":"2025-06-11T19:44:09.350475","source":"agent","message":"Hello! How can I help you today?","action":"message","llm_metrics":{"accumulated_cost":0.011393750000000001,"accumulated_token_usage":{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":9043,"completion_tokens":9,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":""},"costs":[],"response_latencies":[],"token_usages":[{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":9043,"completion_tokens":9,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":"chatcmpl-e75a8ff9-a5cd-4a31-b051-6d7c38b619dc"}]},"args":{"content":"Hello! How can I help you today?","image_urls":null,"wait_for_response":true}}]
19:44:09 - openhands:INFO: base.py:308 - 🔍 RUNTIME_DEBUG: Starting _handle_action for ActionType.MESSAGE on stream KooderAgent
19:44:09 - openhands:INFO: base.py:315 - 🔍 RUNTIME_DEBUG: About to export git tokens for action 6
19:44:09 - openhands:INFO: base.py:318 - 🔍 RUNTIME_DEBUG: About to call run_action for ActionType.MESSAGE
19:44:09 - openhands:INFO: base.py:569 - 🔍 RUNTIME_DEBUG: run_action called for ActionType.MESSAGE
19:44:09 - openhands:INFO: base.py:572 - 🔍 RUNTIME_DEBUG: Action not runnable, returning appropriate observation
19:44:09 - openhands:INFO: base.py:322 - 🔍 RUNTIME_DEBUG: run_action completed successfully, got observation type: NullObservation
19:44:09 - openhands:INFO: base.py:350 - 🔍 RUNTIME_DEBUG: Processing observation normally, setting cause and metadata
19:44:09 - openhands:INFO: base.py:356 - 🔍 RUNTIME_DEBUG: Got NullObservation, returning without adding to stream
INFO:     172.18.0.1:52914 - "PATCH /api/conversations/3abe1cb9e8584f2b9440a7a56df4c043 HTTP/1.1" 200 OK
19:44:09 - openhands:INFO: agent_controller.py:597 - [Agent Controller 3abe1cb9e8584f2b9440a7a56df4c043-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.RUNNING to AgentState.AWAITING_USER_INPUT
emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
INFO:socketio.server:emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":7,"timestamp":"2025-06-11T19:44:09.556499","source":"agent","message":"Retrieving content for: Hello! How can I help you today?","action":"recall","args":{"recall_type":"knowledge","query":"Hello! How can I help you today?","thought":""}}]
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":7,"timestamp":"2025-06-11T19:44:09.556499","source":"agent","message":"Retrieving content for: Hello! How can I help you today?","action":"recall","args":{"recall_type":"knowledge","query":"Hello! How can I help you today?","thought":""}}]
19:44:10 - openhands:INFO: base.py:308 - 🔍 RUNTIME_DEBUG: Starting _handle_action for ActionType.RECALL on stream KooderAgent
19:44:10 - openhands:INFO: base.py:315 - 🔍 RUNTIME_DEBUG: About to export git tokens for action 7
19:44:10 - openhands:INFO: base.py:318 - 🔍 RUNTIME_DEBUG: About to call run_action for ActionType.RECALL
19:44:10 - openhands:INFO: base.py:569 - 🔍 RUNTIME_DEBUG: run_action called for ActionType.RECALL
19:44:10 - openhands:INFO: base.py:572 - 🔍 RUNTIME_DEBUG: Action not runnable, returning appropriate observation
emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
INFO:socketio.server:emitting event "oh_event" to room:3abe1cb9e8584f2b9440a7a56df4c043 [/]
-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":8,"timestamp":"2025-06-11T19:44:09.751507","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
INFO:engineio.server:-GCk-mg7JdI8WnqQAAAA: Sending packet MESSAGE data 2["oh_event",{"id":8,"timestamp":"2025-06-11T19:44:09.751507","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
19:44:10 - openhands:INFO: base.py:322 - 🔍 RUNTIME_DEBUG: run_action completed successfully, got observation type: NullObservation
19:44:10 - openhands:INFO: base.py:350 - 🔍 RUNTIME_DEBUG: Processing observation normally, setting cause and metadata
19:44:10 - openhands:INFO: base.py:356 - 🔍 RUNTIME_DEBUG: Got NullObservation, returning without adding to stream
19:44:10 - openhands:INFO: manage_conversations.py:663 - Auto-generating title for conversation 3abe1cb9e8584f2b9440a7a56df4c043
19:44:11 - openhands:INFO: action_execution_client.py:267 - 🔍 RUNTIME_DEBUG: list_files called with path=None
19:44:11 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request POST http://host.docker.internal:30406/list_files
19:44:11 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:11 - openhands:INFO: action_execution_client.py:283 - 🔍 RUNTIME_DEBUG: list_files completed, found 0 files
19:44:11 - openhands:INFO: base.py:569 - 🔍 RUNTIME_DEBUG: run_action called for ActionType.READ
19:44:11 - openhands:INFO: base.py:605 - 🔍 RUNTIME_DEBUG: Calling specific action method: ActionType.READ
19:44:11 - openhands:INFO: action_execution_client.py:506 - 🔍 RUNTIME_DEBUG: read called
19:44:11 - openhands:INFO: action_execution_client.py:399 - 🔍kooder_debugging: send_action_for_execution() started for ActionType.READ
19:44:11 - openhands:INFO: action_execution_client.py:454 - 🔍kooder_debugging: Pre-execution checks completed in 0.000s
19:44:11 - openhands:INFO: action_execution_client.py:460 - 🔍kooder_debugging: Sending HTTP request to action execution server...
19:44:11 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request POST http://host.docker.internal:30406/execute_action
19:44:11 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:11 - openhands:INFO: action_execution_client.py:471 - 🔍kooder_debugging: HTTP request completed in 0.003s
19:44:11 - openhands:INFO: action_execution_client.py:481 - 🔍kooder_debugging: Response parsing completed in 0.000s
19:44:11 - openhands:INFO: action_execution_client.py:482 - 🔍kooder_debugging: send_action_for_execution() COMPLETE in 0.004s for ActionType.READ
19:44:11 - openhands:INFO: base.py:610 - 🔍 RUNTIME_DEBUG: Action method completed, got observation: ErrorObservation
INFO:     172.18.0.1:52920 - "GET /api/conversations/3abe1cb9e8584f2b9440a7a56df4c043/list-files HTTP/1.1" 200 OK
INFO:     172.18.0.1:52916 - "PATCH /api/conversations/3abe1cb9e8584f2b9440a7a56df4c043 HTTP/1.1" 200 OK
19:44:11 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=KooderAgent
19:44:11 - openhands:INFO: stream.py:211 - EventStream closed for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=KooderAgent
19:44:11 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=ExecutorAgent
19:44:11 - openhands:INFO: stream.py:211 - EventStream closed for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=ExecutorAgent
19:44:11 - openhands:INFO: action_execution_client.py:526 - 🔍 RUNTIME_DEBUG: close called
19:44:11 - openhands:INFO: action_execution_client.py:534 - 🔍 RUNTIME_DEBUG: close completed
19:44:12 - openhands:INFO: action_execution_client.py:124 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.init called for sid=3abe1cb9e8584f2b9440a7a56df4c043
19:44:12 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=KooderAgent
19:44:12 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
19:44:12 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=3abe1cb9e8584f2b9440a7a56df4c043, agent=ExecutorAgent
19:44:12 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
19:44:12 - openhands:INFO: action_execution_client.py:142 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.init completed
19:44:12 - openhands:INFO: docker_runtime.py:132 - 🔍kooder_debugging: DockerRuntime.connect() started for openhands-runtime-3abe1cb9e8584f2b9440a7a56df4c043
19:44:12 - openhands:INFO: docker_runtime.py:136 - 🔍kooder_debugging: Attempting to attach to existing container...
19:44:12 - openhands:INFO: docker_runtime.py:141 - 🔍kooder_debugging: Container attach completed in 0.002s
19:44:12 - openhands:INFO: docker_runtime.py:492 - 🔍kooder_debugging: Container status check: running
19:44:12 - openhands:INFO: docker_runtime.py:505 - 🔍kooder_debugging: Extracted port 30406 from API URL http://host.docker.internal:30406
19:44:12 - openhands:INFO: docker_runtime.py:523 - 🔍kooder_debugging: Trying 3 connection strategies
19:44:12 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 1/3: Testing http://localhost:30406
19:44:12 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 2/3: Testing http://127.0.0.1:30406
19:44:12 - openhands:INFO: docker_runtime.py:528 - 🔍kooder_debugging: Strategy 3/3: Testing http://host.docker.internal:30406
19:44:12 - openhands:INFO: action_execution_client.py:167 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://host.docker.internal:30406/alive
19:44:12 - openhands:INFO: action_execution_client.py:170 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
19:44:12 - openhands:INFO: docker_runtime.py:553 - 🔍kooder_debugging: ✅ SUCCESSFUL connection to http://host.docker.internal:30406 after 0.006s
19:44:12 - openhands:INFO: docker_runtime.py:183 - 🔍kooder_debugging: Container alive check completed in 0.006s
19:44:12 - openhands:INFO: docker_runtime.py:200 - 🔍kooder_debugging: DockerRuntime.connect() COMPLETE in 0.009s
'''
inside the sandbox logs:-
'''
root@ip-172-31-78-173:~# docker logs 3c1
19:44:02 - openhands:INFO: action_execution_server.py:578 - 🔍kooder_debugging: Starting action execution server...
19:44:02 - openhands:INFO: action_execution_server.py:579 - 🔍kooder_debugging: Port: 30406
19:44:02 - openhands:INFO: action_execution_server.py:580 - 🔍kooder_debugging: Working dir: /workspace
19:44:02 - openhands:INFO: action_execution_server.py:581 - 🔍kooder_debugging: Plugins: ['agent_skills', 'vscode']
19:44:02 - openhands:INFO: action_execution_server.py:582 - 🔍kooder_debugging: Username: root
19:44:02 - openhands:INFO: action_execution_server.py:583 - 🔍kooder_debugging: User ID: 0
19:44:02 - openhands:INFO: action_execution_server.py:589 - 🔍kooder_debugging: Port file written to /tmp/oh-server-url
19:44:02 - openhands:INFO: action_execution_server.py:919 - 🔍kooder_debugging: Starting FastAPI server on 0.0.0.0:30406
INFO:     Started server process [8]
INFO:     Waiting for application startup.
19:44:02 - openhands:INFO: action_execution_server.py:177 - No max memory limit set, using all available system memory
19:44:02 - openhands:INFO: action_execution_server.py:223 - 🔍kooder_debugging: ActionExecutor.ainit() started
19:44:02 - openhands:INFO: action_execution_server.py:224 - 🔍kooder_debugging: Working directory: /workspace
19:44:02 - openhands:INFO: action_execution_server.py:225 - 🔍kooder_debugging: Username: root
19:44:02 - openhands:INFO: action_execution_server.py:226 - 🔍kooder_debugging: User ID: 0
19:44:02 - openhands:INFO: action_execution_server.py:230 - 🔍kooder_debugging: Creating BashSession...
19:44:02 - openhands:INFO: action_execution_server.py:240 - 🔍kooder_debugging: BashSession created in 0.000s
19:44:02 - openhands:INFO: action_execution_server.py:244 - 🔍kooder_debugging: Initializing BashSession...
19:44:02 - openhands:INFO: action_execution_server.py:249 - 🔍kooder_debugging: BashSession initialization completed in 0.260s
19:44:02 - openhands:INFO: action_execution_server.py:250 - 🔍kooder_debugging: BashSession CWD: /workspace
19:44:02 - openhands:INFO: action_execution_server.py:255 - 🔍kooder_debugging: Starting parallel plugin initialization for 2 plugins: ['agent_skills', 'vscode']
19:44:02 - openhands:INFO: action_execution_server.py:294 - 🔍kooder_debugging: Initializing plugin: agent_skills
19:44:02 - openhands:INFO: action_execution_server.py:300 - 🔍kooder_debugging: Plugin agent_skills initialized in 0.000s
19:44:02 - openhands:INFO: action_execution_server.py:294 - 🔍kooder_debugging: Initializing plugin: vscode
19:44:02 - openhands:INFO: action_execution_server.py:300 - 🔍kooder_debugging: Plugin vscode initialized in 0.001s
19:44:02 - openhands:INFO: action_execution_server.py:263 - 🔍kooder_debugging: All plugins initialized in 0.001s
19:44:02 - openhands:INFO: action_execution_server.py:267 - 🔍kooder_debugging: Starting post-plugin initialization...
19:44:02 - openhands:INFO: action_execution_server.py:324 - 🔍kooder_debugging: Running 1 bash initialization commands...
19:44:03 - openhands:INFO: action_execution_server.py:334 - 🔍kooder_debugging: Init command 1/1 completed in 0.622s (exit_code: 0)
19:44:03 - openhands:INFO: action_execution_server.py:340 - 🔍kooder_debugging: All bash init commands completed in 0.623s
19:44:03 - openhands:INFO: action_execution_server.py:276 - 🔍kooder_debugging: Post-plugin initialization completed in 0.623s
19:44:03 - openhands:INFO: action_execution_server.py:281 - 🔍kooder_debugging: ActionExecutor.ainit() COMPLETE in 0.885s
19:44:03 - openhands:INFO: action_execution_server.py:284 - 🔍kooder_debugging: ActionExecutor ready to accept requests
19:44:03 - openhands:INFO: action_execution_server.py:285 - 🔍kooder_debugging: Server will be available on port 30406
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:30406 (Press CTRL+C to quit)
INFO:     172.18.0.2:55434 - "GET /alive HTTP/1.1" 200 OK
INFO:     172.18.0.2:55434 - "GET /alive HTTP/1.1" 200 OK
INFO:     172.18.0.2:55434 - "POST /execute_action HTTP/1.1" 200 OK
INFO:     172.18.0.2:55434 - "POST /execute_action HTTP/1.1" 200 OK
INFO:     172.18.0.2:55434 - "POST /execute_action HTTP/1.1" 200 OK
INFO:     172.18.0.2:55434 - "POST /list_files HTTP/1.1" 200 OK
INFO:     172.18.0.2:33000 - "GET /alive HTTP/1.1" 200 OK
INFO:     172.18.0.2:55434 - "POST /list_files HTTP/1.1" 200 OK
INFO:     172.18.0.2:55434 - "POST /execute_action HTTP/1.1" 200 OK
INFO:     172.18.0.2:55434 - "GET /vscode/connection_token HTTP/1.1" 200 OK
Server bound to 0.0.0.0:47898 (IPv4)
Extension host agent listening on 47898

[19:44:09] 

Web UI available at http://localhost:47898?tkn=41728bdd-2d78-4a31-90ff-4cc530fa8b12
[19:44:09] Extension host agent started.
[19:44:09] Started initializing default profile extensions in extensions installation folder. file:///root/.openvscode-server/extensions
[19:44:09] Completed initializing default profile extensions in extensions installation folder. file:///root/.openvscode-server/extensions
INFO:     172.18.0.2:55434 - "POST /list_files HTTP/1.1" 200 OK
INFO:     172.18.0.2:55434 - "POST /execute_action HTTP/1.1" 200 OK
INFO:     172.18.0.2:33000 - "GET /alive HTTP/1.1" 200 OK
root@ip-172-31-78-173:~# 
'''