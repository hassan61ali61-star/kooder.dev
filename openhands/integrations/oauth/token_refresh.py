"""OAuth Token Refresh Module

Handles automatic token refresh for MCP providers and other OAuth integrations.
Prevents connection failures due to expired access tokens.
"""

import time
from typing import Dict, Any, Optional
import httpx

from openhands.core.logger import openhands_logger as logger
from openhands.server.settings import Settings
from openhands.storage.settings.supabase_settings_store import SupabaseSettingsStore
from pydantic import SecretStr


async def is_token_expired(
    provider: str,
    settings: Settings,
    buffer_seconds: int = 300  # 5 minutes buffer
) -> bool:
    """Check if a provider's token is expired or will expire soon.
    
    Args:
        provider: Provider name (e.g., 'notion', 'linear', 'vercel')
        settings: User settings containing token expiry times
        buffer_seconds: Consider token expired if expires within this buffer (default 5 min)
        
    Returns:
        True if token is expired or will expire within buffer_seconds
    """
    if not settings.token_expiry or provider not in settings.token_expiry:
        # No expiry info - assume token is valid
        # This handles providers without expiry tracking
        return False
    
    expiry_timestamp = settings.token_expiry[provider]
    current_time = int(time.time())
    time_until_expiry = expiry_timestamp - current_time
    
    is_expiring = time_until_expiry <= buffer_seconds
    
    if is_expiring:
        logger.info(
            f"🔄 Token for {provider} is {'expired' if time_until_expiry <= 0 else 'expiring'} "
            f"(expires in {time_until_expiry}s, buffer={buffer_seconds}s)"
        )
    
    return is_expiring


async def refresh_oauth_token(
    provider: str,
    refresh_token: str,
    client_id: str,
    client_secret: str,
    token_url: str,
    auth_method: str = "client_secret_basic",  # NEW parameter
    scopes: Optional[list[str]] = None
) -> Dict[str, Any]:
    """Refresh an OAuth access token using the refresh_token grant.
    
    Args:
        provider: Provider name for logging
        refresh_token: The refresh token
        client_id: OAuth client ID
        client_secret: OAuth client secret
        token_url: Token endpoint URL
        auth_method: Token endpoint auth method (client_secret_basic or client_secret_post)
        scopes: Optional list of scopes to request
        
    Returns:
        Token response dict with access_token, expires_in, etc.
        
    Raises:
        httpx.HTTPError: If token refresh fails
    """
    logger.info(f"🔄 Refreshing OAuth token for {provider} using {auth_method}")
    
    # Prepare request based on auth method
    if auth_method == "client_secret_basic":
        # Use Basic Authentication header (Notion, Linear, Supabase, Sentry)
        import base64
        credentials = f"{client_id}:{client_secret}"
        encoded = base64.b64encode(credentials.encode()).decode()
        
        headers = {
            "Authorization": f"Basic {encoded}",
            "Content-Type": "application/x-www-form-urlencoded",
        }
        
        data = {
            "grant_type": "refresh_token",
            "refresh_token": refresh_token,
        }
        
        if scopes:
            data["scope"] = " ".join(scopes)
    
    else:
        # client_secret_post: Send credentials in form body (standard OAuth)
        headers = {
            "Content-Type": "application/x-www-form-urlencoded",
        }
        
        data = {
            "grant_type": "refresh_token",
            "refresh_token": refresh_token,
            "client_id": client_id,
            "client_secret": client_secret,
        }
        
        if scopes:
            data["scope"] = " ".join(scopes)
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(
                token_url,
                data=data,
                headers=headers,
                timeout=30.0
            )
            response.raise_for_status()
            
            token_data = response.json()
            logger.info(
                f"✅ Token refreshed for {provider}: "
                f"expires_in={token_data.get('expires_in', 'N/A')}s"
            )
            return token_data
            
        except httpx.HTTPError as e:
            logger.error(f"❌ Failed to refresh token for {provider}: {e}")
            raise


async def auto_refresh_if_needed(
    provider: str,
    settings: Settings,
    settings_store: SupabaseSettingsStore,
    force: bool = False
) -> bool:
    """Automatically refresh token if expired/expiring.
    
    Args:
        provider: Provider name
        settings: User settings
        settings_store: Settings store for persistence
        force: Force refresh even if not expired
        
    Returns:
        True if token was refreshed, False otherwise
    """
    # Check if token needs refresh
    if not force and not await is_token_expired(provider, settings):
        return False
    
    # Check if we have a refresh token
    if not settings.deployment_refresh_tokens or provider not in settings.deployment_refresh_tokens:
        logger.warning(f"⚠️ No refresh token available for {provider}, cannot auto-refresh")
        return False
    
    refresh_token = settings.deployment_refresh_tokens[provider].get_secret_value()
    
    # Get provider-specific OAuth config
    oauth_config = await _get_provider_oauth_config(provider, settings)
    if not oauth_config:
        logger.error(f"❌ No OAuth config found for {provider}")
        return False
    
    try:
        # Refresh the token
        token_data = await refresh_oauth_token(
            provider=provider,
            refresh_token=refresh_token,
            client_id=oauth_config["client_id"],
            client_secret=oauth_config["client_secret"],
            token_url=oauth_config["token_url"],
            auth_method=oauth_config.get("auth_method", "client_secret_basic"),  # NEW
            scopes=oauth_config.get("scopes")
        )
        
        # Update settings with new token
        new_access_token = token_data.get("access_token")
        new_refresh_token = token_data.get("refresh_token")  # Some providers return new refresh token
        expires_in = token_data.get("expires_in")
        
        if new_access_token:
            # Update access token
            if not settings.deployment_tokens:
                settings.deployment_tokens = {}
            settings.deployment_tokens[provider] = SecretStr(new_access_token)
            
            # Update refresh token if new one provided
            if new_refresh_token:
                settings.deployment_refresh_tokens[provider] = SecretStr(new_refresh_token)
            
            # Update expiry time
            if expires_in:
                if not settings.token_expiry:
                    settings.token_expiry = {}
                settings.token_expiry[provider] = int(time.time()) + expires_in
            
            # Clear reconnection flag if it was set (successful refresh)
            if settings.oauth_reconnection_required and provider in settings.oauth_reconnection_required:
                settings.oauth_reconnection_required[provider] = False
            
            # Persist to database
            await settings_store.store(settings)
            
            logger.info(f"✅ Token auto-refreshed and persisted for {provider}")
            return True
        else:
            logger.error(f"❌ No access_token in refresh response for {provider}")
            return False
            
    except Exception as e:
        error_message = str(e).lower()
        
        # Detect invalid_grant error (expired/invalid refresh token)
        if "invalid_grant" in error_message or "400" in error_message:
            logger.error(
                f"❌ OAuth refresh token expired/invalid for {provider}. "
                f"User must reconnect OAuth in Settings."
            )
            
            # Mark provider as requiring reconnection
            if not settings.oauth_reconnection_required:
                settings.oauth_reconnection_required = {}
            settings.oauth_reconnection_required[provider] = True
            
            # Save the reconnection flag
            try:
                await settings_store.store(settings)
                logger.info(f"🔒 Marked {provider} as requiring OAuth reconnection")
            except Exception as save_error:
                logger.error(f"Failed to save reconnection flag: {save_error}")
        else:
            logger.error(f"❌ Failed to auto-refresh token for {provider}: {e}")
        
        return False


async def _get_provider_oauth_config(provider: str, settings: Settings) -> Optional[Dict[str, Any]]:
    """Get OAuth configuration for a provider.
    
    Returns dict with: client_id, client_secret, token_url, auth_method, scopes (optional)
    """
    from openhands.server.config.oauth_providers import OAuthProviders
    
    # For DCR providers, get client credentials from storage
    dcr_providers = ["notion", "linear", "sentry", "supabase"]
    
    if provider in dcr_providers:
        # Check if we have stored DCR client
        from openhands.server.routes.oauth import _get_dcr_client
        dcr_client = await _get_dcr_client(provider)
        
        if dcr_client:
            config = {
                "client_id": dcr_client["client_id"],
                "client_secret": dcr_client["client_secret"],
                "token_url": dcr_client.get("token_url"),
                "auth_method": dcr_client.get("auth_method", "client_secret_basic"),
                "scopes": dcr_client.get("scopes", [])
            }
            
            # NEW: Fallback for existing users missing token_url
            if not config["token_url"]:
                logger.warning(f"⚠️ No token_url stored for {provider}, attempting discovery...")
                try:
                    from openhands.integrations.oauth.dcr import discover_oauth_metadata
                    
                    # Map providers to their DCR base URLs
                    dcr_base_urls = {
                        "notion": "https://mcp.notion.com",
                        "linear": "https://mcp.linear.app",
                        "sentry": "https://mcp.sentry.dev",
                        "supabase": "https://api.supabase.com",
                    }
                    
                    if provider in dcr_base_urls:
                        metadata = await discover_oauth_metadata(dcr_base_urls[provider])
                        config["token_url"] = metadata.get("token_endpoint")
                        
                        if config["token_url"]:
                            logger.info(f"✅ Discovered token_url for {provider}: {config['token_url']}")
                            # Note: This is a runtime fix; user should reconnect for permanent storage
                        else:
                            logger.error(f"❌ Could not discover token_url for {provider}")
                            return None
                    else:
                        logger.error(f"❌ No DCR base URL configured for {provider}")
                        return None
                        
                except Exception as e:
                    logger.error(f"❌ Metadata discovery failed for {provider}: {e}")
                    return None
            
            return config
        else:
            logger.warning(f"No DCR client found for {provider}")
            return None
    
    # For standard OAuth providers, get from config
    oauth_providers = OAuthProviders()
    provider_config = oauth_providers.get_provider(provider)
    
    if provider_config:
        return {
            "client_id": provider_config.client_id,
            "client_secret": provider_config.client_secret.get_secret_value() if provider_config.client_secret else "",
            "token_url": provider_config.token_url,
            "auth_method": "client_secret_post",  # Standard OAuth uses form body
            "scopes": provider_config.scopes
        }
    
    logger.warning(f"No OAuth config found for provider: {provider}")
    return None


async def proactive_token_refresh(
    settings: Settings,
    settings_store: SupabaseSettingsStore,
    providers: Optional[list[str]] = None
) -> Dict[str, bool]:
    """Proactively refresh tokens for multiple providers.
    
    Useful for background tasks that refresh tokens before they expire.
    
    Args:
        settings: User settings
        settings_store: Settings store
        providers: List of providers to check, or None to check all
        
    Returns:
        Dict mapping provider name to refresh success status
    """
    if not settings.deployment_tokens:
        return {}
    
    # Determine which providers to check
    if providers is None:
        providers = list(settings.deployment_tokens.keys())
    
    results = {}
    
    for provider in providers:
        if provider not in settings.deployment_tokens:
            continue
        
        # Check if token is expiring soon (within 10 minutes)
        if await is_token_expired(provider, settings, buffer_seconds=600):
            logger.info(f"🔄 Proactively refreshing token for {provider}")
            success = await auto_refresh_if_needed(provider, settings, settings_store)
            results[provider] = success
        else:
            results[provider] = None  # No refresh needed
    
    return results
