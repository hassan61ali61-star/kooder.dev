# openhands/storage/settings/supabase_settings_store.py
from __future__ import annotations

from openhands.core.logger import openhands_logger as logger
from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore

from openhands.server.shared import supabase_client

# Static user_id for testing purposes.
STATIC_USER_ID = "059ce3d3-ae33-427a-9dfb-2b9a354a4e3e"


class SupabaseSettingsStore(SettingsStore):
    """
    A Supabase-based implementation of the SettingsStore interface.
    Stores user settings in a 'settings' table with columns:
        user_id: text
        settings: jsonb
    """

    def __init__(self, supabase_client, user_id: str | None):
        """
        Initialize the store. For testing, we use the STATIC_USER_ID.
        """
        logger.info("SupabaseSettingsStore   __init__ called.")
        logger.info(f"Incoming user_id argument: {user_id}")
        logger.info(f"Static user_id is set to: {STATIC_USER_ID}")
        self.supabase_client = supabase_client

        # Force the user_id to the static ID for testing:
        self.user_id = STATIC_USER_ID
        logger.info(f"SupabaseSettingsStore final self.user_id: {self.user_id}")

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str | None
    ) -> SupabaseSettingsStore:
        """
        Construct a SupabaseSettingsStore by creating a supabase client
        from environment or config. The provided user_id is ignored,
        and the static user_id is used instead.
        """
        logger.info("SupabaseSettingsStore.get_instance() called.")
        logger.info(f"Provided user_id to get_instance: {user_id}")
        logger.info(f"Will ignore user_id and use STATIC_USER_ID: {STATIC_USER_ID}")
        return cls(supabase_client, STATIC_USER_ID)

    async def load(self) -> Settings | None:
        """
        Load settings from Supabase for this user.
        Returns:
            - A Settings object if found.
            - Default Settings (from config) if not found.
        """
        logger.info("SupabaseSettingsStore.load() called.")
        logger.info(f"self.user_id in load(): {self.user_id}")

        if not self.user_id:
            # If there's no user ID, return defaults.
            logger.info("No user_id supplied; returning default settings.")
            return Settings.from_config()

        try:
            # Retrieve the row from Supabase using the static user_id.
            logger.info(f"Querying test_settings table for user_id={self.user_id}")
            resp = (
                self.supabase_client.table("test_settings")
                .select("settings")
                .eq("user_id", self.user_id)
                .single()
                .execute()
            )
            logger.info(f"Supabase response: {resp.data}")

            if not resp.data:
                # No existing settings row; create defaults in the DB.
                logger.info("No existing row found. Creating defaults.")
                default_settings = Settings.from_config()
                logger.info(f"Settings.from_config() returned: {default_settings}")
                self._create_defaults(default_settings)
                return default_settings

            # Correctly retrieve the settings data using the 'settings' key
            settings_data = resp.data.get("settings")
            logger.info(f"Extracted settings_data: {settings_data}")

            if not settings_data:
                logger.info("No settings data found in the row. Returning defaults.")
                return Settings.from_config()

            loaded_settings = Settings(**settings_data)
            logger.info(f"Loaded settings from DB: {loaded_settings}")
            return loaded_settings

        except Exception as e:
            logger.error(f"Error loading settings from Supabase: {e}")
            return Settings.from_config()

    async def store(self, settings: Settings):
        """
        Store (upsert) the given Settings in Supabase for this user.
        """
        logger.info("SupabaseSettingsStore.store() called.")
        logger.info(f"self.user_id in store(): {self.user_id}")

        if not self.user_id:
            logger.warning("No user_id; cannot store settings.")
            return

        try:
            # Convert the Settings object to a dictionary.
            settings_dict = settings.model_dump(context={"expose_secrets": True})
            logger.info(f"Storing user {self.user_id} settings to Supabase.")
            logger.info(f"Settings to store (with secrets exposed): {settings_dict}")

            # Upsert: Insert or update the row. Specify the conflict target ('user_id')
            # so that the client updates the row if it already exists.
            resp = self.supabase_client.table("test_settings").upsert(
                {
                    "user_id": self.user_id,
                    "settings": settings_dict,
                },
                on_conflict="user_id"
            ).execute()

            logger.info(f"Upsert response from Supabase: {resp.data}")

        except Exception as e:
            logger.error(f"Error saving settings to Supabase: {e}")

    def _create_defaults(self, default_settings: Settings):
        """
        Helper method to create default settings for a user in the Supabase table
        if they do not exist. Called upon first load() if no settings row is found.
        """
        logger.info("SupabaseSettingsStore._create_defaults() called.")
        if not default_settings:
            logger.warning("Default settings is None; skipping insert.")
            return

        try:
            insert_data = {
                "user_id": self.user_id,
                "settings": default_settings.model_dump(context={"expose_secrets": True}),
            }
            logger.info(f"Inserting default settings for user {self.user_id}: {insert_data}")
            insert_resp = self.supabase_client.table("test_settings").insert(
                insert_data
            ).execute()
            logger.info(f"Created default settings row for user {self.user_id}: {insert_resp}")
        except Exception as e:
            logger.error(f"Error creating default settings in Supabase: {e}")
