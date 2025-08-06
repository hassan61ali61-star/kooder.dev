# Path: openhands/server/settings.py
# Updated file with multi-agent configuration support

from __future__ import annotations

from openhands.core.logger import openhands_logger as logger
from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
)
from pydantic.json import pydantic_encoder
from typing import Dict, Optional

from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.utils import load_app_config
from openhands.server.agent_config import MultiAgentConfig, AgentModelConfig

class Settings(BaseModel):
    """
    Persisted settings for OpenHands sessions with multi-agent support
    """
    language: str | None = Field(default='en')
    agent: str | None = Field(default='CodeActAgent')
    max_iterations: int | None = Field(default=100)
    security_analyzer: str | None = Field(default=None)
    confirmation_mode: bool | None = Field(default=False)
    
    # Legacy single model configuration (kept for backward compatibility)
    llm_model: str | None = Field(default=None)
    llm_api_key: SecretStr | None = Field(default=None)
    llm_base_url: str | None = Field(default=None)
    
    # Multi-agent configuration
    multi_agent_config: MultiAgentConfig = Field(default_factory=MultiAgentConfig)
    
    remote_runtime_resource_factor: int | None = Field(default=1)
    enable_default_condenser: bool = Field(default=False)
    enable_sound_notifications: bool = Field(default=False)
    user_consents_to_analytics: bool | None = Field(default=None)
    sandbox_base_container_image: str | None = Field(default=None)
    sandbox_runtime_container_image: str | None = Field(default=None)
    IS_NEW_USER: bool | None = Field(default=None)

    model_config = {
        'validate_assignment': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        context = info.context
        if context and context.get('expose_secrets', False) and llm_api_key:
            return llm_api_key.get_secret_value()
        # Return masked value or null
        return "**********" if llm_api_key and llm_api_key.get_secret_value() else None
    
    @field_serializer('multi_agent_config')
    def multi_agent_config_serializer(self, config: MultiAgentConfig, info: SerializationInfo):
        """Custom serializer for multi-agent configuration."""
        context = info.context
        expose_secrets = context and context.get('expose_secrets', False)
        
        data = config.model_dump()
        
        # Mask API keys if not exposing secrets
        if not expose_secrets:
            # Mask unified API key
            if data.get('unified_api_key'):
                data['unified_api_key'] = "**********"
            
            # Mask provider API keys
            if data.get('provider_api_keys'):
                for provider in data['provider_api_keys']:
                    if data['provider_api_keys'][provider]:
                        data['provider_api_keys'][provider] = "**********"
            
            # Mask individual agent API keys
            if data.get('agent_configs'):
                for agent_name, agent_config in data['agent_configs'].items():
                    if agent_config.get('api_key'):
                        agent_config['api_key'] = "**********"
        
        return data

    def migrate_from_legacy(self):
        """Migrate from legacy single model configuration to multi-agent config"""
        if self.llm_model and not self.multi_agent_config.unified_model:
            self.multi_agent_config.unified_model = self.llm_model
            self.multi_agent_config.unified_api_key = self.llm_api_key
            self.multi_agent_config.unified_base_url = self.llm_base_url
            
            # Determine provider from model string
            if '/' in self.llm_model:
                provider = self.llm_model.split('/')[0].lower()
                self.multi_agent_config.unified_provider = provider
                # Set provider API key
                if self.llm_api_key:
                    self.multi_agent_config.provider_api_keys[provider] = self.llm_api_key

    @staticmethod
    def from_config() -> Settings | None:
        """Create default settings instance from app config."""
        try:
            app_config = load_app_config()
            llm_config: LLMConfig = app_config.get_llm_config()
            security = app_config.security
            
            # Create multi-agent config with defaults
            multi_agent_config = MultiAgentConfig()
            if llm_config.model:
                multi_agent_config.unified_model = llm_config.model
                if '/' in llm_config.model:
                    multi_agent_config.unified_provider = llm_config.model.split('/')[0].lower()
            if llm_config.api_key:
                multi_agent_config.unified_api_key = llm_config.api_key
                multi_agent_config.provider_api_keys[multi_agent_config.unified_provider] = llm_config.api_key
            if llm_config.base_url:
                multi_agent_config.unified_base_url = llm_config.base_url
            
            settings = Settings(
                language='en',
                agent=app_config.default_agent,
                max_iterations=app_config.max_iterations,
                security_analyzer=security.security_analyzer,
                confirmation_mode=security.confirmation_mode,
                llm_model=llm_config.model,
                llm_api_key=llm_config.api_key,
                llm_base_url=llm_config.base_url,
                multi_agent_config=multi_agent_config,
                remote_runtime_resource_factor=app_config.sandbox.remote_runtime_resource_factor,
            )
            return settings
        except Exception as e:
            logger.error(f"Error creating default Settings from config: {e}")
            return Settings()


# Updated POST model to include multi-agent configuration
class POSTSettingsModel(BaseModel):
    """
    Settings fields updatable via POST requests with multi-agent support.
    """
    language: str | None = None
    agent: str | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    
    # Legacy single model fields (for backward compatibility)
    llm_model: str | None = None
    llm_api_key: str | None = None
    llm_base_url: str | None = None
    
    # Multi-agent configuration
    multi_agent_config: Optional[Dict] = None
    
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None

    model_config = {
        'extra': 'ignore'
    }


# Updated GET model to include multi-agent configuration
class GETSettingsModel(BaseModel):
    """
    Settings fields returned via GET requests with multi-agent support.
    """
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    
    # Legacy single model fields (for backward compatibility)
    llm_model: str | None = None
    llm_api_key: str | None = None  # Will be masked
    llm_base_url: str | None = None
    
    # Multi-agent configuration
    multi_agent_config: Optional[Dict] = None
    
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None
    IS_NEW_USER: bool | None = None

    model_config = {
        'arbitrary_types_allowed': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: str | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        return "**********" if llm_api_key else None