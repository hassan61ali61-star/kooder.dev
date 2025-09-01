# openhands/server/user_auth/default_user_auth.py
from dataclasses import dataclass
from types import MappingProxyType

from fastapi import Request
from pydantic import SecretStr

from openhands.integrations.provider import PROVIDER_TOKEN_TYPE
from openhands.server import shared
from openhands.server.settings import Settings
from openhands.server.user_auth.user_auth import UserAuth
from openhands.storage.settings.settings_store import SettingsStore


@dataclass
class DefaultUserAuth(UserAuth):
    """Default user authentication using Supabase"""
    
    user_id: str | None = None
    access_token: SecretStr | None = None
    provider_tokens: PROVIDER_TOKEN_TYPE | None = None
    _settings: Settings | None = None
    _settings_store: SettingsStore | None = None

    async def get_user_id(self) -> str | None:
        """Get user ID from Supabase JWT"""
        return self.user_id

    async def get_access_token(self) -> SecretStr | None:
        """Get the Supabase access token"""
        return self.access_token

    async def get_provider_tokens(self) -> PROVIDER_TOKEN_TYPE | None:
        """Get provider tokens from request state"""
        return self.provider_tokens

    async def get_user_settings_store(self) -> SettingsStore | None:
        """Get settings store for the user"""
        if self._settings_store:
            return self._settings_store
        
        user_id = await self.get_user_id()
        if not user_id:
            # Return None for unauthenticated users
            return None
            
        self._settings_store = await shared.SettingsStoreImpl.get_instance(
            shared.config, user_id
        )
        return self._settings_store

    @classmethod
    async def get_instance(cls, request: Request) -> 'DefaultUserAuth':
        """Create instance from request state populated by SupabaseAuthMiddleware"""
        # Get values set by SupabaseAuthMiddleware
        user_id = getattr(request.state, 'user_id', None)
        access_token = getattr(request.state, 'access_token', None) 
        provider_tokens = getattr(request.state, 'provider_tokens', MappingProxyType({}))
        
        return cls(
            user_id=user_id,
            access_token=SecretStr(access_token) if access_token else None,
            provider_tokens=provider_tokens
        )