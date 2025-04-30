# openhands/storage/conversation/file_conversation_store.py
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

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
    # Import the user-aware directory function
    get_conversation_dir,
)
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.search_utils import offset_to_page_id, page_id_to_offset

conversation_metadata_type_adapter = TypeAdapter(ConversationMetadata)


@dataclass
class FileConversationStore(ConversationStore):
    file_store: FileStore
    # Store user_id for path construction
    user_id: str
    
    async def save_metadata(self, metadata: ConversationMetadata) -> None:
        # Ensure metadata user_id matches the store's user_id if set
        if self.user_id and metadata.user_id != self.user_id:
             logger.error(f"User ID mismatch! Store user: {self.user_id}, Metadata user: {metadata.user_id}. Cannot save.")
             raise ValueError("User ID mismatch during metadata save.")

        json_str = conversation_metadata_type_adapter.dump_json(metadata)
        # === FIX: Use user_id when getting path ===
        path = self.get_conversation_metadata_filename(metadata.conversation_id, self.user_id)
        logger.debug(f"FileConversationStore.save_metadata: Saving to path: {path}")
        # ===========================================
        await call_sync_from_async(self.file_store.write, path, json_str)

    async def get_metadata(self, conversation_id: str) -> ConversationMetadata:
        # === FIX: Use user_id when getting path ===
        path = self.get_conversation_metadata_filename(conversation_id, self.user_id)
        logger.debug(f"FileConversationStore.get_metadata: Reading from path: {path}")
        # ===========================================
        try:
            json_str = await call_sync_from_async(self.file_store.read, path)
        except FileNotFoundError:
            logger.warning(f"FileConversationStore.get_metadata: Metadata file not found at {path}")
            # Optionally, check the old path for backward compatibility during migration
            old_path = self.get_conversation_metadata_filename(conversation_id, None) # Check path without user_id
            logger.debug(f"FileConversationStore.get_metadata: Checking old path for compatibility: {old_path}")
            try:
                json_str = await call_sync_from_async(self.file_store.read, old_path)
                logger.warning(f"FileConversationStore.get_metadata: Found metadata at OLD path {old_path}. Consider migration.")
            except FileNotFoundError:
                 logger.error(f"FileConversationStore.get_metadata: Metadata not found at new path ({path}) or old path ({old_path}).")
                 raise # Re-raise the original FileNotFoundError

        # Temp: force int to str to stop pydandic being, well... pedantic
        json_obj = json.loads(json_str)
        # Removed created_at check here as FileNotFoundError handles it

        # Validate user_id if store is user-specific
        if self.user_id and json_obj.get('user_id') != self.user_id:
             logger.error(f"User ID mismatch! Store user: {self.user_id}, Metadata user: {json_obj.get('user_id')}. Access denied.")
             # Raise a more specific error or return None/empty based on desired behavior
             raise PermissionError(f"Conversation {conversation_id} does not belong to user {self.user_id}")

        result = conversation_metadata_type_adapter.validate_python(json_obj)
        return result

    async def delete_metadata(self, conversation_id: str) -> None:
        # === FIX: Use user_id when getting path ===
        # Delete the whole user-specific conversation directory
        path = get_conversation_dir(conversation_id, self.user_id)
        logger.debug(f"FileConversationStore.delete_metadata: Deleting directory: {path}")
        # ===========================================
        try:
             await call_sync_from_async(self.file_store.delete, path)
             logger.debug(f"FileConversationStore.delete_metadata: Successfully deleted {path}")
        except FileNotFoundError:
             logger.warning(f"FileConversationStore.delete_metadata: Directory not found for deletion: {path}. Checking old path.")
             old_path = get_conversation_dir(conversation_id, None)
             try:
                  await call_sync_from_async(self.file_store.delete, old_path)
                  logger.debug(f"FileConversationStore.delete_metadata: Successfully deleted OLD path {old_path}")
             except FileNotFoundError:
                   logger.error(f"FileConversationStore.delete_metadata: Directory not found at new path ({path}) or old path ({old_path}).")
                   # Decide if this should raise an error or just log
                   raise # Re-raise error if deletion target must exist


    async def exists(self, conversation_id: str) -> bool:
        path = self.get_conversation_metadata_filename(conversation_id, self.user_id)

        # ↓ Downgrade to info, because this runs on every check
        logger.debug("STORE.EX | attempting | path=%s", path)

        try:
            await call_sync_from_async(self.file_store.read, path)

            # ↓ New concise exit‑point log
            logger.debug("STORE.EX | path_checked=%s exists=True", path)
            return True

        except FileNotFoundError:
            old_path = self.get_conversation_metadata_filename(conversation_id, None)

            try:
                await call_sync_from_async(self.file_store.read, old_path)
                logger.debug("STORE.EX | path_checked=%s exists=False (found at old=%s)", path, old_path)
                return False  # strict isolation

            except FileNotFoundError:
                logger.debug("STORE.EX | path_checked=%s exists=False (none)", path)
                return False


    async def search(
        self,
        page_id: str | None = None,
        limit: int = 20,
    ) -> ConversationMetadataResultSet:
        conversations: list[ConversationMetadata] = []
        # === FIX: Search within the user's directory if user_id is set ===
        if self.user_id:
            # Construct the path to the user's conversations directory
            metadata_base_dir = f'users/{self.user_id}/conversations/'
            logger.debug(f"FileConversationStore.search: Searching within user directory: {metadata_base_dir}")
        else:
            # Fallback to the old base directory if no user_id
            metadata_base_dir = CONVERSATION_BASE_DIR + '/'
            logger.debug(f"FileConversationStore.search: Searching within base directory: {metadata_base_dir}")
        # ================================================================

        try:
            # List directories (each directory name is a conversation_id)
            # Note: file_store.list might need adjustment if it doesn't list directories effectively
            # This assumes listing 'users/user_id/conversations/' returns paths like
            # 'users/user_id/conversations/conv_id_1/', 'users/user_id/conversations/conv_id_2/'
            listed_paths = await call_sync_from_async(self.file_store.list, metadata_base_dir)
            # Extract conversation IDs (the directory names)
            conversation_ids = []
            for path in listed_paths:
                 # Ensure path ends with '/' for reliable splitting
                 norm_path = path if path.endswith('/') else path + '/'
                 # Split and get the second-to-last part (the conversation ID)
                 parts = norm_path.rstrip('/').split('/')
                 if len(parts) >= 2:
                      conv_id = parts[-1]
                      # Basic check to avoid hidden files/dirs like .DS_Store
                      if not conv_id.startswith('.'):
                           conversation_ids.append(conv_id)
            logger.debug(f"FileConversationStore.search: Found potential conversation IDs: {conversation_ids}")

        except FileNotFoundError:
            logger.warning(f"FileConversationStore.search: Directory not found: {metadata_base_dir}")
            return ConversationMetadataResultSet([])

        num_conversations = len(conversation_ids)
        start = page_id_to_offset(page_id)
        end = min(limit + start, num_conversations)

        # Fetch metadata only for the relevant IDs
        conversations_to_fetch = conversation_ids # We'll sort *after* fetching

        fetched_conversations = []
        for conversation_id in conversations_to_fetch:
            try:
                # Use self.get_metadata which now correctly uses user_id
                metadata = await self.get_metadata(conversation_id)
                fetched_conversations.append(metadata)
            except Exception as e:
                logger.warning(
                    f'FileConversationStore.search: Could not load metadata for conversation: {conversation_id}. Error: {e}'
                )

        # Sort fetched conversations and apply pagination
        fetched_conversations.sort(key=_sort_key, reverse=True)
        paginated_conversations = fetched_conversations[start:end]
        next_page_id = offset_to_page_id(end, end < len(fetched_conversations)) # Use length of *fetched* list for next page check

        logger.debug(f"FileConversationStore.search: Returning {len(paginated_conversations)} conversations. Next page ID: {next_page_id}")
        return ConversationMetadataResultSet(paginated_conversations, next_page_id)

    def get_conversation_metadata_filename(self, conversation_id: str, user_id: str) -> str:
        # Pass user_id to the location function
        return get_conversation_metadata_filename(conversation_id, user_id)

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str,
    ) -> FileConversationStore:
        logger.debug(f"FileConversationStore.get_instance: Creating instance for UserID={user_id}")
        file_store = get_file_store(config.file_store, config.file_store_path)
        return FileConversationStore(file_store=file_store, user_id=user_id)
        # =============================================


def _sort_key(conversation: ConversationMetadata) -> str:
    created_at = conversation.created_at
    if created_at:
        # Ensure timezone-aware comparison if needed, though ISO format sorts correctly
        return created_at.isoformat()
    logger.debug(f"_sort_key: Conversation SID={conversation.conversation_id} has no created_at. Using empty string.")
    return '' # Handle cases where created_at might be missing