# openhands/storage/conversation/file_conversation_store.py
from __future__ import annotations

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
    user_id: str
    
    async def save_metadata(self, metadata: ConversationMetadata) -> None:
        if self.user_id and metadata.user_id != self.user_id:
             logger.error(f"User ID mismatch! Store user: {self.user_id}, Metadata user: {metadata.user_id}. Cannot save.")
             raise ValueError("User ID mismatch during metadata save.")

        json_str = conversation_metadata_type_adapter.dump_json(metadata)
        path = self.get_conversation_metadata_filename(metadata.conversation_id, self.user_id)
        logger.debug(f"FileConversationStore.save_metadata: Saving to path: {path}")
        await call_sync_from_async(self.file_store.write, path, json_str)

    async def get_metadata(self, conversation_id: str) -> ConversationMetadata:
        path = self.get_conversation_metadata_filename(conversation_id, self.user_id)
        logger.debug(f"FileConversationStore.get_metadata: Reading from path: {path}")
        try:
            json_str = await call_sync_from_async(self.file_store.read, path)
        except FileNotFoundError:
            logger.warning(f"FileConversationStore.get_metadata: Metadata file not found at {path}")
            # Check the old path for backward compatibility
            old_path = self.get_conversation_metadata_filename(conversation_id, None)
            logger.debug(f"FileConversationStore.get_metadata: Checking old path for compatibility: {old_path}")
            try:
                json_str = await call_sync_from_async(self.file_store.read, old_path)
                logger.warning(f"FileConversationStore.get_metadata: Found metadata at OLD path {old_path}. Consider migration.")
            except FileNotFoundError:
                 logger.error(f"FileConversationStore.get_metadata: Metadata not found at new path ({path}) or old path ({old_path}).")
                 raise

        json_obj = json.loads(json_str)

        # Validate user_id if store is user-specific
        if self.user_id and json_obj.get('user_id') != self.user_id:
             logger.error(f"User ID mismatch! Store user: {self.user_id}, Metadata user: {json_obj.get('user_id')}. Access denied.")
             raise PermissionError(f"Conversation {conversation_id} does not belong to user {self.user_id}")

        result = conversation_metadata_type_adapter.validate_python(json_obj)
        return result

    async def delete_metadata(self, conversation_id: str) -> None:
        path = get_conversation_dir(conversation_id, self.user_id)
        logger.debug(f"FileConversationStore.delete_metadata: Deleting directory: {path}")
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
                   raise

    async def exists(self, conversation_id: str) -> bool:
        path = self.get_conversation_metadata_filename(conversation_id, self.user_id)
        logger.debug("STORE.EX | attempting | path=%s", path)

        try:
            await call_sync_from_async(self.file_store.read, path)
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
        max_age_seconds: int | None = None,  # Add optional age filter parameter
    ) -> ConversationMetadataResultSet:
        conversations: list[ConversationMetadata] = []
        
        if self.user_id:
            # Construct the path to the user's conversations directory
            metadata_base_dir = f'users/{self.user_id}/conversations'
            logger.info(f"FileConversationStore.search: Searching within user directory: {metadata_base_dir}")
        else:
            # Fallback to the old base directory if no user_id
            metadata_base_dir = CONVERSATION_BASE_DIR
            logger.info(f"FileConversationStore.search: Searching within base directory: {metadata_base_dir}")

        try:
            # List all paths under the conversations directory
            # IMPORTANT: file_store.list() might have pagination or limits
            listed_paths = await call_sync_from_async(self.file_store.list, metadata_base_dir + '/')
            
            logger.info(f"FileConversationStore.search: file_store.list returned {len(listed_paths)} paths")
            
            # Log a sample of the paths to see what we're getting
            if listed_paths:
                logger.info(f"Sample paths returned: {listed_paths[:5]}...")
                logger.info(f"Last few paths: {listed_paths[-5:]}...")
            
            # Extract conversation IDs from paths
            conversation_ids = set()
            for path in listed_paths:
                # Remove the base directory prefix to get the relative path
                if path.startswith(metadata_base_dir + '/'):
                    relative_path = path[len(metadata_base_dir) + 1:]
                    
                    # Extract the conversation ID (first directory component)
                    parts = relative_path.split('/')
                    if parts and parts[0] and not parts[0].startswith('.'):
                        conversation_ids.add(parts[0])
            
            conversation_ids = sorted(list(conversation_ids))
            logger.info(f"FileConversationStore.search: Found {len(conversation_ids)} unique conversation IDs")
            
            # Check if IDs are being truncated or limited
            if conversation_ids:
                first_char_distribution = {}
                for cid in conversation_ids:
                    first_char = cid[0]
                    first_char_distribution[first_char] = first_char_distribution.get(first_char, 0) + 1
                logger.info(f"First character distribution of conversation IDs: {first_char_distribution}")

        except FileNotFoundError:
            logger.warning(f"FileConversationStore.search: Directory not found: {metadata_base_dir}")
            return ConversationMetadataResultSet([])

        # Fetch metadata for all conversations first
        fetched_conversations = []
        
        # If age filtering is requested, prepare the cutoff time
        now = None
        if max_age_seconds is not None:
            now = datetime.now(timezone.utc)
            logger.info(f"Age filtering enabled: max_age_seconds={max_age_seconds}")
        
        skipped_count = 0
        error_count = 0
        
        for conversation_id in conversation_ids:
            try:
                metadata = await self.get_metadata(conversation_id)
                
                # Apply age filter if requested
                if max_age_seconds is not None and metadata.created_at:
                    age_seconds = (now - metadata.created_at.replace(tzinfo=timezone.utc)).total_seconds()
                    if age_seconds > max_age_seconds:
                        logger.debug(
                            f'Skipping conversation {conversation_id}: age {age_seconds:.0f}s > max {max_age_seconds}s'
                        )
                        skipped_count += 1
                        continue
                
                fetched_conversations.append(metadata)
            except Exception as e:
                error_count += 1
                logger.warning(
                    f'FileConversationStore.search: Could not load metadata for conversation: {conversation_id}. Error: {e}'
                )

        logger.info(
            f"FileConversationStore.search: Loaded {len(fetched_conversations)} conversations "
            f"(skipped {skipped_count} due to age, {error_count} errors) "
            f"out of {len(conversation_ids)} total IDs"
        )

        # Sort fetched conversations by creation date (newest first)
        fetched_conversations.sort(key=_sort_key, reverse=True)
        
        # Apply pagination to the filtered results
        start = page_id_to_offset(page_id)
        end = min(limit + start, len(fetched_conversations))
        paginated_conversations = fetched_conversations[start:end]
        
        next_page_id = offset_to_page_id(end, end < len(fetched_conversations))

        logger.info(f"FileConversationStore.search: Returning {len(paginated_conversations)} conversations. Next page ID: {next_page_id}")
        return ConversationMetadataResultSet(paginated_conversations, next_page_id)

    def get_conversation_metadata_filename(self, conversation_id: str, user_id: str) -> str:
        return get_conversation_metadata_filename(conversation_id, user_id)

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str,
    ) -> FileConversationStore:
        logger.debug(f"FileConversationStore.get_instance: Creating instance for UserID={user_id}")
        file_store = get_file_store(config.file_store, config.file_store_path)
        return FileConversationStore(file_store=file_store, user_id=user_id)
 

def _sort_key(conversation: ConversationMetadata) -> str:
    created_at = conversation.created_at
    if created_at:
        return created_at.isoformat()
    logger.debug(f"_sort_key: Conversation SID={conversation.conversation_id} has no created_at. Using empty string.")
    return ''