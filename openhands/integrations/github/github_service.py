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
                        default_branch=repo.get("default_branch"),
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
