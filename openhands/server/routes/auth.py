# # FILE STATUS: COMPLETE
# # Path: openhands/server/routes/auth.py
# # Action: REPLACE
# # Changes: [Moved dependency function get_supabase_client_with_cookie_storage INTO this file from shared.py]

# import os
# import secrets
# import hashlib
# import base64
# from fastapi import APIRouter, Request, Depends, HTTPException, status, Response
# from fastapi.responses import RedirectResponse
# from urllib.parse import urlencode, quote
# from httpx import HTTPStatusError
# # Use official supabase-py async imports
# from supabase import AsyncClient, ClientOptions, acreate_client

# from openhands.core.logger import openhands_logger as logger
# # REMOVE import from shared: from openhands.server.shared import get_supabase_client_with_cookie_storage
# # Import the storage adapter directly
# from openhands.server.auth.storage import FastAPICookieStorage # Adjust import path if needed
# # Token Store import commented out
# # from openhands.server.auth.token_store import TokenStoreService

# # Config
# FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://localhost:5173').rstrip('/')
# GITHUB_CLIENT_ID = os.environ.get('GITHUB_CLIENT_ID', None)
# GITLAB_CLIENT_ID = os.environ.get('GITLAB_CLIENT_ID', None)
# PKCE_COOKIE_NAME = "sb_pkce_verifier"
# # Get Supabase creds directly from env for the dependency function
# SUPABASE_URL = os.environ.get("SUPABASE_URL")
# SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_SERVICE_KEY")

# router = APIRouter(prefix='/api/auth', tags=['Authentication'])

# # --- MOVED DEPENDENCY FUNCTION HERE ---
# async def get_supabase_client_with_cookie_storage(
#     request: Request,
#     response: Response,
# ) -> AsyncClient:
#     """
#     FastAPI dependency (defined locally in auth routes) to get a Supabase AsyncClient
#     initialized per-request with cookie storage adapter and PKCE flow type.
#     """
#     if not SUPABASE_URL or not SUPABASE_KEY:
#         logger.error("Missing Supabase URL or Key in environment for dependency creation.")
#         raise HTTPException(
#             status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
#             detail="Authentication service configuration error.",
#         )
#     try:
#         storage_adapter = FastAPICookieStorage(request, response)
#         client_options = ClientOptions(
#             flow_type="pkce",
#             storage=storage_adapter,
#             persist_session=True,
#             auto_refresh_token=True
#         )
#         # logger.debug("Initializing request-scoped Supabase client via auth route dependency.")
#         client = await acreate_client(SUPABASE_URL, SUPABASE_KEY, options=client_options)
#         return client
#     except Exception as e:
#         logger.error(f"Failed to create request-scoped Supabase client in auth route: {e}", exc_info=True)
#         raise HTTPException(
#             status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
#             detail="Failed to initialize authentication service.",
#         )
# # --- END MOVED DEPENDENCY FUNCTION ---


# # PKCE Helper Functions (Unchanged)
# def generate_pkce_codes() -> tuple[str, str]:
#     code_verifier = secrets.token_urlsafe(64)
#     hashed = hashlib.sha256(code_verifier.encode('utf-8')).digest()
#     code_challenge = base64.urlsafe_b64encode(hashed).rstrip(b'=').decode('utf-8')
#     return code_verifier, code_challenge

# @router.get("/login/{provider}", status_code=status.HTTP_307_TEMPORARY_REDIRECT, summary="Initiate OAuth Login with PKCE (Manual URL)")
# async def oauth_login(provider: str, request: Request, response: Response):
#     # This route now doesn't need the supabase client dependency itself
#     # It manually constructs the URL and sets the cookie
#     # --- Manual URL Construction & PKCE Cookie Set (Unchanged) ---
#     logger.info(f"Initiating OAuth login for provider: {provider} (Manual URL Construction)")
#     client_id = None; auth_url_base = None; scopes = ''
#     # ... (determine client_id, auth_url_base, scopes based on provider) ...
#     if provider == 'github':
#         client_id = GITHUB_CLIENT_ID
#         if not client_id: raise HTTPException(status_code=500, detail="Config error: Missing GitHub Client ID.")
#         auth_url_base = "https://github.com/login/oauth/authorize"
#         scopes = 'repo admin:repo_hook workflow read:user user:email'
#     elif provider == 'gitlab':
#         client_id = GITLAB_CLIENT_ID
#         if not client_id: raise HTTPException(status_code=500, detail="Config error: Missing GitLab Client ID.")
#         auth_url_base = "https://gitlab.com/oauth/authorize"
#         scopes = 'api read_user read_api read_repository write_repository'
#     else: raise HTTPException(status_code=400, detail="Unsupported provider")

#     scheme = request.headers.get('x-forwarded-proto', request.url.scheme)
#     host = request.headers.get('x-forwarded-host', request.url.netloc)
#     callback_path = f"/api/auth/callback/{provider}"
#     if (scheme == 'http' and host.endswith(':80')) or (scheme == 'https' and host.endswith(':443')): host = host.split(':')[0]
#     redirect_uri = f"{scheme}://{host}{callback_path}"
#     logger.info(f"Generated Redirect URI for {provider}: {redirect_uri}")

#     code_verifier, code_challenge = generate_pkce_codes()
#     logger.info(f"Generated PKCE codes. Verifier starts with: {code_verifier[:5]}...")
#     response.set_cookie(
#         key=PKCE_COOKIE_NAME, value=code_verifier, max_age=60 * 5, httponly=True,
#         samesite='lax', secure=scheme == 'https', path='/api/auth/callback/'
#     )
#     logger.info(f"Set PKCE verifier cookie '{PKCE_COOKIE_NAME}'")

#     state = secrets.token_urlsafe(16)
#     logger.warning(f"Generated state: {state}. Implement storage/verification!")

#     params = {'client_id': client_id, 'redirect_uri': redirect_uri, 'response_type': 'code', 'scope': scopes, 'state': state, 'code_challenge': code_challenge, 'code_challenge_method': 'S256'}
#     auth_url = f"{auth_url_base}?{urlencode(params)}"
#     logger.info(f"Constructed Auth URL with PKCE for {provider}: {auth_url_base}?client_id=...")
#     logger.info(f"Redirecting user to {provider} authorization endpoint.")

#     redirect_response = RedirectResponse(auth_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)
#     cookie_header = response.headers.get("set-cookie");
#     if cookie_header: redirect_response.headers["set-cookie"] = cookie_header
#     return redirect_response


# @router.get("/callback/{provider}", status_code=status.HTTP_307_TEMPORARY_REDIRECT, summary="Handle OAuth Callback")
# async def oauth_callback(
#     provider: str,
#     request: Request,
#     response: Response,
#     code: str | None = None,
#     state: str | None = None,
#     error: str | None = None,
#     error_description: str | None = None,
#     # Use the locally defined dependency function
#     supabase_client: AsyncClient = Depends(get_supabase_client_with_cookie_storage)
# ):
#     # --- Callback logic remains the same, using the injected supabase_client ---
#     logger.info(f"Received OAuth callback for provider: {provider}")
#     # --- TODO: Verify State ---
#     logger.warning(f"Received state: {state}. Implement state verification!")
#     # --- Handle Errors ---
#     if error or not code: # ... (error redirect) ...
#         err_msg = error_description or error or "Auth code missing or provider error"; logger.error(f"OAuth callback error from {provider}: {err_msg}"); error_params = urlencode({'error': 'oauth_error', 'error_description': quote(err_msg)}); return RedirectResponse(f"{FRONTEND_URL}/login?{error_params}")

#     # --- Retrieve PKCE Verifier Manually (Required by exchange call) ---
#     code_verifier = request.cookies.get(PKCE_COOKIE_NAME)
#     delete_cookie_args = {'key': PKCE_COOKIE_NAME, 'path': '/api/auth/callback/', 'secure': request.url.scheme == 'https', 'httponly': True, 'samesite': 'lax'}
#     if not code_verifier: # ... (handle missing verifier error redirect, attempt delete) ...
#         logger.error(f"PKCE code_verifier cookie ('{PKCE_COOKIE_NAME}') not found in callback for {provider}. Cannot exchange code."); error_params = urlencode({'error': 'pkce_error', 'error_description': 'Login session invalid/expired.'}); resp = RedirectResponse(f"{FRONTEND_URL}/login?{error_params}"); resp.delete_cookie(**delete_cookie_args); return resp # Attempt delete
#     logger.info(f"Retrieved PKCE verifier from cookie: {code_verifier[:5]}...")
#     response.delete_cookie(**delete_cookie_args); logger.info("Scheduled PKCE verifier cookie deletion.") # Clear cookie

#     try:
#         logger.info(f"Exchanging code for session via library for {provider}. Code: {code[:5]}...")
#         exchange_params = {"auth_code": code, "code_verifier": code_verifier}
#         logger.debug(f"Calling exchange_code_for_session with params: {exchange_params}")
#         session_response = await supabase_client.auth.exchange_code_for_session(exchange_params)
#         logger.info(f"Code exchange potentially successful for {provider}.")

#         # --- Extract Data (Unchanged) ---
#         user = getattr(session_response, 'user', None)
#         session = getattr(session_response, 'session', None)
#         if not user or not session: raise HTTPException(status_code=401, detail="Failed login (exchange).")
#         provider_token = getattr(session, 'provider_token', None)
#         if not provider_token: raise HTTPException(status_code=401, detail=f"Failed {provider} token.")
#         user_id_str = str(user.id)
#         logger.info(f"OAuth success for provider {provider}, user: {user_id_str}")

#         # --- Securely Store Provider Tokens (TODO - Unchanged) ---
#         logger.warning(f"TODO: Secure token storage skipped for user {user_id_str}, provider {provider}.")

#         # --- Redirect to Frontend ---
#         redirect_target = FRONTEND_URL
#         logger.info(f"Redirecting authenticated user {user_id_str} to {redirect_target}")
#         final_response = RedirectResponse(redirect_target, status_code=status.HTTP_307_TEMPORARY_REDIRECT)
#         delete_cookie_header = response.headers.get("set-cookie") # Transfer delete cookie header
#         if delete_cookie_header: final_response.headers["set-cookie"] = delete_cookie_header
#         return final_response

#     except Exception as e: # ... (error handling unchanged) ...
#         error_type = type(e).__name__; logger.error(f"{error_type} during Supabase code exchange for {provider}: {e}", exc_info=True)
#         if "invalid flow state" in str(e): logger.error("PERSISTENT 'invalid flow state'. Check client init (flow_type='pkce') and cookie storage.")
#         error_params = urlencode({'error': 'exchange_error', 'error_description': f'Login failed.'}); resp = RedirectResponse(f"{FRONTEND_URL}/login?{error_params}"); resp.delete_cookie(**delete_cookie_args); return resp