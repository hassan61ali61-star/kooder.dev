import asyncio
import os
import tempfile
import threading
from abc import abstractmethod
from pathlib import Path
from typing import Any, List, TYPE_CHECKING 
from zipfile import ZipFile

import httpcore
import httpx
from tenacity import retry, retry_if_exception, stop_after_attempt, wait_exponential

from openhands.core.config import AppConfig
from openhands.core.config.mcp_config import (
    MCPConfig,
    MCPSSEServerConfig,
    MCPStdioServerConfig,
)
from openhands.core.exceptions import (
    AgentRuntimeTimeoutError,
)
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventStream
from openhands.events.action import (
    ActionConfirmationStatus,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileEditAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.action.action import Action
from openhands.events.action.files import FileEditSource
from openhands.events.action.mcp import MCPAction
from openhands.events.observation import (
    AgentThinkObservation,
    ErrorObservation,
    NullObservation,
    Observation,
    UserRejectObservation,
)
from openhands.events.serialization import event_to_dict, observation_from_dict
from openhands.events.serialization.action import ACTION_TYPE_TO_CLASS
from openhands.integrations.provider import PROVIDER_TOKEN_TYPE
from openhands.runtime.base import Runtime
from openhands.runtime.plugins import PluginRequirement
from openhands.runtime.utils.request import send_request
from openhands.utils.http_session import HttpSession
from openhands.utils.tenacity_stop import stop_if_should_exit

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType

def _is_retryable_error(exception):
    return isinstance(
        exception, (httpx.RemoteProtocolError, httpcore.RemoteProtocolError)
    )

def _is_recoverable_error(error: Exception) -> bool:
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
        httpcore.RemoteProtocolError,
        ConnectionError,
    )
    
    if isinstance(error, critical_error_types):
        return False
        
    # Default to recoverable - let LLM handle unknown errors
    return True


class ActionExecutionClient(Runtime):
    """Base class for runtimes that interact with the action execution server.

    This class contains shared logic between DockerRuntime and RemoteRuntime
    for interacting with the HTTP server defined in action_execution_server.py.
    """

    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"],
        user_id: str,        
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Any | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = True,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
        ):
        # logger.info(f"🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ called for sid={sid}")
        self.session = HttpSession()
        self.action_semaphore = threading.Semaphore(1)  # Ensure one action at a time
        self._runtime_closed: bool = False
        self._vscode_token: str | None = None  # initial dummy value
        self._last_updated_mcp_stdio_servers: list[MCPStdioServerConfig] = []
        super().__init__(
            config,
            event_streams,
            user_id,
            sid,
            plugins,
            env_vars,
            status_callback,
            attach_to_existing,
            headless_mode,
            git_provider_tokens,            
        )
        # logger.info(f"🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ completed")

    @abstractmethod
    def _get_action_execution_server_host(self) -> str:
        pass

    @retry(
        retry=retry_if_exception(_is_retryable_error),
        stop=stop_after_attempt(5) | stop_if_should_exit(),
        wait=wait_exponential(multiplier=1, min=4, max=15),
    )
    def _send_action_server_request(
        self,
        method: str,
        url: str,
        **kwargs,
    ) -> httpx.Response:
        """Send a request to the action execution server.

        Args:
            method: HTTP method (GET, POST, etc.)
            url: URL to send the request to
            **kwargs: Additional arguments to pass to requests.request()

        Returns:
            Response from the server

        Raises:
            AgentRuntimeError: If the request fails
        """
        # logger.info(f"🔍 RUNTIME_DEBUG: _send_action_server_request {method} {url}")
        try:
            response = send_request(self.session, method, url, **kwargs)
            # logger.info(f"🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: {response.status_code}")
            return response
        except Exception as e:
            # logger.info(f"🔍 RUNTIME_DEBUG: _send_action_server_request failed: {type(e).__name__}: {str(e)}")
            raise

    def check_if_alive(self) -> None:
        # logger.info(f"🔍 RUNTIME_DEBUG: check_if_alive called")
        response = self._send_action_server_request(
            'GET',
            f'{self._get_action_execution_server_host()}/alive',
            timeout=5,
        )
        assert response.is_closed
        # logger.info(f"🔍 RUNTIME_DEBUG: check_if_alive completed")

    def list_files(self, path: str | None = None) -> list[str]:
        """List files in the sandbox.

        If path is None, list files in the sandbox's initial working directory (e.g., /workspace).
        """
        # logger.info(f"🔍 RUNTIME_DEBUG: list_files called with path={path}")

        try:
            data = {}
            if path is not None:
                data['path'] = path

            response = self._send_action_server_request(
                'POST',
                f'{self._get_action_execution_server_host()}/list_files',
                json=data,
                timeout=10,
            )
            assert response.is_closed
            response_json = response.json()
            assert isinstance(response_json, list)
            # logger.info(f"🔍 RUNTIME_DEBUG: list_files completed, found {len(response_json)} files")
            return response_json
        except httpx.TimeoutException:
            # logger.info(f"🔍 RUNTIME_DEBUG: list_files timeout")
            raise TimeoutError('List files operation timed out')
        except Exception as e:
            # logger.info(f"🔍 RUNTIME_DEBUG: list_files failed: {type(e).__name__}: {str(e)}")
            raise

    def copy_from(self, path: str) -> Path:
        """Zip all files in the sandbox and return as a stream of bytes."""
        # logger.info(f"🔍 RUNTIME_DEBUG: copy_from called with path={path}")

        try:
            params = {'path': path}
            with self.session.stream(
                'GET',
                f'{self._get_action_execution_server_host()}/download_files',
                params=params,
                timeout=30,
            ) as response:
                with tempfile.NamedTemporaryFile(
                    suffix='.zip', delete=False
                ) as temp_file:
                    for chunk in response.iter_bytes():
                        temp_file.write(chunk)
                    temp_file.flush()
                    result_path = Path(temp_file.name)
                    # logger.info(f"🔍 RUNTIME_DEBUG: copy_from completed, saved to {result_path}")
                    return result_path
        except httpx.TimeoutException:
            # logger.info(f"🔍 RUNTIME_DEBUG: copy_from timeout")
            raise TimeoutError('Copy operation timed out')
        except Exception as e:
            # logger.info(f"🔍 RUNTIME_DEBUG: copy_from failed: {type(e).__name__}: {str(e)}")
            raise

    def copy_to(
        self, host_src: str, sandbox_dest: str, recursive: bool = False
    ) -> None:
        # logger.info(f"🔍 RUNTIME_DEBUG: copy_to called: {host_src} -> {sandbox_dest}, recursive={recursive}")
        
        if not os.path.exists(host_src):
            # logger.info(f"🔍 RUNTIME_DEBUG: copy_to source file not found: {host_src}")
            raise FileNotFoundError(f'Source file {host_src} does not exist')

        try:
            if recursive:
                with tempfile.NamedTemporaryFile(
                    suffix='.zip', delete=False
                ) as temp_zip:
                    temp_zip_path = temp_zip.name

                with ZipFile(temp_zip_path, 'w') as zipf:
                    for root, _, files in os.walk(host_src):
                        for file in files:
                            file_path = os.path.join(root, file)
                            arcname = os.path.relpath(
                                file_path, os.path.dirname(host_src)
                            )
                            zipf.write(file_path, arcname)

                upload_data = {'file': open(temp_zip_path, 'rb')}
            else:
                upload_data = {'file': open(host_src, 'rb')}

            params = {'destination': sandbox_dest, 'recursive': str(recursive).lower()}

            response = self._send_action_server_request(
                'POST',
                f'{self._get_action_execution_server_host()}/upload_file',
                files=upload_data,
                params=params,
                timeout=300,
            )
            # logger.info(f"🔍 RUNTIME_DEBUG: copy_to completed successfully, response: {response.text}")
            self.log(
                'debug',
                f'Copy completed: host:{host_src} -> runtime:{sandbox_dest}. Response: {response.text}',
            )
        except Exception as e:
            # logger.info(f"🔍 RUNTIME_DEBUG: copy_to failed: {type(e).__name__}: {str(e)}")
            raise
        finally:
            if recursive:
                os.unlink(temp_zip_path)
            self.log(
                'debug', f'Copy completed: host:{host_src} -> runtime:{sandbox_dest}'
            )

    def get_vscode_token(self) -> str:
        # logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token called, vscode_enabled={self.vscode_enabled}")
        
        if self.vscode_enabled and self._runtime_initialized:
            if self._vscode_token is not None:  # cached value
                # logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token returning cached token")
                return self._vscode_token
            response = self._send_action_server_request(
                'GET',
                f'{self._get_action_execution_server_host()}/vscode/connection_token',
                timeout=10,
            )
            response_json = response.json()
            assert isinstance(response_json, dict)
            if response_json['token'] is None:
                # logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token got null token")
                return ''
            self._vscode_token = response_json['token']
            # logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token got new token")
            return response_json['token']
        else:
            # logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token returning empty (not enabled or not initialized)")
            return ''

    def send_action_for_execution(self, action: Action) -> Observation:
        # logger.info(f"🔍 RUNTIME_DEBUG: send_action_for_execution called for {action.action}")
        
        if (
            isinstance(action, FileEditAction)
            and action.impl_source == FileEditSource.LLM_BASED_EDIT
        ):
            # logger.info(f"🔍 RUNTIME_DEBUG: Using LLM-based edit for FileEditAction")
            return self.llm_based_edit(action)

        # set timeout to default if not set
        if action.timeout is None:
            # We don't block the command if this is a default timeout action
            action.set_hard_timeout(self.config.sandbox.timeout, blocking=False)

        with self.action_semaphore:
            if not action.runnable:
                # logger.info(f"🔍 RUNTIME_DEBUG: Action not runnable in send_action_for_execution")
                if isinstance(action, AgentThinkAction):
                    return AgentThinkObservation('Your thought has been logged.')
                return NullObservation('')
                
            if (
                hasattr(action, 'confirmation_state')
                and action.confirmation_state
                == ActionConfirmationStatus.AWAITING_CONFIRMATION
            ):
                # logger.info(f"🔍 RUNTIME_DEBUG: Action awaiting confirmation in send_action_for_execution")
                return NullObservation('')
                
            action_type = action.action  # type: ignore[attr-defined]
            if action_type not in ACTION_TYPE_TO_CLASS:
                # logger.info(f"🔍 RUNTIME_DEBUG: Invalid action type in send_action_for_execution: {action_type}")
                raise ValueError(f'Action {action_type} does not exist.')
                
            if not hasattr(self, action_type):
                # logger.info(f"🔍 RUNTIME_DEBUG: Unsupported action in send_action_for_execution: {action_type}")
                return ErrorObservation(
                    f'Action {action_type} is not supported in the current runtime.',
                    error_id='AGENT_ERROR$BAD_ACTION',
                )
                
            if (
                getattr(action, 'confirmation_state', None)
                == ActionConfirmationStatus.REJECTED
            ):
                # logger.info(f"🔍 RUNTIME_DEBUG: Action rejected in send_action_for_execution")
                return UserRejectObservation(
                    'Action has been rejected by the user! Waiting for further user input.'
                )

            assert action.timeout is not None

            try:
                execution_action_body: dict[str, Any] = {
                    'action': event_to_dict(action),
                }
                response = self._send_action_server_request(
                    'POST',
                    f'{self._get_action_execution_server_host()}/execute_action',
                    json=execution_action_body,
                    # wait a few more seconds to get the timeout error from client side
                    timeout=action.timeout + 5,
                )
                assert response.is_closed
                output = response.json()
                obs = observation_from_dict(output)
                obs._cause = action.id  # type: ignore[attr-defined]
                # logger.info(f"🔍 RUNTIME_DEBUG: Got response from server, observation type: {type(obs).__name__}")
                return obs
                
            except httpx.TimeoutException:
                # logger.info(f"🔍 RUNTIME_DEBUG: HTTP timeout in send_action_for_execution")
                raise AgentRuntimeTimeoutError(
                    f'Runtime failed to return execute_action before the requested timeout of {action.timeout}s'
                )
            except Exception as e:
                # logger.info(f"🔍 RUNTIME_DEBUG: Exception in send_action_for_execution: {type(e).__name__}: {str(e)}")
                raise  # Re-raise to be handled at higher level

    def run(self, action: CmdRunAction) -> Observation:
        # logger.info(f"🔍 RUNTIME_DEBUG: run(CmdRunAction) called")
        return self.send_action_for_execution(action)

    def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        # logger.info(f"🔍 RUNTIME_DEBUG: run_ipython called")
        return self.send_action_for_execution(action)

    def read(self, action: FileReadAction) -> Observation:
        # logger.info(f"🔍 RUNTIME_DEBUG: read called")
        return self.send_action_for_execution(action)

    def write(self, action: FileWriteAction) -> Observation:
        # logger.info(f"🔍 RUNTIME_DEBUG: write called")
        return self.send_action_for_execution(action)

    def edit(self, action: FileEditAction) -> Observation:
        # logger.info(f"🔍 RUNTIME_DEBUG: edit called")
        return self.send_action_for_execution(action)

    def browse(self, action: BrowseURLAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: browse called")
        return self.send_action_for_execution(action)

    def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: browse_interactive called")
        return self.send_action_for_execution(action)

    def get_mcp_config(
        self, extra_stdio_servers: list[MCPStdioServerConfig] | None = None
    ) -> MCPConfig:
        # Add the runtime as another MCP server
        updated_mcp_config = self.config.mcp.model_copy()
        
        # Get current stdio servers
        current_stdio_servers: list[MCPStdioServerConfig] = list(
            updated_mcp_config.stdio_servers
        )
        if extra_stdio_servers:
            current_stdio_servers.extend(extra_stdio_servers)

        # Check if there are any new servers using the __eq__ operator
        new_servers = [
            server
            for server in current_stdio_servers
            if server not in self._last_updated_mcp_stdio_servers
        ]

        self.log(
            'debug',
            f'adding {len(new_servers)} new stdio servers to MCP config: {new_servers}',
        )

        # Only send update request if there are new servers
        if new_servers:
            # Use a union of current servers and last updated servers for the update
            # This ensures we don't lose any servers that might be missing from either list
            combined_servers = current_stdio_servers.copy()
            for server in self._last_updated_mcp_stdio_servers:
                if server not in combined_servers:
                    combined_servers.append(server)

            stdio_tools = [
                server.model_dump(mode='json') for server in combined_servers
            ]
            stdio_tools.sort(key=lambda x: x.get('name', ''))  # Sort by server name

            self.log(
                'debug',
                f'Updating MCP server with {len(new_servers)} new stdio servers (total: {len(combined_servers)})',
            )
            response = self._send_action_server_request(
                'POST',
                f'{self.action_execution_server_url}/update_mcp_server',
                json=stdio_tools,
                timeout=60,
            )
            
            if response.status_code != 200:
                self.log('warning', f'Failed to update MCP server: {response.text}')

            else:
                # Update our cached list with combined servers after successful update
                self._last_updated_mcp_stdio_servers = combined_servers.copy()
                self.log(
                    'debug',
                    f'Successfully updated MCP stdio servers, now tracking {len(combined_servers)} servers',
                )
            self.log(
                'info',
                f'Updated MCP config: {updated_mcp_config.sse_servers}',
            )
        else:
            self.log('debug', 'No new stdio servers to update')


        if len(self._last_updated_mcp_stdio_servers) > 0:
            # We should always include the runtime as an MCP server whenever there's > 0 stdio servers
            updated_mcp_config.sse_servers.append(
                MCPSSEServerConfig(
                    url=self.action_execution_server_url.rstrip('/') + '/mcp/sse',
                    # No API key by default. Child runtime can override this when appropriate
                    api_key=None,
                )
            )
            
        return updated_mcp_config

    async def call_tool_mcp(self, action: MCPAction) -> Observation:
        # Import here to avoid circular imports
        from openhands.mcp.utils import create_mcp_clients, call_tool_mcp as call_tool_mcp_handler
        from openhands.storage.settings.supabase_settings_store import SupabaseSettingsStore
        
        # ADDED: Populate deployment tokens from environment variables AND user settings
        if not action.deployment_tokens:
            action.deployment_tokens = {}
        
        # Priority 1: Check for Vercel token in env vars (for backward compatibility)
        if 'VERCEL_API_TOKEN' in self.initial_env_vars:
            action.deployment_tokens['vercel'] = self.initial_env_vars['VERCEL_API_TOKEN']
        
        # Priority 2: Load OAuth tokens from user settings (takes precedence)
        try:
            settings_store = await SupabaseSettingsStore.get_instance(self.config, self.user_id)
            user_settings = await settings_store.load()
            
            if user_settings and user_settings.deployment_tokens:
                for service, token_secret in user_settings.deployment_tokens.items():
                    if token_secret:
                        # OAuth token takes precedence over env var
                        action.deployment_tokens[service] = token_secret.get_secret_value()
                        self.log('debug', f"Loaded OAuth token for service: {service}")
        except Exception as e:
            self.log('debug', f"Could not load OAuth tokens from settings: {e}")
        
        # Get the updated MCP config
        updated_mcp_config = self.get_mcp_config()
        self.log(
            'debug',
            f'Creating MCP clients with servers: {updated_mcp_config.sse_servers}',
        )
        
        # MODIFIED: Pass deployment tokens when creating clients
        mcp_clients = await create_mcp_clients(
            updated_mcp_config.sse_servers, 
            updated_mcp_config.shttp_servers, 
            self.sid,
            deployment_tokens=action.deployment_tokens  # ADD THIS
        )
        
        # Call the tool and return the result
        result = await call_tool_mcp_handler(mcp_clients, action)
        
        return result


    def close(self) -> None:
        # Make sure we don't close the session multiple times
        # Can happen in evaluation
        if self._runtime_closed:
            return
        self._runtime_closed = True
        self.session.close()
