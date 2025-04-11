# FILE STATUS: COMPLETE
# Path: openhands/server/middleware.py
# Action: REPLACE
# Changes: [Fixed "_requires_auth" method signature and call site to include the 'request' object]

import asyncio
import traceback
import json # For logging JWT payload
import jwt # PyJWT library needed (add to requirements.txt)
from collections import defaultdict
from datetime import datetime, timedelta
from types import MappingProxyType
from typing import Callable, Mapping, Any # Mapping/Any might not be needed now
from urllib.parse import urlparse

from fastapi import Request, status, HTTPException # type: ignore
from fastapi.middleware.cors import CORSMiddleware # type: ignore
from fastapi.responses import JSONResponse # type: ignore
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint # type: ignore
from starlette.requests import Request as StarletteRequest # type: ignore
from starlette.responses import Response # type: ignore
from starlette.types import ASGIApp, Receive, Scope, Send # type: ignore
from pydantic import SecretStr, BaseModel # type: ignore

from supabase import AsyncClient # type: ignore
from gotrue.errors import AuthApiError # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.server import shared
from openhands.server.types import SessionMiddlewareInterface
from openhands.integrations.provider import ProviderToken, ProviderType, PROVIDER_TOKEN_TYPE
# REMOVE: token store import
# from openhands.server.auth.token_store import TokenStoreService # Placeholder


# --- Supabase Client Helper ---

async def _get_supabase() -> AsyncClient:
    """Gets the globally initialized Supabase client."""
    # Use the helper from shared which now initializes globally if needed
    from openhands.server.shared import get_supabase as get_global_supabase
    client = await get_global_supabase()
    if client is None:
        # This should ideally not happen if lifespan init works
        logger.error("_get_supabase (in middleware): Global Supabase client is None.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable.",
        )
    if not isinstance(client, AsyncClient): # Type check for safety
        logger.error(f"_get_supabase (in middleware): Incorrect global client type: {type(client)}.")
        raise HTTPException(status_code=500, detail="Internal auth config error.")
    return client


# --- Middleware Implementations ---

class LocalhostCORSMiddleware(CORSMiddleware):
    """Allows localhost/127.0.0.1 origins."""
    def __init__(self, app: ASGIApp, **kwargs) -> None:
        # Ensure allow_origins is passed correctly
        origins = kwargs.pop('allow_origins', [])
        super().__init__(app, allow_origins=origins, **kwargs)
        self._allow_origins = origins # Store for later check

    def is_allowed_origin(self, origin: str) -> bool:
        if origin:
            try:
                parsed = urlparse(origin)
                hostname = parsed.hostname or ''
                if hostname in ['localhost', '127.0.0.1']:
                    return True
            except ValueError:
                pass  # Ignore invalid origins
        # Check against explicitly allowed origins provided during init
        # Use parent logic for wildcard or specific domain checks
        return super().is_allowed_origin(origin)


class CacheControlMiddleware(BaseHTTPMiddleware):
    """Sets Cache-Control headers."""
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        path = request.url.path

        if path.startswith('/assets'):
            response.headers['Cache-Control'] = 'public, max-age=31536000, immutable'
        else:  # Default no-cache for API and HTML
            response.headers.setdefault('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0')
            response.headers.setdefault('Pragma', 'no-cache')
            response.headers.setdefault('Expires', '0')
        return response


class InMemoryRateLimiter:
    """Basic in-memory rate limiter."""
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
                logger.warning(f"Rate limit exceeded (sleep): {key}, count: {request_count}/{self.requests}")
                await asyncio.sleep(self.sleep_seconds)
                return True
            else:
                logger.warning(f"Rate limit exceeded (block - no sleep): {key}, count: {request_count}/{self.requests}")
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
            retry_after = str(max(1, self.rate_limiter.sleep_seconds)) if self.rate_limiter.sleep_seconds > 0 else "1"
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={'message': 'Too many requests'},
                headers={'Retry-After': retry_after}
            )
        return await call_next(request)

    def is_rate_limited_request(self, request: Request) -> bool:
        path = request.url.path
        if path.startswith(('/assets', '/favicon.ico')) or request.method == 'OPTIONS':
            return False
        return True


# --- Auth Middleware (Modified for Testing) ---

class SupabaseAuthMiddleware(BaseHTTPMiddleware):
    """Verifies Supabase JWT and logs info. Relies on frontend sending provider tokens."""
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        public_paths = ['/api/options/config'] # Add more if needed
        path = request.url.path

        # Allow public paths and OPTIONS requests
        if request.method == 'OPTIONS' or path in public_paths or path.startswith(('/assets', '/favicon.ico')):
            return await call_next(request)

        auth_header = request.headers.get('Authorization')

        # Handle missing token for protected paths
        if not auth_header or not auth_header.startswith('Bearer '):
            # --- FIX: Pass request object to _requires_auth ---
            if self._requires_auth(request):
            # --- END FIX ---
                logger.debug(f"Auth required, but no Bearer token for: {path}")
                return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={'error': 'Authentication required'})
            else: # Allow public API access without setting user state
                logger.debug(f"No token, public path: {path}")
                request.state.user_id = None
                request.state.provider_tokens = MappingProxyType({})
                return await call_next(request)

        token = auth_header.split(' ')[1]
        try:
            # --- Log the received JWT (for testing - REMOVE in production) ---
            logger.info(f"Received Supabase JWT: {token[:15]}...{token[-15:]}")
            try:
                decoded_payload = jwt.decode(token, options={"verify_signature": False, "verify_aud": False})
                logger.info(f"Decoded JWT Payload (NO VERIFICATION): {json.dumps(decoded_payload, indent=2)}")
                request.state.jwt_payload = decoded_payload
            except jwt.DecodeError as decode_error:
                logger.warning(f"Could not decode JWT for logging: {decode_error}")
                request.state.jwt_payload = None
            except Exception as log_e:
                 logger.error(f"Error during JWT logging: {log_e}")
                 request.state.jwt_payload = None
            # --- End JWT Logging ---

            # --- Verify JWT with Supabase ---
            from openhands.server.shared import get_supabase # Re-import helper
            supabase_client = await get_supabase()
            if not supabase_client:
                 raise HTTPException(status_code=503, detail="Auth service unavailable")

            response = await supabase_client.auth.get_user(token)
            user = response.user
            # --- End Verification ---

            if not user:
                logger.warning(f"Supabase token verification failed for token: {token[:10]}...")
                return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={'error': 'Invalid or expired token'})

            user_id = str(user.id)
            request.state.user_id = user_id
            logger.debug(f"Authenticated user via Supabase JWT: {user_id}, Path: {path}")

            # --- Read Provider Token from Header ---
            provider_tokens_map = {}
            github_token_header = request.headers.get('X-GitHub-Token')
            if github_token_header:
                logger.info(f"Middleware found X-GitHub-Token header for user {user_id}.")
                if github_token_header.strip():
                    provider_tokens_map[ProviderType.GITHUB] = ProviderToken(
                        token=SecretStr(github_token_header),
                        user_id=user_id
                    )
                else: logger.warning(f"X-GitHub-Token header was empty for user {user_id}.")

            # Add logic for X-GitLab-Token if needed

            request.state.provider_tokens = MappingProxyType(provider_tokens_map)
            log_token_presence = {p.value: (pt.token is not None) for p, pt in provider_tokens_map.items()}
            logger.debug(f"Populated request.state.provider_tokens from HEADERS: {log_token_presence}")

        except AuthApiError as e:
            logger.warning(f"Supabase Auth API error: {e}")
            return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={'error': f'Auth error: {getattr(e, "message", str(e))}'})
        except HTTPException as e: # Catch errors from get_supabase()
             return JSONResponse(status_code=e.status_code, content={'error': e.detail})
        except Exception as e:
            logger.error(f"Unexpected error during Supabase auth middleware: {e}", exc_info=True)
            return JSONResponse(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, content={'error': 'Internal server error during authentication'})

        return await call_next(request)

    # --- FIX: Add 'request: Request' parameter ---
    def _requires_auth(self, request: Request) -> bool:
    # --- END FIX ---
        """Checks if the path requires authentication."""
        path = request.url.path
        protected_prefixes = ['/api/conversations/', '/api/github', '/api/gitlab', '/api/settings', '/api/billing']
        # Assuming create conversation requires auth
        # --- FIX: Use 'request' object passed as argument ---
        if path == '/api/conversations' and request.method == 'POST':
             return True
        # --- END FIX ---
        return any(path.startswith(p) for p in protected_prefixes)


# --- Conversation Attachment Middleware ---
# Handles case where request.state.user_id might be None if verification failed in test mode
class AttachConversationMiddleware(SessionMiddlewareInterface, BaseHTTPMiddleware):
    """Attaches the conversation object to the request state if applicable."""
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        should_attach_result = self._should_attach(request)
        if not should_attach_result:
            return await call_next(request)

        # _should_attach sets request.state.sid and request.state.attach_user_id
        attach_error_response = await self._attach_conversation(request)
        if attach_error_response:
            # If attach failed (e.g., 404 Not Found, 500 Error), return the error response
            return attach_error_response

        # If attach succeeded, conversation is in request.state.conversation
        response = None
        try:
            # Process the actual request handler
            response = await call_next(request)
        finally:
            # Ensure detachment happens even if request handler raises exception
            if hasattr(request.state, 'conversation') and request.state.conversation:
                await self._detach_session(request)
            elif attach_error_response is None:  # Only log if attach didn't already fail
                sid = getattr(request.state, 'sid', 'N/A')
                # This warning might be noisy if requests hit non-existent conv IDs often
                # logger.warning(f"AttachConversationMiddleware: No conversation found in state to detach for SID {sid}.")
                pass

        return response

    def _should_attach(self, request: Request) -> bool:
        """Determines if the request path targets a specific conversation."""
        if request.method == 'OPTIONS':
            return False
        conversation_id = ''
        path = request.url.path
        if path.startswith('/api/conversations/'):
            parts = path.split('/')
            # Path: /api/conversations/{conversation_id}/...
            if len(parts) >= 4 and parts[1:3] == ['api', 'conversations']:
                conversation_id = parts[3]
                # Basic validation - ensure it's not empty or looks like a sub-path
                if not conversation_id or '/' in conversation_id:
                    # logger.warning(f"Invalid conversation ID extracted from path: {path}")
                    return False
            else:
                return False  # Malformed path
        else:
            return False  # Not a conversation-specific path

        # Get user_id (which might be None in test mode if verification failed)
        user_id = getattr(request.state, 'user_id', None)
        request.state.sid = conversation_id
        request.state.attach_user_id = user_id  # Store user_id (or None) for attach
        # logger.debug(f"AttachConversationMiddleware: Should attach check: SID={conversation_id}, UserID={user_id}")
        return True

    async def _attach_conversation(self, request: Request) -> JSONResponse | None:
        """Attaches conversation using sid and user_id from request state."""
        sid = getattr(request.state, 'sid', None)
        user_id = getattr(request.state, 'attach_user_id', None)  # Get stored user_id (can be None)

        if not sid:
            logger.error("AttachConversationMiddleware: _attach_conversation without SID.")
            return JSONResponse(status_code=500, content={'error': 'Internal error: Missing conv ID.'})

        try:
            conversation_manager = getattr(shared, 'conversation_manager', None)
            if not conversation_manager:
                logger.error("AttachConversationMiddleware: Conv Manager not initialized.")
                return JSONResponse(status_code=503, content={'error': 'Conv service unavailable.'})

            # Pass user_id (or None) to conversation manager
            conversation = await conversation_manager.attach_to_conversation(sid, user_id=user_id)

            if not conversation:
                if user_id:
                    logger.warning(f"AttachConversationMiddleware: Conv not found/access denied for SID={sid}, UserID={user_id}")
                else:
                    logger.warning(f"AttachConversationMiddleware: Conv not found for SID={sid} (UserID was None)")
                return JSONResponse(status_code=status.HTTP_404_NOT_FOUND, content={'error': 'Conversation not found or access denied.'})

            request.state.conversation = conversation
            logger.debug(f"AttachConversationMiddleware: Attached conv SID={sid}, UserID={user_id}")
            return None
        except Exception as e:
            logger.error(f"AttachConversationMiddleware: Error attaching conv SID={sid}, UserID={user_id}: {e}", exc_info=True)
            return JSONResponse(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, content={'error': 'Error attaching conversation.'})

    async def _detach_session(self, request: Request) -> None:
        """Detaches conversation using conversation object from request state."""
        conversation = getattr(request.state, 'conversation', None)
        if conversation:
            sid = getattr(conversation, 'sid', 'UNKNOWN_SID')
            try:
                conversation_manager = getattr(shared, 'conversation_manager', None)
                if conversation_manager:
                    await conversation_manager.detach_from_conversation(conversation)
                    logger.debug(f"AttachConversationMiddleware: Detached conv SID={sid}")
                else:
                    logger.error(f"AttachConversationMiddleware: Cannot detach SID={sid}, Conv Manager not found.")
                if hasattr(request.state, 'conversation'):
                    delattr(request.state, 'conversation')  # Clean up state
            except Exception as e:
                logger.error(f"AttachConversationMiddleware: Error detaching conv SID={sid}: {e}", exc_info=True)