"""OAuth provider configuration for deployment integrations.

This module defines OAuth configuration for providers like Netlify, Figma, 
Notion, Linear, Stripe Connect, Supabase, and Vercel.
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
    SENTRY = "sentry"
    SUPABASE = "supabase"
    VERCEL = "vercel"
    NOTION = "notion"
    LINEAR = "linear"
    
    @staticmethod
    def get_provider_config(
        provider_name: str,
        client_id: str,
        client_secret: str,
        callback_base_url: str,
    ) -> OAuthProviderConfig:
        """Get OAuth configuration for a provider.
        
        Args:
            provider_name: Name of the provider (netlify, figma, sentry, notion, linear, stripe, supabase, vercel)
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
        
        elif provider_name == OAuthProviders.SENTRY:
            # Sentry OAuth for MCP STDIO server
            # MCP Server: @sentry/mcp-server@latest (STDIO mode with --access-token)
            # OAuth: Standard OAuth 2.0 with pre-registered application
            # Docs: https://docs.sentry.io/api/auth/
            # Token: User Auth Token with required scopes for MCP tools
            # Reference: https://github.com/getsentry/sentry-oauth-example
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://sentry.io/oauth/authorize/",
                token_url="https://sentry.io/oauth/token/",  # NOT /api/0/oauth/token/
                scopes=[
                    "org:read",
                    "project:read", 
                    "project:write",
                    "team:read",
                    "team:write",
                    "event:write"
                ],
                redirect_uri=redirect_uri,
                user_info_url="https://sentry.io/api/0/user/",  # Correct user info endpoint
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
            # Supabase MCP uses OAuth 2.1 with DCR (same as Notion/Linear MCP)
            # MCP Server: https://mcp.supabase.com/mcp
            # MCP OAuth: https://api.supabase.com/v1/oauth/authorize and /v1/oauth/token
            # DCR: https://api.supabase.com/platform/oauth/apps/register
            # Docs: https://supabase.com/docs/guides/getting-started/mcp
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://api.supabase.com/v1/oauth/authorize",
                token_url="https://api.supabase.com/v1/oauth/token",
                scopes=None,  # Supabase MCP uses fixed scopes via DCR
                redirect_uri=redirect_uri,
                user_info_url=None,  # Supabase MCP doesn't require user info endpoint
                additional_params={
                    "response_type": "code",
                }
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
            # Notion MCP uses its own OAuth 2.0 endpoints (NOT Notion API endpoints)
            # MCP Server: https://mcp.notion.com/mcp
            # MCP OAuth: https://mcp.notion.com/authorize and https://mcp.notion.com/token
            # See: https://github.com/makenotion/notion-mcp-server/issues/106
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://mcp.notion.com/authorize",
                token_url="https://mcp.notion.com/token",
                scopes=None,  # Notion MCP uses fixed scopes
                redirect_uri=redirect_uri,
                user_info_url=None,  # Notion MCP doesn't have a user info endpoint
                additional_params={
                    "response_type": "code",
                }
            )
        
        elif provider_name == OAuthProviders.LINEAR:
            # Linear MCP uses OAuth 2.1 with DCR (same as Notion MCP)
            # MCP Server: https://mcp.linear.app/mcp (SSE) or https://mcp.linear.app/sse
            # MCP OAuth: https://mcp.linear.app/authorize and https://mcp.linear.app/token
            # Docs: https://linear.app/docs/mcp
            return OAuthProviderConfig(
                provider_name=provider_name,
                client_id=client_id,
                client_secret=client_secret,
                authorize_url="https://mcp.linear.app/authorize",
                token_url="https://mcp.linear.app/token",
                scopes=None,  # Linear MCP uses fixed scopes
                redirect_uri=redirect_uri,
                user_info_url=None,  # Linear MCP doesn't have a user info endpoint
                additional_params={
                    "response_type": "code",
                }
            )
        
        else:
            raise ValueError(f"Unsupported OAuth provider: {provider_name}")
