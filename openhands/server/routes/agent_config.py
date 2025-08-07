# Path: openhands/server/routes/agent_config.py
# Final fixed version with proper storage

from fastapi import APIRouter, Request, status, Depends, HTTPException
from pydantic import SecretStr, ValidationError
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

app = APIRouter(prefix='/api')

@app.get('/agent-config')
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
            logger.debug(f"GET: Found stored multi_agent_config with unified_api_key: {'set' if config_data.get('unified_api_key') else 'not set'}")
            multi_agent_config = MultiAgentConfig(**config_data)
        else:
            logger.debug("GET: No stored config, using defaults")
            multi_agent_config = MultiAgentConfig()
        
        # Convert to GET model - EXPOSE ACTUAL API KEYS (not masked)
        response_data = {
            "configuration_mode": multi_agent_config.configuration_mode,
            "unified_provider": multi_agent_config.unified_provider,
            "unified_model": multi_agent_config.unified_model,
            # Return actual API key value, not masked
            "unified_api_key": multi_agent_config.unified_api_key.get_secret_value() if multi_agent_config.unified_api_key else None,
            "unified_base_url": multi_agent_config.unified_base_url,
            "agent_configs": {},
            "provider_api_keys": {}
        }
        
        # Log what we're returning
        logger.debug(f"GET: Returning unified_api_key: {'set' if response_data['unified_api_key'] else 'not set'}")
        
        # Process agent configs - ensure agentName is included
        for agent in AVAILABLE_AGENTS:
            agent_config = multi_agent_config.get_agent_config(agent)
            response_data["agent_configs"][agent] = {
                "agent_name": agent,  # Ensure agent_name is set
                "provider": agent_config.provider,
                "model": agent_config.model,
                # Return actual API key value, not masked
                "api_key": agent_config.api_key.get_secret_value() if agent_config.api_key else None,
                "base_url": agent_config.base_url,
                "use_default": agent_config.use_default
            }
        
        # Process provider API keys - return actual values
        for provider, key in multi_agent_config.provider_api_keys.items():
            # Return actual API key value, not masked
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

@app.post('/agent-config', status_code=status.HTTP_200_OK)
async def update_agent_config(
    config_update: POSTMultiAgentConfig,
    user_id: str = Depends(require_user)
) -> dict[str, str]:
    """Update multi-agent configuration for the current user."""
    
    logger.info(f"POST /api/agent-config called for user: {user_id}")
    
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Log what we received (mask sensitive data for logs)
        logger.debug(f"Received unified_api_key: {'***' + config_update.unified_api_key[-4:] if config_update.unified_api_key and len(config_update.unified_api_key) > 4 else config_update.unified_api_key}")
        logger.debug(f"Received unified_model: {config_update.unified_model}")
        logger.debug(f"Received configuration_mode: {config_update.configuration_mode}")
        
        # Use existing settings store
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        
        # Get existing config
        try:
            raw_settings = await settings_store.get_raw_settings()
        except (NotImplementedError, AttributeError):
            raw_settings = {}
        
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
                logger.debug("Clearing API key")
            else:
                multi_agent_config.unified_api_key = SecretStr(config_update.unified_api_key)
                logger.debug(f"Setting new API key (last 4 chars: ...{config_update.unified_api_key[-4:] if len(config_update.unified_api_key) > 4 else '****'})")
                
        if config_update.unified_base_url is not None:
            multi_agent_config.unified_base_url = config_update.unified_base_url
        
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
                        use_default=agent_data.get("use_default", True)
                    )
                    multi_agent_config.set_agent_config(agent_name, agent_config)
        
        # Update provider API keys
        if config_update.provider_api_keys:
            for provider, key in config_update.provider_api_keys.items():
                if key == "" or key is None:
                    multi_agent_config.provider_api_keys[provider] = None
                elif key:
                    multi_agent_config.provider_api_keys[provider] = SecretStr(key)
        
        # CRITICAL FIX: Manually extract SecretStr values for storage
        config_dict = {}
        
        # Basic fields
        config_dict['configuration_mode'] = multi_agent_config.configuration_mode
        config_dict['unified_provider'] = multi_agent_config.unified_provider
        config_dict['unified_model'] = multi_agent_config.unified_model
        config_dict['unified_base_url'] = multi_agent_config.unified_base_url
        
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
                'use_default': agent_config.use_default
            }
        
        # Extract provider API keys
        config_dict['provider_api_keys'] = {}
        for provider, key in multi_agent_config.provider_api_keys.items():
            if key:
                config_dict['provider_api_keys'][provider] = key.get_secret_value()
            else:
                config_dict['provider_api_keys'][provider] = None
        
        # Log what we're about to save (without exposing actual keys)
        logger.debug(f"Saving config with unified_api_key: {'set' if config_dict.get('unified_api_key') else 'not set'}")
        logger.debug(f"Saving config with unified_model: {config_dict.get('unified_model')}")
        
        # Try to use update_agent_config if available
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
        
        # Verify it was saved
        try:
            verify_raw = await settings_store.get_raw_settings()
            if verify_raw and "multi_agent_config" in verify_raw:
                saved_config = verify_raw["multi_agent_config"]
                logger.info(f"Verification: Config saved with unified_api_key: {'set' if saved_config.get('unified_api_key') else 'not set'}")
                logger.info(f"Verification: Config saved with unified_model: {saved_config.get('unified_model')}")
                
                # Check if API keys are actually saved (not masked)
                if saved_config.get('unified_api_key') == "**********":
                    logger.error("WARNING: API key was saved as masked value!")
            else:
                logger.warning("Verification: multi_agent_config not found in saved data!")
        except Exception as e:
            logger.warning(f"Could not verify save: {e}")
        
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

@app.get('/agent-metadata')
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