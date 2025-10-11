"""OAuth handler for authorization and token exchange.

This module handles the OAuth 2.0 authorization code flow:
1. Generate authorization URL with state token
2. Exchange authorization code for access token
3. Handle token refresh (implemented in token_manager.py)
"""

import httpx
from typing import Dict, Any, Optional
from urllib.parse import urlencode

from openhands.core.logger import openhands_logger as logger
from openhands.server.config.oauth_providers import OAuthProviderConfig


class OAuthHandler:
    """Handles OAuth 2.0 authorization code flow."""
    
    def __init__(self, config: OAuthProviderConfig):
        """Initialize OAuth handler with provider configuration.
        
        Args:
            config: OAuth provider configuration
        """
        self.config = config
    
    def get_authorization_url(self, state: str) -> str:
        """Generate OAuth authorization URL.
        
        Args:
            state: CSRF protection state token
            
        Returns:
            Complete authorization URL for user to visit
        """
        params = {
            "client_id": self.config.client_id,
            "redirect_uri": self.config.redirect_uri,
            "state": state,
            "response_type": "code",
        }
        
        # Add scopes if specified
        # Note: None means don't send scope parameter at all (e.g., Figma)
        # Empty list [] would send empty scope, non-empty list sends joined scopes
        if self.config.scopes is not None and len(self.config.scopes) > 0:
            params["scope"] = " ".join(self.config.scopes)
        
        # Add any provider-specific parameters
        if self.config.additional_params:
            params.update(self.config.additional_params)
        
        # Construct URL
        url = f"{self.config.authorize_url}?{urlencode(params)}"
        
        logger.debug(
            f"Generated OAuth authorization URL for {self.config.provider_name}"
        )
        
        return url
    
    async def exchange_code_for_token(
        self, 
        code: str
    ) -> Dict[str, Any]:
        """Exchange authorization code for access token.
        
        Args:
            code: Authorization code from OAuth callback
            
        Returns:
            Token response from provider containing:
                - access_token: Access token for API calls
                - refresh_token: Optional refresh token
                - expires_in: Token expiry in seconds
                - token_type: Usually "Bearer"
                - Additional provider-specific fields
                
        Raises:
            httpx.HTTPStatusError: If token exchange fails
            Exception: For other errors during exchange
        """
        payload = {
            "client_id": self.config.client_id,
            "client_secret": self.config.client_secret,
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": self.config.redirect_uri,
        }
        
        try:
            async with httpx.AsyncClient() as client:
                logger.debug(
                    f"Exchanging authorization code for {self.config.provider_name}"
                )
                
                response = await client.post(
                    self.config.token_url,
                    data=payload,
                    headers={
                        "Accept": "application/json",
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    timeout=30.0,
                )
                
                response.raise_for_status()
                
                token_data = response.json()
                
                logger.info(
                    f"Successfully exchanged code for token: {self.config.provider_name}"
                )
                
                return token_data
                
        except httpx.HTTPStatusError as e:
            logger.error(
                f"Token exchange failed for {self.config.provider_name}: "
                f"{e.response.status_code} - {e.response.text}"
            )
            raise
        except Exception as e:
            logger.error(
                f"Unexpected error during token exchange for {self.config.provider_name}: {e}",
                exc_info=True
            )
            raise
    
    async def refresh_access_token(
        self, 
        refresh_token: str
    ) -> Dict[str, Any]:
        """Refresh an expired access token.
        
        Args:
            refresh_token: Refresh token from initial authorization
            
        Returns:
            New token response with fresh access token
            
        Raises:
            httpx.HTTPStatusError: If refresh fails
            Exception: For other errors during refresh
        """
        payload = {
            "client_id": self.config.client_id,
            "client_secret": self.config.client_secret,
            "refresh_token": refresh_token,
            "grant_type": "refresh_token",
        }
        
        try:
            async with httpx.AsyncClient() as client:
                logger.debug(
                    f"Refreshing access token for {self.config.provider_name}"
                )
                
                response = await client.post(
                    self.config.token_url,
                    data=payload,
                    headers={
                        "Accept": "application/json",
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    timeout=30.0,
                )
                
                response.raise_for_status()
                
                token_data = response.json()
                
                logger.info(
                    f"Successfully refreshed token: {self.config.provider_name}"
                )
                
                return token_data
                
        except httpx.HTTPStatusError as e:
            logger.error(
                f"Token refresh failed for {self.config.provider_name}: "
                f"{e.response.status_code} - {e.response.text}"
            )
            raise
        except Exception as e:
            logger.error(
                f"Unexpected error during token refresh for {self.config.provider_name}: {e}",
                exc_info=True
            )
            raise
    
    async def get_user_info(self, access_token: str) -> Optional[Dict[str, Any]]:
        """Fetch user info from provider (if supported).
        
        Args:
            access_token: Valid access token
            
        Returns:
            User info dictionary or None if not supported
        """
        if not self.config.user_info_url:
            return None
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    self.config.user_info_url,
                    headers={
                        "Authorization": f"Bearer {access_token}",
                        "Accept": "application/json",
                    },
                    timeout=30.0,
                )
                
                response.raise_for_status()
                return response.json()
                
        except Exception as e:
            logger.warning(
                f"Failed to fetch user info for {self.config.provider_name}: {e}"
            )
            return None
