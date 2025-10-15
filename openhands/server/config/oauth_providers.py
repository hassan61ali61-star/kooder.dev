"""OAuth provider configuration for deployment integrations.

This module defines OAuth configuration for providers like Netlify, Figma, 
Stripe Connect, and Supabase Management API.
"""

from dataclasses import dataclass
from typing import Optional


@dataclass
class OAuthProviderConfig:
    """Configuration for an OAuth provider."""
    
    provider_name: str
    client_id: str
    client_secret: str
    authorize_url: str
    token_url: str
    scopes: Optional[list[str]]  # None means don't send scope parameter at all
    redirect_uri: str
    
    # Optional provider-specific fields
    revoke_url: Optional[str] = None
    user_info_url: Optional[str] = None
    additional_params: Optional[dict[str, str]] = None


class OAuthProviders:
    """Registry of OAuth provider configurations."""
    
    NETLIFY = "netlify"
    FIGMA = "figma"
    STRIPE = "stripe"
    SUPABASE = "supabase"
    VERCEL = "vercel"
    NOTION = "notion"
    
    @staticmethod
    def get_provider_config(
        provider_name: str,
        client_id: str,
        client_secret: str,
        callback_base_url: str,
    ) -> OAuthProviderConfig:
        """Get OAuth configuration for a provider.
        
        Args:
            provider_name: Name of the provider (netlify, figma, stripe, supabase)
            client_id: OAuth client ID
            client_secret: OAuth client secret
            callback_base_url: Base URL for OAuth callbacks (e.g., https://kooder.dev)
            
        Returns:
            OAuthProviderConfig for the specified provider
            
        Raises:
            ValueError: If provider is not supported
        """
        redirect_uri = f"{callback_base_url}/api/oauth/callback/{provider_name}"
        
        if provider_name == OAuthProviders.NETLIFY:
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://app.netlify.com/authorize",
                token_url="https://api.netlify.com/oauth/token",
                scopes=[],  # Netlify doesn't use explicit scopes
                redirect_uri=redirect_uri,
                user_info_url="https://api.netlify.com/api/v1/user",
            )
        
        elif provider_name == OAuthProviders.FIGMA:
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://www.figma.com/oauth/mcp",  # MCP endpoint like Claude uses
                token_url="https://api.figma.com/v1/oauth/token",
                scopes=["mcp:connect"],  # MCP scope like Claude uses
                redirect_uri=redirect_uri,
                user_info_url="https://api.figma.com/v1/me",
            )
        
        elif provider_name == OAuthProviders.STRIPE:
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://connect.stripe.com/oauth/authorize",
                token_url="https://connect.stripe.com/oauth/token",
                scopes=["read_write"],
                redirect_uri=redirect_uri,
                additional_params={
                    "response_type": "code",
                }
            )
        
        elif provider_name == OAuthProviders.SUPABASE:
            # Note: Supabase Management API may use personal access tokens
            # This is a placeholder for potential OAuth support
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://api.supabase.com/v1/oauth/authorize",
                token_url="https://api.supabase.com/v1/oauth/token",
                scopes=["all"],
                redirect_uri=redirect_uri,
                user_info_url="https://api.supabase.com/v1/projects",
            )
        
        elif provider_name == OAuthProviders.VERCEL:
            # Vercel Marketplace Integration uses marketplace installation URL
            # Format: https://vercel.com/integrations/{slug}/new
            # See: https://medium.com/@tony.infisical/guide-to-using-oauth-2-0-to-access-vercel-api-f2f101d33341
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://vercel.com/integrations/kooder-mcp-server/new",
                token_url="https://api.vercel.com/v2/oauth/access_token",
                scopes=None,  # Marketplace integrations don't use scopes in URL
                redirect_uri=redirect_uri,
                user_info_url="https://api.vercel.com/v2/user",
            )
        
        elif provider_name == OAuthProviders.NOTION:
            # Notion uses standard OAuth 2.0 with Basic auth for token exchange
            # Token exchange requires: Authorization: Basic base64(client_id:client_secret)
            # See: https://developers.notion.com/docs/authorization
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://api.notion.com/v1/oauth/authorize",
                token_url="https://api.notion.com/v1/oauth/token",
                scopes=None,  # Notion uses fixed scopes per integration, not passed in URL
                redirect_uri=redirect_uri,
                user_info_url="https://api.notion.com/v1/users/me",
                additional_params={
                    "owner": "user",
                    "response_type": "code",
                }
            )
        
        else:
            raise ValueError(f"Unsupported OAuth provider: {provider_name}")
