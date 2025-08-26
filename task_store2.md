Now I want to add a component to show user githup repo branchs to allow user to choose the branch that he want to work with it.

I'll give you the frontend files and backend files to see what needed to be added to it or chaged.

# Instructions:-
1. You have to review the files first and then decide which file needed for the task to be review.
2. Don't over engineering the solution I need you to use my exit files not create new files and I already have files do the same job, unless there is a new thing needs new file.

# Backend
## openhands\integrations\github\github_service.py:-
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
## openhands\integrations\provider.py:-
'''
# FILE STATUS: PARTIAL
# Path: openhands/integrations/provider.py
# Action: UPDATE
# Changes: [Adjust SecretStore validation if affected by Settings changes and update ProviderHandler initialization and methods]

from __future__ import annotations

from enum import Enum
from types import MappingProxyType
from typing import Annotated, Any, Coroutine, Literal, overload

from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    WithJsonSchema,
    field_serializer,
    model_validator,
)
from pydantic.json import pydantic_encoder

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.action import Action
from openhands.events.action.commands import CmdRunAction
from openhands.events.stream import EventStream
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.integrations.gitlab.gitlab_service import GitLabServiceImpl
from openhands.integrations.service_types import (
    AuthenticationError,
    GitService,
    Repository,
    User,
)

class ProviderType(Enum):
    GITHUB = 'github'
    GITLAB = 'gitlab'

class ProviderToken(BaseModel):
    token: SecretStr | None = Field(default=None)
    user_id: str | None = Field(default=None)

    model_config = {
        'frozen': True,  # Makes the entire model immutable
        'validate_assignment': True,
    }

    @classmethod
    def from_value(cls, token_value: ProviderToken | dict[str, str]) -> ProviderToken:
        """Factory method to create a ProviderToken from various input types"""
        if isinstance(token_value, ProviderToken):
            return token_value
        elif isinstance(token_value, dict):
            token_str = token_value.get('token')
            user_id = token_value.get('user_id')
            return cls(token=SecretStr(token_str), user_id=user_id)
        else:
            raise ValueError('Unsupport Provider token type')

PROVIDER_TOKEN_TYPE = MappingProxyType[ProviderType, ProviderToken]
CUSTOM_SECRETS_TYPE = MappingProxyType[str, SecretStr]
PROVIDER_TOKEN_TYPE_WITH_JSON_SCHEMA = Annotated[
    PROVIDER_TOKEN_TYPE,
    WithJsonSchema({'type': 'object', 'additionalProperties': {'type': 'string'}}),
]
class SecretStore(BaseModel):
    provider_tokens: PROVIDER_TOKEN_TYPE_WITH_JSON_SCHEMA = Field(
        default_factory=lambda: MappingProxyType({})
    )

    model_config = {
        'frozen': True,
        'validate_assignment': True,
        'arbitrary_types_allowed': True,
    }

    @field_serializer('provider_tokens')
    def provider_tokens_serializer(
        self, provider_tokens: PROVIDER_TOKEN_TYPE, info: SerializationInfo
    ):
        tokens = {}
        expose_secrets = info.context and info.context.get('expose_secrets', False)
        for token_type, provider_token in provider_tokens.items():
            if not provider_token or not provider_token.token:
                continue
            token_type_str = (
                token_type.value if isinstance(token_type, ProviderType) else str(token_type)
            )
            tokens[token_type_str] = {
                'token': provider_token.token.get_secret_value()
                if expose_secrets
                else pydantic_encoder(provider_token.token),
                'user_id': provider_token.user_id,
            }
        return tokens

    @model_validator(mode='before')
    @classmethod
    def convert_dict_to_mappingproxy(cls, data: Any) -> Any:
        """Custom deserializer to convert dictionary into MappingProxyType"""
        if not isinstance(data, dict):
            # If data is not a dict (e.g., already a SecretStore or None), return it as is.
            return data

        new_data = {}

        if 'provider_tokens' in data:
            tokens = data['provider_tokens']
            if isinstance(tokens, dict):
                converted_tokens = {}
                for key, value in tokens.items():
                    try:
                        provider_type = ProviderType(key) if isinstance(key, str) else key
                        # Ensure value is a dict before passing to from_value
                        if isinstance(value, dict):
                            converted_tokens[provider_type] = ProviderToken.from_value(value)
                        else:
                            logger.warning(f"Skipping invalid provider token value for key '{key}': {value}")
                    except ValueError:
                        logger.warning(f"Skipping invalid provider type key: '{key}'")
                        continue
                    except Exception as e:
                        logger.warning(f"Error converting provider token for key '{key}': {e}")
                        continue
                new_data['provider_tokens'] = MappingProxyType(converted_tokens)
            elif isinstance(tokens, MappingProxyType):
                new_data['provider_tokens'] = tokens
            else:
                logger.warning(f"Invalid 'provider_tokens' format found: {type(tokens)}. Initializing empty.")
                new_data['provider_tokens'] = MappingProxyType({})
        elif 'provider_tokens' not in new_data:
            new_data['provider_tokens'] = MappingProxyType({})

        return new_data

# ProviderHandler initialization now happens in middleware/routes using tokens from request.state
class ProviderHandler:
    def __init__(
        self,
        provider_tokens: PROVIDER_TOKEN_TYPE,  # Expect tokens directly
        # Remove external auth fields if no longer used
        # external_auth_id: str | None = None,
        # external_auth_token: SecretStr | None = None,
        # external_token_manager: bool = False,
    ):
        if not isinstance(provider_tokens, MappingProxyType):
            raise TypeError(
                f'provider_tokens must be a MappingProxyType, got {type(provider_tokens).__name__}'
            )

        self.service_class_map: dict[ProviderType, type[GitService]] = {
            ProviderType.GITHUB: GithubServiceImpl,
            ProviderType.GITLAB: GitLabServiceImpl,
        }

        # Store tokens internally
        self._provider_tokens = provider_tokens
        # Store user ID if needed by services (assuming it's consistent across tokens)
        self.user_id = next((pt.user_id for pt in provider_tokens.values() if pt.user_id), None)

    @property
    def provider_tokens(self) -> PROVIDER_TOKEN_TYPE:
        """Read-only access to provider tokens."""
        return self._provider_tokens

    def _get_service(self, provider: ProviderType) -> GitService:
        """Helper method to instantiate a service for a given provider"""
        if provider not in self.provider_tokens:
            raise ValueError(f"Token for provider {provider.value} not available.")
        token_info = self.provider_tokens[provider]
        service_class = self.service_class_map[provider]
        # Initialize service - adjust parameters as needed by service implementations
        # Pass the primary user ID if required by the service for logging/context
        return service_class(
            token=token_info.token,
            user_id=self.user_id,  # Pass primary user ID
            # Removed external auth fields
        )

    async def get_user(self) -> User:
        """Get user information from the first available provider."""
        for provider in self.provider_tokens:
            try:
                service = self._get_service(provider)
                return await service.get_user()  # Service fetches its own user details
            except AuthenticationError:
                logger.warning(f"Auth error fetching user details from {provider.value}")
                continue  # Try next provider
            except Exception as e:
                logger.error(f"Error fetching user details from {provider.value}: {e}")
                continue  # Try next provider
        raise AuthenticationError('Could not fetch user details from any provider.')

    async def _get_latest_provider_token(self, provider: ProviderType) -> SecretStr | None:
        """
        Placeholder/Needs Review: Token refresh logic is typically handled by Supabase.
        This method might be deprecated unless there's a specific need to manually refresh
        or validate tokens outside the Supabase flow.
        """
        logger.warning("_get_latest_provider_token called, review if token refresh is handled by Supabase.")
        if provider in self.provider_tokens:
            # Returning current token, assuming Supabase keeps it fresh
            return self.provider_tokens[provider].token
        return None

    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[True],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[str, str]]: ...
    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[False],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[ProviderType, SecretStr]]: ...

    async def get_env_vars(
        self,
        expose_secrets: bool = False,
        providers: list[ProviderType] | None = None,
        get_latest: bool = False,  # get_latest might be ignored now
    ) -> dict[ProviderType, SecretStr] | dict[str, str]:
        """
        Retrieves provider tokens from the handler instance.
        Used for exporting tokens to runtime environments.
        """
        if not self.provider_tokens:
            return {}

        env_vars: dict[ProviderType, SecretStr] = {}
        all_providers = list(self.provider_tokens.keys())
        provider_list = providers if providers else all_providers

        for provider in provider_list:
            if provider in self.provider_tokens:
                token_info = self.provider_tokens[provider]
                # Ignore get_latest flag for now, assume Supabase handles refresh
                if token_info and token_info.token:
                    env_vars[provider] = token_info.token

        if not expose_secrets:
            return env_vars
        return self.expose_env_vars(env_vars)

    def expose_env_vars(self, env_secrets: dict[ProviderType, SecretStr]) -> dict[str, str]:
        """
        Return string values instead of typed values for environment secrets.
        Called just before exporting secrets to runtime, or setting secrets in the event stream.
        """
        exposed_envs = {}
        for provider, token in env_secrets.items():
            env_key = ProviderHandler.get_provider_env_key(provider)
            exposed_envs[env_key] = token.get_secret_value()
        return exposed_envs

    @classmethod
    def check_cmd_action_for_provider_token_ref(cls, event: Action) -> list[ProviderType]:
        """
        Detect if agent run action is using a provider token (e.g. $GITHUB_TOKEN).
        Returns a list of providers which are called by the agent.
        """
        if not isinstance(event, CmdRunAction):
            return []
        called_providers = []
        for provider in ProviderType:
            env_key = ProviderHandler.get_provider_env_key(provider)
            # Check both upper and lower case just in case
            if env_key.upper() in event.command or f'${env_key.upper()}' in event.command or \
               env_key.lower() in event.command or f'${env_key.lower()}' in event.command:
                called_providers.append(provider)
        return called_providers

    @classmethod
    def get_provider_env_key(cls, provider: ProviderType) -> str:
        """
        Map ProviderType value to the environment variable name in the runtime.
        Uses uppercase convention for environment variables.
        """
        return f'{provider.value.upper()}_TOKEN'

'''
## openhands\integrations\service_types.py:-
'''
from enum import Enum
from typing import Protocol

from pydantic import BaseModel, SecretStr


class TaskType(str, Enum):
    MERGE_CONFLICTS = 'MERGE_CONFLICTS'
    FAILING_CHECKS = 'FAILING_CHECKS'
    UNRESOLVED_COMMENTS = 'UNRESOLVED_COMMENTS'
    OPEN_ISSUE = 'OPEN_ISSUE'
    OPEN_PR = 'OPEN_PR'


class SuggestedTask(BaseModel):
    task_type: TaskType
    repo: str
    issue_number: int
    title: str


class User(BaseModel):
    id: int
    login: str
    avatar_url: str
    company: str | None = None
    name: str | None = None
    email: str | None = None


class Repository(BaseModel):
    id: int
    full_name: str
    stargazers_count: int | None = None
    link_header: str | None = None


class AuthenticationError(ValueError):
    """Raised when there is an issue with GitHub authentication."""

    pass


class UnknownException(ValueError):
    """Raised when there is an issue with GitHub communcation."""

    pass


class GitService(Protocol):
    """Protocol defining the interface for Git service providers"""

    def __init__(
        self,
        user_id: str,
        token: SecretStr | None = None,
        # external_auth_id: str | None = None,
        external_auth_token: SecretStr | None = None,
        external_token_manager: bool = False,
    ) -> None:
        """Initialize the service with authentication details"""
        ...

    async def get_latest_token(self) -> SecretStr | None:
        """Get latest working token of the user"""
        ...

    async def get_user(self) -> User:
        """Get the authenticated user's information"""
        ...

    async def search_repositories(
        self,
        query: str,
        per_page: int,
        sort: str,
        order: str,
    ) -> list[Repository]:
        """Search for repositories"""
        ...

    async def get_repositories(
        self,
        page: int,
        per_page: int,
        sort: str,
        installation_id: int | None,
    ) -> list[Repository]:
        """Get repositories for the authenticated user"""

'''
## openhands\integrations\utils.py:-
'''
from pydantic import SecretStr

from openhands.integrations.github.github_service import GitHubService
from openhands.integrations.gitlab.gitlab_service import GitLabService
from openhands.integrations.provider import ProviderType


async def validate_provider_token(token: SecretStr) -> ProviderType | None:
    """
    Determine whether a token is for GitHub or GitLab by attempting to get user info
    from both services.

    Args:
        token: The token to check

    Returns:
        'github' if it's a GitHub token
        'gitlab' if it's a GitLab token
        None if the token is invalid for both services
    """
    # Try GitHub first
    try:
        github_service = GitHubService(token=token)
        await github_service.get_user()
        return ProviderType.GITHUB
    except Exception:
        pass

    # Try GitLab next
    try:
        gitlab_service = GitLabService(token=token)
        await gitlab_service.get_user()
        return ProviderType.GITLAB
    except Exception:
        pass

    return None
'''
## openhands\server\routes\github.py:-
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
## openhands\server\routes\manage_conversations.py:-
'''
from types import MappingProxyType
import uuid
import time
import json
import os
import traceback
import asyncio
from datetime import datetime, timezone
from openhands.utils.conversation_summary import generate_conversation_title
from fastapi import APIRouter, Body, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.message import MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream
from openhands.events.action.agent import RecallAction
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderToken,
    ProviderType,
)
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.runtime import get_runtime_cls
from openhands.server.auth import (
    get_provider_tokens,
    get_user_id,
)
from openhands.server.data_models.conversation_info import ConversationInfo
from openhands.server.data_models.conversation_info_result_set import (
    ConversationInfoResultSet,
)
from openhands.server.session.conversation_init_data import ConversationInitData
from openhands.server.shared import (
    ConversationStoreImpl,
    SettingsStoreImpl,
    config,
    conversation_manager,
    file_store,
    get_supabase,
)
from openhands.server.types import LLMAuthenticationError, MissingSettingsError
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.data_models.conversation_status import ConversationStatus
from openhands.utils.async_utils import wait_all

app = APIRouter(prefix='/api')


class InitSessionRequest(BaseModel):
    selected_repository: str | None = None
    selected_branch: str | None = None
    initial_user_msg: str | None = None
    image_urls: list[str] | None = None


async def _create_new_conversation(
    user_id: str,
    git_provider_tokens: PROVIDER_TOKEN_TYPE | None,
    selected_repository: str | None,
    selected_branch: str | None,
    initial_user_msg: str | None,
    image_urls: list[str] | None,
    attach_convo_id: bool = False,
):
    # Generate correlation ID for tracking this conversation creation
    correlation_id = f"conv_create_{uuid.uuid4().hex[:8]}"
    start_time = time.time()
    
    # Create initial context for logging
    context = {
        "correlation_id": correlation_id,
        "user_id": user_id,
        "operation": "conversation_creation",
        "selected_repository": selected_repository,
        "selected_branch": selected_branch,
        "has_initial_message": bool(initial_user_msg),
        "has_images": bool(image_urls and len(image_urls) > 0)
    }
    
    # Legacy logging for backward compatibility
    logger.info(
        'Creating conversation',
        extra={'signal': 'create_conversation', 'user_id': user_id},
    )
    
    settings_time_start = time.time()
    
    try:
        # Load settings
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()
        
        settings_time_ms = round((time.time() - settings_time_start) * 1000)

        session_init_args: dict = {}
        if settings:
            session_init_args = {**settings.__dict__, **session_init_args}

        # Handle GitHub App installation token for repository cloning
        if selected_repository and user_id:
            logger.info(f"Getting GitHub App installation token for repository: {selected_repository}")
            
            try:
                # Get the installation ID for this user
                sb = await get_supabase()
                if sb:
                    # Get user's installations from database
                    resp = await sb.table("github_installations").select("installation_id").eq("user_id", user_id).execute()
                    
                    if resp.data and len(resp.data) > 0:
                        # Use the first installation (in production, you might want to match by repo)
                        installation_id = resp.data[0]["installation_id"]
                        logger.info(f"Found installation ID: {installation_id} for user {user_id}")
                        
                        # Create GitHub service to get installation token
                        github_service = GithubServiceImpl(user_id=user_id, token=None)
                        
                        # Get installation token
                        installation_token = await github_service._get_installation_token(installation_id)
                        logger.info(f"Successfully obtained GitHub App installation token for installation {installation_id}")
                        
                        # Create ProviderToken
                        github_token = ProviderToken(
                            token=SecretStr(installation_token),
                            token_type="installation"
                        )
                        
                        # Convert MappingProxyType to mutable dict if needed
                        if git_provider_tokens is None:
                            git_provider_tokens = {}
                        elif hasattr(git_provider_tokens, 'items'):
                            # If it's a MappingProxyType or similar, convert to regular dict
                            git_provider_tokens = dict(git_provider_tokens)
                        
                        # Add the GitHub token
                        git_provider_tokens[ProviderType.GITHUB] = github_token
                        logger.info("GitHub App installation token added to provider tokens")
                        
                        # Convert back to MappingProxyType as required by ConversationInitData
                        git_provider_tokens = MappingProxyType(git_provider_tokens)
                        
                    else:
                        logger.warning(f"No GitHub App installations found for user {user_id}")
                else:
                    logger.error("Supabase client not available")
                    
            except Exception as e:
                logger.error(f"Error getting GitHub App installation token: {e}", exc_info=True)
                # Don't fail the conversation creation, just log the error
                # The repository won't be cloned but the conversation can still proceed

        # Continue with conversation initialization
        session_init_args['git_provider_tokens'] = git_provider_tokens
        session_init_args['selected_repository'] = selected_repository
        session_init_args['selected_branch'] = selected_branch
        conversation_init_data = ConversationInitData(**session_init_args)
        
        conversation_store = await ConversationStoreImpl.get_instance(config, user_id)

        # Generate unique conversation ID
        conversation_id = uuid.uuid4().hex
        
        while await conversation_store.exists(conversation_id):
            # Legacy logging
            logger.warning(f'Collision on conversation ID: {conversation_id}. Retrying...')
            conversation_id = uuid.uuid4().hex
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        
        # Add the specifically requested info log
        logger.info(
            f"CREATE | sid={conversation_id} user_id={user_id}"
        )
        
        # Legacy logging
        logger.info(
            f'New conversation ID: {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )

        # Generate conversation title
        conversation_title = get_default_conversation_title(conversation_id)

        # Legacy logging
        logger.info(f'Saving metadata for conversation {conversation_id}')
        
        metadata = ConversationMetadata(
            conversation_id=conversation_id,
            user_id=user_id,            
            title=conversation_title,
            selected_repository=selected_repository,
            selected_branch=selected_branch,
        )
        
        await conversation_store.save_metadata(metadata)

        # Legacy logging
        logger.info(
            f'Starting agent loop for conversation {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )
        
        # Handle initial message
        initial_message_action = None
        if initial_user_msg or image_urls:
            user_msg = (
                initial_user_msg.format(conversation_id)
                if attach_convo_id and initial_user_msg
                else initial_user_msg
            )
            initial_message_action = MessageAction(
                content=user_msg or '',
                image_urls=image_urls or [],
            )
                        
        # Start agent loop with optional initial message
        await conversation_manager.maybe_start_agent_loop(
            conversation_id,
            conversation_init_data,
            user_id,
            initial_user_msg=initial_message_action,
        )
        
        # Legacy logging
        logger.info(f'Finished initializing conversation {conversation_id}')

        return conversation_id
        
    except (LLMAuthenticationError, MissingSettingsError) as e:
        # These errors are already logged above, just re-raise
        raise
    except Exception as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        
        raise


@app.post('/conversations')
async def new_conversation(request: Request, data: InitSessionRequest):
    """Initialize a new session or join an existing one.

    After successful initialization, the client should connect to the WebSocket
    using the returned conversation ID.
    """
    correlation_id = f"api_newconv_{uuid.uuid4().hex[:8]}"
    user_id = get_user_id(request)
    
    context = {
        "correlation_id": correlation_id,
        "user_id": user_id,
        "operation": "api_new_conversation",
        "client_ip": request.client.host if hasattr(request, 'client') else "unknown",
        "selected_repository": data.selected_repository,
        "has_initial_message": bool(data.initial_user_msg),
        "has_images": bool(data.image_urls and len(data.image_urls) > 0)
    }
    
    # Legacy logging
    logger.info(f'Initializing new conversation for user {user_id} with repository: {data.selected_repository}')
    
    provider_tokens = get_provider_tokens(request)
    selected_repository = data.selected_repository
    selected_branch = data.selected_branch
    initial_user_msg = data.initial_user_msg
    image_urls = data.image_urls or []

    try:
        # Create conversation with initial message
        conversation_id = await _create_new_conversation(
            user_id,
            provider_tokens,
            selected_repository,
            selected_branch,
            initial_user_msg,
            image_urls,
        )
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id

        return JSONResponse(
            content={'status': 'ok', 'conversation_id': conversation_id}
        )
    except MissingSettingsError as e:

        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    except LLMAuthenticationError as e:
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'STATUS$ERROR_LLM_AUTHENTICATION',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )
    except Exception as e:
        logger.error(f"Error creating conversation: {e}", exc_info=True)
        return JSONResponse(
            content={
                'status': 'error',
                'message': 'Internal server error',
                'msg_id': 'STATUS$INTERNAL_ERROR',
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@app.get('/conversations')
async def search_conversations(
    request: Request,
    page_id: str | None = None,
    limit: int = 20,
) -> ConversationInfoResultSet:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    
    # Search with age filtering applied at the store level
    conversation_metadata_result_set = await conversation_store.search(
        page_id=page_id, 
        limit=limit, 
        max_age_seconds=config.conversation_max_age_seconds
    )
    
    # Results are already filtered by age in the store
    filtered_results = conversation_metadata_result_set.results

    conversation_ids = set(
        conversation.conversation_id for conversation in filtered_results
    )
    running_conversations = await conversation_manager.get_running_agent_loops(
        get_user_id(request), set(conversation_ids)
    )
    result = ConversationInfoResultSet(
        results=await wait_all(
            _get_conversation_info(
                conversation=conversation,
                is_running=conversation.conversation_id in running_conversations,
            )
            for conversation in filtered_results
        ),
        next_page_id=conversation_metadata_result_set.next_page_id,
    )
    return result


@app.get('/conversations/{conversation_id}')
async def get_conversation(
    conversation_id: str, request: Request
) -> ConversationInfo | None:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    try:
        metadata = await conversation_store.get_metadata(conversation_id)
        is_running = await conversation_manager.is_agent_loop_running(get_user_id(request), conversation_id)
                    
        conversation_info = await _get_conversation_info(metadata, is_running)
        return conversation_info
    except FileNotFoundError:
        return None


def get_default_conversation_title(conversation_id: str) -> str:
    """
    Generate a default title for a conversation.

    Args:
        conversation_id: The ID of the conversation

    Returns:
        A default title string
    """
    return 'Untitled'


async def auto_generate_title(conversation_id: str, user_id: str) -> str:
    """
    Auto-generate a title for a conversation based on the first user message.
    Uses LLM-based title generation if available, otherwise falls back to a simple truncation.

    Args:
        conversation_id: The ID of the conversation
        user_id: The ID of the user

    Returns:
        A generated title string
    """
    # Wait 5 seconds to allow user events to be fully processed and stored
    await asyncio.sleep(5)

    try:
        # Try the KooderAgent stream first (primary agent that receives user messages)
        event_stream = EventStream(conversation_id, file_store, user_id, agent_name="KooderAgent")

        # Find the first user message
        first_user_message = None
        event_count = 0
        user_event_count = 0

        for event in event_stream.get_events():
            event_count += 1

            if event.source == EventSource.USER:
                user_event_count += 1

                if isinstance(event, MessageAction):
                    if event.content and event.content.strip():
                        first_user_message = event.content
                        break

                elif RecallAction and isinstance(event, RecallAction):
                    if hasattr(event.args, 'query') and event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        break

                elif hasattr(event, 'args') and hasattr(event.args, 'query'):
                    if event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        break

                elif hasattr(event, 'content') and event.content:
                    if event.content.strip():
                        first_user_message = event.content
                        break

        if not first_user_message:
            logger.warning(f'No user message found in {event_count} events for conversation {conversation_id}')
            return ''

        # Try LLM-based title generation first
        try:
            sm_llm = config.get_llm_config('conversation_title_llm')
            if sm_llm:
                llm_title = await generate_conversation_title(first_user_message, sm_llm)
                if llm_title:
                    return llm_title
                else:
                    logger.warning('LLM returned empty title')
            else:
                logger.warning('No LLM config available for sm_llm')

        except ImportError as e:
            logger.error(f'Import error during LLM title generation: {e}')
        except Exception as e:
            logger.error(f'Error using LLM for title generation: {e}', exc_info=True)

        # Fall back to simple truncation if LLM generation fails or is unavailable
        first_user_message = first_user_message.strip()
        title = first_user_message[:30]
        if len(first_user_message) > 30:
            title += '...'
        return title

    except FileNotFoundError as e:
        logger.error(f'FileNotFoundError while generating title for {conversation_id}: {e}')
    except Exception as e:
        logger.error(f'Unexpected error generating title for {conversation_id}: {e}', exc_info=True)

    logger.warning(f'Returning empty title for conversation {conversation_id}')
    return ''


@app.patch('/conversations/{conversation_id}')
async def update_conversation(
    request: Request, conversation_id: str, title: str = Body(embed=True)
) -> bool:
    user_id = get_user_id(request)
    conversation_store = await ConversationStoreImpl.get_instance(
        config, user_id
    )
    metadata = await conversation_store.get_metadata(conversation_id)
    if not metadata:
        return False

    # If title is empty or unspecified, auto-generate it
    if not title or title.isspace():
        title = await auto_generate_title(conversation_id, user_id)
        
        # If we still don't have a title, use the default
        if not title or title.isspace():
            title = get_default_conversation_title(conversation_id)

    metadata.title = title
    await conversation_store.save_metadata(metadata)
    return True


@app.delete('/conversations/{conversation_id}')
async def delete_conversation(
    conversation_id: str,
    request: Request,
) -> bool:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    try:
        await conversation_store.get_metadata(conversation_id)
    except FileNotFoundError:
        return False
    user_id = get_user_id(request)
    is_running = await conversation_manager.is_agent_loop_running(user_id, conversation_id)
    if is_running:
        await conversation_manager.close_session(conversation_id)
    runtime_cls = get_runtime_cls(config.runtime)
    await runtime_cls.delete(conversation_id)
    await conversation_store.delete_metadata(conversation_id)
    return True


async def _get_conversation_info(
    conversation: ConversationMetadata,
    is_running: bool,
) -> ConversationInfo | None:
    try:
        title = conversation.title
        if not title:
            title = get_default_conversation_title(conversation.conversation_id)
        return ConversationInfo(
            conversation_id=conversation.conversation_id,
            title=title,
            last_updated_at=conversation.last_updated_at,
            created_at=conversation.created_at,
            selected_repository=conversation.selected_repository,
            status=(
                ConversationStatus.RUNNING if is_running else ConversationStatus.STOPPED
            ),
        )
    except Exception as e:
        logger.error(
            f'Error loading conversation {conversation.conversation_id}: {str(e)}',
            extra={'session_id': conversation.conversation_id},
        )
        return None
'''
## openhands\runtime\base.py:-
'''
import asyncio
import atexit
import copy
import json
import os
import random
import shutil
import string
import tempfile
from abc import abstractmethod
from pathlib import Path
from types import MappingProxyType
from typing import Callable, cast, List, TYPE_CHECKING
from zipfile import ZipFile

import httpx
from pydantic import SecretStr

from openhands.core.config import AppConfig, SandboxConfig
from openhands.core.exceptions import AgentRuntimeDisconnectedError
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventSource, EventStreamSubscriber
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
    TaskTrackingAction,
)
from openhands.events.action.mcp import MCPAction
from openhands.events.event import Event
from openhands.events.observation import (
    AgentThinkObservation,
    CmdOutputObservation,
    ErrorObservation,
    FileReadObservation,
    NullObservation,
    Observation,
    TaskTrackingObservation,
    UserRejectObservation,
)
from openhands.events.serialization.action import ACTION_TYPE_TO_CLASS
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderHandler,
    ProviderType,
)
from openhands.microagent import (
    BaseMicroAgent,
    load_microagents_from_dir,
)
from openhands.runtime.plugins import (
    JupyterRequirement,
    PluginRequirement,
    VSCodeRequirement,
)
from openhands.runtime.utils.edit import FileEditRuntimeMixin
from openhands.utils.async_utils import (
    GENERAL_TIMEOUT,
    call_async_from_sync,
    call_sync_from_async,
)

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType # For type hinting

STATUS_MESSAGES = {
    'STATUS$STARTING_RUNTIME': 'Starting runtime...',
    'STATUS$STARTING_CONTAINER': 'Starting container...',
    'STATUS$PREPARING_CONTAINER': 'Preparing container...',
    'STATUS$CONTAINER_STARTED': 'Container started.',
    'STATUS$WAITING_FOR_CLIENT': 'Waiting for client...',
    'STATUS$SETTING_UP_WORKSPACE': 'Setting up workspace...',
}


def _default_env_vars(sandbox_config: SandboxConfig) -> dict[str, str]:
    ret = {}
    for key in os.environ:
        if key.startswith('SANDBOX_ENV_'):
            sandbox_key = key.removeprefix('SANDBOX_ENV_')
            ret[sandbox_key] = os.environ[key]
    if sandbox_config.enable_auto_lint:
        ret['ENABLE_AUTO_LINT'] = 'true'
    return ret


class Runtime(FileEditRuntimeMixin):
    """The runtime is how the agent interacts with the external environment.
    This includes a bash sandbox, a browser, and filesystem interactions.

    sid is the session id, which is used to identify the current user session.
    """

    sid: str
    config: AppConfig
    initial_env_vars: dict[str, str]
    attach_to_existing: bool
    status_callback: Callable | None
    event_streams: List["EventStreamType"]
    _runtime_initialized: bool = False
    
    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"], # Changed from single EventStream to List[EventStream]
        user_id: str | None,
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = False,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
    ):
        self.sid = sid
        self.event_streams = event_streams # Store the list of event streams
        for i, stream in enumerate(self.event_streams):
            # Create a unique callback_id for each stream subscription, e.g., runtime-KooderAgent
            # Ensure agent_name is not None for this to be fully unique, or use index as fallback.
            agent_id_suffix = stream.agent_name if stream.agent_name else f"stream_{i}"
            callback_id = f"{EventStreamSubscriber.RUNTIME.value}-{agent_id_suffix}"
            stream.subscribe(
                EventStreamSubscriber.RUNTIME, self.on_event, callback_id
            )
            logger.info(f"Runtime subscribed to event stream for agent: {stream.agent_name or f'stream_{i}'} with callback_id: {callback_id}")

        self.plugins = (
            copy.deepcopy(plugins) if plugins is not None and len(plugins) > 0 else []
        )
        # add VSCode plugin if not in headless mode
        if not headless_mode:
            self.plugins.append(VSCodeRequirement())

        self.status_callback = status_callback
        self.attach_to_existing = attach_to_existing

        self.config = copy.deepcopy(config)
        atexit.register(self.close)

        self.initial_env_vars = _default_env_vars(config.sandbox)
        if env_vars is not None:
            self.initial_env_vars.update(env_vars)

        self.provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens
            or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({})),
            # external_auth_id=user_id,
            # external_token_manager=True,
        )
        raw_env_vars: dict[str, str] = call_async_from_sync(
            self.provider_handler.get_env_vars, GENERAL_TIMEOUT, True, None, False
        )
        self.initial_env_vars.update(raw_env_vars)

        self._vscode_enabled = any(
            isinstance(plugin, VSCodeRequirement) for plugin in self.plugins
        )

        # Load mixins
        FileEditRuntimeMixin.__init__(
            self, enable_llm_editor=config.get_agent_config().codeact_enable_llm_editor
        )

        self.user_id = user_id

        # TODO: remove once done debugging expired github token
        self.prev_token: SecretStr | None = None

    @property
    def runtime_initialized(self) -> bool:
        return self._runtime_initialized
    
    def setup_initial_env(self) -> None:
        if self.attach_to_existing:
            return
        logger.debug(f'Adding env vars: {list(self.initial_env_vars.keys())}') # Log keys only for security
        self.add_env_vars(self.initial_env_vars)
        if self.config.sandbox.runtime_startup_env_vars:
            self.add_env_vars(self.config.sandbox.runtime_startup_env_vars)

    def close(self) -> None:
        """
        This should only be called by conversation manager or closing the session.
        If called for instance by error handling, it could prevent recovery.
        """
        pass

    @classmethod
    async def delete(cls, conversation_id: str) -> None:
        pass

    def log(self, level: str, message: str) -> None:
        message = f'[runtime {self.sid}] {message}'
        getattr(logger, level)(message, stacklevel=2)

    def send_status_message(self, message_id: str):
        """Sends a status message if the callback function was provided."""
        if self.status_callback:
            msg = STATUS_MESSAGES.get(message_id, '')
            self.status_callback('info', message_id, msg)

    def send_error_message(self, message_id: str, message: str):
        if self.status_callback:
            self.status_callback('error', message_id, message)

    # ====================================================================

    def add_env_vars(self, env_vars: dict[str, str]) -> None:
        env_vars_upper = {key.upper(): value for key, value in env_vars.items()}
        logger.debug(f"Adding env vars to runtime: {list(env_vars_upper.keys())}") # Log keys

        # Add env vars to the IPython shell (if Jupyter is used)
        if any(isinstance(plugin, JupyterRequirement) for plugin in self.plugins):
            code = 'import os\n'
            for key, value in env_vars_upper.items():
                # Note: json.dumps gives us nice escaping for free
                code += f'os.environ["{key}"] = {json.dumps(value)}\n'
            code += '\n'
            # This action will be processed by the runtime and its observation sent back via an event stream.
            # The specific stream doesn't matter as much for this internal setup action, 
            # but ideally, it's tied to a primary or system-level stream if one exists.
            # For now, this synchronous call implies direct execution within the runtime's context.
            self.run_ipython(IPythonRunCellAction(code=code))
            logger.debug('Added env vars to IPython')

        # Add env vars to the Bash shell and .bashrc for persistence
        cmd = ''
        bashrc_cmd = ''
        for key, value in env_vars_upper.items():
            # Note: json.dumps gives us nice escaping for free
            cmd += f'export {key}={json.dumps(value)}; '
            # Add to .bashrc if not already present
            bashrc_cmd += f'grep -q "^export {key}=" ~/.bashrc || echo "export {key}={json.dumps(value)}" >> ~/.bashrc; '
        if not cmd:
            return
        cmd = cmd.strip()
        
        obs = self.run(CmdRunAction(command=cmd))
        if not isinstance(obs, CmdOutputObservation) or obs.exit_code != 0:
            # Log specific env vars that failed if possible, or at least the keys
            logger.error(f'Failed to add env vars [{list(env_vars_upper.keys())}] to environment: {obs.content}')
            raise RuntimeError(f'Failed to add env vars to environment: {obs.content}')

        # Add to .bashrc for persistence
        bashrc_cmd = bashrc_cmd.strip()
        obs_bashrc = self.run(CmdRunAction(command=bashrc_cmd))
        if not isinstance(obs_bashrc, CmdOutputObservation) or obs_bashrc.exit_code != 0:
            logger.error(f'Failed to add env vars [{list(env_vars_upper.keys())}] to .bashrc: {obs_bashrc.content}')
            raise RuntimeError(f'Failed to add env vars to .bashrc: {obs_bashrc.content}')
        logger.debug(f"Successfully added env vars to bash and .bashrc: {list(env_vars_upper.keys())}")

    # Modified signature to include originating_stream
    def on_event(self, event: Event, originating_stream: "EventStreamType") -> None:
        if isinstance(event, Action):
            if originating_stream._queue_loop is None:
                logger.error(
                    f"EventStream for agent {originating_stream.agent_name} has no queue loop to schedule coroutine."
                )
                return

            # Schedule the async _handle_action coroutine to run on the event stream's loop
            asyncio.run_coroutine_threadsafe(
                self._handle_action(event, originating_stream),
                originating_stream._queue_loop,
            )

    # Modified signature for _export_latest_git_provider_tokens
    async def _export_latest_git_provider_tokens(self, event: Action, originating_stream: "EventStreamType") -> None:
        """
        Refresh runtime provider tokens when agent attemps to run action with provider token
        """
        if not self.user_id:
            return

        providers_called = ProviderHandler.check_cmd_action_for_provider_token_ref(
            event
        )

        if not providers_called:
            return

        logger.info(f'Fetching latest git provider tokens for runtime: {self.sid} due to action on stream: {originating_stream.agent_name}')
        env_vars = await self.provider_handler.get_env_vars(
            providers=providers_called, expose_secrets=False, get_latest=True
        )

        if not env_vars:
            return
        
        # Example for GitHub, extend if other providers are used similarly
        if ProviderType.GITHUB in env_vars:
            raw_token = env_vars[ProviderType.GITHUB].get_secret_value()
            # Simplified logging for token change
            logger.info(f"Updating GitHub token in runtime {self.sid} (length: {len(raw_token)})")
            self.prev_token = SecretStr(raw_token)

        try:
            # Secrets should be associated with the specific stream that triggered this action, if applicable,
            # or all streams if secrets are global to the runtime session.
            # For now, updating all, but this could be refined.
            for stream in self.event_streams:
                 await self.provider_handler.set_event_stream_secrets(stream, env_vars=env_vars)
            self.add_env_vars(self.provider_handler.expose_env_vars(env_vars))
        except Exception as e:
            logger.warning(f'Failed to export latest git provider tokens to runtime: {self.sid}, {e}')

    # Enhanced error handling with comprehensive logging and proper observation flow

    async def _handle_action(self, event: Action, originating_stream: "EventStreamType") -> None:
        # logger.info(f"🔍 RUNTIME_DEBUG: Starting _handle_action for {event.action} on stream {originating_stream.agent_name}")
        
        if event.timeout is None:
            event.set_hard_timeout(self.config.sandbox.timeout, blocking=False)
        assert event.timeout is not None
        
        try:
            # logger.info(f"🔍 RUNTIME_DEBUG: About to export git tokens for action {event.id}")
            await self._export_latest_git_provider_tokens(event, originating_stream)
            
            # logger.info(f"🔍 RUNTIME_DEBUG: About to call run_action for {event.action}")
            if isinstance(event, MCPAction):
                observation: Observation = await self.call_tool_mcp(event)
            else:
                observation = await call_sync_from_async(self.run_action, event)
            # logger.info(f"🔍 RUNTIME_DEBUG: run_action completed successfully, got observation type: {type(observation).__name__}")
            
        except Exception as e:
            error_message = f'{type(e).__name__}: {str(e)}'
            # logger.info(f"🔍 RUNTIME_DEBUG: Exception caught in _handle_action: {error_message}")
            # logger.info(f"🔍 RUNTIME_DEBUG: Exception type: {type(e)}")
            # logger.info(f"🔍 RUNTIME_DEBUG: Full exception: {repr(e)}")
            
            # Check if this is a recoverable error that should just be sent to LLM
            if self._is_recoverable_error(e):
                # logger.info(f"🔍 RUNTIME_DEBUG: Error classified as RECOVERABLE, creating ErrorObservation")
                # Return ErrorObservation through normal flow instead of directly adding to stream
                observation = ErrorObservation(
                    content=f"Action failed: {error_message}. Please try a different approach."
                )
                observation._cause = event.id
                observation.tool_call_metadata = event.tool_call_metadata
                # logger.info(f"🔍 RUNTIME_DEBUG: Created ErrorObservation, will process normally")
            else:
                # logger.info(f"🔍 RUNTIME_DEBUG: Error classified as CRITICAL, using system error handling")
                # Critical errors - use existing error handling
                err_id = self._get_error_id(e)
                self.log('error', f'CRITICAL error while running action: {error_message} on stream {originating_stream.agent_name}')
                self.log('error', f'Problematic action: {str(event)}')
                self.send_error_message(err_id, error_message)
                return

        # Normal observation processing flow
        # logger.info(f"🔍 RUNTIME_DEBUG: Processing observation normally, setting cause and metadata")
        observation._cause = event.id
        observation.tool_call_metadata = event.tool_call_metadata

        source = event.source if event.source else EventSource.AGENT
        if isinstance(observation, NullObservation):
            # logger.info(f"🔍 RUNTIME_DEBUG: Got NullObservation, returning without adding to stream")
            return
        
        # logger.info(f"🔍 RUNTIME_DEBUG: Adding observation to stream for agent {originating_stream.agent_name}")
        originating_stream.add_event(observation, source)
        # logger.info(f"🔍 RUNTIME_DEBUG: Successfully added observation to stream")

    def _is_recoverable_error(self, error: Exception) -> bool:
        """Check if error should be silently sent to LLM instead of stopping system."""
        
        error_msg_lower = str(error).lower()
        
        # Recoverable errors - send to LLM silently
        recoverable_patterns = [
            'tree_sitter',           # Missing syntax highlighting packages
            'language not supported',
            'language css is not supported',
            'module not found',      # Missing optional modules  
            'import error',          # Import issues for optional features
            'no module named',
            'syntax error',          # Code syntax issues
            'invalid syntax',
            'indentation error',
        ]
        
        if any(pattern in error_msg_lower for pattern in recoverable_patterns):
            return True
            
        # Critical errors that should stop system
        critical_patterns = [
            'permission denied',
            'connection refused', 
            'no space left on device',
            'out of memory',
            'cannot allocate memory',
        ]
        
        if any(pattern in error_msg_lower for pattern in critical_patterns):
            return False
            
        # Check error types
        critical_error_types = (
            httpx.NetworkError,
            AgentRuntimeDisconnectedError, 
            ConnectionError,
        )
        
        if isinstance(error, critical_error_types):
            return False
            
        # Default to recoverable - let LLM handle unknown errors
        return True

    def _get_error_id(self, error: Exception) -> str:
        """Get appropriate error ID for critical errors."""
        if isinstance(error, (httpx.NetworkError, AgentRuntimeDisconnectedError)):
            return 'STATUS$ERROR_RUNTIME_DISCONNECTED'
        elif isinstance(error, (OSError, PermissionError)):
            return 'STATUS$ERROR_FILESYSTEM'
        elif 'memory' in str(error).lower():
            return 'STATUS$ERROR_OUT_OF_MEMORY'
        else:
            return 'STATUS$ERROR_CRITICAL'

    def clone_repo(
        self,
        git_provider_tokens: PROVIDER_TOKEN_TYPE,
        selected_repository: str,
        selected_branch: str | None,
    ) -> str:
        if (
            ProviderType.GITHUB not in git_provider_tokens
            or not git_provider_tokens[ProviderType.GITHUB].token
            or not selected_repository
        ):
            raise ValueError(
                'github_token and selected_repository must be provided to clone a repository'
            )

        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$SETTING_UP_WORKSPACE', 'Setting up workspace...'
            )

        github_token: SecretStr = git_provider_tokens[ProviderType.GITHUB].token
        token_value = github_token.get_secret_value()
        
        # Check if this is a GitHub App installation token (starts with ghs_)
        # GitHub App tokens need x-access-token as the username
        if token_value.startswith('ghs_'):
            url = f'https://x-access-token:{token_value}@github.com/{selected_repository}.git'
        else:
            # Regular personal access token or OAuth token
            url = f'https://{token_value}@github.com/{selected_repository}.git'
        
        dir_name = selected_repository.split('/')[-1]

        # Generate a random branch name to avoid conflicts
        random_str = ''.join(
            random.choices(string.ascii_lowercase + string.digits, k=8)
        )
        openhands_workspace_branch = f'openhands-workspace-{random_str}'

        # Clone repository command
        clone_command = f'git clone {url} {dir_name}'

        # Checkout to appropriate branch
        checkout_command = (
            f'git checkout {selected_branch}'
            if selected_branch
            else f'git checkout -b {openhands_workspace_branch}'
        )

        action = CmdRunAction(
            command=f'{clone_command} ; cd {dir_name} ; {checkout_command}',
        )
        self.log('info', f'Cloning repo: {selected_repository}')
        obs = self.run_action(action)
        
        # Check if clone was successful
        if isinstance(obs, CmdOutputObservation):
            if obs.exit_code != 0:
                self.log('error', f'Clone failed: {obs.content}')
                raise RuntimeError(f'Failed to clone repository: {obs.content}')
        
        return dir_name

    def maybe_run_setup_script(self):
        """Run .openhands/setup.sh if it exists in the workspace or repository."""
        setup_script = '.openhands/setup.sh'
        read_obs = self.read(FileReadAction(path=setup_script))
        if isinstance(read_obs, ErrorObservation):
            return

        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$SETTING_UP_WORKSPACE', 'Setting up workspace...'
            )

        action = CmdRunAction(f'chmod +x {setup_script} && source {setup_script}')
        obs = self.run_action(action)
        if isinstance(obs, CmdOutputObservation) and obs.exit_code != 0:
            self.log('error', f'Setup script failed: {obs.content}')

    def get_microagents_from_selected_repo(
        self, selected_repository: str | None
    ) -> list[BaseMicroAgent]:
        """Load microagents from the selected repository.
        If selected_repository is None, load microagents from the current workspace.
        This is the main entry point for loading microagents.
        """

        loaded_microagents: list[BaseMicroAgent] = []
        workspace_root = Path(self.config.workspace_mount_path_in_sandbox)
        microagents_dir = workspace_root / '.openhands' / 'microagents'
        repo_root = None
        if selected_repository:
            repo_root = workspace_root / selected_repository.split('/')[-1]
            microagents_dir = repo_root / '.openhands' / 'microagents'
        self.log(
            'info',
            f'Selected repo: {selected_repository}, loading microagents from {microagents_dir} (inside runtime)',
        )

        # Legacy Repo Instructions
        # Check for legacy .openhands_instructions file
        obs = self.read(
            FileReadAction(path=str(workspace_root / '.openhands_instructions'))
        )
        if isinstance(obs, ErrorObservation) and repo_root is not None:
            # If the instructions file is not found in the workspace root, try to load it from the repo root
            self.log(
                'debug',
                f'.openhands_instructions not present, trying to load from repository {microagents_dir=}',
            )
            obs = self.read(
                FileReadAction(path=str(repo_root / '.openhands_instructions'))
            )

        if isinstance(obs, FileReadObservation):
            self.log('info', 'openhands_instructions microagent loaded.')
            loaded_microagents.append(
                BaseMicroAgent.load(
                    path='.openhands_instructions', file_content=obs.content
                )
            )

        # Load microagents from directory
        files = self.list_files(str(microagents_dir))
        if files:
            self.log('info', f'Found {len(files)} files in microagents directory.')
            zip_path = self.copy_from(str(microagents_dir))
            microagent_folder = tempfile.mkdtemp()

            # Properly handle the zip file
            with ZipFile(zip_path, 'r') as zip_file:
                zip_file.extractall(microagent_folder)

            # Add debug print of directory structure
            self.log('debug', 'Microagent folder structure:')
            for root, _, files in os.walk(microagent_folder):
                relative_path = os.path.relpath(root, microagent_folder)
                self.log('debug', f'Directory: {relative_path}/')
                for file in files:
                    self.log('debug', f'  File: {os.path.join(relative_path, file)}')

            # Clean up the temporary zip file
            zip_path.unlink()
            # Load all microagents using the existing function
            repo_agents, knowledge_agents, task_agents = load_microagents_from_dir(
                microagent_folder
            )
            self.log(
                'info',
                f'Loaded {len(repo_agents)} repo agents, {len(knowledge_agents)} knowledge agents, and {len(task_agents)} task agents',
            )
            loaded_microagents.extend(repo_agents.values())
            loaded_microagents.extend(knowledge_agents.values())
            loaded_microagents.extend(task_agents.values())
            shutil.rmtree(microagent_folder)

        return loaded_microagents

    # Enhanced run_action with logging
    def run_action(self, action: Action) -> Observation:
        """Run an action and return the resulting observation.
        If the action is not runnable in any runtime, a NullObservation is returned.
        If the action is not supported by the current runtime, an ErrorObservation is returned.
        """
        # logger.info(f"🔍 RUNTIME_DEBUG: run_action called for {action.action}")
        
        if not action.runnable:
            # logger.info(f"🔍 RUNTIME_DEBUG: Action not runnable, returning appropriate observation")
            if isinstance(action, AgentThinkAction):
                return AgentThinkObservation('Your thought has been logged.')
            elif isinstance(action, TaskTrackingAction):
                # If `command` is `plan`, write the serialized task list to the file TASKS.md under `.kooder/`
                if action.command == 'plan':
                    content = '# Task List\n\n'
                    for i, task in enumerate(action.task_list, 1):
                        status_icon = {
                            'todo': '⏳',
                            'in_progress': '🔄',
                            'done': '✅',
                        }.get(task.get('status', 'todo'), '⏳')
                        content += f'{i}. {status_icon} {task.get("title", "")}\n{task.get("notes", "")}\n'
                    write_obs = self.write(
                        FileWriteAction(path='.kooder/TASKS.md', content=content)
                    )
                    if isinstance(write_obs, ErrorObservation):
                        return ErrorObservation(
                            f'Failed to write task list to .kooder/TASKS.md: {write_obs.content}'
                        )

                    return TaskTrackingObservation(
                        content=f'Task list has been updated with {len(action.task_list)} items.',
                        command=action.command,
                        task_list=action.task_list,
                    )
                elif action.command == 'view':
                    # If `command` is `view`, read the TASKS.md file and return its content
                    read_obs = self.read(FileReadAction(path='.kooder/TASKS.md'))
                    if isinstance(read_obs, FileReadObservation):
                        return TaskTrackingObservation(
                            content=read_obs.content,
                            command=action.command,
                            task_list=[],  # Empty for view command
                        )
                    else:
                        return TaskTrackingObservation(  # Return observation if error occurs because file might not exist yet
                            command=action.command,
                            task_list=[],
                            content=f'Failed to read the task list. Error: {read_obs.content}',
                        )

            return NullObservation('')
            
        if (
            hasattr(action, 'confirmation_state')
            and action.confirmation_state
            == ActionConfirmationStatus.AWAITING_CONFIRMATION
        ):
            # logger.info(f"🔍 RUNTIME_DEBUG: Action awaiting confirmation, returning NullObservation")
            return NullObservation('')
            
        action_type = action.action  # type: ignore[attr-defined]
        if action_type not in ACTION_TYPE_TO_CLASS:
            # logger.info(f"🔍 RUNTIME_DEBUG: Unknown action type {action_type}")
            return ErrorObservation(f'Action {action_type} does not exist.')
            
        if not hasattr(self, action_type):
            # logger.info(f"🔍 RUNTIME_DEBUG: Action {action_type} not supported in current runtime")
            return ErrorObservation(
                f'Action {action_type} is not supported in the current runtime.'
            )
            
        if (
            getattr(action, 'confirmation_state', None)
            == ActionConfirmationStatus.REJECTED
        ):
            # logger.info(f"🔍 RUNTIME_DEBUG: Action rejected by user")
            return UserRejectObservation(
                'Action has been rejected by the user! Waiting for further user input.'
            )
        
        # logger.info(f"🔍 RUNTIME_DEBUG: Calling specific action method: {action_type}")
        
        # Add try-catch here to catch any exceptions from the specific action methods
        try:
            observation = getattr(self, action_type)(action)
            # logger.info(f"🔍 RUNTIME_DEBUG: Action method completed, got observation: {type(observation).__name__}")
            return observation
        except Exception as e:
            # logger.info(f"🔍 RUNTIME_DEBUG: Exception in action method {action_type}: {type(e).__name__}: {str(e)}")
            
            # Check if it's a recoverable error at this level too
            if self._is_recoverable_error(e):
                # logger.info(f"🔍 RUNTIME_DEBUG: Creating ErrorObservation for recoverable error in action method")
                error_obs = ErrorObservation(
                    content=f"Action {action_type} failed: {str(e)}. Please try a different approach."
                )
                error_obs._cause = action.id
                return error_obs
            else:
                # logger.info(f"🔍 RUNTIME_DEBUG: Re-raising critical error from action method")
                raise  # Re-raise critical errors to be handled at higher level


    # ====================================================================
    # Context manager
    # ====================================================================

    def __enter__(self) -> 'Runtime':
        return self

    def __exit__(self, exc_type, exc_value, traceback) -> None:
        self.close()

    @abstractmethod
    async def connect(self) -> None:
        pass

    # ====================================================================
    # Action execution
    # ====================================================================

    @abstractmethod
    def run(self, action: CmdRunAction) -> Observation:
        pass

    @abstractmethod
    def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        pass

    @abstractmethod
    def read(self, action: FileReadAction) -> Observation:
        pass

    @abstractmethod
    def write(self, action: FileWriteAction) -> Observation:
        pass

    @abstractmethod
    def browse(self, action: BrowseURLAction) -> Observation:
        pass

    @abstractmethod
    def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
        pass
    
    @abstractmethod
    async def call_tool_mcp(self, action: MCPAction) -> Observation:
        pass
    
    # ====================================================================
    # File operations
    # ====================================================================

    @abstractmethod
    def copy_to(self, host_src: str, sandbox_dest: str, recursive: bool = False):
        raise NotImplementedError('This method is not implemented in the base class.')

    @abstractmethod
    def list_files(self, path: str | None = None) -> list[str]:
        """List files in the sandbox.

        If path is None, list files in the sandbox's initial working directory (e.g., /workspace).
        """
        raise NotImplementedError('This method is not implemented in the base class.')

    @abstractmethod
    def copy_from(self, path: str) -> Path:
        """Zip all files in the sandbox and return a path in the local filesystem."""
        raise NotImplementedError('This method is not implemented in the base class.')

    # ====================================================================
    # VSCode
    # ====================================================================

    @property
    def vscode_enabled(self) -> bool:
        return self._vscode_enabled

    @property
    def vscode_url(self) -> str | None:
        raise NotImplementedError('This method is not implemented in the base class.')

    @property
    def web_hosts(self) -> dict[str, int]:
        return {}

    @property
    def additional_agent_instructions(self) -> str:
        return ''
'''



# Frontend:-
## frontend\src\api\github.ts:-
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
## frontend\src\api\open-hands-axios.ts:-
'''
/* FILE STATUS: REWRITE (2025-07-03)
 * Path: frontend/src/api/open-hands-axios.ts
 * Summary: Fixed token refresh race conditions
 */

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { supabase } from '#/lib/supabaseClient';

export const openHands = axios.create({
  baseURL:
    import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/+$/, '') ||
    window.location.origin,
  withCredentials: false,
});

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

// REQUEST interceptor - always get fresh token
openHands.interceptors.request.use(async (config) => {
  // Always get fresh session to avoid expired tokens
  try {
    const { data, error } = await supabase.auth.getSession();
    
    // If session is expired, refresh it
    if (error || !data.session) {
      const refreshResult = await supabase.auth.refreshSession();
      if (refreshResult.data?.session?.access_token) {
        config.headers!.Authorization = `Bearer ${refreshResult.data.session.access_token}`;
      }
    } else if (data.session?.access_token) {
      config.headers!.Authorization = `Bearer ${data.session.access_token}`;
    }
  } catch (e) {
    console.error('[Axios] Failed to get/refresh session:', e);
  }

  // Remove GitHub token header (not needed in P1)
  if (config.headers) {
    delete (config.headers as any)['X-GitHub-Token'];
  }

  return config;
});

// RESPONSE interceptor - handle 401s
let isRefreshing = false;
let refreshQueue: ((token?: string) => void)[] = [];

openHands.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalConfig = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Only retry on 401 and if not already retried
    if (error.response?.status === 401 && !originalConfig._retry) {
      originalConfig._retry = true;

      if (isRefreshing) {
        // Wait for ongoing refresh
        return new Promise<AxiosResponse>((resolve, reject) => {
          refreshQueue.push((token) => {
            if (token) {
              originalConfig.headers!.Authorization = `Bearer ${token}`;
              resolve(openHands(originalConfig));
            } else {
              reject(error);
            }
          });
        });
      }

      isRefreshing = true;

      try {
        const { data, error: refreshErr } = await supabase.auth.refreshSession();
        
        if (refreshErr || !data.session) {
          throw refreshErr || new Error('Session refresh failed');
        }

        const newToken = data.session.access_token;
        
        // Process queued requests
        refreshQueue.forEach(cb => cb(newToken));
        refreshQueue = [];
        
        // Retry original request
        originalConfig.headers!.Authorization = `Bearer ${newToken}`;
        return openHands(originalConfig);
        
      } catch (refreshError) {
        // Refresh failed - logout
        refreshQueue.forEach(cb => cb(undefined));
        refreshQueue = [];
        await supabase.auth.signOut();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
'''
## frontend\src\api\open-hands.ts:-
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
## frontend\src\routes\github-app-callback.tsx:-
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
## frontend\src\hooks\query\use-search-repositories.ts:-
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
## frontend\src\hooks\query\use-user-repositories.ts:-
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
## frontend\src\hooks\query\use-app-installations.ts:-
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
## frontend\src\hooks\query\use-app-repositories.ts:-
'''
import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import { retrieveGitHubAppRepositories } from "#/api/github";
import { useAuth } from "#/context/auth-context";
import OpenHands from "#/api/open-hands";

export const useAppRepositories = () => {
  const { user } = useAuth();
  const [installations, setInstallations] = React.useState<number[]>([]);
  
  // Fetch installations directly
  React.useEffect(() => {
    if (user) {
      OpenHands.getGitHubUserInstallationIds()
        .then(ids => setInstallations(ids || []))
        .catch(() => setInstallations([]));
    }
  }, [user]);

  const repos = useInfiniteQuery({
    queryKey: ["repositories", "app", installations],
    queryFn: async ({ pageParam }) => {
      const { repoPage, installationIndex } = pageParam;
      
      if (!installations.length || installationIndex === null) {
        return { data: [], nextPage: null, installationIndex: null };
      }

      return retrieveGitHubAppRepositories(
        installationIndex,  // Now guaranteed to be a number
        installations,
        repoPage || 1,
        30,
      );
    },
    initialPageParam: { installationIndex: 0 as number | null, repoPage: 1 as number | null },
    getNextPageParam: (lastPage) => {
      if (lastPage.nextPage) {
        return {
          installationIndex: lastPage.installationIndex,
          repoPage: lastPage.nextPage,
        };
      }
      if (lastPage.installationIndex !== null && installations.length > 0) {
        return { installationIndex: lastPage.installationIndex, repoPage: 1 };
      }
      return undefined; // Changed from null to undefined for react-query
    },
    enabled: !!user && installations.length > 0,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  // Auto-fetch next page
  const { isSuccess, isFetchingNextPage, hasNextPage, fetchNextPage } = repos;
  React.useEffect(() => {
    if (!isFetchingNextPage && isSuccess && hasNextPage) {
      fetchNextPage();
    }
  }, [isFetchingNextPage, isSuccess, hasNextPage, fetchNextPage]);

  return repos;
};
'''
## frontend\src\components\features\github\github-repo-selector.tsx:-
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
## frontend\src\components\features\github\github-repositories-suggestion-box.tsx:-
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