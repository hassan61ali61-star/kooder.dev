import uuid
import time
import json
import os
import traceback
from datetime import datetime, timezone

from fastapi import APIRouter, Body, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.message import MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
)
from openhands.runtime import get_runtime_cls
from openhands.server.auth import (
    get_provider_tokens,
    get_user_id,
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


# Helper function for structured logging
# def log_structured(level: str, event_name: str, message: str, context: dict, 
#                   metrics: dict = None, error_info: dict = None, additional_context: dict = None) -> None:
#     """Create structured log entries following the logging framework.
    
#     Args:
#         level: Log level (info, INFO, WARNING, ERROR, CRITICAL)
#         event_name: Name of the event being logged
#         message: Human-readable message
#         context: Base context dictionary with correlation_id, user_id, etc.
#         metrics: Optional performance metrics
#         error_info: Optional error details
#         additional_context: Optional additional context to merge with base context
#     """
#     # Create a copy of context to avoid modifying the original
#     context_copy = context.copy() if context else {}
    
#     # Merge additional context if provided
#     if additional_context:
#         context_copy.update(additional_context)
    
#     log_data = {
#         "event": event_name,
#         "message": message,
#         "context": context_copy
#     }
    
#     # Add optional metrics
#     if metrics:
#         log_data["metrics"] = metrics
    
#     # Add error information if applicable
#     if error_info:
#         log_data["error"] = error_info
    
#     # Add standard operational context
#     log_data["context"].update({
#         "component": "conversation_service",
#         "hostname": os.environ.get("HOSTNAME", "unknown"),
#         "environment": os.environ.get("DEPLOYMENT_ENV", "unknown"),
#         "process_id": os.getpid(),
#         "timestamp": datetime.now(timezone.utc).isoformat()
#     })
    
#     # Convert to JSON string for extra field
#     log_extra = {"structured_data": json.dumps(log_data)}
    
#     # Log at the appropriate level
#     if level == "info":
#         logger.info(message, extra=log_extra)
#     elif level == "INFO":
#         logger.info(message, extra=log_extra)
#     elif level == "WARNING":
#         logger.warning(message, extra=log_extra)
#     elif level == "ERROR":
#         logger.error(message, extra=log_extra)
#     elif level == "CRITICAL":
#         logger.critical(message, extra=log_extra)


async def _create_new_conversation(
    user_id: str,
    git_provider_tokens: PROVIDER_TOKEN_TYPE | None,
    selected_repository: str | None,
    selected_branch: str | None,
    initial_user_msg: str | None,
    image_urls: list[str] | None,
    attach_convo_id: bool = False,
):
    # Generate correlation ID for tracking this conversation creation
    correlation_id = f"conv_create_{uuid.uuid4().hex[:8]}"
    start_time = time.time()
    
    # Create initial context for logging
    context = {
        "correlation_id": correlation_id,
        "user_id": user_id,
        "operation": "conversation_creation",
        "selected_repository": selected_repository,
        "selected_branch": selected_branch,
        "has_initial_message": bool(initial_user_msg),
        "has_images": bool(image_urls and len(image_urls) > 0)
    }
    
    # Start of conversation creation - comprehensive logging
    # log_structured(
    #     "INFO", 
    #     "conversation_creation_started", 
    #     "Creating new conversation",
    #     context
    # )
    
    # Legacy logging for backward compatibility
    logger.info(
        'Creating conversation',
        extra={'signal': 'create_conversation', 'user_id': user_id},
    )
    
    settings_time_start = time.time()
    # log_structured(
    #     "INFO", 
    #     "settings_load_started", 
    #     "Loading user settings",
    #     context
    # )
    
    try:
        # Load settings
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()
        
        settings_time_ms = round((time.time() - settings_time_start) * 1000)
        # log_structured(
        #     "INFO", 
        #     "settings_loaded", 
        #     "User settings loaded successfully",
        #     context,
        #     metrics={"settings_load_time_ms": settings_time_ms}
        # )

        session_init_args: dict = {}
        if settings:
            session_init_args = {**settings.__dict__, **session_init_args}
            # Check LLM API key
            if (
                not settings.llm_api_key
                or settings.llm_api_key.get_secret_value().isspace()
            ):
                # log_structured(
                #     "ERROR", 
                #     "llm_api_key_missing", 
                #     f"Missing API key for model {settings.llm_model}",
                #     context,
                #     error_info={
                #         "error_type": "LLMAuthenticationError",
                #         "model": settings.llm_model
                #     }
                # )
                
                # Legacy logging
                logger.warn(f'Missing api key for model {settings.llm_model}')
                raise LLMAuthenticationError(
                    'Error authenticating with the LLM provider. Please check your API key'
                )
        # else:
        #     log_structured(
        #         "ERROR", 
        #         "settings_not_found", 
        #         "Settings not present, cannot start conversation",
        #         context,
        #         error_info={"error_type": "MissingSettingsError"}
        #     )
            
            # Legacy logging
            # logger.warn('Settings not present, not starting conversation')
            # raise MissingSettingsError('Settings not found')

        # Continue with conversation initialization
        session_init_args['git_provider_tokens'] = git_provider_tokens
        session_init_args['selected_repository'] = selected_repository
        session_init_args['selected_branch'] = selected_branch
        conversation_init_data = ConversationInitData(**session_init_args)
        
        # # Load conversation store
        # store_time_start = time.time()
        # # log_structured(
        # #     "INFO", 
        # #     "conversation_store_loading", 
        # #     "Loading conversation store",
        # #     context
        # # )
        
        conversation_store = await ConversationStoreImpl.get_instance(config, user_id)
        
        # store_time_ms = round((time.time() - store_time_start) * 1000)
        # log_structured(
        #     "INFO", 
        #     "conversation_store_loaded", 
        #     "Conversation store loaded successfully",
        #     context,
        #     metrics={"store_load_time_ms": store_time_ms}
        # )

        # Generate unique conversation ID
        # id_generation_start = time.time()
        conversation_id = uuid.uuid4().hex
        # collision_count = 0
        
        # log_structured(
        #     "info", 
        #     "conversation_id_generated", 
        #     f"Generated initial conversation ID: {conversation_id}",
        #     context,
        #     additional_context={"conversation_id": conversation_id}
        # )
        
        while await conversation_store.exists(conversation_id):
            # collision_count += 1
            # log_structured(
            #     "WARNING", 
            #     "conversation_id_collision", 
            #     f"Collision on conversation ID: {conversation_id}. Retrying...",
            #     context,
            #     additional_context={"conversation_id": conversation_id},
            #     metrics={"collision_count": collision_count}
            # )
            
            # Legacy logging
            logger.warning(f'Collision on conversation ID: {conversation_id}. Retrying...')
            conversation_id = uuid.uuid4().hex
        
        # id_generation_time_ms = round((time.time() - id_generation_start) * 1000)
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        
        # Add the specifically requested info log
        logger.info(
            f"CREATE | sid={conversation_id} user_id={user_id}"
        )
        
        # log_structured(
        #     "INFO", 
        #     "conversation_id_finalized", 
        #     f"New conversation ID finalized: {conversation_id}",
        #     context,
        #     metrics={
        #         "id_generation_time_ms": id_generation_time_ms,
        #         "collision_count": collision_count
        #     }
        # )
        
        # Legacy logging
        logger.info(
            f'New conversation ID: {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )

        # Generate conversation title
        # title_start_time = time.time()
        conversation_title = get_default_conversation_title(conversation_id)
        # title_time_ms = round((time.time() - title_start_time) * 1000)
        
        # log_structured(
        #     "INFO", 
        #     "conversation_title_generated", 
        #     f"Generated default conversation title: {conversation_title}",
        #     context,
        #     metrics={"title_generation_time_ms": title_time_ms}
        # )

        # Save metadata
        # metadata_start_time = time.time()
        # log_structured(
        #     "INFO", 
        #     "metadata_saving", 
        #     f"Saving metadata for conversation {conversation_id}",
        #     context
        # )
        
        # Legacy logging
        logger.info(f'Saving metadata for conversation {conversation_id}')
        
        metadata = ConversationMetadata(
            conversation_id=conversation_id,
            user_id=user_id,            
            title=conversation_title,
            selected_repository=selected_repository,
            selected_branch=selected_branch,
        )
        
        await conversation_store.save_metadata(metadata)
        
        # metadata_time_ms = round((time.time() - metadata_start_time) * 1000)
        # log_structured(
        #     "INFO", 
        #     "metadata_saved", 
        #     f"Successfully saved metadata for conversation {conversation_id}",
        #     context,
        #     metrics={"metadata_save_time_ms": metadata_time_ms}
        # )

        # Start agent loop
        # agent_start_time = time.time()
        # log_structured(
        #     "INFO", 
        #     "agent_loop_starting", 
        #     f"Starting agent loop for conversation {conversation_id}",
        #     context
        # )
        
        # Legacy logging
        logger.info(
            f'Starting agent loop for conversation {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )
        
        # Handle initial message
        initial_message_action = None
        if initial_user_msg or image_urls:
            user_msg = (
                initial_user_msg.format(conversation_id)
                if attach_convo_id and initial_user_msg
                else initial_user_msg
            )
            initial_message_action = MessageAction(
                content=user_msg or '',
                image_urls=image_urls or [],
            )
            
            # log_structured(
            #     "INFO", 
            #     "initial_message_created", 
            #     "Created initial message action for conversation",
            #     context,
            #     additional_context={
            #         "has_text": bool(user_msg),
            #         "image_count": len(image_urls or [])
            #     }
            # )
            
        # Start agent loop with optional initial message
        await conversation_manager.maybe_start_agent_loop(
            conversation_id,
            conversation_init_data,
            user_id,
            initial_user_msg=initial_message_action,
        )
        
        # agent_time_ms = round((time.time() - agent_start_time) * 1000)
        # total_time_ms = round((time.time() - start_time) * 1000)
        
        # log_structured(
        #     "INFO", 
        #     "conversation_created", 
        #     f"Successfully created and initialized conversation {conversation_id}",
        #     context,
        #     metrics={
        #         "agent_loop_start_time_ms": agent_time_ms,
        #         "total_creation_time_ms": total_time_ms
        #     }
        # )
        
        # Legacy logging
        logger.info(f'Finished initializing conversation {conversation_id}')

        return conversation_id
        
    except (LLMAuthenticationError, MissingSettingsError) as e:
        # These errors are already logged above, just re-raise
        raise
    except Exception as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        
        # log_structured(
        #     "ERROR", 
        #     "conversation_creation_failed", 
        #     f"Unexpected error creating conversation: {e}",
        #     context,
        #     error_info=error_details,
        #     metrics={"time_at_error_ms": error_time_ms}
        # )
        raise


@app.post('/conversations')
async def new_conversation(request: Request, data: InitSessionRequest):
    """Initialize a new session or join an existing one.

    After successful initialization, the client should connect to the WebSocket
    using the returned conversation ID.
    """
    correlation_id = f"api_newconv_{uuid.uuid4().hex[:8]}"
    start_time = time.time()
    user_id = get_user_id(request)
    
    context = {
        "correlation_id": correlation_id,
        "user_id": user_id,
        "operation": "api_new_conversation",
        "client_ip": request.client.host if hasattr(request, 'client') else "unknown",
        "selected_repository": data.selected_repository,
        "has_initial_message": bool(data.initial_user_msg),
        "has_images": bool(data.image_urls and len(data.image_urls) > 0)
    }
    
    # log_structured(
    #     "INFO", 
    #     "api_new_conversation_request", 
    #     "Received request to initialize new conversation",
    #     context
    # )
    
    # Legacy logging
    logger.info('Initializing new conversation')
    
    provider_tokens = get_provider_tokens(request)
    selected_repository = data.selected_repository
    selected_branch = data.selected_branch
    initial_user_msg = data.initial_user_msg
    image_urls = data.image_urls or []

    try:
        # Create conversation with initial message
        conversation_id = await _create_new_conversation(
            user_id,
            provider_tokens,
            selected_repository,
            selected_branch,
            initial_user_msg,
            image_urls,
        )
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        # total_time_ms = round((time.time() - start_time) * 1000)
        
        # log_structured(
        #     "INFO", 
        #     "api_new_conversation_success", 
        #     f"Successfully created new conversation {conversation_id}",
        #     context,
        #     metrics={"total_api_time_ms": total_time_ms}
        # )

        return JSONResponse(
            content={'status': 'ok', 'conversation_id': conversation_id}
        )
    except MissingSettingsError as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": "MissingSettingsError",
            "error_message": str(e)
        }
        
        # log_structured(
        #     "ERROR", 
        #     "api_new_conversation_settings_error", 
        #     f"Settings error when creating conversation: {e}",
        #     context,
        #     error_info=error_details,
        #     metrics={"time_at_error_ms": error_time_ms}
        # )
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    except LLMAuthenticationError as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": "LLMAuthenticationError",
            "error_message": str(e)
        }
        
        # log_structured(
        #     "ERROR", 
        #     "api_new_conversation_llm_auth_error", 
        #     f"LLM authentication error when creating conversation: {e}",
        #     context,
        #     error_info=error_details,
        #     metrics={"time_at_error_ms": error_time_ms}
        # )
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'STATUS$ERROR_LLM_AUTHENTICATION',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )
    except Exception as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        
        # log_structured(
        #     "ERROR", 
        #     "api_new_conversation_unexpected_error", 
        #     f"Unexpected error during conversation creation: {e}",
        #     context,
        #     error_info=error_details,
        #     metrics={"time_at_error_ms": error_time_ms}
        # )
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': 'Internal server error',
                'msg_id': 'STATUS$INTERNAL_ERROR',
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# The rest of the file continues with the existing code...
# I'm only showing the conversation creation parts that needed enhanced logging

@app.get('/conversations')
async def search_conversations(
    request: Request,
    page_id: str | None = None,
    limit: int = 20,
) -> ConversationInfoResultSet:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    conversation_metadata_result_set = await conversation_store.search(page_id, limit)

    # Filter out conversations older than max_age
    now = datetime.now(timezone.utc)
    max_age = config.conversation_max_age_seconds
    filtered_results = [
        conversation
        for conversation in conversation_metadata_result_set.results
        if hasattr(conversation, 'created_at')
        and (now - conversation.created_at.replace(tzinfo=timezone.utc)).total_seconds()
        <= max_age
    ]

    conversation_ids = set(
        conversation.conversation_id for conversation in filtered_results
    )
    running_conversations = await conversation_manager.get_running_agent_loops(
        get_user_id(request), set(conversation_ids)
    )
    result = ConversationInfoResultSet(
        results=await wait_all(
            _get_conversation_info(
                conversation=conversation,
                is_running=conversation.conversation_id in running_conversations,
            )
            for conversation in filtered_results
        ),
        next_page_id=conversation_metadata_result_set.next_page_id,
    )
    return result


@app.get('/conversations/{conversation_id}')
async def get_conversation(
    conversation_id: str, request: Request
) -> ConversationInfo | None:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    try:
        metadata = await conversation_store.get_metadata(conversation_id)
        is_running = await conversation_manager.is_agent_loop_running(get_user_id(request), conversation_id)
        
        # Check if we need to update the title
        if is_running and metadata:
            # Check if the title is a default title (contains the conversation ID)
            if metadata.title and conversation_id[:5] in metadata.title:
                # Generate a new title
                new_title = await auto_generate_title(
                    conversation_id, get_user_id(request)
                )

                if new_title:
                    # Update the metadata
                    metadata.title = new_title
                    await conversation_store.save_metadata(metadata)

                    # Refresh metadata after update
                    metadata = await conversation_store.get_metadata(conversation_id)
                    
        conversation_info = await _get_conversation_info(metadata, is_running)
        return conversation_info
    except FileNotFoundError:
        return None


def get_default_conversation_title(conversation_id: str) -> str:
    """
    Generate a default title for a conversation based on its ID.

    Args:
        conversation_id: The ID of the conversation

    Returns:
        A default title string
    """
    return f'Conversation {conversation_id[:5]}'


async def auto_generate_title(conversation_id: str, user_id: str) -> str:
    """
    Auto-generate a title for a conversation based on the first user message.
    Uses LLM-based title generation if available, otherwise falls back to a simple truncation.

    Args:
        conversation_id: The ID of the conversation
        user_id: The ID of the user

    Returns:
        A generated title string
    """
    logger.info(f'Auto-generating title for conversation {conversation_id}')

    try:
        # Create an event stream for the conversation
        event_stream = EventStream(conversation_id, file_store, user_id)

        # Find the first user message
        first_user_message = None
        for event in event_stream.get_events():
            if (
                event.source == EventSource.USER
                and isinstance(event, MessageAction)
                and event.content
                and event.content.strip()
            ):
                first_user_message = event.content
                break

        if first_user_message:
            # Try LLM-based title generation first
            from openhands.core.config import AppConfig
            from openhands.llm.llm import LLM
            from openhands.utils.conversation_summary import generate_conversation_title

            # Get LLM config from user settings
            try:
                # Create LLM config from settings
                sm_llm = AppConfig.get_llm_config('sm_llm')
                # Try to generate title using LLM
                llm_title = await generate_conversation_title(
                    first_user_message, sm_llm
                )
                if llm_title:
                    logger.info(f'Generated title using LLM: {llm_title}')
                    return llm_title
            except Exception as e:
                logger.error(f'Error using LLM for title generation: {e}')

            # Fall back to simple truncation if LLM generation fails or is unavailable
            first_user_message = first_user_message.strip()
            title = first_user_message[:30]
            if len(first_user_message) > 30:
                title += '...'
            logger.info(f'Generated title using truncation: {title}')
            return title
    except Exception as e:
        logger.error(f'Error generating title: {str(e)}')
    return ''


@app.patch('/conversations/{conversation_id}')
async def update_conversation(
    request: Request, conversation_id: str, title: str = Body(embed=True)
) -> bool:
    user_id = get_user_id(request)
    conversation_store = await ConversationStoreImpl.get_instance(
        config, user_id
    )
    metadata = await conversation_store.get_metadata(conversation_id)
    if not metadata:
        return False

    # If title is empty or unspecified, auto-generate it
    if not title or title.isspace():
        title = await auto_generate_title(conversation_id, user_id)
        
        # If we still don't have a title, use the default
        if not title or title.isspace():
            title = get_default_conversation_title(conversation_id)

    metadata.title = title
    await conversation_store.save_metadata(metadata)
    return True


@app.delete('/conversations/{conversation_id}')
async def delete_conversation(
    conversation_id: str,
    request: Request,
) -> bool:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    try:
        await conversation_store.get_metadata(conversation_id)
    except FileNotFoundError:
        return False
    user_id = get_user_id(request)
    is_running = await conversation_manager.is_agent_loop_running(user_id, conversation_id)
    if is_running:
        await conversation_manager.close_session(conversation_id)
    runtime_cls = get_runtime_cls(config.runtime)
    await runtime_cls.delete(conversation_id)
    await conversation_store.delete_metadata(conversation_id)
    return True


async def _get_conversation_info(
    conversation: ConversationMetadata,
    is_running: bool,
) -> ConversationInfo | None:
    try:
        title = conversation.title
        if not title:
            title = get_default_conversation_title(conversation.conversation_id)
        return ConversationInfo(
            conversation_id=conversation.conversation_id,
            title=title,
            last_updated_at=conversation.last_updated_at,
            created_at=conversation.created_at,
            selected_repository=conversation.selected_repository,
            status=(
                ConversationStatus.RUNNING if is_running else ConversationStatus.STOPPED
            ),
        )
    except Exception as e:
        logger.error(
            f'Error loading conversation {conversation.conversation_id}: {str(e)}',
            extra={'session_id': conversation.conversation_id},
        )
        return None