"""
Unified API Key Management System

This module provides centralized API key resolution across different configuration sources:
1. Unified configuration (unified_api_key)
2. Individual agent configurations (agent_configs[agent].api_key)
3. Provider API keys dictionary (provider_api_keys[provider])
4. Settings model (llm_api_key)

The system automatically retrieves and falls back between these sources to ensure
API keys set in one configuration are accessible from another.
"""

from __future__ import annotations

from typing import Dict, Optional, Union, TYPE_CHECKING
from pydantic import SecretStr
from openhands.core.logger import openhands_logger as logger

if TYPE_CHECKING:
    from openhands.server.agent_config import MultiAgentConfig
    from openhands.server.settings import Settings


class APIKeyManager:
    """
    Centralized API key manager that provides unified access to API keys
    across different configuration sources.
    """
    
    def __init__(self):
        self.cached_keys: Dict[str, SecretStr] = {}
    
    def resolve_api_key_for_provider(
        self,
        provider: str,
        multi_agent_config: Optional[MultiAgentConfig] = None,
        settings: Optional[Settings] = None,
        agent_name: Optional[str] = None
    ) -> Optional[SecretStr]:
        """
        Resolve API key for a provider from multiple sources with fallback hierarchy.
        
        Priority order:
        1. If agent_name provided, check individual agent config API key
        2. Check unified configuration API key if provider matches
        3. Check provider_api_keys dictionary
        4. Check Settings model llm_api_key if provider matches
        
        Args:
            provider: The provider name (e.g., "anthropic", "openai", "google")
            multi_agent_config: Multi-agent configuration object
            settings: Settings object
            agent_name: Specific agent name for individual config lookup
            
        Returns:
            SecretStr API key or None if not found
        """
        logger.debug(f"Resolving API key for provider='{provider}', agent='{agent_name}'")
        
        # 1. Check individual agent config if agent_name provided
        if agent_name and multi_agent_config:
            agent_config = multi_agent_config.get_agent_config(agent_name)
            if agent_config and agent_config.api_key and agent_config.provider == provider:
                logger.debug(f"Found API key in individual agent config for {agent_name}/{provider}")
                return agent_config.api_key
        
        # 2. Check unified configuration if provider matches
        if multi_agent_config and multi_agent_config.unified_api_key and multi_agent_config.unified_provider == provider:
            logger.debug(f"Found API key in unified configuration for provider {provider}")
            return multi_agent_config.unified_api_key
        
        # 3. Check provider_api_keys dictionary
        if multi_agent_config and provider in multi_agent_config.provider_api_keys:
            api_key = multi_agent_config.provider_api_keys[provider]
            if api_key:
                logger.debug(f"Found API key in provider_api_keys for provider {provider}")
                return api_key
        
        # 4. Check Settings model llm_api_key if provider matches current LLM model
        if settings and settings.llm_api_key and settings.llm_model:
            # Extract provider from model name if possible
            model_provider = self._extract_provider_from_model(settings.llm_model)
            if model_provider == provider:
                logger.debug(f"Found API key in Settings for provider {provider}")
                return settings.llm_api_key
        
        logger.debug(f"No API key found for provider {provider}")
        return None
    
    def resolve_api_key_for_agent(
        self,
        agent_name: str,
        multi_agent_config: Optional[MultiAgentConfig] = None,
        settings: Optional[Settings] = None
    ) -> Optional[SecretStr]:
        """
        Resolve API key for a specific agent by determining its provider first.
        
        Args:
            agent_name: Name of the agent
            multi_agent_config: Multi-agent configuration object
            settings: Settings object
            
        Returns:
            SecretStr API key or None if not found
        """
        if not multi_agent_config:
            return None
            
        # Get agent configuration to determine its provider
        agent_config = multi_agent_config.get_agent_config(agent_name)
        if not agent_config:
            return None
            
        # Use the agent's specific provider to resolve the key
        return self.resolve_api_key_for_provider(
            provider=agent_config.provider,
            multi_agent_config=multi_agent_config,
            settings=settings,
            agent_name=agent_name
        )
    
    def set_api_key_for_provider(
        self,
        provider: str,
        api_key: Union[str, SecretStr],
        multi_agent_config: MultiAgentConfig,
        target: str = "provider_keys"
    ) -> None:
        """
        Set API key for a provider in the appropriate location.
        
        Args:
            provider: The provider name
            api_key: The API key value
            multi_agent_config: Multi-agent configuration object
            target: Where to store the key ("provider_keys", "unified", or "individual")
        """
        secret_key = SecretStr(api_key) if isinstance(api_key, str) else api_key
        
        if target == "unified" and multi_agent_config.unified_provider == provider:
            multi_agent_config.unified_api_key = secret_key
            logger.debug(f"Set API key in unified configuration for provider {provider}")
        elif target == "provider_keys":
            multi_agent_config.provider_api_keys[provider] = secret_key
            logger.debug(f"Set API key in provider_api_keys for provider {provider}")
        else:
            logger.warning(f"Invalid target '{target}' for setting API key")
    
    def get_effective_config_for_agent(
        self,
        agent_name: str,
        multi_agent_config: MultiAgentConfig,
        settings: Optional[Settings] = None
    ) -> Dict[str, any]:
        """
        Get the effective configuration for an agent with resolved API key.
        
        Args:
            agent_name: Name of the agent
            multi_agent_config: Multi-agent configuration object
            settings: Settings object
            
        Returns:
            Dictionary with effective configuration including resolved API key
        """
        agent_config = multi_agent_config.get_agent_config(agent_name)
        if not agent_config:
            return {}
        
        # Resolve API key using the unified system
        resolved_api_key = self.resolve_api_key_for_agent(
            agent_name=agent_name,
            multi_agent_config=multi_agent_config,
            settings=settings
        )
        
        return {
            "agent_name": agent_config.agent_name,
            "provider": agent_config.provider,
            "model": agent_config.model,
            "api_key": resolved_api_key,
            "base_url": agent_config.base_url,
            "use_default": agent_config.use_default,
            "reasoning_effort": agent_config.reasoning_effort,
            "api_key_source": self._determine_api_key_source(
                agent_name, agent_config.provider, multi_agent_config, settings, resolved_api_key
            )
        }
    
    def sync_api_keys_across_configs(
        self,
        multi_agent_config: MultiAgentConfig,
        settings: Optional[Settings] = None
    ) -> None:
        """
        Synchronize API keys across different configuration sources.
        This ensures that keys set in one place are available in others where appropriate.
        
        Args:
            multi_agent_config: Multi-agent configuration object
            settings: Settings object
        """
        logger.debug("Starting API key synchronization across configurations")
        
        # Collect all providers in use
        providers_in_use = set()
        
        # Add unified provider
        providers_in_use.add(multi_agent_config.unified_provider)
        
        # Add providers from individual agent configs
        for agent_name in multi_agent_config.agent_configs:
            agent_config = multi_agent_config.agent_configs[agent_name]
            providers_in_use.add(agent_config.provider)
        
        # For each provider, check if we can find an API key and propagate it
        for provider in providers_in_use:
            # First check individual agent configs for this provider
            found_key = None
            for agent_name in multi_agent_config.agent_configs:
                agent_config = multi_agent_config.agent_configs[agent_name]
                if agent_config.provider == provider and agent_config.api_key:
                    found_key = agent_config.api_key
                    break
            
            # Then try the unified resolution
            if not found_key:
                found_key = self.resolve_api_key_for_provider(
                    provider=provider,
                    multi_agent_config=multi_agent_config,
                    settings=settings
                )
            
            if found_key:
                # Ensure the key exists in provider_api_keys for easy access
                if provider not in multi_agent_config.provider_api_keys or not multi_agent_config.provider_api_keys[provider]:
                    multi_agent_config.provider_api_keys[provider] = found_key
                    logger.debug(f"Propagated API key to provider_api_keys for {provider}")
        
        logger.debug("Completed API key synchronization")
    
    def _extract_provider_from_model(self, model: str) -> Optional[str]:
        """
        Extract provider name from model string.
        
        Args:
            model: Model identifier (e.g., "anthropic/claude-3-sonnet", "openai/gpt-4")
            
        Returns:
            Provider name or None if not extractable
        """
        if not model:
            return None
            
        # Handle common model naming patterns
        if "/" in model:
            return model.split("/")[0]
        
        # Handle some specific cases
        if model.startswith("claude"):
            return "anthropic"
        elif model.startswith("gpt") or model.startswith("o1"):
            return "openai"
        elif model.startswith("gemini") or model.startswith("palm"):
            return "google"
        
        # Default fallback - try to extract first part before any special characters
        parts = model.split("-")
        if parts:
            return parts[0].lower()
            
        return None
    
    def _determine_api_key_source(
        self,
        agent_name: str,
        provider: str,
        multi_agent_config: MultiAgentConfig,
        settings: Optional[Settings],
        resolved_key: Optional[SecretStr]
    ) -> str:
        """
        Determine where the API key was resolved from for debugging/display purposes.
        
        Returns:
            String indicating the source of the API key
        """
        if not resolved_key:
            return "none"
            
        # Check in order of priority
        agent_config = multi_agent_config.get_agent_config(agent_name)
        if agent_config and agent_config.api_key and agent_config.provider == provider:
            return "individual_agent"
            
        if multi_agent_config.unified_api_key and multi_agent_config.unified_provider == provider:
            return "unified_config"
            
        if provider in multi_agent_config.provider_api_keys and multi_agent_config.provider_api_keys[provider]:
            return "provider_keys"
            
        if settings and settings.llm_api_key:
            model_provider = self._extract_provider_from_model(settings.llm_model or "")
            if model_provider == provider:
                return "settings_llm"
        
        return "unknown"


# Global instance for easy access
api_key_manager = APIKeyManager()