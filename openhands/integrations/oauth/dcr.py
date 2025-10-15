"""Dynamic Client Registration (RFC 7591) for OAuth 2.0."""

import httpx
from typing import Dict, Any

from openhands.core.logger import openhands_logger as logger


async def discover_oauth_metadata(base_url: str) -> Dict[str, Any]:
    """Fetch OAuth Authorization Server Metadata (RFC 8414).
    
    Args:
        base_url: Base URL of the authorization server (e.g., https://mcp.notion.com)
        
    Returns:
        Metadata dictionary containing endpoints
        
    Raises:
        httpx.HTTPError: If metadata fetch fails
    """
    metadata_url = f"{base_url}/.well-known/oauth-authorization-server"
    logger.debug(f"Fetching OAuth metadata from: {metadata_url}")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(metadata_url, timeout=10.0)
        response.raise_for_status()
        metadata = response.json()
        logger.debug(f"OAuth metadata received: {metadata}")
        return metadata


async def register_oauth_client(
    registration_endpoint: str,
    client_name: str,
    redirect_uris: list[str],
) -> Dict[str, Any]:
    """Register OAuth client dynamically (RFC 7591).
    
    Args:
        registration_endpoint: DCR endpoint URL
        client_name: Human-readable client name
        redirect_uris: List of allowed redirect URIs
        
    Returns:
        Registration response with client_id and client_secret
        
    Raises:
        httpx.HTTPError: If registration fails
    """
    registration_data = {
        "client_name": client_name,
        "redirect_uris": redirect_uris,
        "grant_types": ["authorization_code", "refresh_token"],
        "response_types": ["code"],
        "token_endpoint_auth_method": "client_secret_basic",
        "application_type": "web",
    }
    
    logger.info(f"🔐 [DCR] Registering OAuth client: {client_name}")
    logger.debug(f"Registration data: {registration_data}")
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            registration_endpoint,
            json=registration_data,
            headers={"Content-Type": "application/json"},
            timeout=30.0,
        )
        response.raise_for_status()
        result = response.json()
        
        logger.info(
            f"🔐 [DCR] Successfully registered client: {result.get('client_id', 'unknown')}"
        )
        return result
