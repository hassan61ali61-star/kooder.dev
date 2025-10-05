import asyncio
import atexit
import copy
import json
import os
import random
import shutil
import string
import tempfile
from abc import abstractmethod
from pathlib import Path
from types import MappingProxyType
from typing import Callable, cast, List, TYPE_CHECKING
from zipfile import ZipFile

import httpx
from pydantic import SecretStr

from openhands.core.config import AppConfig, SandboxConfig
from openhands.core.config.mcp_config import MCPConfig, MCPStdioServerConfig
from openhands.core.exceptions import AgentRuntimeDisconnectedError
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventSource, EventStreamSubscriber
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileEditAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
    TaskTrackingAction,
)
from openhands.events.action.mcp import MCPAction
from openhands.events.event import Event
from openhands.events.observation import (
    AgentThinkObservation,
    CmdOutputObservation,
    ErrorObservation,
    FileReadObservation,
    NullObservation,
    Observation,
    TaskTrackingObservation,
    UserRejectObservation,
)
from openhands.events.serialization.action import ACTION_TYPE_TO_CLASS
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderHandler,
    ProviderType,
)
from openhands.microagent import (
    BaseMicroagent,
    load_microagents_from_dir,
)
from openhands.runtime.plugins import (
    JupyterRequirement,
    PluginRequirement,
    VSCodeRequirement,
)
from openhands.runtime.utils.edit import FileEditRuntimeMixin
from openhands.runtime.utils.git_handler import CommandResult, GitHandler

from openhands.utils.async_utils import (
    GENERAL_TIMEOUT,
    call_async_from_sync,
    call_sync_from_async,
)

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType # For type hinting

STATUS_MESSAGES = {
    'STATUS$STARTING_RUNTIME': 'Starting runtime...',
    'STATUS$STARTING_CONTAINER': 'Starting container...',
    'STATUS$PREPARING_CONTAINER': 'Preparing container...',
    'STATUS$CONTAINER_STARTED': 'Container started.',
    'STATUS$WAITING_FOR_CLIENT': 'Waiting for client...',
    'STATUS$SETTING_UP_WORKSPACE': 'Setting up workspace...',
}


def _default_env_vars(sandbox_config: SandboxConfig) -> dict[str, str]:
    ret = {}
    for key in os.environ:
        if key.startswith('SANDBOX_ENV_'):
            sandbox_key = key.removeprefix('SANDBOX_ENV_')
            ret[sandbox_key] = os.environ[key]
    if sandbox_config.enable_auto_lint:
        ret['ENABLE_AUTO_LINT'] = 'true'
    return ret


class Runtime(FileEditRuntimeMixin):
    """The runtime is how the agent interacts with the external environment.
    This includes a bash sandbox, a browser, and filesystem interactions.

    sid is the session id, which is used to identify the current user session.
    """

    sid: str
    config: AppConfig
    initial_env_vars: dict[str, str]
    attach_to_existing: bool
    status_callback: Callable | None
    event_streams: List["EventStreamType"]
    _runtime_initialized: bool = False
    
    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"], # Changed from single EventStream to List[EventStream]
        user_id: str | None,
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = False,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
    ):  
        self.git_handler = GitHandler(
            execute_shell_fn=self._execute_shell_fn_git_handler
        )
        self.sid = sid
        self.event_streams = event_streams # Store the list of event streams
        for i, stream in enumerate(self.event_streams):
            # Create a unique callback_id for each stream subscription, e.g., runtime-KooderAgent
            # Ensure agent_name is not None for this to be fully unique, or use index as fallback.
            agent_id_suffix = stream.agent_name if stream.agent_name else f"stream_{i}"
            callback_id = f"{EventStreamSubscriber.RUNTIME.value}-{agent_id_suffix}"
            stream.subscribe(
                EventStreamSubscriber.RUNTIME, self.on_event, callback_id
            )
            logger.info(f"Runtime subscribed to event stream for agent: {stream.agent_name or f'stream_{i}'} with callback_id: {callback_id}")

        self.plugins = (
            copy.deepcopy(plugins) if plugins is not None and len(plugins) > 0 else []
        )
        # add VSCode plugin if not in headless mode
        if not headless_mode:
            self.plugins.append(VSCodeRequirement())

        self.status_callback = status_callback
        self.attach_to_existing = attach_to_existing

        self.config = copy.deepcopy(config)
        atexit.register(self.close)

        self.initial_env_vars = _default_env_vars(config.sandbox)
        if env_vars is not None:
            self.initial_env_vars.update(env_vars)

        self.provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens
            or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({})),
            # external_auth_id=user_id,
            # external_token_manager=True,
        )
        raw_env_vars: dict[str, str] = call_async_from_sync(
            self.provider_handler.get_env_vars, GENERAL_TIMEOUT, True, None, False
        )
        self.initial_env_vars.update(raw_env_vars)

        self._vscode_enabled = any(
            isinstance(plugin, VSCodeRequirement) for plugin in self.plugins
        )

        # Load mixins
        FileEditRuntimeMixin.__init__(
            self, enable_llm_editor=config.get_agent_config().enable_llm_editor
        )

        self.user_id = user_id

        # TODO: remove once done debugging expired github token
        self.prev_token: SecretStr | None = None

    @property
    def runtime_initialized(self) -> bool:
        return self._runtime_initialized
    
    def setup_initial_env(self) -> None:
        if self.attach_to_existing:
            return
        logger.debug(f'Adding env vars: {list(self.initial_env_vars.keys())}') # Log keys only for security
        self.add_env_vars(self.initial_env_vars)
        if self.config.sandbox.runtime_startup_env_vars:
            self.add_env_vars(self.config.sandbox.runtime_startup_env_vars)

    def close(self) -> None:
        """
        This should only be called by conversation manager or closing the session.
        If called for instance by error handling, it could prevent recovery.
        """
        pass

    @classmethod
    async def delete(cls, conversation_id: str) -> None:
        pass

    def log(self, level: str, message: str) -> None:
        message = f'[runtime {self.sid}] {message}'
        getattr(logger, level)(message, stacklevel=2)

    def send_status_message(self, message_id: str):
        """Sends a status message if the callback function was provided."""
        if self.status_callback:
            msg = STATUS_MESSAGES.get(message_id, '')
            self.status_callback('info', message_id, msg)

    def send_error_message(self, message_id: str, message: str):
        if self.status_callback:
            self.status_callback('error', message_id, message)

    # ====================================================================

    def add_env_vars(self, env_vars: dict[str, str]) -> None:
        env_vars_upper = {key.upper(): value for key, value in env_vars.items()}
        logger.debug(f"Adding env vars to runtime: {list(env_vars_upper.keys())}") # Log keys

        # Add env vars to the IPython shell (if Jupyter is used)
        if any(isinstance(plugin, JupyterRequirement) for plugin in self.plugins):
            code = 'import os\n'
            for key, value in env_vars_upper.items():
                # Note: json.dumps gives us nice escaping for free
                code += f'os.environ["{key}"] = {json.dumps(value)}\n'
            code += '\n'
            # This action will be processed by the runtime and its observation sent back via an event stream.
            # The specific stream doesn't matter as much for this internal setup action, 
            # but ideally, it's tied to a primary or system-level stream if one exists.
            # For now, this synchronous call implies direct execution within the runtime's context.
            self.run_ipython(IPythonRunCellAction(code=code))
            logger.debug('Added env vars to IPython')

        # Add env vars to the Bash shell and .bashrc for persistence
        cmd = ''
        bashrc_cmd = ''
        for key, value in env_vars_upper.items():
            # Note: json.dumps gives us nice escaping for free
            cmd += f'export {key}={json.dumps(value)}; '
            # Add to .bashrc if not already present
            bashrc_cmd += f'grep -q "^export {key}=" ~/.bashrc || echo "export {key}={json.dumps(value)}" >> ~/.bashrc; '
        if not cmd:
            return
        cmd = cmd.strip()
        
        obs = self.run(CmdRunAction(command=cmd))
        if not isinstance(obs, CmdOutputObservation) or obs.exit_code != 0:
            # Log specific env vars that failed if possible, or at least the keys
            logger.error(f'Failed to add env vars [{list(env_vars_upper.keys())}] to environment: {obs.content}')
            raise RuntimeError(f'Failed to add env vars to environment: {obs.content}')

        # Add to .bashrc for persistence
        bashrc_cmd = bashrc_cmd.strip()
        obs_bashrc = self.run(CmdRunAction(command=bashrc_cmd))
        if not isinstance(obs_bashrc, CmdOutputObservation) or obs_bashrc.exit_code != 0:
            logger.error(f'Failed to add env vars [{list(env_vars_upper.keys())}] to .bashrc: {obs_bashrc.content}')
            raise RuntimeError(f'Failed to add env vars to .bashrc: {obs_bashrc.content}')
        logger.debug(f"Successfully added env vars to bash and .bashrc: {list(env_vars_upper.keys())}")

    # Modified signature to include originating_stream
    def on_event(self, event: Event, originating_stream: "EventStreamType") -> None:
        if isinstance(event, Action):
            if originating_stream._queue_loop is None:
                logger.error(
                    f"EventStream for agent {originating_stream.agent_name} has no queue loop to schedule coroutine."
                )
                return

            # Schedule the async _handle_action coroutine to run on the event stream's loop
            asyncio.run_coroutine_threadsafe(
                self._handle_action(event, originating_stream),
                originating_stream._queue_loop,
            )

    # Modified signature for _export_latest_git_provider_tokens
    async def _export_latest_git_provider_tokens(self, event: Action, originating_stream: "EventStreamType") -> None:
        """
        Refresh runtime provider tokens when agent attemps to run action with provider token
        """
        if not self.user_id:
            return

        providers_called = ProviderHandler.check_cmd_action_for_provider_token_ref(
            event
        )

        if not providers_called:
            return

        logger.info(f'Fetching latest git provider tokens for runtime: {self.sid} due to action on stream: {originating_stream.agent_name}')
        env_vars = await self.provider_handler.get_env_vars(
            providers=providers_called, expose_secrets=False, get_latest=True
        )

        if not env_vars:
            return
        
        # Example for GitHub, extend if other providers are used similarly
        if ProviderType.GITHUB in env_vars:
            raw_token = env_vars[ProviderType.GITHUB].get_secret_value()
            # Simplified logging for token change
            logger.info(f"Updating GitHub token in runtime {self.sid} (length: {len(raw_token)})")
            self.prev_token = SecretStr(raw_token)

        try:
            # Secrets should be associated with the specific stream that triggered this action, if applicable,
            # or all streams if secrets are global to the runtime session.
            # For now, updating all, but this could be refined.
            for stream in self.event_streams:
                 await self.provider_handler.set_event_stream_secrets(stream, env_vars=env_vars)
            self.add_env_vars(self.provider_handler.expose_env_vars(env_vars))
        except Exception as e:
            logger.warning(f'Failed to export latest git provider tokens to runtime: {self.sid}, {e}')

    # Enhanced error handling with comprehensive logging and proper observation flow

    async def _handle_action(self, event: Action, originating_stream: "EventStreamType") -> None:
        # logger.info(f"🔍 RUNTIME_DEBUG: Starting _handle_action for {event.action} on stream {originating_stream.agent_name}")
        
        if event.timeout is None:
            event.set_hard_timeout(self.config.sandbox.timeout, blocking=False)
        assert event.timeout is not None
        
        try:
            # logger.info(f"🔍 RUNTIME_DEBUG: About to export git tokens for action {event.id}")
            await self._export_latest_git_provider_tokens(event, originating_stream)
            
            # logger.info(f"🔍 RUNTIME_DEBUG: About to call run_action for {event.action}")
            if isinstance(event, MCPAction):
                observation: Observation = await self.call_tool_mcp(event)
            else:
                observation = await call_sync_from_async(self.run_action, event)
            # logger.info(f"🔍 RUNTIME_DEBUG: run_action completed successfully, got observation type: {type(observation).__name__}")
            
        except Exception as e:
            error_message = f'{type(e).__name__}: {str(e)}'
            # logger.info(f"🔍 RUNTIME_DEBUG: Exception caught in _handle_action: {error_message}")
            # logger.info(f"🔍 RUNTIME_DEBUG: Exception type: {type(e)}")
            # logger.info(f"🔍 RUNTIME_DEBUG: Full exception: {repr(e)}")
            
            # Check if this is a recoverable error that should just be sent to LLM
            if self._is_recoverable_error(e):
                # logger.info(f"🔍 RUNTIME_DEBUG: Error classified as RECOVERABLE, creating ErrorObservation")
                # Return ErrorObservation through normal flow instead of directly adding to stream
                observation = ErrorObservation(
                    content=f"Action failed: {error_message}. Please try a different approach."
                )
                observation._cause = event.id
                observation.tool_call_metadata = event.tool_call_metadata
                # logger.info(f"🔍 RUNTIME_DEBUG: Created ErrorObservation, will process normally")
            else:
                # logger.info(f"🔍 RUNTIME_DEBUG: Error classified as CRITICAL, using system error handling")
                # Critical errors - use existing error handling
                err_id = self._get_error_id(e)
                self.log('error', f'CRITICAL error while running action: {error_message} on stream {originating_stream.agent_name}')
                self.log('error', f'Problematic action: {str(event)}')
                self.send_error_message(err_id, error_message)
                return

        # Normal observation processing flow
        # logger.info(f"🔍 RUNTIME_DEBUG: Processing observation normally, setting cause and metadata")
        observation._cause = event.id
        observation.tool_call_metadata = event.tool_call_metadata

        source = event.source if event.source else EventSource.AGENT
        if isinstance(observation, NullObservation):
            # logger.info(f"🔍 RUNTIME_DEBUG: Got NullObservation, returning without adding to stream")
            return
        
        # logger.info(f"🔍 RUNTIME_DEBUG: Adding observation to stream for agent {originating_stream.agent_name}")
        originating_stream.add_event(observation, source)
        # logger.info(f"🔍 RUNTIME_DEBUG: Successfully added observation to stream")

    def _is_recoverable_error(self, error: Exception) -> bool:
        """Check if error should be silently sent to LLM instead of stopping system."""
        
        error_msg_lower = str(error).lower()
        
        # Recoverable errors - send to LLM silently
        recoverable_patterns = [
            'tree_sitter',           # Missing syntax highlighting packages
            'language not supported',
            'language css is not supported',
            'module not found',      # Missing optional modules  
            'import error',          # Import issues for optional features
            'no module named',
            'syntax error',          # Code syntax issues
            'invalid syntax',
            'indentation error',
        ]
        
        if any(pattern in error_msg_lower for pattern in recoverable_patterns):
            return True
            
        # Critical errors that should stop system
        critical_patterns = [
            'permission denied',
            'connection refused', 
            'no space left on device',
            'out of memory',
            'cannot allocate memory',
        ]
        
        if any(pattern in error_msg_lower for pattern in critical_patterns):
            return False
            
        # Check error types
        critical_error_types = (
            httpx.NetworkError,
            AgentRuntimeDisconnectedError, 
            ConnectionError,
        )
        
        if isinstance(error, critical_error_types):
            return False
            
        # Default to recoverable - let LLM handle unknown errors
        return True

    def _get_error_id(self, error: Exception) -> str:
        """Get appropriate error ID for critical errors."""
        if isinstance(error, (httpx.NetworkError, AgentRuntimeDisconnectedError)):
            return 'STATUS$ERROR_RUNTIME_DISCONNECTED'
        elif isinstance(error, (OSError, PermissionError)):
            return 'STATUS$ERROR_FILESYSTEM'
        elif 'memory' in str(error).lower():
            return 'STATUS$ERROR_OUT_OF_MEMORY'
        else:
            return 'STATUS$ERROR_CRITICAL'

    def clone_repo(
        self,
        git_provider_tokens: PROVIDER_TOKEN_TYPE,
        selected_repository: str,
        selected_branch: str | None,
    ) -> str:
        if (
            ProviderType.GITHUB not in git_provider_tokens
            or not git_provider_tokens[ProviderType.GITHUB].token
            or not selected_repository
        ):
            raise ValueError(
                'github_token and selected_repository must be provided to clone a repository'
            )

        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$SETTING_UP_WORKSPACE', 'Setting up workspace...'
            )

        github_token: SecretStr = git_provider_tokens[ProviderType.GITHUB].token
        token_value = github_token.get_secret_value()
        
        # Check if this is a GitHub App installation token (starts with ghs_)
        # GitHub App tokens need x-access-token as the username
        if token_value.startswith('ghs_'):
            url = f'https://x-access-token:{token_value}@github.com/{selected_repository}.git'
        else:
            # Regular personal access token or OAuth token
            url = f'https://{token_value}@github.com/{selected_repository}.git'
        
        dir_name = selected_repository.split('/')[-1]

        # Generate a random branch name to avoid conflicts
        random_str = ''.join(
            random.choices(string.ascii_lowercase + string.digits, k=8)
        )
        openhands_workspace_branch = f'openhands-workspace-{random_str}'

        # Clone repository command
        clone_command = f'git clone {url} {dir_name}'

        # Checkout to appropriate branch
        checkout_command = (
            f'git checkout {selected_branch}'
            if selected_branch
            else f'git checkout -b {openhands_workspace_branch}'
        )

        action = CmdRunAction(
            command=f'{clone_command} ; cd {dir_name} ; {checkout_command}',
        )
        self.log('info', f'Cloning repo: {selected_repository}')
        obs = self.run_action(action)
        
        # Check if clone was successful
        if isinstance(obs, CmdOutputObservation):
            if obs.exit_code != 0:
                self.log('error', f'Clone failed: {obs.content}')
                raise RuntimeError(f'Failed to clone repository: {obs.content}')
        
        return dir_name

    def maybe_run_setup_script(self):
        """Run .openhands/setup.sh if it exists in the workspace or repository."""
        setup_script = '.openhands/setup.sh'
        read_obs = self.read(FileReadAction(path=setup_script))
        if isinstance(read_obs, ErrorObservation):
            return

        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$SETTING_UP_WORKSPACE', 'Setting up workspace...'
            )

        action = CmdRunAction(f'chmod +x {setup_script} && source {setup_script}')
        obs = self.run_action(action)
        if isinstance(obs, CmdOutputObservation) and obs.exit_code != 0:
            self.log('error', f'Setup script failed: {obs.content}')
            
    @property
    def workspace_root(self) -> Path:
        """Return the workspace root path."""
        return Path(self.config.workspace_mount_path_in_sandbox)


    def get_microagents_from_selected_repo(
        self, selected_repository: str | None
    ) -> list[BaseMicroagent]:
        """Load microagents from the selected repository.
        If selected_repository is None, load microagents from the current workspace.
        This is the main entry point for loading microagents.
        """

        loaded_microagents: list[BaseMicroagent] = []
        microagents_dir = self.workspace_root / '.openhands' / 'microagents'
        repo_root = None
        if selected_repository:
            repo_root = self.workspace_root / selected_repository.split('/')[-1]
            microagents_dir = repo_root / '.openhands' / 'microagents'
        self.log(
            'info',
            f'Selected repo: {selected_repository}, loading microagents from {microagents_dir} (inside runtime)',
        )

        # Legacy Repo Instructions
        # Check for legacy .openhands_instructions file
        obs = self.read(
            FileReadAction(path=str(self.workspace_root / '.openhands_instructions'))
        )
        if isinstance(obs, ErrorObservation) and repo_root is not None:
            # If the instructions file is not found in the workspace root, try to load it from the repo root
            self.log(
                'debug',
                f'.openhands_instructions not present, trying to load from repository {microagents_dir=}',
            )
            obs = self.read(
                FileReadAction(path=str(repo_root / '.openhands_instructions'))
            )

        if isinstance(obs, FileReadObservation):
            self.log('info', 'openhands_instructions microagent loaded.')
            loaded_microagents.append(
                BaseMicroagent.load(
                    path='.openhands_instructions',
                    microagent_dir=None,
                    file_content=obs.content,
                )
            )

        # Load microagents from directory
        files = self.list_files(str(microagents_dir))
        if files:
            self.log('info', f'Found {len(files)} files in microagents directory.')
            zip_path = self.copy_from(str(microagents_dir))
            microagent_folder = tempfile.mkdtemp()

            # Properly handle the zip file
            with ZipFile(zip_path, 'r') as zip_file:
                zip_file.extractall(microagent_folder)

            # Add debug print of directory structure
            self.log('debug', 'Microagent folder structure:')
            for root, _, files in os.walk(microagent_folder):
                relative_path = os.path.relpath(root, microagent_folder)
                self.log('debug', f'Directory: {relative_path}/')
                for file in files:
                    self.log('debug', f'  File: {os.path.join(relative_path, file)}')

            # Clean up the temporary zip file
            zip_path.unlink()
            # Load all microagents using the existing function
            repo_agents, knowledge_agents = load_microagents_from_dir(microagent_folder)
            self.log(
                'info',
                f'Loaded {len(repo_agents)} repo agents and {len(knowledge_agents)} knowledge agents',
            )
            loaded_microagents.extend(repo_agents.values())
            loaded_microagents.extend(knowledge_agents.values())
            shutil.rmtree(microagent_folder)

        return loaded_microagents

    # Enhanced run_action with logging
    def run_action(self, action: Action) -> Observation:
        """Run an action and return the resulting observation.
        If the action is not runnable in any runtime, a NullObservation is returned.
        If the action is not supported by the current runtime, an ErrorObservation is returned.
        """
        # logger.info(f"🔍 RUNTIME_DEBUG: run_action called for {action.action}")
        
        if not action.runnable:
            # logger.info(f"🔍 RUNTIME_DEBUG: Action not runnable, returning appropriate observation")
            if isinstance(action, AgentThinkAction):
                return AgentThinkObservation('Your thought has been logged.')
            elif isinstance(action, TaskTrackingAction):
                # Use absolute path from workspace root
                task_file_path = f'{self.config.workspace_mount_path_in_sandbox}/.kooder/TASKS.md'
                # If `command` is `plan`, write the serialized task list to the file TASKS.md under `.kooder/`
                if action.command == 'plan':
                    content = '# Task List\n\n'
                    for i, task in enumerate(action.task_list, 1):
                        status_icon = {
                            'todo': '⏳',
                            'in_progress': '🔄',
                            'done': '✅',
                        }.get(task.get('status', 'todo'), '⏳')
                        content += f'{i}. {status_icon} {task.get("title", "")}\n'
                        content += f'   ID: {task.get("id", "")}\n'
                        if task.get("notes"):
                            content += f'   Notes: {task.get("notes", "")}\n'
                        if task.get("assigned_to"):
                            content += f'   Assigned to: {task.get("assigned_to", "")}\n'
                        content += '\n'
                    write_obs = self.write(
                        FileWriteAction(path=task_file_path, content=content)
                    )
                    if isinstance(write_obs, ErrorObservation):
                        return ErrorObservation(
                            f'Failed to write task list to .kooder/TASKS.md: {write_obs.content}'
                        )

                    return TaskTrackingObservation(
                        content=f'Task list has been updated with {len(action.task_list)} items.',
                        command=action.command,
                        task_list=action.task_list,
                    )
                elif action.command == 'view':
                    # If `command` is `view`, read the TASKS.md file and return its content
                    read_obs = self.read(FileReadAction(path=task_file_path))
                    if isinstance(read_obs, FileReadObservation):
                        return TaskTrackingObservation(
                            content=read_obs.content,
                            command=action.command,
                            task_list=[],  # Empty for view command
                        )
                    else:
                        return TaskTrackingObservation(  # Return observation if error occurs because file might not exist yet
                            command=action.command,
                            task_list=[],
                            content=f'Failed to read the task list. Error: {read_obs.content}',
                        )

            return NullObservation('')
            
        if (
            hasattr(action, 'confirmation_state')
            and action.confirmation_state
            == ActionConfirmationStatus.AWAITING_CONFIRMATION
        ):
            # logger.info(f"🔍 RUNTIME_DEBUG: Action awaiting confirmation, returning NullObservation")
            return NullObservation('')
            
        action_type = action.action  # type: ignore[attr-defined]
        if action_type not in ACTION_TYPE_TO_CLASS:
            # logger.info(f"🔍 RUNTIME_DEBUG: Unknown action type {action_type}")
            return ErrorObservation(f'Action {action_type} does not exist.')
            
        if not hasattr(self, action_type):
            # logger.info(f"🔍 RUNTIME_DEBUG: Action {action_type} not supported in current runtime")
            return ErrorObservation(
                f'Action {action_type} is not supported in the current runtime.'
            )
            
        if (
            getattr(action, 'confirmation_state', None)
            == ActionConfirmationStatus.REJECTED
        ):
            # logger.info(f"🔍 RUNTIME_DEBUG: Action rejected by user")
            return UserRejectObservation(
                'Action has been rejected by the user! Waiting for further user input.'
            )
        
        # logger.info(f"🔍 RUNTIME_DEBUG: Calling specific action method: {action_type}")
        
        # Add try-catch here to catch any exceptions from the specific action methods
        try:
            observation = getattr(self, action_type)(action)
            # logger.info(f"🔍 RUNTIME_DEBUG: Action method completed, got observation: {type(observation).__name__}")
            return observation
        except Exception as e:
            # logger.info(f"🔍 RUNTIME_DEBUG: Exception in action method {action_type}: {type(e).__name__}: {str(e)}")
            
            # Check if it's a recoverable error at this level too
            if self._is_recoverable_error(e):
                # logger.info(f"🔍 RUNTIME_DEBUG: Creating ErrorObservation for recoverable error in action method")
                error_obs = ErrorObservation(
                    content=f"Action {action_type} failed: {str(e)}. Please try a different approach."
                )
                error_obs._cause = action.id
                return error_obs
            else:
                # logger.info(f"🔍 RUNTIME_DEBUG: Re-raising critical error from action method")
                raise  # Re-raise critical errors to be handled at higher level


    # ====================================================================
    # Context manager
    # ====================================================================

    def __enter__(self) -> 'Runtime':
        return self

    def __exit__(self, exc_type, exc_value, traceback) -> None:
        self.close()

    @abstractmethod
    async def connect(self) -> None:
        pass
    
    @abstractmethod
    def get_mcp_config(
        self, extra_stdio_servers: list[MCPStdioServerConfig] | None = None
    ) -> MCPConfig:
        pass
    
    # ====================================================================
    # Action execution
    # ====================================================================

    @abstractmethod
    def run(self, action: CmdRunAction) -> Observation:
        pass

    @abstractmethod
    def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        pass

    @abstractmethod
    def read(self, action: FileReadAction) -> Observation:
        pass

    @abstractmethod
    def write(self, action: FileWriteAction) -> Observation:
        pass
    
    @abstractmethod
    def edit(self, action: FileEditAction) -> Observation:
        pass
    
    @abstractmethod
    def browse(self, action: BrowseURLAction) -> Observation:
        pass

    @abstractmethod
    def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
        pass
    
    @abstractmethod
    async def call_tool_mcp(self, action: MCPAction) -> Observation:
        pass
    
    # ====================================================================
    # File operations
    # ====================================================================

    @abstractmethod
    def copy_to(self, host_src: str, sandbox_dest: str, recursive: bool = False):
        raise NotImplementedError('This method is not implemented in the base class.')

    @abstractmethod
    def list_files(self, path: str | None = None) -> list[str]:
        """List files in the sandbox.

        If path is None, list files in the sandbox's initial working directory (e.g., /workspace).
        """
        raise NotImplementedError('This method is not implemented in the base class.')

    @abstractmethod
    def copy_from(self, path: str) -> Path:
        """Zip all files in the sandbox and return a path in the local filesystem."""
        raise NotImplementedError('This method is not implemented in the base class.')

    # ====================================================================
    # VSCode
    # ====================================================================

    @property
    def vscode_enabled(self) -> bool:
        return self._vscode_enabled

    @property
    def vscode_url(self) -> str | None:
        raise NotImplementedError('This method is not implemented in the base class.')

    @property
    def web_hosts(self) -> dict[str, int]:
        return {}

    # ====================================================================
    # Git
    # ====================================================================

    def _execute_shell_fn_git_handler(
        self, command: str, cwd: str | None
    ) -> CommandResult:
        """
        This function is used by the GitHandler to execute shell commands.
        """
        obs = self.run(CmdRunAction(command=command, is_static=True, cwd=cwd))
        exit_code = 0
        content = ''

        if hasattr(obs, 'exit_code'):
            exit_code = obs.exit_code
        if hasattr(obs, 'content'):
            content = obs.content

        return CommandResult(content=content, exit_code=exit_code)

    def get_git_changes(self, cwd: str) -> list[dict[str, str]]:
        self.git_handler.set_cwd(cwd)
        return self.git_handler.get_git_changes()

    def get_git_diff(self, file_path: str, cwd: str) -> dict[str, str]:
        self.git_handler.set_cwd(cwd)
        return self.git_handler.get_git_diff(file_path)

    @property
    def additional_agent_instructions(self) -> str:
        return ''
    
    def subscribe_to_shell_stream(
        self, callback: Callable[[str], None] | None = None
    ) -> bool:
        """
        Subscribe to shell command output stream.
        This method is meant to be overridden by runtime implementations
        that want to stream shell command output to external consumers.

        Args:
            callback: A function that will be called with each line of output from shell commands.
                     If None, any existing subscription will be removed.

        Returns False by default.
        """
        return False