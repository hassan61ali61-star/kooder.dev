# Path: openhands/server/settings.py
# Keep exactly as your original - NO multi_agent_config field

from __future__ import annotations
from typing import Any, Dict, Literal
from openhands.core.logger import openhands_logger as logger
from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
    field_validator,
)
from pydantic.json import pydantic_encoder

from openhands.core.config.mcp_config import MCPConfig
from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.utils import load_app_config
from openhands.core.config.api_key_manager import api_key_manager

class Settings(BaseModel):
    """
    Persisted settings for OpenHands sessions (including deployment tokens)
    """
    language: str | None = Field(default='en')
    agent: str | None = Field(default='CodeActAgent')
    max_iterations: int | None = Field(default=2000)
    security_analyzer: str | None = Field(default=None)
    confirmation_mode: bool | None = Field(default=False)
    llm_model: str | None = Field(default=None)
    llm_api_key: SecretStr | None = Field(default=None)
    llm_base_url: str | None = Field(default=None)
    remote_runtime_resource_factor: int | None = Field(default=1)
    enable_default_condenser: bool = Field(default=True)
    enable_sound_notifications: bool = Field(default=False)
    user_consents_to_analytics: bool | None = Field(default=None)
    sandbox_base_container_image: str | None = Field(default=None)
    sandbox_runtime_container_image: str | None = Field(default=None)
    IS_NEW_USER: bool | None = Field(default=None)
    mcp_config: MCPConfig = Field(default_factory=MCPConfig)
    
    # Deployment tokens for various deployment services
    deployment_tokens: Dict[str, SecretStr | None] = Field(default_factory=dict, description="Deployment service tokens (vercel, etc.)")
    
    # OAuth refresh tokens for providers that support token refresh
    deployment_refresh_tokens: Dict[str, SecretStr | None] = Field(default_factory=dict, description="OAuth refresh tokens for deployment providers")
    
    # Token expiry timestamps (Unix timestamp)
    token_expiry: Dict[str, int] = Field(default_factory=dict, description="Token expiration timestamps (Unix timestamp)")
    
    # Provider-specific metadata (e.g., Stripe account info)
    provider_metadata: Dict[str, Dict[str, Any]] = Field(default_factory=dict, description="Provider-specific metadata")
    
    # MCP enabled/disabled status for each provider (controls whether tools are loaded into agent)
    mcp_enabled_status: Dict[str, bool] = Field(default_factory=dict, description="MCP provider enabled/disabled status")
    
    # OAuth reconnection required status (set when refresh token expires/invalid)
    oauth_reconnection_required: Dict[str, bool] = Field(default_factory=dict, description="Providers requiring OAuth reconnection due to expired/invalid refresh tokens")
    
    # ADD THESE TWO NEW FIELDS:
    mode: Literal['GP', 'EP', 'NP'] | None = Field(default='GP', description="Project mode: General, Existing Project, or New Project")
    task_complexity: Literal['simple', 'medium', 'complex'] | None = Field(default=None, description="Task complexity level for EP mode")
    
    model_config = ConfigDict( 
        validate_assignment=True,
    )
    # Agent Tools Settings
    app_testing_enabled: bool = Field(default=True)
    high_power_model_enabled: bool = Field(default=False)
    max_autonomy_enabled: bool = Field(default=False)
    web_search_enabled: bool = Field(default=True)
    image_generation_enabled: bool = Field(default=False)
    reviewer_enabled: bool = Field(default=False)
    designer_enabled: bool = Field(default=True)
    
    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        context = info.context
        if context and context.get('expose_secrets', False) and llm_api_key:
            return llm_api_key.get_secret_value()
        return pydantic_encoder(llm_api_key) if llm_api_key else None

    @field_validator('deployment_tokens', 'deployment_refresh_tokens', mode='before')
    @classmethod
    def deployment_tokens_validator(cls, v):
        """Convert plain strings back to SecretStr objects when loading from database."""
        keys = list(v.keys()) if isinstance(v, dict) else None
        logger.debug(f"=== VALIDATOR DEBUG: deployment_tokens_validator received type={type(v)}, keys={keys} ===")
        
        if isinstance(v, dict):
            result = {}
            logger.debug(f"Processing dict with {len(v)} entries")
            for service, token in v.items():
                logger.debug(f"Processing service={service}, token type={type(token)}, value={'[SET]' if token else '[EMPTY]'}")
                if isinstance(token, str) and token:
                    # Convert plain string back to SecretStr (from database)
                    result[service] = SecretStr(token)
                    logger.debug(f"Converted {service} string to SecretStr")
                elif isinstance(token, SecretStr):
                    # Already a SecretStr (from direct assignment)
                    result[service] = token
                    logger.debug(f"Keeping {service} as SecretStr")
                elif token is None:
                    # Empty/null token
                    result[service] = None
                    logger.debug(f"Setting {service} to None")
                else:
                    # Unexpected type, try to convert
                    result[service] = SecretStr(str(token)) if token else None
                    logger.debug(f"Converting {service} from {type(token)} to SecretStr")
            logger.debug(f"Validator returning dict with {len(result)} entries")
            return result
        
        logger.debug(f"Validator returning default empty dict (input was not dict)")
        return v or {}

    @field_serializer('deployment_tokens', 'deployment_refresh_tokens')
    def deployment_tokens_serializer(self, deployment_tokens: Dict[str, SecretStr | None], info: SerializationInfo):
        """Custom serializer for deployment tokens."""
        context = info.context
        expose_secrets = context and context.get('expose_secrets', False)
        
        logger.info(f"🔐 [SERIALIZER_DEBUG] deployment_tokens_serializer called")
        logger.info(f"🔐 [SERIALIZER_DEBUG] context: {context}")
        logger.info(f"🔐 [SERIALIZER_DEBUG] expose_secrets: {expose_secrets}")
        logger.info(f"🔐 [SERIALIZER_DEBUG] tokens to serialize: {list(deployment_tokens.keys())}")
        
        result = {}
        for service, token in deployment_tokens.items():
            if token is None:
                result[service] = None
                logger.info(f"🔐 [SERIALIZER_DEBUG] {service}: None")
            elif expose_secrets:
                secret_value = token.get_secret_value()
                result[service] = secret_value
                logger.info(f"🔐 [SERIALIZER_DEBUG] {service}: EXPOSED (length: {len(secret_value)})")
            else:
                masked = pydantic_encoder(token)
                result[service] = masked
                logger.info(f"🔐 [SERIALIZER_DEBUG] {service}: MASKED (value: {masked})")
        return result

    def get_api_key_for_provider(self, provider: str, multi_agent_config=None) -> SecretStr | None:
        """
        Get API key for a provider using the unified key management system.
        This allows Settings to retrieve keys from agent configurations as well.
        
        Args:
            provider: The provider name (e.g., "anthropic", "openai", "google")
            multi_agent_config: Optional MultiAgentConfig for cross-configuration lookup
            
        Returns:
            SecretStr API key or None if not found
        """
        return api_key_manager.resolve_api_key_for_provider(
            provider=provider,
            multi_agent_config=multi_agent_config,
            settings=self
        )
    
    def get_effective_llm_config(self, multi_agent_config=None) -> Dict[str, Any]:
        """
        Get the effective LLM configuration with resolved API key from all sources.
        This ensures Settings can use API keys from agent configurations.
        
        Args:
            multi_agent_config: Optional MultiAgentConfig for cross-configuration lookup
            
        Returns:
            Dictionary with effective LLM configuration
        """
        # Extract provider from current model
        provider = None
        if self.llm_model:
            provider = api_key_manager._extract_provider_from_model(self.llm_model)
        
        # Get resolved API key
        resolved_api_key = self.llm_api_key
        if not resolved_api_key and provider and multi_agent_config:
            resolved_api_key = self.get_api_key_for_provider(provider, multi_agent_config)
        
        return {
            "model": self.llm_model,
            "api_key": resolved_api_key,
            "base_url": self.llm_base_url,
            "provider": provider,
            "api_key_source": "settings_direct" if self.llm_api_key else "agent_config" if resolved_api_key else "none"
        }

    @staticmethod
    def from_config() -> Settings | None:
        """Create default settings instance from app config (excluding tokens)."""
        try:
            app_config = load_app_config()
            llm_config: LLMConfig = app_config.get_llm_config()
            security = app_config.security

            # Get MCP config if available
            mcp_config = None
            if hasattr(app_config, 'mcp'):
                mcp_config = app_config.mcp

            settings = Settings(
                language='en',
                agent=app_config.default_agent,
                max_iterations=app_config.max_iterations,
                security_analyzer=security.security_analyzer,
                confirmation_mode=security.confirmation_mode,
                llm_model=llm_config.model,
                llm_api_key=llm_config.api_key,
                llm_base_url=llm_config.base_url,
                remote_runtime_resource_factor=app_config.sandbox.remote_runtime_resource_factor,
                mcp_config=mcp_config,
            )
            return settings
        except Exception as e:
            logger.error(f"Error creating default Settings from config: {e}")
            return Settings()

# POST and GET models updated to support deployment tokens
class POSTSettingsModel(BaseModel):
    """Settings fields updatable via POST requests (including deployment tokens)."""
    language: str | None = None
    agent: str | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: str | None = None
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    mcp_config: MCPConfig = Field(default_factory=MCPConfig)
    
    # Deployment tokens - Dict[service_name, token_value]  
    deployment_tokens: Dict[str, str] | None = None

    # ADD THESE TWO NEW FIELDS:
    mode: Literal['GP', 'EP', 'NP'] | None = None
    task_complexity: Literal['simple', 'medium', 'complex'] | None = None
    
    model_config = ConfigDict(
        extra= 'ignore'
    )
    # Agent Tools Settings (all optional for updates)
    app_testing_enabled: bool | None = None
    high_power_model_enabled: bool | None = None
    max_autonomy_enabled: bool | None = None
    web_search_enabled: bool | None = None
    image_generation_enabled: bool | None = None
    reviewer_enabled: bool | None = None
    designer_enabled: bool | None = None
    
class GETSettingsModel(BaseModel):
    """Settings fields returned via GET requests (with masked tokens)."""
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: SecretStr | None = None
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None
    mcp_config: MCPConfig = Field(default_factory=MCPConfig)
    IS_NEW_USER: bool | None = None
    
    # Deployment tokens - masked in GET responses
    deployment_tokens: Dict[str, SecretStr | None] = Field(default_factory=dict)
    deployment_refresh_tokens: Dict[str, SecretStr | None] = Field(default_factory=dict)
    token_expiry: Dict[str, int] = Field(default_factory=dict)
    provider_metadata: Dict[str, Dict[str, Any]] = Field(default_factory=dict)
    oauth_reconnection_required: Dict[str, bool] = Field(default_factory=dict)

    # ADD THESE TWO NEW FIELDS:
    mode: Literal['GP', 'EP', 'NP'] | None = None
    task_complexity: Literal['simple', 'medium', 'complex'] | None = None
    
    model_config = ConfigDict(
        arbitrary_types_allowed=True
    )
    # Agent Tools Settings
    app_testing_enabled: bool | None = None
    high_power_model_enabled: bool | None = None
    max_autonomy_enabled: bool | None = None
    web_search_enabled: bool | None = None
    image_generation_enabled: bool | None = None
    reviewer_enabled: bool | None = None
    designer_enabled: bool | None = None
    
    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        return "**********" if llm_api_key and llm_api_key.get_secret_value() else None

    @field_serializer('deployment_tokens', 'deployment_refresh_tokens')
    def deployment_tokens_serializer(self, deployment_tokens: Dict[str, SecretStr | None], info: SerializationInfo):
        """Custom serializer for deployment tokens in GET responses - always masks tokens."""
        result = {}
        for service, token in deployment_tokens.items():
            if token is None:
                result[service] = None
            elif token.get_secret_value():
                # For GET responses, always mask tokens (no expose_secrets context)
                result[service] = "**********"
            else:
                result[service] = None
        return result