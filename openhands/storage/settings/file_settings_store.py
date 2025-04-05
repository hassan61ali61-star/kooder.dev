from __future__ import annotations

import json
import logging
from dataclasses import dataclass

from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings
from openhands.storage import get_file_store
from openhands.storage.files import FileStore
from openhands.storage.settings.settings_store import SettingsStore
from openhands.utils.async_utils import call_sync_from_async

logger = logging.getLogger(__name__)

@dataclass
class FileSettingsStore(SettingsStore):
    file_store: FileStore
    path: str = 'settings.json'

    async def load(self) -> Settings | None:
        # NOTE: This store should NOT contain provider tokens (GitHub/GitLab).
        # Those are managed via the Supabase session and backend middleware.
        # The loaded Settings object might have an empty `secrets_store.provider_tokens`.
        try:
            json_str = await call_sync_from_async(self.file_store.read, self.path)
            kwargs = json.loads(json_str)
            # Ensure secrets_store is handled correctly during deserialization if present in file
            settings = Settings(**kwargs)
            return settings
        except FileNotFoundError:
            logger.info(f"Settings file not found at {self.path}. Returning None.")
            return None
        except Exception as e:
            logger.exception(f"Error loading settings from {self.path}: {e}")
            return None  # Return None on error to allow fallback to defaults

    async def store(self, settings: Settings) -> None:
        # NOTE: The 'settings' object passed here should ideally not contain provider tokens
        # in its secrets_store, as they are managed via Supabase session.
        # The serialization should handle a potentially empty `secrets_store.provider_tokens`.
        try:
            # Use expose_secrets=True only if other secrets (like LLM API Key) need to be stored raw.
            json_str = settings.model_dump_json(context={'expose_secrets': True})
            await call_sync_from_async(self.file_store.write, self.path, json_str)
        except Exception as e:
            logger.exception(f"Error storing settings to {self.path}: {e}")
            # Decide if error should be propagated or handled silently

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str | None
    ) -> FileSettingsStore:
        file_store = get_file_store(config.file_store, config.file_store_path)
        return FileSettingsStore(file_store)
