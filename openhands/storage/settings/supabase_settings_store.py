# Path: openhands/storage/settings/supabase_settings_store.py
# Complete implementation with all needed methods

from __future__ import annotations
import json
from supabase import AsyncClient
from openhands.core.logger import openhands_logger as logger
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore

SUPABASE_SETTINGS_TABLE = "settings"

class SupabaseSettingsStore(SettingsStore):
    """
    A Supabase-based implementation of the SettingsStore interface.
    Stores settings AND agent config in the same JSONB column.
    """

    def __init__(self, client: AsyncClient, user_id: str):
        self.supabase_client = client
        self.user_id = user_id
        self.table_name = SUPABASE_SETTINGS_TABLE
        logger.debug(f"SupabaseSettingsStore initialized for user_id: {user_id}")

    @classmethod
    async def get_instance(cls, config, user_id: str) -> SupabaseSettingsStore:
        from openhands.server.shared import get_supabase
        
        client = await get_supabase()
        if client is None:
            logger.error("Failed to get Supabase client via get_supabase()")
            raise RuntimeError("Supabase client not available")
            
        return SupabaseSettingsStore(client, user_id)

    async def load(self) -> Settings | None:
        """Load settings from Supabase for the current user."""
        if not self.user_id:
            logger.warning("Cannot load settings: No user_id provided")
            return None

        try:
            logger.debug(f"Loading settings for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in load() method")
                return None
                
            resp = await (
                self.supabase_client.table(self.table_name)
                .select("settings")
                .eq("user_id", self.user_id)
                .maybe_single()
                .execute()
            )
            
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
            
            # Remove multi_agent_config from the data before creating Settings object
            # We'll handle it separately in the agent_config routes
            settings_data_copy = settings_data.copy()
            if "multi_agent_config" in settings_data_copy:
                del settings_data_copy["multi_agent_config"]
            
            try:
                settings = Settings(**settings_data_copy)
                return settings
            except Exception as e:
                logger.error(f"Error loading settings: {e}", exc_info=True)
                return None
                
        except Exception as e:
            logger.error(f"Error loading settings from Supabase: {e}", exc_info=True)
            return None

    async def store(self, settings: Settings) -> None:
        """Store settings in Supabase for the current user."""
        if not self.user_id:
            logger.warning("Cannot store settings: No user_id provided")
            return

        try:
            if not self.supabase_client:
                logger.error("Supabase client is None in store() method")
                raise RuntimeError("Supabase client not available")

            # First, load existing data to preserve multi_agent_config
            existing_data = {}
            try:
                resp = await (
                    self.supabase_client.table(self.table_name)
                    .select("settings")
                    .eq("user_id", self.user_id)
                    .maybe_single()
                    .execute()
                )
                if resp and resp.data and resp.data.get("settings"):
                    existing_data = resp.data["settings"]
            except:
                pass  # If no existing data, that's fine
            
            # Convert settings to dict
            settings_dict = settings.model_dump(mode='json', context={'expose_secrets': True})
            
            # Preserve multi_agent_config if it exists
            if "multi_agent_config" in existing_data:
                settings_dict["multi_agent_config"] = existing_data["multi_agent_config"]
            
            logger.debug(f"Storing settings for user_id: {self.user_id}")
            
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": settings_dict},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            logger.debug(f"Successfully stored settings for user_id: {self.user_id}")
                
        except Exception as e:
            logger.error(f"Error storing settings to Supabase: {e}", exc_info=True)
            raise
    
    async def get_raw_settings(self) -> dict | None:
        """Get raw settings data including multi_agent_config"""
        if not self.user_id:
            return None
            
        try:
            resp = await (
                self.supabase_client.table(self.table_name)
                .select("settings")
                .eq("user_id", self.user_id)
                .maybe_single()
                .execute()
            )
            
            if resp and resp.data and resp.data.get("settings"):
                return resp.data["settings"]
            return {}
        except Exception as e:
            logger.error(f"Error getting raw settings: {e}")
            return {}
    
    async def update_agent_config(self, agent_config_dict: dict) -> None:
        """Update only the multi_agent_config part of settings"""
        if not self.user_id:
            return
            
        try:
            # Get existing settings
            existing_data = await self.get_raw_settings() or {}
            
            # Update multi_agent_config
            existing_data["multi_agent_config"] = agent_config_dict
            
            # Store back
            await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": existing_data},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            logger.debug(f"Updated agent config for user_id: {self.user_id}")
            
        except Exception as e:
            logger.error(f"Error updating agent config: {e}")
            raise