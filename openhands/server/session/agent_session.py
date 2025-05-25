# /* FILE STATUS: PARTIAL
#  * Path: openhands/server/session/agent_session.py
#  * Action: UPDATE
#  * Lines: 70-175  (plus new timing + logging additions)
#  * Changes: [Parallelized controller and memory creation in start method, added fine-grained
#  *           performance timers & INFO-level logs for runtime, controller, memory, and total
#  *           session start-up durations]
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
from openhands.runtime.impl.remote.remote_runtime import RemoteRuntime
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
    user_id: str
    event_stream: EventStream
    # kooder_event_stream: EventStream
    # planner_event_stream: EventStream
    # executor_event_stream: EventStream
    file_store: FileStore
    controller: AgentController | None = None
    memory: Memory | None = None  # <-- new explicit attribute to hold Memory instance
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
        user_id: str,
        file_store: FileStore,
        status_callback: Callable | None = None,
    ):
        """Initializes a new instance of the Session class

        Parameters:
        - sid: The session ID
        - file_store: Instance of the FileStore
        """

        self.sid = sid
        self.event_stream = EventStream(sid, file_store, user_id)
        # self.kooder_event_stream = EventStream(sid, file_store, user_id, "kooder")
        # self.planner_event_stream = EventStream(sid, file_store, user_id, "PlannerAgent")
        # self.executor_event_stream = EventStream(sid, file_store, user_id, "ExecutorAgent")
        self.file_store = file_store
        self._status_callback = status_callback
        self.user_id = user_id
        self.logger = OpenHandsLoggerAdapter(
            extra={'session_id': sid, 'user_id': user_id}
        )

    async def start(
        self,
        runtime_name: str,
        config: AppConfig,
        kooder: Agent,
        planner: Agent,
        # executor: Agent,
        max_iterations: int,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
        selected_repository: str | None = None,
        selected_branch: str | None = None,
        initial_message: MessageAction | None = None,
    ):
        """Starts the Agent session
        Parameters:
        - runtime_name: The name of the runtime associated with the session
        - config:
        - agent:
        - max_iterations:
        - max_budget_per_task:
        - agent_to_llm_config:
        - agent_configs:
        """
        if self.controller or self.runtime:
            raise RuntimeError(
                'Session already started. You need to close this session and start a new one.'
            )

        if self._closed:
            self.logger.warning('Session closed before starting')
            return
        self._starting = True
        started_at_wall = time.time()            # wall-clock start (kept for legacy logic)
        started_at_perf = time.perf_counter()    # perf counter for total duration
        self._started_at = started_at_wall
        finished = False                         # For monitoring
        runtime_connected = False
        try:
            # self._create_security_analyzer(config.security.security_analyzer)

            # -------- Runtime initialisation timer --------
            t_runtime_start = time.perf_counter()
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                agent=kooder,  # Assuming kooder agent's sandbox_plugins are representative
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
                # Controller and Memory creation can be parallelized as they both depend on runtime
                # but not necessarily on each other directly for basic instantiation.

                controller_creation_task = call_sync_from_async(
                    self._create_controller,  # This method returns the controller
                    kooder,
                    config.security.confirmation_mode,
                    max_iterations,
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                )

                repo_directory = None
                if selected_repository:  # self.runtime is already set by _create_runtime
                    repo_directory = selected_repository.split('/')[-1]

                memory_creation_task = self._create_memory(  # This method returns memory
                    selected_repository=selected_repository,
                    repo_directory=repo_directory,
                )

                # -------- Controller & Memory initialisation timer --------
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
                # If runtime didn't connect, ensure controller and memory are None
                self.controller = None
                self.memory = None
                self.logger.warning(
                    'Runtime did not connect. Controller and Memory will not be initialized.'
                )

            # The commented out controllers (kooder, planner, executor) would follow a similar pattern
            # if they were to be individually managed. For now, kooder’s controller is the primary one.

            # Example for other controllers if they were active and independent:
            # if runtime_connected and self.runtime:
            #     planner_controller_task = call_sync_from_async(
            #         self._create_controller, planner, ...
            #     )
            #     executor_controller_task = call_sync_from_async(
            #         self._create_controller, executor, ...
            #     )
            #     # Await them, assign to self.planner_controller, self.executor_controller

            if not self._closed:
                if initial_message:
                    self.event_stream.add_event(initial_message, EventSource.USER)
                    self.event_stream.add_event(
                        ChangeAgentStateAction(AgentState.RUNNING),
                        EventSource.ENVIRONMENT,
                    )
                else:
                    self.event_stream.add_event(
                        ChangeAgentStateAction(AgentState.AWAITING_USER_INPUT),
                        EventSource.ENVIRONMENT,
                    )
            finished = True  # Mark as finished for logging purposes
        finally:
            self._starting = False

            # -------- Total session-start duration --------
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
        """Closes the Agent session"""
        if self._closed:
            return
        self._closed = True

        while self._starting and should_continue():
            self.logger.debug(
                f'Waiting for initialization to finish before closing session {self.sid}'
            )
            await asyncio.sleep(WAIT_TIME_BEFORE_CLOSE_INTERVAL)
            if time.time() <= self._started_at + WAIT_TIME_BEFORE_CLOSE:
                self.logger.error(
                    f'Waited too long for initialization to finish before closing session {self.sid}'
                )
                break

        # Close all event streams
        # for event_stream in [self.kooder_event_stream, self.planner_event_stream, self.executor_event_stream]:
        if self.event_stream is not None:
            self.event_stream.close()

        # Handle all controllers
        controllers = {
            "controller": self.controller
            # "kooder": self.kooder_controller,
            # "planner": self.planner_controller,
            # "executor": self.executor_controller
        }

        for controller_name, controller in controllers.items():
            if controller is not None:
                try:
                    end_state = controller.get_state()
                    end_state.save_to_session(self.sid, self.file_store, self.user_id)
                    await controller.close()
                    self.logger.debug(f"Closed {controller_name} controller")
                except Exception as e:
                    self.logger.error(f"Error closing {controller_name} controller: {e}")

        if self.runtime is not None:
            EXECUTOR.submit(self.runtime.close)

        if self.security_analyzer is not None:
            await self.security_analyzer.close()

    def _create_security_analyzer(self, security_analyzer: str | None):
        """Creates a SecurityAnalyzer instance that will be used to analyze the agent actions

        Parameters:
        - security_analyzer: The name of the security analyzer to use
        """

        if security_analyzer:
            self.logger.debug(f'Using security analyzer: {security_analyzer}')
            self.security_analyzer = options.SecurityAnalyzers.get(
                security_analyzer, SecurityAnalyzer
            )(self.event_stream)

    async def _create_runtime(
        self,
        runtime_name: str,
        config: AppConfig,
        agent: Agent,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
        selected_repository: str | None = None,
        selected_branch: str | None = None,
    ) -> bool:
        """Creates a runtime instance

        Parameters:
        - runtime_name: The name of the runtime associated with the session
        - config:
        - agent:

        Return True on successfully connected, False if could not connect.
        Raises if already created, possibly in other situations.
        """

        if self.runtime is not None:
            raise RuntimeError('Runtime already created')

        # self.logger.info(f'Initializing runtime `{runtime_name}` now...')
        # runtime_cls = get_runtime_cls(runtime_name)

        # if runtime_cls == RemoteRuntime:
        #     self.runtime = runtime_cls(
        #         config=config,
        #         event_stream=self.event_stream,
        #         user_id=self.user_id,
        #         sid=self.sid,
        #         plugins=agent.sandbox_plugins,
        #         status_callback=self._status_callback,
        #         headless_mode=False,
        #         attach_to_existing=False,
        #         git_provider_tokens=git_provider_tokens,
        #     )
        # else:
        provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens
            or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({}))
        )
        env_vars = await provider_handler.get_env_vars(expose_secrets=True)

        self.runtime = DockerRuntime(
            config=config,
            event_stream=self.event_stream,
            user_id=self.user_id,
            sid=self.sid,
            plugins=agent.sandbox_plugins,
            status_callback=self._status_callback,
            headless_mode=False,
            attach_to_existing=False,
            env_vars=env_vars,
        )

        # FIXME: this sleep is a terrible hack.
        # This is to give the websocket a second to connect, so that
        # the status messages make it through to the frontend.
        # We should find a better way to plumb status messages through.
        # RECOMMENDATION: Investigate replacing this sleep with a more robust synchronization
        # mechanism for frontend status messages if it causes noticeable delays or issues.
        # await asyncio.sleep(1)
        try:
            await self.runtime.connect()
        except AgentRuntimeUnavailableError as e:
            self.logger.error(f'Runtime initialization failed: {e}')
            if self._status_callback:
                self._status_callback(
                    'error', 'STATUS$ERROR_RUNTIME_DISCONNECTED', str(e)
                )
            return False

        if selected_repository and git_provider_tokens:
            await call_sync_from_async(
                self.runtime.clone_repo,
                git_provider_tokens,
                selected_repository,
                selected_branch,
            )
            await call_sync_from_async(self.runtime.maybe_run_setup_script)

        # self.logger.debug(
        #     f'Runtime initialized with plugins: {[plugin.name for plugin in self.runtime.plugins]}'
        # )
        return True

    def _create_controller(
        self,
        agent: Agent,
        confirmation_mode: bool,
        max_iterations: int,
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
    ) -> AgentController:
        """Creates an AgentController instance

        Parameters:
        - agent:
        - confirmation_mode: Whether to use confirmation mode
        - max_iterations:
        - max_budget_per_task:
        - agent_to_llm_config:
        - agent_configs:
        """

        # This method is now called via call_sync_from_async, so self.controller check is less relevant here
        # as it's assigned after this method returns.
        # if self.controller is not None:
        #     raise RuntimeError('Controller already created')
        if self.runtime is None:
            raise RuntimeError(
                'Runtime must be initialized before the agent controller'
            )

        msg = (
            '\n--------------------------------- OpenHands Configuration ---------------------------------\n'
            f'LLM: {agent.llm.config.model}\n'
            f'Base URL: {agent.llm.config.base_url}\n'
        )

        msg += (
            f'Agent: {agent.name}\n'
            f'Runtime: {self.runtime.__class__.__name__}\n'
            f'Plugins: {agent.sandbox_plugins}\n'
            '-------------------------------------------------------------------------------------------'
        )
        self.logger.debug(msg)

        controller = AgentController(
            sid=self.sid,
            event_stream=self.event_stream,
            agent=agent,
            max_iterations=int(max_iterations),
            max_budget_per_task=max_budget_per_task,
            agent_to_llm_config=agent_to_llm_config,
            agent_configs=agent_configs,
            confirmation_mode=confirmation_mode,
            headless_mode=False,
            status_callback=self._status_callback,
            initial_state=self._maybe_restore_state(),
        )

        return controller

    async def _create_memory(
        self, selected_repository: str | None, repo_directory: str | None
    ) -> Memory:
        memory = Memory(
            event_stream=self.event_stream,
            sid=self.sid,
            status_callback=self._status_callback,
        )

        if self.runtime:
            # sets available hosts and other runtime info
            memory.set_runtime_info(self.runtime)

            # loads microagents from repo/.openhands/microagents
            microagents: list[BaseMicroAgent] = await call_sync_from_async(
                self.runtime.get_microagents_from_selected_repo, selected_repository
            )
            memory.load_user_workspace_microagents(microagents)

            if selected_repository and repo_directory:
                memory.set_repository_info(selected_repository, repo_directory)
        return memory

    def _maybe_restore_state(self) -> State | None:
        """Helper method to handle state restore logic."""
        restored_state = None

        # Attempt to restore the state from session.
        # Use a heuristic to figure out if we should have a state:
        # if we have events in the stream.
        try:
            restored_state = State.restore_from_session(
                self.sid, self.file_store, self.user_id
            )
            self.logger.debug(f'Restored state from session, sid: {self.sid}')
        except Exception as e:
            if self.event_stream.get_latest_event_id() > 0:
                # if we have events, we should have a state
                self.logger.warning(f'State could not be restored: {e}')
            else:
                self.logger.debug('No events found, no state to restore')
        return restored_state

    def get_state(self) -> AgentState | None:
        controller = self.controller
        if controller:
            return controller.state.agent_state
        if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE:
            # If 5 minutes have elapsed and we still don't have a controller, something has gone wrong
            return AgentState.ERROR
        return None

    def is_closed(self) -> bool:
        return self._closed
