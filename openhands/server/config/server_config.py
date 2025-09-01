import os
from enum import Enum  # Added to support Enum check in get_config

from openhands.core.logger import openhands_logger as logger
from openhands.server.types import AppMode, ServerConfigInterface
from openhands.utils.import_utils import get_impl


class ServerConfig(ServerConfigInterface):
    config_cls = os.environ.get('OPENHANDS_CONFIG_CLS', None)
    app_mode = AppMode.SAAS  # Keep OSS as default, can be overridden
    posthog_client_key = 'phc_3ESMmY9SgqEAGBB6sMGK5ayYHkeUuknH2vP6FmWH9RA'
    # (Optional) legacy: client id for UI, not required for P1 server calls
    github_client_id = os.environ.get('GITHUB_APP_CLIENT_ID', '')
    # ► REQUIRED for P1 GitHub App auth:
    github_app_id: str = os.environ.get('GITHUB_APP_ID', '')
    # store PEM directly or a \n-escaped string
    github_app_private_key: str = os.environ.get('GITHUB_APP_PRIVATE_KEY', '')
    # ► Expose only the slug to the frontend to build install links
    github_app_slug: str = os.environ.get('GITHUB_APP_SLUG', '')
    enable_billing = os.environ.get('ENABLE_BILLING', 'false') == 'true'
    hide_llm_settings = os.environ.get('HIDE_LLM_SETTINGS', 'false') == 'true'
    settings_store_class: str = (
        'openhands.storage.settings.supabase_settings_store.SupabaseSettingsStore'
    )
    conversation_store_class: str = (
        'openhands.storage.conversation.file_conversation_store.FileConversationStore'
    )
    conversation_manager_class: str = 'openhands.server.conversation_manager.standalone_conversation_manager.StandaloneConversationManager'
    monitoring_listener_class: str = 'openhands.server.monitoring.MonitoringListener'
    user_auth_class: str = 'openhands.server.user_auth.default_user_auth.DefaultUserAuth'

    # Add Supabase configuration
    supabase_url: str = os.environ.get('SUPABASE_URL', '')
    supabase_service_role_key: str = os.environ.get('SUPABASE_SERVICE_ROLE_KEY', '')

    def verify_config(self):
        if self.config_cls:
            # Allow overriding via class for SAAS potentially, but ensure base vars are present if not
            pass  # Keep this logic if needed for SAAS overrides
        # Ensure Supabase keys are present for SAAS mode if required
        # Example check (adjust based on actual SAAS requirements)
        # if self.app_mode == AppMode.SAAS:
        if not self.supabase_url:
            logger.warning('SUPABASE_URL environment variable is not set.')
        if not self.supabase_service_role_key:
            logger.warning('SUPABASE_SERVICE_ROLE_KEY environment variable is not set.')
        # P1: require GitHub App creds on server (private key is NOT exposed to client)
        if not self.github_app_id:
            logger.warning('GITHUB_APP_ID is not set – GitHub App installation flow will not work.')
        if not self.github_app_private_key:
            logger.warning('GITHUB_APP_PRIVATE_KEY is not set – cannot mint installation tokens.')
        if not self.github_app_slug:
            logger.warning('GITHUB_APP_SLUG is not set – frontend cannot build the Install URL.')

    def get_config(self):
        config = {
            'APP_MODE': self.app_mode.value if isinstance(self.app_mode, Enum) else self.app_mode,  # Ensure value is used if Enum
            'GITHUB_CLIENT_ID': self.github_client_id,
            'POSTHOG_CLIENT_KEY': self.posthog_client_key,
            # expose slug (safe) so the UI can link to: https://github.com/apps/<slug>/installations/new
            'APP_SLUG': self.github_app_slug,
            'FEATURE_FLAGS': {
                'ENABLE_BILLING': self.enable_billing,
                'HIDE_LLM_SETTINGS': self.hide_llm_settings,
            },
            # Expose Supabase URL to frontend if needed for client init (though vite env vars are preferred)
            # 'SUPABASE_URL': self.supabase_url,
        }
        return config


def load_server_config():
    config_cls = os.environ.get('OPENHANDS_CONFIG_CLS', None)
    effective_config_cls = ServerConfig  # Default to base class

    # Logic to load SAAS config if specified (assuming SAAS config class inherits from ServerConfig)
    if config_cls:
        try:
            logger.info(f'Attempting to load specified config class: {config_cls}')
            # This assumes the SAAS config class is defined elsewhere and importable
            # Example: if config_cls == 'openhands.server.config.saas_config.SAASServerConfig':
            #             from openhands.server.config.saas_config import SAASServerConfig
            #             effective_config_cls = SAASServerConfig
            # Replace with actual import logic based on your SAAS config location
            _temp_impl = get_impl(ServerConfig, config_cls)  # Check if it's loadable
            effective_config_cls = _temp_impl
            logger.info(f'Successfully loaded config class: {config_cls}')
        except (ImportError, ValueError) as e:
            logger.error(f'Failed to load specified config class {config_cls}: {e}. Falling back to default ServerConfig.')
            # effective_config_cls remains ServerConfig
    else:
        logger.info('No specific config class specified. Using default ServerConfig.')

    server_config = effective_config_cls()
    server_config.verify_config()

    # Determine AppMode based on the loaded config class or environment variables
    # Example: If SAASServerConfig sets app_mode = AppMode.SAAS
    if isinstance(server_config, ServerConfig) and not config_cls:  # Only override if default class is used and no specific class was requested
        server_config.app_mode = AppMode(os.environ.get('APP_MODE', AppMode.OSS.value))
    elif config_cls:
        # Assume the loaded class sets its own app_mode correctly
        pass

    logger.info(f"Running in mode: {server_config.app_mode}")
    logger.info(f"Loaded server config: {server_config.__class__.__name__}")

    return server_config