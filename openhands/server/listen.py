# FILE STATUS: COMPLETE
# Path: openhands/server/listen.py
# Action: REPLACE
# Changes: [Updated Socket.IO initialization and import order]

import os
import socketio # type: ignore

from openhands.server.app import app as base_app
from openhands.server.middleware import (
    AttachConversationMiddleware,
    CacheControlMiddleware,
    SupabaseAuthMiddleware,
    InMemoryRateLimiter,
    RateLimitMiddleware,
)
from openhands.server.static import SPAStaticFiles
from openhands.core.logger import openhands_logger as logger

# Import Socket.IO server instance from shared module
# This is critical - we now use the pre-initialized sio from shared.py 
# instead of creating a new one here
from openhands.server.shared import sio
from fastapi.middleware.cors import CORSMiddleware

# Add debug ping handler
@sio.event
async def debug_ping(sid, data):
    """Simple ping handler to test Socket.IO connection."""
    # logger.info(f"Received ping from {sid}")
    return {"status": "ok", "message": "pong", "sid": sid}

cors_origins_str = os.environ.get("CORS_ALLOWED_ORIGINS", "")
if cors_origins_str:
    cors_origins = [origin.strip() for origin in cors_origins_str.split(",")]
    
    base_app.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
else:
    # No CORS in production if not explicitly set
    pass
# Mount static files
try:
    base_app.mount(
        '/', SPAStaticFiles(directory='./frontend/build', html=True), name='dist'
    )
    # logger.info("Mounted static files from './frontend/build'")
except Exception as e:
    logger.error(f"Error mounting static files: {e}")

# Add middleware
base_app.add_middleware(CacheControlMiddleware)
base_app.add_middleware(
    RateLimitMiddleware,
    rate_limiter=InMemoryRateLimiter(requests=50, seconds=5, sleep_seconds=0),
)
base_app.add_middleware(SupabaseAuthMiddleware)
base_app.add_middleware(AttachConversationMiddleware)

# Import socket event handlers AFTER all setup is complete
from openhands.server import listen_socket  # noqa

# Create the ASGI application with Socket.IO
app = socketio.ASGIApp(
    sio, 
    other_asgi_app=base_app,
    socketio_path='/socket.io'
)

# logger.info("ASGI application created with Socket.IO server mounted at /socket.io path")