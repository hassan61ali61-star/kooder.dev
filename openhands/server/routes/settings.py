# FILE STATUS: COMPLETE
# Path: openhands/server/routes/settings.py
# Action: REPLACE

from fastapi import APIRouter, Request, status, Depends, HTTPException
from fastapi.responses import JSONResponse

from openhands.core.logger import openhands_logger as logger
# REMOVE: Provider token imports if no longer validated here
# from openhands.integrations.provider import ProviderToken, ProviderType, SecretStore
# from openhands.integrations.utils import validate_provider_token
from openhands.server.auth import require_user # Use dependency to ensure user is authenticated
# Import simplified settings models (without tokens)
from openhands.server.settings import Settings, GETSettingsModel, POSTSettingsModel # Ensure these are updated
from openhands.server.shared import SettingsStoreImpl, config # Assuming shared holds config

app = APIRouter(prefix='/api')

# Helper to convert Settings to GETSettingsModel (without token info)
def _to_get_model(settings: Settings) -> GETSettingsModel:
     # Create GET model, excluding fields not present or handled differently
     get_model_data = settings.model_dump(exclude={'secrets_store'}) # Exclude removed field
     # Manually set llm_api_key to masked version if needed by frontend logic
     get_model_data['llm_api_key'] = settings.llm_api_key
     # REMOVE: github_token_is_set logic
     # get_model_data['github_token_is_set'] = False # Or remove field from GETSettingsModel
     return GETSettingsModel(**get_model_data)

# Helper to convert POSTSettingsModel to Settings (without token info)
def _from_post_model(post_model: POSTSettingsModel, existing_settings: Settings | None) -> Settings:
     settings_data = post_model.model_dump(
         exclude_unset=True, # Don't include fields not provided in the request
         exclude={'provider_tokens', 'unset_github_token'} # Exclude removed fields
     )

     # Merge with existing settings for fields not provided in POST
     if existing_settings:
         # Keep existing LLM settings if not provided in POST
         if 'llm_api_key' not in settings_data and existing_settings.llm_api_key:
             settings_data['llm_api_key'] = existing_settings.llm_api_key
         if 'llm_model' not in settings_data and existing_settings.llm_model:
             settings_data['llm_model'] = existing_settings.llm_model
         if 'llm_base_url' not in settings_data and existing_settings.llm_base_url:
             settings_data['llm_base_url'] = existing_settings.llm_base_url
         # Keep existing analytics consent if not provided
         if 'user_consents_to_analytics' not in settings_data and existing_settings.user_consents_to_analytics is not None:
             settings_data['user_consents_to_analytics'] = existing_settings.user_consents_to_analytics
         # Keep other existing fields if needed

     # Ensure llm_api_key is SecretStr if present
     if 'llm_api_key' in settings_data and not isinstance(settings_data['llm_api_key'], SecretStr):
         # Handle potential empty string from frontend for clearing the key
         if settings_data['llm_api_key'] == "" and existing_settings and existing_settings.llm_api_key:
              # Explicitly set to empty SecretStr to clear it
              settings_data['llm_api_key'] = SecretStr("")
         elif settings_data['llm_api_key'] is None and existing_settings and existing_settings.llm_api_key:
              # If None was sent, keep existing (don't clear) - frontend should send "" to clear
              settings_data['llm_api_key'] = existing_settings.llm_api_key
         elif settings_data['llm_api_key']:
              settings_data['llm_api_key'] = SecretStr(settings_data['llm_api_key'])
         else:
              # If empty or None and no existing, set to None or empty SecretStr
              settings_data['llm_api_key'] = None # Or SecretStr("") if None is not allowed


     # Remove fields that are not in the base Settings model before creating it
     valid_fields = Settings.model_fields.keys()
     filtered_data = {k: v for k, v in settings_data.items() if k in valid_fields}


     # Create the final Settings object
     # If merging, start with existing settings dict and update
     if existing_settings:
          merged_data = existing_settings.model_dump(exclude={'secrets_store'})
          merged_data.update(filtered_data)
          # Ensure API key is correctly typed after merge
          if 'llm_api_key' in merged_data and not isinstance(merged_data['llm_api_key'], SecretStr) and merged_data['llm_api_key'] is not None:
               merged_data['llm_api_key'] = SecretStr(str(merged_data['llm_api_key']))
          elif 'llm_api_key' in merged_data and merged_data['llm_api_key'] is None:
               # Ensure None is allowed by model or handle appropriately
               pass
          return Settings(**merged_data)
     else:
          # Handle case where there are no existing settings (first save)
          # Ensure all required fields have defaults or are provided
           # Add default values for fields potentially missing in filtered_data if needed
           # default_instance = Settings() # Get defaults
           # final_data = default_instance.model_dump()
           # final_data.update(filtered_data)
           # return Settings(**final_data)
           # Or rely on Pydantic defaults in the Settings model itself
           return Settings(**filtered_data)


@app.get('/settings', response_model=GETSettingsModel)
async def load_settings(
    user_id: str = Depends(require_user) # Require authentication
) -> GETSettingsModel:
    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()
        if not settings:
             logger.info(f"Settings not found for user {user_id}. Returning defaults or 404.")
             # Option 1: Return 404
             # raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Settings not found")
             # Option 2: Return default settings model (ensure GETSettingsModel handles defaults)
             default_settings = Settings() # Assuming Settings has defaults
             return _to_get_model(default_settings)


        return _to_get_model(settings)
    except HTTPException as e:
         raise e # Re-raise HTTP exceptions from dependencies
    except Exception as e:
        logger.error(f'Error loading settings for user {user_id}: {e}', exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail='Error loading settings',
        )


@app.post('/settings', status_code=status.HTTP_200_OK)
async def store_settings(
    settings_update: POSTSettingsModel, # Receive the simplified POST model
    user_id: str = Depends(require_user), # Require authentication
) -> dict[str, str]:
    # REMOVE provider token validation logic
    # if settings.provider_tokens: ...

    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        existing_settings = await settings_store.load()

        # Convert POST model to Settings, merging with existing non-token settings
        updated_settings = _from_post_model(settings_update, existing_settings)

        # Update sandbox config if needed (keep this if relevant)
        if updated_settings.remote_runtime_resource_factor is not None:
            if hasattr(config, 'sandbox') and hasattr(config.sandbox, 'remote_runtime_resource_factor'):
                 config.sandbox.remote_runtime_resource_factor = (
                     updated_settings.remote_runtime_resource_factor
                 )
            else:
                 logger.warning("Cannot update remote_runtime_resource_factor: config.sandbox not found or missing attribute.")


        await settings_store.store(updated_settings)
        logger.info(f"Settings successfully stored for user {user_id}")
        return {'message': 'Settings stored successfully'}

    except HTTPException as e:
         raise e # Re-raise HTTP exceptions
    except Exception as e:
        logger.error(f'Error storing settings for user {user_id}: {e}', exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail='Error storing settings',
        )

# REMOVE the old convert_to_settings function if it handled tokens
# def convert_to_settings(settings_with_token_data: POSTSettingsModel) -> Settings: ...