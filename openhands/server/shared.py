# FILE STATUS: COMPLETE
# Path: openhands/server/shared.py
# Action: REPLACE
# Changes: [Re-introduced global Supabase client placeholder, lock, initialization logic, and get_supabase helper]

import os
import asyncio

import socketio # type: ignore
from dotenv import load_dotenv
# Use official supabase-py async imports
from supabase import AsyncClient, ClientOptions, acreate_client # type: ignore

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

# --- Global Initialization Logic (including Supabase) ---
async def initialize_shared_services():
    """Initializes shared services including the global Supabase client."""
    global supabase_client
    # Use lock to prevent race conditions during initialization
    async with _init_lock:
        if supabase_client is not None:
            # logger.debug("Global Supabase client already initialized.")
            return # Already initialized

        logger.info("Attempting to initialize global Supabase client...")
        supabase_url = os.environ.get("SUPABASE_URL")
        supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_SERVICE_KEY")

        if supabase_url and supabase_key:
            try:
                # Initialize client with PKCE flow type, but default memory storage
                # Server-side flows might still have issues without CookieStorage,
                # but middleware needs *a* client for get_user.
                client_options = ClientOptions(
                    flow_type="pkce"
                    # persist_session=True, # Less relevant without specific storage adapter
                    # auto_refresh_token=True
                )
                logger.info(f"Using ClientOptions for global client: flow_type='pkce'")
                temp_client = await asyncio.wait_for(
                    acreate_client(supabase_url, supabase_key, options=client_options),
                    timeout=15.0 # Increased timeout slightly
                )
                if getattr(temp_client, 'auth', None):
                    logger.info("Global Async Supabase client initialized successfully.")
                    supabase_client = temp_client # Assign to global variable
                else:
                    logger.error("Global Supabase client initialized BUT auth attribute missing!")
                    supabase_client = None # Ensure it's None on failure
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
        logger.info(f"Global Supabase client initialization attempt complete: {status}")

    # Initialize other global services here if needed
    logger.info("Other shared services initialization complete (if any).")


# --- Helper to get client (now returns global instance, ensures init) ---
async def get_supabase() -> AsyncClient | None:
    """
    Gets the globally initialized Supabase client.
    Triggers initialization if called before lifespan startup completes.
    """
    if supabase_client is None:
        # Attempt initialization if not already done (e.g., middleware called before lifespan finishes)
        logger.warning("get_supabase called but global client is None. Attempting initialization...")
        await initialize_shared_services()
    # Return the current state of the global client (might still be None if init failed)
    return supabase_client

# --- Socket.IO and other shared components ---
client_manager = None
redis_host = os.environ.get('REDIS_HOST')
if redis_host:
    logger.info(f"Using Redis client manager: {redis_host}")
    try:
        # Ensure correct password handling for redis-py >= 4.0
        redis_pw = os.environ.get('REDIS_PASSWORD')
        redis_opts = {'password': redis_pw} if redis_pw else {}
        client_manager = socketio.AsyncRedisManager(
            f'redis://{redis_host}',
            redis_options=redis_opts
        )
    except Exception as e:
        logger.error(f"Failed Redis init: {e}", exc_info=True)
        client_manager = None
else:
    logger.info("Using default Socket.IO AsyncManager")

sio: socketio.AsyncServer | None = None # Placeholder, set in listen.py

monitoring_listener = None
try:
    MonitoringListenerImpl = get_impl(MonitoringListener, server_config.monitoring_listener_class)
    monitoring_listener = MonitoringListenerImpl.get_instance(config)
except Exception as e:
    logger.error(f"Failed MonitoringListener init: {e}", exc_info=True)

conversation_manager = None
try:
    ConversationManagerImpl = get_impl(ConversationManager, server_config.conversation_manager_class) # type: ignore
    conversation_manager = ConversationManagerImpl.get_instance(
        None, config, file_store, server_config, monitoring_listener # Pass None for sio initially
    )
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
    logger.error(f"Failed ConversationStore impl get: {e}", exc_info=True)