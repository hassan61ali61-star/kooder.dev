# FILE STATUS: COMPLETE
# Path: openhands/server/routes/settings.py
# Action: REPLACE
# Changes: [Added response_model=None to POST /settings decorator]

from fastapi import APIRouter, Request, status
from fastapi.responses import JSONResponse
from pydantic import SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import get_user_id
from openhands.server.settings import GETSettingsModel, POSTSettingsModel, Settings
from openhands.server.shared import SettingsStoreImpl, config

app = APIRouter(prefix='/api')


# GET /settings endpoint remains the same as the previous fix
@app.get('/settings', response_model=None)
async def load_settings(request: Request) -> GETSettingsModel | JSONResponse:
    user_id = get_user_id(request) # Attempt to get user ID from middleware state

    if not user_id:
        logger.info('load_settings: No authenticated user found, returning default settings.')
        try:
            default_settings = Settings.from_config()
            if default_settings:
                get_model_data = default_settings.model_dump(exclude={'secrets_store'})
                get_model_data['llm_api_key'] = default_settings.llm_api_key
                settings_response = GETSettingsModel(**get_model_data)
                return settings_response
            else:
                logger.error("Failed to load default settings from config.")
                return JSONResponse(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    content={'message': 'Failed to load default settings'},
                )
        except Exception as e:
            logger.exception(f"Error loading default settings: {e}")
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={'message': 'Error loading default settings'},
            )

    logger.info(f"load_settings: Loading settings for authenticated user {user_id}")
    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()

        if not settings:
             logger.info(f"Settings file not found for user {user_id}, returning default settings.")
             default_settings = Settings.from_config()
             if default_settings:
                 get_model_data = default_settings.model_dump(exclude={'secrets_store'})
                 get_model_data['llm_api_key'] = default_settings.llm_api_key
                 settings_response = GETSettingsModel(**get_model_data)
                 return settings_response
             else:
                logger.error("Failed to load default settings from config (authenticated user).")
                return JSONResponse(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    content={'message': 'Failed to load default settings'},
                )

        get_model_data = settings.model_dump(exclude={'secrets_store'})
        get_model_data['llm_api_key'] = settings.llm_api_key # Ensure SecretStr is handled
        settings_response = GETSettingsModel(**get_model_data)

        return settings_response
    except Exception as e:
        logger.exception(f'Error loading settings for user {user_id}: {e}')
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'message': 'Failed to load user settings'},
        )


# Add response_model=None here
@app.post('/settings', status_code=status.HTTP_200_OK, response_model=None)
async def store_settings(
    request: Request,
    settings_payload: POSTSettingsModel,
) -> dict[str, str] | JSONResponse: # Keep type hint for clarity
    user_id = get_user_id(request)
    if not user_id:
        logger.warning('Attempted to store settings without authenticated user.')
        return JSONResponse(
            status_code=status.HTTP_401_UNAUTHORIZED,
            content={'message': 'Authentication required to store settings'},
        )

    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        existing_settings = await settings_store.load()

        payload_data = settings_payload.model_dump(exclude_unset=True)

        if existing_settings:
            merged_data = existing_settings.model_dump()
            # Ensure secrets_store is preserved if it exists and isn't part of payload
            if 'secrets_store' in merged_data and merged_data['secrets_store'] is not None:
                 # Ensure the existing secrets_store is carried over correctly
                 # If it's already a SecretStore object, use it directly
                 if isinstance(merged_data['secrets_store'], dict) and 'provider_tokens' in merged_data['secrets_store']:
                     # Attempt to reconstruct if it's a dict (might happen from older saves)
                     try:
                         payload_data['secrets_store'] = Settings.model_validate({'secrets_store': merged_data['secrets_store']}).secrets_store
                     except Exception:
                         logger.warning("Could not reconstruct secrets_store from existing dict, initializing new.")
                         payload_data['secrets_store'] = SecretStore()
                 elif hasattr(merged_data['secrets_store'], 'provider_tokens'): # Check if it looks like SecretStore
                      payload_data['secrets_store'] = merged_data['secrets_store']
                 else:
                     payload_data['secrets_store'] = SecretStore() # Initialize if invalid
            elif 'secrets_store' not in payload_data:
                 payload_data['secrets_store'] = SecretStore() # Initialize if missing

            merged_data.update(payload_data)


            if 'llm_api_key' in payload_data and payload_data['llm_api_key'] is not None:
                 merged_data['llm_api_key'] = SecretStr(str(payload_data['llm_api_key'])) if payload_data['llm_api_key'] != "" else None
            elif 'llm_api_key' not in payload_data and existing_settings.llm_api_key:
                 merged_data['llm_api_key'] = existing_settings.llm_api_key
            else: # Handle explicit reset "" or key not present initially
                 merged_data['llm_api_key'] = None

            # Ensure secrets_store from merged_data is used
            if 'secrets_store' in merged_data:
                final_settings = Settings(**{k: v for k, v in merged_data.items() if k in Settings.model_fields})
            else: # Should not happen if logic above is correct, but fallback
                 final_settings = Settings(**{k: v for k, v in merged_data.items() if k in Settings.model_fields and k != 'secrets_store'})

        else:
             # No existing settings, create new from payload
             if 'llm_api_key' in payload_data and payload_data['llm_api_key'] is not None:
                 payload_data['llm_api_key'] = SecretStr(str(payload_data['llm_api_key'])) if payload_data['llm_api_key'] != "" else None
             # Ensure secrets_store is initialized if not in payload
             if 'secrets_store' not in payload_data:
                  payload_data['secrets_store'] = SecretStore()

             final_settings = Settings(**payload_data)


        # Update sandbox config if present (keep this if needed)
        if final_settings.remote_runtime_resource_factor is not None:
            try:
                # Ensure config object allows mutation or handle appropriately
                if hasattr(config, 'sandbox') and hasattr(config.sandbox, 'remote_runtime_resource_factor'):
                     config.sandbox.remote_runtime_resource_factor = (
                         final_settings.remote_runtime_resource_factor
                     )
                else:
                     logger.warning("Cannot update sandbox config: Attribute not found.")
            except Exception as cfg_err:
                 logger.warning(f"Could not update sandbox config: {cfg_err}")


        await settings_store.store(final_settings)
        logger.info(f"Settings stored successfully for user {user_id}")
        # Return simple dict for success
        return {'message': 'Settings stored successfully'}

    except Exception as e:
        logger.exception(f'Something went wrong storing settings for user {user_id}: {e}')
        # Return JSONResponse for errors
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'message': 'Something went wrong storing settings'},
        )