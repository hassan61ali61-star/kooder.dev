# FILE STATUS: REFERENCE
# Path: openhands/storage/settings/file_settings_store.py
# Action: REFERENCE_ONLY
# Purpose: Verify no token-specific logic remains after Settings model update.

from __future__ import annotations

import json
from dataclasses import dataclass

from openhands.core import logger
from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings # Uses updated Settings model
from openhands.storage import get_file_store
from openhands.storage.files import FileStore
from openhands.storage.settings.settings_store import SettingsStore
from openhands.utils.async_utils import call_sync_from_async


@dataclass
class FileSettingsStore(SettingsStore):
    file_store: FileStore
    path: str = 'settings.json'

    async def load(self) -> Settings | None:
        try:
            json_str = await call_sync_from_async(self.file_store.read, self.path)
            kwargs = json.loads(json_str)
            # Pydantic V2 automatically handles SecretStr deserialization from '********' or actual value
            # It should ignore the removed 'secrets_store' field if loading old data.
            settings = Settings(**kwargs)
            return settings
        except FileNotFoundError:
            return None
        except Exception as e:
             # Log error during loading
             logger.error(f"Error loading settings from {self.path}: {e}", exc_info=True)
             return None # Return None on error

    async def store(self, settings: Settings) -> None:
        # Uses the updated Settings model which excludes tokens.
        # The serializer for llm_api_key handles masking/exposing.
        # context={'expose_secrets': True} ensures keys are written if present.
        json_str = settings.model_dump_json(context={'expose_secrets': True})
        await call_sync_from_async(self.file_store.write, self.path, json_str)

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str | None
    ) -> FileSettingsStore:
        # User ID might be relevant for path selection in multi-user scenarios, but not directly for tokens anymore.
        # Ensure file_store path logic correctly handles user_id if needed.
        file_store = get_file_store(config.file_store, config.file_store_path) # Path might need user_id incorporation
        # Example: store_path = f"{config.file_store_path}/{user_id}" if user_id else config.file_store_path
        # file_store = get_file_store(config.file_store, store_path)
        return FileSettingsStore(file_store)