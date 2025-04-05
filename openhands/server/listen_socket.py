# FILE STATUS: PARTIAL
# Path: openhands/server/listen_socket.py
# Action: UPDATE
# Lines: Updated connect handler for Supabase JWT validation
# Changes: [Replace ConversationValidatorImpl auth with Supabase JWT validation][Pass user_id to join_conversation]

# diff --git a/openhands/server/listen_socket.py b/openhands/server/listen_socket.py
# --- a/openhands/server/listen_socket.py
# +++ b/openhands/server/listen_socket.py
from urllib.parse import parse_qs
import asyncio # Added import

from socketio.exceptions import ConnectionRefusedError
from supabase import Client as SupabaseClient # Added import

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
)
# Removed: from openhands.storage.conversation.conversation_validator import ConversationValidatorImpl
from openhands.server.middleware import supabase_client # Import the initialized client

# Helper function to get Supabase client securely
def _get_supabase_client() -> SupabaseClient | None:
    # This ensures we don't try to use an uninitialized client
    if supabase_client is None:
         logger.error("WebSocket Auth: Supabase client not available.")
    return supabase_client


async def authenticate_socket_connection(connection_id: str, environ: dict) -> tuple[str | None, str | None]:
    """Authenticates WebSocket connection using Supabase JWT."""
    logger.info(f"Authenticating socket connection: {connection_id}")
    query_params = parse_qs(environ.get('QUERY_STRING', ''))
    token = query_params.get('token', [None])[0]

    if not token:
        logger.warning(f"sio:connect:{connection_id}: No token provided in query parameters.")
        raise ConnectionRefusedError("Authentication token required")

    supa_client = _get_supabase_client()
    if not supa_client:
        raise ConnectionRefusedError("Authentication service unavailable")

    try:
        # Verify the token using Supabase client
        # Run sync Supabase call in thread
        user_response = await asyncio.to_thread(supa_client.auth.get_user, token)

        if user_response.user:
            user_id = str(user_response.user.id) # Ensure user_id is a string
            # Extract github_user_id if needed (adjust metadata key as necessary)
            github_user_id = str(user_response.user.user_metadata.get('provider_id')) if user_response.user.user_metadata.get('provider_id') else None
            logger.info(f"sio:connect:{connection_id}: Authenticated user ID: {user_id}, GitHub ID: {github_user_id}")
            return user_id, github_user_id
        else:
            logger.warning(f"sio:connect:{connection_id}: Invalid token provided.")
            raise ConnectionRefusedError("Invalid authentication token")
    except Exception as e:
        logger.error(f"sio:connect:{connection_id}: Token verification failed: {e}", exc_info=True)
        raise ConnectionRefusedError(f"Token verification failed: {e}")


@sio.event
async def connect(connection_id: str, environ):
    logger.info(f'sio:connect: Attempting connection for {connection_id}')
    query_params = parse_qs(environ.get('QUERY_STRING', ''))
    latest_event_id_str = query_params.get('latest_event_id', ['-1'])[0]
    conversation_id = query_params.get('conversation_id', [None])[0]

    try:
        latest_event_id = int(latest_event_id_str)
    except ValueError:
        logger.error(f"Invalid latest_event_id: {latest_event_id_str} for {connection_id}")
        raise ConnectionRefusedError("Invalid latest_event_id format") from None

    if not conversation_id:
        logger.error(f'sio:connect:{connection_id}: No conversation_id in query params')
        raise ConnectionRefusedError('No conversation_id in query params')

    try:
        # Authenticate using Supabase token from query params
        user_id, github_user_id = await authenticate_socket_connection(connection_id, environ)
        # Removed old validation:
        # cookies_str = environ.get('HTTP_COOKIE', '')
        # conversation_validator = ConversationValidatorImpl()
        # user_id, github_user_id = await conversation_validator.validate(
        #     conversation_id, cookies_str
        # )

        # Fetch settings using the authenticated user_id
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()

        if not settings:
            logger.error(f'sio:connect:{connection_id}: Settings not found for user {user_id}.')
            # Provide a clearer error message if settings are mandatory
            raise ConnectionRefusedError(
                 'User configuration not found. Please complete setup.',
                 {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'} # Keep msg_id if frontend uses it
            )


        # Join conversation using authenticated user_id
        event_stream = await conversation_manager.join_conversation(
            conversation_id, connection_id, settings, user_id, github_user_id
        )

        logger.info(
            f'sio:connect:{connection_id}: Connected to conversation {conversation_id}. Replaying event stream...'
        )

        # Event stream replaying logic (remains the same)
        agent_state_changed = None
        async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
        async for event in async_stream:
            # logger.debug(f'Replaying event: {event.__class__.__name__} for {connection_id}') # Verbose logging
            if isinstance(
                event,
                (NullAction, NullObservation, RecallAction, RecallObservation),
            ):
                continue
            elif isinstance(event, AgentStateChangedObservation):
                agent_state_changed = event
            else:
                await sio.emit('oh_event', event_to_dict(event), to=connection_id)

        if agent_state_changed:
             # Emit the final agent state last
             logger.debug(f'Emitting final agent state {agent_state_changed.agent_state} for {connection_id}')
             await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)

        logger.info(f'sio:connect:{connection_id}: Finished replaying event stream for conversation {conversation_id}')

    except ConnectionRefusedError as e:
         logger.warning(f"Connection refused for {connection_id}: {e.args[0]}")
         # Disconnect the client explicitly
         await sio.disconnect(connection_id, ignore_queue=True)
         raise # Re-raise to ensure Socket.IO handles it

    except Exception as e:
         logger.error(f"Unexpected error during connect for {connection_id}: {e}", exc_info=True)
         # Disconnect the client explicitly on unexpected errors
         await sio.disconnect(connection_id, ignore_queue=True)
         # Re-raise as ConnectionRefusedError for Socket.IO
         raise ConnectionRefusedError("Internal server error during connection") from e


# Other event handlers (oh_user_action, oh_action, disconnect) remain the same
@sio.event
async def oh_user_action(connection_id: str, data: dict):
    # Check if user is authenticated for this connection_id? Maybe not needed if connect handles it.
    logger.debug(f"Received oh_user_action from {connection_id}")
    await conversation_manager.send_to_event_stream(connection_id, data)

@sio.event
async def oh_action(connection_id: str, data: dict):
    # TODO: Remove this handler once all clients are updated to use oh_user_action
    # Keeping for backward compatibility with in-progress sessions
    logger.debug(f"Received DEPRECATED oh_action from {connection_id}")
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def disconnect(connection_id: str):
    logger.info(f'sio:disconnect:{connection_id}')
    await conversation_manager.disconnect_from_session(connection_id)