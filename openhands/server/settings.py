# FILE STATUS: PARTIAL
# Path: openhands/server/settings.py
# Action: UPDATE
# Changes: [Remove secrets_store, provider_tokens, unset_github_token, github_token_is_set]

from __future__ import annotations

from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
    # REMOVE: model_validator, # No longer needed for provider token conversion
)
from pydantic.json import pydantic_encoder

from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.utils import load_app_config
# REMOVE: from openhands.integrations.provider import SecretStore # No longer needed


class Settings(BaseModel):
    """
    Persisted settings for OpenHands sessions (excluding provider tokens)
    """
    language: str | None = Field(default='en')
    agent: str | None = Field(default='CodeActAgent') # Provide defaults if possible
    max_iterations: int | None = Field(default=100)
    security_analyzer: str | None = Field(default=None)
    confirmation_mode: bool | None = Field(default=False)
    llm_model: str | None = Field(default=None)
    llm_api_key: SecretStr | None = Field(default=None)
    llm_base_url: str | None = Field(default=None)
    remote_runtime_resource_factor: int | None = Field(default=1) # Provide default
    # REMOVE: secrets_store: SecretStore = Field(default_factory=SecretStore, frozen=True)
    enable_default_condenser: bool = Field(default=False)
    enable_sound_notifications: bool = Field(default=False)
    user_consents_to_analytics: bool | None = Field(default=None) # Default to None to trigger consent form
    sandbox_base_container_image: str | None = Field(default=None)
    sandbox_runtime_container_image: str | None = Field(default=None)
    # Add IS_NEW_USER field if it was previously derived or needed, maybe default to True?
    # IS_NEW_USER: bool = Field(default=True) # Example

    model_config = {
        'validate_assignment': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        context = info.context
        if context and context.get('expose_secrets', False) and llm_api_key:
            return llm_api_key.get_secret_value()
        # Return masked value or null
        return pydantic_encoder(llm_api_key) if llm_api_key else None

    # REMOVE provider token conversion validator
    # @model_validator(mode='before')
    # @classmethod
    # def convert_provider_tokens(cls, data: dict | object) -> dict | object: ...

    # REMOVE secrets_store serializer
    # @field_serializer('secrets_store')
    # def secrets_store_serializer(self, secrets: SecretStore, info: SerializationInfo): ...

    @staticmethod
    def from_config() -> Settings | None:
        """Create default settings instance from app config (excluding tokens)."""
        try:
             app_config = load_app_config()
             llm_config: LLMConfig = app_config.get_llm_config()
             # Check if basic LLM config is present to provide defaults
             # if llm_config.api_key is None: return None # Or return defaults without key

             security = app_config.security
             settings = Settings(
                 language='en',
                 agent=app_config.default_agent,
                 max_iterations=app_config.max_iterations,
                 security_analyzer=security.security_analyzer,
                 confirmation_mode=security.confirmation_mode,
                 llm_model=llm_config.model,
                 llm_api_key=llm_config.api_key, # Still load default key if present
                 llm_base_url=llm_config.base_url,
                 remote_runtime_resource_factor=app_config.sandbox.remote_runtime_resource_factor,
                 # No provider_tokens here
             )
             return settings
        except Exception as e:
             logger.error(f"Error creating default Settings from config: {e}")
             # Return a basic default instance or None
             return Settings() # Return basic defaults if loading fails


# POST model should only contain fields the frontend can modify
# Exclude fields managed by backend or derived fields
class POSTSettingsModel(BaseModel):
    """
    Settings fields updatable via POST requests (excluding tokens).
    Make fields optional as frontend might send only changed values.
    """
    language: str | None = None
    agent: str | None = None
    # max_iterations: int | None = None # Maybe not user-configurable?
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: str | None = None # Accept string, convert to SecretStr in route logic
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    # REMOVE: provider_tokens: dict[str, str] = {}
    # REMOVE: unset_github_token: bool | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    # sandbox settings might not be user-configurable
    # sandbox_base_container_image: str | None = None
    # sandbox_runtime_container_image: str | None = None

    model_config = {
        'extra': 'ignore' # Ignore extra fields sent by frontend
    }

    # REMOVE provider_tokens serializer if present


# GET model should reflect what frontend needs to display
class GETSettingsModel(BaseModel):
    """
    Settings fields returned via GET requests (excluding tokens).
    """
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: SecretStr | None = None # Keep SecretStr for GET, serializer handles masking
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    # REMOVE: secrets_store or provider_tokens representation
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None
    # REMOVE: github_token_is_set: bool | None = None
    # Add IS_NEW_USER if needed by frontend logic (e.g., for payment modal)
    IS_NEW_USER: bool | None = None # Example

    model_config = {
         'arbitrary_types_allowed': True, # Allow SecretStr
    }

    # Keep LLM API Key serializer for masking
    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        # Always mask for GET requests unless explicitly told otherwise (which is unlikely)
        return "**********" if llm_api_key and llm_api_key.get_secret_value() else None