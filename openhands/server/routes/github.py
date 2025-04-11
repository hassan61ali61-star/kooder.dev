# FILE STATUS: COMPLETE
# Path: openhands/server/routes/github.py
# Action: REPLACE
# Changes: [Changed type hints from GithubServiceImpl to GitService protocol]

from fastapi import APIRouter, Depends, status, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import SecretStr

# Import the implementation if needed by the dependency function logic (optional here)
# from openhands.integrations.github.github_service import GithubServiceImpl
# CHANGE: Import the protocol/interface instead for type hinting
from openhands.integrations.service_types import (
    AuthenticationError,
    Repository,
    SuggestedTask,
    UnknownException,
    GitService, # Import the GitService protocol
)
from openhands.integrations.provider import ProviderType # Keep ProviderType if used
# Updated auth imports
from openhands.server.auth import (
     get_token_for_provider, # Might not be needed if service init is simple
     require_user,
     require_github_token,
)
from openhands.core.logger import openhands_logger as logger
# Import the actual implementation class for instantiation inside the dependency
from openhands.integrations.github.github_service import GithubServiceImpl

# Dependency to get a configured GitHub service instance
async def get_github_service(
    # request: Request, # Inject request only if absolutely needed (e.g. for state)
    user_id: str = Depends(require_user), # Ensure user is authenticated
    github_token: SecretStr = Depends(require_github_token) # Ensure GitHub token exists
# CHANGE: Return type hint to the protocol
) -> GitService:
     """Dependency that provides an initialized GitService instance for GitHub."""
     try:
         # Instantiate the specific implementation class
         service = GithubServiceImpl(
             token=github_token,
             # external_auth_id=user_id # Pass Supabase ID if service needs it
         )
         # Return the instance which conforms to the GitService protocol
         return service
     except Exception as e:
          logger.error(f"Failed to initialize GithubServiceImpl for user {user_id}: {e}", exc_info=True)
          raise HTTPException(
              status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
              detail="Failed to initialize GitHub service."
          )

app = APIRouter(prefix='/api/github')

@app.get('/repositories', response_model=list[Repository])
async def get_github_repositories(
    page: int = 1,
    per_page: int = 10,
    sort: str = 'pushed',
    installation_id: int | None = None,
    # CHANGE: Type hint to GitService
    client: GitService = Depends(get_github_service),
):
    """Fetches repositories accessible by the authenticated user's GitHub token."""
    try:
        repos: list[Repository] = await client.get_repositories(
            page, per_page, sort, installation_id
        )
        return repos
    except AuthenticationError as e:
         logger.warning(f"GitHub auth error in get_repositories: {e}")
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except UnknownException as e:
         logger.error(f"GitHub unknown error in get_repositories: {e}")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except Exception as e:
         logger.error(f"Unexpected error in get_repositories: {e}", exc_info=True)
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="An unexpected error occurred getting repositories.")

@app.get('/installations', response_model=list[int])
async def get_github_installation_ids(
    # CHANGE: Type hint to GitService
    client: GitService = Depends(get_github_service),
):
    """Fetches GitHub App installation IDs accessible by the user."""
    # Ensure the implementation supports this method (check GitService protocol)
    if not hasattr(client, 'get_installation_ids'):
         logger.error("get_installation_ids method not found on the resolved GitService implementation.")
         raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Functionality not available.")
    try:
        installations_ids: list[int] = await client.get_installation_ids()
        return installations_ids
    except AuthenticationError as e:
         logger.warning(f"GitHub auth error in get_installation_ids: {e}")
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except UnknownException as e:
         logger.error(f"GitHub unknown error in get_installation_ids: {e}")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except Exception as e:
         logger.error(f"Unexpected error in get_installation_ids: {e}", exc_info=True)
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="An unexpected error occurred getting installations.")

@app.get('/search/repositories', response_model=list[Repository])
async def search_github_repositories(
    query: str,
    per_page: int = 5,
    sort: str = 'stars',
    order: str = 'desc',
    # CHANGE: Type hint to GitService
    client: GitService = Depends(get_github_service),
):
    """Searches public and private GitHub repositories accessible by the user."""
    if not query or not query.strip():
         raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Search query cannot be empty.")
    try:
        repos: list[Repository] = await client.search_repositories(
            query, per_page, sort, order
        )
        return repos
    except AuthenticationError as e:
         logger.warning(f"GitHub auth error in search_repositories: {e}")
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except UnknownException as e:
         logger.error(f"GitHub unknown error in search_repositories: {e}")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except Exception as e:
         logger.error(f"Unexpected error in search_repositories: {e}", exc_info=True)
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="An unexpected error occurred searching repositories.")

@app.get('/suggested-tasks', response_model=list[SuggestedTask])
async def get_suggested_tasks(
     # CHANGE: Type hint to GitService
     client: GitService = Depends(get_github_service),
):
    """Gets suggested tasks (Pull Requests, Issues) for the authenticated user."""
    # Ensure the implementation supports this method (check GitService protocol)
    if not hasattr(client, 'get_suggested_tasks'):
         logger.error("get_suggested_tasks method not found on the resolved GitService implementation.")
         raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Functionality not available.")
    try:
        tasks: list[SuggestedTask] = await client.get_suggested_tasks()
        return tasks
    except AuthenticationError as e:
         logger.warning(f"GitHub auth error in get_suggested_tasks: {e}")
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except UnknownException as e:
         logger.error(f"GitHub unknown error in get_suggested_tasks: {e}")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except Exception as e:
         logger.error(f"Unexpected error in get_suggested_tasks: {e}", exc_info=True)
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="An unexpected error occurred getting suggested tasks.")