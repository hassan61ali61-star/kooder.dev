# FILE STATUS: COMPLETE
# Path: openhands/server/routes/settings.py
# Action: UPDATE
# Changes: [Correctly assign IS_NEW_USER based on model definition, minor log adjustment]

from fastapi import APIRouter, Request, status, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user # Use dependency to ensure user is authenticated
# Import simplified settings models (without tokens)
from openhands.server.settings import Settings, GETSettingsModel, POSTSettingsModel # Ensure these are updated
from openhands.server.shared import SettingsStoreImpl, config # Assuming shared holds config

app = APIRouter(prefix='/api')

# Helper to convert Settings to GETSettingsModel (without token info)
def _to_get_model(settings: Settings) -> GETSettingsModel:
     logger.debug(f"[_to_get_model] Converting Settings object to GETSettingsModel.")
     # Ensure IS_NEW_USER from the input Settings object is logged
     logger.debug(f"[_to_get_model] Input Settings data (includes IS_NEW_USER={settings.IS_NEW_USER}): {settings.model_dump(exclude_defaults=False)}")

     # Dump the Settings object data
     # IS_NEW_USER should be included here if it's in the Settings model
     get_model_data = settings.model_dump(exclude={'secrets_store'}, exclude_none=False)
     logger.debug(f"[_to_get_model] Initial dump for GET model: {get_model_data}")

     # LLM API Key masking is handled by GETSettingsModel serializer
     get_model_data['llm_api_key'] = settings.llm_api_key

     # Filter out any fields not present in GETSettingsModel definition
     valid_get_fields = GETSettingsModel.model_fields.keys()
     filtered_get_data = {k: v for k, v in get_model_data.items() if k in valid_get_fields}
     logger.debug(f"[_to_get_model] Filtered data matching GETSettingsModel fields: {filtered_get_data}")

     # Check if IS_NEW_USER is in the filtered data before creating the model
     if 'IS_NEW_USER' not in filtered_get_data:
         logger.warning("[_to_get_model] IS_NEW_USER field is missing from filtered_get_data. Ensure it's in GETSettingsModel.")
         # Optionally set a default if missing, though Pydantic might handle it based on model default
         # filtered_get_data['IS_NEW_USER'] = None # Example default

     try:
         model_instance = GETSettingsModel(**filtered_get_data)
         logger.debug(f"[_to_get_model] Successfully created GETSettingsModel instance.")
         # Log the final serialized output (as it will be sent)
         logger.debug(f"[_to_get_model] Final GETSettingsModel JSON output: {model_instance.model_dump_json(exclude_defaults=False)}")
         return model_instance
     except Exception as e:
         logger.error(f"[_to_get_model] Error creating GETSettingsModel instance: {e}", exc_info=True)
         logger.error(f"[_to_get_model] Data causing error: {filtered_get_data}")
         raise HTTPException(status_code=500, detail="Error preparing settings response")


# Helper to convert POSTSettingsModel to Settings instance ready for storage
def _from_post_model(post_model: POSTSettingsModel, existing_settings: Settings | None) -> Settings:
     logger.debug(f"[_from_post_model] Converting POST data to Settings object.")
     update_data = post_model.model_dump(exclude_unset=True)
     logger.debug(f"[_from_post_model] Received POST data (update_data): {update_data}")
     existing_dump = existing_settings.model_dump(exclude_defaults=False) if existing_settings else 'None'
     logger.debug(f"[_from_post_model] Existing Settings data: {existing_dump}")

     if existing_settings:
         base_data = existing_settings.model_dump()
         logger.debug(f"[_from_post_model] Using existing settings as base_data.")
     else:
         default_settings_obj = Settings.from_config() or Settings()
         # Ensure IS_NEW_USER from base default is captured if needed, though it's set later
         # base_data = default_settings_obj.model_dump(exclude_defaults=False) # Use exclude_defaults=False to see all defaults
         base_data = default_settings_obj.model_dump()
         logger.debug(f"[_from_post_model] No existing settings, using defaults as base_data: {base_data}")

     # Merge update_data onto base_data
     merged_data = {**base_data, **update_data}
     logger.debug(f"[_from_post_model] Merged data (base + update): {merged_data}")

     # Handle llm_api_key specifically
     if 'llm_api_key' in update_data:
         api_key_value = update_data['llm_api_key']
         logger.debug(f"[_from_post_model] Handling explicit 'llm_api_key' from POST: '{api_key_value}'")
         if api_key_value is None:
             merged_data['llm_api_key'] = None
             logger.debug(f"[_from_post_model] Setting llm_api_key to None.")
         elif api_key_value == "":
             merged_data['llm_api_key'] = SecretStr("")
             logger.debug(f"[_from_post_model] Setting llm_api_key to empty SecretStr.")
         else:
             merged_data['llm_api_key'] = SecretStr(str(api_key_value)) if api_key_value else None # Handle potential empty string case edge?
             logger.debug(f"[_from_post_model] Setting llm_api_key to new SecretStr value.")
     else:
         logger.debug(f"[_from_post_model] 'llm_api_key' not in POST data, keeping value from base.")
         # No change needed to merged_data['llm_api_key']

     # IS_NEW_USER is NOT updated via POST, it's determined by load state.
     # Keep the value from base_data (which reflects existing state or initial default None).
     if 'IS_NEW_USER' in base_data:
        merged_data['IS_NEW_USER'] = base_data['IS_NEW_USER']
        logger.debug(f"[_from_post_model] Preserving IS_NEW_USER from base_data: {base_data['IS_NEW_USER']}")
     else:
        logger.warning("[_from_post_model] IS_NEW_USER missing from base_data. Setting to None.")
        merged_data['IS_NEW_USER'] = None


     try:
         final_settings = Settings(**merged_data)
         logger.debug(f"[_from_post_model] Successfully created final Settings object.")
         # logger.debug(f"[_from_post_model] Final Settings object data: {final_settings.model_dump(exclude_defaults=False)}")
         return final_settings
     except Exception as e:
         logger.error(f"[_from_post_model] Error creating final Settings object from merged data: {e}", exc_info=True)
         logger.error(f"[_from_post_model] Merged data causing error: {merged_data}")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error processing settings data.")


@app.get('/settings', response_model=GETSettingsModel)
async def load_settings(
    user_id: str = Depends(require_user) # Require authentication
) -> GETSettingsModel:
    logger.info(f"[GET /settings] Route handler started for user_id: {user_id}")
    if not user_id:
        logger.error("[GET /settings] User ID is missing after require_user dependency.")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        logger.info(f"[GET /settings] SettingsStore instance obtained for user_id: {user_id}")

        loaded_settings: Settings | None = await settings_store.load()
        logger.info(f"[GET /settings] Result from settings_store.load() for user_id {user_id}: {'Found Settings object' if loaded_settings else 'Returned None'}")

        if loaded_settings is None:
             logger.info(f"[GET /settings] Settings store returned None for user {user_id}. Generating default settings.")
             settings_to_return = Settings.from_config() or Settings()
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object
             settings_to_return.IS_NEW_USER = True
             # ==============================
             logger.info(f"[GET /settings] Generated default settings (inc IS_NEW_USER=True)")
             logger.debug(f"[GET /settings] Default settings data: {settings_to_return.model_dump(exclude_defaults=False)}")
        else:
             settings_to_return = loaded_settings
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object loaded from DB
             settings_to_return.IS_NEW_USER = False # Mark as not new if loaded
             # ==============================
             logger.info(f"[GET /settings] Using settings loaded from DB (inc IS_NEW_USER=False)")

        # Convert to the GET model for the response
        get_model = _to_get_model(settings_to_return)
        logger.info(f"[GET /settings] Returning GETSettingsModel to client.")
        return get_model

    except HTTPException as e:
         logger.error(f"[GET /settings] HTTPException for user {user_id}: {e.status_code} - {e.detail}")
         raise e
    except Exception as e:
        logger.error(f'[GET /settings] Unexpected error loading settings for user {user_id}: {e}', exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail='Error loading settings',
        )


@app.post('/settings', status_code=status.HTTP_200_OK)
async def store_settings(
    settings_update: POSTSettingsModel, # Receive the simplified POST model
    user_id: str = Depends(require_user), # Require authentication
) -> dict[str, str]:
    logger.info(f"[POST /settings] Route handler started for user_id: {user_id}")
    logger.info(f"[POST /settings] Received settings update payload: {settings_update.model_dump_json(exclude_unset=True)}")
    if not user_id:
        logger.error("[POST /settings] User ID is missing after require_user dependency.")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        logger.info(f"[POST /settings] SettingsStore instance obtained for user_id: {user_id}")

        existing_settings = await settings_store.load()
        logger.info(f"[POST /settings] Result from loading existing settings for user_id {user_id}: {'Found Settings object' if existing_settings else 'Returned None'}")

        updated_settings = _from_post_model(settings_update, existing_settings)
        # Ensure IS_NEW_USER isn't accidentally changed during update merge
        if existing_settings:
            updated_settings.IS_NEW_USER = existing_settings.IS_NEW_USER # Preserve original load status
        else:
            updated_settings.IS_NEW_USER = False # If creating new, they are no longer new after this save

        logger.info(f"[POST /settings] Merged/Updated settings object (IS_NEW_USER={updated_settings.IS_NEW_USER}) ready to store for user {user_id}")


        # Update sandbox config if needed
        if hasattr(updated_settings, 'remote_runtime_resource_factor') and \
           updated_settings.remote_runtime_resource_factor is not None:
            if hasattr(config, 'sandbox') and config.sandbox and hasattr(config.sandbox, 'remote_runtime_resource_factor'):
                 config.sandbox.remote_runtime_resource_factor = (
                     updated_settings.remote_runtime_resource_factor
                 )
                 logger.info(f"[POST /settings] Updated config.sandbox.remote_runtime_resource_factor to: {updated_settings.remote_runtime_resource_factor}")
            else:
                 logger.warning("[POST /settings] Cannot update remote_runtime_resource_factor: config.sandbox not found or missing attribute.")
        else:
             logger.debug("[POST /settings] remote_runtime_resource_factor not present or None in update, skipping config update.")


        logger.info(f"[POST /settings] Calling settings_store.store() for user {user_id}")
        await settings_store.store(updated_settings)
        logger.info(f"[POST /settings] Settings successfully stored call completed for user {user_id}. Returning 200 OK.")
        return {'message': 'Settings stored successfully'}

    except HTTPException as e:
         logger.error(f"[POST /settings] HTTPException for user {user_id}: {e.status_code} - {e.detail}")
         raise e
    except Exception as e:
        logger.error(f'[POST /settings] Unexpected error storing settings for user {user_id}: {e}', exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error storing settings: {e}',
        ) from e