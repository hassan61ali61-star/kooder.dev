# FILE STATUS: COMPLETE
# Path: openhands/server/middleware.py
# Action: REPLACE
# Changes: [Added /api/settings, /locales/, /kooder-1.png to public paths]

import asyncio
from collections import defaultdict
from datetime import datetime, timedelta
from typing import Callable, Mapping
from urllib.parse import urlparse
import os

from fastapi import Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request as StarletteRequest
from starlette.types import ASGIApp
from pydantic import SecretStr
from supabase import create_client, Client
from openhands.integrations.provider import ProviderToken, ProviderType
from types import MappingProxyType

from openhands.core.logger import openhands_logger as logger
from openhands.server import shared
from openhands.server.auth import get_user_id
from openhands.server.types import SessionMiddlewareInterface


# Initialize Supabase client (ensure env vars are set)
supabase_url = os.environ.get("SUPABASE_URL")
supabase_service_key = os.environ.get("SUPABASE_SERVICE_KEY")

supabase_client: Client | None = None
if supabase_url and supabase_service_key:
    try:
        supabase_client = create_client(supabase_url, supabase_service_key)
        logger.info("Supabase client initialized for backend.")
    except Exception as e:
        logger.error(f"Failed to initialize Supabase client: {e}")
else:
    logger.warning("SUPABASE_URL or SUPABASE_SERVICE_KEY not set. Supabase auth middleware will not function.")


# --- LocalhostCORSMiddleware, CacheControlMiddleware, InMemoryRateLimiter, RateLimitMiddleware, AttachConversationMiddleware ---
# (Keep these classes as they were defined previously)
class LocalhostCORSMiddleware(CORSMiddleware):
    """
    Custom CORS middleware that allows any request from localhost/127.0.0.1 domains,
    while using standard CORS rules for other origins.
    """

    def __init__(self, app: ASGIApp, **kwargs) -> None:
        super().__init__(app, **kwargs)

    def is_allowed_origin(self, origin: str) -> bool:
        if origin:
            parsed = urlparse(origin)
            hostname = parsed.hostname or ''

            # Allow any localhost/127.0.0.1 origin regardless of port
            if hostname in ['localhost', '127.0.0.1']:
                return True

        # For missing origin or other origins, use the parent class's logic
        return super().is_allowed_origin(origin)


class CacheControlMiddleware(BaseHTTPMiddleware):
    """
    Middleware to disable caching for all routes by adding appropriate headers
    """

    async def dispatch(self, request, call_next):
        response = await call_next(request)
        # Cache assets aggressively if they are fingerprinted
        path = request.url.path
        if path.startswith('/assets'):
            response.headers['Cache-Control'] = 'public, max-age=31536000, immutable'
        # Allow caching for static files like favicon, images, locales
        elif path in ['/favicon.ico', '/kooder-1.png', '/robots.txt', '/site.webmanifest'] or path.startswith('/locales/'):
             response.headers['Cache-Control'] = 'public, max-age=86400' # Cache for 1 day
        # Disable caching for API routes and potentially the main HTML
        else:
            response.headers['Cache-Control'] = (
                'no-cache, no-store, must-revalidate, max-age=0'
            )
            response.headers['Pragma'] = 'no-cache'
            response.headers['Expires'] = '0'
        return response


class InMemoryRateLimiter:
    history: dict
    requests: int
    seconds: int
    sleep_seconds: int

    def __init__(self, requests: int = 20, seconds: int = 1, sleep_seconds: int = 0): # Adjusted defaults
        self.requests = requests
        self.seconds = seconds
        self.sleep_seconds = sleep_seconds
        self.history = defaultdict(list)

    def _clean_old_requests(self, key: str) -> None:
        now = datetime.now()
        cutoff = now - timedelta(seconds=self.seconds)
        self.history[key] = [ts for ts in self.history[key] if ts > cutoff]

    async def __call__(self, request: Request) -> bool:
        key = request.client.host if request.client else 'unknown' # Handle missing client
        now = datetime.now()

        self._clean_old_requests(key)

        self.history[key].append(now)

        # Allow bursts, but rate limit sustained high traffic
        if len(self.history[key]) > self.requests * 5: # Increased burst allowance
             logger.warning(f"Rate limit exceeded (burst) for {key}")
             return False
        elif len(self.history[key]) > self.requests:
            if self.sleep_seconds > 0:
                await asyncio.sleep(self.sleep_seconds)
                return True
            else:
                 logger.warning(f"Rate limit exceeded (sustained) for {key}")
                 return False

        return True


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app: ASGIApp, rate_limiter: InMemoryRateLimiter):
        super().__init__(app)
        self.rate_limiter = rate_limiter

    async def dispatch(self, request: StarletteRequest, call_next):
        if not self.is_rate_limited_request(request):
            return await call_next(request)
        ok = await self.rate_limiter(request)
        if not ok:
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS, # Use correct status code
                content={'message': 'Too many requests'},
                headers={'Retry-After': '1'},
            )
        return await call_next(request)

    def is_rate_limited_request(self, request: StarletteRequest):
         # Define paths/prefixes to EXCLUDE from rate limiting
        no_limit_prefixes = [
            "/assets/",
            "/socket.io/",
            "/locales/",
        ]
        no_limit_exact = [
            "/",
            "/login",
            "/waitlist",
            "/favicon.ico",
            "/kooder-1.png", # Add specific assets if needed
            "/robots.txt",
            "/site.webmanifest",
            "/docs",
            "/openapi.json",
            "/healthz",
            "/api/options/config", # Allow fetching config without rate limit
            "/api/settings",       # Allow fetching settings without rate limit
        ]

        path = request.url.path

        if request.method == 'OPTIONS':
            return False # Don't limit OPTIONS

        if path in no_limit_exact:
            return False

        if any(path.startswith(p) for p in no_limit_prefixes):
            return False

        # Apply rate limit to everything else (primarily other API routes)
        # Be careful with this default if you have other non-API HTML routes
        if path.startswith('/api/'):
             return True

        # Default: Don't rate limit other paths (like the base HTML served by SPAStaticFiles)
        return False


class AttachConversationMiddleware(SessionMiddlewareInterface):
    def __init__(self, app):
        self.app = app

    def _should_attach(self, request) -> bool:
        """
        Determine if the middleware should attach a session for the given request.
        Only attach for specific conversation-related API endpoints.
        """
        if request.method == 'OPTIONS':
             return False

        path = request.url.path
        # Only attach for API routes related to a specific conversation
        if path.startswith('/api/conversations/'):
             path_parts = path.strip('/').split('/')
             # Check if path is like /api/conversations/{conversation_id}/...
             if len(path_parts) > 3 and path_parts[0] == 'api' and path_parts[1] == 'conversations':
                 conversation_id = path_parts[2]
                 # Basic validation (e.g., check length) - adjust as needed
                 if len(conversation_id) > 5:
                     request.state.sid = conversation_id
                     return True
        return False


    async def _attach_conversation(self, request: Request) -> JSONResponse | None:
        """
        Attach the user's session based on the provided authentication token.
        Assumes user_id is already set by SupabaseAuthMiddleware if auth is required.
        """
        user_id = get_user_id(request) # Reads from request.state potentially set by SupabaseAuthMiddleware
        if not hasattr(request.state, 'sid') or not request.state.sid:
             logger.warning("AttachConversationMiddleware called without session ID in state.")
             return JSONResponse(
                 status_code=status.HTTP_400_BAD_REQUEST,
                 content={'error': 'Conversation ID missing in request path'},
             )

        # If user_id is None here, it means the Supabase middleware authenticated
        # successfully BUT the request is for a conversation API.
        # This shouldn't happen if SupabaseAuthMiddleware requires auth for these paths.
        # However, if the conversation endpoint itself is marked public AND we reach here,
        # we might proceed without a user_id for specific public conversation actions (if any).
        # For now, assume conversation endpoints require auth, thus user_id should be present.
        if user_id is None:
             logger.error(f"AttachConversationMiddleware reached for conversation {request.state.sid} but user_id is missing in state.")
             return JSONResponse(
                 status_code=status.HTTP_401_UNAUTHORIZED,
                 content={'error': 'Authentication required for conversation access'},
             )


        logger.debug(f"Attaching to conversation {request.state.sid} for user {user_id}")
        try:
            # This now implicitly checks if the user_id matches the conversation owner
            request.state.conversation = (
                await shared.conversation_manager.attach_to_conversation(
                    request.state.sid, user_id # Pass user_id for validation
                )
            )
        except Exception as e:
            logger.exception(f"Error attaching to conversation {request.state.sid}: {e}")
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={'error': 'Failed to attach to conversation'},
            )

        if not request.state.conversation:
            # This means either the conversation doesn't exist OR the user_id doesn't match
            logger.warning(f"Conversation not found or user mismatch for {request.state.sid} and user {user_id}")
            return JSONResponse(
                status_code=status.HTTP_404_NOT_FOUND,
                content={'error': 'Conversation not found or access denied'},
            )
        logger.debug(f"Successfully attached to conversation {request.state.sid}")
        return None


    async def _detach_session(self, request: Request) -> None:
        """
        Detach the user's session.
        """
        if hasattr(request.state, 'conversation') and request.state.conversation:
            logger.debug(f"Detaching from conversation {request.state.conversation.sid}")
            try:
                await shared.conversation_manager.detach_from_conversation(
                    request.state.conversation
                )
                logger.debug(f"Successfully detached from conversation {request.state.conversation.sid}")
            except Exception as e:
                logger.exception(f"Error detaching from conversation {request.state.conversation.sid}: {e}")
        # No need for else, just means nothing to detach


    async def __call__(self, request: Request, call_next: Callable):
        if not self._should_attach(request):
            return await call_next(request)

        request.state.conversation = None # Initialize state attribute

        attach_response = await self._attach_conversation(request)
        if attach_response:
            return attach_response

        response = None
        try:
            response = await call_next(request)
        finally:
             await self._detach_session(request) # Ensure detachment

        return response


# Updated Supabase Authentication Middleware
class SupabaseAuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: Callable):
        if not supabase_client:
            logger.error("Supabase client not initialized. Cannot authenticate request.")
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content={"error": "Authentication service unavailable. Please contact support."},
                )

        # Define public paths/prefixes
        public_prefixes = [
            "/assets/",        # Allow all static assets served by frontend build
            "/locales/",       # Allow fetching translation files
            "/api/options/",   # Public API options
            "/docs",           # API Docs
            "/openapi.json",   # API Schema
            "/healthz",        # Health check
            "/socket.io/",     # Allow WebSocket handshake path
            # Add other public prefixes like /images/ if applicable
        ]
        # Define specific public paths
        public_exact_paths = [
            "/",               # Root path (serving the SPA)
            "/login",          # Login page
            "/waitlist",       # Waitlist page
            "/favicon.ico",
            "/kooder-1.png",   # Specific public image
            "/robots.txt",
            "/site.webmanifest",
            "/api/settings",   # Allow fetching settings pre-login
            # Add any other specific public HTML routes or API endpoints
        ]

        # Check if the path matches an exact public path or starts with a public prefix
        is_public = (request.url.path in public_exact_paths or
                     any(request.url.path.startswith(p) for p in public_prefixes))

        # Allow OPTIONS requests and public paths
        if is_public or request.method == "OPTIONS":
             logger.debug(f"Public path or OPTIONS request: {request.url.path}, skipping auth.")
             # Set default empty auth state for public paths in case downstream code expects them
             request.state.user_id = None
             request.state.access_token = None
             request.state.provider_tokens = MappingProxyType({})
             return await call_next(request)


        # --- Authentication Check for Non-Public Paths ---
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            logger.warning(f"Missing or invalid Authorization header for protected path: {request.url.path}")
            return JSONResponse(
                status_code=status.HTTP_401_UNAUTHORIZED,
                content={"message": "Authorization header required (Bearer token)"},
            )

        token = auth_header.split(" ")[1]
        try:
            user_response = await asyncio.to_thread(supabase_client.auth.get_user, token)

            if user_response.user:
                user = user_response.user
                request.state.user_id = str(user.id)
                request.state.access_token = SecretStr(token)

                # Extract provider tokens (Ensure keys match Supabase metadata)
                provider_tokens_dict = {}
                # === IMPORTANT: Verify these metadata keys ===
                gh_token = user.user_metadata.get('provider_token') # GitHub OAuth token
                gl_token = user.user_metadata.get('gitlab_provider_token') # GitLab OAuth token
                gh_provider_user_id = user.user_metadata.get('provider_id') # GitHub User ID from provider
                gl_provider_user_id = user.user_metadata.get('gitlab_provider_id') # GitLab User ID from provider
                # ============================================

                if gh_token:
                    provider_tokens_dict[ProviderType.GITHUB] = ProviderToken(
                        token=SecretStr(gh_token),
                        user_id=str(gh_provider_user_id) if gh_provider_user_id else None
                    )
                if gl_token:
                     provider_tokens_dict[ProviderType.GITLAB] = ProviderToken(
                         token=SecretStr(gl_token),
                         user_id=str(gl_provider_user_id) if gl_provider_user_id else None
                     )

                request.state.provider_tokens = MappingProxyType(provider_tokens_dict)
                logger.debug(f"Authenticated user: {user.id} for path: {request.url.path}")

            else:
                logger.warning(f"Invalid or expired Supabase token provided for: {request.url.path}. No user found.")
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    content={"message": "Invalid or expired token"},
                )

        except Exception as e:
            logger.exception(f"Supabase token verification failed for: {request.url.path}. Error: {e}")
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"message": "Internal server error during authentication"},
            )

        response = await call_next(request)
        return response