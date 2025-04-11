# FILE STATUS: COMPLETE (FOR TEST)
# Path: openhands/server/listen.py
# Action: REPLACE
# Changes: [Call initialize_shared_services (which calls global Supabase init) in lifespan]

import os
import socketio # type: ignore
import asyncio
from fastapi import FastAPI # type: ignore
from fastapi.middleware.cors import CORSMiddleware # type: ignore
from contextlib import asynccontextmanager # Use asynccontextmanager for lifespan

from openhands.server.app import app as base_app
from openhands.server.middleware import (
    AttachConversationMiddleware,
    CacheControlMiddleware,
    SupabaseAuthMiddleware,
    InMemoryRateLimiter,
    RateLimitMiddleware,
)
from openhands.server.static import SPAStaticFiles
from openhands.server import shared
# Import the global init trigger
from openhands.server.shared import initialize_shared_services
from openhands.core.logger import openhands_logger as logger

# --- Socket.IO Server Initialization ---
origins = [
    os.environ.get("FRONTEND_URL", "http://localhost:5173"),
]
if "localhost" in origins[0]:
     origins.append("http://127.0.0.1:5173")
     # Add specific origins if behind reverse proxy in dev
     # origins.append("http://localhost") # If accessing via port 80

# For production behind proxy, use the actual domain
prod_domain = os.environ.get("PROD_DOMAIN") # e.g., kooder.dev
if prod_domain:
    origins.append(f"https://{prod_domain}")
    # origins.append(f"http://{prod_domain}") # Add http only if needed

logger.info(f"Configuring CORS and Socket.IO for origins: {origins}")

sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins=origins,
    cors_credentials=True,
    client_manager=getattr(shared, 'client_manager', None)
)
shared.sio = sio
logger.info("Socket.IO server instance created and assigned to shared.sio.")


# --- FastAPI Lifespan Event Handler ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Runs asynchronous tasks during application startup and shutdown."""
    logger.info("Executing FastAPI lifespan startup...")

    # --- Trigger Global Supabase client initialization ---
    try:
        logger.info("Starting shared services initialization (triggers global Supabase init)...")
        await initialize_shared_services()
        # Optional check if needed, but await should suffice
        if getattr(shared, 'supabase_client', None) is None:
             logger.error("Lifespan: Supabase client STILL None after initialization call!")
        else:
             logger.info("Lifespan: Global Supabase client initialization complete.")
    except Exception as e:
        logger.error(f"Lifespan: Error during shared services initialization: {e}", exc_info=True)
    # --- END Trigger ---

    # Initialize Conversation Manager async context if needed
    cm_instance = getattr(shared, 'conversation_manager', None)
    if cm_instance:
         if hasattr(cm_instance, 'set_sio') and shared.sio:
             logger.info("Lifespan: Setting SIO instance on Conversation Manager.")
             cm_instance.set_sio(shared.sio)
         if hasattr(cm_instance, '__aenter__'):
             try:
                 logger.info("Lifespan: Entering Conversation Manager context...")
                 await cm_instance.__aenter__()
                 logger.info("Lifespan: Conversation Manager context entered.")
             except Exception as e:
                 logger.error(f"Lifespan: Error entering conversation manager context: {e}", exc_info=True)

    logger.info("FastAPI lifespan startup complete.")
    yield # Application runs here
    logger.info("Executing FastAPI lifespan shutdown...")

    # Shutdown Conversation Manager
    if cm_instance and hasattr(cm_instance, '__aexit__'):
        try:
            logger.info("Lifespan: Exiting Conversation Manager context...")
            await cm_instance.__aexit__(None, None, None)
            logger.info("Lifespan: Conversation Manager context exited.")
        except Exception as e:
            logger.error(f"Lifespan: Error exiting conversation manager context: {e}", exc_info=True)
    logger.info("FastAPI lifespan shutdown complete.")

# Assign the lifespan context manager to the app
base_app.router.lifespan_context = lifespan


# --- Middleware Registration ---
# (Order matters!)
# 1. CORS
base_app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
# 2. Caching
base_app.add_middleware(CacheControlMiddleware)
# 3. Rate Limiting
base_app.add_middleware(RateLimitMiddleware, rate_limiter=InMemoryRateLimiter(requests=50, seconds=5))
# 4. Authentication (Supabase) - Uses global client initialized via lifespan
base_app.add_middleware(SupabaseAuthMiddleware)
# 5. Conversation Attachment - Depends on SupabaseAuthMiddl eware
base_app.add_middleware(AttachConversationMiddleware)


# --- Static Files ---
# (Mount last)
try:
     static_dir_options = ['./frontend/dist', './frontend/build'] # Check both common names
     static_dir = None
     for option in static_dir_options:
         abs_path = os.path.abspath(option); logger.debug(f"Checking for static directory: {abs_path}")
         if os.path.exists(abs_path) and os.path.isdir(abs_path): static_dir = abs_path; break
     if static_dir:
          logger.info(f"Mounting static files from directory: {static_dir}")
          base_app.mount('/', SPAStaticFiles(directory=static_dir, html=True), name='dist')
     else: logger.error(f"Static files directory not found in {static_dir_options}. Frontend will not be served.")
except Exception as e: logger.error(f"Error mounting static files: {e}", exc_info=True)


# --- Import Socket Handlers ---
from openhands.server import listen_socket # noqa F401


# --- ASGI Application ---
app = socketio.ASGIApp(sio, other_asgi_app=base_app)
logger.info("ASGI application created and configured.")