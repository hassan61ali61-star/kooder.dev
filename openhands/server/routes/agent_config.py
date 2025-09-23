# Path: openhands/server/routes/agent_config.py
# Fixed with proper route registration

from fastapi import APIRouter, Request, status, Depends, HTTPException
from pydantic import SecretStr, ValidationError
from typing import List, Dict
import json

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user
from openhands.server.agent_config import (
    MultiAgentConfig, 
    AgentModelConfig,
    GETMultiAgentConfig,
    POSTMultiAgentConfig,
    AVAILABLE_AGENTS,
    AGENT_METADATA
)
from openhands.server.shared import SettingsStoreImpl, config
from openhands.core.config.api_key_manager import api_key_manager

app = APIRouter(prefix='/api')

def validate_api_keys(config: MultiAgentConfig, settings = None) -> List[str]:
    """
    Enhanced validation: Check which API keys are missing using the unified key manager.
    This checks all possible sources for API keys.
    Returns list of providers that need API keys.
    """
    return config.get_missing_api_keys(settings)

@app.get('/agent-config')  # Remove duplicate /api prefix
async def get_agent_config(
    user_id: str = Depends(require_user)
) -> GETMultiAgentConfig:
    """Get multi-agent configuration for the current user."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Use existing settings store
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        
        # Try to get raw settings
        try:
            raw_settings = await settings_store.get_raw_settings()
            logger.debug(f"GET: raw_settings keys: {list(raw_settings.keys()) if raw_settings else 'None'}")
        except (NotImplementedError, AttributeError):
            logger.info("get_raw_settings not implemented, using defaults")
            raw_settings = {}
        
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            logger.debug(f"GET: Found stored multi_agent_config")
            multi_agent_config = MultiAgentConfig(**config_data)
        else:
            logger.debug("GET: No stored config, using defaults")
            multi_agent_config = MultiAgentConfig()
        
        # Get user settings for unified key resolution
        user_settings = await settings_store.load()
        
        # Synchronize API keys across configurations before returning
        multi_agent_config.sync_api_keys_across_configurations(user_settings)
        
        # Convert to GET model - expose resolved API keys from all sources
        response_data = {
            "configuration_mode": multi_agent_config.configuration_mode,
            "unified_provider": multi_agent_config.unified_provider,
            "unified_model": multi_agent_config.unified_model,
            "unified_api_key": multi_agent_config.unified_api_key.get_secret_value() if multi_agent_config.unified_api_key else None,
            "unified_base_url": multi_agent_config.unified_base_url,
            "unified_reasoning_effort": multi_agent_config.unified_reasoning_effort,
            "agent_configs": {},
            "provider_api_keys": {}
        }
        
        # Process agent configs - get effective configurations with resolved API keys
        for agent in AVAILABLE_AGENTS:
            effective_config = multi_agent_config.get_effective_configuration_for_agent(agent, user_settings)
            response_data["agent_configs"][agent] = {
                "agent_name": agent,
                "provider": effective_config.get("provider", "anthropic"),
                "model": effective_config.get("model", "claude-sonnet-4-20250514"),
                "api_key": effective_config["api_key"].get_secret_value() if effective_config.get("api_key") else None,
                "base_url": effective_config.get("base_url"),
                "use_default": effective_config.get("use_default", True),
                "reasoning_effort": effective_config.get("reasoning_effort"),
                "api_key_source": effective_config.get("api_key_source", "none")  # Debug info
            }
        
        # Process provider API keys - return actual values
        for provider, key in multi_agent_config.provider_api_keys.items():
            response_data["provider_api_keys"][provider] = key.get_secret_value() if key else None
        
        return GETMultiAgentConfig(**response_data)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error loading agent configuration: {e}", exc_info=True)
        # Return default config on error with proper agent_name fields
        default_config = MultiAgentConfig()
        default_agent_configs = {}
        for agent in AVAILABLE_AGENTS:
            default_agent_configs[agent] = {
                "agent_name": agent,
                "provider": "anthropic",
                "model": AGENT_METADATA[agent]["recommended_model"],
                "api_key": None,
                "base_url": None,
                "use_default": True
            }
        return GETMultiAgentConfig(
            configuration_mode=default_config.configuration_mode,
            unified_provider=default_config.unified_provider,
            unified_model=default_config.unified_model,
            unified_api_key=None,
            unified_base_url=None,
            agent_configs=default_agent_configs,
            provider_api_keys={}
        )

@app.post('/agent-config', status_code=status.HTTP_200_OK)  # Remove duplicate /api prefix
async def update_agent_config(
    config_update: POSTMultiAgentConfig,
    user_id: str = Depends(require_user)
) -> dict[str, str]:
    """Update multi-agent configuration for the current user."""
    
    logger.info(f"POST /api/agent-config called for user: {user_id}")
    
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Use existing settings store
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        
        # Get existing config and user settings
        try:
            raw_settings = await settings_store.get_raw_settings()
        except (NotImplementedError, AttributeError):
            raw_settings = {}
        
        # Get user settings for unified key management
        user_settings = await settings_store.load()
        
        # Initialize or load existing config
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            multi_agent_config = MultiAgentConfig(**config_data)
            logger.debug("Loaded existing multi_agent_config")
        else:
            multi_agent_config = MultiAgentConfig()
            logger.debug("Created new default multi_agent_config")
        
        # Update configuration
        if config_update.configuration_mode is not None:
            multi_agent_config.configuration_mode = config_update.configuration_mode
        
        # Update unified settings
        if config_update.unified_provider is not None:
            multi_agent_config.unified_provider = config_update.unified_provider
        if config_update.unified_model is not None:
            multi_agent_config.unified_model = config_update.unified_model
            
        # Handle API key properly
        if config_update.unified_api_key is not None:
            if config_update.unified_api_key == "":
                multi_agent_config.unified_api_key = None
                logger.debug("Clearing unified API key")
            else:
                multi_agent_config.unified_api_key = SecretStr(config_update.unified_api_key)
                logger.debug(f"Setting new unified API key")
                
        if config_update.unified_base_url is not None:
            multi_agent_config.unified_base_url = config_update.unified_base_url
        
        if config_update.unified_reasoning_effort is not None:
            multi_agent_config.unified_reasoning_effort = config_update.unified_reasoning_effort
        
        # Update agent configs
        if config_update.agent_configs:
            for agent_name, agent_data in config_update.agent_configs.items():
                if agent_name in AVAILABLE_AGENTS:
                    agent_config = AgentModelConfig(
                        agent_name=agent_name,
                        provider=agent_data.get("provider", "anthropic"),
                        model=agent_data.get("model", "claude-sonnet-4-20250514"),
                        api_key=SecretStr(agent_data["api_key"]) if agent_data.get("api_key") else None,
                        base_url=agent_data.get("base_url"),
                        use_default=agent_data.get("use_default", True),
                        reasoning_effort=agent_data.get("reasoning_effort")
                    )
                    multi_agent_config.set_agent_config(agent_name, agent_config)
        
        # Update provider API keys
        if config_update.provider_api_keys:
            for provider, key in config_update.provider_api_keys.items():
                if key == "" or key is None:
                    multi_agent_config.provider_api_keys[provider] = None
                elif key:
                    multi_agent_config.provider_api_keys[provider] = SecretStr(key)
        
        # Enhanced validation: Check for missing API keys using unified system
        missing_keys = validate_api_keys(multi_agent_config, user_settings)
        if missing_keys:
            logger.warning(f"Configuration saved with missing API keys for providers: {missing_keys}")
            # Note: We still save the configuration but warn about missing keys
        else:
            # Synchronize API keys across configurations when no keys are missing
            multi_agent_config.sync_api_keys_across_configurations(user_settings)
        
        # Extract SecretStr values for storage
        config_dict = {}
        
        # Basic fields
        config_dict['configuration_mode'] = multi_agent_config.configuration_mode
        config_dict['unified_provider'] = multi_agent_config.unified_provider
        config_dict['unified_model'] = multi_agent_config.unified_model
        config_dict['unified_base_url'] = multi_agent_config.unified_base_url
        config_dict['unified_reasoning_effort'] = multi_agent_config.unified_reasoning_effort
        
        # Extract unified API key
        if multi_agent_config.unified_api_key:
            config_dict['unified_api_key'] = multi_agent_config.unified_api_key.get_secret_value()
        else:
            config_dict['unified_api_key'] = None
        
        # Extract agent configs with actual API key values
        config_dict['agent_configs'] = {}
        for agent_name, agent_config in multi_agent_config.agent_configs.items():
            config_dict['agent_configs'][agent_name] = {
                'agent_name': agent_config.agent_name,
                'provider': agent_config.provider,
                'model': agent_config.model,
                'api_key': agent_config.api_key.get_secret_value() if agent_config.api_key else None,
                'base_url': agent_config.base_url,
                'use_default': agent_config.use_default,
                'reasoning_effort': agent_config.reasoning_effort
            }
        
        # Extract provider API keys
        config_dict['provider_api_keys'] = {}
        for provider, key in multi_agent_config.provider_api_keys.items():
            if key:
                config_dict['provider_api_keys'][provider] = key.get_secret_value()
            else:
                config_dict['provider_api_keys'][provider] = None
        
        # Save the configuration
        try:
            await settings_store.update_agent_config(config_dict)
            logger.info(f"Successfully updated agent config via update_agent_config")
        except (NotImplementedError, AttributeError):
            logger.info("update_agent_config not available, using fallback")
            
            # Fallback: update raw settings directly
            if not raw_settings:
                raw_settings = {}
            raw_settings["multi_agent_config"] = config_dict
            
            if hasattr(settings_store, 'supabase_client'):
                resp = await (
                    settings_store.supabase_client.table(settings_store.table_name)
                    .upsert(
                        {"user_id": user_id, "settings": raw_settings},
                        on_conflict="user_id"
                    )
                    .execute()
                )
                
                if hasattr(resp, 'error') and resp.error:
                    logger.error(f"Supabase error: {resp.error}")
                    raise RuntimeError(f"Failed to update: {resp.error}")
                    
                logger.info("Successfully updated via Supabase direct")
            else:
                logger.error("No suitable storage method available")
                raise RuntimeError("Storage backend doesn't support agent configuration")
        
        # Return success message with warning if API keys are missing
        if missing_keys:
            return {
                'message': f'Configuration saved. Warning: Missing API keys for {", ".join(missing_keys)}. Agents using these providers will fail.'
            }
        else:
            return {'message': 'Agent configuration updated successfully'}
        
    except ValidationError as e:
        logger.error(f"Validation error: {e.errors()}")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid configuration data: {e.errors()}"
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error updating agent configuration: {str(e)}',
        )

@app.get('/agent-config/validate')  # Remove duplicate /api prefix
async def validate_agent_configuration(
    user_id: str = Depends(require_user)
) -> Dict:
    """
    Validate the current agent configuration.
    Returns whether the configuration is valid and lists any missing API keys.
    """
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Get current configuration and user settings
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        
        try:
            raw_settings = await settings_store.get_raw_settings()
        except (NotImplementedError, AttributeError):
            raw_settings = {}
        
        # Get user settings for unified key resolution
        user_settings = await settings_store.load()
        
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            multi_agent_config = MultiAgentConfig(**config_data)
        else:
            multi_agent_config = MultiAgentConfig()
        
        # Enhanced validation using unified system
        missing_keys = validate_api_keys(multi_agent_config, user_settings)
        
        # Prepare enhanced detailed response with unified key resolution
        providers_status = {}
        required_providers = multi_agent_config.get_required_api_keys()
        
        # Check each provider using the unified system
        for provider in required_providers:
            has_key = multi_agent_config.has_api_key_for_provider(provider, user_settings)
            
            # Find which agents are affected by this provider
            affected_agents = []
            for agent_name in AVAILABLE_AGENTS:
                agent_config = multi_agent_config.get_agent_config(agent_name)
                agent_provider = agent_config.provider if not agent_config.use_default else multi_agent_config.unified_provider
                if agent_provider == provider:
                    affected_agents.append(agent_name)
            
            providers_status[provider] = {
                "required": True,
                "configured": has_key,
                "agents_affected": affected_agents,
                "key_source": None  # We could add key source detection here if needed
            }
        
        return {
            "valid": len(missing_keys) == 0,
            "missing_api_keys": missing_keys,
            "providers_status": providers_status,
            "configuration_mode": multi_agent_config.configuration_mode,
            "message": "Configuration is valid" if len(missing_keys) == 0 else f"Missing API keys for: {', '.join(missing_keys)}"
        }
        
    except Exception as e:
        logger.error(f"Error validating configuration: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error validating agent configuration: {str(e)}',
        )

@app.get('/agent-metadata')  # Remove duplicate /api prefix
async def get_agent_metadata(
    user_id: str = Depends(require_user)
) -> dict:
    """Get metadata about available agents."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    return {
        "agents": AVAILABLE_AGENTS,
        "metadata": AGENT_METADATA
    }