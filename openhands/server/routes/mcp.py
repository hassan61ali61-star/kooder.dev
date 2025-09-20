import re
from typing import Annotated
from pydantic import Field
from fastmcp import FastMCP
from fastmcp.server.dependencies import get_http_request
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.integrations.gitlab.gitlab_service import GitLabServiceImpl
from openhands.integrations.vercel.vercel_service import VercelServiceImpl
from openhands.integrations.provider import ProviderToken
from openhands.server.dependencies import get_dependencies
from openhands.integrations.service_types import ProviderType
from openhands.server.shared import ConversationStoreImpl, SettingsStoreImpl, config
from openhands.server.user_auth import get_access_token, get_provider_tokens, get_user_id, get_user_settings_store
from openhands.core.logger import openhands_logger as logger
from openhands.storage.data_models.conversation_metadata import ConversationMetadata

mcp_server = FastMCP('mcp', stateless_http=True, dependencies=get_dependencies())

async def save_pr_metadata(user_id: str, conversation_id: str, tool_result: str) -> None:
    conversation_store = await ConversationStoreImpl.get_instance(config, user_id)
    conversation: ConversationMetadata = await conversation_store.get_metadata(conversation_id)


    pull_pattern = r"pull/(\d+)"
    merge_request_pattern = r"merge_requests/(\d+)"

    # Check if the tool_result contains the PR number
    pr_number = None
    match_pull = re.search(pull_pattern, tool_result)
    match_merge_request = re.search(merge_request_pattern, tool_result)

    if match_pull:
        pr_number = int(match_pull.group(1))
    elif match_merge_request:
        pr_number = int(match_merge_request.group(1))

    
    if pr_number:
        conversation.pr_number.append(pr_number)
    await conversation_store.save_metadata(conversation)

@mcp_server.tool()
async def create_pr(
    repo_name: Annotated[
        str, Field(description='GitHub repository ({{owner}}/{{repo}})')
    ],
    source_branch: Annotated[str, Field(description='Source branch on repo')],
    target_branch: Annotated[str, Field(description='Target branch on repo')],
    title: Annotated[str, Field(description='PR Title')],
    body: Annotated[str | None, Field(description='PR body')]
) -> str:
    """Open a draft PR in GitHub"""

    logger.info('Calling OpenHands MCP create_pr')

    request = get_http_request()
    headers = request.headers
    conversation_id = headers.get('X-OpenHands-Conversation-ID', None)

    provider_tokens = await get_provider_tokens(request)
    access_token = await get_access_token(request)
    user_id = await get_user_id(request)

    github_token = provider_tokens.get(ProviderType.GITHUB, ProviderToken()) if provider_tokens else ProviderToken()

    github_service = GithubServiceImpl(
        user_id=github_token.user_id,
        external_auth_id=user_id,
        external_auth_token=access_token,
        token=github_token.token,
        base_domain=github_token.host
    )

    try:
        response = await github_service.create_pr(
            repo_name=repo_name,
            source_branch=source_branch,
            target_branch=target_branch,
            title=title,
            body=body
        )

        if conversation_id and user_id:
            await save_pr_metadata(user_id, conversation_id, response)

    except Exception as e:
        response = str(e)

    return response



@mcp_server.tool()
async def create_mr(
    id: Annotated[
        int | str, Field(description='GitLab repository (ID or URL-encoded path of the project)')
    ],
    source_branch: Annotated[str, Field(description='Source branch on repo')],
    target_branch: Annotated[str, Field(description='Target branch on repo')],
    title: Annotated[str, Field(description='MR Title')],
    description: Annotated[str | None, Field(description='MR description')]
) -> str:
    """Open a draft MR in GitLab"""
    
    logger.info('Calling OpenHands MCP create_mr')

    request = get_http_request()
    headers = request.headers
    conversation_id = headers.get('X-OpenHands-Conversation-ID', None)

    provider_tokens = await get_provider_tokens(request)
    access_token = await get_access_token(request)
    user_id = await get_user_id(request)

    github_token = provider_tokens.get(ProviderType.GITLAB, ProviderToken()) if provider_tokens else ProviderToken()

    github_service = GitLabServiceImpl(
        user_id=github_token.user_id,
        external_auth_id=user_id,
        external_auth_token=access_token,
        token=github_token.token,
        base_domain=github_token.host
    )

    try:
        response = await github_service.create_mr(
            id=id,
            source_branch=source_branch,
            target_branch=target_branch,
            title=title,
            description=description,
        )

        if conversation_id and user_id:
            await save_pr_metadata(user_id, conversation_id, response)

    except Exception as e:
        response = str(e)

    return response


@mcp_server.tool()
async def deploy_to_vercel(
    repo_name: Annotated[
        str, Field(description='GitHub repository name in format owner/repo (e.g., username/my-app)')
    ],
    project_name: Annotated[str, Field(description='Project name for Vercel (must be unique)')],
    branch: Annotated[
        str | None, Field(description='Branch to deploy (e.g., main, develop, feature/x)')
    ] = None,
    target: Annotated[
        str | None, Field(description='Deployment target: preview (default), production, staging, or custom environment identifier')
    ] = None,
    framework: Annotated[
        str | None, Field(description='Framework type: nextjs, react, vue, svelte, etc. (optional)')
    ] = None,
    env_vars: Annotated[
        dict[str, str] | None, Field(description='Environment variables as key-value pairs (optional)')
    ] = None,
    vercel_token: Annotated[
        str | None, Field(description='Vercel API token (optional - will use user settings if not provided)')
    ] = None
) -> str:
    """Deploy a GitHub repository to Vercel"""

    logger.info('Calling OpenHands MCP deploy_to_vercel')
    
    # Normalize target according to Vercel API:
    # - None or "preview" -> None (Vercel defaults to preview when omitted)
    # - "production" -> "production" 
    # - "staging" or custom -> pass through
    clean_target = (target or "").strip().lower()
    normalized_target = None if clean_target in ("", "preview") else clean_target
    
    # Safe logging - don't expose environment variable values
    env_keys = list(env_vars.keys()) if env_vars else []
    logger.info(f'MCP Parameters - repo: {repo_name}, project: {project_name}, branch: {branch}, target: {target} (normalized: {normalized_target}), env_vars: {len(env_keys)} keys: {env_keys}')

    request = get_http_request()
    headers = request.headers
    conversation_id = headers.get('X-OpenHands-Conversation-ID', None)

    provider_tokens = await get_provider_tokens(request)
    access_token = await get_access_token(request)
    user_id = await get_user_id(request)
    
    logger.info(f"MCP auth debug - user_id: {user_id}, conversation_id: {conversation_id}")
    logger.info(f"MCP headers debug - Available headers: {list(headers.keys())}")
    logger.info(f"MCP auth tokens debug - provider_tokens: {bool(provider_tokens)}, access_token: {bool(access_token)}")
    
    # If no user_id from auth context, try to get it from conversation metadata
    if not user_id and conversation_id:
        logger.info(f"No user_id from auth context, attempting lookup from conversation_id: {conversation_id}")
        try:
            # Create conversation store without user_id to lookup the conversation
            temp_conversation_store = await ConversationStoreImpl.get_instance(config, None)
            conversation_metadata = await temp_conversation_store.get_metadata(conversation_id)
            user_id = conversation_metadata.user_id
            logger.info(f"Successfully retrieved user_id from conversation metadata: {user_id}")
        except Exception as e:
            logger.error(f"Failed to get user_id from conversation metadata: {e}")
            user_id = None
    
    # Note: user_id might be None in MCP context, but we'll try to get settings store anyway
    if not user_id:
        logger.warning("No user_id from direct auth context - will attempt alternative auth methods")

    # Get GitHub token from provider tokens (still used for branch detection)
    github_token = provider_tokens.get(ProviderType.GITHUB, ProviderToken()) if provider_tokens else ProviderToken()

    # Get Vercel token - try user settings first, then fallback to provided token
    vercel_token_value = None
    
    # First try: Use provided token parameter
    if vercel_token:
        logger.info("Using Vercel token provided as parameter")
        vercel_token_value = vercel_token
    
    # Second try: Get from user settings if no token provided
    if not vercel_token_value:
        try:
            # Try to get settings store through user auth system first
            settings_store = await get_user_settings_store(request)
            if not settings_store and user_id:
                # Fallback to manual settings store creation if user_id is available
                settings_store = await SettingsStoreImpl.get_instance(config, user_id)
            
            if settings_store:
                user_settings = await settings_store.load()
                if user_settings and user_settings.deployment_tokens:
                    vercel_secret = user_settings.deployment_tokens.get('vercel')
                    if vercel_secret:
                        vercel_token_value = vercel_secret.get_secret_value()
                        logger.info("Using Vercel token from user settings")
                        
        except Exception as e:
            logger.error(f"Error loading user settings for Vercel token: {str(e)}")
    
    # Final check: If no token found anywhere
    if not vercel_token_value:
        return "❌ **Vercel token required**\n\nTo deploy to Vercel, provide a token either by:\n\n**Option 1: Add to Settings**\n1. Get your Vercel API token from https://vercel.com/account/tokens\n2. Add it to Settings → Deployment tab\n\n**Option 2: Temporary Testing**\n- Use the `vercel_token` parameter in the deployment call\n\n**How to get Vercel API token:**\n- Go to https://vercel.com/account/tokens\n- Click 'Create'\n- Give it a name (e.g., 'OpenHands Integration')\n- Copy the token"
    
    logger.info(f"Final Vercel token status - found token: {bool(vercel_token_value)}")

    vercel_service = VercelServiceImpl(
        user_id=user_id,
        external_auth_id=user_id,
        external_auth_token=access_token,
        token=vercel_token_value
    )

    try:
        response = await vercel_service.deploy_project(
            repo_name=repo_name,
            project_name=project_name,
            branch=branch,
            target=normalized_target,
            framework=framework,
            env_vars=env_vars,
            github_token=github_token.token
        )

        # Save deployment metadata if successful deployment
        if conversation_id and user_id and "Successfully deployed" in response:
            await save_deployment_metadata(user_id, conversation_id, response)

    except Exception as e:
        logger.error(f"Vercel deployment error: {str(e)}")
        response = f"❌ Deployment failed: {str(e)}"

    return response


async def save_deployment_metadata(user_id: str, conversation_id: str, tool_result: str) -> None:
    """Save deployment information to conversation metadata"""
    try:
        conversation_store = await ConversationStoreImpl.get_instance(config, user_id)
        conversation: ConversationMetadata = await conversation_store.get_metadata(conversation_id)
        
        # Extract deployment URL from tool result if available
        if "Deployment URL" in tool_result:
            # Add deployment info to conversation metadata
            # This could be extended to store deployment URLs, IDs, etc.
            logger.info(f"Deployment completed for conversation {conversation_id}")
            
        await conversation_store.save_metadata(conversation)
    except Exception as e:
        logger.error(f"Failed to save deployment metadata: {str(e)}")
