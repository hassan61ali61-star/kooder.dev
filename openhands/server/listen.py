# FILE STATUS: COMPLETE
# Path: openhands/server/listen.py
# Action: REPLACE
# Changes: [Fixed Socket.IO ASGI initialization]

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
# Configure origins for CORS and Socket.IO
origins = []

# Add production domain
prod_domain = os.environ.get("PROD_DOMAIN", "kooder.dev") 
if prod_domain:
    origins.append(f"https://{prod_domain}")

# Add development domains
if os.environ.get("ENV", "production").lower() != "production":
    # Add localhost/development origins
    origins.extend([
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
    ])

# Ensure we have at least one origin
if not origins:
    origins = ["*"]  # Fallback to any origin if none configured

logger.info(f"Configuring CORS and Socket.IO for origins: {origins}")

# Create Socket.IO server with enhanced options
# IMPORTANT: Set CORS options here, not in the ASGIApp
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins=origins,
    cors_credentials=True,
    client_manager=getattr(shared, 'client_manager', None),
    logger=True,           # Enable Socket.IO internal logging
    engineio_logger=True,  # Enable Engine.IO logging
    async_handlers=True,   # Ensure proper async handling
    ping_timeout=25,       # Increase ping timeout
    ping_interval=15,      # Decrease ping interval for faster disconnection detection
)

# Add debug ping event handler
@sio.event
async def debug_ping(sid, data):
    """Simple ping handler to test Socket.IO connection."""
    print(f"SOCKET DEBUG: Received ping from {sid}, data: {data}")
    logger.info(f"SOCKET DEBUG: Received ping from {sid}, data: {data}")
    return {"status": "ok", "message": "pong", "sid": sid}

# Assign to shared module for global access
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
        # Check initialization status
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
         # Set SIO instance on Conversation Manager
         if hasattr(cm_instance, 'set_sio') and shared.sio:
             logger.info("Lifespan: Setting SIO instance on Conversation Manager.")
             cm_instance.set_sio(shared.sio)
         
         # Enter async context manager if available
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
# Order matters for middleware execution!

# 1. CORS middleware - needs to be first to handle preflight requests
base_app.add_middleware(
    CORSMiddleware, 
    allow_origins=origins, 
    allow_credentials=True, 
    allow_methods=["*"], 
    allow_headers=["*"]
)

# 2. Cache control middleware - for static files and assets
base_app.add_middleware(CacheControlMiddleware)

# 3. Rate limiting - to prevent abuse
base_app.add_middleware(
    RateLimitMiddleware, 
    rate_limiter=InMemoryRateLimiter(
        requests=50,   # Increased limit for better UX
        seconds=5
    )
)

# 4. Authentication middleware - must be before conversation attachment
base_app.add_middleware(SupabaseAuthMiddleware)

# 5. Conversation attachment - depends on authentication
base_app.add_middleware(AttachConversationMiddleware)


# --- Static Files ---
# Mount static files last in the middleware chain
try:
    # Check both common build directory names
    static_dir_options = ['./frontend/dist', './frontend/build'] 
    static_dir = None
    
    # Find the first valid directory
    for option in static_dir_options:
        abs_path = os.path.abspath(option)
        logger.debug(f"Checking for static directory: {abs_path}")
        if os.path.exists(abs_path) and os.path.isdir(abs_path): 
            static_dir = abs_path
            break
    
    # Mount if a valid directory was found
    if static_dir:
        logger.info(f"Mounting static files from directory: {static_dir}")
        base_app.mount('/', SPAStaticFiles(directory=static_dir, html=True), name='dist')
    else: 
        logger.error(f"Static files directory not found in {static_dir_options}. Frontend will not be served.")
except Exception as e: 
    logger.error(f"Error mounting static files: {e}", exc_info=True)


# --- Import Socket Handlers ---
# This loads the module containing the socket event handlers
from openhands.server import listen_socket # noqa F401


# --- ASGI Application ---
# IMPORTANT: Create the final ASGI application with Socket.IO
# FIXED: Removed invalid parameters that were causing the TypeError
app = socketio.ASGIApp(
    sio, 
    other_asgi_app=base_app,
    socketio_path='socket.io'  # Specify the Socket.IO path correctly
)

# Add debug log
print("SOCKET DEBUG: ASGI application created and Socket.IO server mounted at /socket.io")
logger.info("ASGI application created and Socket.IO server mounted at /socket.io path")