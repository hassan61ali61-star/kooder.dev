# FILE STATUS: PARTIAL
# Path: openhands/server/listen.py
# Action: UPDATE
# Lines: Added SupabaseAuthMiddleware import/registration, removed GitHubTokenMiddleware
# Changes: [Register Supabase middleware][Unregister old GitHub middleware]

import socketio

from openhands.server.app import app as base_app
from openhands.server.listen_socket import sio
# diff --git a/openhands/server/listen.py b/openhands/server/listen.py
# --- a/openhands/server/listen.py
# +++ b/openhands/server/listen.py
from openhands.server.middleware import (
    AttachConversationMiddleware,
    CacheControlMiddleware,
    # Removed: GitHubTokenMiddleware,
    InMemoryRateLimiter,
    LocalhostCORSMiddleware,
    RateLimitMiddleware,
    SupabaseAuthMiddleware, # Added import
)
from openhands.server.static import SPAStaticFiles

base_app.mount(
    '/', SPAStaticFiles(directory='./frontend/build', html=True), name='dist'
)

# CORS Middleware (consider restricting origins in production)
base_app.add_middleware(
    LocalhostCORSMiddleware, # Consider replacing with standard CORSMiddleware for production
    # allow_origins=["YOUR_FRONTEND_URL", "http://localhost:5173"], # Example for production
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

# Cache Control Middleware
base_app.add_middleware(CacheControlMiddleware)

# Rate Limiting Middleware
base_app.add_middleware(
    RateLimitMiddleware,
    rate_limiter=InMemoryRateLimiter(requests=20, seconds=1, sleep_seconds=0), # Adjusted limits slightly
)

# NEW: Supabase Authentication Middleware (runs before AttachConversationMiddleware)
# This will populate request.state.user_id and request.state.provider_tokens if a valid token is present
base_app.add_middleware(SupabaseAuthMiddleware)


# Attach Conversation Middleware (relies on user_id potentially set by SupabaseAuthMiddleware)
base_app.middleware('http')(AttachConversationMiddleware(base_app))

# Removed: base_app.middleware('http')(GitHubTokenMiddleware(base_app))

# Socket.IO ASGI App
app = socketio.ASGIApp(sio, other_asgi_app=base_app)
