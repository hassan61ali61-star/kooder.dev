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

     # Filter out any fields not present in GETSettingsModel definition
     valid_get_fields = GETSettingsModel.model_fields.keys()
     filtered_get_data = {k: v for k, v in get_model_data.items() if k in valid_get_fields}



     try:
         model_instance = GETSettingsModel(**filtered_get_data)
         # Log the final serialized output (as it will be sent)
         return model_instance
     except Exception as e:
         raise HTTPException(status_code=500, detail="Error preparing settings response")


# Helper to convert POSTSettingsModel to Settings instance ready for storage
def _from_post_model(post_model: POSTSettingsModel, existing_settings: Settings | None) -> Settings:
     update_data = post_model.model_dump(exclude_unset=True)

     if existing_settings:
         base_data = existing_settings.model_dump()
     else:
         default_settings_obj = Settings.from_config() or Settings()
         # Ensure IS_NEW_USER from base default is captured if needed, though it's set later
         # base_data = default_settings_obj.model_dump(exclude_defaults=False) # Use exclude_defaults=False to see all defaults
         base_data = default_settings_obj.model_dump()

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
         logger.info(f"Processing deployment_tokens: {deployment_tokens_value}")
         if deployment_tokens_value is None:
             merged_data['deployment_tokens'] = {}
         elif isinstance(deployment_tokens_value, dict):
             # Convert Dict[str, str] to Dict[str, SecretStr]
             converted_tokens = {}
             for service, token_value in deployment_tokens_value.items():
                 logger.info(f"Processing token for service '{service}': '{token_value}' (type: {type(token_value)})")
                 if token_value and token_value.strip():
                     converted_tokens[service] = SecretStr(token_value.strip())
                     logger.info(f"Stored token for service '{service}' successfully")
                 elif token_value == "":
                     # Empty string means user wants to clear the token
                     converted_tokens[service] = SecretStr("")
                     logger.info(f"Cleared token for service '{service}'")
             merged_data['deployment_tokens'] = converted_tokens
             logger.info(f"Final converted_tokens: {list(converted_tokens.keys())}")
         else:
             merged_data['deployment_tokens'] = {}

     # IS_NEW_USER is NOT updated via POST, it's determined by load state.
     # Keep the value from base_data (which reflects existing state or initial default None).
     if 'IS_NEW_USER' in base_data:
        merged_data['IS_NEW_USER'] = base_data['IS_NEW_USER']
     else:
        merged_data['IS_NEW_USER'] = None


     try:
         final_settings = Settings(**merged_data)
         return final_settings
     except Exception as e:
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error processing settings data.")


@app.get('/settings', response_model=GETSettingsModel)
async def load_settings(
    user_id: str = Depends(require_user) # Require authentication
) -> GETSettingsModel:
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)

        loaded_settings: Settings | None = await settings_store.load()

        if loaded_settings is None:
             settings_to_return = Settings.from_config() or Settings()
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object
             settings_to_return.IS_NEW_USER = True
             # ==============================
        else:
             settings_to_return = loaded_settings
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object loaded from DB
             settings_to_return.IS_NEW_USER = False # Mark as not new if loaded
             # ==============================

        # Convert to the GET model for the response
        get_model = _to_get_model(settings_to_return)
        return get_model

    except HTTPException as e:
         raise e
    except Exception as e:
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
        logger.info(f"POST /settings - Received data: {settings_update.model_dump()}")
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)

        existing_settings = await settings_store.load()

        updated_settings = _from_post_model(settings_update, existing_settings)
        logger.info(f"POST /settings - Final settings deployment_tokens keys: {list(updated_settings.deployment_tokens.keys()) if updated_settings.deployment_tokens else 'None'}")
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



        await settings_store.store(updated_settings)
        logger.info(f"POST /settings - Successfully stored settings for user: {user_id}")
        return {'message': 'Settings stored successfully'}

    except HTTPException as e:
         raise e
    except Exception as e:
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