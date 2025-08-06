# Path: openhands/server/agent_config.py
# New file for agent configuration models

from typing import Dict, List, Optional, Literal
from pydantic import BaseModel, Field, SecretStr

# Define available agents in the system
AVAILABLE_AGENTS = ["Kooder", "Executor", "Designer", "General_Executor"]

# Agent roles and descriptions
AGENT_METADATA = {
    "Kooder": {
        "role": "Main Orchestrator",
        "icon_letter": "K",
        "is_main": True,
        "recommended_model": "claude-3-opus-20240229",
        "color_gradient": "from-blue-600 to-blue-800"
    },
    "Executor": {
        "role": "Task Execution", 
        "icon_letter": "E",
        "is_main": False,
        "recommended_model": "gpt-4o",
        "color_gradient": "from-green-600 to-green-800"
    },
    "Designer": {
        "role": "UI/UX Design",
        "icon_letter": "D", 
        "is_main": False,
        "recommended_model": "claude-3-opus-20240229",
        "color_gradient": "from-orange-600 to-orange-800"
    },
    "General_Executor": {
        "role": "General Tasks",
        "icon_letter": "G",
        "is_main": False,
        "recommended_model": "claude-3-haiku-20240307",
        "color_gradient": "from-pink-600 to-pink-800"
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
    
    class Config:
        json_encoders = {
            SecretStr: lambda v: v.get_secret_value() if v else None
        }

class MultiAgentConfig(BaseModel):
    """Configuration for multi-agent system"""
    configuration_mode: Literal["unified", "individual"] = Field(
        default="unified",
        description="Configuration mode: unified (all agents use same model) or individual"
    )
    
    # Global/unified settings (used when configuration_mode is "unified")
    unified_provider: str = Field(default="anthropic", description="Default provider for all agents")
    unified_model: str = Field(default="claude-3-5-sonnet-20241022", description="Default model for all agents")
    unified_api_key: Optional[SecretStr] = Field(default=None, description="Default API key")
    unified_base_url: Optional[str] = Field(default=None, description="Default base URL")
    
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
                use_default=True
            )
        return self.agent_configs[agent_name]
    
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
    
    def estimate_cost_per_1k_tokens(self) -> str:
        """Estimate cost per 1K tokens based on selected models"""
        # Simplified cost estimation - you can make this more sophisticated
        cost_map = {
            "claude-3-opus-20240229": 0.015,
            "claude-3-5-sonnet-20241022": 0.003,
            "claude-3-haiku-20240307": 0.00025,
            "gpt-4o": 0.005,
            "gpt-4-turbo": 0.01,
            "gpt-3.5-turbo": 0.0005,
            "gemini-pro-1.5": 0.00125,
            "gemini-pro": 0.0005,
            "gemini-flash": 0.00015
        }
        
        total_cost = 0
        model_count = 0
        
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            model_name = config.model.split('/')[-1] if '/' in config.model else config.model
            cost = cost_map.get(model_name, 0.002)  # Default cost if model not in map
            total_cost += cost
            model_count += 1
        
        avg_cost = total_cost / model_count if model_count > 0 else 0
        return f"~${avg_cost:.2f}"

# GET and POST models for API
class GETMultiAgentConfig(BaseModel):
    """Response model for GET /api/agent-config"""
    configuration_mode: str
    unified_provider: str
    unified_model: str
    unified_api_key: Optional[str]  # Masked
    unified_base_url: Optional[str]
    agent_configs: Dict[str, dict]
    provider_api_keys: Dict[str, Optional[str]]  # Masked
    
class POSTMultiAgentConfig(BaseModel):
    """Request model for POST /api/agent-config"""
    configuration_mode: Optional[str] = None
    unified_provider: Optional[str] = None
    unified_model: Optional[str] = None
    unified_api_key: Optional[str] = None
    unified_base_url: Optional[str] = None
    agent_configs: Optional[Dict[str, dict]] = None
    provider_api_keys: Optional[Dict[str, str]] = None