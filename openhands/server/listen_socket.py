# FILE STATUS: COMPLETE
# Path: openhands/server/listen_socket.py
# Action: REPLACE
# Changes: [Added logging to debug Supabase client status]

from urllib.parse import parse_qs
import traceback

from socketio.exceptions import ConnectionRefusedError

# CHANGE: Use official supabase-py async imports
from supabase import AsyncClient
from gotrue.errors import AuthApiError # Error type from gotrue used by supabase-py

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
from openhands.server import shared # Import shared
# Import sio from shared (which is configured in listen.py)
from openhands.server.shared import sio

# Helper function to get Supabase client (using official async client type)
async def _get_supabase() -> AsyncClient:
    """Retrieves the initialized async Supabase client from the shared module."""
    client = getattr(shared, 'supabase_client', None)
    if client is None:
        # Try emergency initialization if regular initialization failed
        try:
            logger.error("_get_supabase: Supabase client is None, attempting emergency initialization")
            from openhands.server.shared import initialize_shared_services
            await initialize_shared_services()
            client = getattr(shared, 'supabase_client', None)
            if client:
                logger.info("Socket API: Successfully initialized Supabase client via emergency initialization")
            else:
                logger.error("Socket API: Emergency initialization didn't create a valid Supabase client")
        except Exception as e:
            logger.error(f"Socket API: Error during emergency initialization: {e}", exc_info=True)
            
        # If still None after emergency init, raise error
        if client is None:
            logger.error("Socket API: Supabase client accessed before initialization or initialization failed.")
            raise ConnectionRefusedError("Authentication service not available. Check server logs.")
    
    # CHANGE: Check against official AsyncClient type
    if not isinstance(client, AsyncClient):
         logger.error(f"Socket API: Incorrect Supabase client type found in shared: {type(client)}. Expected supabase.AsyncClient.")
         raise ConnectionRefusedError("Internal server error: Invalid authentication service configuration.")
    return client


# Use the imported sio instance (configured in listen.py)
@sio.event
async def connect(connection_id: str, environ):
    logger.info(f'sio:connect attempt: {connection_id}')
    query_params = parse_qs(environ.get('QUERY_STRING', ''))

    # 1. Extract Supabase token from query params
    token = query_params.get('token', [None])[0]
    if not token:
        logger.error(f'sio:connect:{connection_id}: No token provided in query params')
        raise ConnectionRefusedError('Authentication token missing')

    # 2. Verify the token using Supabase admin client
    user_id: str | None = None
    github_user_id: str | None = None

    try:
        supabase_client = await _get_supabase()
        logger.info(f'sio:connect:{connection_id}: Got valid Supabase client, verifying token')
        
        # Use the official async client's method
        response = await supabase_client.auth.get_user(token)
        user = response.user

        if not user:
            logger.error(f'sio:connect:{connection_id}: Invalid or expired token')
            raise ConnectionRefusedError('Invalid authentication token')

        user_id = str(user.id)
        logger.info(f'sio:connect:{connection_id}: Token verified for user_id: {user_id}')

        # Attempt to extract GitHub user ID (logic remains the same, check identity structure)
        if hasattr(user, 'identities') and user.identities:
             for identity in user.identities:
                 id_data = getattr(identity, 'identity_data', None)
                 if getattr(identity, 'provider', None) == 'github' and id_data and 'sub' in id_data:
                     github_user_id = id_data['sub']
                     logger.info(f'sio:connect:{connection_id}: Found GitHub ID: {github_user_id}')
                     break

    # CHANGE: Use official AuthApiError
    except AuthApiError as e:
        logger.error(f'sio:connect:{connection_id}: Supabase Auth API error: {e}')
        # Provide a slightly more informative message if possible
        error_detail = str(e)
        if hasattr(e, 'message'):
             error_detail = e.message
        raise ConnectionRefusedError(f'Authentication error: {error_detail}')
    except ConnectionRefusedError as e: # Catch specific error from _get_supabase
         logger.error(f'sio:connect:{connection_id}: Failed to get Supabase client: {e}')
         raise e # Re-raise
    except Exception as e:
        logger.error(f'sio:connect:{connection_id}: Unexpected error during token verification: {e}\n{traceback.format_exc()}')
        raise ConnectionRefusedError('Internal server error during authentication')

    if not user_id:
         logger.error(f'sio:connect:{connection_id}: User ID not found after token verification steps.')
         raise ConnectionRefusedError('Authentication failed')


    # 3. Proceed with existing logic (remains the same)
    latest_event_id = int(query_params.get('latest_event_id', [-1])[0])
    conversation_id = query_params.get('conversation_id', [None])[0]
    if not conversation_id:
        logger.error(f'sio:connect:{connection_id}: No conversation_id in query params')
        raise ConnectionRefusedError('No conversation_id in query params')

    settings_store = await shared.SettingsStoreImpl.get_instance(shared.config, user_id)
    settings = await settings_store.load()

    if not settings:
        logger.error(f'sio:connect:{connection_id}: Settings not found for user {user_id}')
        raise ConnectionRefusedError(
            'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
        )

    event_stream = await shared.conversation_manager.join_conversation(
        conversation_id, connection_id, settings, user_id, github_user_id
    )
    logger.info(
        f'sio:connect:{connection_id}: Connected to conversation {conversation_id}. Replaying event stream...'
    )

    # Event stream replay logic (remains the same)
    agent_state_changed = None
    async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
    async for event in async_stream:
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
        await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
    logger.info(f'sio:connect:{connection_id}: Finished replaying event stream for conversation {conversation_id}')


# --- Other handlers remain the same ---
@sio.event
async def oh_user_action(connection_id: str, data: dict):
    await shared.conversation_manager.send_to_event_stream(connection_id, data)

@sio.event
async def oh_action(connection_id: str, data: dict):
    await shared.conversation_manager.send_to_event_stream(connection_id, data)

@sio.event
async def disconnect(connection_id: str):
    logger.info(f'sio:disconnect:{connection_id}')
    await shared.conversation_manager.disconnect_from_session(connection_id)