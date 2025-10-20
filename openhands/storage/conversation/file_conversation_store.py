from __future__ import annotations

import asyncio
import json
from dataclasses import dataclass
from pathlib import Path
from datetime import datetime, timezone

from pydantic import TypeAdapter

from openhands.core.config.app_config import AppConfig
from openhands.core.logger import openhands_logger as logger
from openhands.storage import get_file_store
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.data_models.conversation_metadata_result_set import (
    ConversationMetadataResultSet,
)
from openhands.storage.files import FileStore
from openhands.storage.locations import (
    CONVERSATION_BASE_DIR,
    get_conversation_metadata_filename,
    get_conversation_dir,
)
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.search_utils import offset_to_page_id, page_id_to_offset

conversation_metadata_type_adapter = TypeAdapter(ConversationMetadata)


@dataclass
class FileConversationStore(ConversationStore):
    file_store: FileStore
    user_id: str | None = None  # Made optional like the other developer's approach
    
    async def save_metadata(self, metadata: ConversationMetadata) -> None:
        json_str = conversation_metadata_type_adapter.dump_json(metadata)
        path = get_conversation_metadata_filename(metadata.conversation_id, self.user_id)
        await call_sync_from_async(self.file_store.write, path, json_str)

    async def get_metadata(self, conversation_id: str) -> ConversationMetadata:
        path = get_conversation_metadata_filename(conversation_id, self.user_id)
        
        try:
            json_str = await call_sync_from_async(self.file_store.read, path)
        except FileNotFoundError:
            # Check old path for backward compatibility
            old_path = get_conversation_metadata_filename(conversation_id, None)
            json_str = await call_sync_from_async(self.file_store.read, old_path)

        json_obj = json.loads(json_str)
        
        # Validate the JSON (like other developer's file)
        if 'created_at' not in json_obj:
            raise FileNotFoundError(path)
        
        # Security check if user_id is set
        if self.user_id and json_obj.get('user_id') != self.user_id:
            raise PermissionError(f"Conversation {conversation_id} does not belong to user {self.user_id}")

        result = conversation_metadata_type_adapter.validate_python(json_obj)
        return result

    async def delete_metadata(self, conversation_id: str) -> None:
        path = get_conversation_dir(conversation_id, self.user_id)
        await call_sync_from_async(self.file_store.delete, path)

    async def exists(self, conversation_id: str) -> bool:
        path = get_conversation_metadata_filename(conversation_id, self.user_id)
        try:
            await call_sync_from_async(self.file_store.read, path)
            return True
        except FileNotFoundError:
            return False

    async def search(
        self,
        page_id: str | None = None,
        limit: int = 20,
        max_age_seconds: int | None = None,  # Keep your age filter feature
    ) -> ConversationMetadataResultSet:
        # Get the metadata directory
        metadata_dir = self.get_conversation_metadata_dir()
        
        try:
            # Simple approach like the other developer
            conversation_ids = [
                Path(path).name
                for path in await call_sync_from_async(self.file_store.list, metadata_dir)
                if not Path(path).name.startswith('.')
            ]
        except FileNotFoundError:
            return ConversationMetadataResultSet([])
        
        # Load all metadata in parallel with automatic exception handling
        results = await asyncio.gather(
            *[self.get_metadata(cid) for cid in conversation_ids],
            return_exceptions=True
        )
        
        # Filter out errors and extract valid metadata
        conversations = []
        for i, result in enumerate(results):
            if isinstance(result, ConversationMetadata):
                conversations.append(result)
            elif isinstance(result, Exception):
                logger.warning(f'Could not load conversation metadata: {conversation_ids[i]}')
        
        # Apply age filter if requested
        if max_age_seconds is not None:
            now = datetime.now(timezone.utc)
            conversations = [
                c for c in conversations
                if c.created_at and (now - c.created_at.replace(tzinfo=timezone.utc)).total_seconds() <= max_age_seconds
            ]
        
        # Sort by creation date (newest first)
        conversations.sort(key=_sort_key, reverse=True)
        
        # Apply pagination
        num_conversations = len(conversations)
        start = page_id_to_offset(page_id)
        end = min(limit + start, num_conversations)
        conversations = conversations[start:end]
        
        next_page_id = offset_to_page_id(end, end < num_conversations)
        return ConversationMetadataResultSet(conversations, next_page_id)

    def get_conversation_metadata_dir(self) -> str:
        """Get the directory for conversation metadata based on user context"""
        if self.user_id:
            return f'users/{self.user_id}/conversations'
        return CONVERSATION_BASE_DIR

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str | None = None  # Made optional
    ) -> FileConversationStore:
        file_store = get_file_store(config.file_store, config.file_store_path)
        return FileConversationStore(file_store=file_store, user_id=user_id)


def _sort_key(conversation: ConversationMetadata) -> str:
    created_at = conversation.created_at
    if created_at:
        return created_at.isoformat()
    return ''