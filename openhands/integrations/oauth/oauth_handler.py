"""OAuth handler for authorization and token exchange.

This module handles the OAuth 2.0 authorization code flow:
1. Generate authorization URL with state token
2. Exchange authorization code for access token
3. Handle token refresh (implemented in token_manager.py)
"""

import httpx
import secrets
import hashlib
import base64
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
    
    @staticmethod
    def _generate_code_verifier() -> str:
        """Generate a random code verifier for PKCE.
        
        Returns:
            Base64URL-encoded random string (43-128 characters)
        """
        # Generate 32 random bytes
        random_bytes = secrets.token_bytes(32)
        # Base64URL encode (remove padding)
        code_verifier = base64.urlsafe_b64encode(random_bytes).decode('utf-8').rstrip('=')
        return code_verifier
    
    @staticmethod
    def _generate_code_challenge(code_verifier: str) -> str:
        """Generate code challenge from verifier using S256 method.
        
        Args:
            code_verifier: The code verifier string
            
        Returns:
            Base64URL-encoded SHA256 hash of code_verifier
        """
        # SHA256 hash
        digest = hashlib.sha256(code_verifier.encode('utf-8')).digest()
        # Base64URL encode (remove padding)
        code_challenge = base64.urlsafe_b64encode(digest).decode('utf-8').rstrip('=')
        return code_challenge
    
    def get_authorization_url(self, state: str, use_pkce: bool = False) -> tuple[str, Optional[str]]:
        """Generate OAuth authorization URL.
        
        Args:
            state: CSRF protection state token
            use_pkce: Whether to use PKCE (for Figma MCP)
            
        Returns:
            Tuple of (authorization_url, code_verifier) - code_verifier is None if not using PKCE
        """
        params = {
            "client_id": self.config.client_id,
            "redirect_uri": self.config.redirect_uri,
            "state": state,
            "response_type": "code",
        }
        
        code_verifier = None
        # Add PKCE parameters if requested (for Figma MCP)
        if use_pkce or self.config.provider_name == "figma":
            code_verifier = self._generate_code_verifier()
            code_challenge = self._generate_code_challenge(code_verifier)
            params["code_challenge"] = code_challenge
            params["code_challenge_method"] = "S256"
            logger.debug(f"Added PKCE challenge for {self.config.provider_name}")
        
        # Add scopes if specified
        # Note: None means don't send scope parameter at all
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
        
        return (url, code_verifier)
    
    async def exchange_code_for_token(
        self, 
        code: str,
        code_verifier: Optional[str] = None
    ) -> Dict[str, Any]:
        """Exchange authorization code for access token.
        
        Args:
            code: Authorization code from OAuth callback
            code_verifier: Optional PKCE code verifier (for Figma MCP)
            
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
        # DCR providers (Notion, Linear, Supabase, Sentry) use HTTP Basic Auth
        # as specified in their DCR registration (token_endpoint_auth_method: "client_secret_basic")
        # Other providers expect credentials in body
        dcr_providers = ["notion", "linear", "supabase", "sentry"]
        use_basic_auth = self.config.provider_name in dcr_providers
        
        logger.info(f"🔐 [TOKEN_EXCHANGE] Starting token exchange for {self.config.provider_name}")
        logger.info(f"🔐 [TOKEN_EXCHANGE] Using Basic Auth: {use_basic_auth}")
        logger.info(f"🔐 [TOKEN_EXCHANGE] Token URL: {self.config.token_url}")
        logger.info(f"🔐 [TOKEN_EXCHANGE] Redirect URI: {self.config.redirect_uri}")
        logger.info(f"🔐 [TOKEN_EXCHANGE] Client ID (first 20): {self.config.client_id[:20] if self.config.client_id else 'N/A'}...")
        logger.info(f"🔐 [TOKEN_EXCHANGE] Client secret exists: {bool(self.config.client_secret)}")
        
        if use_basic_auth:
            # Notion: credentials in Authorization header, not in body
            payload = {
                "code": code,
                "grant_type": "authorization_code",
                "redirect_uri": self.config.redirect_uri,
            }
            logger.info(f"🔐 [TOKEN_EXCHANGE] Payload (DCR): {list(payload.keys())}")
        else:
            # Standard OAuth: credentials in body
            payload = {
                "client_id": self.config.client_id,
                "client_secret": self.config.client_secret,
                "code": code,
                "grant_type": "authorization_code",
                "redirect_uri": self.config.redirect_uri,
            }
            logger.info(f"🔐 [TOKEN_EXCHANGE] Payload (Standard): {list(payload.keys())}")
        
        # Add code_verifier for PKCE (Figma MCP)
        if code_verifier:
            payload["code_verifier"] = code_verifier
            logger.debug(f"Added code_verifier for PKCE token exchange")
        
        try:
            async with httpx.AsyncClient() as client:
                logger.debug(
                    f"Exchanging authorization code for {self.config.provider_name}"
                )
                
                # Prepare headers
                headers = {
                    "Accept": "application/json",
                    "Content-Type": "application/x-www-form-urlencoded",
                }
                
                # Add Basic Auth for Notion
                if use_basic_auth:
                    credentials = f"{self.config.client_id}:{self.config.client_secret}"
                    encoded_credentials = base64.b64encode(credentials.encode('utf-8')).decode('utf-8')
                    headers["Authorization"] = f"Basic {encoded_credentials}"
                    logger.info(f"🔐 [TOKEN_EXCHANGE] Using HTTP Basic Auth for {self.config.provider_name}")
                    logger.info(f"🔐 [TOKEN_EXCHANGE] Auth header (first 30): Basic {encoded_credentials[:30]}...")
                
                logger.info(f"🔐 [TOKEN_EXCHANGE] Sending POST request to {self.config.token_url}")
                logger.info(f"🔐 [TOKEN_EXCHANGE] Request headers: {list(headers.keys())}")
                
                response = await client.post(
                    self.config.token_url,
                    data=payload,
                    headers=headers,
                    timeout=30.0,
                )
                
                logger.info(f"🔐 [TOKEN_EXCHANGE] Response status: {response.status_code}")
                logger.info(f"🔐 [TOKEN_EXCHANGE] Response headers: {dict(response.headers)}")
                
                response.raise_for_status()
                
                token_data = response.json()
                
                logger.info(f"🔐 [TOKEN_EXCHANGE] ✅ Successfully exchanged code for token: {self.config.provider_name}")
                logger.info(f"🔐 [TOKEN_EXCHANGE] Token data keys: {list(token_data.keys())}")
                if 'access_token' in token_data:
                    logger.info(f"🔐 [TOKEN_EXCHANGE] Access token length: {len(token_data['access_token'])}")
                    logger.info(f"🔐 [TOKEN_EXCHANGE] Access token (first 20): {token_data['access_token'][:20]}...")
                
                return token_data
                
        except httpx.HTTPStatusError as e:
            logger.error(f"🔐 [TOKEN_EXCHANGE] ❌ Token exchange failed for {self.config.provider_name}")
            logger.error(f"🔐 [TOKEN_EXCHANGE] Status code: {e.response.status_code}")
            logger.error(f"🔐 [TOKEN_EXCHANGE] Response body: {e.response.text}")
            logger.error(f"🔐 [TOKEN_EXCHANGE] Response headers: {dict(e.response.headers)}")
            logger.error(f"🔐 [TOKEN_EXCHANGE] Request URL: {e.request.url}")
            logger.error(f"🔐 [TOKEN_EXCHANGE] Request headers: {dict(e.request.headers)}")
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
        # DCR providers (Notion, Linear, Supabase, Sentry) use HTTP Basic Auth for token refresh too
        dcr_providers = ["notion", "linear", "supabase", "sentry"]
        use_basic_auth = self.config.provider_name in dcr_providers
        
        if use_basic_auth:
            # DCR providers: credentials in Authorization header, not in body
            payload = {
                "refresh_token": refresh_token,
                "grant_type": "refresh_token",
            }
        else:
            # Standard OAuth: credentials in body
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
                
                # Prepare headers
                headers = {
                    "Accept": "application/json",
                    "Content-Type": "application/x-www-form-urlencoded",
                }
                
                # Add Basic Auth for DCR providers
                if use_basic_auth:
                    credentials = f"{self.config.client_id}:{self.config.client_secret}"
                    encoded_credentials = base64.b64encode(credentials.encode('utf-8')).decode('utf-8')
                    headers["Authorization"] = f"Basic {encoded_credentials}"
                    logger.debug(f"Using HTTP Basic Auth for refresh: {self.config.provider_name}")
                
                response = await client.post(
                    self.config.token_url,
                    data=payload,
                    headers=headers,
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
