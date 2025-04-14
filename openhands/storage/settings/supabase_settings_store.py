# FILE STATUS: UPDATED
# Path: openhands/storage/settings/supabase_settings_store.py
# Action: REPLACE
# Changes: [Refactored to match new Settings model and align with FileSettingsStore pattern]

from __future__ import annotations

import json

from supabase import AsyncClient
from postgrest import APIResponse

from openhands.core.logger import openhands_logger as logger
from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore

# Remove direct import of supabase_client global
# Instead, we'll import get_supabase() in get_instance method

SUPABASE_SETTINGS_TABLE = "settings"

class SupabaseSettingsStore(SettingsStore):
    """
    A Supabase-based implementation of the SettingsStore interface.
    Uses the official supabase-py async client to store and retrieve settings.
    """

    def __init__(self, client: AsyncClient, user_id: str | None = None):
        """
        Initialize the store with the Supabase async client and user ID.
        
        Args:
            client: The Supabase AsyncClient instance
            user_id: The user ID to associate with settings data
        """
        # Keep validation minimal to match FileSettingsStore style
        self.supabase_client = client
        self.user_id = user_id
        self.table_name = SUPABASE_SETTINGS_TABLE
        logger.debug(f"SupabaseSettingsStore initialized for user_id: {user_id}")

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str | None
    ) -> SupabaseSettingsStore:
        """
        Create a new SupabaseSettingsStore instance.
        
        Args:
            config: The application configuration
            user_id: The user ID to associate with settings
            
        Returns:
            A new SupabaseSettingsStore instance
        """
        logger.debug(f"Creating SupabaseSettingsStore instance for user_id: {user_id}")
        
        # Use the get_supabase() helper which handles initialization if needed
        from openhands.server.shared import get_supabase
        
        client = await get_supabase()
        if client is None:
            logger.error("Failed to get Supabase client via get_supabase()")
            raise RuntimeError("Supabase client not available")
            
        return SupabaseSettingsStore(client, user_id)

    async def load(self) -> Settings | None:
        """
        Load settings from Supabase for the current user.
        
        Returns:
            Settings object if found, None otherwise
        """
        if not self.user_id:
            logger.warning("Cannot load settings: No user_id provided")
            return None

        try:
            logger.debug(f"Loading settings for user_id: {self.user_id}")
            
            # Verify the client is available
            if not self.supabase_client:
                logger.error("Supabase client is None in load() method")
                return None
                
            try:
                resp = await (
                    self.supabase_client.table(self.table_name)
                    .select("settings")
                    .eq("user_id", self.user_id)
                    .maybe_single()
                    .execute()
                )
                
                # Check if resp is None before trying to access data
                if resp is None:
                    logger.error(f"Supabase query returned None instead of a response object")
                    return None
                    
                if not resp.data:
                    logger.info(f"No settings found for user_id: {self.user_id}")
                    return None
                    
                if not isinstance(resp.data, dict) or "settings" not in resp.data or resp.data["settings"] is None:
                    logger.warning(f"Invalid settings data format for user_id: {self.user_id}")
                    return None
                    
                settings_data = resp.data["settings"]
                
                try:
                    # Pydantic V2 automatically handles SecretStr deserialization
                    # This matches the pattern in FileSettingsStore
                    settings = Settings(**settings_data)
                    return settings
                except Exception as e:
                    # Match the error logging pattern from FileSettingsStore
                    logger.error(f"Error loading settings: {e}", exc_info=True)
                    return None
            except Exception as query_error:
                logger.error(f"Error executing Supabase query: {query_error}", exc_info=True)
                return None
                
        except Exception as e:
            logger.error(f"Error loading settings from Supabase: {e}", exc_info=True)
            return None

    async def store(self, settings: Settings) -> None:
        """
        Store settings in Supabase for the current user.
        """
        if not self.user_id:
            logger.warning("Cannot store settings: No user_id provided")
            return

        try:
            # Verify the client is available
            if not self.supabase_client:
                logger.error("Supabase client is None in store() method")
                raise RuntimeError("Supabase client not available")

            # The context parameter ensures API keys and other secrets are properly stored
            # This matches how FileSettingsStore serializes settings
            settings_dict = settings.model_dump(mode='json', context={'expose_secrets': True})
            
            logger.debug(f"Storing settings for user_id: {self.user_id} to table: {self.table_name}")
            
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": settings_dict},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            # Check for errors in the response
            # The new APIResponse doesn't have status_code attribute
            # Instead, check for error attribute or if data is None
            if hasattr(resp, 'error') and resp.error:
                logger.error(f"Error response from Supabase: {resp.error}")
                raise RuntimeError(f"Failed to store settings: {resp.error}")
            
            # If we got this far without an error, assume success
            logger.debug(f"Successfully stored settings for user_id: {self.user_id}")
                
        except Exception as e:
            logger.error(f"Error storing settings to Supabase: {e}", exc_info=True)
            raise