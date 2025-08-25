from types import MappingProxyType
import uuid
import time
import json
import os
import traceback
import asyncio
from datetime import datetime, timezone
from openhands.utils.conversation_summary import generate_conversation_title
from fastapi import APIRouter, Body, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.message import MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream
from openhands.events.action.agent import RecallAction
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderToken,
    ProviderType,
)
from openhands.integrations.github.github_service import GithubServiceImpl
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
    get_supabase,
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
    
    # Legacy logging for backward compatibility
    logger.info(
        'Creating conversation',
        extra={'signal': 'create_conversation', 'user_id': user_id},
    )
    
    settings_time_start = time.time()
    
    try:
        # Load settings
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()
        
        settings_time_ms = round((time.time() - settings_time_start) * 1000)

        session_init_args: dict = {}
        if settings:
            session_init_args = {**settings.__dict__, **session_init_args}

        # Handle GitHub App installation token for repository cloning
        if selected_repository and user_id:
            logger.info(f"Getting GitHub App installation token for repository: {selected_repository}")
            
            try:
                # Get the installation ID for this user
                sb = await get_supabase()
                if sb:
                    # Get user's installations from database
                    resp = await sb.table("github_installations").select("installation_id").eq("user_id", user_id).execute()
                    
                    if resp.data and len(resp.data) > 0:
                        # Use the first installation (in production, you might want to match by repo)
                        installation_id = resp.data[0]["installation_id"]
                        logger.info(f"Found installation ID: {installation_id} for user {user_id}")
                        
                        # Create GitHub service to get installation token
                        github_service = GithubServiceImpl(user_id=user_id, token=None)
                        
                        # Get installation token
                        installation_token = await github_service._get_installation_token(installation_id)
                        logger.info(f"Successfully obtained GitHub App installation token for installation {installation_id}")
                        
                        # Create ProviderToken
                        github_token = ProviderToken(
                            token=SecretStr(installation_token),
                            token_type="installation"
                        )
                        
                        # Convert MappingProxyType to mutable dict if needed
                        if git_provider_tokens is None:
                            git_provider_tokens = {}
                        elif hasattr(git_provider_tokens, 'items'):
                            # If it's a MappingProxyType or similar, convert to regular dict
                            git_provider_tokens = dict(git_provider_tokens)
                        
                        # Add the GitHub token
                        git_provider_tokens[ProviderType.GITHUB] = github_token
                        logger.info("GitHub App installation token added to provider tokens")
                        
                        # Convert back to MappingProxyType as required by ConversationInitData
                        git_provider_tokens = MappingProxyType(git_provider_tokens)
                        
                    else:
                        logger.warning(f"No GitHub App installations found for user {user_id}")
                else:
                    logger.error("Supabase client not available")
                    
            except Exception as e:
                logger.error(f"Error getting GitHub App installation token: {e}", exc_info=True)
                # Don't fail the conversation creation, just log the error
                # The repository won't be cloned but the conversation can still proceed

        # Continue with conversation initialization
        session_init_args['git_provider_tokens'] = git_provider_tokens
        session_init_args['selected_repository'] = selected_repository
        session_init_args['selected_branch'] = selected_branch
        conversation_init_data = ConversationInitData(**session_init_args)
        
        conversation_store = await ConversationStoreImpl.get_instance(config, user_id)

        # Generate unique conversation ID
        conversation_id = uuid.uuid4().hex
        
        while await conversation_store.exists(conversation_id):
            # Legacy logging
            logger.warning(f'Collision on conversation ID: {conversation_id}. Retrying...')
            conversation_id = uuid.uuid4().hex
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        
        # Add the specifically requested info log
        logger.info(
            f"CREATE | sid={conversation_id} user_id={user_id}"
        )
        
        # Legacy logging
        logger.info(
            f'New conversation ID: {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )

        # Generate conversation title
        conversation_title = get_default_conversation_title(conversation_id)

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
                        
        # Start agent loop with optional initial message
        await conversation_manager.maybe_start_agent_loop(
            conversation_id,
            conversation_init_data,
            user_id,
            initial_user_msg=initial_message_action,
        )
        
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
        
        raise


@app.post('/conversations')
async def new_conversation(request: Request, data: InitSessionRequest):
    """Initialize a new session or join an existing one.

    After successful initialization, the client should connect to the WebSocket
    using the returned conversation ID.
    """
    correlation_id = f"api_newconv_{uuid.uuid4().hex[:8]}"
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
    
    # Legacy logging
    logger.info(f'Initializing new conversation for user {user_id} with repository: {data.selected_repository}')
    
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

        return JSONResponse(
            content={'status': 'ok', 'conversation_id': conversation_id}
        )
    except MissingSettingsError as e:

        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    except LLMAuthenticationError as e:
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'STATUS$ERROR_LLM_AUTHENTICATION',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )
    except Exception as e:
        logger.error(f"Error creating conversation: {e}", exc_info=True)
        return JSONResponse(
            content={
                'status': 'error',
                'message': 'Internal server error',
                'msg_id': 'STATUS$INTERNAL_ERROR',
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@app.get('/conversations')
async def search_conversations(
    request: Request,
    page_id: str | None = None,
    limit: int = 20,
) -> ConversationInfoResultSet:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    
    # Search with age filtering applied at the store level
    conversation_metadata_result_set = await conversation_store.search(
        page_id=page_id, 
        limit=limit, 
        max_age_seconds=config.conversation_max_age_seconds
    )
    
    # Results are already filtered by age in the store
    filtered_results = conversation_metadata_result_set.results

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
                    
        conversation_info = await _get_conversation_info(metadata, is_running)
        return conversation_info
    except FileNotFoundError:
        return None


def get_default_conversation_title(conversation_id: str) -> str:
    """
    Generate a default title for a conversation.

    Args:
        conversation_id: The ID of the conversation

    Returns:
        A default title string
    """
    return 'Untitled'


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
    # Wait 5 seconds to allow user events to be fully processed and stored
    await asyncio.sleep(5)

    try:
        # Try the KooderAgent stream first (primary agent that receives user messages)
        event_stream = EventStream(conversation_id, file_store, user_id, agent_name="KooderAgent")

        # Find the first user message
        first_user_message = None
        event_count = 0
        user_event_count = 0

        for event in event_stream.get_events():
            event_count += 1

            if event.source == EventSource.USER:
                user_event_count += 1

                if isinstance(event, MessageAction):
                    if event.content and event.content.strip():
                        first_user_message = event.content
                        break

                elif RecallAction and isinstance(event, RecallAction):
                    if hasattr(event.args, 'query') and event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        break

                elif hasattr(event, 'args') and hasattr(event.args, 'query'):
                    if event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        break

                elif hasattr(event, 'content') and event.content:
                    if event.content.strip():
                        first_user_message = event.content
                        break

        if not first_user_message:
            logger.warning(f'No user message found in {event_count} events for conversation {conversation_id}')
            return ''

        # Try LLM-based title generation first
        try:
            sm_llm = config.get_llm_config('conversation_title_llm')
            if sm_llm:
                llm_title = await generate_conversation_title(first_user_message, sm_llm)
                if llm_title:
                    return llm_title
                else:
                    logger.warning('LLM returned empty title')
            else:
                logger.warning('No LLM config available for sm_llm')

        except ImportError as e:
            logger.error(f'Import error during LLM title generation: {e}')
        except Exception as e:
            logger.error(f'Error using LLM for title generation: {e}', exc_info=True)

        # Fall back to simple truncation if LLM generation fails or is unavailable
        first_user_message = first_user_message.strip()
        title = first_user_message[:30]
        if len(first_user_message) > 30:
            title += '...'
        return title

    except FileNotFoundError as e:
        logger.error(f'FileNotFoundError while generating title for {conversation_id}: {e}')
    except Exception as e:
        logger.error(f'Unexpected error generating title for {conversation_id}: {e}', exc_info=True)

    logger.warning(f'Returning empty title for conversation {conversation_id}')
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