Now, my system not only support one agent with one llm, User now has ability to set llm for every agent and I want to handle the remaing part to set llms to their agents as the user did I want you to help me in what needed to be adjusted.

First I don't want you to start adjust code I want you to start to see if you have all the files or you need more files to not make your adjustments cause errors.

Second, In the future i'll have paid users that i'll use my own model for their task and non-paid users they will use their apis for the model they want to use, Put this in your mind to not adjust code in a way that make it hard in the future.

# Files:-
## openhands\server\shared.py:-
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
openai_model = LLMConfig(
    model="o3-2025-04-16",
    api_key=SecretStr(os.environ.get("OPENAI_API_KEY", "")),
    temperature=1.0,
    reasoning_effort='high',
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
## openhands\agenthub\kooder\function_calling.py:-
'''
"""This file contains the function calling implementation for different actions.

This is similar to the functionality of KooderResponseParser.
"""

import json
import os
from pathlib import Path
from typing import List

from litellm import ( # type: ignore
    ChatCompletionToolParam,
    ModelResponse,
)
from openhands.core.logger import openhands_logger as logger

# Import the function-based context manager
from openhands.memory.context_manager import load_context_for_triggers

from openhands.agenthub.kooder.tools import (
    ForMediaDescriberTool,
    ForCodeRetrivalTool,
    FinishTool,
    Planner_For_ExecutorTool,
    For_UserTool,
    CmdRunTool,
    LLMBasedFileEditTool,
    Create_str_replace_editor_tool,
    APP_Is_Running,
    ForDesignAssistantTool,
    ForDesignReviewer,
    Request_API_ValuesTool,
)
from openhands.core.exceptions import (
    FunctionCallNotExistsError,
    FunctionCallValidationError,
)
from openhands.events.action import (
    Action,
    MessageAction,
    AgentOneTask,
    AgentDelegateAction,
    AgentFinishAction,
    DelegateToExistingAgentAction,
    CmdRunAction,
    AppIsRunning,
    PlanAction,
    APIValuesRequestAction,
)
from openhands.events.action.files import FileEditAction, FileReadAction
from openhands.events.event import FileEditSource, FileReadSource
from openhands.events.tool import ToolCallMetadata
from openhands.core.schema import OT_Agent

def combine_thought(action: Action, thought: str) -> Action:
    if not hasattr(action, 'thought'):
        return action
    if thought and action.thought:
        action.thought = f'{thought}\n{action.thought}'
    elif thought:
        action.thought = thought
    return action

def response_to_actions(response: ModelResponse) -> list[Action]:
    actions: list[Action] = []
    assert len(response.choices) == 1, 'Only one choice is supported for now'
    choice = response.choices[0]
    assistant_msg = choice.message
    if hasattr(assistant_msg, 'tool_calls') and assistant_msg.tool_calls:
        # Check if there's assistant_msg.content. If so, add it to the thought
        thought = ''
        if isinstance(assistant_msg.content, str):
            thought = assistant_msg.content
        elif isinstance(assistant_msg.content, list):
            for msg in assistant_msg.content:
                if msg['type'] == 'text':
                    thought += msg['text']

        # Process each tool call to OpenHands action
        for i, tool_call in enumerate(assistant_msg.tool_calls):
            action: Action
            try:
                arguments = json.loads(tool_call.function.arguments)
            except json.decoder.JSONDecodeError as e:
                raise RuntimeError(
                    f'Failed to parse tool call arguments: {tool_call.function.arguments}'
                ) from e

            # ================================================
            # For_UserTool (User Communication)
            # ================================================
            if tool_call.function.name == For_UserTool['function']['name']:
                action = PlanAction(
                    phases=arguments['phases'],
                    wait_for_response=True,
                )

            # ================================================
            # Request_API_ValuesTool (User Communication)
            # ================================================
            elif tool_call.function.name == Request_API_ValuesTool['function']['name']:
                action = APIValuesRequestAction(
                    instructions=arguments['instructions'],
                    required_values=arguments['required_values'],
                    wait_for_response=True,
                )

            # ================================================
            # Planner_For_ExecutorTool (Executor Delegation) - UPDATED
            # ================================================
            elif tool_call.function.name == Planner_For_ExecutorTool['function']['name']:
                # Extract context flags from arguments (works for ALL roles)
                context_flags = arguments.get('context_flags', [])

                # Load context based on flags if provided
                if context_flags:
                    context_content = load_context_for_triggers(context_flags)

                    # Append context to the task if found
                    if context_content:
                        original_task = arguments.get('task', '')
                        arguments['task'] = f"{original_task}\n\n{context_content}"
                        logger.info(f"Added context for flags: {context_flags} for role: {arguments['role']}")

                # Route to appropriate action based on role
                if arguments['role'] == 'General_Executor':
                    # General Executor uses AgentDelegateAction
                    action = AgentDelegateAction(
                        agent='ExecutorAgent',
                        inputs=arguments,
                        role='General_Executor',
                    )
                    logger.info(f"Delegating to ExecutorAgent as General_Executor with context flags: {context_flags}")
                else:
                    # Other roles (including 'Executor') use DelegateToExistingAgentAction
                    action = DelegateToExistingAgentAction(
                        target_agent_name='ExecutorAgent',
                        task_input=arguments,
                        thought=arguments.get('thought', '')
                    )
                    logger.info(f"Delegating to ExecutorAgent as {arguments['role']} with context flags: {context_flags}")

            # ================================================
            # CmdRunTool (Bash Commands)
            # ================================================
            elif tool_call.function.name == CmdRunTool['function']['name']:
                if 'command' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "command" in tool call {tool_call.function.name}'
                    )
                is_input = arguments.get('is_input', 'false') == 'true'
                action = CmdRunAction(command=arguments['command'], is_input=is_input)

            # ================================================
            # APP_Is_Running (App Status)
            # ================================================    
            elif tool_call.function.name == APP_Is_Running['function']['name']:
                action = AppIsRunning(
                    app_is_running=arguments['app_is_running'],
                    port=arguments.get('port', None)
                )

            # ================================================
            # LLMBasedFileEditTool (File Editing)
            # ================================================
            elif tool_call.function.name == LLMBasedFileEditTool['function']['name']:
                if 'path' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "path" in tool call {tool_call.function.name}'
                    )
                if 'content' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "content" in tool call {tool_call.function.name}'
                    )
                action = FileEditAction(
                    path=arguments['path'],
                    content=arguments['content'],
                    start=arguments.get('start', 1),
                    end=arguments.get('end', -1),
                    impl_source=FileEditSource.LLM_BASED_EDIT
                )

            # ================================================
            # Create_str_replace_editor_tool (Advanced File Operations)
            # ================================================
            elif tool_call.function.name == Create_str_replace_editor_tool['function']['name']:
                if 'command' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "command" in tool call {tool_call.function.name}'
                    )
                if 'path' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "path" in tool call {tool_call.function.name}'
                    )
                path = arguments['path']
                command = arguments['command']
                other_kwargs = {
                    k: v for k, v in arguments.items() if k not in ['command', 'path']
                }

                if command == 'view':
                    action = FileReadAction(
                        path=path,
                        impl_source=FileReadSource.OH_ACI,
                        view_range=other_kwargs.get('view_range', None),
                    )
                else:
                    if 'view_range' in other_kwargs:
                        other_kwargs.pop('view_range')
                    action = FileEditAction(
                        path=path,
                        command=command,
                        impl_source=FileEditSource.OH_ACI,
                        **other_kwargs,
                    )

            # ================================================
            # AgentFinishAction
            # ================================================
            elif tool_call.function.name == FinishTool['function']['name']:
                action = AgentFinishAction(
                    final_thought=arguments.get('message', ''),
                    task_completed=arguments.get('task_completed', None),
                )

            # ================================================
            # MediaDescriber OneTask Agent
            # ================================================
            elif tool_call.function.name == ForMediaDescriberTool['function']['name']:
                if 'media_type' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "media_type" in tool call {tool_call.function.name}'
                    )
                action = AgentOneTask(
                    agent=OT_Agent.MEDIA_AGENT,
                    inputs=arguments,
                )

            # ================================================
            # DesignAssistant OneTask Agent
            # ================================================
            elif tool_call.function.name == ForDesignAssistantTool['function']['name']:
                if 'task' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "task" in tool call {tool_call.function.name}'
                    )
                action = AgentDelegateAction(
                        agent='Operator',
                        inputs=arguments,
                        role='designer',
                        model='qwen_model'
                    )

            # ================================================
            # DesignReviewer OneTask Agent
            # ================================================
            elif tool_call.function.name == ForDesignReviewer['function']['name']:
                if 'task' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "task" in tool call {tool_call.function.name}'
                    )
                action = AgentDelegateAction(
                        agent='Operator',
                        inputs=arguments,
                        role='design_reviewer',
                        model='anthropic_model'
                    )

            # ================================================
            # CodeRetrieval Agent
            # ================================================
            elif tool_call.function.name == ForCodeRetrivalTool['function']['name']:
                action = AgentDelegateAction(
                    agent='CodeSeekerAgent',
                    inputs=arguments,
                )

            else:
                raise FunctionCallNotExistsError(
                    f'Tool {tool_call.function.name} is not registered. (arguments: {arguments}). Please check the tool name and retry with an existing tool.'
                )

            # We only add thought to the first action
            if i == 0:
                action = combine_thought(action, thought)

            # Add metadata for tool calling
            action.tool_call_metadata = ToolCallMetadata(
                tool_call_id=tool_call.id,
                function_name=tool_call.function.name,
                model_response=response,
                total_calls_in_response=len(assistant_msg.tool_calls),
            )
            actions.append(action)
    else:
        actions.append(
            MessageAction(
                content=str(assistant_msg.content) if assistant_msg.content else '',
                wait_for_response=True,
            )
        )

    # Add response id to actions
    for action in actions:
        action.response_id = response.id

    assert len(actions) >= 1
    return actions

def get_tools() -> list[ChatCompletionToolParam]:
    """Return the list of tools available for the KooderAgent."""
    tools = [
        ForMediaDescriberTool,
        ForDesignAssistantTool,
        Planner_For_ExecutorTool,
        For_UserTool,
        FinishTool,
        APP_Is_Running,
        # ForDesignReviewer,
        # Request_API_ValuesTool,
        # Uncomment these as needed:
        # ForCodeRetrivalTool,
        # CmdRunTool,
    ]    
    return tools
'''
## openhands\server\session\session.py:-
'''
import asyncio
import time
from copy import deepcopy
from logging import LoggerAdapter

import socketio

from openhands.controller.agent import Agent
from openhands.core.config import AppConfig, LLMConfig
from openhands.core.config.condenser_config import (
    LLMSummarizingCondenserConfig,
)
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema import AgentState
from openhands.events.action import MessageAction, NullAction
from openhands.events.event import Event, EventSource
from openhands.events.observation import (
    AgentStateChangedObservation,
    CmdOutputObservation,
    NullObservation,
)
from openhands.events.observation.error import ErrorObservation
from openhands.events.serialization import event_from_dict, event_to_dict
from openhands.events.stream import EventStreamSubscriber, EventStream
from openhands.llm.llm import LLM
from openhands.server.session.agent_session import AgentSession
from openhands.server.session.conversation_init_data import ConversationInitData
from openhands.server.settings import Settings
from openhands.storage.files import FileStore
from openhands.core.logger import openhands_logger as logger
from openhands.events.action.api_values import APIValuesResponseAction
from openhands.events.action.plan import PlanResponseAction

ROOM_KEY = 'room:{sid}'


class Session:
    sid: str
    sio: socketio.AsyncServer | None
    last_active_ts: int = 0
    is_alive: bool = True
    agent_session: AgentSession
    loop: asyncio.AbstractEventLoop
    config: AppConfig
    file_store: FileStore
    user_id: str | None
    logger: LoggerAdapter

    def __init__(
        self,
        sid: str,
        config: AppConfig,
        file_store: FileStore,
        sio: socketio.AsyncServer | None,
        user_id: str | None,
    ):
        logger.info(
            f"🔍plan_debugging: Session.__init__ called. "
            f"SID: {sid}, User ID: {user_id}"
        )
        self.sid = sid
        self.sio = sio
        self.last_active_ts = int(time.time())
        self.file_store = file_store
        self.logger = OpenHandsLoggerAdapter(extra={'session_id': sid, 'user_id': user_id or 'global'})
        self.agent_session = AgentSession(
            sid,
            user_id,
            file_store,
            status_callback=self.queue_status_message,
        )
        logger.info(
            f"🔍plan_debugging: Created AgentSession for SID {sid}"
        )
        self.agent_session.server_session = self      #  ← NEW line
        # Session subscribes to the primary agent's (Planner) event stream for UI updates
        # agent_session.event_stream is an alias for agent_session.planner_event_stream
        self.agent_session.event_stream.subscribe(
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-KooderAgent"
        )
        # Executor is created lazily – its stream is still None at this point.
        # We subscribe later, inside AgentSession.ensure_executor().
        if self.agent_session.executor_event_stream is not None:
            self.agent_session.executor_event_stream.subscribe(
                EventStreamSubscriber.SERVER,
                self.on_event,
                f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent",
            )

        # Copying this means that when we update variables they are not applied to the shared global configuration!
        self.config = deepcopy(config)
        self.loop = asyncio.get_event_loop()
        self.user_id = user_id

    async def close(self):
        logger.info(
            f"🔍plan_debugging: Session.close() called. "
            f"SID: {self.sid}, is_alive: {self.is_alive}"
        )
        self.logger.warning(f"==> Session.close() called for sid={self.sid}")
        self.logger.info(f"Closing server session {self.sid}")
        if self.sio:
            try:
                await self.sio.emit(
                    'oh_event',
                    event_to_dict(
                        AgentStateChangedObservation('', AgentState.STOPPED.value, '')
                    ),
                    to=ROOM_KEY.format(sid=self.sid),
                )
            except Exception as e:
                self.logger.error(
                    f"Error emitting STOPPED event during session close for {self.sid}: {e}",
                    exc_info=True,
                )

        self.is_alive = False
        await self.agent_session.close()
        self.logger.info(f"Server session {self.sid} closed successfully.")

    async def initialize_agent(
        self, settings: Settings, initial_message: MessageAction | None
    ):
        logger.info(
            f"🔍plan_debugging: Session.initialize_agent called. "
            f"SID: {self.sid}, Has initial message: {initial_message is not None}"
        )

        # Add tracking for multiple initializations
        if not hasattr(self, '_initialize_count'):
            self._initialize_count = 0
        self._initialize_count += 1

        if self._initialize_count > 1:
            logger.error(
                f"🔍plan_debugging: WARNING! initialize_agent called {self._initialize_count} times "
                f"for session {self.sid}. This could cause issues!"
            )
        # Add event to the primary (Planner) agent's stream
        self.agent_session.planner_event_stream.add_event(
            AgentStateChangedObservation('', AgentState.LOADING, ''),
            EventSource.ENVIRONMENT,
        )
        self.config.security.confirmation_mode = (
            self.config.security.confirmation_mode
            if settings.confirmation_mode is None
            else settings.confirmation_mode
        )
        self.config.security.security_analyzer = (
            settings.security_analyzer or self.config.security.security_analyzer
        )
        self.config.sandbox.base_container_image = (
            settings.sandbox_base_container_image
            or self.config.sandbox.base_container_image
        )
        self.config.sandbox.runtime_container_image = (
            settings.sandbox_runtime_container_image
            if settings.sandbox_base_container_image
            or settings.sandbox_runtime_container_image
            else self.config.sandbox.runtime_container_image
        )
        max_iterations = settings.max_iterations or self.config.max_iterations

        default_llm_config = self.config.get_llm_config() # Gets default LLM config
        if default_llm_config:
            default_llm_config.model = settings.llm_model or default_llm_config.model # Fallback to existing model
            default_llm_config.api_key = settings.llm_api_key or default_llm_config.api_key
            default_llm_config.base_url = settings.llm_base_url or default_llm_config.base_url
        else:
            # Create a new LLMConfig if default is not found, though get_llm_config usually provides one
            default_llm_config = LLMConfig(
                model=settings.llm_model or "",
                api_key=settings.llm_api_key,
                base_url=settings.llm_base_url
            )
            self.logger.warning("Default LLM config not found, created a new one based on settings.")

        # Both Planner and Executor use the same LLM (llm2)
        planner_llm = LLM(
            config=self.config.get_llm_config("openai_model"),
            retry_listener=self._notify_on_llm_retry,
        )

        executor_llm = LLM(
            config=self.config.get_llm_config("kimi_k2_model"),
            retry_listener=self._notify_on_llm_retry,
        )

        # Agent configurations
        planner_agent_config = self.config.get_agent_config("KooderAgent")
        executor_agent_config = self.config.get_agent_config("ExecutorAgent")

        # Create condensers if needed
        if settings.enable_default_condenser:
            # Use the kooder LLM for condenser
            default_condenser_config = LLMSummarizingCondenserConfig(
                llm_config=planner_agent_config.config, keep_first=3, max_size=40
            )
            self.logger.info(f'Enabling default condenser: {default_condenser_config}')
            planner_agent_config.condenser = default_condenser_config
            executor_agent_config.condenser = default_condenser_config

        # Instantiate Agents
        # The original code used Agent.get_cls("KooderAgent") and Agent.get_cls("KooderAgent")
        # We will assume "KooderAgent" is the primary planner role.
        # And "ExecutorAgent" is the new executor role.
        try:
            planner_agent_instance = Agent.get_cls("KooderAgent")(planner_llm, planner_agent_config)
            executor_agent_instance = Agent.get_cls("ExecutorAgent")(executor_llm, executor_agent_config)
        except Exception as e:
            self.logger.error(f"Failed to instantiate agents: {e}", exc_info=True)
            await self.send_error(f"Failed to create agents: {e.__class__.__name__}")
            return

        git_provider_tokens = None
        selected_repository = None
        selected_branch = None
        if isinstance(settings, ConversationInitData):
            git_provider_tokens = settings.git_provider_tokens
            selected_repository = settings.selected_repository
            selected_branch = settings.selected_branch

        logger.info(
            f"🔍plan_debugging: About to call agent_session.start for SID {self.sid}"
        )
        try:
            await self.agent_session.start(
                runtime_name=self.config.runtime,
                config=self.config,
                planner_agent=planner_agent_instance,
                executor_agent=executor_agent_instance,
                max_iterations=max_iterations,
                max_budget_per_task=self.config.max_budget_per_task,
                agent_to_llm_config=self.config.get_agent_to_llm_config_map(),
                agent_configs=self.config.get_agent_configs(),
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
                initial_message=initial_message,
            )
            logger.info(
                f"🔍plan_debugging: agent_session.start completed successfully for SID {self.sid}"
            )
        except Exception as e:
            logger.error(
                f"🔍plan_debugging: agent_session.start failed for SID {self.sid}. "
                f"Error: {e.__class__.__name__}: {str(e)}"
            )
            self.logger.exception(f'Error creating agent_session: {e}')
            err_class = e.__class__.__name__
            await self.send_error(f'Failed to create agent session: {err_class}')
            return

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        msg_id = 'STATUS$LLM_RETRY'
        self.queue_status_message(
            'info', msg_id, f'Retrying LLM request, {retries} / {max_retries}'
        )

    # This on_event is tied to the stream it's subscribed to (Planner's by default)
    def on_event(self, event: Event, originating_stream: EventStream):
        logger.debug(
            f"🔍plan_debugging: Session.on_event called. "
            f"SID: {self.sid}, Event type: {type(event).__name__}, "
            f"Event ID: {event.id}"
        )
        # Log which stream this event came from if needed for debugging server-side logic
        # logger.debug(f"Server received event from agent: {originating_stream.agent_name}, event_id: {event.id}, type: {type(event).__name__}")

        # Ensure _on_event is called within the correct loop if Session has its own
        # or if the callback is from a different thread's loop.
        # Using create_task on self.loop which should be the main asyncio loop for the Session.
        if self.loop and not self.loop.is_closed():
            self.loop.create_task(self._on_event(event, originating_stream))
        else:
            logger.error("Session event loop is not available or closed. Cannot process event.")

    # Modified to accept originating_stream for context, though primarily forwards to client
    async def _on_event(self, event: Event, originating_stream: EventStream):
        if isinstance(event, NullAction) or isinstance(event, NullObservation):
            return

        # Standard event forwarding to client
        # UI might need enhancement to understand events from different agents if not already handled
        # For now, all AGENT/USER/ENV events are generically passed.
        event_dict_to_send = event_to_dict(event)

        # If the event source is ENVIRONMENT and it's a CmdOutput or AgentStateChanged, UI expects AGENT source
        if event.source == EventSource.ENVIRONMENT and isinstance(event, (CmdOutputObservation, AgentStateChangedObservation)):
            event_dict_to_send['source'] = EventSource.AGENT.value # Ensure value for serialization
        # ErrorObservations are also presented as if from AGENT to UI
        elif isinstance(event, ErrorObservation):
            event_dict_to_send['source'] = EventSource.AGENT.value

        # If source isn't already a string value, convert it
        if 'source' in event_dict_to_send and isinstance(event_dict_to_send['source'], EventSource):
             event_dict_to_send['source'] = event_dict_to_send['source'].value

        await self.send(event_dict_to_send)

        if (
            isinstance(event, AgentStateChangedObservation)
            and event.agent_state == AgentState.ERROR
        ):
            self.logger.info(
                f'Agent status error on stream {originating_stream.agent_name or "unknown"}',
                extra={'signal': 'agent_status_error'}
            )

    def _verify_session_internals(self, context: str):
        """Debug method to verify session internal state"""
        logger.info(
            f"🔍plan_debugging: VERIFY SESSION INTERNALS at {context} - "
            f"SID: {self.sid}, is_alive: {self.is_alive}, "
            f"Initialize count: {getattr(self, '_initialize_count', 0)}, "
            f"Agent session exists: {self.agent_session is not None}"
        )

    async def dispatch(self, data: dict):
        logger.info(
            f"🔍plan_debugging: Session.dispatch called. "
            f"SID: {self.sid}, Data type: {data.get('type', 'unknown')}"
        )

        # Handle API values responses
        if data.get("type") == "api_values_response":
            api_values_resp = APIValuesResponseAction(
                message_id=str(data.get("messageId")),
                values=data.get("values", {})  # Dictionary of value_name: user_provided_value
            )

            # Forward to the planner stream
            self.agent_session.planner_event_stream.add_event(
                api_values_resp, EventSource.USER
            )
            return
        
        # ADD: Handle plan responses BEFORE trying event_from_dict
        if data.get("type") == "plan_response":
            plan_resp = PlanResponseAction(
                message_id   = str(data.get("messageId")),
                response_type= data.get("response"),   # "confirmed" or "rejected"
                feedback     = data.get("feedback", "")
            )

            # forward to the planner stream
            self.agent_session.planner_event_stream.add_event(
                plan_resp, EventSource.USER
            )

            return

        event = event_from_dict(data.copy())


        # User messages from dispatch go to the primary (Planner) agent's stream
        # And primary (Planner) controller for image validation.
        primary_controller = self.agent_session.planner_controller

        if isinstance(event, MessageAction) and event.image_urls:
            if primary_controller:
                if primary_controller.agent.llm.config.disable_vision:
                    await self.send_error(
                        'Support for images is disabled for this model, try without an image.'
                    )
                    return
                if not primary_controller.agent.llm.vision_is_active():
                    await self.send_error(
                        'Model does not support image upload, change to a different model or try without an image.'
                    )
                    return
            else:
                 await self.send_error('Agent controller not ready for image validation.')
                 return

        # Add user-dispatched events to the Planner's stream
        self.agent_session.planner_event_stream.add_event(event, EventSource.USER)

    async def send(self, data: dict[str, object]):
        if asyncio.get_running_loop() != self.loop:
            if self.loop and not self.loop.is_closed():
                 self.loop.create_task(self._send(data))
            return
        await self._send(data)

    async def _send(self, data: dict[str, object]) -> bool:
        try:
            if not self.is_alive: return False
            if self.sio:
                await self.sio.emit('oh_event', data, to=ROOM_KEY.format(sid=self.sid))
            await asyncio.sleep(0.001)
            self.last_active_ts = int(time.time())
            return True
        except RuntimeError as e:
            self.logger.error(f'Error sending data to websocket for {self.sid}: {str(e)}')
            self.is_alive = False
            return False

    async def send_error(self, message: str):
        await self.send({'error': True, 'message': message})

    async def _send_status_message(self, msg_type: str, id_str: str, message: str):
        if msg_type == 'error':
            # This status message might relate to a specific agent.
            # For now, it sets the primary (Planner) controller to ERROR state.
            # This might need refinement if Executor errors should be handled differently at session level.
            primary_controller = self.agent_session.planner_controller
            if primary_controller is not None and not self.agent_session.is_closed():
                # Check if controller itself is closed if it has such a method, or rely on agent_session.is_closed()
                await primary_controller.set_agent_state_to(AgentState.ERROR)
            self.logger.info(
                'Agent status error (primary controller)',
                extra={'signal': 'agent_status_error'},
            )
        await self.send(
            {'status_update': True, 'type': msg_type, 'id': id_str, 'message': message}
        )

    def queue_status_message(self, msg_type: str, id_str: str, message: str):
        if self.loop and not self.loop.is_closed():
            asyncio.run_coroutine_threadsafe(
                self._send_status_message(msg_type, id_str, message), self.loop
            )
        else:
            logger.error("Session event loop not available for queue_status_message.")
'''
## openhands\events\action\agent.py:-
'''
@dataclass
class AgentDelegateAction(Action):
    agent: str
    inputs: dict
    role: str | None = None  # Optional role name when an agent exposes multiple roles
    model: str = 'kimi_k2_model'  # Model to use for the delegate agent, defaults to 
    thought: str = ''
    action: str = ActionType.DELEGATE

    @property
    def message(self) -> str:
        return f"I'm asking {self.agent} for help with this task using {self.model} model."


'''

## openhands\server\settings.py:-
'''

'''
## openhands\storage\settings\supabase_settings_store.py:-
'''

'''
## openhands\server\routes\agent_config.py:-
'''

'''
## openhands\server\routes\settings.py:-
'''

'''
## openhands\server\agent_config.py:-
'''

'''