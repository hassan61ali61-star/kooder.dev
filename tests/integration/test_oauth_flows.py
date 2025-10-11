"""Integration tests for OAuth flows.

These tests verify the OAuth authorization, token exchange, and token refresh
flows for all supported providers.
"""

import pytest
from unittest.mock import AsyncMock, MagicMock, patch
import httpx
from pydantic import SecretStr

from openhands.integrations.oauth.oauth_handler import OAuthHandler
from openhands.integrations.oauth.state_manager import OAuthStateManager
from openhands.integrations.oauth.token_manager import OAuthTokenManager
from openhands.server.config.oauth_providers import OAuthProviderConfig
from openhands.server.settings import Settings


@pytest.fixture
def mock_oauth_config():
    """Create a mock OAuth provider configuration."""
    return OAuthProviderConfig(
        client_id="test_client_id",
        client_secret="test_client_secret",
        authorize_url="https://provider.com/oauth/authorize",
        token_url="https://provider.com/oauth/token",
        scopes=["read", "write"],
        redirect_uri="http://localhost:3000/api/oauth/callback/test",
    )


@pytest.fixture
def state_manager():
    """Create OAuth state manager."""
    return OAuthStateManager()


@pytest.fixture
def mock_settings_store():
    """Create a mock settings store."""
    store = MagicMock()
    
    # Mock settings
    settings = Settings(
        deployment_tokens={"test": SecretStr("test_access_token")},
        deployment_refresh_tokens={"test": SecretStr("test_refresh_token")},
        token_expiry={"test": 9999999999},  # Far future
        provider_metadata={},
    )
    
    store.load = AsyncMock(return_value=settings)
    store.store = AsyncMock()
    
    return store


class TestOAuthStateManager:
    """Tests for OAuth state manager."""
    
    def test_generate_state_token(self, state_manager):
        """Test state token generation."""
        user_id = "test_user"
        provider = "netlify"
        
        state_token = state_manager.create_state(user_id, provider)
        
        assert isinstance(state_token, str)
        assert len(state_token) > 0
    
    def test_validate_state_token_success(self, state_manager):
        """Test successful state token validation."""
        user_id = "test_user"
        provider = "netlify"
        
        state_token = state_manager.create_state(user_id, provider)
        result = state_manager.validate_state(state_token, provider)
        
        assert result is not None
        assert result == (user_id, provider)
    
    def test_validate_state_token_invalid(self, state_manager):
        """Test invalid state token rejection."""
        provider = "netlify"
        
        result = state_manager.validate_state("invalid_token", provider)
        
        assert result is None
    
    def test_validate_state_token_single_use(self, state_manager):
        """Test state token is single-use."""
        user_id = "test_user"
        provider = "netlify"
        
        state_token = state_manager.create_state(user_id, provider)
        
        # First validation succeeds
        result = state_manager.validate_state(state_token, provider)
        assert result is not None
        assert result == (user_id, provider)
        
        # Second validation fails (already used)
        result = state_manager.validate_state(state_token, provider)
        assert result is None


class TestOAuthHandler:
    """Tests for OAuth handler."""
    
    def test_get_authorization_url(self, mock_oauth_config):
        """Test authorization URL generation."""
        handler = OAuthHandler(mock_oauth_config)
        state = "test_state_token"
        
        auth_url = handler.get_authorization_url(state)
        
        assert mock_oauth_config.authorize_url in auth_url
        assert f"client_id={mock_oauth_config.client_id}" in auth_url
        assert f"state={state}" in auth_url
        assert f"redirect_uri=" in auth_url
        assert "scope=" in auth_url
    
    @pytest.mark.asyncio
    async def test_exchange_code_for_token_success(self, mock_oauth_config):
        """Test successful token exchange."""
        handler = OAuthHandler(mock_oauth_config)
        
        mock_response = {
            "access_token": "new_access_token",
            "refresh_token": "new_refresh_token",
            "expires_in": 3600,
            "token_type": "Bearer",
        }
        
        with patch("httpx.AsyncClient.post") as mock_post:
            mock_post.return_value = MagicMock(
                status_code=200,
                json=MagicMock(return_value=mock_response),
            )
            
            token_data = await handler.exchange_code_for_token("test_auth_code")
            
            assert token_data["access_token"] == "new_access_token"
            assert token_data["refresh_token"] == "new_refresh_token"
            assert token_data["expires_in"] == 3600
    
    @pytest.mark.asyncio
    async def test_exchange_code_for_token_failure(self, mock_oauth_config):
        """Test token exchange failure."""
        handler = OAuthHandler(mock_oauth_config)
        
        with patch("httpx.AsyncClient.post") as mock_post:
            mock_response = MagicMock()
            mock_response.status_code = 400
            mock_response.raise_for_status.side_effect = httpx.HTTPStatusError(
                "Bad Request", request=MagicMock(), response=mock_response
            )
            mock_post.return_value = mock_response
            
            with pytest.raises(httpx.HTTPStatusError):
                await handler.exchange_code_for_token("invalid_code")
    
    @pytest.mark.asyncio
    async def test_refresh_access_token_success(self, mock_oauth_config):
        """Test successful token refresh."""
        handler = OAuthHandler(mock_oauth_config)
        
        mock_response = {
            "access_token": "refreshed_access_token",
            "refresh_token": "new_refresh_token",
            "expires_in": 3600,
        }
        
        with patch("httpx.AsyncClient.post") as mock_post:
            mock_post.return_value = MagicMock(
                status_code=200,
                json=MagicMock(return_value=mock_response),
            )
            
            token_data = await handler.refresh_access_token("test_refresh_token")
            
            assert token_data["access_token"] == "refreshed_access_token"
            assert "expires_in" in token_data


class TestOAuthTokenManager:
    """Tests for OAuth token manager."""
    
    @pytest.mark.asyncio
    async def test_get_valid_token_not_expired(
        self,
        mock_settings_store,
        mock_oauth_config,
    ):
        """Test getting valid token when not expired."""
        token_manager = OAuthTokenManager(mock_settings_store)
        
        # Token expiry is in far future
        access_token = await token_manager.get_valid_token(
            user_id="test_user",
            provider="test",
            oauth_config=mock_oauth_config,
        )
        
        assert access_token == "test_access_token"
    
    @pytest.mark.asyncio
    async def test_get_valid_token_refreshes_when_expired(
        self,
        mock_settings_store,
        mock_oauth_config,
    ):
        """Test token refresh when approaching expiry."""
        # Set token to expire soon (within buffer)
        import time
        settings = await mock_settings_store.load("test_user")
        settings.token_expiry["test"] = int(time.time()) + 60  # 1 minute left
        
        token_manager = OAuthTokenManager(mock_settings_store)
        
        mock_refresh_response = {
            "access_token": "refreshed_token",
            "refresh_token": "new_refresh_token",
            "expires_in": 3600,
        }
        
        with patch.object(
            OAuthHandler,
            "refresh_access_token",
            return_value=mock_refresh_response,
        ):
            access_token = await token_manager.get_valid_token(
                user_id="test_user",
                provider="test",
                oauth_config=mock_oauth_config,
            )
            
            assert access_token == "refreshed_token"
    
    @pytest.mark.asyncio
    async def test_invalidate_token(self, mock_settings_store):
        """Test token invalidation."""
        token_manager = OAuthTokenManager(mock_settings_store)
        
        await token_manager.invalidate_token(
            user_id="test_user",
            provider="test",
        )
        
        # Verify store was called to save updated settings
        assert mock_settings_store.store.called
    
    @pytest.mark.asyncio
    async def test_get_token_info(self, mock_settings_store):
        """Test getting token information."""
        token_manager = OAuthTokenManager(mock_settings_store)
        
        token_info = await token_manager.get_token_info(
            user_id="test_user",
            provider="test",
        )
        
        assert token_info is not None
        has_token, expiry = token_info
        assert has_token is True
        assert expiry == 9999999999


class TestProviderServices:
    """Tests for provider-specific services."""
    
    @pytest.mark.asyncio
    async def test_netlify_service_list_sites(self):
        """Test Netlify service list sites."""
        from openhands.integrations.netlify.netlify_service import NetlifyServiceImpl
        
        service = NetlifyServiceImpl(
            user_id="test_user",
            access_token="test_token",
        )
        
        mock_sites = [
            {"id": "site1", "name": "My Site"},
            {"id": "site2", "name": "Another Site"},
        ]
        
        with patch("httpx.AsyncClient.get") as mock_get:
            mock_get.return_value = MagicMock(
                status_code=200,
                json=MagicMock(return_value=mock_sites),
            )
            
            sites = await service.list_sites()
            
            assert len(sites) == 2
            assert sites[0]["name"] == "My Site"
    
    @pytest.mark.asyncio
    async def test_figma_service_get_user_info(self):
        """Test Figma service get user info."""
        from openhands.integrations.figma.figma_service import FigmaServiceImpl
        
        service = FigmaServiceImpl(
            user_id="test_user",
            access_token="test_token",
        )
        
        mock_user = {
            "id": "user123",
            "email": "test@example.com",
            "handle": "testuser",
        }
        
        with patch("httpx.AsyncClient.get") as mock_get:
            mock_get.return_value = MagicMock(
                status_code=200,
                json=MagicMock(return_value=mock_user),
            )
            
            user_info = await service.get_user_info()
            
            assert user_info["email"] == "test@example.com"
    
    @pytest.mark.asyncio
    async def test_stripe_service_get_account(self):
        """Test Stripe service get account."""
        from openhands.integrations.stripe.stripe_service import StripeServiceImpl
        
        service = StripeServiceImpl(
            user_id="test_user",
            access_token="test_token",
        )
        
        mock_account = {
            "id": "acct_123",
            "email": "test@example.com",
            "type": "standard",
        }
        
        with patch("httpx.AsyncClient.get") as mock_get:
            mock_get.return_value = MagicMock(
                status_code=200,
                json=MagicMock(return_value=mock_account),
            )
            
            account_info = await service.get_account()
            
            assert account_info["email"] == "test@example.com"


# Run tests with: pytest tests/integration/test_oauth_flows.py -v
