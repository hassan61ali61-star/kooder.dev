It worked and got me the result that I expected, Let's go back to my project.
in my project I asked another model to do the task that make supabase extract the provider token but I don't know why I got errors and I don't get the ghtoken for this reason I'll give you the code and the answer that I got it from the model when I asked it to do the same and extract the provider.and I want you to adjust any file needs that to get the provider token to allow me to use it and I want you to also print the JWT in both if it possilbe ok. Please don't forget to print the JWT that recived in the backend.

model recommendations:-
'''
Based on your logs, the issue is clear: the GitHub/GitLab provider token is never being captured from the OAuth redirect. Let's implement a focused solution to fix this specific problem.
1. Create a dedicated auth-callback route
First, let's create a new route to handle the OAuth callback and capture the provider token:
tsx// src/routes/auth-callback.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '#/lib/supabaseClient';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('Processing authentication...');

  useEffect(() => {
    async function handleCallback() {
      try {
        // Extract provider token from hash fragment
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const providerToken = hashParams.get('provider_token');
        
        if (providerToken) {
          console.log('[AUTH-CALLBACK] Provider token captured:', providerToken);
          
          // Store provider token
          localStorage.setItem('github_provider_token', providerToken);
          console.log('[AUTH-CALLBACK] Provider token stored in localStorage');
          
          // Log token for verification
          console.log('[AUTH-CALLBACK] PROVIDER TOKEN:', providerToken);
        } else {
          console.warn('[AUTH-CALLBACK] No provider token found in URL');
        }
        
        // Complete Supabase auth session
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        
        // Redirect to home page
        setStatus('Authentication successful! Redirecting...');
        navigate('/', { replace: true });
        
      } catch (err) {
        console.error('[AUTH-CALLBACK] Authentication error:', err);
        setStatus(`Authentication failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    }
    
    handleCallback();
  }, [navigate]);
  
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-lg">{status}</p>
      </div>
    </div>
  );
}
2. Update auth-context.tsx to handle provider tokens
tsx// Add to your AuthContextType interface in auth-context.tsx
interface AuthContextType {
  // ... existing properties
  githubProviderToken: string | null; // Add this
}

// In your AuthProvider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // ... existing state
  const [githubProviderToken, setGithubProviderToken] = useState<string | null>(null);
  
  useEffect(() => {
    isMounted.current = true;
    console.log("[AuthProvider][TEST] useEffect: Mounting & Initializing.");

    // Try to load provider token from localStorage
    try {
      const storedToken = localStorage.getItem('github_provider_token');
      if (storedToken) {
        console.log("[AuthProvider][TEST] Found GitHub provider token in localStorage");
        setGithubProviderToken(storedToken);
      }
    } catch (e) {
      console.warn("[AuthProvider][TEST] Error accessing localStorage:", e);
    }

    // ... rest of your existing code
  }, [isLoading]);
  
  // Update your value object to include the token
  const value = useMemo<AuthContextType>(() => ({
    user,
    session,
    isLoading,
    githubProviderToken, // Add this
    signIn,
    signOut
  }), [user, session, isLoading, githubProviderToken]); // Add as dependency
  
  // Update signOut to clear provider token
  const signOut = async (): Promise<void> => {
    // ... existing code
    try {
      localStorage.removeItem('github_provider_token');
      setGithubProviderToken(null);
    } catch (e) {
      console.warn("[AuthProvider][TEST] Error removing provider token:", e);
    }
    // ... rest of existing signOut code
  };
  
  // ... rest of your component
}
3. Create a hook to send the provider token with API requests
tsx// src/hooks/use-github-token.ts
import { useEffect } from 'react';
import { useAuth } from '#/context/auth-context';
import { openHands } from '#/api/open-hands-axios';

export function useGithubToken() {
  const { githubProviderToken } = useAuth();
  
  useEffect(() => {
    if (githubProviderToken) {
      console.log("[useGithubToken] Setting X-GitHub-Token header");
      openHands.defaults.headers.common["X-GitHub-Token"] = githubProviderToken;
    } else {
      if (openHands.defaults.headers.common["X-GitHub-Token"]) {
        delete openHands.defaults.headers.common["X-GitHub-Token"];
      }
    }
    
    return () => {
      if (openHands.defaults.headers.common["X-GitHub-Token"]) {
        delete openHands.defaults.headers.common["X-GitHub-Token"];
      }
    };
  }, [githubProviderToken]);
}
4. Add the hook to your App or route components
tsx// src/routes/_oh/route.tsx (or similar high-level component)
import { useGithubToken } from '#/hooks/use-github-token';

export default function MainApp() {
  // Add this hook to ensure GitHub token is set for all API requests
  useGithubToken();
  
  // ... rest of your component
}
5. Update your backend middleware to accept the GitHub token from headers
You need to modify the GitHub API endpoint handler in your backend to check for the token in the request headers. The specific location would be in your request handling code for GitHub API endpoints, likely in auth.py or similar.
python# In your GitHub API endpoint handler (openhands/server/routes/github.py or similar)

# Look for the token in request headers first, then fall back to provider_tokens
github_token = request.headers.get('X-GitHub-Token')

if not github_token:
    # Fall back to existing provider_tokens logic
    provider_tokens = get_provider_tokens(request)
    if provider_tokens and ProviderType.GITHUB in provider_tokens:
        token = provider_tokens[ProviderType.GITHUB]
        github_token = token.token.get_secret_value() if token.token else None

if not github_token:
    # No token found in either source
    return JSONResponse(
        content='GitHub token required.',
        status_code=status.HTTP_401_UNAUTHORIZED,
    )

# Use github_token for your API calls...
6. Add the auth-callback route to your routing configuration
Make sure to add the auth-callback route to your routes configuration:
tsx// In your routes.ts or similar file
{
  path: '/auth-callback',
  element: <AuthCallback />
},
This approach:

Captures the GitHub provider token directly from the URL hash after OAuth login
Stores it in localStorage for persistence
Exposes it via the auth context
Automatically adds it to request headers for GitHub API calls
Configures the backend to look for the token in request headers

These changes don't modify the core authentication flow but enhance it to capture and use the GitHub provider token that gets returned in the OAuth redirect.
'''

<files>
frontend\src\context\auth-context.tsx:-
'''

'''

openhands\server\middleware.py:-
'''
# FILE STATUS: COMPLETE (FOR TEST)
# Path: openhands/server/middleware.py
# Action: REPLACE
# Changes: [Simplified _get_supabase to use global client. Middleware logs verification result but ALLOWS request to proceed for testing.]

import asyncio
import traceback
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
        super().__init__(app, **kwargs)

    def is_allowed_origin(self, origin: str) -> bool:
        if origin:
            try:
                parsed = urlparse(origin)
                hostname = parsed.hostname or ''
                if hostname in ['localhost', '127.0.0.1']:
                    return True
            except ValueError: pass # Ignore invalid origins
        # Use parent logic for other origins specified in allow_origins
        return super().is_allowed_origin(origin)


class CacheControlMiddleware(BaseHTTPMiddleware):
    """Sets Cache-Control headers."""
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        path = request.url.path

        if path.startswith('/assets'):
            response.headers['Cache-Control'] = 'public, max-age=31536000, immutable'
        else: # Default no-cache for API and HTML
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
    """Verifies Supabase JWT and logs result. Allows request through for testing."""
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        public_paths = ['/api/options/config'] # Example public path
        path = request.url.path

        # Allow public paths and OPTIONS requests
        if request.method == 'OPTIONS' or path in public_paths or path.startswith(('/assets', '/favicon.ico')):
            logger.debug(f"[TEST] Public path/OPTIONS request: {path}. Skipping auth check.")
            # Ensure state is still set for consistency downstream, even if empty/None
            request.state.user_id = None
            request.state.provider_tokens = MappingProxyType({})
            return await call_next(request)

        auth_header = request.headers.get('Authorization')
        request.state.user_id = None # Ensure state is reset before check
        request.state.provider_tokens = MappingProxyType({}) # Reset tokens

        # Handle missing token
        if not auth_header or not auth_header.startswith('Bearer '):
            logger.warning(f"[TEST] No Bearer token found for path: {path}.")
            # Allow through for testing, but log warning
            return await call_next(request)

        token = auth_header.split(' ')[1]
        logger.info(f"[TEST] Found Bearer token for path: {path}. Attempting verification...")
        logger.debug(f"[TEST] Token: {token[:10]}...{token[-5:]}") # Log redacted token

        try:
            # Verify JWT using the globally initialized client
            supabase_client = await _get_supabase() # Get global client

            response = await supabase_client.auth.get_user(token)
            user = response.user

            if user:
                user_id = str(user.id)
                request.state.user_id = user_id
                logger.info(f"[TEST] SUCCESS: Token verified for User ID: {user_id}")
                # Skip token fetching from DB for this test
                request.state.provider_tokens = MappingProxyType({}) # Keep empty for test
                logger.debug("[TEST] Skipping provider token fetch from DB.")
            else:
                logger.warning("[TEST] FAILURE: Token verification failed (user not found).")
                request.state.user_id = None # Ensure state reflects failure

        except AuthApiError as e:
            logger.warning(f"[TEST] FAILURE: Supabase Auth API error verifying token: {e}")
            # Set user_id to None explicitly on API error
            request.state.user_id = None
        except HTTPException as e:
             # Catch errors from _get_supabase (e.g., client not init)
             logger.error(f"[TEST] FAILURE: Middleware HTTP error during Supabase client fetch: {e.detail}")
             request.state.user_id = None
        except Exception as e:
            logger.error(f"[TEST] FAILURE: Unexpected error during token verification: {e}", exc_info=True)
            request.state.user_id = None

        # --- Allow request to proceed regardless of verification outcome ---
        logger.info("[TEST] Allowing request to proceed...")
        return await call_next(request)

    # _requires_auth not used in test, but kept for reference
    def _requires_auth(self, path: str) -> bool:
        protected_prefixes = ['/api/conversations/', '/api/github', '/api/gitlab', '/api/settings', '/api/billing']
        # Example: POST to /api/conversations might require auth
        # if path == '/api/conversations' and request.method == 'POST': return True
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
            elif attach_error_response is None: # Only log if attach didn't already fail
                 sid = getattr(request.state, 'sid', 'N/A')
                 # This warning might be noisy if requests hit non-existent conv IDs often
                 # logger.warning(f"AttachConversationMiddleware: No conversation found in state to detach for SID {sid}.")
                 pass

        return response # Return the response from the request handler

    def _should_attach(self, request: Request) -> bool:
        """Determines if the request path targets a specific conversation."""
        if request.method == 'OPTIONS': return False
        conversation_id = ''; path = request.url.path
        if path.startswith('/api/conversations/'):
            parts = path.split('/')
            # Path: /api/conversations/{conversation_id}/...
            if len(parts) >= 4 and parts[1:3] == ['api', 'conversations']:
                conversation_id = parts[3]
                # Basic validation - ensure it's not empty or looks like a sub-path
                if not conversation_id or '/' in conversation_id:
                    # logger.warning(f"Invalid conversation ID extracted from path: {path}")
                    return False
            else: return False # Malformed path
        else: return False # Not a conversation-specific path

        # Get user_id (which might be None in test mode if verification failed)
        user_id = getattr(request.state, 'user_id', None)
        request.state.sid = conversation_id
        request.state.attach_user_id = user_id # Store user_id (or None) for attach
        # logger.debug(f"AttachConversationMiddleware: Should attach check: SID={conversation_id}, UserID={user_id}")
        return True

    async def _attach_conversation(self, request: Request) -> JSONResponse | None:
        """Attaches conversation using sid and user_id from request state."""
        sid = getattr(request.state, 'sid', None)
        user_id = getattr(request.state, 'attach_user_id', None) # Get stored user_id (can be None)

        if not sid: logger.error("AttachConversationMiddleware: _attach_conversation without SID."); return JSONResponse(status_code=500, content={'error': 'Internal error: Missing conv ID.'})

        try:
            conversation_manager = getattr(shared, 'conversation_manager', None)
            if not conversation_manager: logger.error("AttachConversationMiddleware: Conv Manager not initialized."); return JSONResponse(status_code=503, content={'error': 'Conv service unavailable.'})

            # Pass user_id (or None) to conversation manager
            # attach_to_conversation should handle None user_id appropriately (e.g., skip permission check if None)
            conversation = await conversation_manager.attach_to_conversation(sid, user_id=user_id)

            if not conversation:
                if user_id: logger.warning(f"AttachConversationMiddleware: Conv not found/access denied for SID={sid}, UserID={user_id}")
                else: logger.warning(f"AttachConversationMiddleware: Conv not found for SID={sid} (UserID was None)")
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
                if conversation_manager: await conversation_manager.detach_from_conversation(conversation); logger.debug(f"AttachConversationMiddleware: Detached conv SID={sid}")
                else: logger.error(f"AttachConversationMiddleware: Cannot detach SID={sid}, Conv Manager not found.")
                if hasattr(request.state, 'conversation'): delattr(request.state, 'conversation') # Clean up state
            except Exception as e: logger.error(f"AttachConversationMiddleware: Error detaching conv SID={sid}: {e}", exc_info=True)
'''

openhands\server\shared.py:-
'''
# FILE STATUS: COMPLETE (FOR TEST)
# Path: openhands/server/shared.py
# Action: REPLACE
# Changes: [Reverted to simple global Supabase client initialization for middleware test.]

import os
import asyncio

import socketio # type: ignore
from dotenv import load_dotenv
# Use official supabase-py async imports
from supabase import AsyncClient, ClientOptions, acreate_client # type: ignore

from openhands.server.conversation_manager.conversation_manager import ConversationManager
from openhands.server.monitoring import MonitoringListener
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.settings.settings_store import SettingsStore
from openhands.core.config import load_app_config, AppConfig
from openhands.core.logger import openhands_logger as logger
from openhands.server.config.server_config import load_server_config, ServerConfig
from openhands.storage import get_file_store # type: ignore
from openhands.utils.import_utils import get_impl

load_dotenv()

# --- Configuration Loading ---
config: AppConfig = load_app_config()
server_config: ServerConfig = load_server_config()
file_store = get_file_store(config.file_store, config.file_store_path)
# Get Supabase credentials from environment for global init
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_SERVICE_KEY")

# --- Global Client Placeholder & Lock ---
supabase_client: AsyncClient | None = None
_init_lock = asyncio.Lock() # Lock to prevent race conditions during init

# --- Helper to GET client (will trigger global init if needed) ---
# This is what middleware will call
async def get_supabase() -> AsyncClient | None:
    """Gets the Supabase client, initializing it globally if necessary."""
    global supabase_client
    # Double-checked locking pattern
    if supabase_client is None:
        async with _init_lock:
            if supabase_client is None: # Check again inside lock
                logger.info("Supabase client is None, attempting global initialization...")
                await initialize_supabase_globally() # Call dedicated init func
    # if supabase_client: logger.debug("Returning existing global Supabase client.")
    # else: logger.warning("get_supabase returning None after init attempt.")
    return supabase_client

# --- Global Initialization Logic (Called by get_supabase or lifespan) ---
async def initialize_supabase_globally():
    """Initializes the global Supabase client instance (for testing middleware)."""
    global supabase_client
    if supabase_client is not None: # Already initialized by another coroutine?
        logger.debug("Global Supabase client already initialized, skipping.")
        return

    logger.info("Attempting to initialize global Supabase client...")
    if SUPABASE_URL and SUPABASE_KEY:
        try:
            # Initialize without specific flow_type or storage for basic get_user() verification
            client_options = ClientOptions()
            logger.info(f"Using ClientOptions (default) for global client.")
            temp_client = await asyncio.wait_for(
                acreate_client(SUPABASE_URL, SUPABASE_KEY, options=client_options),
                timeout=10.0 # Set a reasonable timeout
            )
            # Basic check to see if client seems valid
            if getattr(temp_client, 'auth', None):
                logger.info("Global async Supabase client initialized successfully.")
                supabase_client = temp_client # Assign to global variable ONLY on success
            else:
                logger.error("Supabase client initialized BUT 'auth' attribute missing!")
        except asyncio.TimeoutError:
            logger.error("Supabase client initialization timed out!")
        except Exception as e:
            logger.error(f"Failed to initialize global Supabase client: {e}", exc_info=True)
    else:
        missing = [v for v, k in [("SUPABASE_URL", SUPABASE_URL), ("SUPABASE_KEY", SUPABASE_KEY)] if not k]
        logger.error(f"Missing required Supabase env vars for global init: {', '.join(missing)}")

    status = "Initialized" if supabase_client else "Failed"
    logger.info(f"Global Supabase client initialization attempt complete. Status: {status}")


# --- initialize_shared_services (Calls global init trigger) ---
async def initialize_shared_services():
     """Initializes shared services, ensuring Supabase client is initialized globally."""
     logger.info("Initializing shared services...")
     await get_supabase() # This will trigger initialize_supabase_globally if needed
     # Initialize other global async services here if needed
     logger.info("Shared services initialization complete.")


# --- Socket.IO and other initializations (remain the same) ---
client_manager = None
redis_host = os.environ.get('REDIS_HOST')
if redis_host:
    logger.info(f"Using Redis client manager: {redis_host}")
    try:
        # Ensure socketio is imported if used here directly
        client_manager = socketio.AsyncRedisManager(
            f'redis://{redis_host}',
            redis_options={'password': os.environ.get('REDIS_PASSWORD')}
        )
    except Exception as e:
        logger.error(f"Failed Redis init: {e}", exc_info=True)
        client_manager = None
else:
    logger.info("Using default Socket.IO AsyncManager")

# Placeholder, actual instance created in listen.py
sio: socketio.AsyncServer | None = None

# Monitoring Listener
monitoring_listener = None
try:
    MonitoringListenerImpl = get_impl(MonitoringListener, server_config.monitoring_listener_class) # type: ignore[misc]
    monitoring_listener = MonitoringListenerImpl.get_instance(config)
except Exception as e:
    logger.error(f"Failed MonitoringListener init: {e}", exc_info=True)

# Conversation Manager
conversation_manager = None
try:
    ConversationManagerImpl = get_impl(ConversationManager, server_config.conversation_manager_class) # type: ignore[misc]
    conversation_manager = ConversationManagerImpl.get_instance(
        None, config, file_store, server_config, monitoring_listener # Pass None for sio initially
    )
except Exception as e:
    logger.error(f"Failed ConversationManager init: {e}", exc_info=True)

# Settings Store Implementation
SettingsStoreImpl = None
try:
    SettingsStoreImpl = get_impl(SettingsStore, server_config.settings_store_class) # type: ignore[misc]
except Exception as e:
    logger.error(f"Failed SettingsStore impl get: {e}", exc_info=True)

# Conversation Store Implementation
ConversationStoreImpl = None
try:
    ConversationStoreImpl = get_impl(ConversationStore, server_config.conversation_store_class) # type: ignore[misc]
except Exception as e:
    logger.error(f"Failed ConversationStore impl get: {e}", exc_info=True)
'''