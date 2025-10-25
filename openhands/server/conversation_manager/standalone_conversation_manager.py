# FILE STATUS: COMPLETE
# Path: openhands/server/conversation_manager/standalone_conversation_manager.py
# Action: UPDATE
# Changes: [Verify user_id handling originates correctly from WS connect, Added conversation creation in attach_to_conversation, Fixed join_conversation method signature and enter_room handling, Updated _cleanup_stale to immediately disconnect detached conversations]

import asyncio
import threading
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
import traceback
import uuid
from typing import Callable, Iterable, Type

import socketio

from openhands.core.config.app_config import AppConfig
from openhands.core.config.llm_config import LLMConfig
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
from openhands.utils.conversation_summary import get_default_conversation_title, auto_generate_title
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
    _active_requests: dict[str, float] = field(default_factory=dict)

    async def __aenter__(self):
        logger.debug("StandaloneConversationManager: Entering context, starting cleanup task.")
        
        # Store the main event loop
        self._main_loop = asyncio.get_running_loop()
        logger.debug(
            f"🔍 SOLUTION_VERIFY: Stored main event loop. "
            f"Loop ID: {id(self._main_loop)}, "
            f"Is running: {self._main_loop.is_running()}, "
            f"Thread: {threading.current_thread().name}"
        )
        
        self._cleanup_task = asyncio.create_task(self._cleanup_stale())
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        logger.debug("🔍 SOLUTION_VERIFY: Cleaning up StandaloneConversationManager")
        
        # Clear the loop reference on exit
        if hasattr(self, '_main_loop'):
            logger.debug(f"🔍 SOLUTION_VERIFY: Clearing main loop reference (was ID: {id(self._main_loop)})")
            self._main_loop = None
        
        if self._cleanup_task:
            self._cleanup_task.cancel()
            try:
                await self._cleanup_task
            except asyncio.CancelledError:
                logger.debug("🔍 SOLUTION_VERIFY: Cleanup task cancelled successfully")
            self._cleanup_task = None
        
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
            f"🔍plan_debugging: join_conversation called. "
            f"SID: {sid}, Connection ID: {connection_id}, "
            f"User ID: {user_id}"
        )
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
        logger.debug(
            f"🔍plan_debugging: About to call maybe_start_agent_loop. "
            f"SID: {sid}, Existing session: {sid in self._local_agent_loops_by_sid}"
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
                # if sid in self._detached_conversations:
                logger.debug(
                    f"detach_from_conversation: SID={sid} was already in the detached pool.",
                    extra={'session_id': sid}
                )

    async def _cleanup_stale(self):
        """Clean up stale sessions and immediately disconnect detached conversations."""
        logger.debug("🐬verify_fixes: Cleanup task started - will disconnect detached conversations IMMEDIATELY")
        while should_continue():
            try:
                logger.debug("_cleanup_stale: Starting cleanup cycle.")
                
                # Count detached conversations
                detached_count = len(self._detached_conversations)
                if detached_count > 0:
                    logger.debug(f"🐬verify_fixes: Found {detached_count} detached conversations - disconnecting immediately (no 60s timeout)")
                
                # CRITICAL FIX: Disconnect detached conversations IMMEDIATELY
                # No 60-second timeout - detached means no active connections
                detached_sids_to_disconnect = []
                
                async with self._conversations_lock:
                    # Get all detached conversations
                    items = list(self._detached_conversations.items())
                    for sid, (conversation, detach_time) in items:
                        # Log how long it's been detached
                        time_detached = time.time() - detach_time
                        logger.debug(f"🐬verify_fixes: Conversation {sid} has been detached for {time_detached:.2f}s - disconnecting now")
                        detached_sids_to_disconnect.append(sid)

                    # Remove from detached pool and prepare for disconnection
                    conversations_to_disconnect = []
                    for sid in detached_sids_to_disconnect:
                        conversation_tuple = self._detached_conversations.pop(sid, None)
                        if conversation_tuple:
                            conversations_to_disconnect.append(conversation_tuple[0])
                            logger.debug(
                                f"_cleanup_stale: Marked detached conversation SID={sid} for immediate disconnection.",
                                extra={'session_id': sid}
                            )

                # Disconnect detached conversations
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

                # Cleanup idle agent loops / sessions (unchanged)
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
                    can_close = state not in [AgentState.RUNNING, None]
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
                    connections = await self.get_connections(None, filter_to_sids=set(sid_to_potentially_close))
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

    async def is_agent_loop_running(self, user_id: str, sid: str) -> bool:
        result = sid in self._local_agent_loops_by_sid
        logger.debug(
            f"🔍plan_debugging: is_agent_loop_running check. "
            f"SID: {sid}, User ID: {user_id}, Result: {result}"
        )
        return result

    async def maybe_start_agent_loop(
        self,
        sid: str,
        settings: Settings,  # Updated Settings model
        user_id: str,  # Verified Supabase user ID
        initial_user_msg: MessageAction | None = None,
    ) -> EventStream:
        request_id = str(uuid.uuid4())[:8]
        current_time = time.time()

        # Check for concurrent requests
        if sid in self._active_requests:
            time_since_last = current_time - self._active_requests[sid]
            logger.warning(
                f"🔍plan_debugging: CONCURRENT REQUEST DETECTED! "
                f"SID: {sid}, Request ID: {request_id}, "
                f"Time since last request: {time_since_last:.3f}s"
            )

        self._active_requests[sid] = current_time
        try:
            logger.debug(
                f"🔍plan_debugging: maybe_start_agent_loop called. "
                f"SID: {sid}, User ID: {user_id}, "
                f"Agent loop running: {await self.is_agent_loop_running(user_id, sid)}, "
                f"Has initial message: {initial_user_msg is not None}"
            )
            logger.debug(
                f'maybe_start_agent_loop: Checking agent loop for SID={sid}, UserID={user_id}',
                extra={'session_id': sid, 'user_id': user_id,}
            )
            session: Session | None = None
            if not await self.is_agent_loop_running(user_id, sid):
                logger.debug(
                    f"🔍plan_debugging: Agent loop NOT running for SID {sid}. Creating new session."
                )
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
                
                # NEW: Pass settings and settings_store for OAuth token refresh
                logger.debug(
                    f"🔍token_refresh: Checking if we can pass settings. "
                    f"settings exists: {settings is not None}, "
                    f"has agent_session: {hasattr(session, 'agent_session')}"
                )
                if settings and hasattr(session, 'agent_session'):
                    from openhands.server.shared import SettingsStoreImpl
                    logger.debug(f"🔍token_refresh: Getting SettingsStoreImpl for user {user_id}")
                    settings_store = await SettingsStoreImpl.get_instance(self.config, user_id)
                    session.agent_session.settings = settings
                    session.agent_session.settings_store = settings_store
                    logger.info(
                        f"✅ token_refresh: Passed settings and settings_store to agent_session. "
                        f"Deployment tokens: {list(settings.deployment_tokens.keys()) if settings.deployment_tokens else []}"
                    )
                
                self._local_agent_loops_by_sid[sid] = session
                logger.debug(
                    f"🔍plan_debugging: Created new Session and stored in _local_agent_loops_by_sid. "
                    f"SID: {sid}, Total sessions: {len(self._local_agent_loops_by_sid)}"
                )
                logger.debug(
                    f"maybe_start_agent_loop: Initializing agent asynchronously for SID={sid}. InitialMsg provided: {initial_user_msg is not None}",
                    extra={'session_id': sid}
                )
                logger.debug(
                    f"🔍plan_debugging: About to call session.initialize_agent. "
                    f"SID: {sid}, Session object ID: {id(session)}"
                )
                asyncio.create_task(session.initialize_agent(settings, initial_user_msg))
                try:
                    logger.debug(
                        f"maybe_start_agent_loop: Subscribing server to event stream for timestamp updates (CallbackID: {UPDATED_AT_CALLBACK_ID}) for SID={sid}",
                        extra={'session_id': sid}
                    )
                    callback = self._create_conversation_update_callback(user_id, sid, settings)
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
                    f"🔍plan_debugging: Agent loop ALREADY running for SID {sid}. Reusing existing session."
                )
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
        finally:
            self._active_requests.pop(sid, None)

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
        """Handle WebSocket disconnection - this is the ONLY place conversations should be detached."""
        sid = self._local_connection_id_to_session_id.pop(connection_id, None)
        if not sid:
            logger.warning(
                f"disconnect_from_session: No session mapping found for connection {connection_id}",
                extra={'connection_id': connection_id}
            )
            return
        logger.debug(
            f"disconnect_from_session: Processing disconnect for connection {connection_id}, session {sid}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        # Detach the conversation for this connection
        async with self._conversations_lock:
            if sid in self._active_conversations:
                conversation, count = self._active_conversations[sid]
                if count > 1:
                    # Other connections still active
                    self._active_conversations[sid] = (conversation, count - 1)
                    logger.debug(
                        f"disconnect_from_session: Decremented active count for SID={sid} to {count - 1}. Still active.",
                        extra={'session_id': sid}
                    )
                else:
                    # Last connection disconnected - move to detached pool
                    self._active_conversations.pop(sid)
                    self._detached_conversations[sid] = (conversation, time.time())
                    logger.debug(
                        f"disconnect_from_session: Last connection disconnected for SID={sid}. Moved to detached pool for immediate cleanup.",
                        extra={'session_id': sid}
                    )
            else:
                logger.warning(
                    f"disconnect_from_session: Session {sid} not found in active conversations",
                    extra={'session_id': sid}
                )


    async def close_session(self, sid: str):
        logger.debug(
            f"🔍plan_debugging: close_session called for SID {sid}"
        )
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
            f"🔍plan_debugging: _close_session called. "
            f"SID: {sid}, Session exists: {sid in self._local_agent_loops_by_sid}"
        )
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

    def _verify_session_tracking(self, context: str):
        """Debug method to verify session tracking state"""
        logger.debug(
            f"🔍plan_debugging: VERIFY SESSION TRACKING at {context} - "
            f"Total agent loops: {len(self._local_agent_loops_by_sid)}, "
            f"Total connections: {len(self._local_connection_id_to_session_id)}, "
            f"Active conversations: {len(self._active_conversations)}, "
            f"Detached conversations: {len(self._detached_conversations)}"
        )
    
        # Log all active sessions
        for sid in self._local_agent_loops_by_sid:
            logger.debug(
                f"🔍plan_debugging: Active session: {sid}"
            )

    def log_timing_analysis(self):
        """Call this to analyze timing patterns"""
        logger.debug(
            f"🔍plan_debugging: TIMING ANALYSIS - "
            # f"Active API requests: {len(_active_api_requests)}, "
            # f"Active WS connections: {len(_ws_connection_times)}, "
            f"Active manager requests: {len(self._active_requests)}"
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
        self, user_id: str, conversation_id: str, settings: Settings
    ) -> Callable:
        import threading
        
        def callback(event, *args, **kwargs):
            logger.debug(
                f"🔍 SOLUTION_VERIFY: Callback triggered. "
                f"Conversation: {conversation_id}, "
                f"Thread: {threading.current_thread().name}, "
                f"Event type: {type(event).__name__}"
            )
            
            # Check if we're in a thread with an event loop
            try:
                current_loop = asyncio.get_running_loop()
                logger.warning(
                    f"🔍 SOLUTION_VERIFY: Unexpected - found running loop in callback thread! "
                    f"Loop ID: {id(current_loop)}"
                )
            except RuntimeError:
                logger.debug("🔍 SOLUTION_VERIFY: No event loop in callback thread (expected)")
            
            try:
                # Check if main loop is available
                if not hasattr(self, '_main_loop'):
                    logger.error(
                        f"🔍 SOLUTION_VERIFY: FAILED - No _main_loop attribute! "
                        f"Cannot update conversation {conversation_id}"
                    )
                    return
                
                if self._main_loop is None:
                    logger.error(
                        f"🔍 SOLUTION_VERIFY: FAILED - _main_loop is None! "
                        f"Cannot update conversation {conversation_id}"
                    )
                    return
                
                if self._main_loop.is_closed():
                    logger.error(
                        f"🔍 SOLUTION_VERIFY: FAILED - Main loop is closed! "
                        f"Cannot update conversation {conversation_id}"
                    )
                    return
                
                logger.debug(
                    f"🔍 SOLUTION_VERIFY: Main loop available and valid. "
                    f"Loop ID: {id(self._main_loop)}, "
                    f"Is running: {self._main_loop.is_running()}, "
                    f"Is closed: {self._main_loop.is_closed()}"
                )
                
                # Schedule the coroutine on the main loop
                logger.debug(
                    f"🔍 SOLUTION_VERIFY: Scheduling coroutine with run_coroutine_threadsafe..."
                )
                
                future = asyncio.run_coroutine_threadsafe(
                    self._update_conversation_for_event(
                        user_id,
                        conversation_id,
                        settings,
                        event,
                    ),
                    self._main_loop
                )
                
                logger.debug(
                    f"🔍 SOLUTION_VERIFY: ✅ Successfully scheduled! "
                    f"Future: {future}, "
                    f"Done: {future.done()}"
                )
                
                # Optional: Check if the future completes (non-blocking check)
                # This adds a callback to log when the coroutine finishes
                def log_completion(fut):
                    try:
                        fut.result()
                        logger.debug(
                            f"🔍 SOLUTION_VERIFY: ✅ Coroutine completed successfully for {conversation_id}"
                        )
                    except Exception as e:
                        logger.error(
                            f"🔍 SOLUTION_VERIFY: ❌ Coroutine failed for {conversation_id}: {e}"
                        )
                
                future.add_done_callback(log_completion)
                
            except Exception as e:
                logger.error(
                    f"🔍 SOLUTION_VERIFY: ❌ EXCEPTION in callback for {conversation_id}: {e}",
                    exc_info=True
                )
        
        return callback

    async def _update_conversation_for_event(
        self, user_id: str, conversation_id: str, settings: Settings, event=None
    ):
        import threading
        
        logger.debug(
            f"🔍 SOLUTION_VERIFY: _update_conversation_for_event started. "
            f"Thread: {threading.current_thread().name}, "
            f"Conversation: {conversation_id}"
        )
        
        # Verify we're in the main loop
        try:
            current_loop = asyncio.get_running_loop()
            logger.debug(
                f"🔍 SOLUTION_VERIFY: Running in event loop ID: {id(current_loop)}"
            )
        except RuntimeError:
            logger.error("🔍 SOLUTION_VERIFY: ERROR - No running loop in _update_conversation_for_event!")
        
        conversation_store = await self._get_conversation_store(user_id)
        conversation = await conversation_store.get_metadata(conversation_id)
        conversation.last_updated_at = datetime.now(timezone.utc)
        
        # Update cost/token metrics if event has llm_metrics
        if event and hasattr(event, 'llm_metrics') and event.llm_metrics:
            metrics = event.llm_metrics
            
            # Update accumulated cost
            if hasattr(metrics, 'accumulated_cost'):
                conversation.accumulated_cost = metrics.accumulated_cost
            
            # Update token usage
            if hasattr(metrics, 'accumulated_token_usage'):
                token_usage = metrics.accumulated_token_usage
                conversation.prompt_tokens = token_usage.prompt_tokens
                conversation.completion_tokens = token_usage.completion_tokens
                conversation.total_tokens = (
                    token_usage.prompt_tokens + token_usage.completion_tokens
                )
        
        default_title = get_default_conversation_title(conversation_id)
        if conversation.title == default_title:  # attempt to autogenerate if default title is in use
            title = await auto_generate_title(conversation_id, user_id, self.file_store, settings)
            if title and not title.isspace():
                conversation.title = title
                
                logger.debug(
                    f"🔍 SOLUTION_VERIFY: About to emit Socket.IO event for title update. "
                    f"Conversation: {conversation_id}, New title: {title}"
                )
                
                try:
                    # Emit a status update to the client with the new title
                    status_update_dict = {
                        'status_update': True,
                        'type': 'info',
                        'message': conversation_id,
                        'conversation_title': conversation.title,
                    }
                    
                    await self.sio.emit(
                        'oh_event',
                        status_update_dict,
                        to=ROOM_KEY.format(sid=conversation_id),
                    )
                    
                    logger.debug(
                        f"🔍 SOLUTION_VERIFY: ✅ Socket.IO emit successful for {conversation_id}"
                    )
                except Exception as e:
                    logger.error(
                        f"🔍 SOLUTION_VERIFY: ❌ Socket.IO emit failed: {e}",
                        exc_info=True
                    )
                    logger.error(f'Error emitting title update event: {e}')
            else:
                conversation.title = default_title
        
        await conversation_store.save_metadata(conversation)
        
        logger.debug(
            f"🔍 SOLUTION_VERIFY: _update_conversation_for_event completed successfully. "
            f"Conversation: {conversation_id}"
        )


def _last_updated_at_key(conversation: ConversationMetadata) -> float:
    last_updated_at = conversation.last_updated_at
    if last_updated_at is None:
        logger.debug(
            f"_last_updated_at_key: Conversation SID={conversation.conversation_id} has None last_updated_at. Using 0.0 for sorting."
        )
        return 0.0
    return last_updated_at.timestamp()