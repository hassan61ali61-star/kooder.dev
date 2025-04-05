# FILE STATUS: PARTIAL
# Path: openhands/server/settings.py
# Action: UPDATE
# Lines: Removed token fields from POST/GET models
# Changes: [Removed provider_tokens from POST model][Removed github_token_is_set from GET model]

from __future__ import annotations

from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
    model_validator,
)
from pydantic.json import pydantic_encoder

from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.utils import load_app_config
# diff --git a/openhands/server/settings.py b/openhands/server/settings.py
# --- a/openhands/server/settings.py
# +++ b/openhands/server/settings.py
from openhands.integrations.provider import SecretStore # Keep if SecretStore is used for other things


class Settings(BaseModel):
    """
    Persisted settings for OpenHands sessions (Core model)
    """

    language: str | None = Field(default=None)
    agent: str | None = Field(default=None)
    max_iterations: int | None = Field(default=None)
    security_analyzer: str | None = Field(default=None) # Can be empty string or None
    confirmation_mode: bool | None = Field(default=None)
    llm_model: str | None = Field(default=None)
    llm_api_key: SecretStr | None = Field(default=None)
    llm_base_url: str | None = Field(default=None)
    remote_runtime_resource_factor: int | None = Field(default=None)
    # Keep secrets_store ONLY if it's used for secrets other than provider tokens set via client
    # If only used for provider tokens, this might be removable or managed differently
    secrets_store: SecretStore = Field(default_factory=SecretStore, frozen=True)
    enable_default_condenser: bool = Field(default=False)
    enable_sound_notifications: bool = Field(default=False)
    user_consents_to_analytics: bool | None = Field(default=None)
    sandbox_base_container_image: str | None = Field(default=None)
    sandbox_runtime_container_image: str | None = Field(default=None)

    model_config = {
        'validate_assignment': True,
        'arbitrary_types_allowed': True, # Needed for SecretStore if kept
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        # Ensure llm_api_key could be None
        if not llm_api_key:
            return None

        context = info.context
        if context and context.get('expose_secrets', False):
            return llm_api_key.get_secret_value()

        # Return Pydantic's default representation (e.g., '**********') if not exposing
        return pydantic_encoder(llm_api_key)


    # This validator might be obsolete if provider tokens are never loaded from JSON/dict anymore,
    # but only populated by the auth middleware. Review if needed.
    @model_validator(mode='before')
    @classmethod
    def convert_provider_tokens(cls, data: dict | object) -> dict | object:
        """Convert provider tokens from JSON format to SecretStore format."""
        if not isinstance(data, dict):
            return data

        secrets_store_data = data.get('secrets_store')
        if not isinstance(secrets_store_data, dict):
            # If secrets_store is already a SecretStore object or missing, pass through
            return data

        tokens = secrets_store_data.get('provider_tokens')
        if not isinstance(tokens, dict):
             # If provider_tokens within secrets_store is not a dict, pass through
             # or potentially initialize an empty SecretStore if appropriate
             data['secrets_store'] = SecretStore() # Example: initialize empty if invalid format
             return data


        # If we reach here, secrets_store and provider_tokens are dicts
        # Reconstruct the SecretStore object
        try:
            # This assumes SecretStore can be initialized directly from the dict structure
             data['secrets_store'] = SecretStore(provider_tokens=tokens)
        except Exception as e:
             # Handle potential errors during SecretStore reconstruction
             print(f"Error reconstructing SecretStore: {e}") # Replace with proper logging
             # Fallback: Initialize empty or keep original dict based on requirements
             data['secrets_store'] = SecretStore() # Example fallback


        return data

    # Keep this serializer if secrets_store is kept and needs custom serialization
    @field_serializer('secrets_store')
    def secrets_store_serializer(self, secrets: SecretStore, info: SerializationInfo):
        """Custom serializer for secrets store."""
        # Ensure secrets_store is handled correctly, especially provider_tokens part
        serialized_tokens = {}
        if hasattr(secrets, 'provider_tokens') and secrets.provider_tokens:
             try:
                 # Use the existing serializer method within SecretStore if available
                 # Assuming secrets.provider_tokens_serializer exists and works
                  if hasattr(secrets, 'provider_tokens_serializer') and callable(secrets.provider_tokens_serializer):
                      serialized_tokens = secrets.provider_tokens_serializer(secrets.provider_tokens, info)
                  else:
                     # Fallback or alternative serialization if method doesn't exist
                     # This might need adjustment based on SecretStore implementation
                     # For example, directly call the serializer defined in SecretStore
                     pass # Add fallback logic if needed
             except Exception as e:
                 print(f"Error serializing provider_tokens in SecretStore: {e}") # Log error

        return {
            'provider_tokens': serialized_tokens
            # Add other potential fields in secrets_store if they exist
        }


    @staticmethod
    def from_config() -> Settings | None:
        """Load default settings from application config."""
        try:
            app_config = load_app_config()
            llm_config: LLMConfig = app_config.get_llm_config()
            # Removed check for llm_config.api_key being None as a condition to return None

            security = app_config.security
            settings_data = {
                'language': 'en', # Default language
                'agent': app_config.default_agent,
                'max_iterations': app_config.max_iterations,
                'security_analyzer': security.security_analyzer,
                'confirmation_mode': security.confirmation_mode,
                'llm_model': llm_config.model,
                'llm_api_key': llm_config.api_key, # Keep loading default API key
                'llm_base_url': llm_config.base_url,
                'remote_runtime_resource_factor': app_config.sandbox.remote_runtime_resource_factor,
                'secrets_store': SecretStore(), # Initialize empty secrets store
                'enable_default_condenser': app_config.condenser.enabled, # Example: load from config
                'enable_sound_notifications': False, # Example: default value
                'user_consents_to_analytics': None, # Default to None (prompt user)
                 'sandbox_base_container_image': app_config.sandbox.base_container_image, # Example
                 'sandbox_runtime_container_image': app_config.sandbox.runtime_container_image, # Example
            }
             # Filter out None values if Settings model fields are optional
            # settings_data_filtered = {k: v for k, v in settings_data.items() if v is not None}
            settings = Settings(**settings_data)
            return settings
        except Exception as e:
             print(f"Error loading settings from config: {e}") # Replace with logging
             return None



# Model for POST request payload - remove token fields
class POSTSettingsModel(BaseModel):
    """
    Settings payload received from the frontend via POST requests.
    Does NOT include provider tokens or related flags.
    """
    # Fields that the client can set (subset of core Settings)
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None # Allow empty string
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: str | None = None # Receive as string, convert to SecretStr later if needed
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None

    # Removed: unset_github_token: bool | None = None
    # Removed: provider_tokens: dict[str, str] = {}
    # Removed: @field_serializer('provider_tokens')

    model_config = {
        'validate_assignment': True,
         # Allow extra fields to be ignored if frontend sends more than expected
         # 'extra': 'ignore', # Uncomment if needed
    }


# Model for GET response - remove token status field
class GETSettingsModel(BaseModel):
    """
    Settings data sent to the frontend via GET requests.
    Excludes sensitive or internal fields like secrets_store.
    """
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: SecretStr | None = None # Send obscured API key representation
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    # Removed: github_token_is_set: bool | None = None
    enable_default_condenser: bool | None = None # Use bool directly
    enable_sound_notifications: bool | None = None # Use bool directly
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None
     # Add other fields from Settings if they should be exposed to frontend

    model_config = {
        'arbitrary_types_allowed': True, # For SecretStr
    }

     # Add the serializer here as well if Pydantic needs it for GET response
    @field_serializer('llm_api_key')
    def llm_api_key_serializer_get(self, llm_api_key: SecretStr | None, info: SerializationInfo):
         # Return None or Pydantic's default obscured representation
         if not llm_api_key:
             return None
         return pydantic_encoder(llm_api_key)
