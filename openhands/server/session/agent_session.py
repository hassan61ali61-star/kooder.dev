# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/session/agent_session.py
#  * Action: REPLACE
#  */
import asyncio
import time
from logging import LoggerAdapter
from types import MappingProxyType
from typing import Callable, cast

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
# from openhands.runtime.impl.remote.remote_runtime import RemoteRuntime # Assuming this might be used or was relevant
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import EXECUTOR, call_sync_from_async
from openhands.utils.shutdown_listener import should_continue

WAIT_TIME_BEFORE_CLOSE = 90
WAIT_TIME_BEFORE_CLOSE_INTERVAL = 5


class AgentSession:
    """Represents a session with an Agent

    Attributes:
        controller: The AgentController instance for controlling the agent.
    """

    sid: str
    user_id: str | None # user_id can be None
    event_stream: EventStream
    # kooder_event_stream: EventStream # Example for future multi-stream setup
    # planner_event_stream: EventStream # Example for future multi-stream setup
    # executor_event_stream: EventStream # Example for future multi-stream setup
    file_store: FileStore
    controller: AgentController | None = None
    memory: Memory | None = None
    runtime: Runtime | None = None
    security_analyzer: SecurityAnalyzer | None = None
    _starting: bool = False
    _started_at: float = 0
    _closed: bool = False
    loop: asyncio.AbstractEventLoop | None = None
    logger: LoggerAdapter

    def __init__(
        self,
        sid: str,
        user_id: str | None, # user_id can be None
        file_store: FileStore,
        status_callback: Callable | None = None,
    ):
        """Initializes a new instance of the Session class

        Parameters:
        - sid: The session ID
        - user_id: The user ID (can be None for global sessions)
        - file_store: Instance of the FileStore
        - status_callback: Optional callback for status updates
        """

        self.sid = sid
        self.user_id = user_id
        self.file_store = file_store
        self._status_callback = status_callback
        
        self.logger = OpenHandsLoggerAdapter(
            extra={'session_id': sid, 'user_id': user_id or 'global'}
        )

        # Initialize the main event stream for a default/primary agent.
        # For this phase, we'll assume "PlannerAgent" is the primary agent
        # as it's often the entry point in many OpenHands configurations.
        # This name will be used in the event storage path: .../{sid}/PlannerAgent/events/
        # If no specific agent is acting as "main", a generic name like "default_agent" could be used.
        self.event_stream = EventStream(sid, file_store, user_id, agent_name="PlannerAgent") 
                                                                    # ^ MODIFIED: Added agent_name

        # Example for future multi-agent setup:
        # self.kooder_event_stream = EventStream(sid, file_store, user_id, agent_name="Kooder")
        # self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="PlannerAgent")
        # self.executor_event_stream = EventStream(sid, file_store, user_id, agent_name="ExecutorAgent")


    async def start(
        self,
        runtime_name: str,
        config: AppConfig,
        kooder: Agent, # In user's session.py, this is PlannerAgent instance
        planner: Agent, # Also PlannerAgent instance
        # executor: Agent, # Not used currently
        max_iterations: int,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
        selected_repository: str | None = None,
        selected_branch: str | None = None,
        initial_message: MessageAction | None = None,
    ):
        if self.controller or self.runtime:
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
        finished = False
        runtime_connected = False
        try:
            # self._create_security_analyzer(config.security.security_analyzer) # Assuming this uses self.event_stream

            t_runtime_start = time.perf_counter()
            # The kooder agent (which is planner in the provided session.py) is passed.
            # Its sandbox_plugins will be used. Runtime subscribes to self.event_stream.
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                agent=kooder, 
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
            )
            runtime_init_duration = time.perf_counter() - t_runtime_start
            self.logger.info(
                '[Performance] Runtime initialization finished in %.3f seconds',
                runtime_init_duration,
            )

            if runtime_connected and self.runtime:
                # The main controller is created with the `kooder` agent (which is PlannerAgent)
                # and `self.event_stream` (which is now PlannerAgent's stream).
                controller_creation_task = call_sync_from_async(
                    self._create_controller,
                    kooder, # This is the PlannerAgent instance
                    config.security.confirmation_mode,
                    max_iterations,
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                )

                repo_directory = None
                if selected_repository:
                    repo_directory = selected_repository.split('/')[-1]

                # Memory is created with `self.event_stream` (PlannerAgent's stream).
                memory_creation_task = self._create_memory(
                    selected_repository=selected_repository,
                    repo_directory=repo_directory,
                )

                t_ctrl_mem_start = time.perf_counter()
                created_controller, created_memory = await asyncio.gather(
                    controller_creation_task,
                    memory_creation_task,
                )
                ctrl_mem_init_duration = time.perf_counter() - t_ctrl_mem_start
                self.logger.info(
                    '[Performance] Controller & Memory ready in %.3f seconds',
                    ctrl_mem_init_duration,
                )

                self.controller = created_controller
                self.memory = created_memory
            else:
                self.controller = None
                self.memory = None
                self.logger.warning(
                    'Runtime did not connect. Controller and Memory will not be initialized.'
                )

            if not self._closed:
                if initial_message:
                    self.event_stream.add_event(initial_message, EventSource.USER)
                    self.event_stream.add_event(
                        ChangeAgentStateAction(AgentState.RUNNING, ''), # Added empty thought
                        EventSource.ENVIRONMENT,
                    )
                else:
                    self.event_stream.add_event(
                        ChangeAgentStateAction(AgentState.AWAITING_USER_INPUT, ''), # Added empty thought
                        EventSource.ENVIRONMENT,
                    )
            finished = True
        finally:
            self._starting = False
            total_start_duration = time.perf_counter() - started_at_perf
            success = (
                finished
                and runtime_connected
                and bool(self.controller)
                and bool(self.memory)
            )
            self.logger.info(
                '[Performance] Session start complete | success=%s | total=%.3f seconds',
                success,
                total_start_duration,
            )

    async def close(self):
        if self._closed:
            return
        self._closed = True

        while self._starting and should_continue():
            self.logger.debug(
                f'Waiting for initialization to finish before closing session {self.sid}'
            )
            await asyncio.sleep(WAIT_TIME_BEFORE_CLOSE_INTERVAL)
            # Check against perf_counter if _started_at was set with it, or ensure consistency
            if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE: # Using time.time() consistent with _started_at
                self.logger.error(
                    f'Waited too long for initialization to finish before closing session {self.sid}'
                )
                break
        
        # Close the main event stream
        if self.event_stream is not None:
            self.event_stream.close()
        # If other agent-specific streams were initialized, they would be closed here too:
        # if self.kooder_event_stream is not None: self.kooder_event_stream.close()
        # etc.

        controllers = {
            "controller": self.controller
            # Potentially other controllers if they were managed directly by AgentSession
        }

        for controller_name, controller_instance in controllers.items():
            if controller_instance is not None:
                try:
                    end_state = controller_instance.get_state() # This is a State object
                    # State saving path does not yet include agent_name, events are separate
                    end_state.save_to_session(self.sid, self.file_store, self.user_id) 
                    await controller_instance.close()
                    self.logger.debug(f"Closed {controller_name} controller")
                except Exception as e:
                    self.logger.error(f"Error closing {controller_name} controller: {e}", exc_info=True)

        if self.runtime is not None:
            # Ensure runtime close is thread-safe if it involves blocking IO
            await call_sync_from_async(self.runtime.close) # Assuming runtime.close() can be sync

        if self.security_analyzer is not None:
            await self.security_analyzer.close()
        
        self.logger.info(f"AgentSession {self.sid} closed.")


    def _create_security_analyzer(self, security_analyzer_name: str | None):
        if security_analyzer_name:
            self.logger.debug(f'Using security analyzer: {security_analyzer_name}')
            # SecurityAnalyzer is initialized with the main event_stream
            self.security_analyzer = options.SecurityAnalyzers.get(
                security_analyzer_name, SecurityAnalyzer
            )(self.event_stream)

    async def _create_runtime(
        self,
        runtime_name: str,
        config: AppConfig,
        agent: Agent, # The agent whose plugins are used for runtime setup
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
        selected_repository: str | None = None,
        selected_branch: str | None = None,
    ) -> bool:
        if self.runtime is not None:
            raise RuntimeError('Runtime already created')

        provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens
            or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({}))
        )
        env_vars = await provider_handler.get_env_vars(expose_secrets=True)

        # Runtime is initialized with the main event_stream
        # TODO: Decide if RemoteRuntime is a valid option or if DockerRuntime is always used.
        # For now, assuming DockerRuntime as per the provided snippet.
        # if runtime_name == "remote": # Made-up check, replace with actual
        #     self.runtime = RemoteRuntime(...) 
        # else:
        self.runtime = DockerRuntime(
            config=config,
            event_stream=self.event_stream, # Main agent's stream
            user_id=self.user_id,
            sid=self.sid,
            plugins=agent.sandbox_plugins,
            status_callback=self._status_callback,
            headless_mode=False, # Assuming not headless from context
            attach_to_existing=False, # Default
            env_vars=env_vars,
        )
        
        try:
            await self.runtime.connect()
        except AgentRuntimeUnavailableError as e:
            self.logger.error(f'Runtime initialization failed: {e}')
            if self._status_callback:
                self._status_callback(
                    'error', 'STATUS$ERROR_RUNTIME_DISCONNECTED', str(e)
                )
            return False

        if selected_repository and git_provider_tokens: # git_provider_tokens check ensures tokens are available
            await call_sync_from_async(
                self.runtime.clone_repo,
                git_provider_tokens,
                selected_repository,
                selected_branch,
            )
            await call_sync_from_async(self.runtime.maybe_run_setup_script)
        return True

    def _create_controller(
        self,
        agent: Agent, # The specific agent instance for this controller
        confirmation_mode: bool,
        max_iterations: int,
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
    ) -> AgentController:
        if self.runtime is None:
            raise RuntimeError(
                'Runtime must be initialized before the agent controller'
            )

        # Controller is initialized with the main event_stream
        # (which is now agent-specific, e.g., PlannerAgent's stream)
        controller = AgentController(
            sid=self.sid, # Session ID, not agent specific ID for controller
            event_stream=self.event_stream, # Main agent's stream
            agent=agent,
            max_iterations=int(max_iterations),
            max_budget_per_task=max_budget_per_task,
            agent_to_llm_config=agent_to_llm_config,
            agent_configs=agent_configs,
            confirmation_mode=confirmation_mode,
            headless_mode=False, # Assuming not headless
            status_callback=self._status_callback,
            initial_state=self._maybe_restore_state(), # State restoration path might need agent awareness if states are also split
        )
        self.logger.info(f"Created controller for agent: {agent.name} using event stream for agent: {self.event_stream.agent_name}")
        return controller

    async def _create_memory(
        self, selected_repository: str | None, repo_directory: str | None
    ) -> Memory:
        # Memory is initialized with the main event_stream
        memory = Memory(
            event_stream=self.event_stream, # Main agent's stream
            sid=self.sid,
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
        
        self.logger.info(f"Created memory instance using event stream for agent: {self.event_stream.agent_name}")
        return memory

    def _maybe_restore_state(self) -> State | None:
        restored_state = None
        # State restoration path does not yet include agent_name.
        # For this phase, agent state remains session-global.
        try:
            restored_state = State.restore_from_session(
                self.sid, self.file_store, self.user_id
            )
            self.logger.debug(f'Restored state from session, sid: {self.sid}')
        except Exception as e:
            # Check if any events exist in the primary (agent-specific) stream
            # or potentially a shared stream if that was the old behavior.
            # get_latest_event_id() on self.event_stream will check its specific path.
            if self.event_stream.get_latest_event_id() > -1: # Changed from > 0 to > -1 as 0 is a valid ID
                self.logger.warning(f'State could not be restored for session {self.sid}: {e}', exc_info=True)
            else:
                self.logger.debug(f'No events found in stream for agent {self.event_stream.agent_name}, no state to restore for session {self.sid}')
        return restored_state

    def get_state(self) -> AgentState | None:
        controller = self.controller
        if controller:
            return controller.state.agent_state
        if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE:
            return AgentState.ERROR
        return None # Or AgentState.LOADING if appropriate before controller is up

    def is_closed(self) -> bool:
        return self._closed