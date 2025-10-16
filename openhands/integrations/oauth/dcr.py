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
    logger.info(f"🔐 [DCR_DISCOVERY] Fetching OAuth metadata from: {metadata_url}")
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(metadata_url, timeout=10.0)
            logger.info(f"🔐 [DCR_DISCOVERY] Response status: {response.status_code}")
            response.raise_for_status()
            metadata = response.json()
            logger.info(f"🔐 [DCR_DISCOVERY] ✅ OAuth metadata received, keys: {list(metadata.keys())}")
            logger.info(f"🔐 [DCR_DISCOVERY] Authorization endpoint: {metadata.get('authorization_endpoint', 'N/A')}")
            logger.info(f"🔐 [DCR_DISCOVERY] Token endpoint: {metadata.get('token_endpoint', 'N/A')}")
            logger.info(f"🔐 [DCR_DISCOVERY] Registration endpoint: {metadata.get('registration_endpoint', 'N/A')}")
            return metadata
        except Exception as e:
            logger.error(f"🔐 [DCR_DISCOVERY] ❌ Failed to fetch metadata: {e}", exc_info=True)
            raise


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
    
    logger.info(f"🔐 [DCR_REGISTRATION] Registering OAuth client: {client_name}")
    logger.info(f"🔐 [DCR_REGISTRATION] Registration endpoint: {registration_endpoint}")
    logger.info(f"🔐 [DCR_REGISTRATION] Redirect URIs: {redirect_uris}")
    logger.info(f"🔐 [DCR_REGISTRATION] Registration data: {registration_data}")
    
    async with httpx.AsyncClient() as client:
        try:
            logger.info(f"🔐 [DCR_REGISTRATION] Sending POST request to {registration_endpoint}")
            response = await client.post(
                registration_endpoint,
                json=registration_data,
                headers={"Content-Type": "application/json"},
                timeout=30.0,
            )
            logger.info(f"🔐 [DCR_REGISTRATION] Response status: {response.status_code}")
            logger.info(f"🔐 [DCR_REGISTRATION] Response headers: {dict(response.headers)}")
            
            response.raise_for_status()
            result = response.json()
            
            logger.info(f"🔐 [DCR_REGISTRATION] ✅ Successfully registered client")
            logger.info(f"🔐 [DCR_REGISTRATION] Client ID: {result.get('client_id', 'N/A')[:20]}...")
            logger.info(f"🔐 [DCR_REGISTRATION] Client secret exists: {bool(result.get('client_secret'))}")
            logger.info(f"🔐 [DCR_REGISTRATION] Response keys: {list(result.keys())}")
            return result
        except httpx.HTTPStatusError as e:
            logger.error(f"🔐 [DCR_REGISTRATION] ❌ Registration failed with HTTP error")
            logger.error(f"🔐 [DCR_REGISTRATION] Status code: {e.response.status_code}")
            logger.error(f"🔐 [DCR_REGISTRATION] Response body: {e.response.text}")
            logger.error(f"🔐 [DCR_REGISTRATION] Response headers: {dict(e.response.headers)}")
            raise
        except Exception as e:
            logger.error(f"🔐 [DCR_REGISTRATION] ❌ Unexpected error: {e}", exc_info=True)
            raise
