# Path: openhands/server/routes/agent_config.py
# Diagnostic version to see what data is being sent

from fastapi import APIRouter, Request, status, Depends, HTTPException
from fastapi.responses import JSONResponse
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
    user_id: str = Depends(require_user)
) -> dict[str, str]:
    """Update multi-agent configuration for the current user - DIAGNOSTIC VERSION."""
    
    logger.info(f"=== POST /api/agent-config DIAGNOSTIC ===")
    logger.info(f"User ID: {user_id}")
    
    if not user_id:
        logger.error("No user_id in update_agent_config")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Get raw body to see what's being sent
        body = await request.body()
        logger.info(f"Raw request body: {body.decode('utf-8')}")
        
        # Parse JSON manually
        try:
            json_data = json.loads(body)
            logger.info(f"Parsed JSON keys: {list(json_data.keys())}")
            logger.info(f"Full JSON data: {json.dumps(json_data, indent=2)}")
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON: {e}")
            raise HTTPException(status_code=400, detail="Invalid JSON")
        
        # Try to validate with Pydantic model
        try:
            config_update = POSTMultiAgentConfig(**json_data)
            logger.info("Successfully validated with POSTMultiAgentConfig")
        except ValidationError as e:
            logger.error(f"Pydantic validation failed: {e.errors()}")
            logger.error(f"Validation error details: {json.dumps(e.errors(), indent=2)}")
            # Continue anyway to try to process what we can
            
            # Create a partial config from what we have
            config_update = POSTMultiAgentConfig()
            
            # Manually set fields that exist
            if 'configuration_mode' in json_data:
                config_update.configuration_mode = json_data['configuration_mode']
            if 'unified_provider' in json_data:
                config_update.unified_provider = json_data['unified_provider']
            if 'unified_model' in json_data:
                config_update.unified_model = json_data['unified_model']
            if 'unified_api_key' in json_data:
                config_update.unified_api_key = json_data['unified_api_key']
            if 'unified_base_url' in json_data:
                config_update.unified_base_url = json_data['unified_base_url']
            if 'agent_configs' in json_data:
                config_update.agent_configs = json_data['agent_configs']
            if 'provider_api_keys' in json_data:
                config_update.provider_api_keys = json_data['provider_api_keys']
        
        # Use existing settings store
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        logger.info(f"Got settings store instance: {type(settings_store)}")
        
        # Get existing config
        try:
            raw_settings = await settings_store.get_raw_settings()
            logger.info(f"Retrieved raw_settings, has multi_agent_config: {'multi_agent_config' in raw_settings if raw_settings else False}")
        except (NotImplementedError, AttributeError) as e:
            logger.warning(f"get_raw_settings not available: {e}, using empty dict")
            raw_settings = {}
        
        # Initialize or load existing config
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            multi_agent_config = MultiAgentConfig(**config_data)
            logger.info("Loaded existing multi_agent_config")
        else:
            multi_agent_config = MultiAgentConfig()
            logger.info("Created new default multi_agent_config")
        
        # Update configuration
        if config_update.configuration_mode is not None:
            multi_agent_config.configuration_mode = config_update.configuration_mode
        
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
            logger.info(f"Updating agent configs for {len(config_update.agent_configs)} agents")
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
            logger.info(f"Updating provider API keys")
            for provider, key in config_update.provider_api_keys.items():
                if key == "":
                    multi_agent_config.provider_api_keys[provider] = None
                elif key:
                    multi_agent_config.provider_api_keys[provider] = SecretStr(key)
        
        # Save configuration
        config_dict = multi_agent_config.model_dump(mode='json', context={'expose_secrets': True})
        
        # Try to use update_agent_config if available
        try:
            await settings_store.update_agent_config(config_dict)
            logger.info(f"Successfully updated agent config for user: {user_id}")
        except (NotImplementedError, AttributeError) as e:
            logger.warning(f"update_agent_config not available, trying fallback")
            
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
                    raise RuntimeError(f"Failed to update: {resp.error}")
                
                logger.info("Successfully updated via Supabase")
        
        return {'message': 'Agent configuration updated successfully'}
        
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