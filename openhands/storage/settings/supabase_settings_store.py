# FILE STATUS: COMPLETE
# Path: openhands/storage/settings/supabase_settings_store.py
# Action: REPLACE
# Changes: [Using official supabase-py async types]

from __future__ import annotations
import os

from supabase import AsyncClient

from openhands.core.logger import openhands_logger as logger
from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore
# Import the shared client (which is now supabase.AsyncClient)
from openhands.server.shared import supabase_client

SUPABASE_SETTINGS_TABLE = os.environ.get("SUPABASE_SETTINGS_TABLE", "settings")

class SupabaseSettingsStore(SettingsStore):
    """
    A Supabase-based implementation of the SettingsStore interface.
    Uses the official supabase-py async client.
    """

    def __init__(self, client: AsyncClient, user_id: str | None):
        """
        Initialize the store with the Supabase async client and the actual user_id.
        """
        logger.info(f"SupabaseSettingsStore: Initializing for user_id: {user_id}")
        # CHANGE: Check against official AsyncClient type
        if not isinstance(client, AsyncClient):
             logger.error(f"SupabaseSettingsStore received incorrect client type: {type(client)}. Expected supabase.AsyncClient.")
             # Optionally raise error
        self.supabase_client = client
        self.user_id = user_id
        self.table_name = SUPABASE_SETTINGS_TABLE

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str | None
    ) -> SupabaseSettingsStore:
        """
        Construct a SupabaseSettingsStore using the shared async client
        and the provided user_id.
        """
        logger.info(f"SupabaseSettingsStore: Getting instance for user_id: {user_id}")
        if supabase_client is None:
            logger.error("SupabaseSettingsStore: Shared Supabase client is not initialized.")
            raise RuntimeError("Supabase client not available")
        return cls(supabase_client, user_id)

    async def load(self) -> Settings | None:
        """
        Load settings from Supabase for the specific user_id.
        """
        logger.debug(f"SupabaseSettingsStore: Loading settings for user_id: {self.user_id}")
        if not self.user_id:
            logger.warning("SupabaseSettingsStore: No user_id provided; cannot load settings.")
            return Settings.from_config()

        try:
            logger.debug(f"Querying '{self.table_name}' table for user_id={self.user_id}")
            # Use official async client's methods
            resp = await (
                self.supabase_client.table(self.table_name)
                .select("settings")
                .eq("user_id", self.user_id)
                .maybe_single()
                .execute()
            )
            logger.debug(f"Supabase response data for load: {resp.data}")

            if not resp.data or not resp.data.get("settings"):
                logger.info(f"SupabaseSettingsStore: No settings found for user {self.user_id}. Creating defaults.")
                default_settings = Settings.from_config()
                if default_settings is not None:
                    await self._create_defaults(default_settings)
                else:
                    logger.warning("SupabaseSettingsStore: Settings.from_config() returned None, cannot create defaults.")
                return default_settings

            settings_data = resp.data.get("settings")
            loaded_settings = Settings(**settings_data)
            logger.info(f"SupabaseSettingsStore: Loaded settings from DB for user {self.user_id}.")
            return loaded_settings

        except Exception as e:
            logger.error(f"SupabaseSettingsStore: Error loading settings for user {self.user_id} from Supabase: {e}", exc_info=True)
            return Settings.from_config()

    async def store(self, settings: Settings):
        """
        Store (upsert) the given Settings in Supabase for the specific user_id.
        """
        logger.debug(f"SupabaseSettingsStore: Storing settings for user_id: {self.user_id}")
        if not self.user_id:
            logger.warning("SupabaseSettingsStore: No user_id provided; cannot store settings.")
            return

        try:
            settings_dict = settings.model_dump(mode='json', context={"expose_secrets": True})
            logger.debug(f"SupabaseSettingsStore: Settings dictionary to store for user {self.user_id}: {settings_dict}")
            # Use official async client's methods
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": settings_dict},
                    on_conflict="user_id"
                )
                .execute()
            )
            logger.info(f"SupabaseSettingsStore: Upsert response for user {self.user_id}: status={resp.status_code}")

        except Exception as e:
            logger.error(f"SupabaseSettingsStore: Error saving settings for user {self.user_id} to Supabase: {e}", exc_info=True)

    async def _create_defaults(self, default_settings: Settings):
        """
        Helper method to create default settings for a user in the Supabase table.
        """
        if not self.user_id:
             logger.warning("SupabaseSettingsStore: Cannot create defaults without user_id.")
             return

        logger.info(f"SupabaseSettingsStore: Attempting to create default settings for user {self.user_id} in '{self.table_name}'.")
        if not default_settings:
            logger.warning("SupabaseSettingsStore: Default settings object is None; skipping insert.")
            return

        try:
            insert_data = {
                "user_id": self.user_id,
                "settings": default_settings.model_dump(mode='json', context={"expose_secrets": True}),
            }
            logger.debug(f"Default settings data for insert: {insert_data}")
            # Use official async client's methods
            insert_resp = await (
                 self.supabase_client.table(self.table_name)
                 .insert(insert_data)
                 .execute()
            )
            logger.info(f"SupabaseSettingsStore: Default settings row created response for user {self.user_id}: status={insert_resp.status_code}")

        except Exception as e:
            logger.error(f"SupabaseSettingsStore: Error creating default settings for user {self.user_id} in Supabase: {e}", exc_info=True)