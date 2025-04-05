# FILE STATUS: COMPLETE
# Path: openhands/server/routes/manage_conversations.py
# Action: REPLACE
# Changes: [Added response_model=None to GET /conversations and GET /conversations/{id} decorators]

import uuid
from datetime import datetime, timezone
from typing import Any # Added import

from fastapi import APIRouter, Body, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, SecretStr # Added SecretStr import

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.message import MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderType, # Added ProviderType import
    ProviderToken, # Added ProviderToken import
)
from openhands.runtime import get_runtime_cls
from openhands.server.auth import (
    # Removed: get_github_user_id,
    get_provider_tokens,
    get_user_id,
    get_access_token, # Added import for potential future use if needed
)
from openhands.server.data_models.conversation_info import ConversationInfo
from openhands.server.data_models.conversation_info_result_set import (
    ConversationInfoResultSet,
)
from openhands.server.session.conversation_init_data import ConversationInitData
from openhands.server.shared import (
    ConversationStoreImpl,
    SettingsStoreImpl,
    config,
    conversation_manager,
    file_store,
)
from openhands.server.settings import Settings # Added import
from openhands.server.types import LLMAuthenticationError, MissingSettingsError
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.data_models.conversation_status import ConversationStatus
from openhands.utils.async_utils import wait_all

app = APIRouter(prefix='/api')


class InitSessionRequest(BaseModel):
    selected_repository: str | None = None
    selected_branch: str | None = None
    initial_user_msg: str | None = None
    image_urls: list[str] | None = None


# Helper function to extract GitHub user ID from provider tokens
def _get_github_user_id_from_tokens(provider_tokens: PROVIDER_TOKEN_TYPE | None) -> str | None:
    if provider_tokens and ProviderType.GITHUB in provider_tokens:
        token_data = provider_tokens[ProviderType.GITHUB]
        if isinstance(token_data, ProviderToken):
            return token_data.user_id
    return None

async def _create_new_conversation(
    request: Request, # Pass the whole request to get user_id and provider_tokens easily
    selected_repository: str | None,
    selected_branch: str | None,
    initial_user_msg: str | None,
    image_urls: list[str] | None,
    attach_convo_id: bool = False,
):
    user_id = get_user_id(request)
    provider_tokens = get_provider_tokens(request)
    github_user_id = _get_github_user_id_from_tokens(provider_tokens)

    logger.info(
        'Creating conversation',
        extra={'signal': 'create_conversation', 'user_id': user_id, 'github_user_id': github_user_id},
    )
    logger.info(f'Loading settings for user {user_id}')
    settings_store = await SettingsStoreImpl.get_instance(config, user_id)
    settings = await settings_store.load()
    logger.info(f'Settings loaded for user {user_id}')

    if not settings:
        logger.warning(f'Settings not present for user {user_id}, not starting conversation')
        raise MissingSettingsError('Settings not found')

    # We could use litellm.check_valid_key for a more accurate check,
    # but that would run a tiny inference. Consider checking existence and non-whitespace.
    if (
        not settings.llm_api_key or
        not settings.llm_api_key.get_secret_value() or # Check if secret value exists
        settings.llm_api_key.get_secret_value().isspace()
    ):
        logger.warning(f'Missing or invalid API key for model {settings.llm_model} for user {user_id}')
        # Consider making LLM config optional depending on use case
        raise LLMAuthenticationError(
            'Error authenticating with the LLM provider. Please check your API key in settings.'
        )

    logger.info('Loading conversation store')
    # Pass github_user_id if the store implementation requires it
    conversation_store = await ConversationStoreImpl.get_instance(config, user_id, github_user_id)
    logger.info('Conversation store loaded')

    conversation_id = uuid.uuid4().hex
    while await conversation_store.exists(conversation_id):
        logger.warning(f'Collision on conversation ID: {conversation_id}. Retrying...')
        conversation_id = uuid.uuid4().hex
    logger.info(
        f'New conversation ID: {conversation_id}',
        extra={'user_id': user_id, 'session_id': conversation_id},
    )

    conversation_title = get_default_conversation_title(conversation_id)

    logger.info(f'Saving metadata for conversation {conversation_id}')
    await conversation_store.save_metadata(
        ConversationMetadata(
            conversation_id=conversation_id,
            title=conversation_title,
            user_id=user_id, # Store Supabase user ID
            github_user_id=github_user_id, # Store GitHub provider user ID if available
            selected_repository=selected_repository,
            selected_branch=selected_branch,
            # Add created_at and last_updated_at if not set automatically by store
            created_at=datetime.now(timezone.utc),
            last_updated_at=datetime.now(timezone.utc),
        )
    )

    logger.info(
        f'Starting agent loop for conversation {conversation_id}',
        extra={'user_id': user_id, 'session_id': conversation_id},
    )
    initial_message_action = None
    if initial_user_msg or image_urls:
        user_msg = (
            initial_user_msg.format(conversation_id=conversation_id) # Pass as kwarg
            if attach_convo_id and initial_user_msg
            else initial_user_msg
        )
        initial_message_action = MessageAction(
            content=user_msg or '',
            image_urls=image_urls or [],
            source=EventSource.USER, # Explicitly set source if needed by MessageAction
        )

    # maybe_start_agent_loop now takes Settings object directly
    await conversation_manager.maybe_start_agent_loop(
        sid=conversation_id,
        settings=settings, # Pass the loaded settings object
        user_id=user_id,
        initial_user_msg=initial_message_action,
        github_user_id=github_user_id, # Pass github_user_id if needed by the loop/session
    )
    logger.info(f'Finished initializing conversation {conversation_id}')

    return conversation_id


@app.post('/conversations', status_code=status.HTTP_201_CREATED) # Use 201 Created
async def new_conversation(request: Request, data: InitSessionRequest):
    """Initialize a new session (conversation).

    After successful initialization, the client should connect to the WebSocket
    using the returned conversation ID.
    """
    logger.info(f'Received request for new conversation from user: {get_user_id(request)}')
    selected_repository = data.selected_repository
    selected_branch = data.selected_branch
    initial_user_msg = data.initial_user_msg
    image_urls = data.image_urls or []

    try:
        # Pass the whole request object
        conversation_id = await _create_new_conversation(
            request=request,
            selected_repository=selected_repository,
            selected_branch=selected_branch,
            initial_user_msg=initial_user_msg,
            image_urls=image_urls,
        )

        # Return only conversation_id and status on success
        return {'status': 'ok', 'conversation_id': conversation_id}

    except MissingSettingsError as e:
        logger.warning(f"Failed to create conversation due to missing settings: {e}")
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    except LLMAuthenticationError as e:
        logger.warning(f"Failed to create conversation due to LLM auth error: {e}")
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'STATUS$ERROR_LLM_AUTHENTICATION',
            },
            status_code=status.HTTP_401_UNAUTHORIZED, # Use 401 for auth errors
        )
    except Exception as e:
         logger.exception(f"Unexpected error creating conversation: {e}")
         return JSONResponse(
            content={
                'status': 'error',
                'message': 'An unexpected error occurred while creating the conversation.',
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# Add response_model=None here
@app.get('/conversations', response_model=None)
async def search_conversations(
    request: Request,
    page_id: str | None = None,
    limit: int = 20,
) -> ConversationInfoResultSet | JSONResponse: # Keep type hint for clarity
    user_id = get_user_id(request)
    if not user_id:
         return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={"message": "Authentication required"})

    provider_tokens = get_provider_tokens(request)
    github_user_id = _get_github_user_id_from_tokens(provider_tokens)

    try:
        conversation_store = await ConversationStoreImpl.get_instance(
            config, user_id, github_user_id # Pass github_user_id if store uses it
        )
        conversation_metadata_result_set = await conversation_store.search(page_id, limit)

        # Filter out conversations older than max_age if configured
        filtered_results = conversation_metadata_result_set.results
        if config.conversation_max_age_seconds > 0:
            now = datetime.now(timezone.utc)
            max_age = config.conversation_max_age_seconds
            filtered_results = [
                conversation
                for conversation in conversation_metadata_result_set.results
                if hasattr(conversation, 'created_at') and conversation.created_at is not None # Check existence and non-None
                and (now - conversation.created_at.replace(tzinfo=timezone.utc)).total_seconds() <= max_age
            ]

        conversation_ids = {
            conversation.conversation_id for conversation in filtered_results
        }
        # Ensure conversation_ids is not empty before querying running loops
        running_conversations = set()
        if conversation_ids:
            running_conversations = await conversation_manager.get_running_agent_loops(
                user_id, conversation_ids # Pass set explicitly
            )

        # Process results concurrently
        results_info = await wait_all(
             _get_conversation_info(
                 conversation=conversation,
                 is_running=conversation.conversation_id in running_conversations,
             )
             for conversation in filtered_results
        )

        # Filter out None results from _get_conversation_info if errors occurred during processing
        valid_results_info = [info for info in results_info if info is not None]


        result = ConversationInfoResultSet(
            results=valid_results_info,
            next_page_id=conversation_metadata_result_set.next_page_id,
        )
        # Return the Pydantic model directly when successful
        return result

    except Exception as e:
        logger.exception(f"Error searching conversations for user {user_id}: {e}")
        # Return JSONResponse for errors
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'message': 'Failed to retrieve conversations'},
        )


# Add response_model=None here
@app.get('/conversations/{conversation_id}', response_model=None)
async def get_conversation(
    conversation_id: str, request: Request
) -> ConversationInfo | JSONResponse: # Keep type hint for clarity
    user_id = get_user_id(request)
    if not user_id:
         return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={"message": "Authentication required"})

    provider_tokens = get_provider_tokens(request)
    github_user_id = _get_github_user_id_from_tokens(provider_tokens)

    try:
        conversation_store = await ConversationStoreImpl.get_instance(
            config, user_id, github_user_id # Pass github_user_id if store uses it
        )
        metadata = await conversation_store.get_metadata(conversation_id)
        # Note: is_agent_loop_running does not require user_id check as it operates on sid
        is_running = await conversation_manager.is_agent_loop_running(conversation_id)
        conversation_info = await _get_conversation_info(metadata, is_running)
        if conversation_info is None:
             # This case shouldn't normally happen if metadata was found, but handles error in _get_conversation_info
             raise FileNotFoundError("Failed to process conversation metadata.")

        # Return the Pydantic model directly when successful
        return conversation_info
    except FileNotFoundError:
         logger.warning(f"Conversation not found: {conversation_id} for user {user_id}")
         # Return JSONResponse for errors
         return JSONResponse(status_code=status.HTTP_404_NOT_FOUND, content={"message": "Conversation not found"})
    except Exception as e:
        logger.exception(f"Error retrieving conversation {conversation_id} for user {user_id}: {e}")
        # Return JSONResponse for errors
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'message': 'Failed to retrieve conversation'},
        )


def get_default_conversation_title(conversation_id: str) -> str:
    """
    Generate a default title for a conversation based on its ID.

    Args:
        conversation_id: The ID of the conversation

    Returns:
        A default title string
    """
    # Ensure conversation_id is a string before slicing
    return f'Conversation {str(conversation_id)[:5]}'


async def auto_generate_title(conversation_id: str, user_id: str | None) -> str:
    """
    Auto-generate a title for a conversation based on the first user message.

    Args:
        conversation_id: The ID of the conversation
        user_id: The ID of the user

    Returns:
        A generated title string, or empty string if failed.
    """
    logger.info(f'Auto-generating title for conversation {conversation_id}')

    try:
        # Create an event stream for the conversation
        # Ensure file_store is accessible here, might need to be passed or imported from shared
        event_stream = EventStream(conversation_id, file_store, user_id)

        # Find the first user message
        first_user_message = None
        # Use get_events() which should yield events in order
        async for event in event_stream.get_events():
            if (
                event.source == EventSource.USER
                and isinstance(event, MessageAction)
                and event.content # Check if content exists and is not empty
                and event.content.strip()
            ):
                first_user_message = event.content
                break # Stop after finding the first valid user message

        if first_user_message:
            first_user_message = first_user_message.strip()
            max_len = 30 # Slightly longer default title
            title = first_user_message[:max_len]
            if len(first_user_message) > max_len:
                title += '...'
            logger.info(f'Generated title: "{title}" for conversation {conversation_id}')
            return title
        else:
            logger.info(f'No suitable user message found to generate title for {conversation_id}')

    except Exception as e:
        logger.exception(f'Error generating title for conversation {conversation_id}: {e}') # Use exception logger

    # Return default title if auto-generation fails or no message found
    return get_default_conversation_title(conversation_id)


@app.patch('/conversations/{conversation_id}')
async def update_conversation(
    request: Request, conversation_id: str, title: str = Body(embed=True)
) -> JSONResponse: # Return JSONResponse for consistency
    user_id = get_user_id(request)
    if not user_id:
         return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={"message": "Authentication required"})

    provider_tokens = get_provider_tokens(request)
    github_user_id = _get_github_user_id_from_tokens(provider_tokens)

    try:
        conversation_store = await ConversationStoreImpl.get_instance(
            config, user_id, github_user_id # Pass github_user_id if store uses it
        )
        metadata = await conversation_store.get_metadata(conversation_id)

        # If title is empty or unspecified, auto-generate it from the first user message
        effective_title = title
        if not effective_title or effective_title.isspace():
            effective_title = await auto_generate_title(conversation_id, user_id)
            # No need for default here, auto_generate_title returns default on failure

        metadata.title = effective_title
        # Update last_updated_at timestamp
        metadata.last_updated_at = datetime.now(timezone.utc)

        await conversation_store.save_metadata(metadata)
        logger.info(f"Updated title for conversation {conversation_id} to '{effective_title}' for user {user_id}")
        return JSONResponse(status_code=status.HTTP_200_OK, content={"message": "Conversation updated successfully"})

    except FileNotFoundError:
         logger.warning(f"Conversation not found during update: {conversation_id} for user {user_id}")
         return JSONResponse(status_code=status.HTTP_404_NOT_FOUND, content={"message": "Conversation not found"})
    except Exception as e:
        logger.exception(f"Error updating conversation {conversation_id} for user {user_id}: {e}")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'message': 'Failed to update conversation'},
        )


@app.delete('/conversations/{conversation_id}')
async def delete_conversation(
    conversation_id: str,
    request: Request,
) -> JSONResponse: # Return JSONResponse
    user_id = get_user_id(request)
    if not user_id:
         return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={"message": "Authentication required"})

    provider_tokens = get_provider_tokens(request)
    github_user_id = _get_github_user_id_from_tokens(provider_tokens)

    try:
        conversation_store = await ConversationStoreImpl.get_instance(
            config, user_id, github_user_id # Pass github_user_id if store uses it
        )
        # Check existence first
        await conversation_store.get_metadata(conversation_id)

        # Close running session if any
        is_running = await conversation_manager.is_agent_loop_running(conversation_id)
        if is_running:
            logger.info(f"Closing running session before deleting conversation: {conversation_id}")
            await conversation_manager.close_session(conversation_id)

        # Delete runtime resources
        try:
             runtime_cls = get_runtime_cls(config.runtime)
             await runtime_cls.delete(conversation_id)
             logger.info(f"Deleted runtime resources for conversation: {conversation_id}")
        except Exception as runtime_err:
             # Log error but proceed with metadata deletion if possible
             logger.exception(f"Error deleting runtime resources for conversation {conversation_id}: {runtime_err}")


        # Delete metadata
        await conversation_store.delete_metadata(conversation_id)
        logger.info(f"Deleted conversation metadata: {conversation_id} for user {user_id}")

        return JSONResponse(status_code=status.HTTP_200_OK, content={"message": "Conversation deleted successfully"})

    except FileNotFoundError:
        logger.warning(f"Conversation not found during delete attempt: {conversation_id} for user {user_id}")
        return JSONResponse(status_code=status.HTTP_404_NOT_FOUND, content={"message": "Conversation not found"})
    except Exception as e:
        logger.exception(f"Error deleting conversation {conversation_id} for user {user_id}: {e}")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'message': 'Failed to delete conversation'},
        )


async def _get_conversation_info(
    conversation: ConversationMetadata,
    is_running: bool,
) -> ConversationInfo | None:
    """Safely constructs ConversationInfo from metadata."""
    try:
        # Use auto_generate_title if title is missing or empty in metadata
        title = conversation.title
        if not title or title.isspace():
             # Note: Calling async auto_generate_title here might be inefficient if called for many conversations.
             # Consider generating title once when needed (e.g., on update/load) and storing it.
             # For now, we'll use the default as a fallback if auto-gen is too slow here.
             # title = await auto_generate_title(conversation.conversation_id, conversation.user_id)
             title = get_default_conversation_title(conversation.conversation_id)


        return ConversationInfo(
            conversation_id=conversation.conversation_id,
            title=title,
            last_updated_at=conversation.last_updated_at,
            created_at=conversation.created_at,
            selected_repository=conversation.selected_repository,
            selected_branch=conversation.selected_branch, # Added selected_branch
            status=ConversationStatus.RUNNING
            if is_running
            else ConversationStatus.STOPPED,
        )
    except Exception as e:
        # Log error specific to this conversation ID
        logger.exception(
            f'Error processing metadata for conversation {conversation.conversation_id}: {e}',
            extra={'session_id': conversation.conversation_id},
        )
        return None # Return None to indicate failure for this specific item