# /* FILE STATUS: UPDATE
#  * Path: openhands/server/listen.py
#  * Action: UPDATE
#  * Changes: [Removed specific localhost/127.0.0.1 hardcoded allowance from LocalhostCORSMiddleware's is_allowed_origin method.]
#  *          [The middleware now behaves like standard CORSMiddleware, relying entirely on allow_origins passed at instantiation.]
#  *          [Added guidance for configuring allow_origins.]
#  */

import asyncio
import traceback
import json
from collections import defaultdict
from datetime import datetime, timedelta
from types import MappingProxyType
from typing import Callable, Mapping, Any
from urllib.parse import urlparse

from fastapi import Request, status, HTTPException
from fastapi.middleware.cors import CORSMiddleware # Standard CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request as StarletteRequest
from starlette.responses import Response
from starlette.types import ASGIApp, Receive, Scope, Send
from pydantic import SecretStr, BaseModel

from supabase import AsyncClient
from gotrue.errors import AuthApiError

from openhands.core.logger import openhands_logger as logger
from openhands.server import shared # Assuming this is where conversation_manager might be
from openhands.server.types import SessionMiddlewareInterface
from openhands.integrations.provider import ProviderToken, ProviderType, PROVIDER_TOKEN_TYPE


# ---------------------------------------------------------------------------
#  Supabase client helper
# ---------------------------------------------------------------------------
async def _get_supabase() -> AsyncClient:
    """Gets the globally initialized Supabase client."""
    from openhands.server.shared import get_supabase as get_global_supabase # Ensure this path is correct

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
    return client


# ---------------------------------------------------------------------------
#  CORS middleware
# ---------------------------------------------------------------------------
# IMPORTANT: The LocalhostCORSMiddleware has been modified.
# It no longer provides special treatment for "localhost" or "127.0.0.1".
# Its behavior is now identical to fastapi.middleware.cors.CORSMiddleware.
#
# To configure allowed origins for production and development:
# When adding this middleware to your FastAPI application (e.g., in app.py or main server setup):
# 1. Define a list of allowed origins, possibly from environment variables.
#    Example:
#    PRODUCTION_FRONTEND_URL = "https://your-frontend-domain.com"
#    DEVELOPMENT_FRONTEND_URL = "http://localhost:5173" # Or your dev port
#    ALLOWED_ORIGINS = [PRODUCTION_FRONTEND_URL]
#    if os.getenv("ENVIRONMENT") == "development":
#        ALLOWED_ORIGINS.append(DEVELOPMENT_FRONTEND_URL)
#
# 2. Pass this list to the middleware:
#    app.add_middleware(
#        LocalhostCORSMiddleware, # Or preferably: from fastapi.middleware.cors import CORSMiddleware
#        allow_origins=ALLOWED_ORIGINS,
#        allow_credentials=True,
#        allow_methods=["*"],
#        allow_headers=["*"],
#    )
class LocalhostCORSMiddleware(CORSMiddleware):
    """
    Standard CORS middleware.
    This class previously had special logic to unconditionally allow localhost/127.0.0.1.
    That special logic has been removed to make CORS behavior consistent and
    configurable via the `allow_origins` parameter at instantiation.
    It now behaves identically to `fastapi.middleware.cors.CORSMiddleware`.
    """

    def __init__(self, app: ASGIApp, **kwargs) -> None:
        # The `allow_origins` list passed in kwargs will be the sole determinant for allowed origins.
        # Example: allow_origins=["https://yourproddomain.com", "http://localhost:3000"]
        super().__init__(app, **kwargs)
        # The self._allow_origins is set by the parent CORSMiddleware constructor.

    # The overridden is_allowed_origin method is removed.
    # The parent class's is_allowed_origin will be used, which checks against
    # the `allow_origins` list provided during instantiation.


# ---------------------------------------------------------------------------
#  Cache‑control middleware ( 그대로 유지 )
# ---------------------------------------------------------------------------
class CacheControlMiddleware(BaseHTTPMiddleware):
    """Sets Cache‑Control headers."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        path = request.url.path

        if path.startswith("/assets"):
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
        else:
            response.headers.setdefault("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
            response.headers.setdefault("Pragma", "no-cache")
            response.headers.setdefault("Expires", "0")
        return response


# ---------------------------------------------------------------------------
#  Simple in‑memory rate‑limiter ( 그대로 유지 )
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
        self.history[key] = [ts for ts in self.history[key] if ts > cutoff]

    async def __call__(self, request: Request) -> bool:
        key = request.client.host if request.client else "unknown_client"
        now = datetime.now()
        self._clean_old_requests(key)
        self.history[key].append(now)

        request_count = len(self.history[key])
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
            return await call_next(request)

        ok = await self.rate_limiter(request)
        if not ok:
            retry_after = (
                str(max(1, self.rate_limiter.sleep_seconds)) if self.rate_limiter.sleep_seconds > 0 else "1"
            )
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"message": "Too many requests"},
                headers={"Retry-After": retry_after},
            )
        return await call_next(request)

    def is_rate_limited_request(self, request: Request) -> bool:
        path = request.url.path
        return not (
            path.startswith(("/assets", "/favicon.ico")) or request.method == "OPTIONS"
        )


# ---------------------------------------------------------------------------
#  Supabase authentication middleware ( 그대로 유지, logging is good )
# ---------------------------------------------------------------------------
class SupabaseAuthMiddleware(BaseHTTPMiddleware):
    """Verifies Supabase JWT and logs info. Relies on frontend sending provider tokens."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        method = request.method
        client_host = request.client.host if request.client else "unknown"
        log_prefix = f"[{method} {path}] [Client: {client_host}]"
        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware dispatch ENTRY")
        
        received_headers = dict(request.headers)
        # logger.debug(f"{log_prefix} Received Headers: {received_headers}")
        auth_header_present = "authorization" in received_headers
        # logger.debug(f"{log_prefix} 'authorization' header present: {auth_header_present}")
        # if auth_header_present:
        #     logger.debug(f"{log_prefix} Authorization Header Value: {received_headers.get('authorization')}")
        # else:
        #     logger.warning(f"{log_prefix} Authorization header IS MISSING!")

        public_paths = ["/api/options/config"]

        if request.method == "OPTIONS" or path in public_paths or path.startswith(("/assets", "/favicon.ico")):
            # if request.method == "OPTIONS": logger.debug(f"{log_prefix} Allowing OPTIONS request, Origin: {request.headers.get('origin')}")
            # else: logger.debug(f"{log_prefix} Allowing public path/asset request")
            return await call_next(request)

        token = None
        auth_header = received_headers.get("authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
        elif path.startswith("/api/conversations/") and request.method == "GET":
            token_from_query = request.query_params.get("token")
            if token_from_query:
                token = token_from_query
                logger.warning(f"{log_prefix} Token NOT found in header, using fallback from query parameter!")
        # else: logger.warning(f"{log_prefix} No valid Authorization header found.")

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

        try:
            supabase_client = await _get_supabase()
            response = await supabase_client.auth.get_user(token)
            user = response.user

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
            request.state.user_id = user_id

            provider_tokens_map: dict[ProviderType, ProviderToken] = {}
            for header_name, ptype in [
                ("x-github-token", ProviderType.GITHUB),
                ("x-gitlab-token", ProviderType.GITLAB),
            ]:
                token_val = received_headers.get(header_name)
                if token_val and token_val.strip():
                    provider_tokens_map[ptype] = ProviderToken(token=SecretStr(token_val), user_id=user_id)
                # elif token_val: logger.warning(f"{log_prefix} {header_name} header present but empty for user {user_id}.")
            
            request.state.provider_tokens = MappingProxyType(provider_tokens_map)
            # log_token_presence = {p.value: (pt.token is not None) for p, pt in provider_tokens_map.items()}
            # logger.debug(f"{log_prefix} provider_tokens: {log_token_presence}")

        except AuthApiError as e:
            logger.warning(f"{log_prefix} Supabase Auth API error: {e.message}")
            if requires_auth:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": f"Auth error: {e.message}"}
                )
            # Non-auth-requiring routes can proceed without user if token is invalid
            request.state.user_id = None
            request.state.provider_tokens = MappingProxyType({})
        except HTTPException as e: # e.g. from _get_supabase()
            logger.error(f"{log_prefix} HTTPException during auth: {e.status_code} - {e.detail}")
            return JSONResponse(status_code=e.status_code, content={"error": e.detail})
        except Exception as e:
            logger.error(f"{log_prefix} Unexpected error during Supabase auth: {e}", exc_info=True)
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"error": "Internal server error during authentication"},
            )
        return await call_next(request)

    def _requires_auth(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        protected_paths = {
            "/api/settings": ["GET", "POST"],
            "/api_github": ["GET", "POST"], # Assuming typo, should be /api/github
            "/api/gitlab": ["GET", "POST"],
            "/api/billing": ["GET", "POST"],
            "/api/conversations": ["POST"], # Creating a conversation
        }
        # All specific conversation actions (/{sid}/...) require auth implicitly by needing a valid user context.
        # The check here can be simplified if AttachConversationMiddleware handles this aspect better.
        # For now, keeping original logic.
        if any(path.startswith(p_prefix) for p_prefix in ["/api/conversations/"]): # All sub-paths of /api/conversations/
            # GET /api/conversations/{id} might be public if token is in query, handled above.
            # This middleware's job is to establish user_id if token is valid.
            # The actual enforcement if user_id is None can be in endpoints or other middleware.
            # For now, let's say if it looks like a conversation path, we attempt auth.
             return True # Attempt auth to get user_id for these paths
        return path in protected_paths and method in protected_paths.get(path, [])


# ---------------------------------------------------------------------------
#  Conversation‑attachment middleware ( 그대로 유지, flow seems more robust now )
# ---------------------------------------------------------------------------
class AttachConversationMiddleware(SessionMiddlewareInterface, BaseHTTPMiddleware):
    """Attaches the conversation object to the request state if applicable."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"
        # logger.debug(f"{log_prefix} AttachConversationMiddleware: Processing request")

        response: Response | None = None # Define response here to ensure it's always available for return
        
        if not self._should_attach(request):
            # logger.debug(f"{log_prefix} AttachConversationMiddleware: Attachment not required. Skipping.")
            return await call_next(request)

        # sid = getattr(request.state, "sid", "N/A") # sid is set in _should_attach
        # logger.debug(f"{log_prefix} AttachConversationMiddleware: Will attempt attachment for SID={request.state.sid}")
        
        attachment_success = False
        try:
            attachment_success = await self._attach_conversation(request)
            
            # if not attachment_success:
            #     logger.warning(f"{log_prefix} AttachConversationMiddleware: Attach failed or conversation missing. Downstream may handle.")
            # else:
            #     logger.debug(f"{log_prefix} AttachConversationMiddleware: Successfully attached conversation.")
            
            response = await call_next(request) # Always call next handler

        except Exception as e:
            logger.error(f"{log_prefix} AttachConversationMiddleware: Exception during attach or call_next: {e}", exc_info=True)
            # Ensure a valid response is returned in case of an error before call_next or during it
            if not response: # if call_next itself raised and didn't return a response
                 response = JSONResponse(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    content={"error": "Internal server error in conversation attachment flow"},
                )
            raise # Re-raise if you want FastAPI's default error handling, or return response
        finally:
            if attachment_success and getattr(request.state, "conversation", None): # Only detach if successfully attached
                # logger.debug(f"{log_prefix} AttachConversationMiddleware: Detaching conversation post‑response.")
                await self._detach_session(request)
        
        return response


    def _should_attach(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        # log_prefix = f"[{method} {path}]" # For brevity

        if method == "OPTIONS": return False
        if not path.startswith("/api/conversations/"): return False

        parts = path.split("/")
        if len(parts) < 4 or parts[1:3] != ["api", "conversations"]: return False
        
        conversation_id = parts[3]
        if not conversation_id or "/" in conversation_id or conversation_id == "zip-directory": return False

        user_id = getattr(request.state, "user_id", None) # From SupabaseAuthMiddleware
        # if not user_id and method == "GET" and "user_id" in request.query_params: # Fallback (less secure)
        #     user_id = request.query_params.get("user_id")
        #     logger.warning(f"{log_prefix} _should_attach: using user_id from query param as fallback.")
            
        request.state.sid = conversation_id
        # request.state.attach_user_id = user_id # user_id from SupabaseAuthMiddleware is the source of truth
        
        # logger.debug(f"{log_prefix} _should_attach: Will attach SID={conversation_id}, UserID={user_id}")
        return True


    async def _attach_conversation(self, request: Request) -> bool:
        sid = getattr(request.state, "sid", None)
        user_id = getattr(request.state, "user_id", None) # Primary source of user_id
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path} SID={sid} UserID={user_id}]"

        if not sid:
            logger.error(f"{log_prefix} _attach_conversation called without SID.")
            return False
        
        # User ID is critical for scoped access to conversations.
        # If SupabaseAuthMiddleware didn't set a user_id (e.g., public route with invalid/no token),
        # then we shouldn't be able to attach a user-specific conversation.
        if not user_id:
            # logger.warning(f"{log_prefix} _attach_conversation: No authenticated user_id available. Cannot attach conversation.")
            return False # Or handle anonymous access if that's a feature

        try:
            cm_module = getattr(shared, "conversation_manager", None) # Check if module itself exists
            if not cm_module: # This should be shared.conversation_manager if it's an instance
                logger.error(f"{log_prefix} Conversation Manager (module/instance) not found in shared context.")
                return False

            # Assuming conversation_manager is an instance with the method:
            conversation = await cm_module.attach_to_conversation(sid, user_id=user_id)
            if not conversation:
                # logger.warning(f"{log_prefix} Conversation not found or access denied for user.")
                return False # Let downstream handle 404 if appropriate

            request.state.conversation = conversation
            # logger.debug(f"{log_prefix} Successfully attached conversation to request state.")
            return True

        except Exception as e:
            logger.error(f"{log_prefix} Error attaching conversation: {e}", exc_info=True)
            return False


    async def _detach_session(self, request: Request) -> None:
        conversation = getattr(request.state, "conversation", None)
        # path = request.url.path
        # method = request.method
        # sid = getattr(request.state, "sid", "N/A")
        # log_prefix = f"[{method} {path} SID={sid}]"

        if not conversation: return

        try:
            cm_module = getattr(shared, "conversation_manager", None)
            if cm_module:
                await cm_module.detach_from_conversation(conversation)
                # logger.debug(f"{log_prefix} Detached via manager.")
            # else: logger.error(f"{log_prefix} Conversation Manager not found during detach.")

        except Exception as e:
            # logger.error(f"{log_prefix} Error detaching conversation: {e}", exc_info=True)
            pass # Avoid raising error during cleanup
        finally:
            if hasattr(request.state, "conversation"):
                delattr(request.state, "conversation")