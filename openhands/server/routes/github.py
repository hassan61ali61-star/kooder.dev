# FILE STATUS: COMPLETE
# Path: openhands/server/routes/github.py
# Action: REPLACE
# Changes: [Removed /user endpoint][Updated dependencies/error messages][Ensured services use middleware state][Added robust token checks and logging]

from fastapi import APIRouter, Depends, Request, status # Added Request
from fastapi.responses import JSONResponse
from pydantic import SecretStr

# Use the auth helpers that read from request.state populated by SupabaseAuthMiddleware
from openhands.server.auth import get_access_token, get_provider_tokens, get_user_id
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    # ProviderHandler, # Not strictly needed if only handling GitHub here
    ProviderType,
    ProviderToken, # Import ProviderToken for type checking
)
from openhands.integrations.service_types import (
    AuthenticationError,
    Repository,
    SuggestedTask,
    UnknownException,
    # User, # REMOVED - User model from backend is obsolete for this route
)
from openhands.core.logger import openhands_logger as logger # Added logger

# Prefix remains the same
app = APIRouter(prefix='/api/github')


# GET /api/github/repositories
@app.get('/repositories', response_model=list[Repository])
async def get_github_repositories(
    request: Request, # Use Request to access state directly
    page: int = 1,
    per_page: int = 10,
    sort: str = 'pushed',
    installation_id: int | None = None,
    # Remove Depends for state items, get directly from request
):
    user_id = get_user_id(request)
    provider_tokens = get_provider_tokens(request)
    access_token = get_access_token(request) # Supabase token

    # 1. Check if user is authenticated (Supabase token validated)
    if not user_id:
         logger.warning("get_github_repositories: Unauthenticated access attempt (user_id missing).")
         return JSONResponse(
            content={'message': 'Authentication required.'},
            status_code=status.HTTP_401_UNAUTHORIZED,
         )

    # 2. Check if provider_tokens dict exists and contains GitHub entry
    if not provider_tokens or ProviderType.GITHUB not in provider_tokens:
         logger.warning(f"get_github_repositories: GitHub provider token missing in request state for user {user_id}. User metadata keys might be wrong in middleware or user hasn't connected GitHub.")
         # This might mean the user didn't connect GitHub via Supabase OAuth
         return JSONResponse(
            content={'message': 'GitHub account not connected or token unavailable.'},
            status_code=status.HTTP_403_FORBIDDEN, # Use 403 Forbidden as they are authenticated but lack provider access
         )

    # 3. Check if the GitHub token data and the token itself exist
    token_data = provider_tokens[ProviderType.GITHUB]
    if not isinstance(token_data, ProviderToken) or not token_data.token or not token_data.token.get_secret_value():
        logger.warning(f"get_github_repositories: Empty or invalid GitHub provider token found for user {user_id}.")
        return JSONResponse(
            content={'message': 'GitHub token is empty or invalid in session.'},
            status_code=status.HTTP_403_FORBIDDEN,
         )

    logger.info(f"get_github_repositories: Found valid GitHub token for user {user_id}. Provider User ID: {token_data.user_id}")

    # 4. Instantiate service with tokens from request state
    client = GithubServiceImpl(
        user_id=token_data.user_id, # Provider-specific user ID from token_data
        external_auth_id=user_id, # Supabase User ID
        external_auth_token=access_token, # Supabase Access Token (if needed by service implementation)
        token=token_data.token # GitHub OAuth Token
    )

    try:
        # 5. Call the service method
        repos: list[Repository] = await client.get_repositories(
            page, per_page, sort, installation_id
        )
        return repos

    # 6. Handle specific exceptions from the service
    except AuthenticationError as e:
         logger.warning(f"get_github_repositories: GitHub authentication error during API call for user {user_id}: {e}")
         # This usually means the stored token is invalid/expired upstream with GitHub
         return JSONResponse(
            content={'message': f'GitHub authentication failed: {e}. Please reconnect your GitHub account.'},
            status_code=status.HTTP_401_UNAUTHORIZED, # Keep 401 for provider auth errors
         )
    except UnknownException as e:
         logger.error(f"get_github_repositories: Unknown GitHub API error for user {user_id}: {e}", exc_info=True)
         return JSONResponse(
            content={'message': 'An unexpected error occurred while communicating with GitHub.'},
            status_code=status.HTTP_502_BAD_GATEWAY, # 502 might be more appropriate than 500
         )
    # 7. Handle any other unexpected errors
    except Exception as e:
        logger.exception(f"get_github_repositories: Unexpected error for user {user_id}: {e}")
        return JSONResponse(
            content={'message': 'An internal server error occurred.'},
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
         )


# REMOVED: GET /api/github/user endpoint entirely


# GET /api/github/installations
@app.get('/installations', response_model=list[int])
async def get_github_installation_ids(
    request: Request,
):
    user_id = get_user_id(request)
    provider_tokens = get_provider_tokens(request)
    access_token = get_access_token(request)

    if not user_id:
         logger.warning("get_github_installation_ids: Unauthenticated access attempt.")
         return JSONResponse(
            content={'message': 'Authentication required.'},
            status_code=status.HTTP_401_UNAUTHORIZED,
         )

    if not provider_tokens or ProviderType.GITHUB not in provider_tokens:
         logger.warning(f"get_github_installation_ids: GitHub provider token missing for user {user_id}.")
         return JSONResponse(
            content={'message': 'GitHub account not connected or token unavailable.'},
            status_code=status.HTTP_403_FORBIDDEN,
         )

    token_data = provider_tokens[ProviderType.GITHUB]
    if not isinstance(token_data, ProviderToken) or not token_data.token or not token_data.token.get_secret_value():
        logger.warning(f"get_github_installation_ids: Empty or invalid GitHub provider token found for user {user_id}.")
        return JSONResponse(
            content={'message': 'GitHub token is empty or invalid in session.'},
            status_code=status.HTTP_403_FORBIDDEN,
         )

    logger.info(f"get_github_installation_ids: Found valid GitHub token for user {user_id}.")

    client = GithubServiceImpl(
        user_id=token_data.user_id,
        external_auth_id=user_id,
        external_auth_token=access_token,
        token=token_data.token
    )
    try:
        installations_ids: list[int] = await client.get_installation_ids()
        return installations_ids
    except AuthenticationError as e:
         logger.warning(f"get_github_installation_ids: GitHub authentication error for user {user_id}: {e}")
         return JSONResponse(
            content={'message': f'GitHub authentication failed: {e}. Please reconnect your GitHub account.'},
            status_code=status.HTTP_401_UNAUTHORIZED,
         )
    except UnknownException as e:
         logger.error(f"get_github_installation_ids: Unknown GitHub API error for user {user_id}: {e}", exc_info=True)
         return JSONResponse(
            content={'message': 'An unexpected error occurred while communicating with GitHub.'},
            status_code=status.HTTP_502_BAD_GATEWAY,
         )
    except Exception as e:
        logger.exception(f"get_github_installation_ids: Unexpected error for user {user_id}: {e}")
        return JSONResponse(
            content={'message': 'An internal server error occurred.'},
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
         )


# GET /api/github/search/repositories
@app.get('/search/repositories', response_model=list[Repository])
async def search_github_repositories(
    request: Request,
    query: str,
    per_page: int = 5,
    sort: str = 'stars',
    order: str = 'desc',
):
    user_id = get_user_id(request)
    provider_tokens = get_provider_tokens(request)
    access_token = get_access_token(request)

    # Decide if search requires auth. Assuming YES for consistency.
    if not user_id:
         logger.warning("search_github_repositories: Unauthenticated access attempt.")
         return JSONResponse(
            content={'message': 'Authentication required.'},
            status_code=status.HTTP_401_UNAUTHORIZED,
         )

    token_data : ProviderToken | None = None
    github_token: SecretStr | None = None
    provider_user_id: str | None = None

    if provider_tokens and ProviderType.GITHUB in provider_tokens:
        token_data = provider_tokens[ProviderType.GITHUB]
        if isinstance(token_data, ProviderToken) and token_data.token and token_data.token.get_secret_value():
            github_token = token_data.token
            provider_user_id = token_data.user_id
            logger.info(f"search_github_repositories: Using authenticated GitHub search for user {user_id}.")
        else:
            logger.warning(f"search_github_repositories: Invalid/empty GitHub token for user {user_id}. Proceeding unauthenticated.")
            github_token = None # Fallback to unauthenticated
            provider_user_id = None
    else:
        logger.info(f"search_github_repositories: No GitHub token found for user {user_id}. Proceeding unauthenticated.")
        # Allow unauthenticated search by setting token to None

    # Instantiate service potentially without a token
    client = GithubServiceImpl(
        user_id=provider_user_id, # Provider user ID (or None)
        external_auth_id=user_id, # Supabase user ID for context
        external_auth_token=access_token if github_token else None, # Pass Supabase token only if using provider token
        token=github_token # Pass GitHub token (or None)
    )

    try:
        repos: list[Repository] = await client.search_repositories(
            query, per_page, sort, order
        )
        return repos
    except AuthenticationError as e:
         # This should only happen if an invalid token was somehow provided
         logger.warning(f"search_github_repositories: GitHub authentication error for user {user_id}: {e}")
         return JSONResponse(
            content={'message': f'GitHub authentication failed: {e}.'},
            status_code=status.HTTP_401_UNAUTHORIZED,
         )
    except UnknownException as e:
         logger.error(f"search_github_repositories: Unknown GitHub API error for user {user_id} (Query: {query}): {e}", exc_info=True)
         return JSONResponse(
            content={'message': 'An unexpected error occurred while searching GitHub.'},
            status_code=status.HTTP_502_BAD_GATEWAY,
         )
    except Exception as e:
        logger.exception(f"search_github_repositories: Unexpected error for user {user_id} (Query: {query}): {e}")
        return JSONResponse(
            content={'message': 'An internal server error occurred.'},
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
         )


# GET /api/github/suggested-tasks
@app.get('/suggested-tasks', response_model=list[SuggestedTask])
async def get_suggested_tasks(
    request: Request,
):
    user_id = get_user_id(request)
    provider_tokens = get_provider_tokens(request)
    access_token = get_access_token(request)

    if not user_id:
         logger.warning("get_suggested_tasks: Unauthenticated access attempt.")
         return JSONResponse(
            content={'message': 'Authentication required.'},
            status_code=status.HTTP_401_UNAUTHORIZED,
         )

    if not provider_tokens or ProviderType.GITHUB not in provider_tokens:
         logger.warning(f"get_suggested_tasks: GitHub provider token missing for user {user_id}.")
         return JSONResponse(
            content={'message': 'GitHub account not connected or token unavailable.'},
            status_code=status.HTTP_403_FORBIDDEN,
         )

    token_data = provider_tokens[ProviderType.GITHUB]
    if not isinstance(token_data, ProviderToken) or not token_data.token or not token_data.token.get_secret_value():
        logger.warning(f"get_suggested_tasks: Empty or invalid GitHub provider token found for user {user_id}.")
        return JSONResponse(
            content={'message': 'GitHub token is empty or invalid in session.'},
            status_code=status.HTTP_403_FORBIDDEN,
         )

    logger.info(f"get_suggested_tasks: Found valid GitHub token for user {user_id}.")

    client = GithubServiceImpl(
        user_id=token_data.user_id,
        external_auth_id=user_id,
        external_auth_token=access_token,
        token=token_data.token
    )
    try:
        tasks: list[SuggestedTask] = await client.get_suggested_tasks()
        return tasks
    except AuthenticationError as e:
         logger.warning(f"get_suggested_tasks: GitHub authentication error for user {user_id}: {e}")
         return JSONResponse(
            content={'message': f'GitHub authentication failed: {e}. Please reconnect your GitHub account.'},
            status_code=status.HTTP_401_UNAUTHORIZED,
         )
    except UnknownException as e:
         logger.error(f"get_suggested_tasks: Unknown GitHub API error for user {user_id}: {e}", exc_info=True)
         return JSONResponse(
            content={'message': 'An unexpected error occurred while communicating with GitHub.'},
            status_code=status.HTTP_502_BAD_GATEWAY,
         )
    except Exception as e:
        logger.exception(f"get_suggested_tasks: Unexpected error for user {user_id}: {e}")
        return JSONResponse(
            content={'message': 'An internal server error occurred.'},
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
         )