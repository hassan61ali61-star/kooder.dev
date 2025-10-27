# Path: openhands/storage/settings/supabase_settings_store.py
# Updated to support agent configuration storage

from __future__ import annotations

import json
from typing import Any, Dict, Optional
from types import MappingProxyType

from supabase import AsyncClient
from postgrest import APIResponse

from openhands.core.logger import openhands_logger as logger
from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore

SUPABASE_SETTINGS_TABLE = "settings"


def _convert_mappingproxy_to_dict(obj: Any) -> Any:
    """Recursively convert MappingProxyType to dict for JSON serialization."""
    if isinstance(obj, MappingProxyType):
        return {k: _convert_mappingproxy_to_dict(v) for k, v in obj.items()}
    elif isinstance(obj, dict):
        return {k: _convert_mappingproxy_to_dict(v) for k, v in obj.items()}
    elif isinstance(obj, (list, tuple)):
        return [_convert_mappingproxy_to_dict(item) for item in obj]
    else:
        return obj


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
        """Load settings from Supabase for the current user."""
        if not self.user_id:
            logger.warning("Cannot load settings: No user_id provided")
            return None

        try:
            logger.debug(f"=== SUPABASE LOAD DEBUG for user {self.user_id} ===")
            logger.debug(f"Loading settings for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in load() method")
                return None
                
            # Use single() instead of maybe_single() and handle the not found case
            try:
                resp = await (
                    self.supabase_client.table(self.table_name)
                    .select("settings")
                    .eq("user_id", self.user_id)
                    .single()
                    .execute()
                )
                
                if resp and resp.data:
                    settings_data = resp.data.get("settings")
                    if isinstance(settings_data, dict):
                        logger.debug(f"Raw settings from DB has deployment_tokens: {'deployment_tokens' in settings_data}")
                        
                        if 'deployment_tokens' in settings_data:
                            dt_value = settings_data['deployment_tokens']
                            keys = list(dt_value.keys()) if isinstance(dt_value, dict) else None
                            logger.debug(f"Raw deployment_tokens from DB keys: {keys}")
                            
                            if dt_value:
                                logger.debug(f"Raw deployment tokens from DB has {len(dt_value)} entries")
                                for service in dt_value.keys():
                                    token = dt_value[service]
                                    logger.debug(f"Raw DB token for {service}: type={type(token)}, present={'[SET]' if token and str(token).strip() else '[EMPTY]'}")
                            else:
                                logger.debug("Raw deployment_tokens from DB is empty/falsy")
                        else:
                            logger.debug("Raw settings from DB has NO deployment_tokens key")
                        
                        settings_data_copy = settings_data.copy()
                        settings_data_copy.pop('multi_agent_config', None)
                        
                        # Log what we're passing to Settings constructor
                        if 'deployment_tokens' in settings_data_copy:
                            dt_copy = settings_data_copy['deployment_tokens']
                            logger.debug(f"Passing to Settings constructor - deployment_tokens keys: {list(dt_copy.keys()) if isinstance(dt_copy, dict) else None}")
                        else:
                            logger.debug("Passing to Settings constructor - NO deployment_tokens key")
                        
                        try:
                            settings = Settings(**settings_data_copy)
                            
                            # Log what was parsed
                            if settings.deployment_tokens:
                                logger.debug(f"Parsed Settings deployment tokens: {list(settings.deployment_tokens.keys())}")
                                for service, token in settings.deployment_tokens.items():
                                    logger.debug(f"Parsed token for {service}: {'[SET]' if token and token.get_secret_value().strip() else '[EMPTY]'}")
                            else:
                                logger.debug("Parsed Settings has NO deployment tokens")
                            
                            logger.debug("=== END SUPABASE LOAD DEBUG ===")
                            return settings
                        except Exception as e:
                            logger.error(f"Error parsing settings: {e}")
                            logger.debug("=== END SUPABASE LOAD DEBUG ===")
                            return None
                
                logger.debug("No settings data found")
                logger.debug("=== END SUPABASE LOAD DEBUG ===")
                return None
                
            except Exception as e:
                # No settings found is not an error
                if "No rows found" in str(e) or "0 rows" in str(e):
                    logger.debug(f"No settings found for user_id: {self.user_id}")
                    logger.debug("=== END SUPABASE LOAD DEBUG ===")
                    return None
                
                logger.error(f"Error executing Supabase query: {e}")
                logger.debug("=== END SUPABASE LOAD DEBUG ===")
                return None
                
        except Exception as e:
            logger.error(f"Error loading settings from Supabase: {e}", exc_info=True)
            logger.debug("=== END SUPABASE LOAD DEBUG ===")
            return None

    async def store(self, settings: Settings) -> None:
        """
        Store settings in Supabase for the current user.
        """
        if not self.user_id:
            logger.warning("Cannot store settings: No user_id provided")
            return

        try:
            logger.debug(f"=== SUPABASE STORE DEBUG for user {self.user_id} ===")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in store() method")
                raise RuntimeError("Supabase client not available")

            # Log deployment tokens in original settings object before serialization
            if settings.deployment_tokens:
                logger.debug(f"Original settings deployment tokens: {list(settings.deployment_tokens.keys())}")
                for service, token in settings.deployment_tokens.items():
                    logger.debug(f"Original token for {service}: {'[SET]' if token and token.get_secret_value().strip() else '[EMPTY]'}")
            else:
                logger.debug("Original settings has NO deployment tokens")

            # Get existing raw settings to preserve any extra fields like multi_agent_config
            existing_raw = await self.get_raw_settings()
            
            # Convert settings to dict with expose_secrets=True
            logger.debug("Converting settings to dict with expose_secrets=True...")
            settings_dict = settings.model_dump(mode='json', context={'expose_secrets': True})
            
            # Convert any MappingProxyType to regular dict for JSON serialization
            settings_dict = _convert_mappingproxy_to_dict(settings_dict)
            
            # Log deployment tokens after serialization
            if 'deployment_tokens' in settings_dict and settings_dict['deployment_tokens']:
                logger.debug(f"Serialized deployment tokens: {list(settings_dict['deployment_tokens'].keys())}")
                for service, token in settings_dict['deployment_tokens'].items():
                    logger.debug(f"Serialized token for {service}: {'[SET]' if token and token.strip() else '[EMPTY]'}")
            else:
                logger.debug("Serialized settings has NO deployment tokens")
            
            # Merge with existing raw data to preserve multi_agent_config
            if existing_raw:
                # Preserve multi_agent_config if it exists
                if 'multi_agent_config' in existing_raw:
                    settings_dict['multi_agent_config'] = existing_raw['multi_agent_config']
                    logger.debug("Preserved existing multi_agent_config")
            
            logger.debug(f"Final settings_dict to store has deployment_tokens: {'deployment_tokens' in settings_dict}")
            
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
            logger.debug("=== END SUPABASE STORE DEBUG ===")
                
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
                
            resp = await (
                self.supabase_client.table(self.table_name)
                .select("settings")
                .eq("user_id", self.user_id)
                .maybe_single()
                .execute()
            )
            
            if resp is None or not resp.data:
                logger.debug(f"No raw settings found for user_id: {self.user_id}")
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