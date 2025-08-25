Nice, now I can sign in using google or githup or google and this works good, what else still needed to be completed like do I need to chage anything in the data base and what needed to be chaged,etc to make the githup app works now i can click on the button and it show me my githup app but after that I got redirect to this url 'https://kooder.dev/?code=8badee2ba62925ffed97&installation_id=82734916&setup_action=install' after I choose the repos in githup and clicked select can you help me. to tell me what else need to be adusted.

You must to tell me the frontend files that you need to review them to see if there is anything needs to be adjusted.
and I got this console logs:-
'''
/api/github/repositories?sort=pushed&page=1&per_page=100:1  Failed to load resource: the server responded with a status of 400 (Bad Request)Understand this error
/api/github/repositories?sort=pushed&page=1&per_page=100:1  Failed to load resource: the server responded with a status of 400 (Bad Request)Understand this error
/api/github/repositories?sort=pushed&page=1&per_page=100:1  Failed to load resource: the server responded with a status of 400 (Bad Request)Understand this error
/api/github/repositories?sort=pushed&page=1&per_page=100:1  Failed to load resource: the server responded with a status of 400 (Bad Request)
'''
Backend logs:-
'''
NFO:     172.18.0.1:54506 - "GET /api/billing/credits HTTP/1.1" 200 OK
16:45:09 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [ac967acc] GET /api/github/installations completed
INFO:     172.18.0.1:54498 - "GET /api/github/installations HTTP/1.1" 200 OK
16:45:16 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [2eba525f] GET / started
16:45:16 - openhands:WARNING: middleware.py:199 - [GET /] [Client: 172.18.0.1] Authorization header IS MISSING!
16:45:16 - openhands:WARNING: middleware.py:227 - [GET /] [Client: 172.18.0.1] No valid Authorization header found.
16:45:16 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [2eba525f] GET / completed
INFO:     172.18.0.1:54510 - "GET /?code=8badee2ba62925ffed97&installation_id=82734916&setup_action=install HTTP/1.1" 200 OK
16:45:16 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [131e401c] GET /locales/en/translation.json started
16:45:16 - openhands:WARNING: middleware.py:199 - [GET /locales/en/translation.json] [Client: 172.18.0.1] Authorization header IS MISSING!
16:45:16 - openhands:WARNING: middleware.py:227 - [GET /locales/en/translation.json] [Client: 172.18.0.1] No valid Authorization header found.
16:45:16 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [d659435b] GET /site.webmanifest started
16:45:16 - openhands:WARNING: middleware.py:199 - [GET /site.webmanifest] [Client: 172.18.0.1] Authorization header IS MISSING!
16:45:16 - openhands:WARNING: middleware.py:227 - [GET /site.webmanifest] [Client: 172.18.0.1] No valid Authorization header found.
16:45:16 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [131e401c] GET /locales/en/translation.json completed
INFO:     172.18.0.1:54520 - "GET /locales/en/translation.json HTTP/1.1" 200 OK
16:45:16 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [d659435b] GET /site.webmanifest completed
INFO:     172.18.0.1:54524 - "GET /site.webmanifest HTTP/1.1" 200 OK
16:45:16 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [5d2f0b26] GET /api/options/config started
16:45:16 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [5d2f0b26] GET /api/options/config completed
INFO:     172.18.0.1:54540 - "GET /api/options/config HTTP/1.1" 200 OK
16:45:16 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [14cc01d2] GET /api/settings started
16:45:16 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [1deba674] GET /api/github/installations started
16:45:16 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [6d77aa6e] GET /api/github/repositories started
16:45:16 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [7d7e0e76] GET /api/billing/credits started
16:45:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [7d7e0e76] GET /api/billing/credits completed
INFO:     172.18.0.1:54568 - "GET /api/billing/credits HTTP/1.1" 200 OK
16:45:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [6d77aa6e] GET /api/github/repositories completed
INFO:     172.18.0.1:54564 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request
16:45:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [1deba674] GET /api/github/installations completed
INFO:     172.18.0.1:54550 - "GET /api/github/installations HTTP/1.1" 200 OK
16:45:17 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [88b092c9] GET /api/github/installations started
16:45:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [14cc01d2] GET /api/settings completed
INFO:     172.18.0.1:54544 - "GET /api/settings HTTP/1.1" 200 OK
16:45:18 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [88b092c9] GET /api/github/installations completed
INFO:     172.18.0.1:45316 - "GET /api/github/installations HTTP/1.1" 200 OK
16:45:18 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [184df592] GET /api/github/repositories started
16:45:18 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [184df592] GET /api/github/repositories completed
INFO:     172.18.0.1:45322 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request
16:45:20 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [df9b80ec] GET /api/github/repositories started
16:45:20 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [df9b80ec] GET /api/github/repositories completed
INFO:     172.18.0.1:45326 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request
16:45:25 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [c45865f4] GET /api/github/repositories started
16:45:25 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [c45865f4] GET /api/github/repositories completed
INFO:     172.18.0.1:45340 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100 HTTP/1.1" 400 Bad Request
'''
Instructions:-
You must to tell me if there is any missing files to need to review them.

These inital files could help you:-
openhands/server/auth.py:-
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
#     return token'''
openhands/server/routes/github.py:-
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
#     return token'''
openhands\integrations\github\github_service.py:-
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
openhands\server\settings.py:-
'''
# Path: openhands/server/settings.py
# Keep exactly as your original - NO multi_agent_config field

from __future__ import annotations
from openhands.core.logger import openhands_logger as logger
from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
)
from pydantic.json import pydantic_encoder

from openhands.core.config.mcp_config import MCPConfig
from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.utils import load_app_config

class Settings(BaseModel):
    """
    Persisted settings for OpenHands sessions (excluding provider tokens)
    """
    language: str | None = Field(default='en')
    agent: str | None = Field(default='CodeActAgent')
    max_iterations: int | None = Field(default=250)
    security_analyzer: str | None = Field(default=None)
    confirmation_mode: bool | None = Field(default=False)
    llm_model: str | None = Field(default=None)
    llm_api_key: SecretStr | None = Field(default=None)
    llm_base_url: str | None = Field(default=None)
    remote_runtime_resource_factor: int | None = Field(default=1)
    enable_default_condenser: bool = Field(default=True)
    enable_sound_notifications: bool = Field(default=False)
    user_consents_to_analytics: bool | None = Field(default=None)
    sandbox_base_container_image: str | None = Field(default=None)
    sandbox_runtime_container_image: str | None = Field(default=None)
    IS_NEW_USER: bool | None = Field(default=None)
    mcp_config: MCPConfig | None = None
    model_config = {
        'validate_assignment': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        context = info.context
        if context and context.get('expose_secrets', False) and llm_api_key:
            return llm_api_key.get_secret_value()
        return pydantic_encoder(llm_api_key) if llm_api_key else None

    @staticmethod
    def from_config() -> Settings | None:
        """Create default settings instance from app config (excluding tokens)."""
        try:
            app_config = load_app_config()
            llm_config: LLMConfig = app_config.get_llm_config()
            security = app_config.security

            # Get MCP config if available
            mcp_config = None
            if hasattr(app_config, 'mcp'):
                mcp_config = app_config.mcp

            settings = Settings(
                language='en',
                agent=app_config.default_agent,
                max_iterations=app_config.max_iterations,
                security_analyzer=security.security_analyzer,
                confirmation_mode=security.confirmation_mode,
                llm_model=llm_config.model,
                llm_api_key=llm_config.api_key,
                llm_base_url=llm_config.base_url,
                remote_runtime_resource_factor=app_config.sandbox.remote_runtime_resource_factor,
                mcp_config=mcp_config,
            )
            return settings
        except Exception as e:
            logger.error(f"Error creating default Settings from config: {e}")
            return Settings()

# Keep POST and GET models as they were originally
class POSTSettingsModel(BaseModel):
    """Settings fields updatable via POST requests (excluding tokens)."""
    language: str | None = None
    agent: str | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: str | None = None
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None

    model_config = {
        'extra': 'ignore'
    }

class GETSettingsModel(BaseModel):
    """Settings fields returned via GET requests (excluding tokens)."""
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: SecretStr | None = None
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None
    mcp_config: MCPConfig | None = None
    IS_NEW_USER: bool | None = None

    model_config = {
        'arbitrary_types_allowed': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        return "**********" if llm_api_key and llm_api_key.get_secret_value() else None'''
openhands\server\middleware.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/middleware.py
# Action: UPDATE
# Changes:
#   1) In AttachConversationMiddleware.dispatch, call call_next(request) first (provided _should_attach is true),
#      then attempt _attach_conversation afterward, skipping the previous early‑return on 404.
#   2) In _attach_conversation, remove returning a JSONResponse(404); simply log the failure and return None,
#      letting the endpoint or logs handle it gracefully.
#   3) In _should_attach, add logging to read and report request.state.user_id before setting attach_user_id.
#   4) In _attach_conversation, read 'user_id' directly from request.state.user_id instead of attach_user_id
#   5) Added comprehensive structured logging across all middleware to match the Strategic Logging Framework.

import asyncio
import traceback
import json  # For logging JWT payload
from collections import defaultdict
from datetime import datetime, timedelta
from types import MappingProxyType
from typing import Callable, Mapping, Any
from urllib.parse import urlparse

from fastapi import Request, status, HTTPException  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import JSONResponse  # type: ignore
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint  # type: ignore
from starlette.requests import Request as StarletteRequest  # type: ignore
from starlette.responses import Response  # type: ignore
from starlette.types import ASGIApp, Receive, Scope, Send  # type: ignore
from pydantic import SecretStr, BaseModel  # type: ignore

from supabase import AsyncClient  # type: ignore
from gotrue.errors import AuthApiError  # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.server import shared
from openhands.server.types import SessionMiddlewareInterface
from openhands.integrations.provider import ProviderToken, ProviderType, PROVIDER_TOKEN_TYPE


# ---------------------------------------------------------------------------
#  Supabase client helper
# ---------------------------------------------------------------------------
async def _get_supabase() -> AsyncClient:
    """Gets the globally initialized Supabase client."""
    # logger.debug("_get_supabase (middleware): Attempting to retrieve global Supabase client.")
    from openhands.server.shared import get_supabase as get_global_supabase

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
    # logger.debug("_get_supabase (middleware): Retrieved valid global Supabase client.")
    return client



# ---------------------------------------------------------------------------
#  Cache‑control middleware
# ---------------------------------------------------------------------------
class CacheControlMiddleware(BaseHTTPMiddleware):
    """Sets Cache‑Control headers."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        path = request.url.path

        if path.startswith("/assets"):
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            # logger.debug(f"CacheControlMiddleware: Applied immutable cache policy for asset path: {path}")
        else:
            response.headers.setdefault("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
            response.headers.setdefault("Pragma", "no-cache")
            response.headers.setdefault("Expires", "0")
            # logger.debug(f"CacheControlMiddleware: Applied no-cache policy for path: {path}")
        return response


# ---------------------------------------------------------------------------
#  Simple in‑memory rate‑limiter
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
        initial_count = len(self.history[key])
        self.history[key] = [ts for ts in self.history[key] if ts > cutoff]
        cleaned_count = len(self.history[key])
        if initial_count != cleaned_count:
            logger.debug(
                f"InMemoryRateLimiter: Cleaned {initial_count-cleaned_count} old requests for key: {key}"
            )

    async def __call__(self, request: Request) -> bool:
        key = request.client.host if request.client else "unknown_client"
        now = datetime.now()
        self._clean_old_requests(key)
        self.history[key].append(now)

        request_count = len(self.history[key])
        # logger.debug(
        #     f"InMemoryRateLimiter: Request count for key {key}: {request_count}/{self.requests} (window: {self.seconds}s)"
        # )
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
            # logger.debug(f"RateLimitMiddleware: Skipping rate limit check for path: {request.url.path}")
            return await call_next(request)

        # logger.debug(f"RateLimitMiddleware: Applying rate limit check for path: {request.url.path}")
        ok = await self.rate_limiter(request)
        if not ok:
            retry_after = (
                str(max(1, self.rate_limiter.sleep_seconds)) if self.rate_limiter.sleep_seconds > 0 else "1"
            )
            # logger.debug(
            #     f"RateLimitMiddleware: Blocking request due to rate limit exceeded for client: "
            #     f"{request.client.host if request.client else 'unknown'}"
            # )
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"message": "Too many requests"},
                headers={"Retry-After": retry_after},
            )
        # logger.debug(
        #     f"RateLimitMiddleware: Request passed rate limit check for client: "
        #     f"{request.client.host if request.client else 'unknown'}"
        # )
        return await call_next(request)

    def is_rate_limited_request(self, request: Request) -> bool:
        path = request.url.path
        return not (
            path.startswith(("/assets", "/favicon.ico")) or request.method == "OPTIONS"
        )


# ---------------------------------------------------------------------------
#  Supabase authentication middleware (extended logging)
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
        # logger.debug(f"{log_prefix} Received Headers: {received_headers}")  # CORE LOG 1
        auth_header_present = "authorization" in received_headers
        # logger.debug(f"{log_prefix} 'authorization' header present: {auth_header_present}")  # CORE LOG 2
        if auth_header_present:
            logger.debug(
                f"{log_prefix} Authorization Header Value: {received_headers.get('authorization')}"
            )  # CORE LOG 3
        else:
            logger.warning(f"{log_prefix} Authorization header IS MISSING!")  # CORE LOG 4

        public_paths = ["/api/options/config"]

        # Allow public paths and OPTIONS
        if request.method == "OPTIONS" or path in public_paths or path.startswith(("/assets", "/favicon.ico")):
            if request.method == "OPTIONS":
                logger.debug(f"{log_prefix} Allowing OPTIONS request, Origin: {request.headers.get('origin')}")
            else:
                logger.debug(f"{log_prefix} Allowing public path/asset request")
            return await call_next(request)

        # -------------------------------------------------------------------
        #  Extract token
        # -------------------------------------------------------------------
        token = None
        auth_header = received_headers.get("authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            # logger.debug(f"{log_prefix} Token found in Authorization header.")
        elif path.startswith("/api/conversations/") and request.method == "GET":
            token_from_query = request.query_params.get("token")
            if token_from_query:
                token = token_from_query
                logger.warning(f"{log_prefix} Token NOT found in header, using fallback from query parameter!")
            else:
                logger.warning(f"{log_prefix} Token NOT found in header OR query parameter fallback.")
        else:
            logger.warning(f"{log_prefix} No valid Authorization header found.")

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

        # logger.debug(f"{log_prefix} Token obtained. Proceeding to verification.")
        try:
            # ----------------------------------------------------------------
            #  Verify token via Supabase
            # ----------------------------------------------------------------
            # logger.debug(f"{log_prefix} Attempting to get Supabase client for verification.")
            supabase_client = await _get_supabase()
            # logger.debug(f"{log_prefix} Verifying Supabase token...")
            response = await supabase_client.auth.get_user(token)
            user = response.user
            # logger.debug(f"{log_prefix} Supabase get_user response: {'User found' if user else 'User not found'}")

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
            # logger.debug(f"{log_prefix} Authenticated user_id: {user_id}. Attaching to request.state.")
            request.state.user_id = user_id

            # --------------------------------------------------------------
            #  Provider tokens passed via custom headers
            # --------------------------------------------------------------
            provider_tokens_map: dict[ProviderType, ProviderToken] = {}
            for header_name, ptype in [
                ("x-github-token", ProviderType.GITHUB),
                ("x-gitlab-token", ProviderType.GITLAB),
            ]:
                token_val = received_headers.get(header_name)
                if token_val:
                    if token_val.strip():
                        provider_tokens_map[ptype] = ProviderToken(token=SecretStr(token_val), user_id=user_id)
                        # logger.debug(f"{log_prefix} Added {ptype.value} token to request state for user {user_id}.")
                    else:
                        logger.warning(
                            f"{log_prefix} {header_name} header was present but empty for user {user_id}."
                        )

            request.state.provider_tokens = MappingProxyType(provider_tokens_map)
            log_token_presence = {p.value: (pt.token is not None) for p, pt in provider_tokens_map.items()}
            # logger.debug(f"{log_prefix} provider_tokens: {log_token_presence}")

        except AuthApiError as e:
            logger.warning(f"{log_prefix} Supabase Auth API error: {e.message}")
            if requires_auth:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": f"Auth error: {e.message}"}
                )
        except HTTPException as e:
            logger.error(f"{log_prefix} HTTPException during auth: {e.status_code} - {e.detail}")
            return JSONResponse(status_code=e.status_code, content={"error": e.detail})
        except Exception as e:
            logger.error(
                f"{log_prefix} Unexpected error during Supabase auth middleware: {e}", exc_info=True
            )
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"error": "Internal server error during authentication"},
            )

        # logger.debug(f"{log_prefix} Authentication successful, proceeding to next handler.")
        return await call_next(request)

    # --------------------------- helpers --------------------------- #
    def _requires_auth(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"

        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware._requires_auth: Checking auth requirement.")
        protected_paths = {
            "/api/settings": ["GET", "POST"],
            "/api/github": ["GET", "POST"],
            "/api/gitlab": ["GET", "POST"],
            "/api/billing": ["GET", "POST"],
            "/api/conversations": ["POST"],
            "/api/agent-config": ["GET", "POST"],
        }
        protected_prefixes = ["/api/conversations/"]

        if any(path.startswith(p) for p in protected_prefixes):
            return True
        return path in protected_paths and method in protected_paths[path]

# ---------------------------------------------------------------------------
#  Conversation‑attachment middleware
# ---------------------------------------------------------------------------
import uuid

class AttachConversationMiddleware(SessionMiddlewareInterface, BaseHTTPMiddleware):
    """Attaches the conversation object to the request state if applicable."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        request_id = str(uuid.uuid4())[:8]
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"
        
        logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} started")
        
        # Add verification log
        logger.debug(f"🐬verify_fixes: AttachConversationMiddleware processing {method} {path}")

        # Skip if we shouldn't attach
        if not self._should_attach(request):
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")
            return response

        sid = getattr(request.state, "sid", "N/A")
        
        # CRITICAL FIX: NO DETACHING FOR HTTP REQUESTS
        # Only WebSocket disconnect should detach conversations
        response: Response | None = None
        try:
            # Try to attach the conversation
            attachment_success = await self._attach_conversation(request)
            
            if attachment_success:
                logger.debug(f"🐬verify_fixes: Successfully attached conversation {sid} for {method} request")
            else:
                logger.warning(f"🐬verify_fixes: Failed to attach conversation {sid} for {method} request")
                # Allow downstream handlers to run (for container creation)
            
            # Call next handler
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")
            
            # CRITICAL VERIFICATION LOG
            logger.debug(f"🐬verify_fixes: {method} request completed for {sid} - NOT DETACHING (fix applied)")

        except Exception as e:
            logger.error(f"{log_prefix} AttachConversationMiddleware: Downstream exception: {e}", exc_info=True)
            raise
        finally:
            # Verification that we're NOT detaching
            if hasattr(request.state, "conversation"):
                logger.debug(f"🐬verify_fixes: Conversation {sid} remains attached after {method} request (correct behavior)")
            # REMOVED: Do NOT detach after HTTP requests!
            # Detaching should only happen on WebSocket disconnect
            # The conversation reference in request.state will be garbage collected
            pass

        return response

    # Keep all other methods unchanged (_should_attach, _attach_conversation, etc.)
    def _should_attach(self, request: Request) -> bool:
        path = request.url.path
        method = request.method

        if method == "OPTIONS":
            return False

        if not path.startswith("/api/conversations/"):
            return False

        parts = path.split("/")
        if len(parts) < 4 or parts[1:3] != ["api", "conversations"]:
            return False

        conversation_id = parts[3]
        if not conversation_id or "/" in conversation_id or conversation_id == "zip-directory":
            return False

        # Try to get user_id from different sources
        user_id = None
        
        # 1. First try user_id from state (set by SupabaseAuthMiddleware)
        user_id_from_state = getattr(request.state, "user_id", None)
        if user_id_from_state:
            user_id = user_id_from_state
        
        # 2. Try to get from query params (for GET requests)
        elif method == "GET" and "user_id" in request.query_params:
            user_id = request.query_params.get("user_id")
        
        # Store in request state for later use
        request.state.sid = conversation_id
        request.state.attach_user_id = user_id
        
        return True

    async def _attach_conversation(self, request: Request) -> bool:
        """Attach conversation using sid + user_id."""
        sid = getattr(request.state, "sid", None)
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path} SID={sid}]"

        # Get user_id from multiple sources
        user_id = getattr(request.state, "attach_user_id", None)
        
        if not user_id:
            user_id = getattr(request.state, "user_id", None)
            
        # If still no user_id, try Authorization header
        if not user_id and "authorization" in request.headers:
            try:
                auth_header = request.headers.get("authorization")
                if auth_header and auth_header.startswith("Bearer "):
                    token = auth_header.split(" ")[1]
                    
                    from openhands.server.shared import get_supabase
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            request.state.user_id = user_id
            except Exception as e:
                logger.warning(f"{log_prefix} Failed to extract user_id from token: {e}")

        if not sid:
            logger.error(f"{log_prefix} _attach_conversation called without SID.")
            return False

        try:
            from openhands.server import shared
            conversation_manager = getattr(shared, "conversation_manager")
            if not conversation_manager:
                logger.error(f"{log_prefix} Conversation Manager not initialized.")
                return False

            conversation = await conversation_manager.attach_to_conversation(sid, user_id=user_id)
            if not conversation:
                logger.warning(f"{log_prefix} Conversation not found or access denied.")
                return False

            request.state.conversation = conversation
            return True

        except Exception as e:
            logger.error(f"{log_prefix} Error attaching conversation: {e}", exc_info=True)
            return False

    async def _detach_session(self, request: Request) -> None:
        conversation = getattr(request.state, "conversation", None)
        path = request.url.path
        method = request.method
        sid = getattr(request.state, "sid", "N/A")
        log_prefix = f"[{method} {path} SID={sid}]"

        if not conversation:
            # logger.debug(f"{log_prefix} No conversation to detach.")
            return

        try:
            conversation_manager = getattr(shared, "conversation_manager", None)
            if conversation_manager:
                await conversation_manager.detach_from_conversation(conversation)
                # logger.debug(f"{log_prefix} Detached via manager.")
            else:
                logger.error(f"{log_prefix} Conversation Manager not found during detach.")


        except Exception as e:
            logger.error(f"{log_prefix} Error detaching conversation: {e}", exc_info=True)
        finally:
            if hasattr(request.state, "conversation"):
                delattr(request.state, "conversation")
                # logger.debug(f"{log_prefix} Conversation object removed from request state.")'''
database new table that I added:-
'''
-- Table: stores which GitHub App installation(s) a signed-in user owns
create table if not exists public.github_installations (
  user_id uuid not null references auth.users(id) on delete cascade,
  installation_id bigint not null,
  account_login text,            -- optional (e.g., org/user name)
  account_type text check (account_type in ('User','Organization')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, installation_id)
);

create index if not exists idx_gi_user_id on public.github_installations (user_id);
create index if not exists idx_gi_installation_id on public.github_installations (installation_id);

-- simple updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists github_installations_set_updated_at on public.github_installations;
create trigger github_installations_set_updated_at
before update on public.github_installations
for each row execute function public.set_updated_at();

-- RLS
alter table public.github_installations enable row level security;

-- Users can read only their rows
drop policy if exists "gi_select_own" on public.github_installations;
create policy "gi_select_own" on public.github_installations
for select using (auth.uid() = user_id);

-- Users can insert/merge only their rows
drop policy if exists "gi_upsert_own" on public.github_installations;
create policy "gi_upsert_own" on public.github_installations
for insert with check (auth.uid() = user_id);

drop policy if exists "gi_update_own" on public.github_installations;
create policy "gi_update_own" on public.github_installations
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "gi_delete_own" on public.github_installations;
create policy "gi_delete_own" on public.github_installations
for delete using (auth.uid() = user_id);

'''
openhands\server\routes\github.py:-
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
    target_type: str | None = None  # "User" | "Organization"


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
                      "target_type": body.target_type,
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


frontend\src\components\features\github\github-repositories-suggestion-box.tsx:-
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
import { useAppRepositories } from "#/hooks/query/use-app-repositories";
import { useSearchRepositories } from "#/hooks/query/use-search-repositories";
import { useUserRepositories } from "#/hooks/query/use-user-repositories";
import { sanitizeQuery } from "#/utils/sanitize-query";
import { useDebounce } from "#/hooks/use-debounce";
import { BrandButton } from "../settings/brand-button";
import GitHubLogo from "#/assets/branding/github-logo.svg?react";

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

  const { data: appRepositories } = useAppRepositories();
  const { data: userRepositories } = useUserRepositories();
  const { data: searchedRepos } = useSearchRepositories(
    sanitizeQuery(debouncedSearchQuery),
  );

  const repositories =
    userRepositories?.pages.flatMap((page) => page.data) ||
    appRepositories?.pages.flatMap((page) => page.data) ||
    [];

  const handleConnectToGitHub = () => {
    navigate("/login");
  };

  const isLoggedIn = !!user;
  // Ask backend whether this Supabase user has any GitHub App installations
  const [hasInstallations, setHasInstallations] = React.useState(false);
  React.useEffect(() => {
    if (!isLoggedIn) return;
    (async () => {
      try {
        const ids = await OpenHands.getGitHubUserInstallationIds();
        setHasInstallations(Array.isArray(ids) && ids.length > 0);
      } catch { setHasInstallations(false); }
    })();
  }, [isLoggedIn]);

  return (
    <SuggestionBox
      title={t(I18nKey.LANDING$OPEN_REPO)}
      content={
        isLoggedIn && hasInstallations ? (
          <GitHubRepositorySelector
            onInputChange={setSearchQuery}
            onSelect={handleSubmit}
            publicRepositories={searchedRepos || []}
            userRepositories={repositories}
          />
        ) : (
          <div className="flex items-center">
            {/* If logged in but no installation -> send to GitHub App install */}
            {isLoggedIn ? (
              <a
                className="w-full"
                href={`https://github.com/apps/${config?.APP_SLUG}/installations/new`}
                target="_blank" rel="noreferrer noopener"
              >
                <BrandButton
                  type="button"
                  variant="secondary"
                  className="w-full h-8"
                  onClick={handleConnectToGitHub}
                >
                  Install GitHub App (select repos)
                </BrandButton>
              </a>
            ) : (
              <BrandButton
                type="button"
                variant="secondary"
                onClick={handleConnectToGitHub}
                className="w-full h-8"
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
frontend\src\context\auth-context.tsx:-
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
frontend\src\api\open-hands-axios.ts:-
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
frontend\src\api\open-hands.ts:-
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
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/search/repositories",
      {
        params: { query, per_page },
      },
    );
    return response.data;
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
frontend\src\api\open-hands.types.ts:-
'''
/* FILE STATUS: SIMPLIFIED
 * Path: frontend/src/api/open-hands.types.ts
 * Action: SIMPLIFY PREVIEW TYPES
 * Changes: [Simplified preview types for agent-driven app management]
 */
import { ProjectStatus } from "#/components/features/conversation-panel/conversation-state-indicator";

export interface ErrorResponse {
  error: string;
}

export interface SaveFileSuccessResponse {
  message: string;
}

export interface FileUploadSuccessResponse {
  message: string;
  uploaded_files: string[];
  skipped_files: { name: string; reason: string }[];
}

export interface FeedbackBodyResponse {
  message: string;
  feedback_id: string;
  password: string;
}

export interface FeedbackResponse {
  statusCode: number;
  body: FeedbackBodyResponse;
}

export interface Feedback {
  version: string;
  email: string;
  token: string;
  polarity: "positive" | "negative";
  permissions: "public" | "private";
  trajectory: unknown[];
}

export interface GetConfigResponse {
  APP_MODE: "saas" | "oss";
  APP_SLUG?: string;
  GITHUB_CLIENT_ID: string;
  POSTHOG_CLIENT_KEY: string;
  STRIPE_PUBLISHABLE_KEY?: string;
  FEATURE_FLAGS: {
    ENABLE_BILLING: boolean;
    HIDE_LLM_SETTINGS: boolean;
  };
}

export interface GetVSCodeUrlResponse {
  vscode_url: string | null;
  error?: string;
}

export interface GetTrajectoryResponse {
  trajectory: unknown[] | null;
  error?: string;
}

export interface Conversation {
  conversation_id: string;
  title: string;
  selected_repository: string | null;
  last_updated_at: string;
  created_at: string;
  status: ProjectStatus;
}

export interface ResultSet<T> {
  results: T[];
  next_page_id: string | null;
}

// === Preview / Running Apps Types (Simplified) ===
export interface AppIsRunningEvent {
  app_is_running: boolean;
  port?: number;
}

// === GitHub Types ===
export interface GitHubRepository {
  id: number;
  full_name: string;
  stargazers_count?: number | null;
  html_url?: string;
  description?: string | null;
  link_header?: string | null;
}

export interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  company?: string | null;
  name?: string | null;
  email?: string | null;
}

// Corresponds to TaskType enum in Python
export enum TaskType {
  MERGE_CONFLICTS = "MERGE_CONFLICTS",
  FAILING_CHECKS = "FAILING_CHECKS",
  UNRESOLVED_COMMENTS = "UNRESOLVED_COMMENTS",
  OPEN_ISSUE = "OPEN_ISSUE",
  OPEN_PR = "OPEN_PR",
}

// Corresponds to SuggestedTask model in Python
export interface SuggestedTask {
  task_type: TaskType;
  repo: string;
  issue_number: number;
  title: string;
}
'''
frontend\src\routes\auth-callback.tsxts:-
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
frontend\src\routes\login.tsx:-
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