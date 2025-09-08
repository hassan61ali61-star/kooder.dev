# FILE STATUS: PARTIAL
# Path: openhands/integrations/provider.py
# Action: UPDATE
# Changes: [Adjust SecretStore validation if affected by Settings changes and update ProviderHandler initialization and methods]

from __future__ import annotations

from enum import Enum
from types import MappingProxyType
from typing import Annotated, Any, Coroutine, Literal, overload

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    SecretStr,
    SerializationInfo,
    WithJsonSchema,
    field_serializer,
    model_validator,
)
from pydantic.json import pydantic_encoder

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.action import Action
from openhands.events.action.commands import CmdRunAction
from openhands.events.stream import EventStream
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.integrations.gitlab.gitlab_service import GitLabServiceImpl
from openhands.integrations.service_types import (
    AuthenticationError,
    GitService,
    Repository,
    User,
)

class ProviderType(Enum):
    GITHUB = 'github'
    GITLAB = 'gitlab'

class ProviderToken(BaseModel):
    token: SecretStr | None = Field(default=None)
    user_id: str | None = Field(default=None)

    model_config = ConfigDict(
        frozen=True,  # Makes the entire model immutable
        validate_assignment=True,
    )

    @classmethod
    def from_value(cls, token_value: ProviderToken | dict[str, str]) -> ProviderToken:
        """Factory method to create a ProviderToken from various input types"""
        if isinstance(token_value, ProviderToken):
            return token_value
        elif isinstance(token_value, dict):
            token_str = token_value.get('token')
            user_id = token_value.get('user_id')
            return cls(token=SecretStr(token_str), user_id=user_id)
        else:
            raise ValueError('Unsupport Provider token type')

PROVIDER_TOKEN_TYPE = MappingProxyType[ProviderType, ProviderToken]
CUSTOM_SECRETS_TYPE = MappingProxyType[str, SecretStr]
PROVIDER_TOKEN_TYPE_WITH_JSON_SCHEMA = Annotated[
    PROVIDER_TOKEN_TYPE,
    WithJsonSchema({'type': 'object', 'additionalProperties': {'type': 'string'}}),
]
class SecretStore(BaseModel):
    provider_tokens: PROVIDER_TOKEN_TYPE_WITH_JSON_SCHEMA = Field(
        default_factory=lambda: MappingProxyType({})
    )

    model_config = ConfigDict(
        frozen=True,
        validate_assignment=True,
        arbitrary_types_allowed=True,
    )

    @field_serializer('provider_tokens')
    def provider_tokens_serializer(
        self, provider_tokens: PROVIDER_TOKEN_TYPE, info: SerializationInfo
    ):
        tokens = {}
        expose_secrets = info.context and info.context.get('expose_secrets', False)
        for token_type, provider_token in provider_tokens.items():
            if not provider_token or not provider_token.token:
                continue
            token_type_str = (
                token_type.value if isinstance(token_type, ProviderType) else str(token_type)
            )
            tokens[token_type_str] = {
                'token': provider_token.token.get_secret_value()
                if expose_secrets
                else pydantic_encoder(provider_token.token),
                'user_id': provider_token.user_id,
            }
        return tokens

    @model_validator(mode='before')
    @classmethod
    def convert_dict_to_mappingproxy(cls, data: Any) -> Any:
        """Custom deserializer to convert dictionary into MappingProxyType"""
        if not isinstance(data, dict):
            # If data is not a dict (e.g., already a SecretStore or None), return it as is.
            return data

        new_data = {}

        if 'provider_tokens' in data:
            tokens = data['provider_tokens']
            if isinstance(tokens, dict):
                converted_tokens = {}
                for key, value in tokens.items():
                    try:
                        provider_type = ProviderType(key) if isinstance(key, str) else key
                        # Ensure value is a dict before passing to from_value
                        if isinstance(value, dict):
                            converted_tokens[provider_type] = ProviderToken.from_value(value)
                        else:
                            logger.warning(f"Skipping invalid provider token value for key '{key}': {value}")
                    except ValueError:
                        logger.warning(f"Skipping invalid provider type key: '{key}'")
                        continue
                    except Exception as e:
                        logger.warning(f"Error converting provider token for key '{key}': {e}")
                        continue
                new_data['provider_tokens'] = MappingProxyType(converted_tokens)
            elif isinstance(tokens, MappingProxyType):
                new_data['provider_tokens'] = tokens
            else:
                logger.warning(f"Invalid 'provider_tokens' format found: {type(tokens)}. Initializing empty.")
                new_data['provider_tokens'] = MappingProxyType({})
        elif 'provider_tokens' not in new_data:
            new_data['provider_tokens'] = MappingProxyType({})

        return new_data

# ProviderHandler initialization now happens in middleware/routes using tokens from request.state
class ProviderHandler:
    def __init__(
        self,
        provider_tokens: PROVIDER_TOKEN_TYPE,  # Expect tokens directly
        # Remove external auth fields if no longer used
        # external_auth_id: str | None = None,
        # external_auth_token: SecretStr | None = None,
        # external_token_manager: bool = False,
    ):
        if not isinstance(provider_tokens, MappingProxyType):
            raise TypeError(
                f'provider_tokens must be a MappingProxyType, got {type(provider_tokens).__name__}'
            )

        self.service_class_map: dict[ProviderType, type[GitService]] = {
            ProviderType.GITHUB: GithubServiceImpl,
            ProviderType.GITLAB: GitLabServiceImpl,
        }

        # Store tokens internally
        self._provider_tokens = provider_tokens
        # Store user ID if needed by services (assuming it's consistent across tokens)
        self.user_id = next((pt.user_id for pt in provider_tokens.values() if pt.user_id), None)

    @property
    def provider_tokens(self) -> PROVIDER_TOKEN_TYPE:
        """Read-only access to provider tokens."""
        return self._provider_tokens

    def _get_service(self, provider: ProviderType) -> GitService:
        """Helper method to instantiate a service for a given provider"""
        if provider not in self.provider_tokens:
            raise ValueError(f"Token for provider {provider.value} not available.")
        token_info = self.provider_tokens[provider]
        service_class = self.service_class_map[provider]
        # Initialize service - adjust parameters as needed by service implementations
        # Pass the primary user ID if required by the service for logging/context
        return service_class(
            token=token_info.token,
            user_id=self.user_id,  # Pass primary user ID
            # Removed external auth fields
        )

    async def get_user(self) -> User:
        """Get user information from the first available provider."""
        for provider in self.provider_tokens:
            try:
                service = self._get_service(provider)
                return await service.get_user()  # Service fetches its own user details
            except AuthenticationError:
                logger.warning(f"Auth error fetching user details from {provider.value}")
                continue  # Try next provider
            except Exception as e:
                logger.error(f"Error fetching user details from {provider.value}: {e}")
                continue  # Try next provider
        raise AuthenticationError('Could not fetch user details from any provider.')

    async def _get_latest_provider_token(self, provider: ProviderType) -> SecretStr | None:
        """
        Placeholder/Needs Review: Token refresh logic is typically handled by Supabase.
        This method might be deprecated unless there's a specific need to manually refresh
        or validate tokens outside the Supabase flow.
        """
        logger.warning("_get_latest_provider_token called, review if token refresh is handled by Supabase.")
        if provider in self.provider_tokens:
            # Returning current token, assuming Supabase keeps it fresh
            return self.provider_tokens[provider].token
        return None

    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[True],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[str, str]]: ...
    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[False],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[ProviderType, SecretStr]]: ...

    async def get_env_vars(
        self,
        expose_secrets: bool = False,
        providers: list[ProviderType] | None = None,
        get_latest: bool = False,  # get_latest might be ignored now
    ) -> dict[ProviderType, SecretStr] | dict[str, str]:
        """
        Retrieves provider tokens from the handler instance.
        Used for exporting tokens to runtime environments.
        """
        if not self.provider_tokens:
            return {}

        env_vars: dict[ProviderType, SecretStr] = {}
        all_providers = list(self.provider_tokens.keys())
        provider_list = providers if providers else all_providers

        for provider in provider_list:
            if provider in self.provider_tokens:
                token_info = self.provider_tokens[provider]
                # Ignore get_latest flag for now, assume Supabase handles refresh
                if token_info and token_info.token:
                    env_vars[provider] = token_info.token

        if not expose_secrets:
            return env_vars
        return self.expose_env_vars(env_vars)

    def expose_env_vars(self, env_secrets: dict[ProviderType, SecretStr]) -> dict[str, str]:
        """
        Return string values instead of typed values for environment secrets.
        Called just before exporting secrets to runtime, or setting secrets in the event stream.
        """
        exposed_envs = {}
        for provider, token in env_secrets.items():
            env_key = ProviderHandler.get_provider_env_key(provider)
            exposed_envs[env_key] = token.get_secret_value()
        return exposed_envs

    @classmethod
    def check_cmd_action_for_provider_token_ref(cls, event: Action) -> list[ProviderType]:
        """
        Detect if agent run action is using a provider token (e.g. $GITHUB_TOKEN).
        Returns a list of providers which are called by the agent.
        """
        if not isinstance(event, CmdRunAction):
            return []
        called_providers = []
        for provider in ProviderType:
            env_key = ProviderHandler.get_provider_env_key(provider)
            # Check both upper and lower case just in case
            if env_key.upper() in event.command or f'${env_key.upper()}' in event.command or \
               env_key.lower() in event.command or f'${env_key.lower()}' in event.command:
                called_providers.append(provider)
        return called_providers

    @classmethod
    def get_provider_env_key(cls, provider: ProviderType) -> str:
        """
        Map ProviderType value to the environment variable name in the runtime.
        Uses uppercase convention for environment variables.
        """
        return f'{provider.value.upper()}_TOKEN'
