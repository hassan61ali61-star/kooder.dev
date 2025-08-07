# Path: openhands/storage/settings/supabase_settings_store.py
# Updated to support agent configuration storage

from __future__ import annotations

import json
from typing import Any, Dict, Optional

from supabase import AsyncClient
from postgrest import APIResponse

from openhands.core.logger import openhands_logger as logger
from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore

SUPABASE_SETTINGS_TABLE = "settings"

class SupabaseSettingsStore(SettingsStore):
    """
    A Supabase-based implementation of the SettingsStore interface.
    Uses the official supabase-py async client to store and retrieve settings.
    """

    def __init__(self, client: AsyncClient, user_id: str):
        """
        Initialize the store with the Supabase async client and user ID.
        
        Args:
            client: The Supabase AsyncClient instance
            user_id: The user ID to associate with settings data
        """
        self.supabase_client = client
        self.user_id = user_id
        self.table_name = SUPABASE_SETTINGS_TABLE
        logger.debug(f"SupabaseSettingsStore initialized for user_id: {user_id}")

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str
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
                
                # Filter out non-Settings fields like multi_agent_config
                if isinstance(settings_data, dict):
                    # Remove multi_agent_config if present as it's not part of Settings model
                    settings_data_copy = settings_data.copy()
                    settings_data_copy.pop('multi_agent_config', None)
                    
                    try:
                        settings = Settings(**settings_data_copy)
                        return settings
                    except Exception as e:
                        logger.error(f"Error loading settings: {e}", exc_info=True)
                        return None
                else:
                    logger.error(f"Settings data is not a dictionary: {type(settings_data)}")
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
            if not self.supabase_client:
                logger.error("Supabase client is None in store() method")
                raise RuntimeError("Supabase client not available")

            # Get existing raw settings to preserve any extra fields like multi_agent_config
            existing_raw = await self.get_raw_settings()
            
            # Convert settings to dict
            settings_dict = settings.model_dump(mode='json', context={'expose_secrets': True})
            
            # Merge with existing raw data to preserve multi_agent_config
            if existing_raw:
                # Preserve multi_agent_config if it exists
                if 'multi_agent_config' in existing_raw:
                    settings_dict['multi_agent_config'] = existing_raw['multi_agent_config']
            
            logger.debug(f"Storing settings for user_id: {self.user_id} to table: {self.table_name}")
            
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": settings_dict},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            if hasattr(resp, 'error') and resp.error:
                logger.error(f"Error response from Supabase: {resp.error}")
                raise RuntimeError(f"Failed to store settings: {resp.error}")
            
            logger.debug(f"Successfully stored settings for user_id: {self.user_id}")
                
        except Exception as e:
            logger.error(f"Error storing settings to Supabase: {e}", exc_info=True)
            raise

    async def get_raw_settings(self) -> dict | None:
        """
        Get raw settings data from Supabase (including non-Settings fields like multi_agent_config).
        This method is needed by the agent_config route.
        """
        if not self.user_id:
            logger.warning("Cannot get raw settings: No user_id provided")
            return {}

        try:
            logger.debug(f"Getting raw settings for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in get_raw_settings() method")
                return {}
            
            # Add retry logic for None responses
            max_retries = 3
            for attempt in range(max_retries):
                try:
                    resp = await (
                        self.supabase_client.table(self.table_name)
                        .select("settings")
                        .eq("user_id", self.user_id)
                        .maybe_single()
                        .execute()
                    )
                    
                    if resp is not None:
                        break
                        
                    logger.warning(f"Attempt {attempt + 1}: Supabase returned None, retrying...")
                    await asyncio.sleep(0.5)  # Short delay before retry
                    
                except Exception as e:
                    logger.warning(f"Attempt {attempt + 1} failed: {e}")
                    if attempt == max_retries - 1:
                        raise
            
            if resp is None:
                logger.warning(f"All attempts failed, Supabase returned None for user_id: {self.user_id}")
                return {}
                
            if not resp.data:
                logger.info(f"No raw settings found for user_id: {self.user_id}")
                return {}
                
            if not isinstance(resp.data, dict) or "settings" not in resp.data:
                logger.warning(f"Invalid raw settings data format for user_id: {self.user_id}")
                return {}
                
            return resp.data["settings"] if resp.data["settings"] else {}
                
        except Exception as e:
            logger.error(f"Error getting raw settings from Supabase: {e}", exc_info=True)
            return {}

    async def update_agent_config(self, agent_config: dict) -> None:
        """
        Update only the agent configuration part of settings.
        This method is needed by the agent_config route.
        """
        if not self.user_id:
            logger.warning("Cannot update agent config: No user_id provided")
            return

        try:
            logger.debug(f"Updating agent config for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in update_agent_config() method")
                raise RuntimeError("Supabase client not available")

            # Get existing raw settings
            existing_raw = await self.get_raw_settings() or {}
            
            # Update the multi_agent_config field
            existing_raw['multi_agent_config'] = agent_config
            
            # Store back the complete settings
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": existing_raw},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            if hasattr(resp, 'error') and resp.error:
                logger.error(f"Error response from Supabase: {resp.error}")
                raise RuntimeError(f"Failed to update agent config: {resp.error}")
            
            logger.debug(f"Successfully updated agent config for user_id: {self.user_id}")
                
        except Exception as e:
            logger.error(f"Error updating agent config in Supabase: {e}", exc_info=True)
            raise