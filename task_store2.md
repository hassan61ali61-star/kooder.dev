Now after I applied the updates that you will see in these files I got these logs what still I didn't adjuste it review the that I gave you before and the updated and the logs to detect the source of this problem.

I got these logs in backend:- ''' INFO: 172.18.0.1:47496 - "GET /api/options/config HTTP/1.1" 200 OK 17:48:07 - openhands:WARNING: middleware.py:290 - [GET /api/github/repositories] [Client: 172.18.0.1] Supabase Auth API error: invalid JWT: unable to parse or verify signature, token has invalid claims: token is expired 17:48:07 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [08488b72] GET /api/github/repositories completed INFO: 172.18.0.1:47480 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 401 Unauthorized 17:48:07 - openhands:WARNING: middleware.py:290 - [GET /api/settings] [Client: 172.18.0.1] Supabase Auth API error: invalid JWT: unable to parse or verify signature, token has invalid claims: token is expired 17:48:07 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [189e33af] GET /api/settings completed INFO: 172.18.0.1:47512 - "GET /api/settings HTTP/1.1" 401 Unauthorized 17:48:07 - openhands:WARNING: middleware.py:290 - [GET /api/github/installations] [Client: 172.18.0.1] Supabase Auth API error: invalid JWT: unable to parse or verify signature, token has invalid claims: token is expired 17:48:07 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [46e9eace] GET /api/github/installations completed INFO: 172.18.0.1:47524 - "GET /api/github/installations HTTP/1.1" 401 Unauthorized 17:48:07 - openhands:WARNING: middleware.py:290 - [GET /api/billing/credits] [Client: 172.18.0.1] Supabase Auth API error: invalid JWT: unable to parse or verify signature, token has invalid claims: token is expired 17:48:07 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [691c7f6f] GET /api/billing/credits completed INFO: 172.18.0.1:47486 - "GET /api/billing/credits HTTP/1.1" 401 Unauthorized 17:48:08 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [4a04f5d7] GET /api/github/repositories started 17:48:08 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [a28c4d93] GET /api/github/installations started 17:48:08 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [b602eb1a] GET /api/billing/credits started 17:48:08 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [95607ae1] GET /api/settings started 17:48:08 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [4a04f5d7] GET /api/github/repositories completed INFO: 172.18.0.1:47534 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request 17:48:09 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [b602eb1a] GET /api/billing/credits completed INFO: 172.18.0.1:47558 - "GET /api/billing/credits HTTP/1.1" 200 OK 17:48:09 - openhands:WARNING: middleware.py:290 - [GET /api/settings] [Client: 172.18.0.1] Supabase Auth API error: invalid JWT: unable to parse or verify signature, token has invalid claims: token is expired 17:48:09 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [95607ae1] GET /api/settings completed INFO: 172.18.0.1:47574 - "GET /api/settings HTTP/1.1" 401 Unauthorized 17:48:09 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [a28c4d93] GET /api/github/installations completed INFO: 172.18.0.1:47548 - "GET /api/github/installations HTTP/1.1" 200 OK 17:48:09 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [611c3c25] GET /api/github/repositories started 17:48:10 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [611c3c25] GET /api/github/repositories completed INFO: 172.18.0.1:47584 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request 17:48:12 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [d1ad9856] GET /api/github/repositories started 17:48:12 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [d1ad9856] GET /api/github/repositories completed INFO: 172.18.0.1:47600 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request 17:48:16 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [d4ba211d] GET /api/github/repositories started 17:48:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [d4ba211d] GET /api/github/repositories completed INFO: 172.18.0.1:40478 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request 17:48:23 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [62819282] GET /kooder-1.png started 17:48:23 - openhands:WARNING: middleware.py:199 - [GET /kooder-1.png] [Client: 172.18.0.1] Authorization header IS MISSING! 17:48:23 - openhands:WARNING: middleware.py:227 - [GET /kooder-1.png] [Client: 172.18.0.1] No valid Authorization header found. 17:48:23 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [62819282] GET /kooder-1.png completed INFO: 172.18.0.1:40484 - "GET /kooder-1.png HTTP/1.1" 200 OK 17:48:23 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [327e4754] GET /api/settings started 17:48:23 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [043afae8] GET /api/github/repositories started 17:48:23 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [77083e5d] GET /api/github/installations started 17:48:23 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [60ca1abd] GET /api/billing/credits started 17:48:23 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [8ae0cdaf] GET /kooder-1.png started 17:48:23 - openhands:WARNING: middleware.py:199 - [GET /kooder-1.png] [Client: 172.18.0.1] Authorization header IS MISSING! 17:48:23 - openhands:WARNING: middleware.py:227 - [GET /kooder-1.png] [Client: 172.18.0.1] No valid Authorization header found. 17:48:23 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [8ae0cdaf] GET /kooder-1.png completed INFO: 172.18.0.1:40518 - "GET /kooder-1.png HTTP/1.1" 200 OK 17:48:24 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [043afae8] GET /api/github/repositories completed INFO: 172.18.0.1:40498 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request 17:48:24 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [60ca1abd] GET /api/billing/credits completed INFO: 172.18.0.1:40504 - "GET /api/billing/credits HTTP/1.1" 200 OK 17:48:24 - openhands:ERROR: supabase_settings_store.py:91 - Supabase query returned None instead of a response object 17:48:24 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [327e4754] GET /api/settings completed INFO: 172.18.0.1:40492 - "GET /api/settings HTTP/1.1" 200 OK 17:48:24 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [77083e5d] GET /api/github/installations completed INFO: 172.18.0.1:40500 - "GET /api/github/installations HTTP/1.1" 200 OK 17:48:30 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [5b0ca8ee] GET /api/billing/credits started 17:48:30 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [cb44269d] GET /api/github/repositories started 17:48:31 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [5b0ca8ee] GET /api/billing/credits completed INFO: 172.18.0.1:38126 - "GET /api/billing/credits HTTP/1.1" 200 OK 17:48:31 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [cb44269d] GET /api/github/repositories completed INFO: 172.18.0.1:38128 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request 17:48:33 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [434f63bc] GET /api/github/repositories started 17:48:33 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [434f63bc] GET /api/github/repositories completed INFO: 172.18.0.1:38132 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request 17:48:34 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [aa17e41c] GET /api/options/config started 17:48:34 - openhands:WARNING: middleware.py:199 - [GET /api/options/config] [Client: 172.18.0.1] Authorization header IS MISSING! 17:48:34 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [aa17e41c] GET /api/options/config completed INFO: 172.18.0.1:38134 - "GET /api/options/config HTTP/1.1" 200 OK 17:48:34 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [9e7bf5ba] GET /api/options/config started 17:48:34 - openhands:WARNING: middleware.py:199 - [GET /api/options/config] [Client: 172.18.0.1] Authorization header IS MISSING! 17:48:34 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [9e7bf5ba] GET /api/options/config completed INFO: 172.18.0.1:38150 - "GET /api/options/config HTTP/1.1" 200 OK 17:48:34 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [a87b5f03] GET /api/billing/credits started 17:48:34 - openhands:WARNING: middleware.py:199 - [GET /api/billing/credits] [Client: 172.18.0.1] Authorization header IS MISSING! 17:48:34 - openhands:WARNING: middleware.py:227 - [GET /api/billing/credits] [Client: 172.18.0.1] No valid Authorization header found. 17:48:34 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [a87b5f03] GET /api/billing/credits completed INFO: 172.18.0.1:38156 - "GET /api/billing/credits HTTP/1.1" 401 Unauthorized 17:48:34 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [6d59f433] GET /api/billing/credits started 17:48:34 - openhands:WARNING: middleware.py:199 - [GET /api/billing/credits] [Client: 172.18.0.1] Authorization header IS MISSING! 17:48:34 - openhands:WARNING: middleware.py:227 - [GET /api/billing/credits] [Client: 172.18.0.1] No valid Authorization header found. 17:48:34 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [6d59f433] GET /api/billing/credits completed INFO: 172.18.0.1:38158 - "GET /api/billing/credits HTTP/1.1" 401 Unauthorized ''' frontend show me this message in the chat:- ''' Error loading user settings Error loading user settings ''' Console logs:- ''' hook.js:608 WebSocket connection error: Error: Error loading user settings at Gn.onpacket (route-BJ7e8BE0.js:2:62270) at B.emit (route-BJ7e8BE0.js:2:33470) at route-BJ7e8BE0.js:2:68170 hook.js:608 WS: Connection URL: https://kooder.dev overrideMethod @ hook.js:608 hook.js:608 WS: Origin: https://kooder.dev overrideMethod @ hook.js:608 2 usePromptEnhancer-B_JUAmYZ.js:1 SubmitButton hasText: false auth-context-yKEwI2nr.js:1 [AuthProvider] onAuthStateChange Event: SIGNED_IN Object auth-context-yKEwI2nr.js:1 [AuthProvider] Axios token header SET. usePromptEnhancer-B_JUAmYZ.js:1 SubmitButton hasText: false auth-context-yKEwI2nr.js:1 [AuthProvider] onAuthStateChange Event: SIGNED_IN Object auth-context-yKEwI2nr.js:1 [AuthProvider] Axios token header SET. 2 usePromptEnhancer-B_JUAmYZ.js:1 SubmitButton hasText: false 2 usePromptEnhancer-B_JUAmYZ.js:1 SubmitButton hasText: false auth-context-yKEwI2nr.js:1 [AuthProvider] onAuthStateChange Event: SIGNED_IN {provider_token: 'ya29.A0AS3H6NxS1_y8njMfV6YYN4twf7eYsqKyTpOkH2hjNJa…jwaCgYKAf4SARYSFQHGX2Mi-8o0rJnFR6BLAdR6EWYS7A0209', access_token: 'eyJhbGciOiJIUzI1NiIsImtpZCI6InhSSHZUWHV0dnBjZXhvbk…sc2V9.AhyRHFqQLJ3DPWx1viy_QSW1Fp4jFgIYs8dH50nvF80', expires_in: 3600, expires_at: 1756147740, refresh_token: 'xw3hytx24doz', …} auth-context-yKEwI2nr.js:1 [AuthProvider] Axios token header SET. usePromptEnhancer-B_JUAmYZ.js:1 SubmitButton hasText: false 2 usePromptEnhancer-B_JUAmYZ.js:1 SubmitButton hasText: false auth-context-yKEwI2nr.js:1 [AuthProvider] onAuthStateChange Event: SIGNED_IN {provider_token: 'ya29.A0AS3H6NxS1_y8njMfV6YYN4twf7eYsqKyTpOkH2hjNJa…jwaCgYKAf4SARYSFQHGX2Mi-8o0rJnFR6BLAdR6EWYS7A0209', access_token: 'eyJhbGciOiJIUzI1NiIsImtpZCI6InhSSHZUWHV0dnBjZXhvbk…sc2V9.AhyRHFqQLJ3DPWx1viy_QSW1Fp4jFgIYs8dH50nvF80', expires_in: 3600, expires_at: 1756147740, refresh_token: 'xw3hytx24doz', …} auth-context-yKEwI2nr.js:1 [AuthProvider] Axios token header SET. usePromptEnhancer-B_JUAmYZ.js:1 SubmitButton hasText: false ''' This row that is created in the database as json:- ''' [{"idx":0,"user_id":"e9af338a-c81b-4582-95de-8d6a33dd2924","installation_id":82743434,"account_login":null,"account_type":null,"created_at":"2025-08-25 17:49:10.69737+00","updated_at":"2025-08-25 17:49:10.69737+00"}] '''

# Backend
## openhands\storage\settings\supabase_settings_store.py:-
'''

'''
## openhands/server/auth.py:-
'''
# FILE STATUS: PARTIAL
# Path: openhands/server/auth.py
# Action: UPDATE
# Changes: [Focus get_github_token on reading header]

from fastapi import Request, HTTPException, status, Header
from pydantic import SecretStr
from typing import Optional
from types import MappingProxyType

from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderType, ProviderToken
from openhands.core.logger import openhands_logger as logger

def get_provider_tokens(request: Request) -> PROVIDER_TOKEN_TYPE:
    """Get provider tokens populated by middleware (from headers)."""
    # Middleware now populates this from X-Provider-Token headers
    tokens = getattr(request.state, 'provider_tokens', None)
    if tokens and not isinstance(tokens, MappingProxyType):
         logger.error(f"provider_tokens invalid type: {type(tokens)}")
         return MappingProxyType({})
    return tokens if tokens else MappingProxyType({})

def get_user_id(request: Request) -> str | None:
    """Get user ID from verified Supabase JWT."""
    user_id = getattr(request.state, 'user_id', None)
    return user_id

def get_token_for_provider(request: Request, provider: ProviderType) -> ProviderToken | None:
     """Gets a specific ProviderToken object populated by middleware."""
     provider_tokens = get_provider_tokens(request)
     return provider_tokens.get(provider)

def get_github_token(request: Request, x_github_token: Optional[str] = Header(None)) -> SecretStr | None:
    """Get GitHub token primarily from X-GitHub-Token header."""
    # 1. Check header provided by frontend interceptor
    if x_github_token and x_github_token.strip():
        logger.debug("GitHub token found in X-GitHub-Token header.")
        return SecretStr(x_github_token)

    # 2. Fallback check in request state (if middleware somehow still put it there)
    # This is less likely with the current middleware logic but safe to keep.
    github_provider_token = get_token_for_provider(request, ProviderType.GITHUB)
    if github_provider_token and github_provider_token.token and github_provider_token.token.get_secret_value():
        logger.debug("GitHub token found in request.state.provider_tokens (fallback).")
        return github_provider_token.token

    logger.debug("GitHub token not found in X-GitHub-Token header or state.")
    return None

async def require_user(request: Request) -> str: # ... keep implementation ...
    user_id = get_user_id(request); # ...
    if not user_id: raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return user_id
async def require_provider_tokens(request: Request) -> PROVIDER_TOKEN_TYPE: # ... keep implementation ...
    tokens = get_provider_tokens(request); # ...
    if not tokens: raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Provider token not available or account not linked.")
    return tokens
async def require_github_token(request: Request, x_github_token: Optional[str] = Header(None)) -> SecretStr: # ... keep implementation ...
    token = get_github_token(request, x_github_token); # ...
    if not token or not token.get_secret_value(): raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="GitHub token not available or invalid.")
    return token
# async def require_gitlab_token(request: Request) -> SecretStr: # ... keep implementation ...
#     token = get_gitlab_token(request); # ...
#     if not token or not token.get_secret_value(): raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="GitLab token not available or invalid.")
#     return token
'''
## openhands/server/routes/github.py:-
'''
# FILE STATUS: COMPLETE (P1)
# Path: openhands/server/routes/github.py
# Action: REPLACE

from fastapi import APIRouter, Depends, status, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from openhands.integrations.service_types import (
    AuthenticationError,
    Repository,
    SuggestedTask,
    UnknownException,
    GitService,
)
from openhands.server.auth import require_user
from openhands.core.logger import openhands_logger as logger
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.server.shared import get_supabase

app = APIRouter(prefix='/api/github')

# ──────────────────────────────────────────────────────────────────────────────
# Supabase mapping models
# ──────────────────────────────────────────────────────────────────────────────
SUPABASE_INSTALLATIONS_TABLE = "github_installations"

class BindInstallationBody(BaseModel):
    installation_id: int
    account_login: str | None = None
    account_type: str | None = None  # "User" | "Organization"
    # backward-compat with any old client:
    target_type: str | None = None



# ──────────────────────────────────────────────────────────────────────────────
# Dependency: GitHub service (App-mode; no user OAuth token required)
# ──────────────────────────────────────────────────────────────────────────────
async def get_github_service(
    user_id: str = Depends(require_user),
) -> GitService:
    try:
        # In P1, GithubServiceImpl operates in *App mode*: it mints installation tokens.
        service = GithubServiceImpl(
            user_id=user_id,
            token=None,  # no user provider token
        )
        return service
    except Exception as e:
        logger.error(f"Failed to init GithubServiceImpl for user {user_id}: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to initialize GitHub service."
        )


# ──────────────────────────────────────────────────────────────────────────────
# POST /api/github/installations/bind  → store mapping user_id <-> installation_id
# Call this after GitHub redirects back to your app (from the App install UI).
# ──────────────────────────────────────────────────────────────────────────────
@app.post('/installations/bind')
async def bind_installation(
    body: BindInstallationBody,
    user_id: str = Depends(require_user),
):
    if not body.installation_id:
        raise HTTPException(status_code=400, detail="installation_id is required")

    sb = await get_supabase()
    if not sb:
        raise HTTPException(status_code=503, detail="Supabase unavailable")

    try:
        # upsert to keep it idempotent
        resp = await (
            sb.table(SUPABASE_INSTALLATIONS_TABLE)
              .upsert(
                  {
                      "user_id": user_id,
                      "installation_id": body.installation_id,
                      "account_login": body.account_login,
                      "account_type": body.account_type or body.target_type,
                  },
                  on_conflict="user_id,installation_id"
              ).execute()
        )
        if getattr(resp, "error", None):
            logger.error(f"Supabase error upserting installation mapping: {resp.error}")
            raise HTTPException(status_code=500, detail="Failed to store installation mapping")
        return {"ok": True}
    except Exception as e:
        logger.error(f"Error binding installation: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to bind installation")


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/github/installations → read mapping for the current user
# (No user OAuth; we rely on our mapping)
# ──────────────────────────────────────────────────────────────────────────────
@app.get('/installations', response_model=list[int])
async def get_github_installation_ids(
    user_id: str = Depends(require_user),
):
    sb = await get_supabase()
    if not sb:
        raise HTTPException(status_code=503, detail="Supabase unavailable")

    try:
        resp = await (
            sb.table(SUPABASE_INSTALLATIONS_TABLE)
              .select("installation_id")
              .eq("user_id", user_id)
              .execute()
        )
        rows = (resp.data or []) if hasattr(resp, "data") else []
        return [int(r["installation_id"]) for r in rows if "installation_id" in r]
    except Exception as e:
        logger.error(f"Error reading installations for user {user_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to load installations")


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/github/repositories → requires installation_id; uses installation token
# ──────────────────────────────────────────────────────────────────────────────
@app.get('/repositories', response_model=list[Repository])
async def get_github_repositories(
    page: int = 1,
    per_page: int = 10,
    sort: str = 'pushed',
    installation_id: int | None = None,
    client: GitService = Depends(get_github_service),
):
    if not installation_id:
        raise HTTPException(status_code=400, detail="installation_id is required in P1")

    try:
        repos: list[Repository] = await client.get_repositories(
            page, per_page, sort, installation_id
        )
        return repos
    except AuthenticationError as e:
        logger.warning(f"GitHub auth error get_repositories: {e}")
        raise HTTPException(status_code=401, detail=str(e))
    except UnknownException as e:
        logger.error(f"GitHub unknown error get_repositories: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error get_repositories: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Unexpected error getting repositories.")


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/github/search/repositories → light server-side name filter over installed repos
# (We avoid global /search with user tokens; this is enough for P1 UX.)
# ──────────────────────────────────────────────────────────────────────────────
@app.get('/search/repositories', response_model=list[Repository])
async def search_github_repositories(
    query: str,
    per_page: int = 5,
    sort: str = 'stars',
    order: str = 'desc',
    installation_id: int | None = None,
    client: GitService = Depends(get_github_service),
):
    if not query or not query.strip():
        raise HTTPException(status_code=400, detail="Search query cannot be empty.")
    if not installation_id:
        raise HTTPException(status_code=400, detail="installation_id is required in P1")

    try:
        # fetch one page of repos then filter client-side by name
        repos: list[Repository] = await client.get_repositories(
            page=1, per_page=max(per_page, 10), sort='pushed', installation_id=installation_id
        )
        q = query.strip().lower()
        return [r for r in repos if q in (r.full_name or "").lower()][:per_page]
    except AuthenticationError as e:
        logger.warning(f"GitHub auth error search_repositories: {e}")
        raise HTTPException(status_code=401, detail=str(e))
    except UnknownException as e:
        logger.error(f"GitHub unknown error search_repositories: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error search_repositories: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Unexpected error searching repositories.")


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/github/suggested-tasks → optional; skip in strict P1
# (Return 501 to keep P1 minimal and scope-safe)
# ──────────────────────────────────────────────────────────────────────────────
@app.get('/suggested-tasks', response_model=list[SuggestedTask])
async def get_suggested_tasks():
    raise HTTPException(status_code=501, detail="Suggested tasks are disabled in P1")

'''
## openhands/integrations/github/github_service.py:-
'''
# FILE STATUS: COMPLETE (P1)
# Path: openhands/integrations/github/github_service.py
# Action: REPLACE

import os
import time
from typing import Any

import httpx
import jwt  # PyJWT
from pydantic import SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.integrations.service_types import (
    AuthenticationError,
    GitService,
    Repository,
    SuggestedTask,
    TaskType,
    UnknownException,
    User,
)
from openhands.utils.import_utils import get_impl

class GitHubService(GitService):
    BASE_URL = 'https://api.github.com'

    def __init__(
        self,
        user_id: str,
        external_auth_id: str | None = None,
        external_auth_token: SecretStr | None = None,
        token: SecretStr | None = None,  # unused in P1 (no user token)
        external_token_manager: bool = False,
    ):
        self.user_id = user_id
        # App credentials from env
        self.app_id = os.getenv("GITHUB_APP_ID")
        self.app_pk_pem = os.getenv("GITHUB_APP_PRIVATE_KEY")  # PEM string; may contain \n
        if not self.app_id or not self.app_pk_pem:
            raise RuntimeError("GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY are required for P1")

    # ──────────────────────────────────────────────────────────────────────
    # App auth helpers
    # ──────────────────────────────────────────────────────────────────────
    def _get_app_jwt(self) -> str:
        try:
            now = int(time.time())
            payload = {
                "iat": now - 60,
                "exp": now + (9 * 60),
                "iss": int(self.app_id),
            }
            pk = self.app_pk_pem.replace("\\n", "\n")
            token = jwt.encode(payload, pk, algorithm="RS256")
            return token if isinstance(token, str) else token.decode("utf-8")
        except Exception as e:
            logger.error(f"Failed to build GitHub App JWT: {e}", exc_info=True)
            raise AuthenticationError("GitHub App JWT build failed")

    async def _get_installation_token(self, installation_id: int) -> str:
        app_jwt = self._get_app_jwt()
        url = f"{self.BASE_URL}/app/installations/{installation_id}/access_tokens"
        try:
            async with httpx.AsyncClient() as client:
                r = await client.post(
                    url,
                    headers={
                        "Authorization": f"Bearer {app_jwt}",
                        "Accept": "application/vnd.github+json",
                    },
                )
                r.raise_for_status()
                data = r.json()
                return data["token"]
        except httpx.HTTPStatusError as e:
            logger.error(f"Failed to get installation token (id={installation_id}): {e.response.text}")
            raise AuthenticationError("Invalid GitHub App credentials or installation revoked")
        except Exception as e:
            logger.error(f"Error getting installation token: {e}", exc_info=True)
            raise UnknownException("Unknown error getting installation token")

    async def _headers_for_installation(self, installation_id: int) -> dict[str, str]:
        token = await self._get_installation_token(installation_id)
        return {
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
        }

    # ──────────────────────────────────────────────────────────────────────
    # GitService API (P1)
    # ──────────────────────────────────────────────────────────────────────
    async def get_user(self) -> User:
        # Not used in P1 (no user token). Return minimal stub so callers don't crash.
        return User(id=0, login="", avatar_url="", company=None, name=None, email=None)

    async def get_repositories(
        self, page: int, per_page: int, sort: str, installation_id: int | None
    ) -> list[Repository]:
        if not installation_id:
            raise AuthenticationError("installation_id is required")

        params = {"page": str(page), "per_page": str(per_page)}
        url = f"{self.BASE_URL}/installation/repositories"

        try:
            async with httpx.AsyncClient() as client:
                headers = await self._headers_for_installation(installation_id)
                r = await client.get(url, headers=headers, params=params)
                r.raise_for_status()
                data = r.json() or {}
                repos_json = data.get("repositories", [])

                # no 'Link' pagination header via this payload; GitHub embeds next via standard headers
                next_link = r.headers.get("Link", "")

                return [
                    Repository(
                        id=repo.get("id"),
                        full_name=repo.get("full_name"),
                        stargazers_count=repo.get("stargazers_count"),
                        link_header=next_link,
                    )
                    for repo in repos_json
                ]
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 401:
                raise AuthenticationError("Installation token rejected")
            logger.warning(f"Status error on GH API: {e}")
            raise UnknownException("Unknown error")
        except httpx.HTTPError as e:
            logger.warning(f"HTTP error on GH API: {e}")
            raise UnknownException("Unknown error")

    async def get_installation_ids(self) -> list[int]:
        # Not used in P1 (we read from our Supabase mapping in the route).
        return []

    async def search_repositories(
        self, query: str, per_page: int, sort: str, order: str
    ) -> list[Repository]:
        # Unused in P1; the route performs a lightweight filter over installed repos.
        return []

    async def execute_graphql_query(self, query: str, variables: dict[str, Any]) -> dict[str, Any]:
        # Not used in P1
        return {}

    async def get_suggested_tasks(self) -> list[SuggestedTask]:
        # Disabled in P1
        return []


github_service_cls = os.environ.get(
    'OPENHANDS_GITHUB_SERVICE_CLS',
    'openhands.integrations.github.github_service.GitHubService',
)
GithubServiceImpl = get_impl(GitHubService, github_service_cls)

'''

# Frontend
## frontend/src/api/open-hands-axios.ts:-
'''
/* FILE STATUS: REWRITE (2025-07-03)
 * Path: frontend/src/api/open-hands-axios.ts
 * Summary:
 *   • baseURL now respects VITE_BACKEND_BASE_URL or falls back to window.location.origin.
 *   • Automatic silent token-refresh & single-retry on 401.
 *   • Always injects fresh Supabase JWT + GitHub token per request.
 */

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { supabase } from '#/lib/supabaseClient';

// ──────────────────────────────────────────────────────────────────────────
// Axios instance
// ──────────────────────────────────────────────────────────────────────────
export const openHands = axios.create({
  baseURL:
    import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/+$/, '') ||
    window.location.origin,
  withCredentials: false, // we use bearer tokens, not cookies
});

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────
export function setAuthTokenHeader(token: string | null) {
  if (token) {
    openHands.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete openHands.defaults.headers.common.Authorization;
  }
}

export function removeAuthTokenHeader() {
  delete openHands.defaults.headers.common.Authorization;
}

// ──────────────────────────────────────────────────────────────────────────
// REQUEST interceptor – inject most-recent tokens
// ──────────────────────────────────────────────────────────────────────────
openHands.interceptors.request.use(async (config) => {
  // 1) Supabase JWT
  if (!config.headers?.Authorization) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) config.headers!.Authorization = `Bearer ${token}`;
  }

  // Do NOT send any GitHub provider token anymore.
  if (config.headers) delete (config.headers as any)['X-GitHub-Token'];

  return config;
});

// ──────────────────────────────────────────────────────────────────────────
// RESPONSE interceptor – single retry after silent refresh
// ──────────────────────────────────────────────────────────────────────────
let isRefreshing = false;
let refreshQueue: ((t?: string) => void)[] = [];

function queueRequest<T = any>(cb: (t?: string) => void) {
  refreshQueue.push(cb);
}

function runQueue(token?: string) {
  refreshQueue.forEach((cb) => cb(token));
  refreshQueue = [];
}

openHands.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalCfg = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalCfg._retry) {
      originalCfg._retry = true;

      if (isRefreshing) {
        // another request is already refreshing – wait
        return new Promise<AxiosResponse>((resolve) => {
          queueRequest((newToken) => {
            if (newToken) originalCfg.headers!.Authorization = `Bearer ${newToken}`;
            resolve(openHands(originalCfg));
          });
        });
      }

      // start refresh
      isRefreshing = true;

      try {
        const { data, error: refreshErr } = await supabase.auth.refreshSession();
        if (refreshErr || !data.session) throw refreshErr || new Error('refresh failed');

        const newToken = data.session.access_token;
        setAuthTokenHeader(newToken);

        // retry queued requests
        runQueue(newToken);
        return openHands(originalCfg);
      } catch (refreshError) {
        // refresh failed → force logout
        removeAuthTokenHeader();
        runQueue(); // flush queue with no token
        await supabase.auth.signOut();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // anything else
    return Promise.reject(error);
  },
);

'''
## frontend/src/api/open-hands.ts:-
'''
/* FILE STATUS: UPDATED
 * Path: frontend/src/api/open-hands.ts
 * Action: ADD AGENT CONFIGURATION METHODS
 * Changes: [Added agent configuration API methods]
 */
import {
  SaveFileSuccessResponse,
  FileUploadSuccessResponse,
  Feedback,
  FeedbackResponse,
  ErrorResponse,
  GetConfigResponse,
  GetVSCodeUrlResponse,
  Conversation,
  ResultSet,
  GetTrajectoryResponse,
  GitHubRepository,
  SuggestedTask,
} from "./open-hands.types";
import { openHands } from "./open-hands-axios";
import { ApiSettings, PostApiSettings } from "#/types/settings";
import {
  GetMultiAgentConfigResponse,
  PostMultiAgentConfig,
} from "#/types/agent-config";

class OpenHands {
  // === Options ===
  static async getModels(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/models");
    return data;
  }

  static async getAgents(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/agents");
    return data;
  }

  static async getSecurityAnalyzers(): Promise<string[]> {
    const { data } = await openHands.get<string[]>(
      "/api/options/security-analyzers",
    );
    return data;
  }

  static async getConfig(): Promise<GetConfigResponse> {
    const { data } = await openHands.get<GetConfigResponse>(
      "/api/options/config",
    );
    return data;
  }

  // === Conversation Files ===
  static async getFiles(
    conversationId: string,
    path?: string,
  ): Promise<string[]> {
    const url = `/api/conversations/${conversationId}/list-files`;
    const { data } = await openHands.get<string[]>(url, { params: { path } });
    return data;
  }

  static async getFile(conversationId: string, path: string): Promise<string> {
    const url = `/api/conversations/${conversationId}/select-file`;
    const { data } = await openHands.get<{ code: string }>(url, {
      params: { file: path },
    });
    return data.code;
  }

  static async saveFile(
    conversationId: string,
    path: string,
    content: string,
  ): Promise<SaveFileSuccessResponse> {
    const url = `/api/conversations/${conversationId}/save-file`;
    const { data } = await openHands.post<
      SaveFileSuccessResponse | ErrorResponse
    >(url, { filePath: path, content });
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  static async uploadFiles(
    conversationId: string,
    files: File[],
  ): Promise<FileUploadSuccessResponse> {
    const url = `/api/conversations/${conversationId}/upload-files`;
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const { data } = await openHands.post<
      FileUploadSuccessResponse | ErrorResponse
    >(url, formData);
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  // === Feedback ===
  static async submitFeedback(
    conversationId: string,
    feedback: Feedback,
  ): Promise<FeedbackResponse> {
    const url = `/api/conversations/${conversationId}/submit-feedback`;
    const { data } = await openHands.post<FeedbackResponse>(url, feedback);
    return data;
  }

  // === Workspace / Runtime ===
  static async getWorkspaceZip(conversationId: string): Promise<Blob> {
    const url = `/api/conversations/${conversationId}/zip-directory`;
    const response = await openHands.get(url, { responseType: "blob" });
    return response.data;
  }

  static async getVSCodeUrl(
    conversationId: string,
  ): Promise<GetVSCodeUrlResponse> {
    const { data } = await openHands.get<GetVSCodeUrlResponse>(
      `/api/conversations/${conversationId}/vscode-url`,
    );
    return data;
  }

  static async getRuntimeId(
    conversationId: string,
  ): Promise<{ runtime_id: string }> {
    const { data } = await openHands.get<{ runtime_id: string }>(
      `/api/conversations/${conversationId}/config`,
    );
    return data;
  }

  static async getTrajectory(
    conversationId: string,
  ): Promise<GetTrajectoryResponse> {
    const { data } = await openHands.get<GetTrajectoryResponse>(
      `/api/conversations/${conversationId}/trajectory`,
    );
    return data;
  }

  // === Conversation Management ===
  static async getUserConversations(): Promise<Conversation[]> {
    const { data } = await openHands.get<ResultSet<Conversation>>(
      "/api/conversations?limit=9",
    );
    return data.results;
  }

  static async deleteUserConversation(conversationId: string): Promise<void> {
    await openHands.delete(`/api/conversations/${conversationId}`);
  }

  static async updateUserConversation(
    conversationId: string,
    conversation: Partial<Omit<Conversation, "conversation_id">>,
  ): Promise<void> {
    await openHands.patch(`/api/conversations/${conversationId}`, conversation);
  }

  static async createConversation(
    selectedRepository?: string,
    initialUserMsg?: string,
    imageUrls?: string[],
    replayJson?: string,
  ): Promise<Conversation> {
    const body = {
      selected_repository: selectedRepository,
      selected_branch: undefined,
      initial_user_msg: initialUserMsg,
      image_urls: imageUrls,
      replay_json: replayJson,
    };
    const { data } = await openHands.post<Conversation>(
      "/api/conversations",
      body,
    );
    return data;
  }

  static async getConversation(
    conversationId: string,
  ): Promise<Conversation | null> {
    const { data } = await openHands.get<Conversation | null>(
      `/api/conversations/${conversationId}`,
    );
    return data;
  }

  // === Settings ===
  static async getSettings(): Promise<ApiSettings> {
    const { data } = await openHands.get<ApiSettings>("/api/settings");
    return data;
  }

  static async saveSettings(
    settings: Partial<PostApiSettings>,
  ): Promise<boolean> {
    const response = await openHands.post("/api/settings", settings);
    return response.status === 200;
  }

  // === Agent Configuration ===
  static async getAgentConfig(): Promise<GetMultiAgentConfigResponse> {
    const { data } =
      await openHands.get<GetMultiAgentConfigResponse>("/api/agent-config");
    return data;
  }

  static async updateAgentConfig(config: PostMultiAgentConfig): Promise<void> {
    await openHands.post("/api/agent-config", config);
  }

  static async validateAgentConfig(): Promise<{
    valid: boolean;
    missing_api_keys: string[];
    providers_status: Record<
      string,
      {
        required: boolean;
        configured: boolean;
        agents_affected: string[];
      }
    >;
    configuration_mode: string;
    message: string;
  }> {
    const { data } = await openHands.get("/api/agent-config/validate");
    return data;
  }

  static async getAgentMetadata(): Promise<{
    agents: string[];
    metadata: Record<string, any>;
  }> {
    const { data } = await openHands.get<{
      agents: string[];
      metadata: Record<string, any>;
    }>("/api/agent-metadata");
    return data;
  }

  // === Prompt Enhancement ===
  static async enhancePrompt(message: string): Promise<Response> {
    const response = await fetch("/api/enhance-prompt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response;
  }

  // === Billing ===
  static async createCheckoutSession(amount: number): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-checkout-session",
      { amount },
    );
    return data.redirect_url;
  }

  static async createBillingSessionResponse(): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-customer-setup-session",
    );
    return data.redirect_url;
  }

  static async getBalance(): Promise<string> {
    const { data } = await openHands.get<{ credits: string }>(
      "/api/billing/credits",
    );
    return data.credits;
  }

  // === GitHub API ===
  static async getGitHubUserInstallationIds(): Promise<number[]> {
    const response = await openHands.get<number[]>("/api/github/installations");
    return response.data;
  }

  static async searchGitHubRepositories(
    query: string,
    per_page = 5,
    installation_id: number,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/search/repositories",
      { params: { query, per_page, installation_id } } // 👈 add installation_id
    );
    return response.data;
  }

  static async bindGitHubInstallation(payload: {
    installation_id: number;
    account_login?: string;
    account_type?: "User" | "Organization";
  }): Promise<{ ok: boolean }> {
    const { data } = await openHands.post<{ ok: boolean }>(
      "/api/github/installations/bind",
      payload,
    );
    return data;
  }

  static async getGitHubRepositories(
    page = 1,
    per_page = 10,
    sort = "pushed",
    installation_id?: number,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/repositories",
      {
        params: { page, per_page, sort, installation_id },
      },
    );
    return response.data;
  }

  static async getSuggestedGitHubTasks(): Promise<SuggestedTask[]> {
    const response = await openHands.get<SuggestedTask[]>(
      "/api/github/suggested-tasks",
    );
    return response.data;
  }
}

export default OpenHands;

'''
## frontend/src/api/github.ts:-
'''
import { extractNextPageFromLink } from "#/utils/extract-next-page-from-link";
import { openHands } from "./open-hands-axios";
import type { GitHubRepository } from "./open-hands.types"; // ✅ add this import

// App installation scoped repos (already OK)
export const retrieveGitHubAppRepositories = async (
  installationIndex: number,
  installations: number[],
  page = 1,
  per_page = 30,
) => {
  const installationId = installations[installationIndex];
  const response = await openHands.get<GitHubRepository[]>(
    "/api/github/repositories",
    {
      params: {
        sort: "pushed",
        page,
        per_page,
        installation_id: installationId,
      },
    },
  );

  const link =
    response.data.length > 0 && response.data[0].link_header
      ? response.data[0].link_header
      : "";
  const nextPage = extractNextPageFromLink(link);

  let nextInstallation: number | null;
  if (nextPage) nextInstallation = installationIndex;
  else if (installationIndex + 1 < installations.length)
    nextInstallation = installationIndex + 1;
  else nextInstallation = null;

  return { data: response.data, nextPage, installationIndex: nextInstallation };
};

// ❌ Old (no installation_id) -> ✅ New (requires installationId)
export const retrieveGitHubUserRepositories = async (
  installationId: number,
  page = 1,
  per_page = 30,
) => {
  const response = await openHands.get<GitHubRepository[]>(
    "/api/github/repositories",
    {
      params: {
        sort: "pushed",
        page,
        per_page,
        installation_id: installationId,
      },
    },
  );

  const link =
    response.data.length > 0 && response.data[0].link_header
      ? response.data[0].link_header
      : "";
  const nextPage = extractNextPageFromLink(link);
  return { data: response.data, nextPage };
};

'''
## frontend/src/components/features/github/github-repositories-suggestion-box.tsx:-
'''
import React from "react";
import { useTranslation } from "react-i18next";
import { User } from "@supabase/supabase-js";
import { useNavigate } from "react-router";
import { useConfig } from "#/hooks/query/use-config";
import OpenHands from "#/api/open-hands";
import { I18nKey } from "#/i18n/declaration";
import { SuggestionBox } from "#/components/features/suggestions/suggestion-box";
import { GitHubRepositorySelector } from "./github-repo-selector";
import { useSearchRepositories } from "#/hooks/query/use-search-repositories";
import { useUserRepositories } from "#/hooks/query/use-user-repositories";
import { sanitizeQuery } from "#/utils/sanitize-query";
import { useDebounce } from "#/hooks/use-debounce";
import { BrandButton } from "../settings/brand-button";

interface GitHubRepositoriesSuggestionBoxProps {
  handleSubmit: () => void;
  user: User | null;
}

export function GitHubRepositoriesSuggestionBox({
  handleSubmit,
  user,
}: GitHubRepositoriesSuggestionBoxProps) {
  const { data: config } = useConfig();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const isLoggedIn = !!user;

  // Track installations and a selected installation id
  const [installationIds, setInstallationIds] = React.useState<number[]>([]);
  const [selectedInstallationId, setSelectedInstallationId] =
    React.useState<number | null>(null);
  const hasInstallations = installationIds.length > 0;

  // Fetch installation IDs for the signed-in user
  React.useEffect(() => {
    if (!isLoggedIn) {
      setInstallationIds([]);
      setSelectedInstallationId(null);
      return;
    }
    (async () => {
      try {
        const ids = await OpenHands.getGitHubUserInstallationIds();
        const list = Array.isArray(ids) ? ids : [];
        setInstallationIds(list);
        // auto-select if there is exactly one installation
        if (list.length === 1) setSelectedInstallationId(list[0]);
      } catch {
        setInstallationIds([]);
        setSelectedInstallationId(null);
      }
    })();
  }, [isLoggedIn]);

  // Load repos for the chosen installation (P1 requires installation_id)
  const { data: userRepositoriesPages } = useUserRepositories(
    selectedInstallationId
  );
  const userRepositories =
    userRepositoriesPages?.pages?.flatMap((page: any) => page.data) || [];

  // Search within the chosen installation
  const { data: searchedRepos } = useSearchRepositories(
    sanitizeQuery(debouncedSearchQuery),
    selectedInstallationId
  );

  const handleConnectToGitHub = () => {
    navigate("/login");
  };

  const renderInstallationSelector = () => {
    if (!hasInstallations || installationIds.length <= 1) return null;

    return (
      <div className="mb-3">
        <label
          htmlFor="gh-installation-select"
          className="block text-xs font-medium text-gray-400"
        >
          {t(I18nKey.GITHUB$YOUR_REPOS)} – Select installation
        </label>
        <select
          id="gh-installation-select"
          className="mt-1 w-full rounded-md border border-gray-700 bg-neutral-900 px-3 py-2 text-sm text-white"
          value={selectedInstallationId ?? ""}
          onChange={(e) =>
            setSelectedInstallationId(
              e.target.value ? Number(e.target.value) : null
            )
          }
        >
          <option value="">{t(I18nKey.LANDING$SELECT_REPO)}</option>
          {installationIds.map((id) => (
            <option key={id} value={id}>
              Installation #{id}
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <SuggestionBox
      title={t(I18nKey.LANDING$OPEN_REPO)}
      content={
        isLoggedIn && hasInstallations ? (
          <div className="w-full">
            {renderInstallationSelector()}
            {selectedInstallationId ? (
              <GitHubRepositorySelector
                onInputChange={setSearchQuery}
                onSelect={handleSubmit}
                publicRepositories={searchedRepos || []}
                userRepositories={userRepositories}
              />
            ) : (
              <div className="text-sm text-gray-500">
                Please select an installation to view repositories.
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center">
            {/* If logged in but no installation -> send to GitHub App install */}
            {isLoggedIn ? (
              <a
                className="w-full"
                href={`https://github.com/apps/${config?.APP_SLUG}/installations/new`}
                target="_blank"
                rel="noreferrer noopener"
              >
                <BrandButton
                  type="button"
                  variant="secondary"
                  className="h-8 w-full"
                >
                  Install GitHub App (select repos)
                </BrandButton>
              </a>
            ) : (
              <BrandButton
                type="button"
                variant="secondary"
                onClick={handleConnectToGitHub}
                className="h-8 w-full"
              >
                {t(I18nKey.CONNECT_TO_GITHUB_MODAL$CONNECT)}
              </BrandButton>
            )}
          </div>
        )
      }
    />
  );
}

'''
## frontend/src/components/features/github/github-repo-selector.tsx:-
'''
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Autocomplete,
  AutocompleteItem,
  AutocompleteSection,
} from "@heroui/react";
import { useDispatch } from "react-redux";
import posthog from "posthog-js";
import { I18nKey } from "#/i18n/declaration";
import { setSelectedRepository } from "#/state/initial-query-slice";
import { useConfig } from "#/hooks/query/use-config";
import { sanitizeQuery } from "#/utils/sanitize-query";

interface GitHubRepositorySelectorProps {
  onInputChange: (value: string) => void;
  onSelect: () => void;
  userRepositories: GitHubRepository[];
  publicRepositories: GitHubRepository[];
}
 
export function GitHubRepositorySelector({
  onInputChange,
  onSelect,
  userRepositories,
  publicRepositories,
}: GitHubRepositorySelectorProps) {
  const { t } = useTranslation();
  const { data: config } = useConfig();
  const [selectedKey, setSelectedKey] = React.useState<string | null>(null);

  const allRepositories: GitHubRepository[] = [
    ...publicRepositories.filter(
      (repo) => !userRepositories.find((r) => r.id === repo.id),
    ),
    ...userRepositories,
  ];

  const dispatch = useDispatch();

  const handleRepoSelection = (id: string | null) => {
    const repo = allRepositories.find((r) => r.id.toString() === id);
    if (repo) {
      dispatch(setSelectedRepository(repo.full_name));
      posthog.capture("repository_selected");
      onSelect();
      setSelectedKey(id);
    }
  };

  const handleClearSelection = () => {
    dispatch(setSelectedRepository(null));
  };

  const emptyContent = t(I18nKey.GITHUB$NO_RESULTS);

  return (
    <Autocomplete
      data-testid="github-repo-selector"
      name="repo"
      aria-label="GitHub Repository"
      placeholder={t(I18nKey.LANDING$SELECT_REPO)}
      className="max-w-md" // Add this to limit width
      isVirtualized={false}
      selectedKey={selectedKey}
      inputProps={{
        classNames: {
          inputWrapper: "bg-secondary border-0 !h-8 text-sm rounded-full min-h-0 max-w-md",
          input: "text-foreground placeholder:text-muted-foreground h-full",
        },
      }}
      onSelectionChange={(id) => handleRepoSelection(id?.toString() ?? null)}
      onInputChange={onInputChange}
      clearButtonProps={{ onPress: handleClearSelection }}
      listboxProps={{
        emptyContent,
      }}
      defaultFilter={(textValue, inputValue) =>
        !inputValue ||
        sanitizeQuery(textValue).includes(sanitizeQuery(inputValue))
      }
    >
      {config?.APP_MODE === "saas" &&
        config?.APP_SLUG &&
        ((
          <AutocompleteItem key="install">
            <a
              href={`https://github.com/apps/${config.APP_SLUG}/installations/new`}
              target="_blank"
              rel="noreferrer noopener"
              onClick={(e) => e.stopPropagation()}
            >
              {t(I18nKey.GITHUB$ADD_MORE_REPOS)}
            </a>
          </AutocompleteItem> // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ) as any)}
      {userRepositories.length > 0 && (
        <AutocompleteSection showDivider title={t(I18nKey.GITHUB$YOUR_REPOS)}>
          {userRepositories.map((repo) => (
            <AutocompleteItem
              data-testid="github-repo-item"
              key={repo.id}
              className="data-[selected=true]:bg-accent"
              textValue={repo.full_name}
            >
              {repo.full_name}
            </AutocompleteItem>
          ))}
        </AutocompleteSection>
      )}
      {publicRepositories.length > 0 && (
        <AutocompleteSection showDivider title={t(I18nKey.GITHUB$PUBLIC_REPOS)}>
          {publicRepositories.map((repo) => (
            <AutocompleteItem
              data-testid="github-repo-item"
              key={repo.id}
              className="data-[selected=true]:bg-accent"
              textValue={repo.full_name}
            >
              {repo.full_name}
              <span className="ml-1 text-muted-foreground">
                ({repo.stargazers_count || 0}⭐)
              </span>
            </AutocompleteItem>
          ))}
        </AutocompleteSection>
      )}
    </Autocomplete>
  );
}
'''
## frontend/src/context/auth-context.tsx:-
'''
/* FILE STATUS: UPDATE
 * Path: frontend/src/context/auth-context.tsx
 * Action: UPDATE
 * Changes: [Added 'read:org' to GitHub scopes to potentially help with listing installations]
 */
import React, { createContext, useContext, useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Session, User, Provider } from '@supabase/supabase-js';
import { supabase } from '#/lib/supabaseClient';
import { setAuthTokenHeader, removeAuthTokenHeader } from '#/api/open-hands-axios';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  githubProviderToken: string | null;
  isLoading: boolean;
  signIn: (provider: Provider, options?: { redirectTo?: string; scopes?: string }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [githubProviderToken] = useState<string | null>(null); // legacy, keep surface stable
  const [isLoading, setIsLoading] = useState(true);
  const isMounted = useRef(true);

  useEffect(() => {
    // No provider token storage anymore
  }, []);

  useEffect(() => {
    isMounted.current = true;
    console.log("[AuthProvider] useEffect for onAuthStateChange mounting.");

    const { data: authListener } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (!isMounted.current) {
        console.log("[AuthProvider] onAuthStateChange: Unmounted, skipping update.");
        return;
      }
      console.log(`[AuthProvider] onAuthStateChange Event: ${event}`, currentSession);
      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.access_token) {
        setAuthTokenHeader(currentSession.access_token);
        console.log("[AuthProvider] Axios token header SET.");
        // Ignore provider_token; we rely on GitHub App installations only.
      } else { 
        removeAuthTokenHeader();
        console.log("[AuthProvider] Axios token header REMOVED.");
        // No provider token to clear
      }
      if (isLoading) {
           console.log("[AuthProvider] Initial auth state processed by listener. Setting isLoading to false.");
           setIsLoading(false);
      }
    });
    
    return () => {
      isMounted.current = false;
      console.log("[AuthProvider] Cleanup: Unsubscribing auth listener.");
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, [isLoading]);

  const signIn = useCallback(async (provider: Provider, options?: { redirectTo?: string; scopes?: string }): Promise<void> => {
    console.log(`[AuthProvider] signIn called for provider: ${provider}`);
    setIsLoading(true);

    const defaultScopes: Record<string, string> = {
        // identity only – no repo, no org scopes
        github: 'read:user user:email',
        gitlab: 'read_user'
    };
    const redirectUrl = options?.redirectTo || `${window.location.origin}/auth/callback`;
    console.log(`[AuthProvider] Using redirect URL: ${redirectUrl}`);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
          scopes: options?.scopes || defaultScopes[provider as keyof typeof defaultScopes] || '',
        },
      });
      if (error) {
        console.error(`[AuthProvider] Supabase signInWithOAuth error for ${provider}:`, error);
        setIsLoading(false);
        throw error;
      }
    } catch(err) {
        setIsLoading(false);
        console.error("[AuthProvider] Unexpected error during signIn initiation:", err);
        throw err;
    }
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    console.log("[AuthProvider] signOut called.");
    setIsLoading(true);
    removeAuthTokenHeader();
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("[AuthProvider] Supabase signOut error:", error);
        setIsLoading(false);
        throw error;
      }
      console.log("[AuthProvider] Supabase signOut successful. Listener will update state.");
    } catch (error) {
      console.error("[AuthProvider] Unexpected Sign-out Error:", error);
      setIsLoading(false);
      throw error;
    }
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    user,
    session,
    githubProviderToken,
    isLoading,
    signIn,
    signOut
  }), [user, session, githubProviderToken, isLoading, signIn, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
'''
## frontend/src/hooks/query/use-app-installations.ts:-
'''
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/query/use-app-installations.ts
 * Action: UPDATE
 * Changes: [Updated useAuth import path][Changed isAuthenticated check to user check]
 */

import { useQuery } from "@tanstack/react-query";
import { useConfig } from "./use-config";
import OpenHands from "#/api/open-hands";
import { useAuth } from "#/context/auth-context";

export const useAppInstallations = () => {
  const { data: config } = useConfig();
  const { user } = useAuth();

  // Authentication check
  const isAuthenticated = !!user;

  return useQuery({
    queryKey: ["installations", isAuthenticated, config?.GITHUB_CLIENT_ID],
    queryFn: OpenHands.getGitHubUserInstallationIds,
    enabled:
      isAuthenticated &&
      !!config?.GITHUB_CLIENT_ID &&
      config?.APP_MODE === "saas",
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
  });
};

'''
## frontend/src/hooks/query/use-app-repositories.ts:-
'''
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/query/use-app-repositories.ts
 * Action: UPDATE
 * Changes: [Updated useAuth import path][Changed isAuthenticated check to user check]
 */

import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import { retrieveGitHubAppRepositories } from "#/api/github";
import { useAppInstallations } from "./use-app-installations";
import { useConfig } from "./use-config";
import { useAuth } from "#/context/auth-context";

export const useAppRepositories = () => {
  const { user } = useAuth();
  const { data: config } = useConfig();
  const { data: installations } = useAppInstallations();

  // Authentication check
  const isAuthenticated = !!user;

  const repos = useInfiniteQuery({
    queryKey: ["repositories", isAuthenticated, installations],
    queryFn: async ({
      pageParam,
    }: {
      pageParam: { installationIndex: number | null; repoPage: number | null };
    }) => {
      const { repoPage, installationIndex } = pageParam;

      if (!installations) {
        throw new Error("Missing installation list");
      }

      return retrieveGitHubAppRepositories(
        installationIndex || 0,
        installations,
        repoPage || 1,
        30,
      );
    },
    initialPageParam: { installationIndex: 0, repoPage: 1 },
    getNextPageParam: (lastPage) => {
      if (lastPage.nextPage) {
        return {
          installationIndex: lastPage.installationIndex,
          repoPage: lastPage.nextPage,
        };
      }

      if (lastPage.installationIndex !== null) {
        return { installationIndex: lastPage.installationIndex, repoPage: 1 };
      }

      return null;
    },
    enabled:
      isAuthenticated &&
      Array.isArray(installations) &&
      installations.length > 0 &&
      config?.APP_MODE === "saas",
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
  });

  // TODO: Once we create our custom dropdown component, we should fetch data onEndReached
  // (nextui autocomplete doesn't support onEndReached nor is it compatible for extending)
  const { isSuccess, isFetchingNextPage, hasNextPage, fetchNextPage } = repos;
  React.useEffect(() => {
    if (!isFetchingNextPage && isSuccess && hasNextPage) {
      fetchNextPage();
    }
  }, [isFetchingNextPage, isSuccess, hasNextPage, fetchNextPage]);

  return repos;
};

'''
## frontend/src/hooks/query/use-user-repositories.ts:-
'''
import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import { retrieveGitHubUserRepositories } from "#/api/github";

export const useUserRepositories = (installationId: number | null) => {
  const repos = useInfiniteQuery({
    queryKey: ["repositories", "user", installationId],
    queryFn: async ({ pageParam }) =>
      retrieveGitHubUserRepositories(installationId as number, pageParam ?? 1, 100),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: typeof installationId === "number",
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  const { isSuccess, isFetchingNextPage, hasNextPage, fetchNextPage } = repos;
  React.useEffect(() => {
    if (!isFetchingNextPage && isSuccess && hasNextPage) fetchNextPage();
  }, [isFetchingNextPage, isSuccess, hasNextPage, fetchNextPage]);

  return repos;
};

'''
## frontend/src/hooks/query/use-search-repositories.ts:-
'''
import { useQuery } from "@tanstack/react-query";
import OpenHands from "#/api/open-hands";

export function useSearchRepositories(query: string, installationId: number | null) {
  return useQuery({
    queryKey: ["repositories", "search", query, installationId],
    queryFn: () => OpenHands.searchGitHubRepositories(query, 3, installationId as number),
    enabled: !!query && typeof installationId === "number",
    select: (data) => data.map((repo) => ({ ...repo, is_public: true })),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

'''
## frontend/src/routes/auth-callback.tsx:-
'''
/* eslint-disable react/function-component-definition */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
/* eslint-disable react/self-closing-comp */
/* FILE STATUS: UPDATE
 * Path: frontend/src/routes/auth-callback.tsx
 * Action: UPDATE
 * Changes: [Greatly simplified: relies on AuthProvider and Supabase SDK to handle hash.]
 *          [Shows loading and redirects after a short delay, assuming session is established by then.]
 */
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '#/components/shared/loading-spinner';
import { useAuth } from '#/context/auth-context'; // Import useAuth

const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const { isLoading: authIsLoading, session, githubProviderToken } = useAuth(); // Use auth context
  const [message, setMessage] = useState<string>('Finalizing authentication...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('[AuthCallback] Mounted. Waiting for authentication to complete...');
    console.log(`[AuthCallback] Current auth state: isLoading=${authIsLoading}, session=${session ? 'exists' : 'null'}, providerToken=${githubProviderToken ? 'exists' : 'null'}`);

    // The Supabase SDK's `detectSessionInUrl:true` and `AuthProvider`'s `onAuthStateChange`
    // should handle processing the tokens from the URL hash automatically.
    // We wait for the auth state to settle.

    const timeoutDuration = 5000; // Max wait time: 5 seconds
    let navigationTimer: NodeJS.Timeout | null = null;

    const checkAuthStateAndRedirect = () => {
        // If auth is still loading after a delay, something might be slow or stuck.
        // If session is established, we can redirect.
        // Provider token check is secondary here, main session is key.
        if (!authIsLoading) { // AuthProvider has finished its initial loading
            if (session) {
                console.log('[AuthCallback] Session established. Provider token status:', githubProviderToken ? 'Available' : 'Not available in AuthContext');
                setMessage('Authentication successful! Redirecting...');
                const redirectPath = sessionStorage.getItem('authRedirectPath') || '/';
                sessionStorage.removeItem('authRedirectPath');
                console.log(`[AuthCallback] Navigating to: ${redirectPath}`);
                navigate(redirectPath, { replace: true });
            } else {
                console.error('[AuthCallback] Authentication process completed, but no session established.');
                setError('Failed to establish a session. Please try logging in again.');
                setMessage('Authentication failed.');
                // Optional: Redirect to login after showing error
                setTimeout(() => navigate('/login?error=session_not_established', { replace: true }), 3000);
            }
        } else {
            // Auth is still loading, wait or timeout
            console.log('[AuthCallback] Auth is still loading. Will check again or timeout.');
        }
    };

    // Give AuthProvider some time to process the session from the URL
    const initialDelayTimer = setTimeout(() => {
        console.log('[AuthCallback] Initial delay over. Checking auth state.');
        checkAuthStateAndRedirect(); // Check immediately after delay

        // If still loading, set a longer timeout for navigation or error
        if (authIsLoading && !session) {
            setMessage('Still finalizing... this might take a moment.');
            navigationTimer = setTimeout(() => {
                console.warn('[AuthCallback] Timeout waiting for authentication. Current state:', { authIsLoading, session });
                if (!session) { // If still no session after timeout
                    setError('Authentication timed out. Please try logging in again.');
                    setMessage('Authentication timed out.');
                    setTimeout(() => navigate('/login?error=callback_timeout_long', { replace: true }), 3000);
                } else { // Session established just in time
                    checkAuthStateAndRedirect();
                }
            }, timeoutDuration - 500); // Subtract initial delay
        }
    }, 500); // Initial short delay (e.g., 500ms) for SDK to process hash

    return () => {
      clearTimeout(initialDelayTimer);
      if (navigationTimer) {
        clearTimeout(navigationTimer);
      }
      console.log('[AuthCallback] Unmounted.');
    };
  // Depend on authIsLoading, session, githubProviderToken to re-evaluate if they change.
  // navigate is stable.
  }, [authIsLoading, session, githubProviderToken, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <LoadingSpinner size="large" />
      <p className="mt-4 text-lg">{message}</p>
      {error && (
         <p className="mt-2 text-red-500 bg-red-900/20 border border-red-800 px-4 py-2 rounded">
             Error: {error}
         </p>
      )}
    </div>
  );
};

export default AuthCallback;
'''
## frontend/src/routes/login.tsx:-
'''
/* FILE STATUS: PARTIAL
 * Path: frontend/src/routes/login.tsx
 * Action: UPDATE
 * Changes: [Added Google button first, commented GitLab button, commented terms/privacy]
 */
import React from 'react';
import { useLocation, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '#/context/auth-context'; // Use the updated context
import GoogleButton from '#/components/features/login/GoogleButton'; // Import Google button
import { GitHubButton } from '#/components/features/login/GitHubButton'; // GitHub button
// import { GitLabButton } from '#/components/features/login/GitLabButton'; // GitLab button - commented out
import KooderLogo from '#/assets/branding/kooder.svg?react';
import { LoadingSpinner } from '#/components/shared/loading-spinner'; // Import spinner

// --- Placeholder Buttons (If needed, ensure they use useAuth().signIn) ---
const PlaceholderOAuthButton: React.FC<{provider: 'github' | 'gitlab' | 'google', label: string, icon?: React.ReactNode}> = ({ provider, label, icon }) => {
  const { signIn, isLoading } = useAuth(); // Get signIn from context
  const [error, setError] = React.useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = React.useState(false); // Local loading for button click

  const handleAuth = async () => {
    setError(null);
    setIsSigningIn(true);
    try {
      console.log(`[Login Page] Calling signIn for ${provider}`);
      // Don't need await here as it just redirects
      signIn(provider);
      // No need to set isSigningIn false, page will redirect
    } catch (err: any) {
      console.error(`[Login Page] Error calling signIn for ${provider}:`, err);
      setError(err.message || `Failed to initiate sign in with ${provider}.`);
      setIsSigningIn(false); // Stop local loading on error
    }
  };

  return (
     <>
      <button type="button" onClick={handleAuth} disabled={isLoading || isSigningIn} /* ... styling ... */ >
        {/* ... icon ... */}
        {(isLoading || isSigningIn) ? 'Redirecting...' : label}
      </button>
       {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
     </>
  );
};
// ... (PlaceholderGitHubButton, PlaceholderGitLabButton using PlaceholderOAuthButton) ...
// --- End Placeholder Buttons ---

export default function Login() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams(); // To read error params

  const callbackError = searchParams.get('error');
  const callbackErrorDesc = searchParams.get('error_description');

  // If user is logged in (or auth is still loading), redirect away from login
  if (isAuthLoading) {
      return (
          <div className="flex items-center justify-center h-screen bg-black"><LoadingSpinner size="large" /></div>
      );
  }
  if (user) {
    const from = location.state?.from?.pathname || "/";
    console.log(`[Login Page] User already authenticated. Redirecting to ${from}`);
    return <Navigate to={from} replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-neutral-900/50 p-10 backdrop-blur-sm">
        {/* ... Logo and Title ... */}
        <div className="text-center">
           <div className="mx-auto w-32"><KooderLogo width={128} height={88} /></div>
           <h2 className="mt-6 text-3xl font-bold text-white">Sign in</h2>
           <p className="mt-2 text-sm text-gray-400">Connect your account</p>
        </div>

        {/* Display callback errors */}
        {callbackError && (
           <div className="my-4 p-3 bg-red-900/30 border border-red-700 rounded-md text-center">
             <p className="text-sm font-medium text-red-400">Login Failed</p>
             <p className="text-xs text-red-500 mt-1">{callbackErrorDesc || callbackError}</p>
           </div>
        )}

        {/* Auth Buttons - Google first, then GitHub */}
        <div className="mt-8 space-y-4">
           {/* Google button first */}
           <GoogleButton />

           {/* GitHub button second */}
           <GitHubButton />
           
           {/* GitLab button - commented out for now */}
           {/* <GitLabButton /> */}
           
           {/* Placeholder buttons if needed */}
           {/* <PlaceholderGitHubButton /> */}
           {/* <PlaceholderGitLabButton /> */}
        </div>
        
         {/* Terms - Commented out */}
         {/* <p className="mt-6 text-center text-xs text-gray-500">
             By continuing, you agree to our <a href="/terms" className="underline">Terms</a> & <a href="/privacy" className="underline">Privacy</a>.
         </p> */}
      </div>
    </div>
  );
}
'''
## frontend/src/routes/github-app-callback.tsx:-
'''
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import OpenHands from "#/api/open-hands";
import { useAuth } from "#/context/auth-context";

const GithubAppCallback: React.FC = () => {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const [msg, setMsg] = useState("Processing GitHub installation…");
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      const params = new URLSearchParams(window.location.search);
      const installation_id = params.get("installation_id");

      if (!installation_id) {
        setErr("Missing installation_id in callback URL.");
        return;
      }

      // Wait for auth to settle; we must be signed in to bind
      if (isLoading) return;
      if (!user) {
        // stash and ask user to login
        sessionStorage.setItem("pending_installation_id", installation_id);
        navigate("/login", { replace: true });
        return;
      }

      try {
        setMsg("Linking installation to your account…");
        await OpenHands.bindGitHubInstallation({
          installation_id: Number(installation_id),
          // optionally pass account_login/account_type if you have them
        });
        setMsg("Linked! Redirecting…");
        // Optional: clear pending if it existed
        sessionStorage.removeItem("pending_installation_id");
        navigate("/", { replace: true });
      } catch (e: any) {
        setErr(e?.message || "Failed to bind installation.");
      }
    };
    run();
  }, [isLoading, user, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-black text-white">
      <div className="rounded-lg bg-neutral-900/70 p-6">
        <p className="text-lg">{err ? "Error" : msg}</p>
        {err && <p className="mt-2 text-red-400">{err}</p>}
      </div>
    </div>
  );
};

export default GithubAppCallback;

'''
## frontend\src\api\open-hands-axios.ts:-
'''
/* FILE STATUS: REWRITE (2025-07-03)
 * Path: frontend/src/api/open-hands-axios.ts
 * Summary:
 *   • baseURL now respects VITE_BACKEND_BASE_URL or falls back to window.location.origin.
 *   • Automatic silent token-refresh & single-retry on 401.
 *   • Always injects fresh Supabase JWT + GitHub token per request.
 */

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { supabase } from '#/lib/supabaseClient';

// ──────────────────────────────────────────────────────────────────────────
// Axios instance
// ──────────────────────────────────────────────────────────────────────────
export const openHands = axios.create({
  baseURL:
    import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/+$/, '') ||
    window.location.origin,
  withCredentials: false, // we use bearer tokens, not cookies
});

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────
export function setAuthTokenHeader(token: string | null) {
  if (token) {
    openHands.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete openHands.defaults.headers.common.Authorization;
  }
}

export function removeAuthTokenHeader() {
  delete openHands.defaults.headers.common.Authorization;
}

// ──────────────────────────────────────────────────────────────────────────
// REQUEST interceptor – inject most-recent tokens
// ──────────────────────────────────────────────────────────────────────────
openHands.interceptors.request.use(async (config) => {
  // 1) Supabase JWT
  if (!config.headers?.Authorization) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) config.headers!.Authorization = `Bearer ${token}`;
  }

  // Do NOT send any GitHub provider token anymore.
  if (config.headers) delete (config.headers as any)['X-GitHub-Token'];

  return config;
});

// ──────────────────────────────────────────────────────────────────────────
// RESPONSE interceptor – single retry after silent refresh
// ──────────────────────────────────────────────────────────────────────────
let isRefreshing = false;
let refreshQueue: ((t?: string) => void)[] = [];

function queueRequest<T = any>(cb: (t?: string) => void) {
  refreshQueue.push(cb);
}

function runQueue(token?: string) {
  refreshQueue.forEach((cb) => cb(token));
  refreshQueue = [];
}

openHands.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalCfg = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalCfg._retry) {
      originalCfg._retry = true;

      if (isRefreshing) {
        // another request is already refreshing – wait
        return new Promise<AxiosResponse>((resolve) => {
          queueRequest((newToken) => {
            if (newToken) originalCfg.headers!.Authorization = `Bearer ${newToken}`;
            resolve(openHands(originalCfg));
          });
        });
      }

      // start refresh
      isRefreshing = true;

      try {
        const { data, error: refreshErr } = await supabase.auth.refreshSession();
        if (refreshErr || !data.session) throw refreshErr || new Error('refresh failed');

        const newToken = data.session.access_token;
        setAuthTokenHeader(newToken);

        // retry queued requests
        runQueue(newToken);
        return openHands(originalCfg);
      } catch (refreshError) {
        // refresh failed → force logout
        removeAuthTokenHeader();
        runQueue(); // flush queue with no token
        await supabase.auth.signOut();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // anything else
    return Promise.reject(error);
  },
);

'''