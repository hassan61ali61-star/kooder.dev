import asyncio
import time
from copy import deepcopy
from logging import LoggerAdapter

import socketio

from openhands.controller.agent import Agent
from openhands.core.config import AppConfig
from openhands.core.config.condenser_config import (
    BrowserOutputCondenserConfig,
    CondenserPipelineConfig,
    ConversationWindowCondenserConfig,
    LLMSummarizingCondenserConfig,
)
from openhands.core.exceptions import MicroagentValidationError
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.config.mcp_config import OpenHandsMCPConfigImpl
from openhands.core.schema import AgentState
from openhands.events.action import MessageAction, NullAction
from openhands.events.event import Event, EventSource
from openhands.events.observation import (
    AgentStateChangedObservation,
    CmdOutputObservation,
    NullObservation,
)
from openhands.events.observation.agent import RecallObservation
from openhands.events.observation.error import ErrorObservation
from openhands.events.serialization import event_from_dict, event_to_dict
from openhands.events.stream import EventStreamSubscriber, EventStream
from openhands.llm.llm import LLM
from openhands.server.session.agent_session import AgentSession
from openhands.server.session.conversation_init_data import ConversationInitData
from openhands.server.settings import Settings
from openhands.storage.files import FileStore
from openhands.core.logger import openhands_logger as logger
from openhands.events.action.api_values import APIValuesResponseAction
from openhands.events.action.plan import PlanResponseAction
from openhands.server.llm_factory import LLMFactory
from openhands.integrations.oauth.token_manager import OAuthTokenManager
from openhands.storage.settings.supabase_settings_store import SupabaseSettingsStore
from openhands.server.config.oauth_providers import OAuthProviders
from openhands.server.config.mcp_defaults import MCPServerDefaults
import os

ROOM_KEY = 'room:{sid}'


async def _get_oauth_config_for_session(provider: str, callback_base_url: str = "https://kooder.dev"):
    """Get OAuth config for a provider, handling DCR registration if needed.
    
    Args:
        provider: Provider name (e.g., 'notion', 'linear', 'supabase')
        callback_base_url: Base URL for OAuth callbacks
        
    Returns:
        OAuthProviderConfig instance
    """
    # Check if this is a DCR provider
    dcr_providers = {
        "notion": "https://mcp.notion.com",
        "linear": "https://api.linear.app",
        "supabase": "https://api.supabase.com"
    }
    
    if provider in dcr_providers:
        # DCR provider - get stored client credentials
        # Import here to avoid circular dependency
        from openhands.server.routes.oauth import _get_dcr_client
        
        dcr_client = await _get_dcr_client(provider)
        if dcr_client:
            client_id = dcr_client["client_id"]
            client_secret = dcr_client["client_secret"]
        else:
            # Shouldn't happen if OAuth flow completed successfully
            logger.warning(f"No DCR credentials found for {provider} during token refresh")
            raise ValueError(f"DCR credentials not found for {provider}")
    else:
        # Traditional OAuth - get from environment
        provider_upper = provider.upper()
        client_id = os.getenv(f"{provider_upper}_CLIENT_ID")
        client_secret = os.getenv(f"{provider_upper}_CLIENT_SECRET")
        
        if not client_id or not client_secret:
            raise ValueError(f"OAuth not configured for {provider}")
    
    return OAuthProviders.get_provider_config(
        provider_name=provider,
        client_id=client_id,
        client_secret=client_secret,
        callback_base_url=callback_base_url,
    )


class Session:
    sid: str
    sio: socketio.AsyncServer | None
    last_active_ts: int = 0
    is_alive: bool = True
    agent_session: AgentSession
    loop: asyncio.AbstractEventLoop
    config: AppConfig
    file_store: FileStore
    user_id: str | None
    logger: LoggerAdapter

    def __init__(
        self,
        sid: str,
        config: AppConfig,
        file_store: FileStore,
        sio: socketio.AsyncServer | None,
        user_id: str | None,
    ):
        logger.info(
            f"🔍plan_debugging: Session.__init__ called. "
            f"SID: {sid}, User ID: {user_id}"
        )
        self.sid = sid
        self.sio = sio
        self.last_active_ts = int(time.time())
        self.file_store = file_store
        self.logger = OpenHandsLoggerAdapter(extra={'session_id': sid, 'user_id': user_id or 'global'})
        self.agent_session = AgentSession(
            sid,
            user_id,
            file_store,
            status_callback=self.queue_status_message,
        )
        logger.info(
            f"🔍plan_debugging: Created AgentSession for SID {sid}"
        )
        self.agent_session.server_session = self      #  ← NEW line
        # Session subscribes to the primary agent's (Planner) event stream for UI updates
        # agent_session.event_stream is an alias for agent_session.planner_event_stream
        self.agent_session.event_stream.subscribe(
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-KooderAgent"
        )
        # Executor is created lazily – its stream is still None at this point.
        # We subscribe later, inside AgentSession.ensure_executor().
        if self.agent_session.executor_event_stream is not None:
            self.agent_session.executor_event_stream.subscribe(
                EventStreamSubscriber.SERVER,
                self.on_event,
                f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent",
            )

        # Copying this means that when we update variables they are not applied to the shared global configuration!
        self.config = deepcopy(config)
        self.loop = asyncio.get_event_loop()
        self.user_id = user_id

    async def close(self):
        logger.info(
            f"🔍plan_debugging: Session.close() called. "
            f"SID: {self.sid}, is_alive: {self.is_alive}"
        )
        self.logger.warning(f"==> Session.close() called for sid={self.sid}")
        self.logger.info(f"Closing server session {self.sid}")
        if self.sio:
            try:
                await self.sio.emit(
                    'oh_event',
                    event_to_dict(
                        AgentStateChangedObservation('', AgentState.STOPPED.value, '')
                    ),
                    to=ROOM_KEY.format(sid=self.sid),
                )
            except Exception as e:
                self.logger.error(
                    f"Error emitting STOPPED event during session close for {self.sid}: {e}",
                    exc_info=True,
                )

        self.is_alive = False
        await self.agent_session.close()
        self.logger.info(f"Server session {self.sid} closed successfully.")

    async def initialize_agent(
        self, settings: Settings, initial_message: MessageAction | None
    ):
        logger.info(
            f"🔍plan_debugging: Session.initialize_agent called. "
            f"SID: {self.sid}, Has initial message: {initial_message is not None}"
        )

        # Add tracking for multiple initializations
        if not hasattr(self, '_initialize_count'):
            self._initialize_count = 0
        self._initialize_count += 1

        if self._initialize_count > 1:
            logger.error(
                f"🔍plan_debugging: WARNING! initialize_agent called {self._initialize_count} times "
                f"for session {self.sid}. This could cause issues!"
            )
        
        # Add event to the primary (Planner) agent's stream
        self.agent_session.planner_event_stream.add_event(
            AgentStateChangedObservation('', AgentState.LOADING, ''),
            EventSource.ENVIRONMENT,
        )
        
        # Configure settings
        self.config.security.confirmation_mode = (
            self.config.security.confirmation_mode
            if settings.confirmation_mode is None
            else settings.confirmation_mode
        )
        self.config.security.security_analyzer = (
            settings.security_analyzer or self.config.security.security_analyzer
        )
        self.config.sandbox.base_container_image = (
            settings.sandbox_base_container_image
            or self.config.sandbox.base_container_image
        )
        self.config.sandbox.runtime_container_image = (
            settings.sandbox_runtime_container_image
            if settings.sandbox_base_container_image
            or settings.sandbox_runtime_container_image
            else self.config.sandbox.runtime_container_image
        )
        # NOTE: this need to happen AFTER the config is updated with the search_api_key
        self.config.mcp = settings.mcp_config
        # Add OpenHands' MCP server by default
        openhands_mcp_server, openhands_mcp_stdio_servers = OpenHandsMCPConfigImpl.create_default_mcp_server_config(self.config.mcp_host, self.config, self.user_id)
        if openhands_mcp_server:
            self.config.mcp.shttp_servers.append(openhands_mcp_server)
        self.config.mcp.stdio_servers.extend(openhands_mcp_stdio_servers)
        max_iterations = settings.max_iterations or self.config.max_iterations

        # ========== ADDED: Extract deployment tokens with automatic refresh ==========
        deployment_tokens = {}
        
        # OAuth providers that use MCP servers and need token refresh
        mcp_oauth_providers = ['vercel', 'notion', 'linear', 'supabase', 'netlify']
        
        if hasattr(settings, 'deployment_tokens') and settings.deployment_tokens:
            # Initialize token manager if we have any OAuth tokens
            token_manager = None
            settings_store = None
            
            for service in settings.deployment_tokens.keys():
                if service in mcp_oauth_providers:
                    # Lazy-initialize token manager only if needed
                    if token_manager is None:
                        try:
                            # Import here to avoid circular dependency
                            from openhands.server.shared import get_supabase
                            
                            supabase = await get_supabase()
                            if supabase and self.user_id:
                                settings_store = SupabaseSettingsStore(supabase, self.user_id)
                                token_manager = OAuthTokenManager(settings_store)
                                logger.info(f"🔄 Initialized OAuth token manager for user {self.user_id}")
                        except Exception as e:
                            logger.warning(f"Could not initialize token manager: {e}")
                    
                    # Check if provider requires OAuth reconnection
                    requires_reconnection = False
                    if hasattr(settings, 'oauth_reconnection_required') and settings.oauth_reconnection_required:
                        requires_reconnection = settings.oauth_reconnection_required.get(service, False)
                    
                    if requires_reconnection:
                        logger.warning(f"🔒 {service} requires OAuth reconnection - skipping MCP setup")
                        # Don't add to deployment_tokens so MCP won't try to connect
                        continue
                    
                    # Try to get valid (possibly refreshed) token
                    if token_manager:
                        try:
                            oauth_config = await _get_oauth_config_for_session(service)
                            valid_token = await token_manager.get_valid_token(
                                user_id=self.user_id,
                                provider=service,
                                oauth_config=oauth_config
                            )
                            
                            if valid_token:
                                deployment_tokens[service] = valid_token
                                logger.info(f"✅ Got valid token for {service} (length: {len(valid_token)})")
                            else:
                                logger.warning(f"⚠️ No valid token available for {service} - skipping MCP")
                                # Don't add to deployment_tokens if token refresh failed
                        except Exception as e:
                            logger.error(f"❌ Failed to refresh/validate token for {service}: {e}")
                            # Don't fall back to expired tokens - skip this provider
                            logger.warning(f"⏭️  Skipping {service} MCP due to token validation failure")
                else:
                    # Non-MCP OAuth providers, use token as-is
                    token_secret = settings.deployment_tokens.get(service)
                    if token_secret:
                        token_value = token_secret.get_secret_value()
                        deployment_tokens[service] = token_value
                        logger.info(f"✅ Extracted token for {service} (length: {len(token_value)})")
        
        # ========== Extract MCP enabled status (controls whether to load MCP tools) ==========
        mcp_enabled_status = {}
        if hasattr(settings, 'mcp_enabled_status') and settings.mcp_enabled_status:
            mcp_enabled_status = settings.mcp_enabled_status
            logger.info(f"🔧 [MCP_ENABLED] Loaded enabled status: {mcp_enabled_status}")
        else:
            logger.info(f"🔧 [MCP_ENABLED] No enabled status found, all connected providers will be enabled by default")
        
        # ========== Filter deployment tokens to only include ENABLED MCP providers ==========
        # This prevents MCP from attempting to connect to disabled providers
        filtered_deployment_tokens = {}
        for service, token in deployment_tokens.items():
            is_enabled = mcp_enabled_status.get(service, True)  # Default to enabled if not explicitly disabled
            if is_enabled:
                filtered_deployment_tokens[service] = token
                logger.info(f"✅ [MCP_FILTER] Including {service} (enabled)")
            else:
                logger.info(f"⏭️  [MCP_FILTER] Skipping {service} (disabled by user)")
        
        # Store FILTERED deployment tokens in session for runtime access
        self.deployment_tokens = filtered_deployment_tokens
        logger.info(f"📦 Total deployment tokens in session (after filtering): {list(filtered_deployment_tokens.keys())}")

        # ========== Add/Update Vercel MCP Server if user has Vercel OAuth token ==========
        if 'vercel' in filtered_deployment_tokens and filtered_deployment_tokens['vercel'] and mcp_enabled_status.get('vercel', True):
            from openhands.core.config.mcp_config import MCPSHTTPServerConfig
            
            # Remove any existing Vercel MCP server (to replace with fresh token)
            self.config.mcp.shttp_servers = [
                s for s in self.config.mcp.shttp_servers 
                if not (isinstance(s, MCPSHTTPServerConfig) and s.url == 'https://mcp.vercel.com')
            ]
            
            # Add fresh Vercel MCP server with current OAuth token
            vercel_mcp_server = MCPSHTTPServerConfig(
                url='https://mcp.vercel.com',
                api_key=filtered_deployment_tokens['vercel']
            )
            self.config.mcp.shttp_servers.append(vercel_mcp_server)
            logger.info(f"✅ Added Vercel MCP server with OAuth token (length: {len(filtered_deployment_tokens['vercel'])})")

        # ========== Add/Update Notion MCP Server if user has Notion OAuth token ==========
        if 'notion' in filtered_deployment_tokens and filtered_deployment_tokens['notion'] and mcp_enabled_status.get('notion', True):
            from openhands.core.config.mcp_config import MCPSHTTPServerConfig
            
            # Remove any existing Notion MCP server (to replace with fresh token)
            self.config.mcp.shttp_servers = [
                s for s in self.config.mcp.shttp_servers 
                if not (isinstance(s, MCPSHTTPServerConfig) and s.url == 'https://mcp.notion.com/mcp')
            ]
            
            # Add fresh Notion MCP server with current OAuth token
            notion_mcp_server = MCPSHTTPServerConfig(
                url='https://mcp.notion.com/mcp',
                api_key=filtered_deployment_tokens['notion']
            )
            self.config.mcp.shttp_servers.append(notion_mcp_server)
            logger.info(f"✅ Added Notion MCP server with OAuth token (length: {len(filtered_deployment_tokens['notion'])})")

        # ========== Add/Update Linear MCP Server if user has Linear OAuth token ==========
        if 'linear' in filtered_deployment_tokens and filtered_deployment_tokens['linear'] and mcp_enabled_status.get('linear', True):
            from openhands.core.config.mcp_config import MCPSHTTPServerConfig
            
            # Remove any existing Linear MCP server (to replace with fresh token)
            self.config.mcp.shttp_servers = [
                s for s in self.config.mcp.shttp_servers 
                if not (isinstance(s, MCPSHTTPServerConfig) and s.url == 'https://mcp.linear.app/mcp')
            ]
            
            # Add fresh Linear MCP server with current OAuth token
            linear_mcp_server = MCPSHTTPServerConfig(
                url='https://mcp.linear.app/mcp',
                api_key=filtered_deployment_tokens['linear']
            )
            self.config.mcp.shttp_servers.append(linear_mcp_server)
            logger.info(f"✅ Added Linear MCP server with OAuth token (length: {len(filtered_deployment_tokens['linear'])})")

        # ========== Add/Update Supabase MCP Server if user has Supabase OAuth token ==========
        if 'supabase' in filtered_deployment_tokens and filtered_deployment_tokens['supabase'] and mcp_enabled_status.get('supabase', True):
            from openhands.core.config.mcp_config import MCPSHTTPServerConfig
            
            # Remove any existing Supabase MCP server (to replace with fresh token)
            self.config.mcp.shttp_servers = [
                s for s in self.config.mcp.shttp_servers 
                if not (isinstance(s, MCPSHTTPServerConfig) and s.url == 'https://mcp.supabase.com/mcp')
            ]
            
            # Add fresh Supabase MCP server with current OAuth token
            supabase_mcp_server = MCPSHTTPServerConfig(
                url='https://mcp.supabase.com/mcp',
                api_key=filtered_deployment_tokens['supabase']
            )
            self.config.mcp.shttp_servers.append(supabase_mcp_server)
            logger.info(f"✅ Added Supabase MCP server with OAuth token (length: {len(filtered_deployment_tokens['supabase'])})")

        # ========== Add/Update Netlify MCP Server if user has Netlify OAuth token ==========
        if 'netlify' in filtered_deployment_tokens and filtered_deployment_tokens['netlify'] and mcp_enabled_status.get('netlify', True):
            from openhands.core.config.mcp_config import MCPStdioServerConfig
            
            # Remove any existing Netlify MCP server (to replace with fresh token)
            self.config.mcp.stdio_servers = [
                s for s in self.config.mcp.stdio_servers 
                if not (isinstance(s, MCPStdioServerConfig) and s.name == 'netlify')
            ]
            
            # Add fresh Netlify MCP server with current OAuth token
            # Netlify uses STDIO MCP server (not HTTP) via npx @netlify/mcp
            netlify_mcp_server = MCPStdioServerConfig(
                name='netlify',
                command='npx',
                args=['-y', '@netlify/mcp'],
                env={
                    'NETLIFY_PERSONAL_ACCESS_TOKEN': filtered_deployment_tokens['netlify']
                }
            )
            self.config.mcp.stdio_servers.append(netlify_mcp_server)
            logger.info(f"✅ Added Netlify STDIO MCP server with OAuth token (length: {len(filtered_deployment_tokens['netlify'])})")

        # ========== Add/Update Sentry MCP Server if user has Sentry OAuth token ==========
        if 'sentry' in filtered_deployment_tokens and filtered_deployment_tokens['sentry'] and mcp_enabled_status.get('sentry', True):
            from openhands.core.config.mcp_config import MCPSHTTPServerConfig
            
            # Remove any existing Sentry MCP server (to replace with fresh token)
            self.config.mcp.shttp_servers = [
                s for s in self.config.mcp.shttp_servers 
                if not (isinstance(s, MCPSHTTPServerConfig) and s.url == 'https://mcp.sentry.dev/mcp')
            ]
            
            # Add fresh Sentry MCP server with current OAuth token
            # Sentry MCP uses Dynamic Client Registration (DCR) - no manual app registration needed
            # The MCP OAuth at mcp.sentry.dev handles everything automatically
            # Docs: https://docs.sentry.io/product/sentry-mcp/
            # After DCR OAuth: Token works with hosted MCP server
            sentry_mcp_server = MCPSHTTPServerConfig(
                url='https://mcp.sentry.dev/mcp',
                api_key=filtered_deployment_tokens['sentry']
            )
            self.config.mcp.shttp_servers.append(sentry_mcp_server)
            logger.info(f"✅ Added Sentry hosted MCP server with DCR OAuth token (length: {len(filtered_deployment_tokens['sentry'])})")

        # ========== Add Context7 MCP Server if user has enabled it ==========
        # Context7 provides up-to-date documentation for 1000+ npm packages and frameworks
        # Uses hosted HTTP server - no authentication required
        # User can enable/disable via UI settings
        if 'context7' in filtered_deployment_tokens and filtered_deployment_tokens['context7'] == 'enabled' and mcp_enabled_status.get('context7', True):
            from openhands.core.config.mcp_config import MCPSHTTPServerConfig
            
            # Remove any existing Context7 MCP server (to replace)
            self.config.mcp.shttp_servers = [
                s for s in self.config.mcp.shttp_servers 
                if not (isinstance(s, MCPSHTTPServerConfig) and s.url == 'https://mcp.context7.com/mcp')
            ]
            
            # Add Context7 MCP server
            # Transport: HTTP
            # Authentication: None (public server)
            # Docs: https://github.com/upstash/context7-mcp
            context7_mcp_server = MCPSHTTPServerConfig(
                url='https://mcp.context7.com/mcp',
                api_key=None  # No authentication required
            )
            self.config.mcp.shttp_servers.append(context7_mcp_server)
            logger.info("✅ Added Context7 hosted MCP server (no auth required)")

        # ========== Add Figma MCP Server if user has OAuth token ==========
        if 'figma' in filtered_deployment_tokens and filtered_deployment_tokens['figma'] and mcp_enabled_status.get('figma', True):
            from openhands.core.config.mcp_config import MCPSHTTPServerConfig
            
            # Remove any existing Figma MCP server (to replace)
            self.config.mcp.shttp_servers = [
                s for s in self.config.mcp.shttp_servers 
                if not (isinstance(s, MCPSHTTPServerConfig) and s.url == MCPServerDefaults.FIGMA_MCP_URL)
            ]
            
            # Add Figma MCP server
            # Transport: HTTP
            # Authentication: OAuth Bearer token
            # Docs: https://www.figma.com/developers/mcp
            figma_mcp_server = MCPSHTTPServerConfig(
                url=MCPServerDefaults.FIGMA_MCP_URL,
                api_key=filtered_deployment_tokens['figma']
            )
            self.config.mcp.shttp_servers.append(figma_mcp_server)
            logger.info(f"✅ Added Figma MCP server with OAuth token (length: {len(filtered_deployment_tokens['figma'])})")

        # ========== Add Stripe MCP Server if user has OAuth token ==========
        if 'stripe' in filtered_deployment_tokens and filtered_deployment_tokens['stripe'] and mcp_enabled_status.get('stripe', True):
            from openhands.core.config.mcp_config import MCPSHTTPServerConfig
            
            # Remove any existing Stripe MCP server (to replace)
            self.config.mcp.shttp_servers = [
                s for s in self.config.mcp.shttp_servers 
                if not (isinstance(s, MCPSHTTPServerConfig) and s.url == MCPServerDefaults.STRIPE_MCP_URL)
            ]
            
            # Add Stripe MCP server
            # Transport: HTTP
            # Authentication: OAuth Bearer token
            # Docs: https://docs.stripe.com/mcp
            stripe_mcp_server = MCPSHTTPServerConfig(
                url=MCPServerDefaults.STRIPE_MCP_URL,
                api_key=filtered_deployment_tokens['stripe']
            )
            self.config.mcp.shttp_servers.append(stripe_mcp_server)
            logger.info(f"✅ Added Stripe MCP server with OAuth token (length: {len(filtered_deployment_tokens['stripe'])})")

        # ========== Dynamic LLM Configuration ==========
        # Get appropriate LLM configurations based on user type
        try:
            # Force user config can be controlled via environment variable for testing
            import os
            force_user_config = os.getenv('FORCE_USER_LLM_CONFIG', 'false').lower() == 'true'
            
            # Get LLM configurations from factory
            llm_configs = await LLMFactory.get_llm_configs_for_session(
                user_id=self.user_id,
                config=self.config,
                force_user_config=force_user_config
            )
            
            logger.info(
                f"Loaded LLM configurations for user {self.user_id}: "
                f"agents={list(llm_configs.keys())}"
            )
            
        except Exception as e:
            logger.error(f"Failed to load LLM configurations: {e}", exc_info=True)
            # Fallback to default configuration
            default_llm_config = self.config.get_llm_config()
            llm_configs = {
                "KooderAgent": default_llm_config,
                "ExecutorAgent": default_llm_config,
                "Designer": default_llm_config,
            }
        
        # Create LLM instances from configurations
        planner_llm = LLM(
            config=llm_configs.get("KooderAgent", self.config.get_llm_config()),
            retry_listener=self._notify_on_llm_retry,
            agent_name="KooderAgent",
        )
        
        executor_llm = LLM(
            config=llm_configs.get("ExecutorAgent", self.config.get_llm_config()),
            retry_listener=self._notify_on_llm_retry,
            agent_name="ExecutorAgent",
        )
        
        # Store additional LLM configs for other agents (Designer/Operator)
        # These will be used when delegating to these agents
        designer_llm_config = llm_configs.get("Designer", self.config.get_llm_config())
        self.config.llms["Designer"] = designer_llm_config
        self.config.llms["Operator"] = designer_llm_config  # Alias: Operator agent uses Designer LLM config
        self.config.llms["CodeSeekerAgent"] = llm_configs.get("CodeSeekerAgent", self.config.get_llm_config())
        self.config.llms["ReviewerAgent"] = llm_configs.get("ReviewerAgent", self.config.get_llm_config())
        
        # Get agent configurations
        planner_agent_config = self.config.get_agent_config("KooderAgent")
        executor_agent_config = self.config.get_agent_config("ExecutorAgent")
        designer_agent_config = self.config.get_agent_config("KooderAgent")  # Designer/Operator uses Kooder's config

        # ========== UPDATE AGENT CONFIGS WITH USER SETTINGS ==========
        # Now that we have the agent configs, update them with user settings
        if hasattr(settings, 'app_testing_enabled') and settings.app_testing_enabled is not None:
            planner_agent_config.enable_app_testing = settings.app_testing_enabled
            executor_agent_config.enable_app_testing = settings.app_testing_enabled
            designer_agent_config.enable_app_testing = settings.app_testing_enabled
            logger.info(f"Set enable_app_testing to {settings.app_testing_enabled} for agents")
        
        if hasattr(settings, 'reviewer_enabled') and settings.reviewer_enabled is not None:
            planner_agent_config.enable_reviewer = settings.reviewer_enabled
            executor_agent_config.enable_reviewer = settings.reviewer_enabled
            designer_agent_config.enable_reviewer = settings.reviewer_enabled
            logger.info(f"Set enable_reviewer to {settings.reviewer_enabled} for agents")
        
        if hasattr(settings, 'designer_enabled') and settings.designer_enabled is not None:
            planner_agent_config.enable_designer = settings.designer_enabled
            executor_agent_config.enable_designer = settings.designer_enabled
            designer_agent_config.enable_designer = settings.designer_enabled
            logger.info(f"Set enable_designer to {settings.designer_enabled} for agents")
        
        if hasattr(settings, 'web_search_enabled') and settings.web_search_enabled is not None:
            planner_agent_config.enable_browsing = settings.web_search_enabled
            executor_agent_config.enable_browsing = settings.web_search_enabled
            designer_agent_config.enable_browsing = settings.web_search_enabled
            logger.info(f"Set enable_browsing to {settings.web_search_enabled} for agents")

        if hasattr(settings, 'mode') and settings.mode is not None:
            planner_agent_config.mode = settings.mode
            executor_agent_config.mode = settings.mode
            designer_agent_config.mode = settings.mode
            logger.info(f"Set mode to {settings.mode} for agents")

        if hasattr(settings, 'task_complexity') and settings.task_complexity is not None:
            planner_agent_config.task_complexity = settings.task_complexity
            executor_agent_config.task_complexity = settings.task_complexity
            designer_agent_config.task_complexity = settings.task_complexity
            logger.info(f"Set task_complexity to {settings.task_complexity} for agents")
            logger.info(f"Verification - planner_agent_config.task_complexity: {planner_agent_config.task_complexity}")
            logger.info(f"Verification - self.config.agents['KooderAgent'].task_complexity: {self.config.agents['KooderAgent'].task_complexity if 'KooderAgent' in self.config.agents else 'N/A'}")

        
        # Store Designer/Operator config AFTER applying settings
        self.config.agents["Designer"] = designer_agent_config  # User-facing name
        self.config.agents["Operator"] = designer_agent_config  # Actual agent class name (used in delegation)
            
        # Default condenser chains three condensers together:
        # 1. a conversation window condenser that handles explicit 
        # condensation requests,
        # 2. a condenser that limits the total size of browser observations,
        # and
        # 3. a condenser that limits the size of the view given to the LLM.
        # The order matters: with the browser output first, the summarizer
        # will only see the most recent browser output, which should keep
        # the summarization cost down.
        planner_condenser_config = CondenserPipelineConfig(
            condensers=[
                ConversationWindowCondenserConfig(),
                BrowserOutputCondenserConfig(attention_window=2),
                LLMSummarizingCondenserConfig(            
                    llm_config=planner_llm.config, keep_first=4, max_size=120
                ),
            ]
        )
        executor_condenser_config = CondenserPipelineConfig(
            condensers=[
                ConversationWindowCondenserConfig(),
                BrowserOutputCondenserConfig(attention_window=2),
                LLMSummarizingCondenserConfig(            
                    llm_config=executor_llm.config, keep_first=3, max_size=120
                ),
            ]
        )
        self.logger.info(f'Enabled two condensers: {executor_condenser_config} and {planner_condenser_config}')
        planner_agent_config.condenser = planner_condenser_config
        executor_agent_config.condenser = executor_condenser_config

        # Instantiate Agents
        try:
            planner_agent_instance = Agent.get_cls("KooderAgent")(planner_llm, planner_agent_config)
            executor_agent_instance = Agent.get_cls("ExecutorAgent")(executor_llm, executor_agent_config)
        except Exception as e:
            self.logger.error(f"Failed to instantiate agents: {e}", exc_info=True)
            await self.send_error(f"Failed to create agents: {e.__class__.__name__}")
            return
        
        # Handle git provider tokens
        git_provider_tokens = None
        selected_repository = None
        selected_branch = None
        if isinstance(settings, ConversationInitData):
            git_provider_tokens = settings.git_provider_tokens
            selected_repository = settings.selected_repository
            selected_branch = settings.selected_branch

        logger.info(
            f"🔍plan_debugging: About to call agent_session.start for SID {self.sid}"
        )
        
        try:
            # Create agent_to_llm_config mapping for all agents
            agent_to_llm_config = {}
            for agent_name, llm_config in llm_configs.items():
                agent_to_llm_config[agent_name] = llm_config
            
            # ========== MODIFIED: Pass FILTERED deployment tokens to agent session ==========
            await self.agent_session.start(
                runtime_name=self.config.runtime,
                config=self.config,
                planner_agent=planner_agent_instance,
                executor_agent=executor_agent_instance,
                max_iterations=max_iterations,
                max_budget_per_task=self.config.max_budget_per_task,
                agent_to_llm_config=agent_to_llm_config,
                agent_configs=self.config.get_agent_configs(),
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
                initial_message=initial_message,
                deployment_tokens=self.deployment_tokens,  # FIXED: Pass FILTERED deployment tokens
            )
        except MicroagentValidationError as e:
            self.logger.exception(f'Error creating agent_session: {e}')
            # For microagent validation errors, provide more helpful information
            await self.send_error(f'Failed to create agent session: {str(e)}')
            return
        except ValueError as e:
            self.logger.exception(f'Error creating agent_session: {e}')
            error_message = str(e)
            # For ValueError related to microagents, provide more helpful information
            if 'microagent' in error_message.lower():
                await self.send_error(
                    f'Failed to create agent session: {error_message}'
                )
            else:
                # For other ValueErrors, just show the error class
                await self.send_error('Failed to create agent session: ValueError')
            return
        except Exception as e:
            self.logger.exception(f'Error creating agent_session: {e}')
            # For other errors, just show the error class to avoid exposing sensitive information
            await self.send_error(
                f'Failed to create agent session: {e.__class__.__name__}'
            )
            return 

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        msg_id = 'STATUS$LLM_RETRY'
        self.queue_status_message(
            'info', msg_id, f'Retrying LLM request, {retries} / {max_retries}'
        )

    # This on_event is tied to the stream it's subscribed to (Planner's by default)
    def on_event(self, event: Event, originating_stream: EventStream):
        logger.debug(
            f"🔍plan_debugging: Session.on_event called. "
            f"SID: {self.sid}, Event type: {type(event).__name__}, "
            f"Event ID: {event.id}"
        )
        # Log which stream this event came from if needed for debugging server-side logic
        # logger.debug(f"Server received event from agent: {originating_stream.agent_name}, event_id: {event.id}, type: {type(event).__name__}")

        # Ensure _on_event is called within the correct loop if Session has its own
        # or if the callback is from a different thread's loop.
        # Using create_task on self.loop which should be the main asyncio loop for the Session.
        if self.loop and not self.loop.is_closed():
            self.loop.create_task(self._on_event(event, originating_stream))
        else:
            logger.error("Session event loop is not available or closed. Cannot process event.")

    # Modified to accept originating_stream for context, though primarily forwards to client
    async def _on_event(self, event: Event, originating_stream: EventStream):
        if isinstance(event, NullAction) or isinstance(event, NullObservation):
            return

        # Standard event forwarding to client
        # UI might need enhancement to understand events from different agents if not already handled
        # For now, all AGENT/USER/ENV events are generically passed.
        event_dict_to_send = event_to_dict(event, for_socketio=True)
    
        # ========== ADD DEBUG LOGGING HERE ==========
        # Check if this is an AppIsRunning action
        if hasattr(event, 'action') and event.action == 'app_is_running':
            logger.info(f"🔴 AppIsRunning Event Debug:")
            logger.info(f"  - Original event object: {event}")
            logger.info(f"  - Has file_paths attr: {hasattr(event, 'file_paths')}")
            if hasattr(event, 'file_paths'):
                logger.info(f"  - file_paths value: {event.file_paths}")
            logger.info(f"  - Serialized to dict: {event_dict_to_send}")
            logger.info(f"  - Args in dict: {event_dict_to_send.get('args', {})}")
            logger.info(f"  - file_paths in args: {event_dict_to_send.get('args', {}).get('file_paths')}")
        # ========== END DEBUG LOGGING ==========
        
        if isinstance(event, NullAction):
            return
        if isinstance(event, NullObservation):
            return
        # If the event source is ENVIRONMENT and it's a CmdOutput or AgentStateChanged, UI expects AGENT source
        if event.source == EventSource.ENVIRONMENT and isinstance(event, (CmdOutputObservation, AgentStateChangedObservation, RecallObservation)):
            event_dict_to_send['source'] = EventSource.AGENT.value # Ensure value for serialization
        # ErrorObservations are also presented as if from AGENT to UI
        elif isinstance(event, ErrorObservation):
            event_dict_to_send['source'] = EventSource.AGENT.value

        # If source isn't already a string value, convert it
        if 'source' in event_dict_to_send and isinstance(event_dict_to_send['source'], EventSource):
             event_dict_to_send['source'] = event_dict_to_send['source'].value

        await self.send(event_dict_to_send)

        if (
            isinstance(event, AgentStateChangedObservation)
            and event.agent_state == AgentState.ERROR
        ):
            self.logger.info(
                f'Agent status error on stream {originating_stream.agent_name or "unknown"}',
                extra={'signal': 'agent_status_error'}
            )

    def _verify_session_internals(self, context: str):
        """Debug method to verify session internal state"""
        logger.info(
            f"🔍plan_debugging: VERIFY SESSION INTERNALS at {context} - "
            f"SID: {self.sid}, is_alive: {self.is_alive}, "
            f"Initialize count: {getattr(self, '_initialize_count', 0)}, "
            f"Agent session exists: {self.agent_session is not None}"
        )

    def _get_active_inter_agent_delegate_stream(self) -> EventStream | None:
        """
        Check if there's an active inter-agent delegation (DelegateToExistingAgentAction).
        Returns the delegate's stream if active, None otherwise.
        """
        # Check if Planner is waiting on Executor
        planner = self.agent_session.planner_controller
        if planner and getattr(planner, '_waiting_on_delegate', False):
            # Executor should be handling the task
            if self.agent_session.executor_event_stream:
                return self.agent_session.executor_event_stream
        
        # Check if Executor is actively working on a delegated task
        executor = self.agent_session.executor_controller
        if executor and executor.state:
            if (executor.state.delegated_by_agent_name == "KooderAgent" and 
                executor.get_agent_state() not in (AgentState.FINISHED, AgentState.ERROR, AgentState.REJECTED, AgentState.STOPPED)):
                return self.agent_session.executor_event_stream
        
        return None

    def _determine_target_event_stream(self) -> EventStream:
        """
        Determine which event stream should receive user events.
        """
        # Check for active inter-agent delegation
        delegate_stream = self._get_active_inter_agent_delegate_stream()
        if delegate_stream:
            logger.info(f"🔍 event_routing: Routing to delegate: {delegate_stream.agent_name}")
            return delegate_stream
        
        # Default to planner stream
        logger.info("🔍 event_routing: Routing to planner (default)")
        return self.agent_session.planner_event_stream

    def _get_controller_for_stream(self, stream: EventStream):
        """Get the controller associated with a given event stream."""
        if stream == self.agent_session.planner_event_stream:
            return self.agent_session.planner_controller
        elif stream == self.agent_session.executor_event_stream:
            return self.agent_session.executor_controller
        return None

    async def dispatch(self, data: dict):
        """Route user messages to the appropriate agent stream."""
        logger.info(f"🔍 Session.dispatch: type={data.get('type', 'unknown')}")
        
        # Determine target stream ONCE at the beginning
        target_stream = self._determine_target_event_stream()
        
        # Handle special message types
        if data.get("type") == "api_values_response":
            api_values_resp = APIValuesResponseAction(
                message_id=str(data.get("messageId")),
                values=data.get("values", {})
            )
            target_stream.add_event(api_values_resp, EventSource.USER)
            return
        
        if data.get("type") == "plan_response":
            plan_resp = PlanResponseAction(
                message_id=str(data.get("messageId")),
                response_type=data.get("response"),
                feedback=data.get("feedback", "")
            )
            target_stream.add_event(plan_resp, EventSource.USER)
            return
        
        # Parse regular events
        event = event_from_dict(data.copy())
        
        # Validate images if needed
        if isinstance(event, MessageAction) and event.image_urls:
            controller = self._get_controller_for_stream(target_stream)
            if controller:
                if controller.agent.llm.config.disable_vision:
                    await self.send_error('Support for images is disabled for this model.')
                    return
                if not controller.agent.llm.vision_is_active():
                    await self.send_error('Model does not support image upload.')
                    return
            else:
                await self.send_error('Agent controller not ready.')
                return
        
        # Route to target stream
        target_stream.add_event(event, EventSource.USER)
        logger.info(f"🔍 event_routing: Routed to {target_stream.agent_name}")

    async def send(self, data: dict[str, object]):
        if asyncio.get_running_loop() != self.loop:
            if self.loop and not self.loop.is_closed():
                 self.loop.create_task(self._send(data))
            return
        await self._send(data)

    async def _send(self, data: dict[str, object]) -> bool:
        try:
            if not self.is_alive: return False
            if self.sio:
                await self.sio.emit('oh_event', data, to=ROOM_KEY.format(sid=self.sid))
            await asyncio.sleep(0.001)
            self.last_active_ts = int(time.time())
            return True
        except RuntimeError as e:
            self.logger.error(f'Error sending data to websocket for {self.sid}: {str(e)}')
            self.is_alive = False
            return False

    async def send_error(self, message: str):
        await self.send({'error': True, 'message': message})

    async def _send_status_message(self, msg_type: str, id_str: str, message: str):
        if msg_type == 'error':
            # This status message might relate to a specific agent.
            # For now, it sets the primary (Planner) controller to ERROR state.
            # This might need refinement if Executor errors should be handled differently at session level.
            primary_controller = self.agent_session.planner_controller
            if primary_controller is not None and not self.agent_session.is_closed():
                # Check if controller itself is closed if it has such a method, or rely on agent_session.is_closed()
                await primary_controller.set_agent_state_to(AgentState.ERROR)
            self.logger.info(
                'Agent status error (primary controller)',
                extra={'signal': 'agent_status_error'},
            )
        await self.send(
            {'status_update': True, 'type': msg_type, 'id': id_str, 'message': message}
        )

    def queue_status_message(self, msg_type: str, id_str: str, message: str):
        if self.loop and not self.loop.is_closed():
            asyncio.run_coroutine_threadsafe(
                self._send_status_message(msg_type, id_str, message), self.loop
            )
        else:
            logger.error("Session event loop not available for queue_status_message.")