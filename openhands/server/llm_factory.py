# Path: openhands/server/llm_factory.py
"""
LLM Factory for managing dynamic LLM configurations based on user type and settings.
Handles both paid users (system-provided models) and free users (user-provided API keys).
"""

from decimal import Decimal
from typing import Dict, Optional, Any
from pydantic import SecretStr

from openhands.core.config import LLMConfig
from openhands.core.logger import openhands_logger as logger
from openhands.storage.billing_store import get_billing_store
from openhands.storage.settings.supabase_settings_store import SupabaseSettingsStore

# Provider-specific configurations
PROVIDER_CONFIGS = {
    "anthropic": {
        "base_url": None,
        "api_version": None,
        "custom_llm_provider": None,
    },
    "openai": {
        "base_url": None,
        "api_version": None,
        "custom_llm_provider": None,
    },
    "google": {  # This is VertixAI (Google)
        "base_url": None,
        "api_version": None,
        "custom_llm_provider": "gemini",
    },
    # "moonshot": {
    #     "base_url": "https://api.moonshot.ai/v1",
    #     "api_version": None,
    #     "custom_llm_provider": None,
    # },
    # "qwen": {
    #     "base_url": "https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
    #     "api_version": None,
    #     "custom_llm_provider": "dashscope",
    # },
    # "mistral": {
    #     "base_url": None,
    #     "api_version": None,
    #     "custom_llm_provider": None,
    # },
    "custom": {
        "base_url": None,  # User must provide
        "api_version": None,
        "custom_llm_provider": None,
    },
}

# Minimum credit balance to be considered a paid user (in USD)
MINIMUM_CREDIT_BALANCE = Decimal("0.50")  # $0.50 minimum to use system models

class LLMFactory:
    """Factory for creating LLM configurations based on user type and settings."""
    
    @staticmethod
    async def is_paid_user(user_id: str) -> bool:
        """
        Determine if user is paid based on credit balance.
        
        Args:
            user_id: The user's ID
            
        Returns:
            True if user has sufficient credits, False otherwise
        """
        try:
            billing_store = get_billing_store()
            balance = await billing_store.get_user_balance(user_id)
            
            # User is considered "paid" if they have credits above minimum threshold
            is_paid = balance >= MINIMUM_CREDIT_BALANCE
            
            logger.debug(
                f"User {user_id} paid status check: balance=${balance}, "
                f"is_paid={is_paid} (minimum=${MINIMUM_CREDIT_BALANCE})"
            )
            
            return is_paid
            
        except Exception as e:
            logger.error(f"Error checking paid status for user {user_id}: {e}")
            # Default to free user on error
            return False
    
    @staticmethod
    async def get_llm_configs_for_session(
        user_id: str,
        config: Any,  # AppConfig from shared.py
        force_user_config: bool = False  # For testing
    ) -> Dict[str, LLMConfig]:
        """
        Get appropriate LLM configurations for a session based on user type.
        
        Args:
            user_id: The user's ID
            config: AppConfig instance with system LLM configurations
            force_user_config: Force use of user configuration (for testing)
            
        Returns:
            Dictionary mapping agent names to LLMConfig instances
        """
        # Check if user is paid
        is_paid = False if force_user_config else await LLMFactory.is_paid_user(user_id)
        
        if is_paid:
            logger.debug(f"User {user_id} is paid - using system-provided models")
            return LLMFactory._get_system_llm_configs(config)
        else:
            logger.debug(f"User {user_id} is free - using user-provided configurations")
            return await LLMFactory._get_user_llm_configs(user_id, config)
    
    @staticmethod
    def _get_system_llm_configs(config: Any) -> Dict[str, LLMConfig]:
        """
        Get system-provided LLM configurations for paid users.
        Uses the hardcoded configurations from shared.py.
        
        Args:
            config: AppConfig instance with system LLM configurations
            
        Returns:
            Dictionary mapping agent names to system LLMConfig instances
        """
        llm_configs = {}
        
        # Map agents to their system-provided LLMs
        # These are the hardcoded configs from shared.py
        agent_to_system_llm = {
            "KooderAgent": "anthropic_model",  # o3-2025-04-16
            "ExecutorAgent": "anthropic_model",  # kimi-k2-0711-preview
            "Designer": "anthropic_model",  # qwen3-coder-plus
            "CodeSeekerAgent": "anthropic_model",
            "ReviewerAgent": "anthropic_model",
        }
        
        for agent_name, llm_key in agent_to_system_llm.items():
            if llm_key in config.llms:
                llm_configs[agent_name] = config.llms[llm_key]
                logger.debug(f"Assigned system LLM '{llm_key}' to agent '{agent_name}'")
            else:
                logger.warning(f"System LLM '{llm_key}' not found for agent '{agent_name}'")
                # Fallback to default LLM if specific one not found
                llm_configs[agent_name] = config.get_llm_config()
        
        return llm_configs
    
    @staticmethod
    async def _get_user_llm_configs(user_id: str, config: Any) -> Dict[str, LLMConfig]:
        """
        Get user-provided LLM configurations for free users.
        Loads from user's multi_agent_config settings.
        
        Args:
            user_id: The user's ID
            config: AppConfig instance (for fallback)
            
        Returns:
            Dictionary mapping agent names to user-configured LLMConfig instances
        """
        llm_configs = {}
        
        try:
            # Load user's settings
            from openhands.server.shared import get_supabase
            
            supabase_client = await get_supabase()
            if not supabase_client:
                logger.error("Cannot load user settings - Supabase client not available")
                return LLMFactory._get_fallback_configs(config)
            
            settings_store = SupabaseSettingsStore(supabase_client, user_id)
            raw_settings = await settings_store.get_raw_settings()
            
            if not raw_settings or "multi_agent_config" not in raw_settings:
                logger.warning(f"No multi_agent_config found for user {user_id}")
                return LLMFactory._get_fallback_configs(config)
            
            multi_agent_config = raw_settings["multi_agent_config"]
            
            # Process each agent's configuration
            agent_configs = multi_agent_config.get("agent_configs", {})
            configuration_mode = multi_agent_config.get("configuration_mode", "unified")
            
            # Get unified settings
            unified_provider = multi_agent_config.get("unified_provider", "anthropic")
            unified_model = multi_agent_config.get("unified_model", "claude-sonnet-4-20250514")
            unified_base_url = multi_agent_config.get("unified_base_url")
            
            # Get provider API keys
            provider_api_keys = multi_agent_config.get("provider_api_keys", {})

            # ===== DEBUG: settings snapshot (redacted) =====
            mask = lambda s: (s[:4] + "..." + s[-4:]) if isinstance(s, str) and len(s) > 8 else ("<none>" if not s else s[:4]+"...")
            try:
                logger.debug(
                    f"🔐settings_loaded providers={list(provider_api_keys.keys())} "
                    f"unified_provider={unified_provider} unified_model={unified_model}"
                )
            except Exception:
                pass
            
            # Process each agent
            for agent_name in ["KooderAgent", "ExecutorAgent", "Designer", "CodeSeekerAgent", "ReviewerAgent"]:
                # Map frontend agent names to backend names
                if agent_name == "KooderAgent":
                    frontend_name = "Kooder"
                elif agent_name == "ExecutorAgent":
                    frontend_name = "Executor"
                elif agent_name == "CodeSeekerAgent":
                    frontend_name = "CodeSeeker"
                elif agent_name == "ReviewerAgent":
                    frontend_name = "Reviewer"
                else:
                    frontend_name = agent_name
                
                agent_config = agent_configs.get(frontend_name, {})
                
                # Determine which configuration to use
                # IMPORTANT: Check the agent's use_default flag first
                # Even if configuration_mode is "unified", agents with use_default=False 
                # should use their individual configuration
                use_default = agent_config.get("use_default", True)
                
                if use_default:
                    # Use unified configuration (keys come from provider_api_keys in the simplified design)
                    provider = unified_provider
                    model = unified_model
                    api_key = provider_api_keys.get(provider)
                    base_url = unified_base_url
                else:
                    # Use individual configuration
                    provider = agent_config.get("provider", "anthropic")
                    model = agent_config.get("model", "claude-sonnet-4-20250514")
                    
                    # Smart API key resolution - prioritize provider keys for consistency
                    agent_api_key = agent_config.get("api_key")
                    provider_api_key = provider_api_keys.get(provider)
                    
                    # Use provider key if available, unless agent has a different specific key
                    if provider_api_key and (not agent_api_key or agent_api_key == provider_api_key):
                        api_key = provider_api_key
                    else:
                        api_key = agent_api_key or provider_api_key
                    
                    base_url = agent_config.get("base_url")

                # ===== DEBUG: per-agent resolution summary (redacted) =====
                try:
                    logger.debug(
                        f"🔑llm_factory_keys mode={configuration_mode} agent={agent_name} "
                        f"provider={provider} model={model} "
                        f"key_from_provider={'yes' if bool(provider_api_keys.get(provider)) else 'no'} "
                        f"key_present={'yes' if bool(api_key) else 'no'} "
                        f"key_suffix={mask(api_key)}"
                    )
                except Exception:
                    pass
                
                # Create LLM configuration
                llm_config = LLMFactory._create_provider_llm_config(
                    provider=provider,
                    model=model,
                    api_key=api_key,
                    base_url=base_url
                )
                
                if llm_config:
                    llm_configs[agent_name] = llm_config
                    logger.debug(
                        f"Created LLM config for agent '{agent_name}': "
                        f"model={model}, provider={provider}"
                    )
                else:
                    logger.warning(
                        f"Failed to create LLM config for agent '{agent_name}' - "
                        f"missing API key for provider '{provider}'"
                    )
                    # Use fallback for this agent
                    llm_configs[agent_name] = config.get_llm_config()
            
            return llm_configs
            
        except Exception as e:
            logger.error(f"Error loading user LLM configs: {e}", exc_info=True)
            return LLMFactory._get_fallback_configs(config)
    
    @staticmethod
    def _create_provider_llm_config(
        provider: str,
        model: str,
        api_key: Optional[str],
        base_url: Optional[str] = None
    ) -> Optional[LLMConfig]:
        """
        Create an LLMConfig for a specific provider.
        
        Args:
            provider: The LLM provider name
            model: The model identifier
            api_key: The API key for the provider
            base_url: Optional custom base URL
            
        Returns:
            LLMConfig instance or None if API key is missing
        """
        if not api_key and provider != "custom":
            logger.warning(f"No API key provided for provider '{provider}'")
            return None
        
        # Get provider-specific configuration
        provider_config = PROVIDER_CONFIGS.get(provider, {})
        
        # Handle special model prefixes
        if provider == "google" and not model.startswith("gemini/"):
            model = f"gemini/{model}"
        elif provider == "moonshot" and not model.startswith("moonshot/"):
            model = f"moonshot/{model}"
        elif provider == "qwen" and not model.startswith("dashscope/"):
            model = f"dashscope/{model}"
        
        # Create LLMConfig
        llm_config = LLMConfig(
            model=model,
            api_key=SecretStr(api_key) if api_key else None,
            base_url=base_url or provider_config.get("base_url"),
            api_version=provider_config.get("api_version"),
            custom_llm_provider=provider_config.get("custom_llm_provider"),
            temperature=1.0,  # Default temperature
            reasoning_effort='high',
        )
        # GPT-5 models removed per user request
        # if model.startswith("gpt-5"):
        #     llm_config.native_tool_calling = True
        # Apply provider-specific settings
        if provider == "mistral":
            llm_config.temperature = 0.7  # Mistral works better with lower temperature
        elif provider == "google":
            llm_config.temperature = 0.8  # Gemini default
        
        return llm_config
    
    @staticmethod
    def _get_fallback_configs(config: Any) -> Dict[str, LLMConfig]:
        """
        Get fallback configurations when user config is not available.
        Uses the default LLM from AppConfig.
        
        Args:
            config: AppConfig instance
            
        Returns:
            Dictionary with all agents using the default LLM
        """
        default_llm = config.get_llm_config()
        
        return {
            "KooderAgent": default_llm,
            "ExecutorAgent": default_llm,
            "Designer": default_llm,
            "CodeSeekerAgent": default_llm,
            "ReviewerAgent": default_llm,
        }
    
    @staticmethod
    async def deduct_credits_for_usage(
        user_id: str,
        usage_amount: Decimal,
        description: str = "LLM usage"
    ) -> bool:
        """
        Deduct credits from user's balance for LLM usage.
        
        Args:
            user_id: The user's ID
            usage_amount: Amount to deduct in USD
            description: Description of the usage
            
        Returns:
            True if deduction successful, False if insufficient balance
        """
        try:
            billing_store = get_billing_store()
            
            # Check if user has sufficient balance
            balance = await billing_store.get_user_balance(user_id)
            if balance < usage_amount:
                logger.warning(
                    f"Insufficient balance for user {user_id}: "
                    f"balance=${balance}, required=${usage_amount}"
                )
                return False
            
            # Deduct credits
            success = await billing_store.deduct_credits(
                user_id=user_id,
                amount=usage_amount,
                description=description,
                metadata={"type": "llm_usage"}
            )
            
            if success:
                logger.debug(f"Deducted ${usage_amount} from user {user_id} for {description}")
            
            return success
            
        except Exception as e:
            logger.error(f"Error deducting credits for user {user_id}: {e}")
            return False