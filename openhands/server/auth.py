# FILE STATUS: PARTIAL
# Path: openhands/server/auth.py
# Action: UPDATE
# Lines: Minor adjustments/verification, removed get_github_token/get_github_user_id
# Changes: [Simplified provider token access][Removed specific GitHub getters]

from fastapi import Request
from pydantic import SecretStr

# diff --git a/openhands/server/auth.py b/openhands/server/auth.py
# --- a/openhands/server/auth.py
# +++ b/openhands/server/auth.py
from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderType # MappingProxyType is imported indirectly here
from types import MappingProxyType # Explicit import

# Get provider tokens map directly from request state set by SupabaseAuthMiddleware
def get_provider_tokens(request: Request) -> PROVIDER_TOKEN_TYPE | None:
    """Get the provider tokens map {ProviderType: ProviderToken} from request state."""
    tokens = getattr(request.state, 'provider_tokens', None)
    # Ensure it's the correct type, default to None if not set or wrong type
    if isinstance(tokens, MappingProxyType):
        return tokens
    return None

# Get the Supabase access token from request state
def get_access_token(request: Request) -> SecretStr | None:
    """Get the Supabase access token from request state."""
    token = getattr(request.state, 'access_token', None)
    if isinstance(token, SecretStr):
        return token
    return None

# Get the Supabase user ID from request state
def get_user_id(request: Request) -> str | None:
    """Get the Supabase user ID from request state."""
    user_id = getattr(request.state, 'user_id', None)
    if isinstance(user_id, str):
        return user_id
    return None

# Removed: get_github_token and get_github_user_id
# These are now generalized by accessing the result of get_provider_tokens
# Example usage:
# provider_tokens = get_provider_tokens(request)
# if provider_tokens and ProviderType.GITHUB in provider_tokens:
#     github_token_data = provider_tokens[ProviderType.GITHUB]
#     github_token = github_token_data.token
#     github_user_id = github_token_data.user_id