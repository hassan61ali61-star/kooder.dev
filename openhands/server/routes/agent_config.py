# Path: openhands/server/routes/agent_config.py
# Updated to return actual API key values (not masked)

from fastapi import APIRouter, Request, status, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import SecretStr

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
from openhands.server.settings import Settings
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
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings: Settings | None = await settings_store.load()
        
        if settings is None:
            settings = Settings.from_config() or Settings()
            # Migrate from legacy if needed
            settings.migrate_from_legacy()
        
        multi_agent_config = settings.multi_agent_config
        
        # Convert to GET model - return actual API key values
        response_data = {
            "configuration_mode": multi_agent_config.configuration_mode,
            "unified_provider": multi_agent_config.unified_provider,
            "unified_model": multi_agent_config.unified_model,
            "unified_api_key": multi_agent_config.unified_api_key.get_secret_value() if multi_agent_config.unified_api_key else None,
            "unified_base_url": multi_agent_config.unified_base_url,
            "agent_configs": {},
            "provider_api_keys": {}
        }
        
        # Process agent configs with actual API keys
        for agent in AVAILABLE_AGENTS:
            agent_config = multi_agent_config.get_agent_config(agent)
            response_data["agent_configs"][agent] = {
                "agent_name": agent,
                "provider": agent_config.provider,
                "model": agent_config.model,
                "api_key": agent_config.api_key.get_secret_value() if agent_config.api_key else None,
                "base_url": agent_config.base_url,
                "use_default": agent_config.use_default
            }
        
        # Process provider API keys - return actual values
        for provider, key in multi_agent_config.provider_api_keys.items():
            response_data["provider_api_keys"][provider] = key.get_secret_value() if key else None
        
        return GETMultiAgentConfig(**response_data)
        
    except Exception as e:
        logger.error(f"Error loading agent configuration: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail='Error loading agent configuration',
        )


@app.post('/agent-config', status_code=status.HTTP_200_OK)
async def update_agent_config(
    config_update: POSTMultiAgentConfig,
    user_id: str = Depends(require_user)
) -> dict[str, str]:
    """Update multi-agent configuration for the current user."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings: Settings | None = await settings_store.load()
        
        if settings is None:
            settings = Settings.from_config() or Settings()
            settings.migrate_from_legacy()
        
        # Update multi-agent configuration
        multi_agent_config = settings.multi_agent_config
        
        # Update configuration mode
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
                if key == "":
                    multi_agent_config.provider_api_keys[provider] = None
                elif key:
                    multi_agent_config.provider_api_keys[provider] = SecretStr(key)
        
        # Also update legacy fields for backward compatibility
        if multi_agent_config.configuration_mode == "unified":
            settings.llm_model = multi_agent_config.unified_model
            settings.llm_api_key = multi_agent_config.unified_api_key
            settings.llm_base_url = multi_agent_config.unified_base_url
        
        # Save updated settings
        await settings_store.store(settings)
        
        return {'message': 'Agent configuration updated successfully'}
        
    except Exception as e:
        logger.error(f"Error updating agent configuration: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error updating agent configuration: {e}',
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