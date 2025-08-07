# Path: openhands/server/routes/agent_config.py
# Fixed route with comprehensive error handling and logging

from fastapi import APIRouter, Request, status, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import SecretStr, ValidationError
import traceback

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
        except (NotImplementedError, AttributeError):
            # Fallback if method doesn't exist
            logger.info("get_raw_settings not implemented, using defaults")
            raw_settings = {}
        
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            multi_agent_config = MultiAgentConfig(**config_data)
        else:
            # Use defaults
            multi_agent_config = MultiAgentConfig()
        
        # Convert to GET model - properly handle SecretStr
        response_data = {
            "configuration_mode": multi_agent_config.configuration_mode,
            "unified_provider": multi_agent_config.unified_provider,
            "unified_model": multi_agent_config.unified_model,
            "unified_api_key": multi_agent_config.unified_api_key.get_secret_value() if multi_agent_config.unified_api_key else None,
            "unified_base_url": multi_agent_config.unified_base_url,
            "agent_configs": {},
            "provider_api_keys": {}
        }
        
        # Process agent configs
        for agent in AVAILABLE_AGENTS:
            agent_config = multi_agent_config.get_agent_config(agent)
            response_data["agent_configs"][agent] = {
                "agent_name": agent_config.agent_name,
                "provider": agent_config.provider,
                "model": agent_config.model,
                "api_key": agent_config.api_key.get_secret_value() if agent_config.api_key else None,
                "base_url": agent_config.base_url,
                "use_default": agent_config.use_default
            }
        
        # Process provider API keys
        for provider, key in multi_agent_config.provider_api_keys.items():
            response_data["provider_api_keys"][provider] = key.get_secret_value() if key else None
        
        return GETMultiAgentConfig(**response_data)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error loading agent configuration: {e}", exc_info=True)
        # Return default config on error
        default_config = MultiAgentConfig()
        return GETMultiAgentConfig(
            configuration_mode=default_config.configuration_mode,
            unified_provider=default_config.unified_provider,
            unified_model=default_config.unified_model,
            unified_api_key=None,
            unified_base_url=None,
            agent_configs={},
            provider_api_keys={}
        )

@app.post('/agent-config', status_code=status.HTTP_200_OK)
async def update_agent_config(
    request: Request,
    config_update: POSTMultiAgentConfig,
    user_id: str = Depends(require_user)
) -> dict[str, str]:
    """Update multi-agent configuration for the current user."""
    logger.info(f"POST /api/agent-config called for user: {user_id}")
    
    if not user_id:
        logger.error("No user_id in update_agent_config")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Log the incoming request data
        logger.debug(f"Received config_update: {config_update.model_dump_json()}")
        
        # Use existing settings store
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        logger.debug(f"Got settings store instance: {type(settings_store)}")
        
        # Get existing config
        try:
            raw_settings = await settings_store.get_raw_settings()
            logger.debug(f"Retrieved raw_settings, has multi_agent_config: {'multi_agent_config' in raw_settings if raw_settings else False}")
        except (NotImplementedError, AttributeError) as e:
            logger.warning(f"get_raw_settings not available: {e}, using empty dict")
            raw_settings = {}
        except Exception as e:
            logger.error(f"Error getting raw settings: {e}", exc_info=True)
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
            logger.debug(f"Updated configuration_mode to: {config_update.configuration_mode}")
        
        # Update unified settings
        if config_update.unified_provider is not None:
            multi_agent_config.unified_provider = config_update.unified_provider
        if config_update.unified_model is not None:
            multi_agent_config.unified_model = config_update.unified_model
        if config_update.unified_api_key is not None:
            if config_update.unified_api_key == "":
                multi_agent_config.unified_api_key = None
            else:
                multi_agent_config.unified_api_key = SecretStr(config_update.unified_api_key)
        if config_update.unified_base_url is not None:
            multi_agent_config.unified_base_url = config_update.unified_base_url
        
        # Update agent configs
        if config_update.agent_configs:
            logger.debug(f"Updating agent configs for {len(config_update.agent_configs)} agents")
            for agent_name, agent_data in config_update.agent_configs.items():
                if agent_name in AVAILABLE_AGENTS:
                    try:
                        agent_config = AgentModelConfig(
                            agent_name=agent_name,
                            provider=agent_data.get("provider", "anthropic"),
                            model=agent_data.get("model", "claude-sonnet-4-20250514"),
                            api_key=SecretStr(agent_data["api_key"]) if agent_data.get("api_key") else None,
                            base_url=agent_data.get("base_url"),
                            use_default=agent_data.get("use_default", True)
                        )
                        multi_agent_config.set_agent_config(agent_name, agent_config)
                        logger.debug(f"Updated config for agent: {agent_name}")
                    except Exception as e:
                        logger.error(f"Error updating agent config for {agent_name}: {e}")
                        raise
        
        # Update provider API keys
        if config_update.provider_api_keys:
            logger.debug(f"Updating provider API keys for {len(config_update.provider_api_keys)} providers")
            for provider, key in config_update.provider_api_keys.items():
                if key == "":
                    multi_agent_config.provider_api_keys[provider] = None
                elif key:
                    multi_agent_config.provider_api_keys[provider] = SecretStr(key)
        
        # Save configuration
        config_dict = multi_agent_config.model_dump(mode='json', context={'expose_secrets': True})
        logger.debug(f"Prepared config_dict for storage with {len(config_dict)} keys")
        
        # Try to use update_agent_config if available
        try:
            await settings_store.update_agent_config(config_dict)
            logger.info(f"Successfully updated agent config for user: {user_id}")
        except (NotImplementedError, AttributeError) as e:
            logger.warning(f"update_agent_config not available ({e}), trying fallback method")
            
            # Fallback: update raw settings directly
            try:
                # Ensure raw_settings is a dict
                if not raw_settings:
                    raw_settings = {}
                    
                # Update the multi_agent_config in raw settings
                raw_settings["multi_agent_config"] = config_dict
                
                # For Supabase, update directly
                if hasattr(settings_store, 'supabase_client'):
                    logger.debug("Using Supabase direct update")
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
                        raise RuntimeError(f"Failed to update agent config: {resp.error}")
                    
                    logger.info(f"Successfully updated agent config via Supabase for user: {user_id}")
                else:
                    logger.error("No suitable storage method available")
                    raise RuntimeError("Storage backend doesn't support agent configuration")
                    
            except Exception as fallback_error:
                logger.error(f"Fallback storage method failed: {fallback_error}", exc_info=True)
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=f"Failed to save agent configuration: {str(fallback_error)}"
                )
        
        return {'message': 'Agent configuration updated successfully'}
        
    except ValidationError as e:
        logger.error(f"Validation error in agent config: {e.errors()}")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid configuration data: {e.errors()}"
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error updating agent configuration: {e}", exc_info=True)
        logger.error(f"Full traceback: {traceback.format_exc()}")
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