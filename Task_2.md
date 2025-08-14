# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc. And I have many agents like the main two agents Kooder and Executor and There is small agents avilable for kooder and Executor like General_Executor.

Now when my app show user its running app it show him the app in this format 'https://{dynamic_port'.kooder.dev this example'https://'5213.kooder.dev' but I saw another provider do the same but instead of the port it show like name like this url from the another provider/compatator 'https://work-1-mikijpncqujsmlbj.prod-runtime.all-hands.dev/' in real this is 'https://1200.all-hands.dev/' 
I'll give you some files to tell me what needed to be adjusted to do similar thing.
I use nginx and docker, if you need any other files tell me.


Note, you will see redis in share.py file if you need it.
docker-compose.yml:-
'''
services:
  reverse-proxy:
    image: nginx:latest
    network_mode: host
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - kooder
      
  kooder:
    image: ahmedatefabdelaziz62054/atef_hands:1.3
    container_name: kooder-app
    environment:
      # Critical: Disable EC2 metadata to force credential usage
      AWS_EC2_METADATA_DISABLED: "true"
      
      # Workspace configuration
      WORKSPACE_BASE: "/opt/workspace_base"
      WORKSPACE_MOUNT_PATH: "/opt/workspace_base"
      WORKSPACE_MOUNT_PATH_IN_SANDBOX: "/workspace"
      
      # GitHub
      GITHUB_APP_CLIENT_ID: 'Ov23lizmwDn6OnQIRQLY'
      
      # Supabase
      SUPABASE_URL: "https://itfmemhnvkilnfqdmaye.supabase.co"
      SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0Zm1lbWhudmtpbG5mcWRtYXllIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyMjAxNzY0OCwiZXhwIjoyMDM3NTkzNjQ4fQ.Di9NYjxF-eVBJ-7h5oE7f3LkH9afqvdowyNTT6lkFxg'
      SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0Zm1lbWhudmtpbG5mcWRtYXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjIwMTc2NDgsImV4cCI6MjAzNzU5MzY0OH0.KEXgWSNZ2mj5RGwxPMZrHayYx6FzYtBg0S6WL2vpxLs'
      
      # S3 Configuration (eu-west-3) - Use specific env vars
      AWS_ACCESS_KEY_ID: "AKIA4MTWJ7NM4TG4XLXX"
      AWS_SECRET_ACCESS_KEY: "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"
      AWS_S3_ENDPOINT: "https://s3.us-east-1.amazonaws.com"
      AWS_S3_SECURE: "true"
      AWS_S3_BUCKET: "kooder-s3"
      AWS_REGION: "us-east-1"
      
      # App settings
      APP_MODE: "oss"
      MY_DOMAIN: "https://kooder.dev"
      LOG_TO_FILE: "true"
      ENABLE_BILLING: "true"
      HIDE_LLM_SETTINGS: "true"
      
      # API Keys
      GOOGLE_API_KEY: "AIzaSyCrmXCIjgNw56kIsdSa0fCwHJScWTCnmXI"
      # ANTHROPIC_API_KEY: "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"
      # OPENAI_API_KEY: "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"
      # AZURE_OPENAI_API_KEY: "8R7nrZQJFLfQePWughSqLS5GyDCb45S2souaI4F9fl1ERqUQstt5JQQJ99BFACF24PCXJ3w3AAABACOGZoYH"
      # KIMI_API_KEY: "sk-ZrkKuDqmdRXHfpMxO6YZZedqeU7sJm2LXd43HzhnZMEw9hJN"
      # QWEN_API_KEY: "sk-0cf2911b77a742ea8940ec172d84cd6b"

      # Stripe
      STRIPE_SECRET_KEY: "sk_test_51QsgAr2UAUTfR0cmZX7nEY2NqH4wfV24CCa6NQulE4wr6GpkEKs2tjfLqgLw4YK3yOhDCNIVfRz7NA4SvjgEoxd900Fqt3CREh"
      STRIPE_WEBHOOK_SECRET: "whsec_xAcZKpKZCSXORYXCZ69qugdkIFc9shOG"
      
      # Redis
      REDIS_HOST: "master.kr-redis.05uotg.use1.cache.amazonaws.com:6379"
      
      # Logging
     # DEBUG: "true"
      
    ports:
      - "3000:3000"
    extra_hosts:
      - "host.docker.internal:host-gateway"
      - "169.254.169.254:127.0.0.1"  # Block EC2 metadata
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - ~/.openhands-state:/.openhands-state
      - /opt/workspace_base:/opt/workspace_base
    pull_policy: always
    stdin_open: true
    tty: true
'''
/nginx/conf.d# cat default.conf:-
''' 
# /etc/nginx/conf.d/default.conf

# Define connection upgrade variable
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

# Redirect all HTTP traffic to HTTPS
server {
    listen 80;
    server_name kooder.dev www.kooder.dev *.kooder.dev;
    # Permanently redirect to HTTPS
    return 301 https://$host$request_uri;
}

# Main server block for primary domain
server {
    listen 443 ssl;
    server_name kooder.dev www.kooder.dev;

    # SSL cert settings
    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Enable debug logging for troubleshooting
    error_log /var/log/nginx/kooder-debug.log debug;

    # Socket.IO handling
    location /socket.io/ {
        # Forward all Socket.IO traffic to backend
        proxy_pass http://127.0.0.1:3000/socket.io/;
        
        # Enable WebSockets
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        
        # Critical for proper routing
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Long connection timeouts for Socket.IO
        proxy_connect_timeout 7d;
        proxy_send_timeout 7d; 
        proxy_read_timeout 7d;
        
        # Disable buffering to ensure real-time delivery
        proxy_buffering off;
        
        # Important for Socket.IO events
        tcp_nodelay on;
        
        # Allow web socket connections to stay open
        keepalive_timeout 65;
        
        # No client body size limit for websocket
        client_max_body_size 0;
    }

    # Standard traffic
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
    }
}

# Wildcard server block for subdomains
server {
    listen 443 ssl;
    server_name ~^(?<appsubdomain>[^.]+)\.kooder\.dev$;

    # SSL cert settings
    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Higher timeouts for sandbox applications - MOVED OUTSIDE THE LOCATION BLOCK
    proxy_connect_timeout 300s;
    proxy_send_timeout 300s;
    proxy_read_timeout 300s;

    # Socket.IO handling with subdomain awareness
    location /socket.io/ {
        # Route based on subdomain - IMPORTANT: Changed to 127.0.0.1
        if ($appsubdomain ~ ^[0-9]+$) {
            proxy_pass http://127.0.0.1:$appsubdomain/socket.io/;
        }
        # Default fallback
        proxy_pass http://127.0.0.1:3000/socket.io/;
        
        # Enable WebSockets
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        
        # Critical for proper routing
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Standard traffic - IMPORTANT: Changed to 127.0.0.1 
    location / {
        # Route based on subdomain
        if ($appsubdomain ~ ^[0-9]+$) {
            proxy_pass http://127.0.0.1:$appsubdomain;
        }
        # Default fallback
        proxy_pass http://127.0.0.1:3000;
        
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
        
        # WebSocket support
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
    }
}
'''
openhands\runtime\impl\docker\docker_runtime.py:-
'''
from functools import lru_cache
from typing import Callable, List, TYPE_CHECKING # Add List and TYPE_CHECKING
from uuid import UUID

import docker
import httpx
import tenacity
from docker.models.containers import Container

from openhands.core.config import AppConfig
from openhands.core.exceptions import (
    AgentRuntimeDisconnectedError,
    AgentRuntimeNotFoundError,
)
from openhands.core.logger import DEBUG, DEBUG_RUNTIME
from openhands.core.logger import openhands_logger as logger
from openhands.runtime.builder import DockerRuntimeBuilder
from openhands.runtime.impl.action_execution.action_execution_client import (
    ActionExecutionClient,
)
from openhands.runtime.impl.docker.containers import stop_all_containers
from openhands.runtime.plugins import PluginRequirement
from openhands.runtime.utils import find_available_tcp_port
from openhands.runtime.utils.command import get_action_execution_server_startup_command
from openhands.runtime.utils.log_streamer import LogStreamer
from openhands.runtime.utils.runtime_build import build_runtime_image
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.shutdown_listener import add_shutdown_listener
from openhands.utils.tenacity_stop import stop_if_should_exit
if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType
    
CONTAINER_NAME_PREFIX = 'openhands-runtime-'

EXECUTION_SERVER_PORT_RANGE = (30000, 39999)
VSCODE_PORT_RANGE = (40000, 49999)
APP_PORT_RANGE_1 = (50000, 54999)
APP_PORT_RANGE_2 = (55000, 59999)


def _is_retryable_wait_until_alive_error(exception):
    if isinstance(exception, tenacity.RetryError):
        cause = exception.last_attempt.exception()
        return _is_retryable_wait_until_alive_error(cause)

    return isinstance(
        exception, (ConnectionError, httpx.NetworkError, httpx.RemoteProtocolError)
    )


class DockerRuntime(ActionExecutionClient):
    """This runtime will subscribe the event stream.

    When receive an event, it will send the event to runtime-client which run inside the docker environment.

    Args:
        config (AppConfig): The application configuration.
        event_stream (EventStream): The event stream to subscribe to.
        sid (str, optional): The session ID. Defaults to 'default'.
        plugins (list[PluginRequirement] | None, optional): List of plugin requirements. Defaults to None.
        env_vars (dict[str, str] | None, optional): Environment variables to set. Defaults to None.
    """

    _shutdown_listener_id: UUID | None = None

    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"],
        user_id: str,
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = True,
    ):
        if not DockerRuntime._shutdown_listener_id:
            DockerRuntime._shutdown_listener_id = add_shutdown_listener(
                lambda: stop_all_containers(CONTAINER_NAME_PREFIX)
            )

        self.config = config
        self._runtime_initialized: bool = False
        self.status_callback = status_callback

        self._host_port = -1
        self._container_port = -1
        self._vscode_port = -1
        self._app_ports: list[int] = []

        self.docker_client: docker.DockerClient = self._init_docker_client()
        self.api_url = f'{self.config.sandbox.local_runtime_url}:{self._container_port}'

        self.base_container_image = self.config.sandbox.base_container_image
        self.runtime_container_image = self.config.sandbox.runtime_container_image
        self.container_name = CONTAINER_NAME_PREFIX + sid
        self.container: Container | None = None

        self.runtime_builder = DockerRuntimeBuilder(self.docker_client)

        # Buffer for container logs
        self.log_streamer: LogStreamer | None = None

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
        )

        # Log runtime_extra_deps after base class initialization so self.sid is available
        if self.config.sandbox.runtime_extra_deps:
            self.log(
                'debug',
                f'Installing extra user-provided dependencies in the runtime image: {self.config.sandbox.runtime_extra_deps}',
            )

    def _get_action_execution_server_host(self):
        return self.api_url

    async def connect(self):
        # self.send_status_message('STATUS$STARTING_RUNTIME')
        try:
            await call_sync_from_async(self._attach_to_container)
        except docker.errors.NotFound as e:
            if self.attach_to_existing:
                self.log(
                    'error',
                    f'Container {self.container_name} not found.',
                )
                raise AgentRuntimeDisconnectedError from e
            if self.runtime_container_image is None:
                if self.base_container_image is None:
                    raise ValueError(
                        'Neither runtime container image nor base container image is set'
                    )
                # self.send_status_message('STATUS$STARTING_CONTAINER')
                self.runtime_container_image = build_runtime_image(
                    self.base_container_image,
                    self.runtime_builder,
                    platform=self.config.sandbox.platform,
                    extra_deps=self.config.sandbox.runtime_extra_deps,
                    force_rebuild=self.config.sandbox.force_rebuild_runtime,
                    extra_build_args=self.config.sandbox.runtime_extra_build_args,
                )

            self.log(
                'info', f'Starting runtime with image: {self.runtime_container_image}'
            )
            await call_sync_from_async(self._init_container)
            # self.log(
            #     'info',
            #     f'Container started: {self.container_name}. VSCode URL: {self.vscode_url}',
            # )

        # if DEBUG_RUNTIME:
        #     self.log_streamer = LogStreamer(self.container, self.log)
        # else:
        #     self.log_streamer = None

        # if not self.attach_to_existing:
        #     self.log('info', f'Waiting for client to become ready at {self.api_url}...')
        #     self.send_status_message('STATUS$WAITING_FOR_CLIENT')

        await call_sync_from_async(self._wait_until_alive)

        # if not self.attach_to_existing:
        #     self.log('info', 'Runtime is ready.')

        if not self.attach_to_existing:
            await call_sync_from_async(self.setup_initial_env)

        # self.log(
        #     'debug',
        #     f'Container initialized with plugins: {[plugin.name for plugin in self.plugins]}. VSCode URL: {self.vscode_url}',
        # )
        if not self.attach_to_existing:
            self.send_status_message(' ')
        self._runtime_initialized = True

    @staticmethod
    @lru_cache(maxsize=1)
    def _init_docker_client() -> docker.DockerClient:
        try:
            return docker.from_env()
        except Exception as ex:
            logger.error(
                'Launch docker client failed. Please make sure you have installed docker and started docker desktop/daemon.',
            )
            raise ex

    def _init_container(self):
        # self.log('debug', 'Preparing to start container...')
        self.send_status_message('STATUS$PREPARING_CONTAINER')
        self._host_port = self._find_available_port(EXECUTION_SERVER_PORT_RANGE)
        self._container_port = self._host_port
        self._vscode_port = self._find_available_port(VSCODE_PORT_RANGE)
        self._app_ports = [
            self._find_available_port(APP_PORT_RANGE_1),
            self._find_available_port(APP_PORT_RANGE_2),
        ]
        self.api_url = f'{self.config.sandbox.local_runtime_url}:{self._container_port}'

        use_host_network = self.config.sandbox.use_host_network
        network_mode: str | None = 'host' if use_host_network else None

        # Initialize port mappings
        port_mapping: dict[str, list[dict[str, str]]] | None = None
        if not use_host_network:
            port_mapping = {
                f'{self._container_port}/tcp': [
                    {
                        'HostPort': str(self._host_port),
                        'HostIp': self.config.sandbox.runtime_binding_address,
                    }
                ],
            }

            if self.vscode_enabled:
                port_mapping[f'{self._vscode_port}/tcp'] = [
                    {
                        'HostPort': str(self._vscode_port),
                        'HostIp': self.config.sandbox.runtime_binding_address,
                    }
                ]

            for port in self._app_ports:
                port_mapping[f'{port}/tcp'] = [
                    {
                        'HostPort': str(port),
                        'HostIp': self.config.sandbox.runtime_binding_address,
                    }
                ]
        else:
            self.log(
                'warn',
                'Using host network mode. If you are using MacOS, please make sure you have the latest version of Docker Desktop and enabled host network feature: https://docs.docker.com/network/drivers/host/#docker-desktop',
            )

        # Combine environment variables
        environment = {
            'port': str(self._container_port),
            'PYTHONUNBUFFERED': '1',
            'VSCODE_PORT': str(self._vscode_port),
            'PIP_BREAK_SYSTEM_PACKAGES': '1',
        }
        if self.config.debug or DEBUG:
            environment['DEBUG'] = 'true'
        # also update with runtime_startup_env_vars
        environment.update(self.config.sandbox.runtime_startup_env_vars)

        # Create user-specific workspace path
        import os
        user_workspace_path = f"/opt/workspace_base/{self.user_id}/{self.sid}"
        
        # Ensure the directory exists with proper error handling
        try:
            # Create all parent directories as well
            os.makedirs(user_workspace_path, exist_ok=True)
            
            # Verify the directory was created and is accessible
            if not os.path.exists(user_workspace_path):
                raise RuntimeError(f"Failed to create workspace directory: {user_workspace_path}")
                        
        except Exception as e:
            self.log('error', f'Failed to create user workspace: {e}')
            # Fallback to base workspace if user-specific creation fails
            user_workspace_path = self.config.workspace_mount_path
            self.log('warning', f'Falling back to base workspace: {user_workspace_path}')
        

        # Use user-specific workspace path
        volumes = {
            user_workspace_path: {
                'bind': self.config.workspace_mount_path_in_sandbox,
                'mode': 'rw',
            }
        }


        command = get_action_execution_server_startup_command(
            server_port=self._container_port,
            plugins=self.plugins,
            app_config=self.config,
        )

        if self.config.sandbox.enable_gpu:
            gpu_ids = self.config.sandbox.cuda_visible_devices
            if gpu_ids is None:
                device_requests = [
                    docker.types.DeviceRequest(capabilities=[['gpu']], count=-1)
                ]
            else:
                device_requests = [
                    docker.types.DeviceRequest(
                        capabilities=[['gpu']],
                        device_ids=[str(i) for i in gpu_ids.split(',')],
                    )
                ]
        else:
            device_requests = None
        
        try:
            self.container = self.docker_client.containers.run(
                self.runtime_container_image,
                command=command,
                # Override the default 'bash' entrypoint because the command is a binary.
                entrypoint=[],
                network_mode=network_mode,
                ports=port_mapping,
                working_dir='/openhands/code/',  # do not change this!
                name=self.container_name,
                detach=True,
                environment=environment,
                volumes=volumes,
                device_requests=device_requests,
                **(self.config.sandbox.docker_runtime_kwargs or {}),
            )
            self.log('debug', f'Container started. Server url: {self.api_url}')
            self.send_status_message('STATUS$CONTAINER_STARTED')
        except docker.errors.APIError as e:
            if '409' in str(e):
                self.log(
                    'warning',
                    f'Container {self.container_name} already exists. Removing...',
                )
                stop_all_containers(self.container_name)
                return self._init_container()

            else:
                self.log(
                    'error',
                    f'Error: Instance {self.container_name} FAILED to start container!\n',
                )
                self.log('error', str(e))
                raise e
        except Exception as e:
            self.log(
                'error',
                f'Error: Instance {self.container_name} FAILED to start container!\n',
            )
            self.log('error', str(e))
            self.close()
            raise e

    def _attach_to_container(self):
        self.container = self.docker_client.containers.get(self.container_name)
        if self.container.status == 'exited':
            self.container.start()

        config = self.container.attrs['Config']
        for env_var in config['Env']:
            if env_var.startswith('port='):
                self._host_port = int(env_var.split('port=')[1])
                self._container_port = self._host_port
            elif env_var.startswith('VSCODE_PORT='):
                self._vscode_port = int(env_var.split('VSCODE_PORT=')[1])

        self._app_ports = []
        exposed_ports = config.get('ExposedPorts')
        if exposed_ports:
            for exposed_port in exposed_ports.keys():
                exposed_port = int(exposed_port.split('/tcp')[0])
                if (
                    exposed_port != self._host_port
                    and exposed_port != self._vscode_port
                ):
                    self._app_ports.append(exposed_port)

        self.api_url = f'{self.config.sandbox.local_runtime_url}:{self._container_port}'
        self.log(
            'debug',
            f'attached to container: {self.container_name} {self._container_port} {self.api_url}',
        )

    @tenacity.retry(
        stop=tenacity.stop_after_delay(120) | stop_if_should_exit(),
        retry=tenacity.retry_if_exception(_is_retryable_wait_until_alive_error),
        reraise=True,
        wait=tenacity.wait_fixed(2),
    )
    def _wait_until_alive(self):
        try:
            container = self.docker_client.containers.get(self.container_name)
            if container.status == 'exited':
                raise AgentRuntimeDisconnectedError(
                    f'Container {self.container_name} has exited.'
                )
        except docker.errors.NotFound:
            raise AgentRuntimeNotFoundError(
                f'Container {self.container_name} not found.'
            )

        self.check_if_alive()

    def close(self, rm_all_containers: bool | None = None):
        """Closes the DockerRuntime and associated objects

        Parameters:
        - rm_all_containers (bool): Whether to remove all containers with the 'openhands-sandbox-' prefix
        """
        super().close()
        if self.log_streamer:
            self.log_streamer.close()

        if rm_all_containers is None:
            rm_all_containers = self.config.sandbox.rm_all_containers

        if self.config.sandbox.keep_runtime_alive or self.attach_to_existing:
            return
        close_prefix = (
            CONTAINER_NAME_PREFIX if rm_all_containers else self.container_name
        )
        stop_all_containers(close_prefix)

    def _is_port_in_use_docker(self, port):
        containers = self.docker_client.containers.list()
        for container in containers:
            container_ports = container.ports
            if str(port) in str(container_ports):
                return True
        return False

    def _find_available_port(self, port_range, max_attempts=5):
        port = port_range[1]
        for _ in range(max_attempts):
            port = find_available_tcp_port(port_range[0], port_range[1])
            if not self._is_port_in_use_docker(port):
                return port
        # If no port is found after max_attempts, return the last tried port
        return port

    @property
    def vscode_url(self) -> str | None:
        token = super().get_vscode_token()
        if not token:
            return None

        vscode_url = f'https://{self._vscode_port}.kooder.dev/?tkn={token}&folder={self.config.workspace_mount_path_in_sandbox}'
        return vscode_url

    @property
    def web_hosts(self):
        hosts: dict[str, int] = {}

        for port in self._app_ports:
            hosts[f'https://{port}.kooder.dev'] = port

        return hosts

    def pause(self):
        """Pause the runtime by stopping the container.
        This is different from container.stop() as it ensures environment variables are properly preserved."""
        if not self.container:
            raise RuntimeError('Container not initialized')

        # First, ensure all environment variables are properly persisted in .bashrc
        # This is already handled by add_env_vars in base.py

        # Stop the container
        self.container.stop()
        self.log('debug', f'Container {self.container_name} paused')

    def resume(self):
        """Resume the runtime by starting the container.
        This is different from container.start() as it ensures environment variables are properly restored."""
        if not self.container:
            raise RuntimeError('Container not initialized')

        # Start the container
        self.container.start()
        self.log('debug', f'Container {self.container_name} resumed')

        # Wait for the container to be ready
        self._wait_until_alive()

    @classmethod
    async def delete(cls, conversation_id: str):
        docker_client = cls._init_docker_client()
        try:
            container_name = CONTAINER_NAME_PREFIX + conversation_id
            container = docker_client.containers.get(container_name)
            container.remove(force=True)
        except docker.errors.APIError:
            pass
        except docker.errors.NotFound:
            pass
        finally:
            docker_client.close()
'''
share.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/shared.py
# Action: REPLACE
# Changes: [Fixed Socket.IO initialization and reference sharing]

import os
import asyncio

import socketio
from dotenv import load_dotenv
from supabase import AsyncClient, ClientOptions, acreate_client
from pydantic import SecretStr

from openhands.core.config import load_app_config, AppConfig, LLMConfig
from openhands.core.config.agent_config import AgentConfig
from openhands.core.logger import openhands_logger as logger
from openhands.server.config.server_config import load_server_config, ServerConfig
from openhands.server.conversation_manager.conversation_manager import ConversationManager
from openhands.server.monitoring import MonitoringListener
from openhands.storage import get_file_store
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.settings.settings_store import SettingsStore
from openhands.utils.import_utils import get_impl
from openhands.core.config.condenser_config import LLMAttentionCondenserConfig

load_dotenv()

# --- Configuration Loading ---
config: AppConfig = load_app_config()
server_config: ServerConfig = load_server_config()




# Configure multiple LLMs for different agents
# Create three different LLM configurations
llm1 = LLMConfig(
    model="gemini/gemini-2.5-flash-preview-05-20",
    api_key=SecretStr(os.environ.get("GOOGLE_API_KEY", "")),
    reasoning_effort='high',
    temperature=1.0,
)
    
llm2 = LLMConfig(
    model="gemini/gemini-2.5-pro",
    api_key=SecretStr(os.environ.get("GOOGLE_API_KEY", "")),
    reasoning_effort='high',
    temperature=1.0,
)

sm_llm = LLMConfig(
    model="gemini/gemini-2.5-flash-lite",
    api_key=SecretStr(os.environ.get("GOOGLE_API_KEY", "")),
    reasoning_effort='high',
    temperature=1.0,
)
conversation_title_llm = LLMConfig(
    model="gemini/gemini-2.5-flash-lite",
    api_key=SecretStr(os.environ.get("GOOGLE_API_KEY", "")),
    reasoning_effort= None,
    temperature=1.0,
)
draft_editor = LLMConfig(
    model="gemini/gemini-2.5-flash-lite-preview-06-17",
    api_key=SecretStr(os.environ.get("GOOGLE_API_KEY", "")),
    reasoning_effort='high',
    temperature=1.0,
)

bedrock_model = LLMConfig(
    model="bedrock/us.anthropic.claude-sonnet-4-20250514-v1:0",
    aws_access_key_id=SecretStr(os.environ.get("AWS_ACCESS_KEY_ID", "")),
    aws_secret_access_key=SecretStr(os.environ.get("AWS_SECRET_ACCESS_KEY", "")),   
    aws_region_name=os.getenv('AWS_REGION', 'us-east-1'),
)

anthropic_model = LLMConfig(
    model="claude-sonnet-4-20250514",
    api_key=SecretStr(os.environ.get("ANTHROPIC_API_KEY", "")),
    temperature=1.0,
    reasoning_effort='low',
)

# OpenAI models configuration
openai_model = LLMConfig(
    model="o3-2025-04-16",
    api_key=SecretStr(os.environ.get("OPENAI_API_KEY", "")),
    temperature=1.0,
    reasoning_effort='high',
)
gpt_5 = openai_model = LLMConfig(
    model="gpt-5-2025-08-07",
    api_key=SecretStr(os.environ.get("OPENAI_API_KEY", "")),
    temperature=1.0,
    reasoning_effort='meduim',
    verbosity='high', 
)
gpt_5_mini = openai_model = LLMConfig(
    model="gpt-5-mini-2025-08-07",
    api_key=SecretStr(os.environ.get("OPENAI_API_KEY", "")),
    temperature=1.0,
    reasoning_effort='high',
    verbosity='high', 

)
gpt_5_nano = openai_model = LLMConfig(
    model="gpt-5-nano-2025-08-07",
    api_key=SecretStr(os.environ.get("OPENAI_API_KEY", "")),
    temperature=1.0,
    reasoning_effort='high',
    verbosity='high',  

)
# Azure OpenAI o4-mini configuration
azure_o4_mini = LLMConfig(
    model="azure/o4-mini",
    api_key=SecretStr(os.environ.get("AZURE_OPENAI_API_KEY", "")),
    base_url="https://kooder.openai.azure.com/",
    api_version="2025-01-01-preview",
    temperature=1.0,
    reasoning_effort='high',
)

kimi_k2_model = LLMConfig(
    model="moonshot/kimi-k2-0711-preview",
    api_key=SecretStr(os.environ.get("KIMI_API_KEY", "")),
    base_url="https://api.moonshot.ai/v1",
    temperature=1.0,
    reasoning_effort='high',
)

qwen_model = LLMConfig(
    model="dashscope/qwen3-coder-plus-2025-07-22",
    api_key=SecretStr(os.environ.get("QWEN_API_KEY", "")),
    temperature=1.0,
    base_url="https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
)

# Add these condenser configurations after your LLM configurations
# and before the agent configurations

# Create LLMAttentionCondenser configurations
# Option 1: Use a smaller/faster model for attention (recommended)
attention_condenser_fast = LLMAttentionCondenserConfig(
    type='llm_attention',
    llm_config=sm_llm,  # Uses the fast gemini-2.0-flash-lite model
    max_size=100,
    keep_first=1
)

# Option 2: Use a more capable model for attention (more accurate but slower)
attention_condenser_smart = LLMAttentionCondenserConfig(
    type='llm_attention',
    llm_config=sm_llm,  # Uses gemini-2.5-flash-lite with reasoning
    max_size=150,
    keep_first=2
)

# Option 3: Use the main model for attention (most accurate but slowest)
attention_condenser_premium = LLMAttentionCondenserConfig(
    type='llm_attention',
    llm_config=llm2,  # Uses your main gemini-2.5-pro model
    max_size=200,
    keep_first=2
)



# Add them to the config with unique names
config.llms["llm1"] = llm1
config.llms["llm2"] = llm2
config.llms["draft_editor"] = draft_editor
config.llms["sm_llm"] = sm_llm
config.llms["anthropic_model"] = anthropic_model
config.llms["openai_model"] = openai_model
config.llms["bedrock_model"] = bedrock_model
config.llms["azure_o4_mini"] = azure_o4_mini  
config.llms["kimi_k2_model"] = kimi_k2_model  
config.llms["qwen_model"] = qwen_model  
config.llms["gpt_5"] = gpt_5
config.llms["gpt_5_mini"] = gpt_5_mini
config.llms["gpt_5_nano"] = gpt_5_nano
config.llms["conversation_title_llm"] = conversation_title_llm

# Configure agent configs to use specific LLMs
agent2_config = AgentConfig(
                llm_config="openai_model",
                condenser=attention_condenser_premium,
                )
agent3_config = AgentConfig(llm_config="openai_model")

# Set these agent configs
config.agents["KooderAgent"] = agent2_config
config.agents["ExecutorAgent"] = agent2_config

file_store = get_file_store(config.file_store, config.file_store_path)

# --- Global Supabase Client Placeholder and Lock ---
supabase_client: AsyncClient | None = None
_init_lock = asyncio.Lock()

# --- Socket.IO Configuration ---
# Initialize Socket.IO server here instead of in listen.py 
client_manager = None
redis_host = os.environ.get('REDIS_HOST')
if redis_host:
    logger.info(f"Using Redis client manager: {redis_host}")
    try:
        redis_pw = os.environ.get('REDIS_PASSWORD')
        redis_opts = {'password': redis_pw} if redis_pw else {}
        client_manager = socketio.AsyncRedisManager(
            f'rediss://{redis_host}',
            redis_options=redis_opts
        )
        logger.info("Successfully created Redis client manager")
    except Exception as e:
        logger.error(f"Failed Redis init: {e}", exc_info=True)
        client_manager = None
else:
    logger.debug("Using default Socket.IO AsyncManager")

# Define allowed origins for Socket.IO connections
allowed_origins = [
    "https://kooder.dev",
    "https://www.kooder.dev",
    "https://*.kooder.dev",
]

# Create Socket.IO server with proper configuration
logger.debug(f"Initializing Socket.IO server with allowed origins: {allowed_origins}")
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins=allowed_origins,
    cors_credentials=True,
    logger=True,
    engineio_logger=True,
    ping_timeout=25,
    ping_interval=15,
    client_manager=client_manager
)

# --- Global Initialization Logic ---
async def initialize_shared_services():
    """Initializes shared services including the global Supabase client."""
    global supabase_client
    
    # Use lock to prevent race conditions during initialization
    async with _init_lock:
        if supabase_client is not None:
            return # Already initialized

        logger.debug("Attempting to initialize global Supabase client...")
        supabase_url = os.environ.get("SUPABASE_URL")
        supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

        if supabase_url and supabase_key:
            try:
                client_options = ClientOptions(flow_type="pkce")
                logger.debug(f"Using ClientOptions for global client: flow_type='pkce'")
                temp_client = await asyncio.wait_for(
                    acreate_client(supabase_url, supabase_key, options=client_options),
                    timeout=15.0
                )
                if getattr(temp_client, 'auth', None):
                    logger.debug("Global Async Supabase client initialized successfully.")
                    supabase_client = temp_client
                else:
                    logger.error("Global Supabase client initialized BUT auth attribute missing!")
                    supabase_client = None
            except asyncio.TimeoutError:
                logger.error("Global Supabase client initialization timed out!")
                supabase_client = None
            except Exception as e:
                logger.error(f"Failed to initialize global Supabase client: {e}", exc_info=True)
                supabase_client = None
        else:
            missing = [v for v, k in [("SUPABASE_URL", supabase_url), ("SUPABASE_KEY", supabase_key)] if not k]
            logger.error(f"Missing required Supabase env vars for global client: {', '.join(missing)}")
            supabase_client = None

        status = "Initialized" if supabase_client else "Failed"
        logger.debug(f"Global Supabase client initialization attempt complete: {status}")

async def get_supabase() -> AsyncClient | None:
    """Gets the globally initialized Supabase client."""
    if supabase_client is None:
        logger.warning("get_supabase called but global client is None. Attempting initialization...")
        await initialize_shared_services()
    return supabase_client

# --- Initialize other shared components ---
monitoring_listener = None
try:
    MonitoringListenerImpl = get_impl(MonitoringListener, server_config.monitoring_listener_class)
    monitoring_listener = MonitoringListenerImpl.get_instance(config)
except Exception as e:
    logger.error(f"Failed MonitoringListener init: {e}", exc_info=True)

# --- Initialize ConversationManager with the Socket.IO server ---
conversation_manager = None
try:
    ConversationManagerImpl = get_impl(ConversationManager, server_config.conversation_manager_class) # type: ignore
    # Pass the already initialized sio instance
    conversation_manager = ConversationManagerImpl.get_instance(
        sio, config, file_store, server_config, monitoring_listener
    )
    logger.debug("Successfully initialized ConversationManager with Socket.IO server")
except Exception as e:
    logger.error(f"Failed ConversationManager init: {e}", exc_info=True)

SettingsStoreImpl = None
try:
    SettingsStoreImpl = get_impl(SettingsStore, server_config.settings_store_class) # type: ignore
except Exception as e:
    logger.error(f"Failed SettingsStore impl get: {e}", exc_info=True)

ConversationStoreImpl = None
try:
    ConversationStoreImpl = get_impl(ConversationStore, server_config.conversation_store_class) # type: ignore
except Exception as e:
    logger.error(f"Failed ConversationStore impl get: {e}", exc_info=True)
'''