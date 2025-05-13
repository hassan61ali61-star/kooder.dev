<required_files>
# openhands/server/session/agent_session.py(Adjusted):-
'''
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
from openhands.runtime import get_runtime_cls
from openhands.runtime.base import Runtime
from openhands.runtime.impl.remote.remote_runtime import RemoteRuntime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import call_sync_from_async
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
    file_store: FileStore
    controller: AgentController | None = None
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
        agent: Agent,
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
        started_at = time.time()
        self._started_at = started_at
        finished = False  # For monitoring
        runtime_connected = False
        try:
            self._create_security_analyzer(config.security.security_analyzer)
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                agent=agent,
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
            )

            self.controller = self._create_controller(
                agent,
                config.security.confirmation_mode,
                max_iterations,
                max_budget_per_task=max_budget_per_task,
                agent_to_llm_config=agent_to_llm_config,
                agent_configs=agent_configs,
            )

            repo_directory = None
            if self.runtime and runtime_connected and selected_repository:
                repo_directory = selected_repository.split('/')[-1]
            self.memory = await self._create_memory(
                selected_repository=selected_repository,
                repo_directory=repo_directory,
            )

            # if git_provider_tokens:
            #     provider_handler = ProviderHandler(provider_tokens=git_provider_tokens)
            #     # await provider_handler.set_event_stream_secrets(self.event_stream)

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
            finished = True
        finally:
            self._starting = False
            success = finished and runtime_connected
            self.logger.info(
                'Agent session start',
                extra={
                    'signal': 'agent_session_start',
                    'success': success,
                    'duration': (time.time() - started_at),
                },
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
        if self.event_stream is not None:
            self.event_stream.close()
        if self.controller is not None:
            end_state = self.controller.get_state()
            end_state.save_to_session(self.sid, self.file_store, self.user_id)
            await self.controller.close()
        if self.runtime is not None:
            self.runtime.close()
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

        self.logger.debug(f'Initializing runtime `{runtime_name}` now...')
        runtime_cls = get_runtime_cls(runtime_name)

        if runtime_cls == RemoteRuntime:
            self.runtime = runtime_cls(
                config=config,
                event_stream=self.event_stream,
                user_id=self.user_id,
                sid=self.sid,
                plugins=agent.sandbox_plugins,
                status_callback=self._status_callback,
                headless_mode=False,
                attach_to_existing=False,
                git_provider_tokens=git_provider_tokens,
            )
        else:
            provider_handler = ProviderHandler(
                provider_tokens=git_provider_tokens
                or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({}))
            )
            env_vars = await provider_handler.get_env_vars(expose_secrets=True)

            self.runtime = runtime_cls(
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
        await asyncio.sleep(1)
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

        self.logger.debug(
            f'Runtime initialized with plugins: {[plugin.name for plugin in self.runtime.plugins]}'
        )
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

        if self.controller is not None:
            raise RuntimeError('Controller already created')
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
        return self._closed'''

# openhands/server/session/agent_session.py(Original):-
'''

'''

# openhands/server/session/conversation.py(Adjusted):-
'''
import asyncio

from openhands.core.config import AppConfig
from openhands.events.stream import EventStream
from openhands.runtime import get_runtime_cls
from openhands.runtime.base import Runtime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import call_sync_from_async


class Conversation:
    sid: str
    file_store: FileStore
    event_stream: EventStream
    runtime: Runtime

    def __init__(
        self, sid: str, file_store: FileStore, config: AppConfig, user_id: str
    ):
        self.sid = sid
        self.config = config
        self.file_store = file_store
        self.user_id = user_id
        self.event_stream = EventStream(sid, file_store, user_id)
        if config.security.security_analyzer:
            self.security_analyzer = options.SecurityAnalyzers.get(
                config.security.security_analyzer, SecurityAnalyzer
            )(self.event_stream)

        runtime_cls = get_runtime_cls(self.config.runtime)
        self.runtime = runtime_cls(
            config=config,
            event_stream=self.event_stream,
            user_id=self.user_id,            
            sid=self.sid,
            attach_to_existing=True,
            headless_mode=False,
        )

    async def connect(self):
        await self.runtime.connect()

    async def disconnect(self):
        if self.event_stream:
            self.event_stream.close()
        asyncio.create_task(call_sync_from_async(self.runtime.close))'''

# openhands/server/session/conversation.py(Original):-
'''

'''

# openhands/server/conversation_manager/standalone_conversation_manager.py(Adjusted):-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/conversation_manager/standalone_conversation_manager.py
# Action: UPDATE
# Changes: [Verify user_id handling originates correctly from WS connect, Added conversation creation in attach_to_conversation, Fixed join_conversation method signature and enter_room handling]

import asyncio
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Callable, Iterable, Type

import socketio

from openhands.core.config.app_config import AppConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema.agent import AgentState
from openhands.events.action import MessageAction
from openhands.events.stream import EventStream, EventStreamSubscriber, session_exists
from openhands.server.config.server_config import ServerConfig
from openhands.server.monitoring import MonitoringListener
from openhands.server.session.agent_session import WAIT_TIME_BEFORE_CLOSE
from openhands.server.session.conversation import Conversation
from openhands.server.session.session import ROOM_KEY, Session
from openhands.server.settings import Settings  # Uses updated Settings model
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.files import FileStore
from openhands.utils.async_utils import GENERAL_TIMEOUT, call_async_from_sync, wait_all
from openhands.utils.import_utils import get_impl
from openhands.utils.shutdown_listener import should_continue

from .conversation_manager import ConversationManager

_CLEANUP_INTERVAL = 15
UPDATED_AT_CALLBACK_ID = 'updated_at_callback_id'


@dataclass
class StandaloneConversationManager(ConversationManager):
    """Manages conversations in standalone mode (single server instance)."""

    sio: socketio.AsyncServer
    config: AppConfig
    file_store: FileStore
    server_config: ServerConfig
    monitoring_listener: MonitoringListener = MonitoringListener()
    _local_agent_loops_by_sid: dict[str, Session] = field(default_factory=dict)
    _local_connection_id_to_session_id: dict[str, str] = field(default_factory=dict)
    _active_conversations: dict[str, tuple[Conversation, int]] = field(default_factory=dict)
    _detached_conversations: dict[str, tuple[Conversation, float]] = field(default_factory=dict)
    _conversations_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    _cleanup_task: asyncio.Task | None = None
    _conversation_store_class: Type | None = None

    async def __aenter__(self):
        logger.debug("StandaloneConversationManager: Entering context, starting cleanup task.")
        self._cleanup_task = asyncio.create_task(self._cleanup_stale())
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        logger.debug("StandaloneConversationManager: Exiting context, cancelling cleanup task.")
        if exc_type:
            logger.error(
                f"StandaloneConversationManager: Exiting due to exception: {exc_type.__name__} - {exc_value}",
                exc_info=(exc_type, exc_value, traceback)
            )
        if self._cleanup_task:
            self._cleanup_task.cancel()
            try:
                await self._cleanup_task
            except asyncio.CancelledError:
                logger.debug("StandaloneConversationManager: Cleanup task successfully cancelled.")
            except Exception as e:
                logger.error(
                    f"StandaloneConversationManager: Error during cleanup task cancellation wait: {e}",
                    exc_info=True
                )
            self._cleanup_task = None
        logger.debug("StandaloneConversationManager: Cleanup task stopped.")

    async def attach_to_conversation(
        self, sid: str, user_id: str 
    ) -> Conversation | None:
        start_time = time.time()
        logger.debug(
            f"attach_to_conversation: Attempting attach for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )

        logger.debug(
            f"attach_to_conversation: Checking session existence for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )
        if not await session_exists(sid, self.file_store, user_id=user_id):
            logger.warning(
                f"attach_to_conversation: Session file not found for sid={sid}, user_id={user_id}. Cannot attach.",
                extra={'session_id': sid, 'user_id': user_id}
            )
            return None

        async with self._conversations_lock:
            # Reuse active conversation if exists
            if sid in self._active_conversations:
                conversation, count = self._active_conversations[sid]
                if conversation.user_id != user_id:
                    logger.warning(
                        f"attach_to_conversation: user_id mismatch. Conversation belongs to {conversation.user_id}, requested {user_id}",
                        extra={'session_id': sid, 'conversation_user_id': conversation.user_id}
                    )
                    return None
                self._active_conversations[sid] = (conversation, count + 1)
                logger.debug(
                    f"attach_to_conversation: Reusing active conversation {sid} (count={count+1}) for UserID={user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
                return conversation

            # Reuse detached conversation if exists
            if sid in self._detached_conversations:
                conversation, detach_time = self._detached_conversations.pop(sid)
                if conversation.user_id != user_id:
                    logger.warning(
                        f"attach_to_conversation: user_id mismatch. Detached conversation belongs to {conversation.user_id}, requested {user_id}",
                        extra={'session_id': sid, 'conversation_user_id': conversation.user_id}
                    )
                    return None
                self._active_conversations[sid] = (conversation, 1)
                time_detached = time.time() - detach_time
                logger.debug(
                    f"attach_to_conversation: Reusing detached conversation {sid} (detached for {time_detached:.2f}s) for UserID={user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
                return conversation

            # Create new conversation if none exists
            logger.debug(
                f"attach_to_conversation: No existing conversation found. Creating new conversation for SID={sid}, UserID={user_id}",
                extra={'session_id': sid, 'user_id': user_id}
            )
            c = Conversation(
                sid, file_store=self.file_store, config=self.config, user_id=user_id
            )
            try:
                await c.connect()
                self._active_conversations[sid] = (c, 1)
                end_time = time.time()
                logger.debug(
                    f"Conversation {c.sid} connected in {end_time - start_time:.2f} seconds for user {user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
                return c
            except AgentRuntimeUnavailableError as e:
                logger.error(
                    f"Error connecting to conversation {c.sid}: {e}",
                    extra={'session_id': sid}
                )
                await c.disconnect()
                return None

    async def join_conversation(
        self,
        sid: str,
        connection_id: str,
        settings: Settings,
        user_id: str,
    ) -> EventStream:
        """Join a conversation with the specified parameters.

        NOTE: Method signature has been updated to match the parameters passed from listen_socket.py
        """
        logger.debug(
            f"join_conversation: Starting join for SID={sid}, ConnID={connection_id}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id, 'connection_id': connection_id},
        )

        # Guard against uninitialized Socket.IO server
        if self.sio is None:
            error_msg = (
                "Socket.IO server is None in join_conversation! "
                "This is likely due to an initialization order problem."
            )
            logger.error(error_msg, extra={'session_id': sid, 'connection_id': connection_id})
            raise RuntimeError(error_msg)

        room_name = ROOM_KEY.format(sid=sid)
        logger.debug(
            f"join_conversation: Entering SocketIO room '{room_name}' for ConnID={connection_id}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        try:
            await self.sio.enter_room(connection_id, room_name)
            logger.debug(f"Successfully entered room {room_name} for connection {connection_id}")
        except Exception as e:
            logger.error(
                f"Error entering room {room_name} for connection {connection_id}: {e}",
                exc_info=True,
                extra={'session_id': sid, 'connection_id': connection_id}
            )
            raise RuntimeError(f"Failed to enter room: {e}")

        # Map the connection to the session
        self._local_connection_id_to_session_id[connection_id] = sid
        logger.debug(
            f"join_conversation: Mapped ConnID={connection_id} to SID={sid}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )

        logger.debug(
            f"join_conversation: Starting or getting agent loop for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )
        event_stream = await self.maybe_start_agent_loop(sid, settings, user_id)
        if not event_stream:
            logger.error(
                f"join_conversation: Failed to obtain event stream after joining conversation: SID={sid} for UserID={user_id}",
                extra={'session_id': sid, 'user_id': user_id, 'connection_id': connection_id},
            )
            try:
                await self.sio.leave_room(connection_id, room_name)
                logger.debug(
                    f"join_conversation: Left SocketIO room '{room_name}' after failing to get event stream.",
                    extra={'session_id': sid, 'connection_id': connection_id}
                )
            except Exception as leave_err:
                logger.error(
                    f"join_conversation: Error leaving room '{room_name}' after stream failure: {leave_err}",
                    extra={'session_id': sid, 'connection_id': connection_id}
                )
            self._local_connection_id_to_session_id.pop(connection_id, None)
            raise RuntimeError(f"no_event_stream:{sid}")

        logger.debug(
            f"join_conversation: Successfully joined conversation and obtained event stream for SID={sid}, ConnID={connection_id}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        return event_stream


    async def detach_from_conversation(self, conversation: Conversation):
        sid = conversation.sid
        user_id = conversation.user_id  # Get user_id from conversation object
        logger.debug(
            f"detach_from_conversation: Attempting detach for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )
        async with self._conversations_lock:
            if sid in self._active_conversations:
                conv, count = self._active_conversations[sid]
                if count > 1:
                    self._active_conversations[sid] = (conv, count - 1)
                    logger.debug(
                        f"detach_from_conversation: Decremented active count for SID={sid} to {count - 1}. Still active.",
                        extra={'session_id': sid}
                    )
                    return
                else:
                    logger.debug(
                        f"detach_from_conversation: Last active connection detached for SID={sid}. Moving to detached pool.",
                        extra={'session_id': sid}
                    )
                    self._active_conversations.pop(sid)
                    self._detached_conversations[sid] = (conversation, time.time())
            else:
                logger.warning(
                    f"detach_from_conversation: Attempted to detach SID={sid}, but it was not found in active conversations.",
                    extra={'session_id': sid}
                )
                if sid in self._detached_conversations:
                    logger.debug(
                        f"detach_from_conversation: SID={sid} was already in the detached pool.",
                        extra={'session_id': sid}
                    )

    async def _cleanup_stale(self):
        logger.debug("Cleanup task started.")
        while should_continue():
            try:
                logger.debug("_cleanup_stale: Starting cleanup cycle.")
                # --- Cleanup detached conversations immediately ---
                detached_sids_to_disconnect = []
                async with self._conversations_lock:
                    items = list(self._detached_conversations.items())
                    for sid, (conversation, detach_time) in items:
                        detached_sids_to_disconnect.append(sid)

                    conversations_to_disconnect = []
                    for sid in detached_sids_to_disconnect:
                        conversation_tuple = self._detached_conversations.pop(sid, None)
                        if conversation_tuple:
                            conversations_to_disconnect.append(conversation_tuple[0])
                            logger.debug(
                                f"_cleanup_stale: Marked detached conversation SID={sid} for disconnection.",
                                extra={'session_id': sid}
                            )

                for conversation in conversations_to_disconnect:
                    sid = conversation.sid
                    try:
                        logger.debug(
                            f"_cleanup_stale: Disconnecting detached conversation SID={sid}.",
                            extra={'session_id': sid}
                        )
                        await conversation.disconnect()
                        logger.debug(
                            f"_cleanup_stale: Successfully disconnected detached conversation SID={sid}.",
                            extra={'session_id': sid}
                        )
                    except Exception as e:
                        logger.error(
                            f"_cleanup_stale: Error disconnecting detached conversation SID={sid}: {e}",
                            exc_info=True,
                            extra={'session_id': sid}
                        )

                # --- Cleanup idle agent loops / sessions ---
                close_threshold = time.time() - self.config.sandbox.close_delay
                running_loops = list(self._local_agent_loops_by_sid.items())
                running_loops.sort(key=lambda item: item[1].last_active_ts)
                sid_to_potentially_close: list[str] = []

                logger.debug(
                    f"_cleanup_stale: Checking {len(running_loops)} running agent loops for inactivity (threshold: {self.config.sandbox.close_delay}s)."
                )
                for sid, session in running_loops:
                    state = session.agent_session.get_state()
                    last_active_str = datetime.fromtimestamp(session.last_active_ts).isoformat()
                    is_idle = session.last_active_ts < close_threshold
                    can_close = state not in [AgentState.RUNNING, None]  # Don't close running agents
                    logger.debug(
                        f"_cleanup_stale: Checking SID={sid}: LastActive={last_active_str}, State={state}, Idle={is_idle}, CanClose={can_close}",
                        extra={'session_id': sid}
                    )
                    if is_idle and can_close:
                        sid_to_potentially_close.append(sid)
                        logger.debug(
                            f"_cleanup_stale: SID={sid} is idle and in a closable state. Candidate for closing.",
                            extra={'session_id': sid}
                        )

                if not sid_to_potentially_close:
                    logger.debug("_cleanup_stale: No idle sessions eligible for closing in this cycle.")
                else:
                    logger.debug(
                        f"_cleanup_stale: Checking active connections for potential close candidates: {sid_to_potentially_close}"
                    )
                    connections = await self.get_connections( None, filter_to_sids=set(sid_to_potentially_close))
                    connected_sids = {sid for _, sid in connections.items()}
                    logger.debug(f"_cleanup_stale: Active connections found for SIDs: {connected_sids}")

                    sid_to_close = [sid for sid in sid_to_potentially_close if sid not in connected_sids]

                    if sid_to_close:
                        logger.debug(f"_cleanup_stale: Closing {len(sid_to_close)} idle and disconnected sessions: {sid_to_close}")
                        await wait_all(
                            (self._close_session(sid) for sid in sid_to_close),
                            timeout=WAIT_TIME_BEFORE_CLOSE,
                        )
                        logger.debug(f"_cleanup_stale: Finished closing batch of {len(sid_to_close)} sessions.")
                    else:
                        logger.debug("_cleanup_stale: All idle candidate sessions still have active connections. Not closing any loops this cycle.")

                logger.debug(f"_cleanup_stale: Cleanup cycle finished. Sleeping for {_CLEANUP_INTERVAL}s.")
                await asyncio.sleep(_CLEANUP_INTERVAL)
            except asyncio.CancelledError:
                logger.debug("_cleanup_stale: Task cancelled. Cleaning up remaining resources.")
                async with self._conversations_lock:
                    logger.debug(
                        f"_cleanup_stale: Disconnecting {len(self._detached_conversations)} detached conversations on cancellation."
                    )
                    conversations_to_disconnect = [conv for conv, _ in self._detached_conversations.values()]
                    self._detached_conversations.clear()

                for conversation in conversations_to_disconnect:
                    try:
                        await conversation.disconnect()
                    except Exception as e:
                        logger.error(
                            f"_cleanup_stale: Error disconnecting detached conversation SID={conversation.sid} during cancellation: {e}",
                            exc_info=True
                        )

                logger.debug(f"_cleanup_stale: Closing {len(self._local_agent_loops_by_sid)} agent loops on cancellation.")
                await wait_all(
                    self._close_session(sid) for sid in list(self._local_agent_loops_by_sid.keys())
                )
                logger.debug("_cleanup_stale: Final cleanup on cancellation complete.")
                return
            except Exception as e:
                logger.error(f'_cleanup_stale: Unexpected error during cleanup cycle: {e}', exc_info=True)
                logger.debug(f"_cleanup_stale: Sleeping for {_CLEANUP_INTERVAL}s after error.")
                await asyncio.sleep(_CLEANUP_INTERVAL)

    async def _get_conversation_store(
        self, user_id: str 
    ) -> ConversationStore:
        logger.debug(f"_get_conversation_store: Getting store instance for UserID={user_id}")
        conversation_store_class = self._conversation_store_class
        if not conversation_store_class:
            store_class_name = self.server_config.conversation_store_class
            logger.debug(f"_get_conversation_store: Conversation store class not cached. Importing '{store_class_name}'.")
            self._conversation_store_class = conversation_store_class = get_impl(
                ConversationStore,  # type: ignore
                store_class_name,
            )
            logger.debug(f"_get_conversation_store: Successfully imported and cached ConversationStore implementation: {conversation_store_class.__name__}")

        store = await conversation_store_class.get_instance(
            self.config, user_id=user_id
        )
        logger.debug(f"_get_conversation_store: Obtained store instance: {store}")
        return store

    async def get_running_agent_loops(
        self, user_id: str, filter_to_sids: set[str] | None = None
    ) -> set[str]:
        logger.debug(f"get_running_agent_loops: Called with UserID={user_id}, FilterSIDs={filter_to_sids}")
        items: Iterable[tuple[str, Session]] = self._local_agent_loops_by_sid.items()
        initial_count = len(self._local_agent_loops_by_sid)

        if filter_to_sids is not None:
            items = (item for item in items if item[0] in filter_to_sids)
        if user_id:
            items = (item for item in items if item[1].user_id == user_id)

        filtered_items = list(items)
        sids = {sid for sid, _ in filtered_items}
        logger.debug(f"get_running_agent_loops: Found {len(sids)} matching loops out of {initial_count} total.")
        return sids

    async def get_connections(
        self, user_id: str | None, filter_to_sids: set[str] | None = None
    ) -> dict[str, str]:
        logger.debug(f"get_connections: Called with UserID={user_id}, FilterSIDs={filter_to_sids}")
        connections = dict(**self._local_connection_id_to_session_id)
        initial_count = len(connections)
        logger.debug(f"get_connections: Initial connection count: {initial_count}")

        if filter_to_sids is not None:
            connections = {
                connection_id: sid
                for connection_id, sid in connections.items()
                if sid in filter_to_sids
            }
            logger.debug(f"get_connections: Connections after SID filter ({filter_to_sids}): {len(connections)}")

        if user_id:
            filtered_connections = {}
            sids_to_check = {sid for sid in connections.values()}
            logger.debug(f"get_connections: Filtering by UserID={user_id}. Checking SIDs: {sids_to_check}")
            sessions_to_check = {sid: self._local_agent_loops_by_sid.get(sid) for sid in sids_to_check}
            for connection_id, sid in connections.items():
                session = sessions_to_check.get(sid)
                if session and session.user_id == user_id:
                    filtered_connections[connection_id] = sid
                else:
                    logger.debug(
                        f"get_connections: Removing ConnID={connection_id} (SID={sid}) because session user mismatch "
                        f"(SessionUser={session.user_id if session else 'NotFound'}, TargetUser={user_id})"
                    )

            connections = filtered_connections
            logger.debug(f"get_connections: Connections after UserID filter ({user_id}): {len(connections)}")

        logger.debug(f"get_connections: Returning {len(connections)} connections.")
        return connections

    async def maybe_start_agent_loop(
        self,
        sid: str,
        settings: Settings,  # Updated Settings model
        user_id: str,  # Verified Supabase user ID
        initial_user_msg: MessageAction | None = None,
    ) -> EventStream:
        logger.debug(
            f'maybe_start_agent_loop: Checking agent loop for SID={sid}, UserID={user_id}',
            extra={'session_id': sid, 'user_id': user_id,}
        )
        session: Session | None = None
        if not await self.is_agent_loop_running(user_id, sid):
            logger.debug(
                f'maybe_start_agent_loop: Agent loop not running for SID={sid}. Starting new loop.',
                extra={'session_id': sid}
            )

            logger.debug(
                f"maybe_start_agent_loop: Checking concurrent session limit ({self.config.max_concurrent_conversations}) for UserID={user_id}",
                extra={'session_id': sid, 'user_id': user_id}
            )
            response_ids = await self.get_running_agent_loops(user_id)
            if len(response_ids) >= self.config.max_concurrent_conversations:
                logger.debug(
                    f'maybe_start_agent_loop: Max concurrent sessions ({self.config.max_concurrent_conversations}) reached for UserID={user_id}. Attempting to close oldest session.',
                    extra={'session_id': sid, 'user_id': user_id},
                )
                try:
                    conversation_store = await self._get_conversation_store(user_id)
                    conversations = await conversation_store.get_all_metadata(response_ids)
                    conversations.sort(key=_last_updated_at_key, reverse=True)  # Newest first

                    if len(conversations) >= self.config.max_concurrent_conversations:
                        oldest_conversation = conversations[-1]  # Get the oldest one
                        oldest_conversation_id = oldest_conversation.conversation_id
                        logger.debug(
                            f"maybe_start_agent_loop: Closing oldest session SID={oldest_conversation_id} "
                            f"(LastUpdated: {oldest_conversation.last_updated_at}) to make room.",
                            extra={'session_id': sid, 'user_id': user_id, 'closed_sid': oldest_conversation_id}
                        )
                        await self.close_session(oldest_conversation_id)
                    else:
                        logger.warning(
                            f"maybe_start_agent_loop: Concurrent session count discrepancy. Found {len(response_ids)} running loops "
                            f"but only {len(conversations)} metadata records.",
                            extra={'session_id': sid, 'user_id': user_id}
                        )
                except Exception as close_err:
                    logger.error(
                        f"maybe_start_agent_loop: Error closing oldest session for UserID={user_id}: {close_err}",
                        exc_info=True,
                        extra={'session_id': sid, 'user_id': user_id}
                    )

            logger.debug(
                f"maybe_start_agent_loop: Creating new Session instance for SID={sid}, UserID={user_id}",
                extra={'session_id': sid, 'user_id': user_id}
            )
            session = Session(
                sid=sid,
                file_store=self.file_store,
                config=self.config,
                sio=self.sio,
                user_id=user_id,  # Pass verified user_id
            )
            self._local_agent_loops_by_sid[sid] = session
            logger.debug(
                f"maybe_start_agent_loop: Initializing agent asynchronously for SID={sid}. InitialMsg provided: {initial_user_msg is not None}",
                extra={'session_id': sid}
            )
            asyncio.create_task(session.initialize_agent(settings, initial_user_msg))
            try:
                logger.debug(
                    f"maybe_start_agent_loop: Subscribing server to event stream for timestamp updates (CallbackID: {UPDATED_AT_CALLBACK_ID}) for SID={sid}",
                    extra={'session_id': sid}
                )
                callback = self._create_conversation_update_callback(user_id, sid)
                session.agent_session.event_stream.subscribe(
                    EventStreamSubscriber.SERVER,
                    callback,
                    UPDATED_AT_CALLBACK_ID,
                )
                logger.debug(
                    f"maybe_start_agent_loop: Successfully subscribed to event stream for SID={sid}",
                    extra={'session_id': sid}
                )
            except ValueError:
                logger.debug(
                    f"maybe_start_agent_loop: Server already subscribed to event stream (CallbackID: {UPDATED_AT_CALLBACK_ID}) for SID={sid}.",
                    extra={'session_id': sid}
                )
            except Exception as e:
                logger.error(
                    f"maybe_start_agent_loop: Error subscribing server to event stream for timestamp update for SID={sid}: {e}",
                    exc_info=True,
                    extra={'session_id': sid}
                )
        else:
            logger.debug(
                f"maybe_start_agent_loop: Agent loop already running for SID={sid}. Reusing existing session.",
                extra={'session_id': sid}
            )

        event_stream = await self._get_event_stream(sid, user_id)
        if not event_stream:
            logger.error(
                f'maybe_start_agent_loop: Failed to obtain event stream even after starting/checking agent loop for SID={sid}',
                extra={'session_id': sid},
            )
            raise RuntimeError(f'no_event_stream:{sid}')

        logger.debug(
            f"maybe_start_agent_loop: Returning event stream for SID={sid}",
            extra={'session_id': sid}
        )
        return event_stream

    async def _get_event_stream(
        self, sid: str, user_id: str
    ) -> EventStream | None:
        logger.debug(
            f'_get_event_stream: Attempting to get event stream for SID={sid}, UserID={user_id}',
            extra={'session_id': sid, 'user_id': user_id}
        )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            if user_id and session.user_id != user_id:
                logger.error(
                    f"_get_event_stream: UserID mismatch! Requested UserID={user_id} but session SID={sid} belongs to UserID={session.user_id}. Denying stream access.",
                    extra={'session_id': sid, 'user_id': user_id, 'session_user_id': session.user_id}
                )
                return None
            logger.debug(
                f'_get_event_stream: Found local agent loop session for SID={sid}. Returning its event stream.',
                extra={'session_id': sid}
            )
            return session.agent_session.event_stream

        logger.warning(
            f"_get_event_stream: No local agent loop session found for SID={sid}.",
            extra={'session_id': sid}
        )
        return None

    async def send_to_event_stream(self, connection_id: str, data: dict):
        action_type = data.get("action", "N/A") if isinstance(data, dict) else "N/A"
        logger.debug(
            f"send_to_event_stream: Received event for ConnID={connection_id}. Action: {action_type}",
            extra={'connection_id': connection_id}
        )
        sid = self._local_connection_id_to_session_id.get(connection_id)
        if not sid:
            logger.error(
                f"send_to_event_stream: No SID mapping found for ConnID={connection_id}. Cannot dispatch event.",
                extra={'connection_id': connection_id}
            )
            raise RuntimeError(f'no_connected_session:{connection_id}')

        logger.debug(
            f"send_to_event_stream: Found SID={sid} for ConnID={connection_id}. Looking for session.",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            logger.debug(
                f"send_to_event_stream: Dispatching event (Action: {action_type}) to session SID={sid} via ConnID={connection_id}",
                extra={'session_id': sid, 'connection_id': connection_id}
            )
            await session.dispatch(data)
            logger.debug(
                f"send_to_event_stream: Successfully dispatched event to session SID={sid}",
                extra={'session_id': sid, 'connection_id': connection_id}
            )
            return

        logger.error(
            f"send_to_event_stream: Found SID={sid} for ConnID={connection_id}, but no active session instance found in _local_agent_loops_by_sid.",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        raise RuntimeError(f'no_connected_session:{connection_id}:{sid}')

    async def disconnect_from_session(self, connection_id: str):
        logger.debug(
            f'disconnect_from_session: Processing disconnect for ConnID={connection_id}',
            extra={'connection_id': connection_id}
        )
        sid = self._local_connection_id_to_session_id.pop(connection_id, None)
        logger.debug(
            f'disconnect_from_session: Removed mapping ConnID={connection_id} -> SID={sid}',
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        if not sid:
            logger.warning(
                f'disconnect_from_session: No SID mapping found for disconnected ConnID={connection_id}. Possibly already disconnected or never fully joined.',
                extra={'connection_id': connection_id}
            )
            return
        logger.debug(
            f"disconnect_from_session: Connection ConnID={connection_id} removed. Session SID={sid} may remain active if other connections exist or if detached.",
            extra={'session_id': sid, 'connection_id': connection_id}
        )

    async def close_session(self, sid: str):
        logger.debug(
            f"close_session: Request received to close session SID={sid}",
            extra={'session_id': sid}
        )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            logger.debug(
                f"close_session: Session SID={sid} found. Proceeding with closure.",
                extra={'session_id': sid}
            )
            await self._close_session(sid)
        else:
            logger.warning(
                f"close_session: Request to close session SID={sid}, but no active session found in _local_agent_loops_by_sid.",
                extra={'session_id': sid}
            )

    async def _close_session(self, sid: str):
        logger.debug(
            f'_close_session: Starting closure process for SID={sid}',
            extra={'session_id': sid}
        )
        connection_ids_to_remove = [
            connection_id
            for connection_id, conn_sid in self._local_connection_id_to_session_id.items()
            if sid == conn_sid
        ]
        if connection_ids_to_remove:
            logger.debug(
                f'_close_session: Removing {len(connection_ids_to_remove)} connection mappings associated with SID={sid}: {connection_ids_to_remove}',
                extra={'session_id': sid}
            )
            for connection_id in connection_ids_to_remove:
                self._local_connection_id_to_session_id.pop(connection_id, None)
        else:
            logger.debug(
                f"_close_session: No active connection mappings found for SID={sid}.",
                extra={'session_id': sid}
            )

        session = self._local_agent_loops_by_sid.pop(sid, None)
        if not session:
            logger.warning(
                f'_close_session: Session SID={sid} was already removed from active loops before close operation could complete.',
                extra={'session_id': sid}
            )
            return

        try:
            logger.debug(
                f'_close_session: Calling session.close() for SID={session.sid}',
                extra={'session_id': sid}
            )
            await session.close()
            logger.debug(
                f'_close_session: Successfully closed session SID={session.sid}',
                extra={'session_id': sid}
            )
        except Exception as e:
            logger.error(
                f"_close_session: Error during session.close() for SID={sid}: {e}",
                exc_info=True,
                extra={'session_id': sid}
            )

    @classmethod
    def get_instance(
        cls,
        sio: socketio.AsyncServer,
        config: AppConfig,
        file_store: FileStore,
        server_config: ServerConfig,
        monitoring_listener: MonitoringListener | None,
    ) -> ConversationManager:
        logger.debug(f"StandaloneConversationManager.get_instance: Creating new instance.")
        return StandaloneConversationManager(
            sio,
            config,
            file_store,
            server_config,
            monitoring_listener or MonitoringListener(),
        )

    def _create_conversation_update_callback(
        self, user_id: str,  conversation_id: str
    ) -> Callable:
        logger.debug(
            f"_create_conversation_update_callback: Creating callback for SID={conversation_id}, UserID={user_id}",
            extra={'session_id': conversation_id, 'user_id': user_id}
        )
        def callback(*args, **kwargs):
            event_type = args[0].__class__.__name__ if args else "UnknownEvent"
            logger.debug(
                f"_conversation_update_callback: Triggered for SID={conversation_id} by event: {event_type}. Scheduling timestamp update.",
                extra={'session_id': conversation_id, 'event_type': event_type}
            )
            call_async_from_sync(
                self._update_timestamp_for_conversation,
                GENERAL_TIMEOUT,
                user_id,
                conversation_id,
            )
        return callback

    async def _update_timestamp_for_conversation(
        self, user_id: str, conversation_id: str
    ):
        logger.debug(
            f"_update_timestamp_for_conversation: Attempting update for SID={conversation_id}, UserID={user_id}",
            extra={'session_id': conversation_id, 'user_id': user_id}
        )
        try:
            conversation_store = await self._get_conversation_store(user_id)
            logger.debug(
                f"_update_timestamp_for_conversation: Getting metadata for SID={conversation_id}",
                extra={'session_id': conversation_id}
            )
            conversation = await conversation_store.get_metadata(conversation_id)
            if conversation:
                new_timestamp = datetime.now(timezone.utc)
                conversation.last_updated_at = new_timestamp
                logger.debug(
                    f"_update_timestamp_for_conversation: Saving updated metadata for SID={conversation_id} with timestamp {new_timestamp.isoformat()}",
                    extra={'session_id': conversation_id}
                )
                await conversation_store.save_metadata(conversation)
                logger.debug(
                    f"_update_timestamp_for_conversation: Successfully updated timestamp for SID={conversation_id}",
                    extra={'session_id': conversation_id}
                )
            else:
                logger.warning(
                    f"_update_timestamp_for_conversation: Could not find conversation metadata for SID={conversation_id} to update timestamp.",
                    extra={'session_id': conversation_id}
                )
        except Exception as e:
            logger.error(
                f"_update_timestamp_for_conversation: Error updating timestamp for conversation SID={conversation_id}: {e}",
                exc_info=True,
                extra={'session_id': conversation_id}
            )


def _last_updated_at_key(conversation: ConversationMetadata) -> float:
    last_updated_at = conversation.last_updated_at
    if last_updated_at is None:
        logger.debug(
            f"_last_updated_at_key: Conversation SID={conversation.conversation_id} has None last_updated_at. Using 0.0 for sorting."
        )
        return 0.0
    return last_updated_at.timestamp()
'''

# openhands/server/conversation_manager/standalone_conversation_manager.py(Original):-
'''

'''

# openhands/server/middleware.py(Adjusted):-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/middleware.py
# Action: UPDATE
# Changes:
#   1) In AttachConversationMiddleware.dispatch, call call_next(request) first (provided _should_attach is true),
#      then attempt _attach_conversation afterward, skipping the previous early‑return on 404.
#   2) In _attach_conversation, remove returning a JSONResponse(404); simply log the failure and return None,
#      letting the endpoint or logs handle it gracefully.
#   3) In _should_attach, add logging to read and report request.state.user_id before setting attach_user_id.
#   4) In _attach_conversation, read 'user_id' directly from request.state.user_id instead of attach_user_id
#   5) Added comprehensive structured logging across all middleware to match the Strategic Logging Framework.

import asyncio
import traceback
import json  # For logging JWT payload
from collections import defaultdict
from datetime import datetime, timedelta
from types import MappingProxyType
from typing import Callable, Mapping, Any
from urllib.parse import urlparse

from fastapi import Request, status, HTTPException  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import JSONResponse  # type: ignore
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint  # type: ignore
from starlette.requests import Request as StarletteRequest  # type: ignore
from starlette.responses import Response  # type: ignore
from starlette.types import ASGIApp, Receive, Scope, Send  # type: ignore
from pydantic import SecretStr, BaseModel  # type: ignore

from supabase import AsyncClient  # type: ignore
from gotrue.errors import AuthApiError  # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.server import shared
from openhands.server.types import SessionMiddlewareInterface
from openhands.integrations.provider import ProviderToken, ProviderType, PROVIDER_TOKEN_TYPE


# ---------------------------------------------------------------------------
#  Supabase client helper
# ---------------------------------------------------------------------------
async def _get_supabase() -> AsyncClient:
    """Gets the globally initialized Supabase client."""
    logger.debug("_get_supabase (middleware): Attempting to retrieve global Supabase client.")
    from openhands.server.shared import get_supabase as get_global_supabase

    client = await get_global_supabase()
    if client is None:
        logger.error("_get_supabase (middleware): Global Supabase client is None.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable.",
        )
    if not isinstance(client, AsyncClient):
        logger.error(
            f"_get_supabase (middleware): Incorrect global client type: {type(client)}. Expected AsyncClient."
        )
        raise HTTPException(status_code=500, detail="Internal auth config error.")
    logger.debug("_get_supabase (middleware): Retrieved valid global Supabase client.")
    return client


# ---------------------------------------------------------------------------
#  CORS middleware
# ---------------------------------------------------------------------------
class LocalhostCORSMiddleware(CORSMiddleware):
    """Allows localhost/127.0.0.1 origins."""

    def __init__(self, app: ASGIApp, **kwargs) -> None:
        origins = kwargs.pop("allow_origins", [])
        super().__init__(app, allow_origins=origins, **kwargs)
        self._allow_origins = origins

    def is_allowed_origin(self, origin: str) -> bool:
        if origin:
            try:
                parsed = urlparse(origin)
                hostname = parsed.hostname or ""
                if hostname in ["localhost", "127.0.0.1"]:
                    logger.debug(f"LocalhostCORSMiddleware: Allowing localhost origin: {origin}")
                    return True
            except ValueError:
                logger.debug(f"LocalhostCORSMiddleware: Ignoring invalid origin format: {origin}")
                pass
        return super().is_allowed_origin(origin)


# ---------------------------------------------------------------------------
#  Cache‑control middleware
# ---------------------------------------------------------------------------
class CacheControlMiddleware(BaseHTTPMiddleware):
    """Sets Cache‑Control headers."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        path = request.url.path

        if path.startswith("/assets"):
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            logger.debug(f"CacheControlMiddleware: Applied immutable cache policy for asset path: {path}")
        else:
            response.headers.setdefault("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
            response.headers.setdefault("Pragma", "no-cache")
            response.headers.setdefault("Expires", "0")
            logger.debug(f"CacheControlMiddleware: Applied no-cache policy for path: {path}")
        return response


# ---------------------------------------------------------------------------
#  Simple in‑memory rate‑limiter
# ---------------------------------------------------------------------------
class InMemoryRateLimiter:
    """Basic in‑memory rate limiter."""

    def __init__(self, requests: int = 50, seconds: int = 5, sleep_seconds: int = 0):
        self.requests = requests
        self.seconds = seconds
        self.sleep_seconds = sleep_seconds
        self.history = defaultdict(list)

    def _clean_old_requests(self, key: str) -> None:
        now = datetime.now()
        cutoff = now - timedelta(seconds=self.seconds)
        initial_count = len(self.history[key])
        self.history[key] = [ts for ts in self.history[key] if ts > cutoff]
        cleaned_count = len(self.history[key])
        if initial_count != cleaned_count:
            logger.debug(
                f"InMemoryRateLimiter: Cleaned {initial_count-cleaned_count} old requests for key: {key}"
            )

    async def __call__(self, request: Request) -> bool:
        key = request.client.host if request.client else "unknown_client"
        now = datetime.now()
        self._clean_old_requests(key)
        self.history[key].append(now)

        request_count = len(self.history[key])
        logger.debug(
            f"InMemoryRateLimiter: Request count for key {key}: {request_count}/{self.requests} (window: {self.seconds}s)"
        )
        if request_count > self.requests * 2:
            logger.warning(f"Rate limit exceeded (block): {key}, count: {request_count}/{self.requests*2}")
            return False
        elif request_count > self.requests:
            if self.sleep_seconds > 0:
                logger.warning(
                    f"Rate limit exceeded (sleep): {key}, count: {request_count}/{self.requests}. "
                    f"Sleeping for {self.sleep_seconds}s."
                )
                await asyncio.sleep(self.sleep_seconds)
                return True
            else:
                logger.warning(f"Rate limit exceeded (block - no sleep): {key}, count: {request_count}")
                return False
        return True


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Applies rate limiting."""

    def __init__(self, app: ASGIApp, rate_limiter: InMemoryRateLimiter):
        super().__init__(app)
        self.rate_limiter = rate_limiter

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        if not self.is_rate_limited_request(request):
            logger.debug(f"RateLimitMiddleware: Skipping rate limit check for path: {request.url.path}")
            return await call_next(request)

        logger.debug(f"RateLimitMiddleware: Applying rate limit check for path: {request.url.path}")
        ok = await self.rate_limiter(request)
        if not ok:
            retry_after = (
                str(max(1, self.rate_limiter.sleep_seconds)) if self.rate_limiter.sleep_seconds > 0 else "1"
            )
            logger.debug(
                f"RateLimitMiddleware: Blocking request due to rate limit exceeded for client: "
                f"{request.client.host if request.client else 'unknown'}"
            )
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"message": "Too many requests"},
                headers={"Retry-After": retry_after},
            )
        logger.debug(
            f"RateLimitMiddleware: Request passed rate limit check for client: "
            f"{request.client.host if request.client else 'unknown'}"
        )
        return await call_next(request)

    def is_rate_limited_request(self, request: Request) -> bool:
        path = request.url.path
        return not (
            path.startswith(("/assets", "/favicon.ico")) or request.method == "OPTIONS"
        )


# ---------------------------------------------------------------------------
#  Supabase authentication middleware (extended logging)
# ---------------------------------------------------------------------------
class SupabaseAuthMiddleware(BaseHTTPMiddleware):
    """Verifies Supabase JWT and logs info. Relies on frontend sending provider tokens."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        method = request.method
        client_host = request.client.host if request.client else "unknown"
        log_prefix = f"[{method} {path}] [Client: {client_host}]"

        logger.debug(f"{log_prefix} SupabaseAuthMiddleware dispatch ENTRY")

        received_headers = dict(request.headers)
        logger.debug(f"{log_prefix} Received Headers: {received_headers}")  # CORE LOG 1
        auth_header_present = "authorization" in received_headers
        logger.debug(f"{log_prefix} 'authorization' header present: {auth_header_present}")  # CORE LOG 2
        if auth_header_present:
            logger.debug(
                f"{log_prefix} Authorization Header Value: {received_headers.get('authorization')}"
            )  # CORE LOG 3
        else:
            logger.warning(f"{log_prefix} Authorization header IS MISSING!")  # CORE LOG 4

        public_paths = ["/api/options/config"]

        # Allow public paths and OPTIONS
        if request.method == "OPTIONS" or path in public_paths or path.startswith(("/assets", "/favicon.ico")):
            if request.method == "OPTIONS":
                logger.debug(f"{log_prefix} Allowing OPTIONS request, Origin: {request.headers.get('origin')}")
            else:
                logger.debug(f"{log_prefix} Allowing public path/asset request")
            return await call_next(request)

        # -------------------------------------------------------------------
        #  Extract token
        # -------------------------------------------------------------------
        token = None
        auth_header = received_headers.get("authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            logger.debug(f"{log_prefix} Token found in Authorization header.")
        elif path.startswith("/api/conversations/") and request.method == "GET":
            token_from_query = request.query_params.get("token")
            if token_from_query:
                token = token_from_query
                logger.warning(f"{log_prefix} Token NOT found in header, using fallback from query parameter!")
            else:
                logger.warning(f"{log_prefix} Token NOT found in header OR query parameter fallback.")
        else:
            logger.warning(f"{log_prefix} No valid Authorization header found.")

        requires_auth = self._requires_auth(request)
        if token is None:
            if requires_auth:
                logger.warning(f"{log_prefix} Auth required, but no token found. Returning 401.")
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": "Authentication required"}
                )
            request.state.user_id = None
            request.state.provider_tokens = MappingProxyType({})
            return await call_next(request)

        logger.debug(f"{log_prefix} Token obtained. Proceeding to verification.")
        try:
            # ----------------------------------------------------------------
            #  Verify token via Supabase
            # ----------------------------------------------------------------
            logger.debug(f"{log_prefix} Attempting to get Supabase client for verification.")
            supabase_client = await _get_supabase()
            logger.debug(f"{log_prefix} Verifying Supabase token...")
            response = await supabase_client.auth.get_user(token)
            user = response.user
            logger.debug(f"{log_prefix} Supabase get_user response: {'User found' if user else 'User not found'}")

            if not user:
                logger.warning(f"{log_prefix} Supabase token verification failed for token: {token[:10]}...")
                if requires_auth:
                    return JSONResponse(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        content={"error": "Invalid or expired token"},
                    )
                request.state.user_id = None
                request.state.provider_tokens = MappingProxyType({})
                return await call_next(request)

            user_id = str(user.id)
            logger.debug(f"{log_prefix} Authenticated user_id: {user_id}. Attaching to request.state.")
            request.state.user_id = user_id

            # --------------------------------------------------------------
            #  Provider tokens passed via custom headers
            # --------------------------------------------------------------
            provider_tokens_map: dict[ProviderType, ProviderToken] = {}
            for header_name, ptype in [
                ("x-github-token", ProviderType.GITHUB),
                ("x-gitlab-token", ProviderType.GITLAB),
            ]:
                token_val = received_headers.get(header_name)
                if token_val:
                    if token_val.strip():
                        provider_tokens_map[ptype] = ProviderToken(token=SecretStr(token_val), user_id=user_id)
                        logger.debug(f"{log_prefix} Added {ptype.value} token to request state for user {user_id}.")
                    else:
                        logger.warning(
                            f"{log_prefix} {header_name} header was present but empty for user {user_id}."
                        )

            request.state.provider_tokens = MappingProxyType(provider_tokens_map)
            log_token_presence = {p.value: (pt.token is not None) for p, pt in provider_tokens_map.items()}
            logger.debug(f"{log_prefix} provider_tokens: {log_token_presence}")

        except AuthApiError as e:
            logger.warning(f"{log_prefix} Supabase Auth API error: {e.message}")
            if requires_auth:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": f"Auth error: {e.message}"}
                )
        except HTTPException as e:
            logger.error(f"{log_prefix} HTTPException during auth: {e.status_code} - {e.detail}")
            return JSONResponse(status_code=e.status_code, content={"error": e.detail})
        except Exception as e:
            logger.error(
                f"{log_prefix} Unexpected error during Supabase auth middleware: {e}", exc_info=True
            )
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"error": "Internal server error during authentication"},
            )

        logger.debug(f"{log_prefix} Authentication successful, proceeding to next handler.")
        return await call_next(request)

    # --------------------------- helpers --------------------------- #
    def _requires_auth(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"

        logger.debug(f"{log_prefix} SupabaseAuthMiddleware._requires_auth: Checking auth requirement.")
        protected_paths = {
            "/api/settings": ["GET", "POST"],
            "/api/github": ["GET", "POST"],
            "/api/gitlab": ["GET", "POST"],
            "/api/billing": ["GET", "POST"],
            "/api/conversations": ["POST"],
        }
        protected_prefixes = ["/api/conversations/"]

        if any(path.startswith(p) for p in protected_prefixes):
            return True
        return path in protected_paths and method in protected_paths[path]


# ---------------------------------------------------------------------------
#  Conversation‑attachment middleware
# ---------------------------------------------------------------------------
class AttachConversationMiddleware(SessionMiddlewareInterface, BaseHTTPMiddleware):
    """Attaches the conversation object to the request state if applicable."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"
        logger.debug(f"{log_prefix} AttachConversationMiddleware: Processing request")

        # ---------- decide if we should attach ----------
        if not self._should_attach(request):
            logger.debug(f"{log_prefix} AttachConversationMiddleware: Attachment not required. Skipping.")
            return await call_next(request)

        sid = getattr(request.state, "sid", "N/A")
        
        # CRITICAL FIX: Changed flow to always continue to call_next, regardless of attachment success
        logger.debug(f"{log_prefix} AttachConversationMiddleware: Will attempt attachment for SID={sid}")

        response: Response | None = None
        try:
            # Try to attach the conversation
            attachment_success = await self._attach_conversation(request)
            
            if not attachment_success:
                logger.warning(f"{log_prefix} AttachConversationMiddleware: Attach failed or conversation missing.")
                # IMPORTANT: Do NOT return 404 here - allow downstream handlers to run
                # This enables container creation/initialization to happen
            else:
                logger.debug(f"{log_prefix} AttachConversationMiddleware: Successfully attached conversation.")
            
            # ALWAYS call next handler - even if attachment failed
            # This allows runtime handlers to potentially create missing containers
            response = await call_next(request)

        except Exception as e:
            logger.error(f"{log_prefix} AttachConversationMiddleware: Downstream exception: {e}", exc_info=True)
            raise
        finally:
            # detach if attached
            if getattr(request.state, "conversation", None):
                logger.debug(f"{log_prefix} AttachConversationMiddleware: Detaching conversation post‑response.")
                await self._detach_session(request)

        logger.debug(
            f"{log_prefix} AttachConversationMiddleware: Finished. Response status: "
            f"{response.status_code if response else 'N/A'}"
        )
        return response

    # --------------------------- helpers --------------------------- #
    def _should_attach(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"

        if method == "OPTIONS":
            return False

        if not path.startswith("/api/conversations/"):
            return False

        parts = path.split("/")
        if len(parts) < 4 or parts[1:3] != ["api", "conversations"]:
            return False

        conversation_id = parts[3]
        if not conversation_id or "/" in conversation_id or conversation_id == "zip-directory":
            return False

        # Try to get user_id from different sources, with fallbacks
        user_id = None
        
        # 1. First try user_id from state (set by SupabaseAuthMiddleware)
        user_id_from_state = getattr(request.state, "user_id", None)
        if user_id_from_state:
            user_id = user_id_from_state
            logger.debug(f"{log_prefix} _should_attach: Got user_id={user_id} from request.state")
        
        # 2. Try to get from query params (for GET requests)
        elif method == "GET" and "user_id" in request.query_params:
            user_id = request.query_params.get("user_id")
            logger.debug(f"{log_prefix} _should_attach: Got user_id={user_id} from query parameters")
        
        # 3. For WebSocket connections or other special cases, log what we have
        else:
            logger.debug(f"{log_prefix} _should_attach: No user_id available from standard sources")
        
        # Store in request state for later use
        request.state.sid = conversation_id
        request.state.attach_user_id = user_id
        
        logger.debug(
            f"{log_prefix} _should_attach: Will attach SID={conversation_id}, UserID={user_id}"
        )
        return True

    async def _attach_conversation(self, request: Request) -> bool:
        """Attach conversation using sid + user_id (with better fallback handling)."""
        sid = getattr(request.state, "sid", None)
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path} SID={sid}]"

        # Try to get user_id from multiple possible sources
        # 1. Check attach_user_id first (set by _should_attach)
        # 2. Fall back to user_id (set by SupabaseAuthMiddleware)
        # 3. Try to extract from headers if available
        user_id = getattr(request.state, "attach_user_id", None)
        
        if not user_id:
            user_id = getattr(request.state, "user_id", None)
            
        # If we still don't have a user_id, check Authorization header
        if not user_id and "authorization" in request.headers:
            try:
                # Try to get user from Supabase directly
                auth_header = request.headers.get("authorization")
                if auth_header and auth_header.startswith("Bearer "):
                    token = auth_header.split(" ")[1]
                    
                    # Try to get Supabase client
                    from openhands.server.shared import get_supabase
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            # Store it for future use
                            request.state.user_id = user_id
                            logger.debug(
                                f"{log_prefix} Extracted user_id={user_id} from Authorization header"
                            )
            except Exception as e:
                logger.warning(
                    f"{log_prefix} Failed to extract user_id from token: {e}"
                )

        logger.debug(
            f"{log_prefix} AttachConversationMiddleware._attach_conversation: Using UserID={user_id}"
        )

        if not sid:
            logger.error(f"{log_prefix} _attach_conversation called without SID.")
            return False

        try:
            from openhands.server import shared
            conversation_manager = getattr(shared, "conversation_manager")
            if not conversation_manager:
                logger.error(f"{log_prefix} Conversation Manager not initialized.")
                return False

            conversation = await conversation_manager.attach_to_conversation(sid, user_id=user_id)
            if not conversation:
                logger.warning(f"{log_prefix} Conversation not found or access denied.")
                return False

            request.state.conversation = conversation
            logger.debug(f"{log_prefix} Successfully attached conversation to request state.")
            return True

        except Exception as e:
            logger.error(f"{log_prefix} Error attaching conversation: {e}", exc_info=True)
            return False

    async def _detach_session(self, request: Request) -> None:
        conversation = getattr(request.state, "conversation", None)
        path = request.url.path
        method = request.method
        sid = getattr(request.state, "sid", "N/A")
        log_prefix = f"[{method} {path} SID={sid}]"

        if not conversation:
            logger.debug(f"{log_prefix} No conversation to detach.")
            return

        try:
            conversation_manager = getattr(shared, "conversation_manager", None)
            if conversation_manager:
                await conversation_manager.detach_from_conversation(conversation)
                logger.debug(f"{log_prefix} Detached via manager.")
            else:
                logger.error(f"{log_prefix} Conversation Manager not found during detach.")

        except Exception as e:
            logger.error(f"{log_prefix} Error detaching conversation: {e}", exc_info=True)
        finally:
            if hasattr(request.state, "conversation"):
                delattr(request.state, "conversation")
                logger.debug(f"{log_prefix} Conversation object removed from request state.")
'''

# openhands/server/middleware.py(Original):-
'''

'''

# openhands/runtime/base.py(Adjusted):-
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
from typing import Callable, cast
from zipfile import ZipFile

from pydantic import SecretStr
from requests.exceptions import ConnectionError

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

    def __init__(
        self,
        config: AppConfig,
        event_stream: EventStream,
        user_id: str,
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = False,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
    ):
        self.sid = sid
        self.event_stream = event_stream
        self.event_stream.subscribe(
            EventStreamSubscriber.RUNTIME, self.on_event, self.sid
        )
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
        logger.debug(f'Adding env vars: {self.initial_env_vars.keys()}')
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
        env_vars = {key.upper(): value for key, value in env_vars.items()}

        # Add env vars to the IPython shell (if Jupyter is used)
        if any(isinstance(plugin, JupyterRequirement) for plugin in self.plugins):
            code = 'import os\n'
            for key, value in env_vars.items():
                # Note: json.dumps gives us nice escaping for free
                code += f'os.environ["{key}"] = {json.dumps(value)}\n'
            code += '\n'
            self.run_ipython(IPythonRunCellAction(code))
            # Note: we don't log the vars values, they're leaking info
            logger.debug('Added env vars to IPython')

        # Add env vars to the Bash shell and .bashrc for persistence
        cmd = ''
        bashrc_cmd = ''
        for key, value in env_vars.items():
            # Note: json.dumps gives us nice escaping for free
            cmd += f'export {key}={json.dumps(value)}; '
            # Add to .bashrc if not already present
            bashrc_cmd += f'grep -q "^export {key}=" ~/.bashrc || echo "export {key}={json.dumps(value)}" >> ~/.bashrc; '
        if not cmd:
            return
        cmd = cmd.strip()
        logger.debug(
            'Adding env vars to bash'
        )  # don't log the vars values, they're leaking info

        obs = self.run(CmdRunAction(cmd))
        if not isinstance(obs, CmdOutputObservation) or obs.exit_code != 0:
            raise RuntimeError(
                f'Failed to add env vars [{env_vars.keys()}] to environment: {obs.content}'
            )

        # Add to .bashrc for persistence
        bashrc_cmd = bashrc_cmd.strip()
        logger.debug(f'Adding env var to .bashrc: {env_vars.keys()}')
        obs = self.run(CmdRunAction(bashrc_cmd))
        if not isinstance(obs, CmdOutputObservation) or obs.exit_code != 0:
            raise RuntimeError(
                f'Failed to add env vars [{env_vars.keys()}] to .bashrc: {obs.content}'
            )

    def on_event(self, event: Event) -> None:
        if isinstance(event, Action):
            asyncio.get_event_loop().run_until_complete(self._handle_action(event))

    async def _export_latest_git_provider_tokens(self, event: Action) -> None:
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

        logger.info(f'Fetching latest github token for runtime: {self.sid}')
        env_vars = await self.provider_handler.get_env_vars(
            providers=providers_called, expose_secrets=False, get_latest=True
        )

        # This statement is to debug expired github tokens, and will be removed later
        if ProviderType.GITHUB not in env_vars:
            logger.error(f'Failed to refresh github token for runtime: {self.sid}')
            return

        if len(env_vars) == 0:
            return

        raw_token = env_vars[ProviderType.GITHUB].get_secret_value()
        if not self.prev_token:
            logger.info(
                f'Setting github token in runtime: {self.sid}\nToken value: {raw_token[0:5]}; length: {len(raw_token)}'
            )
        elif self.prev_token.get_secret_value() != raw_token:
            logger.info(
                f'Setting new github token in runtime {self.sid}\nToken value: {raw_token[0:5]}; length: {len(raw_token)}'
            )

        self.prev_token = SecretStr(raw_token)

        try:
            await self.provider_handler.set_event_stream_secrets(
                self.event_stream, env_vars=env_vars
            )
            self.add_env_vars(self.provider_handler.expose_env_vars(env_vars))
        except Exception as e:
            logger.warning(
                f'Failed export latest github token to runtime: {self.sid}, {e}'
            )

    async def _handle_action(self, event: Action) -> None:
        if event.timeout is None:
            # We don't block the command if this is a default timeout action
            event.set_hard_timeout(self.config.sandbox.timeout, blocking=False)
        assert event.timeout is not None
        try:
            await self._export_latest_git_provider_tokens(event)
            observation: Observation = await call_sync_from_async(
                self.run_action, event
            )
        except Exception as e:
            err_id = ''
            if isinstance(e, ConnectionError) or isinstance(
                e, AgentRuntimeDisconnectedError
            ):
                err_id = 'STATUS$ERROR_RUNTIME_DISCONNECTED'
            error_message = f'{type(e).__name__}: {str(e)}'
            self.log('error', f'Unexpected error while running action: {error_message}')
            self.log('error', f'Problematic action: {str(event)}')
            self.send_error_message(err_id, error_message)
            return

        observation._cause = event.id  # type: ignore[attr-defined]
        observation.tool_call_metadata = event.tool_call_metadata

        # this might be unnecessary, since source should be set by the event stream when we're here
        source = event.source if event.source else EventSource.AGENT
        if isinstance(observation, NullObservation):
            # don't add null observations to the event stream
            return
        self.event_stream.add_event(observation, source)  # type: ignore[arg-type]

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

    def run_action(self, action: Action) -> Observation:
        """Run an action and return the resulting observation.
        If the action is not runnable in any runtime, a NullObservation is returned.
        If the action is not supported by the current runtime, an ErrorObservation is returned.
        """
        if not action.runnable:
            if isinstance(action, AgentThinkAction):
                return AgentThinkObservation('Your thought has been logged.')
            return NullObservation('')
        if (
            hasattr(action, 'confirmation_state')
            and action.confirmation_state
            == ActionConfirmationStatus.AWAITING_CONFIRMATION
        ):
            return NullObservation('')
        action_type = action.action  # type: ignore[attr-defined]
        if action_type not in ACTION_TYPE_TO_CLASS:
            return ErrorObservation(f'Action {action_type} does not exist.')
        if not hasattr(self, action_type):
            return ErrorObservation(
                f'Action {action_type} is not supported in the current runtime.'
            )
        if (
            getattr(action, 'confirmation_state', None)
            == ActionConfirmationStatus.REJECTED
        ):
            return UserRejectObservation(
                'Action has been rejected by the user! Waiting for further user input.'
            )
        observation = getattr(self, action_type)(action)
        return observation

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
        return '''''

# openhands/runtime/base.py(Original):-
'''

'''

# openhands/integrations/provider.py(Adjusted):-
'''
# FILE STATUS: PARTIAL
# Path: openhands/integrations/provider.py
# Action: UPDATE
# Changes: [Adjust SecretStore validation if affected by Settings changes and update ProviderHandler initialization and methods]

from __future__ import annotations

from enum import Enum
from types import MappingProxyType
from typing import Any, Coroutine, Literal, overload

from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
    model_validator,
)
from pydantic.json import pydantic_encoder

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.action import Action
from openhands.events.action.commands import CmdRunAction
from openhands.events.stream import EventStream
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.integrations.gitlab.gitlab_service import GitLabServiceImpl
from openhands.integrations.service_types import (
    AuthenticationError,
    GitService,
    Repository,
    User,
)

class ProviderType(Enum):
    GITHUB = 'github'
    GITLAB = 'gitlab'

class ProviderToken(BaseModel):
    token: SecretStr | None = Field(default=None)
    user_id: str | None = Field(default=None)

    model_config = {
        'frozen': True,  # Makes the entire model immutable
        'validate_assignment': True,
    }

    @classmethod
    def from_value(cls, token_value: ProviderToken | dict[str, str]) -> ProviderToken:
        """Factory method to create a ProviderToken from various input types"""
        if isinstance(token_value, ProviderToken):
            return token_value
        elif isinstance(token_value, dict):
            token_str = token_value.get('token')
            user_id = token_value.get('user_id')
            return cls(token=SecretStr(token_str), user_id=user_id)
        else:
            raise ValueError('Unsupport Provider token type')

PROVIDER_TOKEN_TYPE = MappingProxyType[ProviderType, ProviderToken]
CUSTOM_SECRETS_TYPE = MappingProxyType[str, SecretStr]

class SecretStore(BaseModel):
    provider_tokens: PROVIDER_TOKEN_TYPE = Field(
        default_factory=lambda: MappingProxyType({})
    )

    model_config = {
        'frozen': True,
        'validate_assignment': True,
        'arbitrary_types_allowed': True,
    }

    @field_serializer('provider_tokens')
    def provider_tokens_serializer(
        self, provider_tokens: PROVIDER_TOKEN_TYPE, info: SerializationInfo
    ):
        tokens = {}
        expose_secrets = info.context and info.context.get('expose_secrets', False)
        for token_type, provider_token in provider_tokens.items():
            if not provider_token or not provider_token.token:
                continue
            token_type_str = (
                token_type.value if isinstance(token_type, ProviderType) else str(token_type)
            )
            tokens[token_type_str] = {
                'token': provider_token.token.get_secret_value()
                if expose_secrets
                else pydantic_encoder(provider_token.token),
                'user_id': provider_token.user_id,
            }
        return tokens

    @model_validator(mode='before')
    @classmethod
    def convert_dict_to_mappingproxy(cls, data: Any) -> Any:
        """Custom deserializer to convert dictionary into MappingProxyType"""
        if not isinstance(data, dict):
            # If data is not a dict (e.g., already a SecretStore or None), return it as is.
            return data

        new_data = {}

        if 'provider_tokens' in data:
            tokens = data['provider_tokens']
            if isinstance(tokens, dict):
                converted_tokens = {}
                for key, value in tokens.items():
                    try:
                        provider_type = ProviderType(key) if isinstance(key, str) else key
                        # Ensure value is a dict before passing to from_value
                        if isinstance(value, dict):
                            converted_tokens[provider_type] = ProviderToken.from_value(value)
                        else:
                            logger.warning(f"Skipping invalid provider token value for key '{key}': {value}")
                    except ValueError:
                        logger.warning(f"Skipping invalid provider type key: '{key}'")
                        continue
                    except Exception as e:
                        logger.warning(f"Error converting provider token for key '{key}': {e}")
                        continue
                new_data['provider_tokens'] = MappingProxyType(converted_tokens)
            elif isinstance(tokens, MappingProxyType):
                new_data['provider_tokens'] = tokens
            else:
                logger.warning(f"Invalid 'provider_tokens' format found: {type(tokens)}. Initializing empty.")
                new_data['provider_tokens'] = MappingProxyType({})
        elif 'provider_tokens' not in new_data:
            new_data['provider_tokens'] = MappingProxyType({})

        return new_data

# ProviderHandler initialization now happens in middleware/routes using tokens from request.state
class ProviderHandler:
    def __init__(
        self,
        provider_tokens: PROVIDER_TOKEN_TYPE,  # Expect tokens directly
        # Remove external auth fields if no longer used
        # external_auth_id: str | None = None,
        # external_auth_token: SecretStr | None = None,
        # external_token_manager: bool = False,
    ):
        if not isinstance(provider_tokens, MappingProxyType):
            raise TypeError(
                f'provider_tokens must be a MappingProxyType, got {type(provider_tokens).__name__}'
            )

        self.service_class_map: dict[ProviderType, type[GitService]] = {
            ProviderType.GITHUB: GithubServiceImpl,
            ProviderType.GITLAB: GitLabServiceImpl,
        }

        # Store tokens internally
        self._provider_tokens = provider_tokens
        # Store user ID if needed by services (assuming it's consistent across tokens)
        self.user_id = next((pt.user_id for pt in provider_tokens.values() if pt.user_id), None)

    @property
    def provider_tokens(self) -> PROVIDER_TOKEN_TYPE:
        """Read-only access to provider tokens."""
        return self._provider_tokens

    def _get_service(self, provider: ProviderType) -> GitService:
        """Helper method to instantiate a service for a given provider"""
        if provider not in self.provider_tokens:
            raise ValueError(f"Token for provider {provider.value} not available.")
        token_info = self.provider_tokens[provider]
        service_class = self.service_class_map[provider]
        # Initialize service - adjust parameters as needed by service implementations
        # Pass the primary user ID if required by the service for logging/context
        return service_class(
            token=token_info.token,
            user_id=self.user_id,  # Pass primary user ID
            # Removed external auth fields
        )

    async def get_user(self) -> User:
        """Get user information from the first available provider."""
        for provider in self.provider_tokens:
            try:
                service = self._get_service(provider)
                return await service.get_user()  # Service fetches its own user details
            except AuthenticationError:
                logger.warning(f"Auth error fetching user details from {provider.value}")
                continue  # Try next provider
            except Exception as e:
                logger.error(f"Error fetching user details from {provider.value}: {e}")
                continue  # Try next provider
        raise AuthenticationError('Could not fetch user details from any provider.')

    async def _get_latest_provider_token(self, provider: ProviderType) -> SecretStr | None:
        """
        Placeholder/Needs Review: Token refresh logic is typically handled by Supabase.
        This method might be deprecated unless there's a specific need to manually refresh
        or validate tokens outside the Supabase flow.
        """
        logger.warning("_get_latest_provider_token called, review if token refresh is handled by Supabase.")
        if provider in self.provider_tokens:
            # Returning current token, assuming Supabase keeps it fresh
            return self.provider_tokens[provider].token
        return None

    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[True],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[str, str]]: ...
    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[False],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[ProviderType, SecretStr]]: ...

    async def get_env_vars(
        self,
        expose_secrets: bool = False,
        providers: list[ProviderType] | None = None,
        get_latest: bool = False,  # get_latest might be ignored now
    ) -> dict[ProviderType, SecretStr] | dict[str, str]:
        """
        Retrieves provider tokens from the handler instance.
        Used for exporting tokens to runtime environments.
        """
        if not self.provider_tokens:
            return {}

        env_vars: dict[ProviderType, SecretStr] = {}
        all_providers = list(self.provider_tokens.keys())
        provider_list = providers if providers else all_providers

        for provider in provider_list:
            if provider in self.provider_tokens:
                token_info = self.provider_tokens[provider]
                # Ignore get_latest flag for now, assume Supabase handles refresh
                if token_info and token_info.token:
                    env_vars[provider] = token_info.token

        if not expose_secrets:
            return env_vars
        return self.expose_env_vars(env_vars)

    def expose_env_vars(self, env_secrets: dict[ProviderType, SecretStr]) -> dict[str, str]:
        """
        Return string values instead of typed values for environment secrets.
        Called just before exporting secrets to runtime, or setting secrets in the event stream.
        """
        exposed_envs = {}
        for provider, token in env_secrets.items():
            env_key = ProviderHandler.get_provider_env_key(provider)
            exposed_envs[env_key] = token.get_secret_value()
        return exposed_envs

    @classmethod
    def check_cmd_action_for_provider_token_ref(cls, event: Action) -> list[ProviderType]:
        """
        Detect if agent run action is using a provider token (e.g. $GITHUB_TOKEN).
        Returns a list of providers which are called by the agent.
        """
        if not isinstance(event, CmdRunAction):
            return []
        called_providers = []
        for provider in ProviderType:
            env_key = ProviderHandler.get_provider_env_key(provider)
            # Check both upper and lower case just in case
            if env_key.upper() in event.command or f'${env_key.upper()}' in event.command or \
               env_key.lower() in event.command or f'${env_key.lower()}' in event.command:
                called_providers.append(provider)
        return called_providers

    @classmethod
    def get_provider_env_key(cls, provider: ProviderType) -> str:
        """
        Map ProviderType value to the environment variable name in the runtime.
        Uses uppercase convention for environment variables.
        """
        return f'{provider.value.upper()}_TOKEN'
'''

# openhands/integrations/provider.py(Original):-
'''

'''

# openhands/server/auth.py(Adjusted):-
'''
# FILE STATUS: PARTIAL
# Path: openhands/server/auth.py
# Action: UPDATE
# Changes: [Focus get_github_token on reading header]

from fastapi import Request, HTTPException, status, Header
from pydantic import SecretStr
from typing import Optional
from types import MappingProxyType

from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderType, ProviderToken
from openhands.core.logger import openhands_logger as logger

def get_provider_tokens(request: Request) -> PROVIDER_TOKEN_TYPE:
    """Get provider tokens populated by middleware (from headers)."""
    # Middleware now populates this from X-Provider-Token headers
    tokens = getattr(request.state, 'provider_tokens', None)
    if tokens and not isinstance(tokens, MappingProxyType):
         logger.error(f"provider_tokens invalid type: {type(tokens)}")
         return MappingProxyType({})
    return tokens if tokens else MappingProxyType({})

def get_user_id(request: Request) -> str | None:
    """Get user ID from verified Supabase JWT."""
    user_id = getattr(request.state, 'user_id', None)
    return user_id

def get_token_for_provider(request: Request, provider: ProviderType) -> ProviderToken | None:
     """Gets a specific ProviderToken object populated by middleware."""
     provider_tokens = get_provider_tokens(request)
     return provider_tokens.get(provider)

def get_github_token(request: Request, x_github_token: Optional[str] = Header(None)) -> SecretStr | None:
    """Get GitHub token primarily from X-GitHub-Token header."""
    # 1. Check header provided by frontend interceptor
    if x_github_token and x_github_token.strip():
        logger.debug("GitHub token found in X-GitHub-Token header.")
        return SecretStr(x_github_token)

    # 2. Fallback check in request state (if middleware somehow still put it there)
    # This is less likely with the current middleware logic but safe to keep.
    github_provider_token = get_token_for_provider(request, ProviderType.GITHUB)
    if github_provider_token and github_provider_token.token and github_provider_token.token.get_secret_value():
        logger.debug("GitHub token found in request.state.provider_tokens (fallback).")
        return github_provider_token.token

    logger.debug("GitHub token not found in X-GitHub-Token header or state.")
    return None

async def require_user(request: Request) -> str: # ... keep implementation ...
    user_id = get_user_id(request); # ...
    if not user_id: raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return user_id
async def require_provider_tokens(request: Request) -> PROVIDER_TOKEN_TYPE: # ... keep implementation ...
    tokens = get_provider_tokens(request); # ...
    if not tokens: raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Provider token not available or account not linked.")
    return tokens
async def require_github_token(request: Request, x_github_token: Optional[str] = Header(None)) -> SecretStr: # ... keep implementation ...
    token = get_github_token(request, x_github_token); # ...
    if not token or not token.get_secret_value(): raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="GitHub token not available or invalid.")
    return token
# async def require_gitlab_token(request: Request) -> SecretStr: # ... keep implementation ...
#     token = get_gitlab_token(request); # ...
#     if not token or not token.get_secret_value(): raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="GitLab token not available or invalid.")
#     return token'''

# openhands/server/auth.py(Original):-
'''

'''

# openhands/server/shared.py(Adjusted):-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/shared.py
# Action: REPLACE
# Changes: [Fixed Socket.IO initialization and reference sharing]

import os
import asyncio

import socketio
from dotenv import load_dotenv
from supabase import AsyncClient, ClientOptions, acreate_client

from openhands.core.config import load_app_config, AppConfig
from openhands.core.logger import openhands_logger as logger
from openhands.server.config.server_config import load_server_config, ServerConfig
from openhands.server.conversation_manager.conversation_manager import ConversationManager
from openhands.server.monitoring import MonitoringListener
from openhands.storage import get_file_store
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.settings.settings_store import SettingsStore
from openhands.utils.import_utils import get_impl

load_dotenv()

# --- Configuration Loading ---
config: AppConfig = load_app_config()
server_config: ServerConfig = load_server_config()
file_store = get_file_store(config.file_store, config.file_store_path)

# --- Global Supabase Client Placeholder and Lock ---
supabase_client: AsyncClient | None = None
_init_lock = asyncio.Lock()

# --- Socket.IO Configuration ---
# Initialize Socket.IO server here instead of in listen.py
client_manager = None
redis_host = os.environ.get('REDIS_HOST')
if redis_host:
    logger.debug(f"Using Redis client manager: {redis_host}")
    try:
        redis_pw = os.environ.get('REDIS_PASSWORD')
        redis_opts = {'password': redis_pw} if redis_pw else {}
        client_manager = socketio.AsyncRedisManager(
            f'redis://{redis_host}',
            redis_options=redis_opts
        )
        logger.debug("Successfully created Redis client manager")
    except Exception as e:
        logger.error(f"Failed Redis init: {e}", exc_info=True)
        client_manager = None
else:
    logger.debug("Using default Socket.IO AsyncManager")

# Define allowed origins for Socket.IO connections
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://kooder.dev",
    "https://www.kooder.dev",
    "https://*.kooder.dev",
    "http://kooder.dev",
    "*",  # Use "*" for development - remove in production
]

# Create Socket.IO server with proper configuration
logger.debug(f"Initializing Socket.IO server with allowed origins: {allowed_origins}")
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins=allowed_origins,
    cors_credentials=True,
    logger=True,
    engineio_logger=True,
    ping_timeout=25,
    ping_interval=15,
    client_manager=client_manager
)

# --- Global Initialization Logic ---
async def initialize_shared_services():
    """Initializes shared services including the global Supabase client."""
    global supabase_client
    
    # Use lock to prevent race conditions during initialization
    async with _init_lock:
        if supabase_client is not None:
            return # Already initialized

        logger.debug("Attempting to initialize global Supabase client...")
        supabase_url = os.environ.get("SUPABASE_URL")
        supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

        if supabase_url and supabase_key:
            try:
                client_options = ClientOptions(flow_type="pkce")
                logger.debug(f"Using ClientOptions for global client: flow_type='pkce'")
                temp_client = await asyncio.wait_for(
                    acreate_client(supabase_url, supabase_key, options=client_options),
                    timeout=15.0
                )
                if getattr(temp_client, 'auth', None):
                    logger.debug("Global Async Supabase client initialized successfully.")
                    supabase_client = temp_client
                else:
                    logger.error("Global Supabase client initialized BUT auth attribute missing!")
                    supabase_client = None
            except asyncio.TimeoutError:
                logger.error("Global Supabase client initialization timed out!")
                supabase_client = None
            except Exception as e:
                logger.error(f"Failed to initialize global Supabase client: {e}", exc_info=True)
                supabase_client = None
        else:
            missing = [v for v, k in [("SUPABASE_URL", supabase_url), ("SUPABASE_KEY", supabase_key)] if not k]
            logger.error(f"Missing required Supabase env vars for global client: {', '.join(missing)}")
            supabase_client = None

        status = "Initialized" if supabase_client else "Failed"
        logger.debug(f"Global Supabase client initialization attempt complete: {status}")

async def get_supabase() -> AsyncClient | None:
    """Gets the globally initialized Supabase client."""
    if supabase_client is None:
        logger.warning("get_supabase called but global client is None. Attempting initialization...")
        await initialize_shared_services()
    return supabase_client

# --- Initialize other shared components ---
monitoring_listener = None
try:
    MonitoringListenerImpl = get_impl(MonitoringListener, server_config.monitoring_listener_class)
    monitoring_listener = MonitoringListenerImpl.get_instance(config)
except Exception as e:
    logger.error(f"Failed MonitoringListener init: {e}", exc_info=True)

# --- Initialize ConversationManager with the Socket.IO server ---
conversation_manager = None
try:
    ConversationManagerImpl = get_impl(ConversationManager, server_config.conversation_manager_class) # type: ignore
    # Pass the already initialized sio instance
    conversation_manager = ConversationManagerImpl.get_instance(
        sio, config, file_store, server_config, monitoring_listener
    )
    logger.debug("Successfully initialized ConversationManager with Socket.IO server")
except Exception as e:
    logger.error(f"Failed ConversationManager init: {e}", exc_info=True)

SettingsStoreImpl = None
try:
    SettingsStoreImpl = get_impl(SettingsStore, server_config.settings_store_class) # type: ignore
except Exception as e:
    logger.error(f"Failed SettingsStore impl get: {e}", exc_info=True)

ConversationStoreImpl = None
try:
    ConversationStoreImpl = get_impl(ConversationStore, server_config.conversation_store_class) # type: ignore
except Exception as e:
    logger.error(f"Failed ConversationStore impl get: {e}", exc_info=True)'''

# openhands/server/shared.py(Original):-
'''

'''

# openhands/server/listen_socket.py(Adjusted):-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/listen_socket.py
# Action: REPLACE
# Changes: [Enhanced WebSocket connection handler with robust user_id extraction and better error handling]

from urllib.parse import parse_qs

from socketio.exceptions import ConnectionRefusedError # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.events.action import (
    NullAction,
)
from openhands.events.action.agent import RecallAction
from openhands.events.observation import (
    NullObservation,
)
from openhands.events.observation.agent import (
    AgentStateChangedObservation,
    RecallObservation,
)
from openhands.events.serialization import event_to_dict
from openhands.events.stream import AsyncEventStreamWrapper
from openhands.server.shared import (
    SettingsStoreImpl,
    config,
    conversation_manager,
    sio,
    get_supabase,
)
from openhands.storage.conversation.conversation_validator import (
    ConversationValidatorImpl,
)


@sio.event
async def connect(connection_id: str, environ):
    """Handle WebSocket connection requests with improved user validation."""
    try:
        # Log connection attempt
        logger.debug(f'sio:connect: {connection_id}')
        
        # Parse query parameters
        query_params = parse_qs(environ.get('QUERY_STRING', ''))
        latest_event_id = int(query_params.get('latest_event_id', [-1])[0])
        conversation_id = query_params.get('conversation_id', [None])[0]
        
        # Log query params (excluding sensitive data)
        safe_params = {k: v for k, v in query_params.items() if k != 'token'}
        logger.debug(f"Socket connection query params: {safe_params}")
        
        if not conversation_id:
            logger.error('No conversation_id in query params')
            raise ConnectionRefusedError('No conversation_id in query params')

        # ENHANCED USER ID EXTRACTION - Try multiple sources
        user_id = None
        
        # 1. Try from query params first (most direct)
        if 'user_id' in query_params:
            user_id = query_params.get('user_id', [None])[0]
            logger.debug(f"Using user_id from query params: {user_id}")
            
        # 2. Try from cookies/headers if not found
        if not user_id:
            logger.debug("No user_id in query params, checking Authorization header")
            auth_header = environ.get('HTTP_AUTHORIZATION', '')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header.replace('Bearer ', '')
                try:
                    # Try to extract user from token
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            logger.debug(f"Extracted user_id from Authorization header: {user_id}")
                except Exception as e:
                    logger.warning(f"Failed to extract user_id from Authorization header: {e}")
        
        # 3. Fall back to traditional validation as last resort
        if not user_id:
            logger.debug("No user_id from params or headers, attempting to validate from cookies")
            cookies_str = environ.get('HTTP_COOKIE', '')
            conversation_validator = ConversationValidatorImpl()
            validated_user_id, _ = await conversation_validator.validate(
                conversation_id, cookies_str
            )
            user_id = validated_user_id
            
        # Ensure we have a user_id
        if not user_id:
            logger.error('No user_id provided or validated from any source')
            raise ConnectionRefusedError('User ID required')

        logger.debug(f'Using user_id: {user_id} for connection to conversation: {conversation_id}')

        # Load user settings
        try:
            settings_store = await SettingsStoreImpl.get_instance(config, user_id)
            settings = await settings_store.load()

            if not settings:
                logger.error(f"Settings not found for user_id {user_id}")
                raise ConnectionRefusedError(
                    'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
                )
        except Exception as e:
            logger.error(f"Error loading settings: {e}")
            raise ConnectionRefusedError('Error loading user settings')

        # Join conversation with proper parameters
        try:
            # Pass exactly the parameters expected by join_conversation
            event_stream = await conversation_manager.join_conversation(
                conversation_id, connection_id, settings, user_id
            )
            
            if not event_stream:
                logger.error(f"Failed to get event stream for conversation {conversation_id}")
                raise ConnectionRefusedError('Failed to join conversation')
                
        except TypeError as e:
            # Detailed logging for method signature errors
            logger.error(f"Method signature error in join_conversation: {e}")
            raise ConnectionRefusedError(f'Server configuration error: {e}')
        except Exception as e:
            logger.error(f"Error joining conversation: {e}", exc_info=True)
            raise ConnectionRefusedError(f'Error joining conversation: {str(e)}')
            
        logger.debug(
            f'Connected to conversation {conversation_id} with connection_id {connection_id}. Replaying event stream...'
        )
        
        # Event replay logic
        agent_state_changed = None
        async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
        events_replayed = 0
        
        async for event in async_stream:
            event_type = type(event).__name__
            logger.debug(f'oh_event: {event_type}')
            
            if isinstance(
                event,
                (NullAction, NullObservation, RecallAction, RecallObservation),
            ):
                continue
            elif isinstance(event, AgentStateChangedObservation):
                agent_state_changed = event
            else:
                await sio.emit('oh_event', event_to_dict(event), to=connection_id)
                events_replayed += 1
                
        # Send final agent state if available
        if agent_state_changed:
            await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
            events_replayed += 1
            
        logger.debug(f'Finished replaying event stream. Sent {events_replayed} events for {conversation_id}')
        
    except ConnectionRefusedError:
        # Re-raise connection refused errors
        raise
    except Exception as e:
        # Log unexpected errors but provide a generic message to client
        import traceback
        error_trace = traceback.format_exc()
        logger.error(f"Unexpected error during connection: {str(e)}\n{error_trace}")
        raise ConnectionRefusedError('Internal server error during connection')


@sio.event
async def oh_user_action(connection_id: str, data: dict):
    """Handle user actions sent via WebSocket."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def oh_action(connection_id: str, data: dict):
    """Backward compatibility handler."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def disconnect(connection_id: str):
    """Handle WebSocket disconnection."""
    logger.debug(f'sio:disconnect:{connection_id}')
    await conversation_manager.disconnect_from_session(connection_id)'''

# openhands/server/listen_socket.py(Original):-
'''

'''

# openhands/server/routes/manage_conversations.py(Adjusted):-
'''
import uuid
import time
import json
import os
import traceback
from datetime import datetime, timezone

from fastapi import APIRouter, Body, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.message import MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
)
from openhands.runtime import get_runtime_cls
from openhands.server.auth import (
    get_provider_tokens,
    get_user_id,
)
from openhands.server.data_models.conversation_info import ConversationInfo
from openhands.server.data_models.conversation_info_result_set import (
    ConversationInfoResultSet,
)
from openhands.server.session.conversation_init_data import ConversationInitData
from openhands.server.shared import (
    ConversationStoreImpl,
    SettingsStoreImpl,
    config,
    conversation_manager,
    file_store,
)
from openhands.server.types import LLMAuthenticationError, MissingSettingsError
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.data_models.conversation_status import ConversationStatus
from openhands.utils.async_utils import wait_all

app = APIRouter(prefix='/api')


class InitSessionRequest(BaseModel):
    selected_repository: str | None = None
    selected_branch: str | None = None
    initial_user_msg: str | None = None
    image_urls: list[str] | None = None


# Helper function for structured logging
def log_structured(level: str, event_name: str, message: str, context: dict, 
                  metrics: dict = None, error_info: dict = None, additional_context: dict = None) -> None:
    """Create structured log entries following the logging framework.
    
    Args:
        level: Log level (info, INFO, WARNING, ERROR, CRITICAL)
        event_name: Name of the event being logged
        message: Human-readable message
        context: Base context dictionary with correlation_id, user_id, etc.
        metrics: Optional performance metrics
        error_info: Optional error details
        additional_context: Optional additional context to merge with base context
    """
    # Create a copy of context to avoid modifying the original
    context_copy = context.copy() if context else {}
    
    # Merge additional context if provided
    if additional_context:
        context_copy.update(additional_context)
    
    log_data = {
        "event": event_name,
        "message": message,
        "context": context_copy
    }
    
    # Add optional metrics
    if metrics:
        log_data["metrics"] = metrics
    
    # Add error information if applicable
    if error_info:
        log_data["error"] = error_info
    
    # Add standard operational context
    log_data["context"].update({
        "component": "conversation_service",
        "hostname": os.environ.get("HOSTNAME", "unknown"),
        "environment": os.environ.get("DEPLOYMENT_ENV", "unknown"),
        "process_id": os.getpid(),
        "timestamp": datetime.now(timezone.utc).isoformat()
    })
    
    # Convert to JSON string for extra field
    log_extra = {"structured_data": json.dumps(log_data)}
    
    # Log at the appropriate level
    if level == "info":
        logger.info(message, extra=log_extra)
    elif level == "INFO":
        logger.info(message, extra=log_extra)
    elif level == "WARNING":
        logger.warning(message, extra=log_extra)
    elif level == "ERROR":
        logger.error(message, extra=log_extra)
    elif level == "CRITICAL":
        logger.critical(message, extra=log_extra)


async def _create_new_conversation(
    user_id: str,
    git_provider_tokens: PROVIDER_TOKEN_TYPE | None,
    selected_repository: str | None,
    selected_branch: str | None,
    initial_user_msg: str | None,
    image_urls: list[str] | None,
    attach_convo_id: bool = False,
):
    # Generate correlation ID for tracking this conversation creation
    correlation_id = f"conv_create_{uuid.uuid4().hex[:8]}"
    start_time = time.time()
    
    # Create initial context for logging
    context = {
        "correlation_id": correlation_id,
        "user_id": user_id,
        "operation": "conversation_creation",
        "selected_repository": selected_repository,
        "selected_branch": selected_branch,
        "has_initial_message": bool(initial_user_msg),
        "has_images": bool(image_urls and len(image_urls) > 0)
    }
    
    # Start of conversation creation - comprehensive logging
    log_structured(
        "INFO", 
        "conversation_creation_started", 
        "Creating new conversation",
        context
    )
    
    # Legacy logging for backward compatibility
    logger.info(
        'Creating conversation',
        extra={'signal': 'create_conversation', 'user_id': user_id},
    )
    
    settings_time_start = time.time()
    log_structured(
        "INFO", 
        "settings_load_started", 
        "Loading user settings",
        context
    )
    
    try:
        # Load settings
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()
        
        settings_time_ms = round((time.time() - settings_time_start) * 1000)
        log_structured(
            "INFO", 
            "settings_loaded", 
            "User settings loaded successfully",
            context,
            metrics={"settings_load_time_ms": settings_time_ms}
        )

        session_init_args: dict = {}
        if settings:
            session_init_args = {**settings.__dict__, **session_init_args}
            # Check LLM API key
            if (
                not settings.llm_api_key
                or settings.llm_api_key.get_secret_value().isspace()
            ):
                log_structured(
                    "ERROR", 
                    "llm_api_key_missing", 
                    f"Missing API key for model {settings.llm_model}",
                    context,
                    error_info={
                        "error_type": "LLMAuthenticationError",
                        "model": settings.llm_model
                    }
                )
                
                # Legacy logging
                logger.warn(f'Missing api key for model {settings.llm_model}')
                raise LLMAuthenticationError(
                    'Error authenticating with the LLM provider. Please check your API key'
                )
        else:
            log_structured(
                "ERROR", 
                "settings_not_found", 
                "Settings not present, cannot start conversation",
                context,
                error_info={"error_type": "MissingSettingsError"}
            )
            
            # Legacy logging
            logger.warn('Settings not present, not starting conversation')
            raise MissingSettingsError('Settings not found')

        # Continue with conversation initialization
        session_init_args['git_provider_tokens'] = git_provider_tokens
        session_init_args['selected_repository'] = selected_repository
        session_init_args['selected_branch'] = selected_branch
        conversation_init_data = ConversationInitData(**session_init_args)
        
        # Load conversation store
        store_time_start = time.time()
        log_structured(
            "INFO", 
            "conversation_store_loading", 
            "Loading conversation store",
            context
        )
        
        conversation_store = await ConversationStoreImpl.get_instance(config, user_id)
        
        store_time_ms = round((time.time() - store_time_start) * 1000)
        log_structured(
            "INFO", 
            "conversation_store_loaded", 
            "Conversation store loaded successfully",
            context,
            metrics={"store_load_time_ms": store_time_ms}
        )

        # Generate unique conversation ID
        id_generation_start = time.time()
        conversation_id = uuid.uuid4().hex
        collision_count = 0
        
        log_structured(
            "info", 
            "conversation_id_generated", 
            f"Generated initial conversation ID: {conversation_id}",
            context,
            additional_context={"conversation_id": conversation_id}
        )
        
        while await conversation_store.exists(conversation_id):
            collision_count += 1
            log_structured(
                "WARNING", 
                "conversation_id_collision", 
                f"Collision on conversation ID: {conversation_id}. Retrying...",
                context,
                additional_context={"conversation_id": conversation_id},
                metrics={"collision_count": collision_count}
            )
            
            # Legacy logging
            logger.warning(f'Collision on conversation ID: {conversation_id}. Retrying...')
            conversation_id = uuid.uuid4().hex
        
        id_generation_time_ms = round((time.time() - id_generation_start) * 1000)
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        
        # Add the specifically requested info log
        logger.info(
            f"CREATE | sid={conversation_id} user_id={user_id}"
        )
        
        log_structured(
            "INFO", 
            "conversation_id_finalized", 
            f"New conversation ID finalized: {conversation_id}",
            context,
            metrics={
                "id_generation_time_ms": id_generation_time_ms,
                "collision_count": collision_count
            }
        )
        
        # Legacy logging
        logger.info(
            f'New conversation ID: {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )

        # Generate conversation title
        title_start_time = time.time()
        conversation_title = get_default_conversation_title(conversation_id)
        title_time_ms = round((time.time() - title_start_time) * 1000)
        
        log_structured(
            "INFO", 
            "conversation_title_generated", 
            f"Generated default conversation title: {conversation_title}",
            context,
            metrics={"title_generation_time_ms": title_time_ms}
        )

        # Save metadata
        metadata_start_time = time.time()
        log_structured(
            "INFO", 
            "metadata_saving", 
            f"Saving metadata for conversation {conversation_id}",
            context
        )
        
        # Legacy logging
        logger.info(f'Saving metadata for conversation {conversation_id}')
        
        metadata = ConversationMetadata(
            conversation_id=conversation_id,
            user_id=user_id,            
            title=conversation_title,
            selected_repository=selected_repository,
            selected_branch=selected_branch,
        )
        
        await conversation_store.save_metadata(metadata)
        
        metadata_time_ms = round((time.time() - metadata_start_time) * 1000)
        log_structured(
            "INFO", 
            "metadata_saved", 
            f"Successfully saved metadata for conversation {conversation_id}",
            context,
            metrics={"metadata_save_time_ms": metadata_time_ms}
        )

        # Start agent loop
        agent_start_time = time.time()
        log_structured(
            "INFO", 
            "agent_loop_starting", 
            f"Starting agent loop for conversation {conversation_id}",
            context
        )
        
        # Legacy logging
        logger.info(
            f'Starting agent loop for conversation {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )
        
        # Handle initial message
        initial_message_action = None
        if initial_user_msg or image_urls:
            user_msg = (
                initial_user_msg.format(conversation_id)
                if attach_convo_id and initial_user_msg
                else initial_user_msg
            )
            initial_message_action = MessageAction(
                content=user_msg or '',
                image_urls=image_urls or [],
            )
            
            log_structured(
                "INFO", 
                "initial_message_created", 
                "Created initial message action for conversation",
                context,
                additional_context={
                    "has_text": bool(user_msg),
                    "image_count": len(image_urls or [])
                }
            )
            
        # Start agent loop with optional initial message
        await conversation_manager.maybe_start_agent_loop(
            conversation_id,
            conversation_init_data,
            user_id,
            initial_user_msg=initial_message_action,
        )
        
        agent_time_ms = round((time.time() - agent_start_time) * 1000)
        total_time_ms = round((time.time() - start_time) * 1000)
        
        log_structured(
            "INFO", 
            "conversation_created", 
            f"Successfully created and initialized conversation {conversation_id}",
            context,
            metrics={
                "agent_loop_start_time_ms": agent_time_ms,
                "total_creation_time_ms": total_time_ms
            }
        )
        
        # Legacy logging
        logger.info(f'Finished initializing conversation {conversation_id}')

        return conversation_id
        
    except (LLMAuthenticationError, MissingSettingsError) as e:
        # These errors are already logged above, just re-raise
        raise
    except Exception as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        
        log_structured(
            "ERROR", 
            "conversation_creation_failed", 
            f"Unexpected error creating conversation: {e}",
            context,
            error_info=error_details,
            metrics={"time_at_error_ms": error_time_ms}
        )
        raise


@app.post('/conversations')
async def new_conversation(request: Request, data: InitSessionRequest):
    """Initialize a new session or join an existing one.

    After successful initialization, the client should connect to the WebSocket
    using the returned conversation ID.
    """
    correlation_id = f"api_newconv_{uuid.uuid4().hex[:8]}"
    start_time = time.time()
    user_id = get_user_id(request)
    
    context = {
        "correlation_id": correlation_id,
        "user_id": user_id,
        "operation": "api_new_conversation",
        "client_ip": request.client.host if hasattr(request, 'client') else "unknown",
        "selected_repository": data.selected_repository,
        "has_initial_message": bool(data.initial_user_msg),
        "has_images": bool(data.image_urls and len(data.image_urls) > 0)
    }
    
    log_structured(
        "INFO", 
        "api_new_conversation_request", 
        "Received request to initialize new conversation",
        context
    )
    
    # Legacy logging
    logger.info('Initializing new conversation')
    
    provider_tokens = get_provider_tokens(request)
    selected_repository = data.selected_repository
    selected_branch = data.selected_branch
    initial_user_msg = data.initial_user_msg
    image_urls = data.image_urls or []

    try:
        # Create conversation with initial message
        conversation_id = await _create_new_conversation(
            user_id,
            provider_tokens,
            selected_repository,
            selected_branch,
            initial_user_msg,
            image_urls,
        )
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        total_time_ms = round((time.time() - start_time) * 1000)
        
        log_structured(
            "INFO", 
            "api_new_conversation_success", 
            f"Successfully created new conversation {conversation_id}",
            context,
            metrics={"total_api_time_ms": total_time_ms}
        )

        return JSONResponse(
            content={'status': 'ok', 'conversation_id': conversation_id}
        )
    except MissingSettingsError as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": "MissingSettingsError",
            "error_message": str(e)
        }
        
        log_structured(
            "ERROR", 
            "api_new_conversation_settings_error", 
            f"Settings error when creating conversation: {e}",
            context,
            error_info=error_details,
            metrics={"time_at_error_ms": error_time_ms}
        )
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    except LLMAuthenticationError as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": "LLMAuthenticationError",
            "error_message": str(e)
        }
        
        log_structured(
            "ERROR", 
            "api_new_conversation_llm_auth_error", 
            f"LLM authentication error when creating conversation: {e}",
            context,
            error_info=error_details,
            metrics={"time_at_error_ms": error_time_ms}
        )
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'STATUS$ERROR_LLM_AUTHENTICATION',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )
    except Exception as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        
        log_structured(
            "ERROR", 
            "api_new_conversation_unexpected_error", 
            f"Unexpected error during conversation creation: {e}",
            context,
            error_info=error_details,
            metrics={"time_at_error_ms": error_time_ms}
        )
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': 'Internal server error',
                'msg_id': 'STATUS$INTERNAL_ERROR',
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# The rest of the file continues with the existing code...
# I'm only showing the conversation creation parts that needed enhanced logging

@app.get('/conversations')
async def search_conversations(
    request: Request,
    page_id: str | None = None,
    limit: int = 20,
) -> ConversationInfoResultSet:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    conversation_metadata_result_set = await conversation_store.search(page_id, limit)

    # Filter out conversations older than max_age
    now = datetime.now(timezone.utc)
    max_age = config.conversation_max_age_seconds
    filtered_results = [
        conversation
        for conversation in conversation_metadata_result_set.results
        if hasattr(conversation, 'created_at')
        and (now - conversation.created_at.replace(tzinfo=timezone.utc)).total_seconds()
        <= max_age
    ]

    conversation_ids = set(
        conversation.conversation_id for conversation in filtered_results
    )
    running_conversations = await conversation_manager.get_running_agent_loops(
        get_user_id(request), set(conversation_ids)
    )
    result = ConversationInfoResultSet(
        results=await wait_all(
            _get_conversation_info(
                conversation=conversation,
                is_running=conversation.conversation_id in running_conversations,
            )
            for conversation in filtered_results
        ),
        next_page_id=conversation_metadata_result_set.next_page_id,
    )
    return result


@app.get('/conversations/{conversation_id}')
async def get_conversation(
    conversation_id: str, request: Request
) -> ConversationInfo | None:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    try:
        metadata = await conversation_store.get_metadata(conversation_id)
        is_running = await conversation_manager.is_agent_loop_running(get_user_id(request), conversation_id)
        conversation_info = await _get_conversation_info(metadata, is_running)
        return conversation_info
    except FileNotFoundError:
        return None


def get_default_conversation_title(conversation_id: str) -> str:
    """
    Generate a default title for a conversation based on its ID.

    Args:
        conversation_id: The ID of the conversation

    Returns:
        A default title string
    """
    return f'Conversation {conversation_id[:5]}'


async def auto_generate_title(conversation_id: str, user_id: str) -> str:
    """
    Auto-generate a title for a conversation based on the first user message.

    Args:
        conversation_id: The ID of the conversation
        user_id: The ID of the user

    Returns:
        A generated title string
    """
    logger.info(f'Auto-generating title for conversation {conversation_id}')

    try:
        # Create an event stream for the conversation
        event_stream = EventStream(conversation_id, file_store, user_id)

        # Find the first user message
        first_user_message = None
        for event in event_stream.get_events():
            if (
                event.source == EventSource.USER
                and isinstance(event, MessageAction)
                and event.content
                and event.content.strip()
            ):
                first_user_message = event.content
                break

        if first_user_message:
            first_user_message = first_user_message.strip()
            title = first_user_message[:30]
            if len(first_user_message) > 30:
                title += '...'
            logger.info(f'Generated title: {title}')
            return title
    except Exception as e:
        logger.error(f'Error generating title: {str(e)}')
    return ''


@app.patch('/conversations/{conversation_id}')
async def update_conversation(
    request: Request, conversation_id: str, title: str = Body(embed=True)
) -> bool:
    user_id = get_user_id(request)
    conversation_store = await ConversationStoreImpl.get_instance(
        config, user_id
    )
    metadata = await conversation_store.get_metadata(conversation_id)
    if not metadata:
        return False

    # If title is empty or unspecified, auto-generate it from the first user message
    if not title or title.isspace():
        title = await auto_generate_title(conversation_id, user_id)
        if not title:
            title = get_default_conversation_title(conversation_id)

    metadata.title = title
    await conversation_store.save_metadata(metadata)
    return True


@app.delete('/conversations/{conversation_id}')
async def delete_conversation(
    conversation_id: str,
    request: Request,
) -> bool:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    try:
        await conversation_store.get_metadata(conversation_id)
    except FileNotFoundError:
        return False
    user_id = get_user_id(request)
    is_running = await conversation_manager.is_agent_loop_running(user_id, conversation_id)
    if is_running:
        await conversation_manager.close_session(conversation_id)
    runtime_cls = get_runtime_cls(config.runtime)
    await runtime_cls.delete(conversation_id)
    await conversation_store.delete_metadata(conversation_id)
    return True


async def _get_conversation_info(
    conversation: ConversationMetadata,
    is_running: bool,
) -> ConversationInfo | None:
    try:
        title = conversation.title
        if not title:
            title = get_default_conversation_title(conversation.conversation_id)
        return ConversationInfo(
            conversation_id=conversation.conversation_id,
            title=title,
            last_updated_at=conversation.last_updated_at,
            created_at=conversation.created_at,
            selected_repository=conversation.selected_repository,
            status=ConversationStatus.RUNNING
            if is_running
            else ConversationStatus.STOPPED,
        )
    except Exception as e:
        logger.error(
            f'Error loading conversation {conversation.conversation_id}: {str(e)}',
            extra={'session_id': conversation.conversation_id},
        )
        return None'''

# openhands/server/routes/manage_conversations.py(Original):-
'''

'''

# openhands/server/routes/conversation.py(Adjusted):-
'''
from fastapi import APIRouter, Request, status
from fastapi.responses import JSONResponse

from openhands.core.logger import openhands_logger as logger
from openhands.runtime.base import Runtime

app = APIRouter(prefix='/api/conversations/{conversation_id}')


@app.get('/config')
async def get_remote_runtime_config(request: Request):
    """Retrieve the runtime configuration.

    Currently, this is the session ID and runtime ID (if available).
    """
    runtime = request.state.conversation.runtime
    runtime_id = runtime.runtime_id if hasattr(runtime, 'runtime_id') else None
    session_id = runtime.sid if hasattr(runtime, 'sid') else None
    return JSONResponse(
        content={
            'runtime_id': runtime_id,
            'session_id': session_id,
        }
    )


@app.get('/vscode-url')
async def get_vscode_url(request: Request):
    """Get the VSCode URL.

    This endpoint allows getting the VSCode URL.

    Args:
        request (Request): The incoming FastAPI request object.

    Returns:
        JSONResponse: A JSON response indicating the success of the operation.
    """
    try:
        runtime: Runtime = request.state.conversation.runtime
        logger.info(f'Runtime type: {type(runtime)}')
        logger.info(f'Runtime VSCode URL: {runtime.vscode_url}')
        return JSONResponse(
            status_code=status.HTTP_200_OK, content={'vscode_url': runtime.vscode_url}
        )
    except Exception as e:
        logger.error(f'Error getting VSCode URL: {e}')
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'vscode_url': None,
                'error': f'Error getting VSCode URL: {e}',
            },
        )


@app.get('/web-hosts')
async def get_hosts(request: Request):
    """Get the hosts used by the runtime.

    This endpoint allows getting the hosts used by the runtime.

    Args:
        request (Request): The incoming FastAPI request object.

    Returns:
        JSONResponse: A JSON response indicating the success of the operation.
    """
    try:
        if not hasattr(request.state, 'conversation'):
            return JSONResponse(
                status_code=500,
                content={'error': 'No conversation found in request state'},
            )

        if not hasattr(request.state.conversation, 'runtime'):
            return JSONResponse(
                status_code=500, content={'error': 'No runtime found in conversation'}
            )

        runtime: Runtime = request.state.conversation.runtime
        logger.info(f'Runtime type: {type(runtime)}')
        logger.info(f'Runtime hosts: {runtime.web_hosts}')
        return JSONResponse(status_code=200, content={'hosts': runtime.web_hosts})
    except Exception as e:
        logger.error(f'Error getting runtime hosts: {e}')
        return JSONResponse(
            status_code=500,
            content={
                'hosts': None,
                'error': f'Error getting runtime hosts: {e}',
            },
        )'''

# openhands/server/routes/conversation.py(Original):-
'''

'''

# frontend/src/hooks/mutation/use-create-conversation.ts(Adjusted):-
'''
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import posthog from "posthog-js";
import { useDispatch, useSelector } from "react-redux";
import OpenHands from "#/api/open-hands";
import { setInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";

export const useCreateConversation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  const { selectedRepository, files, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );

  return useMutation({
    mutationFn: async (variables: { q?: string }) => {
      if (
        !variables.q?.trim() &&
        !selectedRepository &&
        files.length === 0 &&
        !importedProjectZip
      ) {
        throw new Error("No query provided");
      }

      if (variables.q) dispatch(setInitialPrompt(variables.q));

      return OpenHands.createConversation(
        selectedRepository || undefined,
        variables.q,
        files,
      );
    },
    onSuccess: async ({ conversation_id: conversationId }, { q }) => {
      posthog.capture("initial_query_submitted", {
        entry_point: "task_form",
        query_character_length: q?.length,
        has_repository: !!selectedRepository,
        has_files: files.length > 0,
      });
      await queryClient.invalidateQueries({
        queryKey: ["user", "conversations"],
      });
      navigate(`/conversations/${conversationId}`);
    },
  });
};
'''

# frontend/src/hooks/mutation/use-create-conversation.ts(Original):-
'''

'''

# frontend/src/hooks/query/use-user-conversation.ts(Adjusted):-
'''
// FILE STATUS: Needs Fix
// Path: frontend/src/hooks/query/use-user-conversation.ts
// Action: UPDATE
// Changes: [Make query enabled state dependent on auth state]

import { useQuery } from "@tanstack/react-query";
import OpenHands from "#/api/open-hands";
import { useAuth } from "#/context/auth-context"; // Import useAuth

export const useUserConversation = (cid: string | null) => {
  const { session, isLoading: isAuthLoading } = useAuth(); // Get auth state

  return useQuery({
    queryKey: ["user", "conversation", cid],
    queryFn: () => OpenHands.getConversation(cid!),
    // Ensure query only runs when cid exists AND auth is ready AND session exists
    enabled: !!cid && !isAuthLoading && !!session,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
  });
}'''

# frontend/src/hooks/query/use-user-conversation.ts(Original):-
'''

'''

# frontend/src/context/ws-client-provider.tsx(Adjusted):-
'''
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable prefer-template */
/* eslint-disable object-shorthand */
/* eslint-disable consistent-return */
/* eslint-disable no-console */
// Path: frontend/src/context/ws-client-provider.tsx
import React from "react";
import { io, Socket } from "socket.io-client";
import EventLogger from "#/utils/event-logger";
import { handleAssistantMessage } from "#/services/actions";
import { showChatError } from "#/utils/error-handler";
import { useRate } from "#/hooks/use-rate";
import { OpenHandsParsedEvent } from "#/types/core";
import {
  AssistantMessageAction,
  UserMessageAction,
} from "#/types/core/actions";

// Type guards for event handling
const isOpenHandsEvent = (event: unknown): event is OpenHandsParsedEvent =>
  typeof event === "object" &&
  event !== null &&
  "id" in event &&
  "source" in event &&
  "message" in event &&
  "timestamp" in event;

const isUserMessage = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction =>
  "source" in event &&
  "type" in event &&
  event.source === "user" &&
  event.type === "message";

const isAssistantMessage = (
  event: OpenHandsParsedEvent,
): event is AssistantMessageAction =>
  "source" in event &&
  "type" in event &&
  event.source === "agent" &&
  event.type === "message";

const isMessageAction = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction | AssistantMessageAction =>
  isUserMessage(event) || isAssistantMessage(event);

export enum WsClientProviderStatus {
  CONNECTING,
  CONNECTED,
  DISCONNECTED,
}

interface UseWsClient {
  status: WsClientProviderStatus;
  isLoadingMessages: boolean;
  events: Record<string, unknown>[];
  send: (event: Record<string, unknown>) => void;
}

const WsClientContext = React.createContext<UseWsClient>({
  status: WsClientProviderStatus.DISCONNECTED,
  isLoadingMessages: true,
  events: [],
  send: () => {
    throw new Error("not connected");
  },
});

interface ErrorArg {
  message?: string;
  data?: ErrorArgData | unknown;
}

interface ErrorArgData {
  msg_id: string;
}

export function updateStatusWhenErrorMessagePresent(data: ErrorArg | unknown) {
  const isObject = (val: unknown): val is object =>
    !!val && typeof val === "object";
  const isString = (val: unknown): val is string => typeof val === "string";
  if (isObject(data) && "message" in data && isString(data.message)) {
    if (data.message === "websocket error") {
      return;
    }
    let msgId: string | undefined;
    let metadata: Record<string, unknown> = {};

    if ("data" in data && isObject(data.data)) {
      if ("msg_id" in data.data && isString(data.data.msg_id)) {
        msgId = data.data.msg_id;
      }
      metadata = data.data as Record<string, unknown>;
    }

    showChatError({
      message: data.message,
      source: "websocket",
      metadata,
      msgId,
    });
  }
}

interface WsClientProviderProps {
  conversationId: string;
  userId?: string; // Add userId prop
}

export function WsClientProvider({
  conversationId,
  userId,
  children,
}: React.PropsWithChildren<WsClientProviderProps>) {
  const sioRef = React.useRef<Socket | null>(null);
  const [status, setStatus] = React.useState(
    WsClientProviderStatus.DISCONNECTED,
  );
  const [events, setEvents] = React.useState<Record<string, unknown>[]>([]);
  const lastEventRef = React.useRef<Record<string, unknown> | null>(null);
  const messageRateHandler = useRate({ threshold: 250 });

  function send(event: Record<string, unknown>) {
    if (!sioRef.current) {
      EventLogger.error("WebSocket is not connected.");
      return;
    }
    sioRef.current.emit("oh_user_action", event);
  }

  function handleConnect() {
    console.info("WebSocket connected successfully.");
    setStatus(WsClientProviderStatus.CONNECTED);
  }

  function handleMessage(event: Record<string, unknown>) {
    if (isOpenHandsEvent(event) && isMessageAction(event)) {
      messageRateHandler.record(new Date().getTime());
    }
    setEvents((prevEvents) => [...prevEvents, event]);
    if (
      typeof event.id === "number" ||
      (typeof event.id === "string" && !Number.isNaN(parseInt(event.id, 10)))
    ) {
      lastEventRef.current = event;
    }

    handleAssistantMessage(event);
  }

  function handleDisconnect(reason: string) {
    console.warn(`WebSocket disconnected. Reason: ${reason}`);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    const sio = sioRef.current;
    if (!sio) {
      return;
    }
    if (lastEventRef.current?.id) {
      sio.io.opts.query = sio.io.opts.query || {};
      sio.io.opts.query.latest_event_id = lastEventRef.current.id;
    }
  }

  function handleError(error: unknown) {
    console.error("WebSocket connection error:", error);
    console.error(
      "WS: Connection URL:",
      window.location.protocol + "//" + window.location.host,
    );
    console.error("WS: Origin:", window.location.origin);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    updateStatusWhenErrorMessagePresent(error);
  }

  // Reset last event when conversation changes
  React.useEffect(() => {
    lastEventRef.current = null;
  }, [conversationId]);

  // WebSocket connection effect
  React.useEffect(() => {
    if (!conversationId) {
      console.warn("WS: No conversation ID provided, cannot connect.");
      return;
    }

    // Check if userId is available - if not, log a warning
    if (!userId) {
      console.warn("WS: No user ID provided, connection may fail.");
    } else {
      console.info(
        `WS: Setting up WebSocket connection for user ${userId} and conversation ${conversationId}`,
      );
    }

    setStatus(WsClientProviderStatus.CONNECTING);

    const lastEvent = lastEventRef.current;
    const query: Record<string, any> = {
      latest_event_id: lastEvent?.id ?? -1,
      conversation_id: conversationId,
    };

    // Add user_id to query parameters if available
    if (userId) {
      query.user_id = userId;
    }

    const baseUrl = window.location.protocol + "//" + window.location.host;
    console.info(`WS: Connecting to ${baseUrl} with query:`, query);

    // Disconnect previous socket if exists
    if (sioRef.current) {
      console.info("WS: Disconnecting previous socket instance.");
      sioRef.current.disconnect();
    }

    // Create new Socket.IO instance
    const newSio = io(baseUrl, {
      transports: ["websocket"],
      path: "/socket.io",
      query: query,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 20000,
    });

    // Attach event listeners
    newSio.on("connect", handleConnect);
    newSio.on("oh_event", handleMessage);
    newSio.on("connect_error", handleError);
    newSio.on("disconnect", handleDisconnect);

    sioRef.current = newSio;

    return () => {
      // Clean up on unmount or when dependencies change
      if (newSio) {
        newSio.off("connect", handleConnect);
        newSio.off("oh_event", handleMessage);
        newSio.off("connect_error", handleError);
        newSio.off("disconnect", handleDisconnect);

        newSio.disconnect();
      }
      sioRef.current = null;
    };
  }, [conversationId, userId]); // Add userId to dependency array

  const value = React.useMemo<UseWsClient>(
    () => ({
      status,
      isLoadingMessages: messageRateHandler.isUnderThreshold,
      events,
      send,
    }),
    [status, messageRateHandler.isUnderThreshold, events],
  );

  return (
    <WsClientContext.Provider value={value}>
      {children}
    </WsClientContext.Provider>
  );
}

export function useWsClient() {
  const context = React.useContext(WsClientContext);
  return context;
}
'''

# frontend/src/context/ws-client-provider.tsx(Original):-
'''

'''

# frontend/src/routes/_oh.app/route.tsx(Adjusted):-
'''
// Path: frontend/src/routes/_oh.app/route.tsx
import { useDisclosure } from "@heroui/react";
import React from "react";
import { Outlet, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { FaServer } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import {
  ConversationProvider,
  useConversation,
} from "#/context/conversation-context";
import { Controls } from "#/components/features/controls/controls";
import { clearMessages, addUserMessage } from "#/state/chat-slice";
import { clearTerminal } from "#/state/command-slice";
import { useEffectOnce } from "#/hooks/use-effect-once";
import CodeIcon from "#/icons/code.svg?react";
import GlobeIcon from "#/icons/globe.svg?react";
import ListIcon from "#/icons/list-type-number.svg?react";
import { clearJupyter } from "#/state/jupyter-slice";
import { FilesProvider } from "#/context/files";
import { ChatInterface } from "../../components/features/chat/chat-interface";
import { WsClientProvider } from "#/context/ws-client-provider";
import { EventHandler } from "./event-handler";
import { useConversationConfig } from "#/hooks/query/use-conversation-config";
import { Container } from "#/components/layout/container";
import {
  Orientation,
  ResizablePanel,
} from "#/components/layout/resizable-panel";
import Security from "#/components/shared/modals/security/security";
import { useEndSession } from "#/hooks/use-end-session";
import { useUserConversation } from "#/hooks/query/use-user-conversation";
import { ServedAppLabel } from "#/components/layout/served-app-label";
import { TerminalStatusLabel } from "#/components/features/terminal/terminal-status-label";
import { useSettings } from "#/hooks/query/use-settings";
import { clearFiles, clearInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { useAuth } from "#/context/auth-context"; // Import the auth context

function AppContent() {
  useConversationConfig();
  const { t } = useTranslation();
  const { data: settings } = useSettings();
  const { conversationId } = useConversation();
  const { data: conversation, isFetched } = useUserConversation(
    conversationId || null,
  );
  const { initialPrompt, files } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const dispatch = useDispatch();
  const endSession = useEndSession();
  const navigate = useNavigate();

  // Get authentication state and user information
  const { user, isLoading: isAuthLoading } = useAuth();

  const [width, setWidth] = React.useState(window.innerWidth);

  const secrets = React.useMemo(
    // secrets to filter go here
    () => [].filter((secret) => secret !== null),
    [],
  );

  const Terminal = React.useMemo(
    () => React.lazy(() => import("#/components/features/terminal/terminal")),
    [],
  );

  // Check authentication and redirect if needed
  React.useEffect(() => {
    if (!isAuthLoading && !user) {
      console.info("User not authenticated, redirecting to home page");
      displayErrorToast("Please sign in to access this page");
      navigate("/");
    }
  }, [user, isAuthLoading, navigate]);

  React.useEffect(() => {
    if (isFetched && !conversation) {
      displayErrorToast(
        "This conversation does not exist, or you do not have permission to access it.",
      );
      endSession();
    }
  }, [conversation, isFetched]);

  React.useEffect(() => {
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
    if (conversationId && (initialPrompt || files.length > 0)) {
      dispatch(
        addUserMessage({
          content: initialPrompt || "",
          imageUrls: files || [],
          timestamp: new Date().toISOString(),
          pending: true,
        }),
      );
      dispatch(clearInitialPrompt());
      dispatch(clearFiles());
    }
  }, [conversationId]);

  useEffectOnce(() => {
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
  });

  function handleResize() {
    setWidth(window.innerWidth);
  }

  React.useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const {
    isOpen: securityModalIsOpen,
    onOpen: onSecurityModalOpen,
    onOpenChange: onSecurityModalOpenChange,
  } = useDisclosure();

  function renderMain() {
    if (width <= 640) {
      return (
        <div className="rounded-xl overflow-hidden border border-neutral-600 w-full">
          <ChatInterface />
        </div>
      );
    }
    return (
      <ResizablePanel
        orientation={Orientation.HORIZONTAL}
        className="grow h-full min-h-0 min-w-0"
        initialSize={500}
        firstClassName="rounded-xl overflow-hidden border border-neutral-600 bg-base-secondary"
        secondClassName="flex flex-col overflow-hidden"
        firstChild={<ChatInterface />}
        secondChild={
          <ResizablePanel
            orientation={Orientation.VERTICAL}
            className="grow h-full min-h-0 min-w-0"
            initialSize={500}
            firstClassName="rounded-xl overflow-hidden border border-neutral-600"
            secondClassName="flex flex-col overflow-hidden"
            firstChild={
              <Container
                className="h-full"
                labels={[
                  {
                    label: t(I18nKey.WORKSPACE$TITLE),
                    to: "",
                    icon: <CodeIcon />,
                  },
                  { label: "Jupyter", to: "jupyter", icon: <ListIcon /> },
                  {
                    label: <ServedAppLabel />,
                    to: "served",
                    icon: <FaServer />,
                  },
                  {
                    label: (
                      <div className="flex items-center gap-1">
                        {t(I18nKey.BROWSER$TITLE)}
                      </div>
                    ),
                    to: "browser",
                    icon: <GlobeIcon />,
                  },
                ]}
              >
                <FilesProvider>
                  <Outlet />
                </FilesProvider>
              </Container>
            }
            secondChild={
              <Container
                className="h-full overflow-scroll"
                label={<TerminalStatusLabel />}
              >
                {/* Terminal uses some API that is not compatible in a server-environment. For this reason, we lazy load it to ensure
                 * that it loads only in the client-side. */}
                <React.Suspense fallback={<div className="h-full" />}>
                  <Terminal secrets={secrets} />
                </React.Suspense>
              </Container>
            }
          />
        }
      />
    );
  }

  // If authentication is loading, show a loading state
  if (isAuthLoading) {
    return <div>Loading...</div>;
  }

  // If user is not authenticated, don't render the app content
  // (the redirect will happen from the useEffect)
  if (!user) {
    return null;
  }

  // Pass the user ID to the WebSocket provider
  return (
    <WsClientProvider conversationId={conversationId} userId={user.id}>
      <EventHandler>
        <div data-testid="app-route" className="flex flex-col h-full gap-3">
          <div className="flex h-full overflow-auto">{renderMain()}</div>

          <Controls
            setSecurityOpen={onSecurityModalOpen}
            showSecurityLock={!!settings?.SECURITY_ANALYZER}
          />
          {settings && (
            <Security
              isOpen={securityModalIsOpen}
              onOpenChange={onSecurityModalOpenChange}
              securityAnalyzer={settings.SECURITY_ANALYZER}
            />
          )}
        </div>
      </EventHandler>
    </WsClientProvider>
  );
}

function App() {
  return (
    <ConversationProvider>
      <AppContent />
    </ConversationProvider>
  );
}

export default App;
'''

# frontend/src/routes/_oh.app/route.tsx(Original):-
'''

'''

# frontend/src/api/open-hands-axios.ts(Adjusted):-
'''
/* eslint-disable no-console */
/* eslint-disable no-param-reassign */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/api/open-hands-axios.ts
 * Action: REPLACE
 * Changes: [Added interceptor to inject X-GitHub-Token from localStorage]
 */
import axios from 'axios';
import { supabase } from '#/lib/supabaseClient'; // Import supabase client

const GITHUB_TOKEN_STORAGE_KEY = 'github_provider_token_test';

export const openHands = axios.create({
  baseURL: `${window.location.protocol}//${import.meta.env.VITE_BACKEND_BASE_URL || window?.location.host}`,
});
// Function to set Supabase JWT (used by AuthProvider)
export const setAuthTokenHeader = (token: string | null) => {
  if (token) {
    console.log("[Axios] Setting Authorization header.");
    openHands.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    console.log("[Axios] Removing Authorization header.");
    delete openHands.defaults.headers.common.Authorization;
  }
};

// Function to remove Supabase JWT (used by AuthProvider)
export const removeAuthTokenHeader = () => {
  console.log("[Axios] Removing Authorization header (explicit call).");
  delete openHands.defaults.headers.common.Authorization;
};

// --- Axios Request Interceptor ---
openHands.interceptors.request.use(
  async (config) => {
    // 1. Ensure Supabase JWT is attached (if available)
    // This part is usually handled by the AuthProvider calling setAuthTokenHeader,
    // but we can add a check here as a fallback or for robustness.
    if (!config.headers.Authorization) {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (token) {
            console.log("[Axios Interceptor] Attaching Supabase JWT.");
            config.headers.Authorization = `Bearer ${token}`;
        }
    }

    // 2. Attach GitHub Provider Token from localStorage (FOR TEST)
    try {
      const githubToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
      if (githubToken) {
        console.log("[Axios Interceptor] Attaching X-GitHub-Token header.");
        // Ensure you are not overwriting existing headers unintentionally
        config.headers['X-GitHub-Token'] = githubToken;
      } else {
          // Optionally remove the header if token doesn't exist to prevent sending old ones
          delete config.headers['X-GitHub-Token'];
      }
    } catch (e) {
      console.warn("[Axios Interceptor] Failed to read GitHub token from localStorage:", e);
    }

    // Log headers before sending (optional, for debugging)
    // console.log('[Axios Request Headers]', config.headers);

    return config;
  },
  (error) => {
    console.error("[Axios Request Interceptor Error]", error);
    return Promise.reject(error);
  }
);

// --- Axios Response Interceptor (Optional: For handling 401s etc.) ---
openHands.interceptors.response.use(
  (response) => response, // Pass through successful responses
  async (error) => {
    console.error("[Axios Response Interceptor Error]", error.response?.status, error.config?.url);
    if (error.response?.status === 401) {
      console.warn("[Axios] Received 401 Unauthorized. Potential session expiry.");
      // Attempt to refresh token? Supabase client might handle this automatically.
      // Or trigger logout?
      // Example: await supabase.auth.signOut(); window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);'''

# frontend/src/api/open-hands-axios.ts(Original):-
'''

'''

# frontend/src/context/auth-context.tsx(Adjusted):-
'''
/* eslint-disable no-useless-catch */
/* eslint-disable no-lonely-if */
/* eslint-disable no-empty */
/* eslint-disable object-shorthand */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/function-component-definition */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/context/auth-context.tsx
 * Action: REPLACE
 * Changes: [Implement client-side signIn, add githubProviderToken state, load/clear from localStorage]
 */
import React, { createContext, useContext, useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Session, User, Provider } from '@supabase/supabase-js';
import { supabase } from '#/lib/supabaseClient'; // Ensure this path is correct
import { setAuthTokenHeader, removeAuthTokenHeader } from '#/api/open-hands-axios'; // Ensure this path is correct

const GITHUB_TOKEN_STORAGE_KEY = 'github_provider_token_test'; // localStorage key

interface AuthContextType {
  user: User | null;
  session: Session | null;
  githubProviderToken: string | null; // Add state for the provider token
  isLoading: boolean;
  // Use supabase-js signInWithOAuth directly
  signIn: (provider: Provider, options?: { redirectTo?: string; scopes?: string }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [githubProviderToken, setGithubProviderToken] = useState<string | null>(null); // State for token
  const [isLoading, setIsLoading] = useState(true);
  const isMounted = useRef(true);

  // --- Load GitHub token from localStorage on initial mount ---
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
      if (storedToken) {
        // console.log("[AuthProvider] Loaded GitHub provider token from localStorage.");
        setGithubProviderToken(storedToken);
      } else {
        // console.log("[AuthProvider] No GitHub provider token found in localStorage.");
      }
    } catch (e) {
      // console.warn("[AuthProvider] Failed to access localStorage for GitHub token:", e);
    }
  }, []); // Run only once on mount

  useEffect(() => {
    isMounted.current = true;
    // console.log("[AuthProvider] Mounting & Initializing session check.");
    setIsLoading(true); // Ensure loading is true at start of effect

    // Check session first
    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!isMounted.current) return;
        if (error) // console.error("[AuthProvider] Initial getSession Error:", error.message);

        // console.log("[AuthProvider] Initial getSession:", data.session ? "Session found." : "No session.");
        setSession(data.session);
        setUser(data.session?.user ?? null);
        if (data.session?.access_token) {
          setAuthTokenHeader(data.session.access_token);
        } else {
          removeAuthTokenHeader();
        }
      })
      .finally(() => {
         // Set loading false after getSession completes, before listener runs
         if (isMounted.current) {
             // console.log("[AuthProvider] Initial getSession finished. Setting loading false.");
             setIsLoading(false);
         }
      });

    // Listener handles subsequent changes AND initial session from hash redirect
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted.current) return;
      // console.log("[AuthProvider] onAuthStateChange Event:", event);

      // Update session and user state
      setSession(session);
      setUser(session?.user ?? null);

      // Update Axios header
      if (session?.access_token) {
        setAuthTokenHeader(session.access_token);
        // console.log("[AuthProvider] Axios token header SET from onAuthStateChange.");
         // *** Check for provider token ONLY on SIGNED_IN ***
         // This assumes the callback component has ALREADY stored it
         if (event === 'SIGNED_IN') {
             // console.log("[AuthProvider] SIGNED_IN event: Checking localStorage for provider token.");
             try {
                 const storedToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
                 if (storedToken) {
                     // console.log("[AuthProvider] Found provider token in localStorage after SIGNED_IN.");
                     setGithubProviderToken(storedToken);
                 } else {
                      // This might happen if the callback failed or user logs in via email etc.
                      // console.warn("[AuthProvider] SIGNED_IN but no provider token found in localStorage. Clearing state.");
                      // Ensure token state is cleared if user signs in via non-OAuth method
                      if(githubProviderToken) setGithubProviderToken(null);
                 }
             } catch (e) {
                 // console.warn("[AuthProvider] Failed to access localStorage post-SIGNED_IN:", e);
             }
         }
      } else {
        removeAuthTokenHeader();
        // console.log("[AuthProvider] Axios token header REMOVED from onAuthStateChange.");
        // Clear provider token state if session disappears
        if (githubProviderToken) {
            // console.log("[AuthProvider] Session lost, clearing provider token state.");
            setGithubProviderToken(null);
             try { // Also clear from storage on session loss
                  localStorage.removeItem(GITHUB_TOKEN_STORAGE_KEY);
                  // console.log("[AuthProvider] Cleared provider token from localStorage.");
             } catch(e) { 
              // console.warn("Failed to clear token from storage", e); 
              }
        }
      }

      // If initial loading was ongoing, listener marks it complete
      if (isLoading) {
           // console.log("[AuthProvider] First onAuthStateChange event received. Setting loading false.");
           setIsLoading(false);
      }
    });

    return () => {
      isMounted.current = false;
      // console.log("[AuthProvider] Cleanup: Unsubscribing listener.");
      authListener.subscription.unsubscribe();
    };
  }, []); // Remove isLoading dependency

  // --- Client-Side signIn ---
  const signIn = useCallback(async (provider: Provider, options?: { redirectTo?: string; scopes?: string }): Promise<void> => {
    // console.log(`[AuthProvider] signIn called for provider: ${provider}`);
    setIsLoading(true); // Indicate loading during redirect phase

    // Define default scopes
    const defaultScopes: Record<string, string> = {
        github: 'repo admin:repo_hook workflow read:user user:email',
        gitlab: 'api read_user read_api read_repository write_repository'
    };

    // Determine the redirect URL (must match Supabase dashboard settings)
    const redirectUrl = options?.redirectTo || `${window.location.origin}/auth/callback`; // Default callback path
    // console.log(`[AuthProvider] Using redirect URL: ${redirectUrl}`);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
          scopes: options?.scopes || defaultScopes[provider as keyof typeof defaultScopes] || '',
        },
      });
      if (error) {
        // console.error(`[AuthProvider] Supabase signInWithOAuth error for ${provider}:`, error);
        setIsLoading(false); // Stop loading on immediate error
        throw error;
      }
      // Redirect is handled by Supabase/browser, loading state will resolve via listener
      // console.log(`[AuthProvider] signInWithOAuth initiated for ${provider}. Waiting for redirect...`);
      // No explicit return needed for Promise<void>
    } catch(err) {
        setIsLoading(false); // Ensure loading stops on unexpected error
        // console.error("[AuthProvider] Unexpected error during signIn initiation:", err);
        throw err; // Re-throw
    }
  }, []); // No dependencies needed if using window.location.origin

  // --- signOut ---
  const signOut = useCallback(async (): Promise<void> => {
    // console.log("[AuthProvider] signOut called.");
    setIsLoading(true);
    removeAuthTokenHeader();
    // Clear stored provider token immediately on sign out attempt
    setGithubProviderToken(null);
    try {
      localStorage.removeItem(GITHUB_TOKEN_STORAGE_KEY);
      // console.log("[AuthProvider] Cleared GitHub provider token from localStorage.");
    } catch (e) {
      // console.warn("[AuthProvider] Failed to clear GitHub token from localStorage on signout:", e);
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      // console.log("[AuthProvider] signOut successful via Supabase.");
      // State (user, session) cleared by listener
    } catch (error) {
      // console.error("[AuthProvider] Sign-out Error:", error);
      // Don't reset loading here, listener will handle state change
      throw error; // Re-throw error
    } finally {
        // Although listener handles state, ensure loading becomes false if listener doesn't fire
        // Use a small delay to allow listener precedence
        setTimeout(() => {
            if (isMounted.current && isLoading) {
                // console.log("[AuthProvider] Forcing loading=false after signOut timeout.");
                setIsLoading(false);
            }
        }, 500);
    }
  }, [isLoading, githubProviderToken]); // Include isLoading and githubProviderToken

  const value = useMemo<AuthContextType>(() => ({
    user,
    session,
    githubProviderToken, // Expose the token
    isLoading,
    signIn,
    signOut
  }), [user, session, githubProviderToken, isLoading, signIn, signOut]); // Add token to dependencies

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};'''

# frontend/src/context/auth-context.tsx(Original):-
'''

'''

</required_files>
