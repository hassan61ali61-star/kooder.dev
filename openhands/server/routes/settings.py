# FILE STATUS: COMPLETE
# Path: openhands/server/routes/settings.py
# Action: UPDATE
# Changes: [Correctly assign IS_NEW_USER based on model definition, minor log adjustment]

from fastapi import APIRouter, Request, status, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import SecretStr, BaseModel
import httpx

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user # Use dependency to ensure user is authenticated
# Import simplified settings models (without tokens)
from openhands.server.settings import Settings, GETSettingsModel, POSTSettingsModel # Ensure these are updated
from openhands.server.shared import SettingsStoreImpl, config # Assuming shared holds config
from openhands.storage.settings.settings_store import SettingsStore


app = APIRouter(prefix='/api')

# Helper to convert Settings to GETSettingsModel (without token info)
def _to_get_model(settings: Settings) -> GETSettingsModel:

     get_model_data = settings.model_dump(exclude={'secrets_store'}, exclude_none=False)

     # LLM API Key masking is handled by GETSettingsModel serializer
     get_model_data['llm_api_key'] = settings.llm_api_key

     # Deployment tokens masking is handled by GETSettingsModel serializer
     get_model_data['deployment_tokens'] = settings.deployment_tokens

     # Filter out any fields not present in GETSettingsModel definition
     valid_get_fields = GETSettingsModel.model_fields.keys()
     filtered_get_data = {k: v for k, v in get_model_data.items() if k in valid_get_fields}


     try:
         model_instance = GETSettingsModel(**filtered_get_data)
         
         # Debug: Check what's in the model instance before returning
         logger.debug(f"=== _to_get_model DEBUG ===")
         logger.debug(f"Model instance deployment_tokens: {model_instance.deployment_tokens}")
         if hasattr(model_instance, 'deployment_tokens') and model_instance.deployment_tokens:
             logger.debug(f"Model instance has {len(model_instance.deployment_tokens)} deployment tokens")
             if 'vercel' in model_instance.deployment_tokens:
                 vercel_token = model_instance.deployment_tokens['vercel'] 
                 logger.debug(f"Model instance vercel token: type={type(vercel_token)}, value='{vercel_token}'")
         
         # Test the actual JSON serialization
         serialized = model_instance.model_dump()
         logger.debug(f"model_dump() result deployment_tokens: {serialized.get('deployment_tokens', 'NOT_FOUND')}")
         logger.debug(f"=== END _to_get_model DEBUG ===")
         
         return model_instance
     except Exception as e:
         raise HTTPException(status_code=500, detail="Error preparing settings response")


# Helper to convert POSTSettingsModel to Settings instance ready for storage
def _from_post_model(post_model: POSTSettingsModel, existing_settings: Settings | None) -> Settings:
     logger.debug("=== _from_post_model DEBUG ===")
     update_data = post_model.model_dump(exclude_unset=True)
     logger.debug(f"Update data (excluding unset): {[k for k in update_data.keys()]}")

     if existing_settings:
         base_data = existing_settings.model_dump()
         logger.debug("Using existing settings as base")
     else:
         default_settings_obj = Settings.from_config() or Settings()
         # Ensure IS_NEW_USER from base default is captured if needed, though it's set later
         # base_data = default_settings_obj.model_dump(exclude_defaults=False) # Use exclude_defaults=False to see all defaults
         base_data = default_settings_obj.model_dump()
         logger.debug("Using default settings as base")

     # Merge update_data onto base_data
     merged_data = {**base_data, **update_data}

     # Handle llm_api_key specifically
     if 'llm_api_key' in update_data:
         api_key_value = update_data['llm_api_key']
         if api_key_value is None:
             merged_data['llm_api_key'] = None
         elif api_key_value == "":
             merged_data['llm_api_key'] = SecretStr("")
         else:
             merged_data['llm_api_key'] = SecretStr(str(api_key_value)) if api_key_value else None # Handle potential empty string case edge?

     # Handle deployment_tokens specifically
     if 'deployment_tokens' in update_data:
         deployment_tokens_value = update_data['deployment_tokens']
         logger.debug(f"Processing deployment_tokens from update: {[k for k in deployment_tokens_value.keys()] if isinstance(deployment_tokens_value, dict) else deployment_tokens_value}")
         
         if deployment_tokens_value is None:
             merged_data['deployment_tokens'] = {}
             logger.debug("Set deployment_tokens to empty dict (None)")
         elif isinstance(deployment_tokens_value, dict):
             # Convert Dict[str, str] to Dict[str, SecretStr]
             converted_tokens = {}
             for service, token_value in deployment_tokens_value.items():
                 logger.debug(f"Processing token for {service}: {'[SET]' if token_value and token_value.strip() else '[EMPTY]'}")
                 if token_value and token_value.strip():
                     converted_tokens[service] = SecretStr(token_value.strip())
                     logger.debug(f"Added SecretStr token for {service}")
                 elif token_value == "":
                     # Empty string means user wants to clear the token
                     converted_tokens[service] = SecretStr("")
                     logger.debug(f"Added empty SecretStr token for {service}")
             merged_data['deployment_tokens'] = converted_tokens
             logger.debug(f"Final converted tokens: {list(converted_tokens.keys())}")
         else:
             merged_data['deployment_tokens'] = {}
             logger.debug("Set deployment_tokens to empty dict (not dict)")
     else:
         logger.debug("No deployment_tokens in update data")

     # IS_NEW_USER is NOT updated via POST, it's determined by load state.
     # Keep the value from base_data (which reflects existing state or initial default None).
     if 'IS_NEW_USER' in base_data:
        merged_data['IS_NEW_USER'] = base_data['IS_NEW_USER']
     else:
        merged_data['IS_NEW_USER'] = None

     logger.debug(f"Final merged_data has deployment_tokens: {'deployment_tokens' in merged_data}")
     if 'deployment_tokens' in merged_data and merged_data['deployment_tokens']:
         logger.debug(f"Final merged deployment_tokens keys: {list(merged_data['deployment_tokens'].keys())}")

     try:
         final_settings = Settings(**merged_data)
         logger.debug("Successfully created Settings object")
         logger.debug("=== END _from_post_model DEBUG ===")
         return final_settings
     except Exception as e:
         logger.error(f"Error creating Settings object: {e}", exc_info=True)
         logger.debug("=== END _from_post_model DEBUG ===")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error processing settings data.")


@app.get('/settings', response_model=GETSettingsModel)
async def load_settings(
    user_id: str = Depends(require_user) # Require authentication
) -> GETSettingsModel:
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        logger.debug(f"=== GET /settings DEBUG for user {user_id} ===")
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)

        loaded_settings: Settings | None = await settings_store.load()
        
        logger.debug(f"Loaded settings from database: {'Found' if loaded_settings else 'None'}")

        if loaded_settings is None:
             settings_to_return = Settings.from_config() or Settings()
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object
             settings_to_return.IS_NEW_USER = True
             # ==============================
             logger.debug("Using default settings (new user)")
        else:
             settings_to_return = loaded_settings
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object loaded from DB
             settings_to_return.IS_NEW_USER = False # Mark as not new if loaded
             # ==============================
             
             # Log deployment tokens from loaded settings
             if settings_to_return.deployment_tokens:
                 logger.debug(f"Loaded deployment tokens: {list(settings_to_return.deployment_tokens.keys())}")
                 for service, token in settings_to_return.deployment_tokens.items():
                     logger.debug(f"Loaded token for {service}: {'[SET]' if token and token.get_secret_value().strip() else '[EMPTY]'}")
             else:
                 logger.debug("Loaded settings has NO deployment tokens")

        # Convert to the GET model for the response
        get_model = _to_get_model(settings_to_return)
        
        # Log what the GET response will contain
        if hasattr(get_model, 'deployment_tokens') and get_model.deployment_tokens:
            logger.debug(f"GET response will include masked tokens: {list(get_model.deployment_tokens.keys())}")
            
            # Debug: Log exact values being sent to frontend
            logger.debug(f"GET response deployment_tokens dict: {get_model.deployment_tokens}")
            if 'vercel' in get_model.deployment_tokens:
                vercel_value = get_model.deployment_tokens['vercel']
                logger.debug(f"GET response vercel token: type={type(vercel_value)}, value='{vercel_value}', length={len(vercel_value) if vercel_value else 0}")
        else:
            logger.debug("GET response will have NO deployment tokens")
            
        logger.debug("=== END GET /settings DEBUG ===")
        return get_model

    except HTTPException as e:
         raise e
    except Exception as e:
        logger.error(f"Error in load_settings: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail='Error loading settings',
        )


@app.post('/settings', status_code=status.HTTP_200_OK)
async def store_settings(
    settings_update: POSTSettingsModel, # Receive the simplified POST model
    user_id: str = Depends(require_user), # Require authentication
) -> dict[str, str]:
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        logger.debug(f"=== POST /settings DEBUG for user {user_id} ===")
        logger.debug(f"Frontend sent data: {settings_update.model_dump(exclude={'llm_api_key'})}")
        
        # Log deployment tokens specifically (without exposing values)
        if settings_update.deployment_tokens:
            logger.debug(f"Deployment tokens received: {list(settings_update.deployment_tokens.keys())}")
            for service, token in settings_update.deployment_tokens.items():
                logger.debug(f"Token for {service}: {'[SET]' if token and token.strip() else '[EMPTY]'}")

        settings_store = await SettingsStoreImpl.get_instance(config, user_id)

        existing_settings = await settings_store.load()
        logger.debug(f"Existing settings loaded: {'Found' if existing_settings else 'None'}")
        
        if existing_settings and existing_settings.deployment_tokens:
            logger.debug(f"Existing deployment tokens: {list(existing_settings.deployment_tokens.keys())}")

        updated_settings = _from_post_model(settings_update, existing_settings)
        
        # Log the final settings before storage
        if updated_settings.deployment_tokens:
            logger.debug(f"Final settings deployment tokens: {list(updated_settings.deployment_tokens.keys())}")
            for service, token in updated_settings.deployment_tokens.items():
                logger.debug(f"Final token for {service}: {'[SET]' if token and token.get_secret_value().strip() else '[EMPTY]'}")
        else:
            logger.debug("Final settings has NO deployment tokens")
        
        # Ensure IS_NEW_USER isn't accidentally changed during update merge
        if existing_settings:
            updated_settings.IS_NEW_USER = existing_settings.IS_NEW_USER # Preserve original load status
        else:
            updated_settings.IS_NEW_USER = False # If creating new, they are no longer new after this save

        # Update sandbox config if needed
        if hasattr(updated_settings, 'remote_runtime_resource_factor') and \
           updated_settings.remote_runtime_resource_factor is not None:
            if hasattr(config, 'sandbox') and config.sandbox and hasattr(config.sandbox, 'remote_runtime_resource_factor'):
                 config.sandbox.remote_runtime_resource_factor = (
                     updated_settings.remote_runtime_resource_factor
                 )

        logger.debug("Storing settings to database...")
        await settings_store.store(updated_settings)
        
        # Verify what was actually stored by loading it back
        logger.debug("Verifying storage by loading back...")
        verification_settings = await settings_store.load()
        if verification_settings and verification_settings.deployment_tokens:
            logger.debug(f"Verified stored deployment tokens: {list(verification_settings.deployment_tokens.keys())}")
            for service, token in verification_settings.deployment_tokens.items():
                logger.debug(f"Verified token for {service}: {'[SET]' if token and token.get_secret_value().strip() else '[EMPTY]'}")
        else:
            logger.warning("Verification: NO deployment tokens found after storage!")
        
        logger.debug("=== END POST /settings DEBUG ===")
        return {'message': 'Settings stored successfully'}

    except HTTPException as e:
         raise e
    except Exception as e:
        logger.error(f"Error in store_settings: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error storing settings: {e}',
        ) from e


class VercelTokenValidationRequest(BaseModel):
    token: str

class VercelTokenValidationResponse(BaseModel):
    valid: bool
    message: str
    user_info: dict | None = None


@app.post('/settings/validate-vercel-token', response_model=VercelTokenValidationResponse)
async def validate_vercel_token(
    request: VercelTokenValidationRequest,
    user_id: str = Depends(require_user)
) -> VercelTokenValidationResponse:
    """Validate a Vercel API token by making a test call to Vercel's API"""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        # Use Vercel's /v2/user endpoint to validate the token
        headers = {
            "Authorization": f"Bearer {request.token.strip()}",
            "Content-Type": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.vercel.com/v2/user",
                headers=headers,
                timeout=10.0
            )
            
            if response.status_code == 200:
                user_data = response.json()
                return VercelTokenValidationResponse(
                    valid=True,
                    message="Token is valid and active",
                    user_info={
                        "username": user_data.get("username"),
                        "email": user_data.get("email"),
                        "name": user_data.get("name")
                    }
                )
            elif response.status_code == 401:
                return VercelTokenValidationResponse(
                    valid=False,
                    message="Invalid token: Authentication failed"
                )
            elif response.status_code == 403:
                return VercelTokenValidationResponse(
                    valid=False,
                    message="Token does not have sufficient permissions"
                )
            else:
                return VercelTokenValidationResponse(
                    valid=False,
                    message=f"Validation failed with status {response.status_code}"
                )
                
    except httpx.TimeoutException:
        return VercelTokenValidationResponse(
            valid=False,
            message="Validation timeout: Unable to reach Vercel API"
        )
    except Exception as e:
        logger.error(f"Error validating Vercel token: {str(e)}")
        return VercelTokenValidationResponse(
            valid=False,
            message="Validation error: Unable to validate token"
        )