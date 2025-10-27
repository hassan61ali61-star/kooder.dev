"""OAuth token manager for automatic token refresh and validation.

This module provides centralized token management including automatic refresh
when tokens expire, ensuring API calls always use valid tokens.
"""

import time
from typing import Optional, Tuple
from pydantic import SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore
from openhands.integrations.oauth.oauth_handler import OAuthHandler
from openhands.server.config.oauth_providers import OAuthProviderConfig


class OAuthTokenManager:
    """Manages OAuth tokens with automatic refresh capabilities."""
    
    # Buffer time before expiry to refresh token (5 minutes)
    REFRESH_BUFFER_SECONDS = 300
    
    def __init__(self, settings_store: SettingsStore):
        """Initialize token manager with settings store.
        
        Args:
            settings_store: Settings store for persisting tokens
        """
        self.settings_store = settings_store
    
    async def get_valid_token(
        self,
        user_id: str,
        provider: str,
        oauth_config: OAuthProviderConfig,
    ) -> Optional[str]:
        """Get a valid access token, refreshing if necessary.
        
        Args:
            user_id: User ID
            provider: Provider name
            oauth_config: OAuth configuration for the provider
            
        Returns:
            Valid access token or None if unavailable/refresh failed
        """
        # Load user settings
        settings = await self.settings_store.load()
        
        if not settings or not settings.deployment_tokens:
            logger.warning(f"No settings or tokens found for user {user_id}")
            return None
        
        # Get current access token
        access_token = settings.deployment_tokens.get(provider)
        
        if not access_token:
            logger.warning(f"No access token for provider {provider}")
            return None
        
        # Check if token needs refresh
        needs_refresh = await self._needs_refresh(settings, provider)
        
        if not needs_refresh:
            # Token is still valid
            return access_token.get_secret_value()
        
        # Try to refresh token
        logger.info(f"Refreshing token for provider {provider}, user {user_id}")
        
        refresh_token = None
        if settings.deployment_refresh_tokens:
            refresh_token_obj = settings.deployment_refresh_tokens.get(provider)
            if refresh_token_obj:
                refresh_token = refresh_token_obj.get_secret_value()
        
        if not refresh_token:
            logger.warning(
                f"⚠️ Token expired but no refresh token available for {provider}"
            )
            # Don't return expired token - return None to skip MCP connection
            return None
        
        # Refresh the token
        try:
            oauth_handler = OAuthHandler(oauth_config)
            new_token_data = await oauth_handler.refresh_access_token(refresh_token)
            
            # Update settings with new tokens
            new_access_token = new_token_data.get("access_token")
            new_refresh_token = new_token_data.get("refresh_token", refresh_token)
            expires_in = new_token_data.get("expires_in")
            
            if new_access_token:
                settings.deployment_tokens[provider] = SecretStr(new_access_token)
                
                if new_refresh_token != refresh_token:
                    if not settings.deployment_refresh_tokens:
                        settings.deployment_refresh_tokens = {}
                    settings.deployment_refresh_tokens[provider] = SecretStr(
                        new_refresh_token
                    )
                
                if expires_in:
                    if not settings.token_expiry:
                        settings.token_expiry = {}
                    settings.token_expiry[provider] = int(time.time()) + expires_in
                
                # Clear reconnection flag if it was set (successful refresh)
                if settings.oauth_reconnection_required and provider in settings.oauth_reconnection_required:
                    settings.oauth_reconnection_required[provider] = False
                
                # Save updated settings
                await self.settings_store.store(settings)
                
                logger.info(f"✅ Successfully refreshed token for {provider}")
                return new_access_token
            else:
                logger.error(f"❌ Token refresh returned no access token for {provider}")
                return None
                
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
                    await self.settings_store.store(settings)
                    logger.info(f"🔒 Marked {provider} as requiring OAuth reconnection")
                except Exception as save_error:
                    logger.error(f"Failed to save reconnection flag: {save_error}")
                
                # Return None instead of expired token
                return None
            else:
                # Other errors - log and return None
                logger.error(
                    f"❌ Failed to refresh token for {provider}: {e}",
                    exc_info=True
                )
                return None
    
    async def _needs_refresh(
        self,
        settings: Settings,
        provider: str,
    ) -> bool:
        """Check if a token needs to be refreshed.
        
        Args:
            settings: User settings
            provider: Provider name
            
        Returns:
            True if token should be refreshed
        """
        if not settings.token_expiry or provider not in settings.token_expiry:
            # No expiry information, assume token is still valid
            return False
        
        expiry_timestamp = settings.token_expiry[provider]
        current_time = time.time()
        
        # Refresh if within buffer time of expiry
        return (expiry_timestamp - current_time) < self.REFRESH_BUFFER_SECONDS
    
    async def invalidate_token(
        self,
        user_id: str,
        provider: str,
    ) -> None:
        """Invalidate a token (remove from settings).
        
        Args:
            user_id: User ID
            provider: Provider name
        """
        settings = await self.settings_store.load()
        
        if not settings:
            return
        
        # Remove tokens
        if settings.deployment_tokens and provider in settings.deployment_tokens:
            del settings.deployment_tokens[provider]
        
        if settings.deployment_refresh_tokens and provider in settings.deployment_refresh_tokens:
            del settings.deployment_refresh_tokens[provider]
        
        if settings.token_expiry and provider in settings.token_expiry:
            del settings.token_expiry[provider]
        
        if settings.provider_metadata and provider in settings.provider_metadata:
            del settings.provider_metadata[provider]
        
        # Save updated settings
        await self.settings_store.store(settings)
        
        logger.info(f"Invalidated token for provider {provider}, user {user_id}")
    
    async def get_token_info(
        self,
        user_id: str,
        provider: str,
    ) -> Optional[Tuple[bool, Optional[int]]]:
        """Get token information (validity and expiry).
        
        Args:
            user_id: User ID
            provider: Provider name
            
        Returns:
            Tuple of (has_token, expiry_timestamp) or None if no token
        """
        settings = await self.settings_store.load()
        
        if not settings or not settings.deployment_tokens:
            return None
        
        access_token = settings.deployment_tokens.get(provider)
        
        if not access_token:
            return None
        
        has_token = bool(access_token.get_secret_value())
        expiry = None
        
        if settings.token_expiry and provider in settings.token_expiry:
            expiry = settings.token_expiry[provider]
        
        return (has_token, expiry)
