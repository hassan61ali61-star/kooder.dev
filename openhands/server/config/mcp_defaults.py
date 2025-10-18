"""Default MCP server configurations for OAuth providers.

This module provides default MCP server endpoints and configurations
for OAuth-integrated providers like Figma, Stripe, Notion, Linear, etc.
"""

from typing import Optional


class MCPServerDefaults:
    """Default MCP server URLs and configurations for OAuth providers."""
    
    # MCP Server URLs for OAuth providers
    FIGMA_MCP_URL = "https://mcp.figma.com"
    STRIPE_MCP_URL = "https://mcp.stripe.com"
    NOTION_MCP_URL = "https://mcp.notion.com/mcp"
    LINEAR_MCP_URL = "https://mcp.linear.app/mcp"
    SENTRY_MCP_URL = "https://mcp.sentry.dev/mcp"
    SUPABASE_MCP_URL = "https://mcp.supabase.com/mcp"
    
    @staticmethod
    def get_mcp_server_url(provider_name: str) -> Optional[str]:
        """Get the MCP server URL for a given OAuth provider.
        
        Args:
            provider_name: Name of the provider (figma, stripe, notion, etc.)
            
        Returns:
            MCP server URL if the provider has one, None otherwise
        """
        provider_urls = {
            "figma": MCPServerDefaults.FIGMA_MCP_URL,
            "stripe": MCPServerDefaults.STRIPE_MCP_URL,
            "notion": MCPServerDefaults.NOTION_MCP_URL,
            "linear": MCPServerDefaults.LINEAR_MCP_URL,
            "sentry": MCPServerDefaults.SENTRY_MCP_URL,
            "supabase": MCPServerDefaults.SUPABASE_MCP_URL,
        }
        return provider_urls.get(provider_name.lower())
    
    @staticmethod
    def has_mcp_server(provider_name: str) -> bool:
        """Check if a provider has an MCP server.
        
        Args:
            provider_name: Name of the provider
            
        Returns:
            True if the provider has an MCP server, False otherwise
        """
        return MCPServerDefaults.get_mcp_server_url(provider_name) is not None
    
    @staticmethod
    def get_mcp_server_config(provider_name: str, token: str) -> Optional[dict]:
        """Get MCP server configuration for a provider.
        
        Args:
            provider_name: Name of the provider
            token: OAuth access token for the provider
            
        Returns:
            Dictionary with MCP server configuration, or None if provider doesn't have MCP
        """
        url = MCPServerDefaults.get_mcp_server_url(provider_name)
        if not url:
            return None
            
        return {
            "url": url,
            "name": f"{provider_name.capitalize()} MCP",
            "description": f"MCP server for {provider_name.capitalize()} integration",
            "provider": provider_name,
            "auth_type": "oauth",
        }
