Now I let AI could agent to create a vercell intergartion to my system and it did this and it was working  when I added the user_id hardcocded not dynamic for every users now I don't know what this agent did correct and what not and i want you to help me fix the error that you will see in the logs and to review the fils to see if it added anything wrong for vercell to fix it because I'm working in production using this system and don't overengineer the solution be simple as you can to make the correct work and fix the problem.

Instructions:-

You must to tell me if you need any files from my system.

you must use ultrathink to help you.

I got these logs:-

'''

02:08:18 - openhands:INFO: utils.py:154 - MCP response: meta=None content=[TextContent(type='text', text="❌ Authentication Required\n\nCannot deploy without user authentication. Please ensure you're logged in and the conversation is properly initialized.", annotations=None, meta=None)] structuredContent=None isError=False

02:08:18 - openhands:INFO: mcp.py:164 - Calling OpenHands MCP deploy_to_vercel

02:08:18 - openhands:INFO: mcp.py:175 - MCP Parameters - repo: Ahmed91235/kooder.dev, project: kooder-dev-app, branch: None, target: None (normalized: None), env_vars: 3 keys: ['SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY']

'''

and these are the mcp call:-

'''

{

  "repo_name": "Ahmed91235/e-commerce",

  "project_name": "ecommerce-app-deploy",

  "env_vars": {

    "SUPABASE_SERVICE_ROLE_KEY": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5cnpsaXhyeHhiYmdxZWdwcHljIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NjQ5Mzg1MSwiZXhwIjoyMDcyMDY5ODUxfQ.rkghq0wyPNnv41feLrEtCny_Mxa38aGjYG9xEcQPcbA",

    "NEXT_PUBLIC_SUPABASE_URL": "https://hyrzlixrxxbbgqegppyc.supabase.co",

    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5cnpsaXhyeHhiYmdxZWdwcHljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0OTM4NTEsImV4cCI6MjA3MjA2OTg1MX0.ZswiU-LSLCCZ8FhYDmfONrdCpn18tIStYljZ5GFedQk"

  },

  "framework": "nextjs"

}

Output:

{"meta": null, "content": [{"type": "text", "text": "\u274c Authentication Required\n\nCannot deploy without user authentication. Please ensure you're logged in and the conversation is properly initialized.", "annotations": null, "meta": null}], "structuredContent": null, "isError": false}

'''


# Files:-
## openhands\integrations\vercel\vercel_service.py:-
'''
import httpx
from typing import Dict, Any, Optional
from openhands.core.logger import openhands_logger as logger


class VercelServiceImpl:
    """Simple Vercel deployment service implementation"""
    
    def __init__(
        self, 
        user_id: str,
        external_auth_id: str,
        external_auth_token: str,
        token: str | None = None,
        base_domain: str = "api.vercel.com",
        team_id: str | None = None
    ):
        self.user_id = user_id
        self.external_auth_id = external_auth_id
        self.external_auth_token = external_auth_token
        self.token = token  # Use the provided token (from user settings)
        self.base_url = f"https://{base_domain}"
        self.team_id = team_id
    async def deploy_project(
        self,
        repo_name: str,
        project_name: str,
        branch: str | None = None,
        target: str | None = None,  # None=preview | "production" | "staging" | custom environment
        framework: str | None = None,
        env_vars: dict[str, str] | None = None,
        github_token: str | None = None
    ) -> str:
        """Deploy a GitHub repository to Vercel using current API endpoints"""
        
        try:
            # Setup request parameters
            base = self.base_url
            headers = {
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json"
            }
            params = {}
            if self.team_id:
                params["teamId"] = self.team_id  # team scope when needed
            
            async with httpx.AsyncClient() as client:
                
                # Step 1: Create/ensure project using v11/projects endpoint 
                logger.info(f"Creating/ensuring Vercel project: {project_name}")
                
                project_payload = {
                    "name": project_name,
                    "gitRepository": {
                        "type": "github", 
                        "repo": repo_name
                    }
                }
                if framework:
                    project_payload["framework"] = framework
                
                project_response = await client.post(
                    f"{base}/v11/projects",
                    json=project_payload,
                    headers=headers,
                    params=params,
                    timeout=60.0
                )
                
                # Store project info for later use
                project_data = None
                if project_response.status_code == 409:
                    logger.info(f"Project '{project_name}' already exists")
                    # Try to get existing project info
                    get_project_response = await client.get(
                        f"{base}/v9/projects/{project_name}",
                        headers=headers,
                        params=params,
                        timeout=30.0
                    )
                    if get_project_response.status_code == 200:
                        project_data = get_project_response.json()
                        logger.info(f"Retrieved existing project data")
                elif project_response.status_code not in [200, 201]:
                    try:
                        project_response.raise_for_status()
                    except httpx.HTTPStatusError as e:
                        error_detail = e.response.text
                        logger.error(f"Project creation failed: {error_detail}")
                        return f"❌ Failed to create project: {error_detail}"
                else:
                    # Project created successfully
                    project_data = project_response.json()
                    logger.info(f"Project created successfully")
                
                # Step 2: Set environment variables if provided using v10/projects/{idOrName}/env
                if env_vars:
                    env_keys = list(env_vars.keys())
                    logger.info(f"Setting {len(env_keys)} environment variables for project: {project_name} (keys: {env_keys})")
                    
                    env_payload = [
                        {
                            "key": key,
                            "value": value, 
                            "target": ["production", "preview", "development"],
                            "type": "encrypted"
                        }
                        for key, value in env_vars.items()
                    ]
                    
                    env_params = params.copy()
                    env_params["upsert"] = "true"
                    
                    env_response = await client.post(
                        f"{base}/v10/projects/{project_name}/env",
                        json=env_payload,
                        headers=headers,
                        params=env_params,
                        timeout=60.0
                    )
                    
                    if env_response.status_code not in [200, 201]:
                        try:
                            env_response.raise_for_status()
                        except httpx.HTTPStatusError as e:
                            logger.warning(f"Environment variables failed: {e.response.text}")
                            # Continue with deployment even if env vars fail
                
                # Step 3: Handle branch selection properly  
                # Priority: user-specified branch > project production branch > GitHub default > "main"
                effective_branch = None
                
                if branch and branch.strip():
                    # User specified a branch - this always wins
                    effective_branch = branch.strip()
                    logger.info(f"Using user-specified branch: {effective_branch}")
                else:
                    # No user branch specified, use fallback hierarchy
                    logger.info("No branch specified by user, using fallback logic")
                    
                    # Try project's production branch first
                    if project_data and "link" in project_data:
                        link = project_data["link"]
                        if "productionBranch" in link:
                            effective_branch = link["productionBranch"]
                            logger.info(f"Using project's production branch: {effective_branch}")
                    
                    # If still no branch and we have GitHub token, auto-detect
                    if not effective_branch and github_token:
                        logger.info(f"Auto-detecting default branch for {repo_name}")
                        
                        github_headers = {
                            "Authorization": f"Bearer {github_token}",
                            "Accept": "application/vnd.github.v3+json"
                        }
                        
                        owner, repo = repo_name.split('/')
                        repo_response = await client.get(
                            f"https://api.github.com/repos/{owner}/{repo}",
                            headers=github_headers,
                            timeout=30.0
                        )
                        
                        if repo_response.status_code == 200:
                            repo_data = repo_response.json()
                            effective_branch = repo_data.get("default_branch", "main")
                            logger.info(f"Detected default branch from GitHub: {effective_branch}")
                        else:
                            logger.warning(f"Could not detect default branch, using 'main' as fallback")
                            effective_branch = "main"
                    
                    # Final fallback
                    if not effective_branch:
                        effective_branch = "main"
                        logger.info(f"Using final fallback branch: {effective_branch}")
                
                logger.info(f"Final effective branch for deployment: {effective_branch}")
                
                # Step 4: Create deployment using v13/deployments endpoint
                logger.info(f"Creating deployment for branch: {effective_branch}, target: {target}")
                
                # Generate deployment name using timestamp
                import time
                deployment_name = f"{project_name}-{int(time.time())}"
                
                deploy_payload = {
                    "name": deployment_name,  # Required field
                    "project": project_name
                }
                
                # Only set target if it's not None (for preview, we omit the field entirely)
                if target is not None:
                    deploy_payload["target"] = target
                
                # Add framework if specified
                if framework:
                    deploy_payload["projectSettings"] = {"framework": framework}
                
                # For project-based deployments, we can specify the Git reference directly
                # Use effective_branch (either user-provided or detected branch)
                # TODO: Add optional branch existence validation here in future
                if effective_branch:
                    logger.info(f"Adding gitSource for branch: {effective_branch}")
                    git_source = {"type": "github", "ref": effective_branch}
                    
                    # Try to get repoId from project data if available
                    if project_data and "link" in project_data:
                        link = project_data["link"]
                        if "repoId" in link:
                            git_source["repoId"] = link["repoId"]
                            logger.info(f"Using repoId: {link['repoId']}")
                    
                    deploy_payload["gitSource"] = git_source
                
                deploy_response = await client.post(
                    f"{base}/v13/deployments",
                    json=deploy_payload, 
                    headers=headers,
                    params=params,
                    timeout=60.0
                )
                
                # Be tolerant of success status codes
                if deploy_response.status_code in (200, 201):
                    data = deploy_response.json()
                    url = data.get("url", "")
                    dep_id = data.get("id", "")
                    
                    logger.info(f"Deployment created successfully: {dep_id}")
                    logger.info(f"Deployed branch: {effective_branch}, target: {target}")
                    
                    return f"✅ Deployed https://{url} (id: {dep_id})\n\n🚀 **Project**: {project_name}\n🌿 **Branch**: {effective_branch}\n🎯 **Target**: {target}"
                else:
                    try:
                        deploy_response.raise_for_status()
                    except httpx.HTTPStatusError as e:
                        error_detail = e.response.text
                        logger.error(f"Deployment failed: {error_detail}")
                        return f"❌ Deployment failed: {error_detail}"
                    
        except httpx.TimeoutException:
            logger.error("Vercel deployment timed out")
            return "❌ Deployment timed out. Please try again."
            
        except Exception as e:
            logger.error(f"Vercel deployment error: {str(e)}")
            return f"❌ Deployment error: {str(e)}"
'''
## openhands\server\routes\mcp.py:-
'''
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

'''
## openhands\server\auth.py:-
'''
# FILE STATUS: PARTIAL
# Path: openhands/server/auth.py
# Action: UPDATE
# Changes: [Focus get_github_token on reading header]

from fastapi import Request, HTTPException, status, Header
from pydantic import SecretStr
from typing import Optional
from types import MappingProxyType

from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderType, ProviderToken
from openhands.core.logger import openhands_logger as logger

def get_provider_tokens(request: Request) -> PROVIDER_TOKEN_TYPE:
    """Get provider tokens populated by middleware (from headers)."""
    # Middleware now populates this from X-Provider-Token headers
    tokens = getattr(request.state, 'provider_tokens', None)
    if tokens and not isinstance(tokens, MappingProxyType):
         logger.error(f"provider_tokens invalid type: {type(tokens)}")
         return MappingProxyType({})
    return tokens if tokens else MappingProxyType({})

def get_user_id(request: Request) -> str | None:
    """Get user ID from verified Supabase JWT."""
    user_id = getattr(request.state, 'user_id', None)
    return user_id

def get_token_for_provider(request: Request, provider: ProviderType) -> ProviderToken | None:
     """Gets a specific ProviderToken object populated by middleware."""
     provider_tokens = get_provider_tokens(request)
     return provider_tokens.get(provider)

def get_github_token(request: Request, x_github_token: Optional[str] = Header(None)) -> SecretStr | None:
    """Get GitHub token primarily from X-GitHub-Token header."""
    # 1. Check header provided by frontend interceptor
    if x_github_token and x_github_token.strip():
        logger.debug("GitHub token found in X-GitHub-Token header.")
        return SecretStr(x_github_token)

    # 2. Fallback check in request state (if middleware somehow still put it there)
    # This is less likely with the current middleware logic but safe to keep.
    github_provider_token = get_token_for_provider(request, ProviderType.GITHUB)
    if github_provider_token and github_provider_token.token and github_provider_token.token.get_secret_value():
        logger.debug("GitHub token found in request.state.provider_tokens (fallback).")
        return github_provider_token.token

    logger.debug("GitHub token not found in X-GitHub-Token header or state.")
    return None

async def require_user(request: Request) -> str: # ... keep implementation ...
    user_id = get_user_id(request); # ...
    if not user_id: raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return user_id
async def require_provider_tokens(request: Request) -> PROVIDER_TOKEN_TYPE: # ... keep implementation ...
    tokens = get_provider_tokens(request); # ...
    if not tokens: raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Provider token not available or account not linked.")
    return tokens
async def require_github_token(request: Request, x_github_token: Optional[str] = Header(None)) -> SecretStr: # ... keep implementation ...
    token = get_github_token(request, x_github_token); # ...
    if not token or not token.get_secret_value(): raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="GitHub token not available or invalid.")
    return token
# async def require_gitlab_token(request: Request) -> SecretStr: # ... keep implementation ...
#     token = get_gitlab_token(request); # ...
#     if not token or not token.get_secret_value(): raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="GitLab token not available or invalid.")
#     return token
'''
## openhands/server/app.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/app.py
#  * Action: REPLACE
#  * Changes: [Added billing router import and include, Added prompt enhancement router]
#  */
import contextlib
import warnings
from contextlib import asynccontextmanager

from openhands.server import shared

with warnings.catch_warnings():
    warnings.simplefilter('ignore')

from fastapi.routing import Mount

from fastapi import FastAPI

import openhands.agenthub  # noqa F401 (registers agents)
from openhands import __version__

# Import individual routers
from openhands.server.routes.conversation import app as conversation_api_router
from openhands.server.routes.feedback import app as feedback_api_router
from openhands.server.routes.files import app as files_api_router
from openhands.server.routes.github import app as github_api_router
from openhands.server.routes.manage_conversations import app as manage_conversation_api_router
from openhands.server.routes.mcp import mcp_server
from openhands.server.routes.public import app as public_api_router
from openhands.server.routes.security import app as security_api_router
from openhands.server.routes.settings import app as settings_router
from openhands.server.routes.trajectory import app as trajectory_router
from openhands.server.routes.billing import app as billing_api_router
from openhands.server.routes.enhance_prompt import app as enhance_prompt_api_router
from openhands.server.routes.waitlist import app as waitlist_api_router
from openhands.server.routes import agent_config as agent_config_routes


from openhands.server.shared import conversation_manager # Assuming conversation_manager needs lifespan


mcp_app = mcp_server.http_app(path='/mcp')


def combine_lifespans(*lifespans):
    # Create a combined lifespan to manage multiple session managers
    @contextlib.asynccontextmanager
    async def combined_lifespan(app):
        async with contextlib.AsyncExitStack() as stack:
            for lifespan in lifespans:
                await stack.enter_async_context(lifespan(app))
            yield

    return combined_lifespan

@asynccontextmanager
async def _lifespan(app: FastAPI):
    # Use getattr to safely access __aenter__ if conversation_manager exists
    cm = getattr(shared, 'conversation_manager', None)
    if cm and hasattr(cm, '__aenter__'):
         async with cm: # Use async with if available
             yield
    else:
        yield # Proceed without manager context if not applicable

# Create FastAPI app instance
app = FastAPI(
    title='OpenHands',
    description='OpenHands: Code Less, Make More',
    version=__version__,
    lifespan=combine_lifespans(_lifespan, mcp_app.lifespan),
    routes=[Mount(path='/mcp', app=mcp_app)],   
)

# Health check endpoint
@app.get('/health')
async def health():
    return {'status': 'OK'} # Return JSON for health checks usually

# Include all the necessary routers
app.include_router(public_api_router)
app.include_router(files_api_router)
app.include_router(security_api_router)
app.include_router(feedback_api_router)
app.include_router(conversation_api_router)
app.include_router(manage_conversation_api_router)
app.include_router(settings_router)
app.include_router(github_api_router)
app.include_router(trajectory_router)
app.include_router(billing_api_router)
app.include_router(enhance_prompt_api_router)
app.include_router(waitlist_api_router)
app.include_router(agent_config_routes.app)

'''
## openhands/server/middleware.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/middleware.py
# Action: UPDATE
# Changes:
#   1) In AttachConversationMiddleware.dispatch, call call_next(request) first (provided _should_attach is true),
#      then attempt _attach_conversation afterward, skipping the previous early‑return on 404.
#   2) In _attach_conversation, remove returning a JSONResponse(404); simply log the failure and return None,
#      letting the endpoint or logs handle it gracefully.
#   3) In _should_attach, add logging to read and report request.state.user_id before setting attach_user_id.
#   4) In _attach_conversation, read 'user_id' directly from request.state.user_id instead of attach_user_id
#   5) Added comprehensive structured logging across all middleware to match the Strategic Logging Framework.

import asyncio
import traceback
import json  # For logging JWT payload
from collections import defaultdict
from datetime import datetime, timedelta
from types import MappingProxyType
from typing import Callable, Mapping, Any
from urllib.parse import urlparse

from fastapi import Request, status, HTTPException  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import JSONResponse  # type: ignore
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint  # type: ignore
from starlette.requests import Request as StarletteRequest  # type: ignore
from starlette.responses import Response  # type: ignore
from starlette.types import ASGIApp, Receive, Scope, Send  # type: ignore
from pydantic import SecretStr, BaseModel  # type: ignore

from supabase import AsyncClient  # type: ignore
from gotrue.errors import AuthApiError  # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.server import shared
from openhands.server.types import SessionMiddlewareInterface
from openhands.integrations.provider import ProviderToken, ProviderType, PROVIDER_TOKEN_TYPE
from openhands.storage.waitlist_store import get_waitlist_store  # WAITLIST ENABLED


# ---------------------------------------------------------------------------
#  Supabase client helper
# ---------------------------------------------------------------------------
async def _get_supabase() -> AsyncClient:
    """Gets the globally initialized Supabase client."""
    # logger.debug("_get_supabase (middleware): Attempting to retrieve global Supabase client.")
    from openhands.server.shared import get_supabase as get_global_supabase

    client = await get_global_supabase()
    if client is None:
        logger.error("_get_supabase (middleware): Global Supabase client is None.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable.",
        )
    if not isinstance(client, AsyncClient):
        logger.error(
            f"_get_supabase (middleware): Incorrect global client type: {type(client)}. Expected AsyncClient."
        )
        raise HTTPException(status_code=500, detail="Internal auth config error.")
    # logger.debug("_get_supabase (middleware): Retrieved valid global Supabase client.")
    return client



# ---------------------------------------------------------------------------
#  Cache‑control middleware
# ---------------------------------------------------------------------------
class CacheControlMiddleware(BaseHTTPMiddleware):
    """Sets Cache‑Control headers."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        path = request.url.path

        if path.startswith("/assets"):
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            # logger.debug(f"CacheControlMiddleware: Applied immutable cache policy for asset path: {path}")
        else:
            response.headers.setdefault("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
            response.headers.setdefault("Pragma", "no-cache")
            response.headers.setdefault("Expires", "0")
            # logger.debug(f"CacheControlMiddleware: Applied no-cache policy for path: {path}")
        return response


# ---------------------------------------------------------------------------
#  Simple in‑memory rate‑limiter
# ---------------------------------------------------------------------------
class InMemoryRateLimiter:
    """Basic in‑memory rate limiter."""

    def __init__(self, requests: int = 50, seconds: int = 5, sleep_seconds: int = 0):
        self.requests = requests
        self.seconds = seconds
        self.sleep_seconds = sleep_seconds
        self.history = defaultdict(list)

    def _clean_old_requests(self, key: str) -> None:
        now = datetime.now()
        cutoff = now - timedelta(seconds=self.seconds)
        initial_count = len(self.history[key])
        self.history[key] = [ts for ts in self.history[key] if ts > cutoff]
        cleaned_count = len(self.history[key])
        if initial_count != cleaned_count:
            logger.debug(
                f"InMemoryRateLimiter: Cleaned {initial_count-cleaned_count} old requests for key: {key}"
            )

    async def __call__(self, request: Request) -> bool:
        key = request.client.host if request.client else "unknown_client"
        now = datetime.now()
        self._clean_old_requests(key)
        self.history[key].append(now)

        request_count = len(self.history[key])
        # logger.debug(
        #     f"InMemoryRateLimiter: Request count for key {key}: {request_count}/{self.requests} (window: {self.seconds}s)"
        # )
        if request_count > self.requests * 2:
            logger.warning(f"Rate limit exceeded (block): {key}, count: {request_count}/{self.requests*2}")
            return False
        elif request_count > self.requests:
            if self.sleep_seconds > 0:
                logger.warning(
                    f"Rate limit exceeded (sleep): {key}, count: {request_count}/{self.requests}. "
                    f"Sleeping for {self.sleep_seconds}s."
                )
                await asyncio.sleep(self.sleep_seconds)
                return True
            else:
                logger.warning(f"Rate limit exceeded (block - no sleep): {key}, count: {request_count}")
                return False
        return True


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Applies rate limiting."""

    def __init__(self, app: ASGIApp, rate_limiter: InMemoryRateLimiter):
        super().__init__(app)
        self.rate_limiter = rate_limiter

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        if not self.is_rate_limited_request(request):
            # logger.debug(f"RateLimitMiddleware: Skipping rate limit check for path: {request.url.path}")
            return await call_next(request)

        # logger.debug(f"RateLimitMiddleware: Applying rate limit check for path: {request.url.path}")
        ok = await self.rate_limiter(request)
        if not ok:
            retry_after = (
                str(max(1, self.rate_limiter.sleep_seconds)) if self.rate_limiter.sleep_seconds > 0 else "1"
            )
            # logger.debug(
            #     f"RateLimitMiddleware: Blocking request due to rate limit exceeded for client: "
            #     f"{request.client.host if request.client else 'unknown'}"
            # )
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"message": "Too many requests"},
                headers={"Retry-After": retry_after},
            )
        # logger.debug(
        #     f"RateLimitMiddleware: Request passed rate limit check for client: "
        #     f"{request.client.host if request.client else 'unknown'}"
        # )
        return await call_next(request)

    def is_rate_limited_request(self, request: Request) -> bool:
        path = request.url.path
        return not (
            path.startswith(("/assets", "/favicon.ico")) or request.method == "OPTIONS"
        )


# ---------------------------------------------------------------------------
#  Supabase authentication middleware (extended logging)
# ---------------------------------------------------------------------------
class SupabaseAuthMiddleware(BaseHTTPMiddleware):
    """Verifies Supabase JWT and logs info. Relies on frontend sending provider tokens."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        method = request.method
        client_host = request.client.host if request.client else "unknown"
        log_prefix = f"[{method} {path}] [Client: {client_host}]"

        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware dispatch ENTRY")

        received_headers = dict(request.headers)
        # logger.debug(f"{log_prefix} Received Headers: {received_headers}")  # CORE LOG 1
        auth_header_present = "authorization" in received_headers
        # logger.debug(f"{log_prefix} 'authorization' header present: {auth_header_present}")  # CORE LOG 2
        if auth_header_present:
            logger.debug(
                f"{log_prefix} Authorization Header Value: {received_headers.get('authorization')}"
            )  # CORE LOG 3
        else:
            logger.warning(f"{log_prefix} Authorization header IS MISSING!")  # CORE LOG 4

        public_paths = ["/api/options/config"]

        # Allow public paths and OPTIONS
        if request.method == "OPTIONS" or path in public_paths or path.startswith(("/assets", "/favicon.ico")):
            if request.method == "OPTIONS":
                logger.debug(f"{log_prefix} Allowing OPTIONS request, Origin: {request.headers.get('origin')}")
            else:
                logger.debug(f"{log_prefix} Allowing public path/asset request")
            return await call_next(request)

        # -------------------------------------------------------------------
        #  Extract token
        # -------------------------------------------------------------------
        token = None
        auth_header = received_headers.get("authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            # logger.debug(f"{log_prefix} Token found in Authorization header.")
        elif path.startswith("/api/conversations/") and request.method == "GET":
            token_from_query = request.query_params.get("token")
            if token_from_query:
                token = token_from_query
                logger.warning(f"{log_prefix} Token NOT found in header, using fallback from query parameter!")
            else:
                logger.warning(f"{log_prefix} Token NOT found in header OR query parameter fallback.")
        else:
            logger.warning(f"{log_prefix} No valid Authorization header found.")

        requires_auth = self._requires_auth(request)
        if token is None:
            if requires_auth:
                logger.warning(f"{log_prefix} Auth required, but no token found. Returning 401.")
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": "Authentication required"}
                )
            request.state.user_id = None
            request.state.provider_tokens = MappingProxyType({})
            return await call_next(request)

        # logger.debug(f"{log_prefix} Token obtained. Proceeding to verification.")
        try:
            # ----------------------------------------------------------------
            #  Verify token via Supabase
            # ----------------------------------------------------------------
            # logger.debug(f"{log_prefix} Attempting to get Supabase client for verification.")
            supabase_client = await _get_supabase()
            # logger.debug(f"{log_prefix} Verifying Supabase token...")
            response = await supabase_client.auth.get_user(token)
            user = response.user
            # logger.debug(f"{log_prefix} Supabase get_user response: {'User found' if user else 'User not found'}")

            if not user:
                logger.warning(f"{log_prefix} Supabase token verification failed for token: {token[:10]}...")
                if requires_auth:
                    return JSONResponse(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        content={"error": "Invalid or expired token"},
                    )
                request.state.user_id = None
                request.state.provider_tokens = MappingProxyType({})
                return await call_next(request)

            user_id = str(user.id)
            user_email = user.email
            # logger.debug(f"{log_prefix} Authenticated user_id: {user_id}. Attaching to request.state.")
            request.state.user_id = user_id

            # --------------------------------------------------------------
            # Waitlist approval check - ENABLED
            # --------------------------------------------------------------
            if user_email and requires_auth:
                # Skip heavy endpoints that don't need approval check
                if path.startswith("/api/conversations/") and request.method == "GET":
                    # Conversation endpoints have their own access control
                    pass
                elif path.startswith("/api/github/installation"):
                    # GitHub installation binding doesn't need approval check
                    pass
                else:
                    try:
                        waitlist_store = get_waitlist_store()
                        is_approved = await waitlist_store.is_email_approved(user_email)

                        if not is_approved:
                            # This should rarely happen if login page is working correctly
                            # It's a safety net for direct API access attempts
                            logger.warning(f"{log_prefix} User {user_email} authenticated but not approved in waitlist (shouldn't happen with proper login flow)")
                            return JSONResponse(
                                status_code=status.HTTP_403_FORBIDDEN,
                                content={
                                    "error": "Account pending approval",
                                    "message": "Your account needs approval. This shouldn't happen - please contact support.",
                                    "user_email": user_email,
                                    "approval_status": "pending"
                                }
                            )

                        # User is approved, continue normally
                        logger.debug(f"{log_prefix} User {user_email} is approved for access")

                    except Exception as e:
                        logger.error(f"{log_prefix} Error checking waitlist approval for {user_email}: {e}")
                        # If there's an error checking approval, allow access (fail open)
                        # This prevents breaking the system if DB is down
                        pass

            # --------------------------------------------------------------
            #  Provider tokens passed via custom headers
            # --------------------------------------------------------------
            provider_tokens_map: dict[ProviderType, ProviderToken] = {}
            for header_name, ptype in [
                ("x-github-token", ProviderType.GITHUB),
                ("x-gitlab-token", ProviderType.GITLAB),
            ]:
                token_val = received_headers.get(header_name)
                if token_val:
                    if token_val.strip():
                        provider_tokens_map[ptype] = ProviderToken(token=SecretStr(token_val), user_id=user_id)
                        # logger.debug(f"{log_prefix} Added {ptype.value} token to request state for user {user_id}.")
                    else:
                        logger.warning(
                            f"{log_prefix} {header_name} header was present but empty for user {user_id}."
                        )

            request.state.provider_tokens = MappingProxyType(provider_tokens_map)
            log_token_presence = {p.value: (pt.token is not None) for p, pt in provider_tokens_map.items()}
            # logger.debug(f"{log_prefix} provider_tokens: {log_token_presence}")

        except AuthApiError as e:
            logger.warning(f"{log_prefix} Supabase Auth API error: {e.message}")
            if requires_auth:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": f"Auth error: {e.message}"}
                )
        except HTTPException as e:
            logger.error(f"{log_prefix} HTTPException during auth: {e.status_code} - {e.detail}")
            return JSONResponse(status_code=e.status_code, content={"error": e.detail})
        except Exception as e:
            logger.error(
                f"{log_prefix} Unexpected error during Supabase auth middleware: {e}", exc_info=True
            )
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"error": "Internal server error during authentication"},
            )

        # logger.debug(f"{log_prefix} Authentication successful, proceeding to next handler.")
        return await call_next(request)

    # --------------------------- helpers --------------------------- #
    def _requires_auth(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"

        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware._requires_auth: Checking auth requirement.")
        protected_paths = {
            "/api/settings": ["GET", "POST"],
            "/api/github": ["GET", "POST"],
            "/api/gitlab": ["GET", "POST"],
            "/api/billing": ["GET", "POST"],
            "/api/conversations": ["GET", "POST"],
            "/api/agent-config": ["GET", "POST"],
        }
        protected_prefixes = ["/api/conversations/"]

        if any(path.startswith(p) for p in protected_prefixes):
            return True
        return path in protected_paths and method in protected_paths[path]

# ---------------------------------------------------------------------------
#  Conversation‑attachment middleware
# ---------------------------------------------------------------------------
import uuid

class AttachConversationMiddleware(SessionMiddlewareInterface, BaseHTTPMiddleware):
    """Attaches the conversation object to the request state if applicable."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        request_id = str(uuid.uuid4())[:8]
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"
        
        logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} started")
        
        # Add verification log
        logger.debug(f"🐬verify_fixes: AttachConversationMiddleware processing {method} {path}")

        # Skip if we shouldn't attach
        if not self._should_attach(request):
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")
            return response

        sid = getattr(request.state, "sid", "N/A")
        
        # CRITICAL FIX: NO DETACHING FOR HTTP REQUESTS
        # Only WebSocket disconnect should detach conversations
        response: Response | None = None
        try:
            # Try to attach the conversation
            attachment_success = await self._attach_conversation(request)
            
            if attachment_success:
                logger.debug(f"🐬verify_fixes: Successfully attached conversation {sid} for {method} request")
            else:
                logger.warning(f"🐬verify_fixes: Failed to attach conversation {sid} for {method} request")
                # Allow downstream handlers to run (for container creation)
            
            # Call next handler
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")
            
            # CRITICAL VERIFICATION LOG
            logger.debug(f"🐬verify_fixes: {method} request completed for {sid} - NOT DETACHING (fix applied)")

        except Exception as e:
            logger.error(f"{log_prefix} AttachConversationMiddleware: Downstream exception: {e}", exc_info=True)
            raise
        finally:
            # Verification that we're NOT detaching
            if hasattr(request.state, "conversation"):
                logger.debug(f"🐬verify_fixes: Conversation {sid} remains attached after {method} request (correct behavior)")
            # REMOVED: Do NOT detach after HTTP requests!
            # Detaching should only happen on WebSocket disconnect
            # The conversation reference in request.state will be garbage collected
            pass

        return response

    # Keep all other methods unchanged (_should_attach, _attach_conversation, etc.)
    def _should_attach(self, request: Request) -> bool:
        path = request.url.path
        method = request.method

        if method == "OPTIONS":
            return False

        if not path.startswith("/api/conversations/"):
            return False

        parts = path.split("/")
        if len(parts) < 4 or parts[1:3] != ["api", "conversations"]:
            return False

        conversation_id = parts[3]
        if not conversation_id or "/" in conversation_id or conversation_id == "zip-directory":
            return False

        # Try to get user_id from different sources
        user_id = None
        
        # 1. First try user_id from state (set by SupabaseAuthMiddleware)
        user_id_from_state = getattr(request.state, "user_id", None)
        if user_id_from_state:
            user_id = user_id_from_state
        
        # 2. Try to get from query params (for GET requests)
        elif method == "GET" and "user_id" in request.query_params:
            user_id = request.query_params.get("user_id")
        
        # Store in request state for later use
        request.state.sid = conversation_id
        request.state.attach_user_id = user_id
        
        return True

    async def _attach_conversation(self, request: Request) -> bool:
        """Attach conversation using sid + user_id."""
        sid = getattr(request.state, "sid", None)
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path} SID={sid}]"

        # Get user_id from multiple sources
        user_id = getattr(request.state, "attach_user_id", None)
        
        if not user_id:
            user_id = getattr(request.state, "user_id", None)
            
        # If still no user_id, try Authorization header
        if not user_id and "authorization" in request.headers:
            try:
                auth_header = request.headers.get("authorization")
                if auth_header and auth_header.startswith("Bearer "):
                    token = auth_header.split(" ")[1]
                    
                    from openhands.server.shared import get_supabase
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            request.state.user_id = user_id
            except Exception as e:
                logger.warning(f"{log_prefix} Failed to extract user_id from token: {e}")

        if not sid:
            logger.error(f"{log_prefix} _attach_conversation called without SID.")
            return False

        try:
            from openhands.server import shared
            conversation_manager = getattr(shared, "conversation_manager")
            if not conversation_manager:
                logger.error(f"{log_prefix} Conversation Manager not initialized.")
                return False

            conversation = await conversation_manager.attach_to_conversation(sid, user_id=user_id)
            if not conversation:
                logger.warning(f"{log_prefix} Conversation not found or access denied.")
                return False

            request.state.conversation = conversation
            return True

        except Exception as e:
            logger.error(f"{log_prefix} Error attaching conversation: {e}", exc_info=True)
            return False

    async def _detach_session(self, request: Request) -> None:
        conversation = getattr(request.state, "conversation", None)
        path = request.url.path
        method = request.method
        sid = getattr(request.state, "sid", "N/A")
        log_prefix = f"[{method} {path} SID={sid}]"

        if not conversation:
            # logger.debug(f"{log_prefix} No conversation to detach.")
            return

        try:
            conversation_manager = getattr(shared, "conversation_manager", None)
            if conversation_manager:
                await conversation_manager.detach_from_conversation(conversation)
                # logger.debug(f"{log_prefix} Detached via manager.")
            else:
                logger.error(f"{log_prefix} Conversation Manager not found during detach.")

        except Exception as e:
            logger.error(f"{log_prefix} Error detaching conversation: {e}", exc_info=True)
        finally:
            if hasattr(request.state, "conversation"):
                delattr(request.state, "conversation")
                # logger.debug(f"{log_prefix} Conversation object removed from request state.")
'''
## :-
'''

'''
## :-
'''

'''
## :-
'''

'''
## :-
'''

'''

## :-
'''

'''
## :-
'''

'''
## :-
'''

'''







