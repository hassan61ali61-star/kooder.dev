# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/session/agent_session.py
#  * Action: REPLACE
#  * Changes: [Fixed memory parameter for add_mcp_tools_to_agent.
#  *           Reordered operations to create memory before MCP tools.
#  *           Added MCP tools support for executor agent.
#  *           Kept ensure_executor synchronous for compatibility.]
#  */
import asyncio
import time
from logging import LoggerAdapter
from types import MappingProxyType
from typing import Callable, cast, List, Optional, Dict
from copy import deepcopy

from openhands.events.observation import AgentStateChangedObservation
from openhands.controller import AgentController
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig, AppConfig, LLMConfig, MCPConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema.agent import AgentState
from openhands.events.action import ChangeAgentStateAction, MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream, EventStreamSubscriber
from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderHandler
from openhands.mcp import add_mcp_tools_to_agent
from openhands.memory.memory import Memory
from openhands.microagent.microagent import BaseMicroagent
from openhands.runtime import DockerRuntime
from openhands.runtime.base import Runtime
# from openhands.runtime.impl.remote.remote_runtime import RemoteRuntime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import EXECUTOR, call_sync_from_async
from openhands.utils.shutdown_listener import should_continue

WAIT_TIME_BEFORE_CLOSE = 90
WAIT_TIME_BEFORE_CLOSE_INTERVAL = 5

# NEW: Needed for planner-stream error surfacing from the executor gate
from openhands.events.observation.error import ErrorObservation


class AgentSession:
    sid: str
    user_id: str | None
    file_store: FileStore
    
    # Event Streams for different agents
    planner_event_stream: EventStream
    executor_event_stream: EventStream | None
    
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

    # Executor agent instance for lazy initialization
    _executor_agent_template: Optional[Agent] = None
    
    # Session configuration for lazy initialization
    max_iterations: int = 0
    agent_to_llm_config: Optional[dict[str, LLMConfig]] = None
    agent_configs: Optional[dict[str, AgentConfig]] = None
    headless_mode: bool = False
    
    # MCP configuration storage for lazy initialization
    _mcp_config: Optional[MCPConfig] = None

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
        self.logger.info(
            f'🔍plan_debugging: AgentSession.__init__ called. '
            f'SID: {sid}, User ID: {user_id}'
        )
        self._start_count = 0

        self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="KooderAgent")
        
        # 2️⃣ 𝗟𝗮𝘇𝘆 init — Executor is created only on first use
        self.executor_event_stream = None
        self.executor_controller = None
        self._executor_agent_template = None   # keep a template to clone
        
        # Store MCP config for lazy initialization
        self._mcp_config = None

        # Alias primary stream/controller for convenience and minimal changes to some existing logic
        self.event_stream = self.planner_event_stream 
        # self.controller will be aliased after planner_controller is created in start()

        self.loop = asyncio.get_event_loop() # Get loop in init

    # ────────────────────────────────────────────────────────────────
    # Executor gating helpers
    # ────────────────────────────────────────────────────────────────
    def _extract_mode_and_complexity(self) -> tuple[str | None, str | None]:
        """
        Return normalized strings for mode and task_complexity from the *effective*
        Executor config (falling back to Planner's if needed).
        """
        def norm(x):
            if x is None:
                return None
            return str(getattr(x, "value", getattr(x, "name", x))).lower()

        cfg = None
        if self.agent_configs and "ExecutorAgent" in self.agent_configs:
            cfg = self.agent_configs["ExecutorAgent"]
        elif self.planner_controller and getattr(self.planner_controller, "agent", None):
            cfg = self.planner_controller.agent.config  # fallback

        mode = norm(getattr(cfg, "mode", None)) if cfg else None
        task_complexity = norm(getattr(cfg, "task_complexity", None)) if cfg else None
        return mode, task_complexity

    def is_executor_allowed(self) -> tuple[bool, str]:
        """
        Policy: allow executor ONLY when mode == 'ep' and task_complexity == 'complex'.
        Returns (allowed, reason_if_denied).
        """
        mode, complexity = self._extract_mode_and_complexity()
        if mode == "ep" and complexity == "complex":
            return True, ""
        reason = (
            f"Executor gated: requires mode=EP and task_complexity=complex "
            f"(got mode={mode or 'unset'}, task_complexity={complexity or 'unset'})."
        )
        return False, reason

    # ────────────────────────────────────────────────────────────────
    # ensure_executor() – safe to call any time, idempotent
    # ────────────────────────────────────────────────────────────────
    def ensure_executor(self) -> None:
        """
        Lazily spin-up the Executor controller and make sure its event stream is
        visible to both the Planner *and* the server-side Session.

        Calling this a second time is a no-op.
        """
        self.logger.info(
            f'🔍plan_debugging: ensure_executor called. '
            f'Executor controller exists: {self.executor_controller is not None}'
        )
        # 0️⃣ Executor already running? – bail out
        if self.executor_controller is not None:
            return

        # 0.5️⃣ Policy gate — only allow when (mode == EP) AND (task_complexity == complex)
        allowed, reason = self.is_executor_allowed()
        if not allowed:
            self.logger.warning(f"[ExecutorGate] {reason}")
            # Surface a helpful message to the Planner stream so the UI explains why delegation failed
            try:
                self.planner_event_stream.add_event(
                    ErrorObservation(content=reason), EventSource.AGENT
                )
            except Exception:
                # best-effort; never block
                pass
            return

        # 1️⃣ Build a fresh event-stream for the Executor
        self.executor_event_stream = EventStream(
            self.sid, self.file_store, self.user_id, agent_name="ExecutorAgent"
        )

        # 🔥 FIX: Subscribe Memory and Runtime to the new executor stream
        agent_id_suffix = self.executor_event_stream.agent_name
        
        if self.memory:
            # Add to memory's list
            self.memory.event_streams.append(self.executor_event_stream)
            # Subscribe using the same pattern as in Memory.__init__
            callback_id = f"{EventStreamSubscriber.MEMORY.value}-{agent_id_suffix}"
            self.executor_event_stream.subscribe(
                EventStreamSubscriber.MEMORY,
                self.memory.on_event,
                callback_id,
            )
            
        if self.runtime:
            # Add to runtime's list  
            self.runtime.event_streams.append(self.executor_event_stream)
            # Subscribe using the same pattern as in Runtime.__init__
            callback_id = f"{EventStreamSubscriber.RUNTIME.value}-{agent_id_suffix}"
            self.executor_event_stream.subscribe(
                EventStreamSubscriber.RUNTIME,
                self.runtime.on_event,
                callback_id,
            )

        # 2️⃣ Clone the template agent so token counters start at 0
        executor_agent = self._executor_agent_template

        # CHANGE: Add MCP tools to executor - handle async call from sync context
        if self.runtime and self.memory and self._mcp_config:
            import asyncio
            
            # Create the coroutine
            add_mcp_coro = add_mcp_tools_to_agent(
                executor_agent,
                self.runtime,
                self.memory,
            )
            
            # We know this is called from _handle_action which is async,
            # so there should always be a running loop
            try:
                loop = asyncio.get_running_loop()
                # Create a task that will run in the background
                task = loop.create_task(add_mcp_coro)
                
                # Add error handling callback
                def handle_mcp_result(future):
                    try:
                        future.result()
                        self.logger.info("MCP tools successfully added to ExecutorAgent")
                    except Exception as e:
                        self.logger.error(f"Failed to add MCP tools to ExecutorAgent: {e}", exc_info=True)
                        # Continue anyway - executor can work without MCP tools
                
                task.add_done_callback(handle_mcp_result)
                
                # IMPORTANT: Give the task a moment to start
                # This helps ensure MCP tools are added before the executor starts processing
                # Since we're in a sync function, we can't await, but we can yield control briefly
                import time
                time.sleep(0.01)  # Brief yield to allow task to start
                
            except RuntimeError as e:
                # Shouldn't happen since ensure_executor is called from async context
                self.logger.error(
                    f"Unexpected: No running event loop in ensure_executor. "
                    f"MCP tools not added to ExecutorAgent. Error: {e}"
                )
                # Continue without MCP tools rather than failing
        else:
            self.logger.warning(
                f"Cannot add MCP tools to ExecutorAgent. "
                f"Runtime: {self.runtime is not None}, "
                f"Memory: {self.memory is not None}, "
                f"MCP Config: {self._mcp_config is not None}"
            )

        # 3️⃣ Instantiate the controller
        self.executor_controller = AgentController(
            sid=f"{self.sid}-Executor",
            agent=executor_agent,
            event_stream=self.executor_event_stream,
            max_iterations=self.max_iterations,
            agent_to_llm_config=self.agent_to_llm_config,
            agent_configs=self.agent_configs,
            other_agent_streams={"KooderAgent": self.planner_event_stream},  # 🔥 FIX: Add planner stream reference
            headless_mode=self.headless_mode,
            status_callback=self._status_callback,
        )

        # 4️⃣ Let the Planner know the Executor exists
        if self.planner_controller:
            self.planner_controller.other_agent_streams["ExecutorAgent"] = (
                self.executor_event_stream
            )

        # 5️⃣ Cross-references so either controller can call ensure_executor()
        self.executor_controller.session = self
        if self.planner_controller and not hasattr(self.planner_controller, 'session'):
            self.planner_controller.session = self
            self.logger.info(f"🔍 DELEGATION_DEBUG: Updated session reference on planner controller during executor init")

        # 6️⃣ Make *server-side* Session listen to Executor events  🔥
        server_sess = getattr(self, "server_session", None)  # set in session.py
        if server_sess is not None:
            # avoid ValueError if we re-register
            try:
                self.executor_event_stream.subscribe(
                    EventStreamSubscriber.SERVER,
                    server_sess.on_event,
                    f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent",
                )
            except ValueError:
                # already subscribed – ignore
                pass

        # 7️⃣ Immediately emit a LOADING/RUNNING state so idle-cleanup never
        #    mistakes the brand-new Executor for an idle one
        self.executor_event_stream.add_event(
            AgentStateChangedObservation(
                content="Executor initialising…",
                agent_state=AgentState.RUNNING,
                reason="",
            ),
            EventSource.ENVIRONMENT,
        )

    async def start(
        self,
        runtime_name: str,
        config: AppConfig,
        planner_agent: Agent,  # Specific agent instance for the planner
        executor_agent: Agent,  # Specific agent instance for the executor
        max_iterations: int,
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        max_budget_per_task: Optional[float] = None,
        agent_to_llm_config: Optional[dict[str, LLMConfig]] = None,
        agent_configs: Optional[dict[str, AgentConfig]] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
        initial_message: Optional[MessageAction] = None,
        deployment_tokens: Optional[dict[str, str]] = None,  # ADDED: Deployment tokens parameter
    ):
        self.logger.info(
            f"🔍plan_debugging: AgentSession.start() called. "
            f"SID: {self.sid}, User ID: {self.user_id}, "
            f"Controllers exist - Planner: {self.planner_controller is not None}, "
            f"Executor: {self.executor_controller is not None}, "
            f"Runtime: {self.runtime is not None}"
        )
        self._start_count += 1
        if self._start_count > 1:
            self.logger.error(
                f"🔍plan_debugging: CRITICAL! AgentSession.start() called {self._start_count} times "
                f"for SID {self.sid}. This will cause controller reinitialization!"
            )
        if self.planner_controller or self.executor_controller or self.runtime:
            self.logger.error(
                f"🔍plan_debugging: ERROR! AgentSession.start() called but session already started! "
                f"This could cause controller reinitialization. "
                f"Planner controller ID: {self.planner_controller.id if self.planner_controller else 'None'}"
            )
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
        
        # Store configuration for lazy initialization
        self.max_iterations = max_iterations
        self.agent_to_llm_config = agent_to_llm_config
        self.agent_configs = agent_configs
        self.headless_mode = False
        self._executor_agent_template = executor_agent   # keep a template to clone
        
        finished_planner_setup = False
        runtime_connected = False
        
        # List of event streams for shared components (only planner initially)
        all_event_streams = [self.planner_event_stream]

        try:
            # Runtime creation timing
            t_runtime_start = time.perf_counter()
            
            # ADDED: Prepare environment variables with deployment tokens
            extra_env_vars = {}
            if deployment_tokens:
                for service, token in deployment_tokens.items():
                    # Convert service name to env var format (e.g., vercel -> VERCEL_API_TOKEN)
                    env_var_name = f'{service.upper()}_API_TOKEN'
                    extra_env_vars[env_var_name] = token
                    self.logger.info(f"Adding deployment token for service: {service}")
            
            # Runtime needs to listen to events from all agents that can issue commands.
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                agent=planner_agent, 
                event_streams=all_event_streams,
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
                extra_env_vars=extra_env_vars,  # ADDED: Pass deployment tokens as env vars
            )
            runtime_init_duration = time.perf_counter() - t_runtime_start
            self.logger.info(
                '[Performance] Runtime initialization finished in %.3f seconds',
                runtime_init_duration,
            )

            if runtime_connected and self.runtime:
                # Create memory FIRST (before MCP tools)
                self.memory = await self._create_memory(
                    event_streams=all_event_streams,
                    selected_repository=selected_repository,
                    repo_directory=selected_repository.split('/')[-1] if selected_repository else None,
                )
                
                # Store MCP config for lazy executor initialization
                self._mcp_config = config.mcp
                
                # NEW: Refresh expiring tokens before MCP initialization
                await self._refresh_expiring_mcp_tokens()
                
                # NOW add MCP tools to planner (memory exists)
                await add_mcp_tools_to_agent(
                    planner_agent, 
                    self.runtime, 
                    self.memory,
                )
                self.logger.info("Added MCP tools to KooderAgent")
                
                # NEW: Start background token refresh task
                if hasattr(self, 'settings') and hasattr(self, 'settings_store') and self.settings and self.settings_store:
                    self._token_refresh_task = asyncio.create_task(
                        self._token_refresh_background_task()
                    )
                    self.logger.debug("Started background token refresh task")
                
                # For Phase 1, state restoration is global and applies to Planner.
                planner_initial_state = self._maybe_restore_state()
                
                # Define other_agent_streams for Planner (empty initially, populated when executor is created)
                planner_other_streams = {}
                
                created_planner_controller = await call_sync_from_async(
                    self._create_controller,
                    agent=planner_agent,
                    event_stream=self.planner_event_stream,
                    confirmation_mode=config.security.confirmation_mode,
                    max_iterations=max_iterations,
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                    initial_state=planner_initial_state,
                    controller_id_suffix="KooderAgent",
                    other_agent_streams=planner_other_streams
                )

                self.planner_controller = created_planner_controller
                self.logger.info(
                    f"🔍plan_debugging: Planner controller assigned. "
                    f"Controller ID: {self.planner_controller.id if self.planner_controller else 'None'}"
                )
                
                # Set session reference on planner controller for lazy executor initialization
                if self.planner_controller:
                    self.planner_controller.session = self
                    self.logger.info(f"🔍 DELEGATION_DEBUG: Set session reference on planner controller")
                
                # Alias primary controller
                self.controller = self.planner_controller 
                finished_planner_setup = True

            else:  # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.logger.warning(
                    'Runtime did not connect. Controllers and Memory will not be initialized.'
                )

            if not self._closed:  # If session not closed during setup
                # Initial message handling
                t_initial_msg_start = time.perf_counter()
                # Initial message and state change go to the primary agent (Planner)
                if initial_message:
                    self.planner_event_stream.add_event(initial_message, EventSource.USER)
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.RUNNING, ''),
                        EventSource.ENVIRONMENT,
                    )
                else:
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.AWAITING_USER_INPUT, ''),
                        EventSource.ENVIRONMENT,
                    )
                
        finally:
            self._starting = False
            total_start_duration = time.perf_counter() - started_at_perf
            success = (
                runtime_connected
                and finished_planner_setup
                and bool(self.memory)
            )
            self.logger.info(
                '[Performance] AgentSession start complete | success=%s | total=%.3f seconds',
                success,
                total_start_duration,
            )

    async def _refresh_expiring_mcp_tokens(self) -> None:
        """Refresh expiring OAuth tokens before MCP initialization.
        
        This ensures MCP connections always use fresh tokens.
        Called once at session start, before MCP tools are added.
        """
        self.logger.debug("🔍token_refresh: _refresh_expiring_mcp_tokens() called")
        
        # Check if we have settings available
        if not hasattr(self, 'settings') or not hasattr(self, 'settings_store'):
            self.logger.debug("🔍token_refresh: Missing settings or settings_store attributes")
            return
        
        if not self.settings or not self.settings_store:
            self.logger.debug("🔍token_refresh: settings or settings_store is None")
            return
            
        if not self.settings.deployment_tokens:
            self.logger.debug("🔍token_refresh: No deployment tokens found")
            return
        
        self.logger.info(f"🔍token_refresh: Starting token refresh check for providers: {list(self.settings.deployment_tokens.keys())}")
        
        from openhands.integrations.oauth.token_refresh import (
            is_token_expired,
            auto_refresh_if_needed
        )
        
        # Check each deployment token
        for provider in list(self.settings.deployment_tokens.keys()):
            try:
                # Check if token expires in next 10 minutes
                if await is_token_expired(provider, self.settings, buffer_seconds=600):
                    self.logger.info(f"🔄 Token for {provider} expiring soon, refreshing...")
                    
                    refreshed = await auto_refresh_if_needed(
                        provider=provider,
                        settings=self.settings,
                        settings_store=self.settings_store
                    )
                    
                    if refreshed:
                        self.logger.info(f"✅ Pre-refreshed token for {provider}")
                    else:
                        self.logger.warning(f"⚠️ Failed to refresh token for {provider}")
            
            except Exception as e:
                self.logger.error(f"Error checking/refreshing token for {provider}: {e}")
                # Continue with other providers

    async def _token_refresh_background_task(self) -> None:
        """Background task to proactively refresh tokens.
        
        Runs every 30 minutes to keep tokens fresh during long sessions.
        """
        while not self._closed:
            try:
                # Wait 30 minutes
                await asyncio.sleep(1800)
                
                # Check if session still active
                if self._closed:
                    break
                
                # Check if we have settings available
                if not hasattr(self, 'settings') or not hasattr(self, 'settings_store'):
                    continue
                    
                if not self.settings or not self.settings_store:
                    continue
                
                self.logger.debug("🔄 Running background token refresh check...")
                
                from openhands.integrations.oauth.token_refresh import proactive_token_refresh
                
                # Refresh any tokens expiring in next 10 minutes
                results = await proactive_token_refresh(
                    settings=self.settings,
                    settings_store=self.settings_store
                )
                
                # Log results
                refreshed = [p for p, status in results.items() if status is True]
                if refreshed:
                    self.logger.info(f"✅ Background refresh completed for: {refreshed}")
                    
            except asyncio.CancelledError:
                self.logger.info("Token refresh task cancelled")
                break
            except Exception as e:
                self.logger.error(f"Error in token refresh background task: {e}")
                # Continue running despite errors

    async def close(self):
        self.logger.info(
            f'🔍plan_debugging: AgentSession.close() called. '
            f'SID: {self.sid}, _closed: {self._closed}, '
            f'_starting: {self._starting}'
        )
        self.logger.warning(f"==> AgentSession.close() called for sid={self.sid}")
        if self._closed:
            return
        self._closed = True
        self.logger.info(f"Closing AgentSession {self.sid}...")
        
        # NEW: Cancel token refresh background task
        if hasattr(self, '_token_refresh_task'):
            self._token_refresh_task.cancel()
            try:
                await self._token_refresh_task
            except asyncio.CancelledError:
                pass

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
        agent: Agent,
        event_streams: List[EventStream],
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
        extra_env_vars: Optional[dict[str, str]] = None,  # ADDED: Extra env vars parameter
    ) -> bool:
        if self.runtime:
            raise RuntimeError('Runtime already created')

        provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({}))
        )
        env_vars = await provider_handler.get_env_vars(expose_secrets=True)
        
        # ADDED: Merge extra env vars (deployment tokens)
        if extra_env_vars:
            env_vars.update(extra_env_vars)
        
        # Runtime is initialized with ALL event_streams it needs to listen to
        self.runtime = DockerRuntime(  # Assuming DockerRuntime, adjust if other types
            config=config,
            event_streams=event_streams, 
            user_id=self.user_id,
            sid=self.sid,
            plugins=agent.sandbox_plugins,
            status_callback=self._status_callback,
            headless_mode=False, 
            attach_to_existing=False,
            env_vars=env_vars,  # Now includes deployment tokens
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
        self.logger.info(
            f"🔍plan_debugging: _create_controller called. "
            f"Agent: {agent.name}, Controller ID suffix: {controller_id_suffix}, "
            f"Event stream agent: {event_stream.agent_name}, "
            f"Initial state exists: {initial_state is not None}"
        )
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
        
        self.logger.info(
            f"🔍plan_debugging: Created controller {controller.id} for agent {agent.name}. "
            f"Event stream: {event_stream.agent_name}"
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
            microagents: list[BaseMicroagent] = await call_sync_from_async(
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

    def _verify_session_state(self, context: str):
        """Debug method to log current session state"""
        self.logger.info(
            f"🔍plan_debugging: VERIFY SESSION STATE at {context} - "
            f"SID: {self.sid}, Start count: {getattr(self, '_start_count', 0)}, "
            f"Planner controller: {self.planner_controller.id if self.planner_controller else 'None'}, "
            f"Executor controller: {self.executor_controller.id if self.executor_controller else 'None'}"
        )

    def get_state(self) -> Optional[AgentState]:
        # Aggregate Planner + Executor so the session is RUNNING if
        # *either* controller is still busy.
        states: list[AgentState] = []
        if self.planner_controller and self.planner_controller.state:
            states.append(self.planner_controller.state.agent_state)
        if self.executor_controller and self.executor_controller.state:
            states.append(self.executor_controller.state.agent_state)

        if not states:
            return AgentState.LOADING
        if AgentState.ERROR in states:
            return AgentState.ERROR
        if AgentState.RUNNING in states or AgentState.LOADING in states:
            return AgentState.RUNNING
        return states[0]          # both FINISHED / STOPPED

    def is_closed(self) -> bool:
        return self._closed
