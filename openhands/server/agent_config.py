# Path: openhands/server/agent_config.py
# Remove the problematic json_encoders that cause masking

from typing import Dict, List, Optional, Literal
from pydantic import BaseModel, Field, SecretStr
from openhands.core.config.api_key_manager import api_key_manager

# Define available agents in the system
AVAILABLE_AGENTS = ["Kooder", "Executor", "Designer", "CodeSeeker", "Reviewer"]

# Agent roles and descriptions with YOUR original models
AGENT_METADATA = {
    "Kooder": {
        "role": "Main Orchestrator",
        "icon_letter": "K",
        "is_main": True,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-blue-600 to-blue-800"
    },
    "Executor": {
        "role": "Task Execution", 
        "icon_letter": "E",
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-green-600 to-green-800"
    },
    "Designer": {
        "role": "UI/UX Design",
        "icon_letter": "D", 
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-orange-600 to-orange-800"
    },
    "CodeSeeker": {
        "role": "Code Seeker",
        "icon_letter": "C",
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-purple-600 to-purple-800"
    },
    "Reviewer": {
        "role": "Code Review & Analysis",
        "icon_letter": "R",
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-red-600 to-red-800"
    }
}

class AgentModelConfig(BaseModel):
    """Configuration for a single agent's model settings"""
    agent_name: str = Field(..., description="Name of the agent")
    provider: str = Field(default="anthropic", description="LLM provider")
    model: str = Field(..., description="Model identifier")
    api_key: Optional[SecretStr] = Field(default=None, description="API key for this specific agent")
    base_url: Optional[str] = Field(default=None, description="Custom base URL if needed")
    use_default: bool = Field(default=True, description="Whether to use the default/unified model")
    reasoning_effort: Optional[str] = Field(default=None, description="Reasoning effort level: low, medium, high, minimal, or none")
    
    # REMOVED the Config class with json_encoders to prevent automatic masking

class MultiAgentConfig(BaseModel):
    """Configuration for multi-agent system"""
    configuration_mode: Literal["unified", "individual"] = Field(
        default="unified",
        description="Configuration mode: unified (all agents use same model) or individual"
    )
    
    # Global/unified settings (used when configuration_mode is "unified")
    unified_provider: str = Field(default="anthropic", description="Default provider for all agents")
    unified_model: str = Field(default="claude-sonnet-4-20250514", description="Default model for all agents")
    unified_api_key: Optional[SecretStr] = Field(default=None, description="Default API key")
    unified_base_url: Optional[str] = Field(default=None, description="Default base URL")
    unified_reasoning_effort: Optional[str] = Field(default="high", description="Default reasoning effort for all agents")
    
    # Individual agent configurations (used when configuration_mode is "individual")
    agent_configs: Dict[str, AgentModelConfig] = Field(
        default_factory=dict,
        description="Individual configuration for each agent"
    )
    
    # API keys for different providers (shared across agents)
    provider_api_keys: Dict[str, Optional[SecretStr]] = Field(
        default_factory=lambda: {
            "anthropic": None,
            "openai": None,
            "google": None,
            # "moonshot": None,
            # "qwen": None,
            "custom": None
        },
        description="API keys for different providers"
    )
    
    def get_agent_config(self, agent_name: str) -> AgentModelConfig:
        """Get configuration for a specific agent"""
        if self.configuration_mode == "unified" or agent_name not in self.agent_configs:
            # Return unified configuration
            return AgentModelConfig(
                agent_name=agent_name,
                provider=self.unified_provider,
                model=self.unified_model,
                api_key=self.unified_api_key,
                base_url=self.unified_base_url,
                use_default=True,
                reasoning_effort=self.unified_reasoning_effort
            )
        return self.agent_configs[agent_name]
    
    def get_agent_config_with_resolved_key(self, agent_name: str, settings: Optional = None) -> AgentModelConfig:
        """
        Get configuration for a specific agent with API key resolved from unified system.
        This uses the APIKeyManager to automatically retrieve keys from any configuration source.
        """
        base_config = self.get_agent_config(agent_name)
        
        # Resolve API key using the unified system if not already set
        if not base_config.api_key:
            resolved_key = api_key_manager.resolve_api_key_for_agent(
                agent_name=agent_name,
                multi_agent_config=self,
                settings=settings
            )
            if resolved_key:
                # Create new config with resolved key
                base_config = AgentModelConfig(
                    agent_name=base_config.agent_name,
                    provider=base_config.provider,
                    model=base_config.model,
                    api_key=resolved_key,
                    base_url=base_config.base_url,
                    use_default=base_config.use_default,
                    reasoning_effort=base_config.reasoning_effort
                )
        
        return base_config
    
    def set_agent_config(self, agent_name: str, config: AgentModelConfig) -> None:
        """Set configuration for a specific agent"""
        self.agent_configs[agent_name] = config
    
    def get_active_models_count(self) -> int:
        """Get count of unique models being used"""
        if self.configuration_mode == "unified":
            return 1
        
        unique_models = set()
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            if not config.use_default:
                unique_models.add(f"{config.provider}/{config.model}")
            else:
                unique_models.add(f"{self.unified_provider}/{self.unified_model}")
        return len(unique_models)
    
    def get_required_api_keys(self) -> List[str]:
        """Get list of providers that need API keys"""
        if self.configuration_mode == "unified":
            return [self.unified_provider]
        
        providers = set()
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            if config.use_default:
                providers.add(self.unified_provider)
            else:
                providers.add(config.provider)
        return list(providers)
    
    def sync_api_keys_across_configurations(self, settings: Optional = None) -> None:
        """
        Synchronize API keys across all configuration sources using the unified manager.
        This ensures keys set in one place become available in others.
        """
        api_key_manager.sync_api_keys_across_configs(self, settings)
    
    def get_effective_configuration_for_agent(self, agent_name: str, settings: Optional = None) -> Dict[str, any]:
        """
        Get the effective configuration for an agent including resolved API keys and source info.
        """
        return api_key_manager.get_effective_config_for_agent(agent_name, self, settings)
    
    def has_api_key_for_provider(self, provider: str, settings: Optional = None) -> bool:
        """
        Check if an API key is available for the given provider from any configuration source.
        """
        resolved_key = api_key_manager.resolve_api_key_for_provider(
            provider=provider,
            multi_agent_config=self,
            settings=settings
        )
        return resolved_key is not None
    
    def get_missing_api_keys(self, settings: Optional = None) -> List[str]:
        """
        Get list of providers that are missing API keys after checking all sources.
        This replaces the simple validation with comprehensive checking.
        """
        missing = []
        required_providers = self.get_required_api_keys()
        
        for provider in required_providers:
            if not self.has_api_key_for_provider(provider, settings):
                missing.append(provider)
        
        return missing

# GET and POST models for API remain the same
class GETMultiAgentConfig(BaseModel):
    """Response model for GET /api/agent-config"""
    configuration_mode: str
    unified_provider: str
    unified_model: str
    unified_api_key: Optional[str]  # Will contain actual value or None
    unified_base_url: Optional[str]
    unified_reasoning_effort: Optional[str]
    agent_configs: Dict[str, dict]
    provider_api_keys: Dict[str, Optional[str]]  # Will contain actual values
    
class POSTMultiAgentConfig(BaseModel):
    """Request model for POST /api/agent-config"""
    configuration_mode: Optional[str] = None
    unified_provider: Optional[str] = None
    unified_model: Optional[str] = None
    unified_api_key: Optional[str] = None
    unified_base_url: Optional[str] = None
    unified_reasoning_effort: Optional[str] = None
    agent_configs: Optional[Dict[str, dict]] = None
    provider_api_keys: Optional[Dict[str, Optional[str]]] = None