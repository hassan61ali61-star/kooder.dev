Now, my system not only support one agent with one llm, User now has ability to set llm for every agent and I want to handle the remaing part to set llms to their agents as the user did I want you to help me in what needed to be adjusted.

## Your task, First I don't want you to start adjust code I want you to start to see if you have all the files or you need more files to not make your adjustments cause errors. And you must to tell me file that not related to the task and it  will not needed to added to task to remove it becuase i'll make another agent execute 'Tasks' but I want to ensure I have all related files.
# Tasks:-
Firt, In the future i'll have paid users that i'll use my own model for their task and non-paid users they will use their apis for the model they want to use, Put this in your mind to not adjust code in a way that make it hard in the future.

Second, All these file could need to be adjusted like the database schema or how the setting stored and retrieved you have to review all that before you start to see if they are correct and not hard to use.

This is an example of the user settings that saved:-
'''
{
  "multi_agent_config": {
    "agent_configs": {
      "Kooder": {
        "model": "gemini-2.5-pro",
        "api_key": null,
        "base_url": null,
        "provider": "google",
        "agent_name": "Kooder",
        "use_default": false
      },
      "Designer": {
        "model": "gpt-4o-mini",
        "api_key": null,
        "base_url": null,
        "provider": "openai",
        "agent_name": "Designer",
        "use_default": false
      },
      "Executor": {
        "model": "devstral-small-2507",
        "api_key": null,
        "base_url": null,
        "provider": "mistral",
        "agent_name": "Executor",
        "use_default": false
      },
      "General_Executor": {
        "model": "dashscope/qwen3-coder-plus-2025-07-22",
        "api_key": null,
        "base_url": null,
        "provider": "qwen",
        "agent_name": "General_Executor",
        "use_default": false
      }
    },
    "unified_model": "claude-sonnet-4-20250514",
    "unified_api_key": null,
    "unified_base_url": null,
    "unified_provider": "anthropic",
    "provider_api_keys": {
      "qwen": "sdddsdafgrew",
      "custom": null,
      "google": "skdnfaokoinweoinoew",
      "openai": "asdfrewqdsf",
      "mistral": "asdfgd",
      "moonshot": null,
      "anthropic": "fgvhjkuytrdfxcgvbjkiu"
    },
    "configuration_mode": "individual"
  }
}
'''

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
# Path: openhands/server/settings.py
# Keep exactly as your original - NO multi_agent_config field

from __future__ import annotations
from openhands.core.logger import openhands_logger as logger
from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
)
from pydantic.json import pydantic_encoder

from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.utils import load_app_config

class Settings(BaseModel):
    """
    Persisted settings for OpenHands sessions (excluding provider tokens)
    """
    language: str | None = Field(default='en')
    agent: str | None = Field(default='CodeActAgent')
    max_iterations: int | None = Field(default=100)
    security_analyzer: str | None = Field(default=None)
    confirmation_mode: bool | None = Field(default=False)
    llm_model: str | None = Field(default=None)
    llm_api_key: SecretStr | None = Field(default=None)
    llm_base_url: str | None = Field(default=None)
    remote_runtime_resource_factor: int | None = Field(default=1)
    enable_default_condenser: bool = Field(default=False)
    enable_sound_notifications: bool = Field(default=False)
    user_consents_to_analytics: bool | None = Field(default=None)
    sandbox_base_container_image: str | None = Field(default=None)
    sandbox_runtime_container_image: str | None = Field(default=None)
    IS_NEW_USER: bool | None = Field(default=None)

    model_config = {
        'validate_assignment': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        context = info.context
        if context and context.get('expose_secrets', False) and llm_api_key:
            return llm_api_key.get_secret_value()
        return pydantic_encoder(llm_api_key) if llm_api_key else None

    @staticmethod
    def from_config() -> Settings | None:
        """Create default settings instance from app config (excluding tokens)."""
        try:
            app_config = load_app_config()
            llm_config: LLMConfig = app_config.get_llm_config()
            security = app_config.security
            settings = Settings(
                language='en',
                agent=app_config.default_agent,
                max_iterations=app_config.max_iterations,
                security_analyzer=security.security_analyzer,
                confirmation_mode=security.confirmation_mode,
                llm_model=llm_config.model,
                llm_api_key=llm_config.api_key,
                llm_base_url=llm_config.base_url,
                remote_runtime_resource_factor=app_config.sandbox.remote_runtime_resource_factor,
            )
            return settings
        except Exception as e:
            logger.error(f"Error creating default Settings from config: {e}")
            return Settings()

# Keep POST and GET models as they were originally
class POSTSettingsModel(BaseModel):
    """Settings fields updatable via POST requests (excluding tokens)."""
    language: str | None = None
    agent: str | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: str | None = None
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None

    model_config = {
        'extra': 'ignore'
    }

class GETSettingsModel(BaseModel):
    """Settings fields returned via GET requests (excluding tokens)."""
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: SecretStr | None = None
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None
    IS_NEW_USER: bool | None = None

    model_config = {
        'arbitrary_types_allowed': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        return "**********" if llm_api_key and llm_api_key.get_secret_value() else None
'''
## openhands\storage\settings\supabase_settings_store.py:-
'''
# Path: openhands/storage/settings/supabase_settings_store.py
# Updated to support agent configuration storage

from __future__ import annotations

import json
from typing import Any, Dict, Optional

from supabase import AsyncClient
from postgrest import APIResponse

from openhands.core.logger import openhands_logger as logger
from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore

SUPABASE_SETTINGS_TABLE = "settings"

class SupabaseSettingsStore(SettingsStore):
    """
    A Supabase-based implementation of the SettingsStore interface.
    Uses the official supabase-py async client to store and retrieve settings.
    """

    def __init__(self, client: AsyncClient, user_id: str):
        """
        Initialize the store with the Supabase async client and user ID.
        
        Args:
            client: The Supabase AsyncClient instance
            user_id: The user ID to associate with settings data
        """
        self.supabase_client = client
        self.user_id = user_id
        self.table_name = SUPABASE_SETTINGS_TABLE
        logger.debug(f"SupabaseSettingsStore initialized for user_id: {user_id}")

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str
    ) -> SupabaseSettingsStore:
        """
        Create a new SupabaseSettingsStore instance.
        
        Args:
            config: The application configuration
            user_id: The user ID to associate with settings
            
        Returns:
            A new SupabaseSettingsStore instance
        """
        logger.debug(f"Creating SupabaseSettingsStore instance for user_id: {user_id}")
        
        from openhands.server.shared import get_supabase
        
        client = await get_supabase()
        if client is None:
            logger.error("Failed to get Supabase client via get_supabase()")
            raise RuntimeError("Supabase client not available")
            
        return SupabaseSettingsStore(client, user_id)

    async def load(self) -> Settings | None:
        """
        Load settings from Supabase for the current user.
        
        Returns:
            Settings object if found, None otherwise
        """
        if not self.user_id:
            logger.warning("Cannot load settings: No user_id provided")
            return None

        try:
            logger.debug(f"Loading settings for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in load() method")
                return None
                
            try:
                resp = await (
                    self.supabase_client.table(self.table_name)
                    .select("settings")
                    .eq("user_id", self.user_id)
                    .maybe_single()
                    .execute()
                )
                
                if resp is None:
                    logger.error(f"Supabase query returned None instead of a response object")
                    return None
                    
                if not resp.data:
                    logger.info(f"No settings found for user_id: {self.user_id}")
                    return None
                    
                if not isinstance(resp.data, dict) or "settings" not in resp.data or resp.data["settings"] is None:
                    logger.warning(f"Invalid settings data format for user_id: {self.user_id}")
                    return None
                    
                settings_data = resp.data["settings"]
                
                # Filter out non-Settings fields like multi_agent_config
                if isinstance(settings_data, dict):
                    # Remove multi_agent_config if present as it's not part of Settings model
                    settings_data_copy = settings_data.copy()
                    settings_data_copy.pop('multi_agent_config', None)
                    
                    try:
                        settings = Settings(**settings_data_copy)
                        return settings
                    except Exception as e:
                        logger.error(f"Error loading settings: {e}", exc_info=True)
                        return None
                else:
                    logger.error(f"Settings data is not a dictionary: {type(settings_data)}")
                    return None
                    
            except Exception as query_error:
                logger.error(f"Error executing Supabase query: {query_error}", exc_info=True)
                return None
                
        except Exception as e:
            logger.error(f"Error loading settings from Supabase: {e}", exc_info=True)
            return None

    async def store(self, settings: Settings) -> None:
        """
        Store settings in Supabase for the current user.
        """
        if not self.user_id:
            logger.warning("Cannot store settings: No user_id provided")
            return

        try:
            if not self.supabase_client:
                logger.error("Supabase client is None in store() method")
                raise RuntimeError("Supabase client not available")

            # Get existing raw settings to preserve any extra fields like multi_agent_config
            existing_raw = await self.get_raw_settings()
            
            # Convert settings to dict
            settings_dict = settings.model_dump(mode='json', context={'expose_secrets': True})
            
            # Merge with existing raw data to preserve multi_agent_config
            if existing_raw:
                # Preserve multi_agent_config if it exists
                if 'multi_agent_config' in existing_raw:
                    settings_dict['multi_agent_config'] = existing_raw['multi_agent_config']
            
            logger.debug(f"Storing settings for user_id: {self.user_id} to table: {self.table_name}")
            
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": settings_dict},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            if hasattr(resp, 'error') and resp.error:
                logger.error(f"Error response from Supabase: {resp.error}")
                raise RuntimeError(f"Failed to store settings: {resp.error}")
            
            logger.debug(f"Successfully stored settings for user_id: {self.user_id}")
                
        except Exception as e:
            logger.error(f"Error storing settings to Supabase: {e}", exc_info=True)
            raise

    async def get_raw_settings(self) -> dict | None:
        """
        Get raw settings data from Supabase (including non-Settings fields like multi_agent_config).
        This method is needed by the agent_config route.
        """
        if not self.user_id:
            logger.warning("Cannot get raw settings: No user_id provided")
            return {}

        try:
            logger.debug(f"Getting raw settings for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in get_raw_settings() method")
                return {}
                
            resp = await (
                self.supabase_client.table(self.table_name)
                .select("settings")
                .eq("user_id", self.user_id)
                .maybe_single()
                .execute()
            )
            
            if resp is None or not resp.data:
                logger.info(f"No raw settings found for user_id: {self.user_id}")
                return {}
                
            if not isinstance(resp.data, dict) or "settings" not in resp.data:
                logger.warning(f"Invalid raw settings data format for user_id: {self.user_id}")
                return {}
                
            return resp.data["settings"] if resp.data["settings"] else {}
                
        except Exception as e:
            logger.error(f"Error getting raw settings from Supabase: {e}", exc_info=True)
            return {}

    async def update_agent_config(self, agent_config: dict) -> None:
        """
        Update only the agent configuration part of settings.
        This method is needed by the agent_config route.
        """
        if not self.user_id:
            logger.warning("Cannot update agent config: No user_id provided")
            return

        try:
            logger.debug(f"Updating agent config for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in update_agent_config() method")
                raise RuntimeError("Supabase client not available")

            # Get existing raw settings
            existing_raw = await self.get_raw_settings() or {}
            
            # Update the multi_agent_config field
            existing_raw['multi_agent_config'] = agent_config
            
            # Store back the complete settings
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": existing_raw},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            if hasattr(resp, 'error') and resp.error:
                logger.error(f"Error response from Supabase: {resp.error}")
                raise RuntimeError(f"Failed to update agent config: {resp.error}")
            
            logger.debug(f"Successfully updated agent config for user_id: {self.user_id}")
                
        except Exception as e:
            logger.error(f"Error updating agent config in Supabase: {e}", exc_info=True)
            raise
'''
## openhands\server\routes\agent_config.py:-
'''
# Path: openhands/server/routes/agent_config.py
# Fixed with proper route registration

from fastapi import APIRouter, Request, status, Depends, HTTPException
from pydantic import SecretStr, ValidationError
from typing import List, Dict
import json

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user
from openhands.server.agent_config import (
    MultiAgentConfig, 
    AgentModelConfig,
    GETMultiAgentConfig,
    POSTMultiAgentConfig,
    AVAILABLE_AGENTS,
    AGENT_METADATA
)
from openhands.server.shared import SettingsStoreImpl, config

app = APIRouter(prefix='/api')

def validate_api_keys(config: MultiAgentConfig) -> List[str]:
    """
    Simple validation: Check which API keys are missing for the providers being used.
    Returns list of providers that need API keys.
    """
    missing_keys = []
    
    if config.configuration_mode == "unified":
        # In unified mode, check if the unified API key is set
        if not config.unified_api_key:
            missing_keys.append(config.unified_provider)
    else:
        # In individual mode, collect all providers being used
        providers_in_use = set()
        
        for agent_name in AVAILABLE_AGENTS:
            agent_config = config.get_agent_config(agent_name)
            if agent_config.use_default:
                # Agent uses unified settings
                providers_in_use.add(config.unified_provider)
            else:
                # Agent uses its own provider
                providers_in_use.add(agent_config.provider)
        
        # Check if API keys exist for all providers in use
        for provider in providers_in_use:
            # Check provider_api_keys dictionary
            if provider not in config.provider_api_keys or not config.provider_api_keys[provider]:
                missing_keys.append(provider)
    
    return missing_keys

@app.get('/agent-config')  # Remove duplicate /api prefix
async def get_agent_config(
    user_id: str = Depends(require_user)
) -> GETMultiAgentConfig:
    """Get multi-agent configuration for the current user."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Use existing settings store
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        
        # Try to get raw settings
        try:
            raw_settings = await settings_store.get_raw_settings()
            logger.debug(f"GET: raw_settings keys: {list(raw_settings.keys()) if raw_settings else 'None'}")
        except (NotImplementedError, AttributeError):
            logger.info("get_raw_settings not implemented, using defaults")
            raw_settings = {}
        
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            logger.debug(f"GET: Found stored multi_agent_config")
            multi_agent_config = MultiAgentConfig(**config_data)
        else:
            logger.debug("GET: No stored config, using defaults")
            multi_agent_config = MultiAgentConfig()
        
        # Convert to GET model - expose actual API keys (not masked)
        response_data = {
            "configuration_mode": multi_agent_config.configuration_mode,
            "unified_provider": multi_agent_config.unified_provider,
            "unified_model": multi_agent_config.unified_model,
            "unified_api_key": multi_agent_config.unified_api_key.get_secret_value() if multi_agent_config.unified_api_key else None,
            "unified_base_url": multi_agent_config.unified_base_url,
            "agent_configs": {},
            "provider_api_keys": {}
        }
        
        # Process agent configs - ensure agentName is included
        for agent in AVAILABLE_AGENTS:
            agent_config = multi_agent_config.get_agent_config(agent)
            response_data["agent_configs"][agent] = {
                "agent_name": agent,
                "provider": agent_config.provider,
                "model": agent_config.model,
                "api_key": agent_config.api_key.get_secret_value() if agent_config.api_key else None,
                "base_url": agent_config.base_url,
                "use_default": agent_config.use_default
            }
        
        # Process provider API keys - return actual values
        for provider, key in multi_agent_config.provider_api_keys.items():
            response_data["provider_api_keys"][provider] = key.get_secret_value() if key else None
        
        return GETMultiAgentConfig(**response_data)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error loading agent configuration: {e}", exc_info=True)
        # Return default config on error with proper agent_name fields
        default_config = MultiAgentConfig()
        default_agent_configs = {}
        for agent in AVAILABLE_AGENTS:
            default_agent_configs[agent] = {
                "agent_name": agent,
                "provider": "anthropic",
                "model": AGENT_METADATA[agent]["recommended_model"],
                "api_key": None,
                "base_url": None,
                "use_default": True
            }
        return GETMultiAgentConfig(
            configuration_mode=default_config.configuration_mode,
            unified_provider=default_config.unified_provider,
            unified_model=default_config.unified_model,
            unified_api_key=None,
            unified_base_url=None,
            agent_configs=default_agent_configs,
            provider_api_keys={}
        )

@app.post('/agent-config', status_code=status.HTTP_200_OK)  # Remove duplicate /api prefix
async def update_agent_config(
    config_update: POSTMultiAgentConfig,
    user_id: str = Depends(require_user)
) -> dict[str, str]:
    """Update multi-agent configuration for the current user."""
    
    logger.info(f"POST /api/agent-config called for user: {user_id}")
    
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Use existing settings store
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        
        # Get existing config
        try:
            raw_settings = await settings_store.get_raw_settings()
        except (NotImplementedError, AttributeError):
            raw_settings = {}
        
        # Initialize or load existing config
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            multi_agent_config = MultiAgentConfig(**config_data)
            logger.debug("Loaded existing multi_agent_config")
        else:
            multi_agent_config = MultiAgentConfig()
            logger.debug("Created new default multi_agent_config")
        
        # Update configuration
        if config_update.configuration_mode is not None:
            multi_agent_config.configuration_mode = config_update.configuration_mode
        
        # Update unified settings
        if config_update.unified_provider is not None:
            multi_agent_config.unified_provider = config_update.unified_provider
        if config_update.unified_model is not None:
            multi_agent_config.unified_model = config_update.unified_model
            
        # Handle API key properly
        if config_update.unified_api_key is not None:
            if config_update.unified_api_key == "":
                multi_agent_config.unified_api_key = None
                logger.debug("Clearing unified API key")
            else:
                multi_agent_config.unified_api_key = SecretStr(config_update.unified_api_key)
                logger.debug(f"Setting new unified API key")
                
        if config_update.unified_base_url is not None:
            multi_agent_config.unified_base_url = config_update.unified_base_url
        
        # Update agent configs
        if config_update.agent_configs:
            for agent_name, agent_data in config_update.agent_configs.items():
                if agent_name in AVAILABLE_AGENTS:
                    agent_config = AgentModelConfig(
                        agent_name=agent_name,
                        provider=agent_data.get("provider", "anthropic"),
                        model=agent_data.get("model", "claude-sonnet-4-20250514"),
                        api_key=SecretStr(agent_data["api_key"]) if agent_data.get("api_key") else None,
                        base_url=agent_data.get("base_url"),
                        use_default=agent_data.get("use_default", True)
                    )
                    multi_agent_config.set_agent_config(agent_name, agent_config)
        
        # Update provider API keys
        if config_update.provider_api_keys:
            for provider, key in config_update.provider_api_keys.items():
                if key == "" or key is None:
                    multi_agent_config.provider_api_keys[provider] = None
                elif key:
                    multi_agent_config.provider_api_keys[provider] = SecretStr(key)
        
        # Simple validation: Check for missing API keys and log warning
        missing_keys = validate_api_keys(multi_agent_config)
        if missing_keys:
            logger.warning(f"Configuration saved with missing API keys for providers: {missing_keys}")
            # Note: We still save the configuration but warn about missing keys
            # The frontend will warn the user before saving
        
        # Extract SecretStr values for storage
        config_dict = {}
        
        # Basic fields
        config_dict['configuration_mode'] = multi_agent_config.configuration_mode
        config_dict['unified_provider'] = multi_agent_config.unified_provider
        config_dict['unified_model'] = multi_agent_config.unified_model
        config_dict['unified_base_url'] = multi_agent_config.unified_base_url
        
        # Extract unified API key
        if multi_agent_config.unified_api_key:
            config_dict['unified_api_key'] = multi_agent_config.unified_api_key.get_secret_value()
        else:
            config_dict['unified_api_key'] = None
        
        # Extract agent configs with actual API key values
        config_dict['agent_configs'] = {}
        for agent_name, agent_config in multi_agent_config.agent_configs.items():
            config_dict['agent_configs'][agent_name] = {
                'agent_name': agent_config.agent_name,
                'provider': agent_config.provider,
                'model': agent_config.model,
                'api_key': agent_config.api_key.get_secret_value() if agent_config.api_key else None,
                'base_url': agent_config.base_url,
                'use_default': agent_config.use_default
            }
        
        # Extract provider API keys
        config_dict['provider_api_keys'] = {}
        for provider, key in multi_agent_config.provider_api_keys.items():
            if key:
                config_dict['provider_api_keys'][provider] = key.get_secret_value()
            else:
                config_dict['provider_api_keys'][provider] = None
        
        # Save the configuration
        try:
            await settings_store.update_agent_config(config_dict)
            logger.info(f"Successfully updated agent config via update_agent_config")
        except (NotImplementedError, AttributeError):
            logger.info("update_agent_config not available, using fallback")
            
            # Fallback: update raw settings directly
            if not raw_settings:
                raw_settings = {}
            raw_settings["multi_agent_config"] = config_dict
            
            if hasattr(settings_store, 'supabase_client'):
                resp = await (
                    settings_store.supabase_client.table(settings_store.table_name)
                    .upsert(
                        {"user_id": user_id, "settings": raw_settings},
                        on_conflict="user_id"
                    )
                    .execute()
                )
                
                if hasattr(resp, 'error') and resp.error:
                    logger.error(f"Supabase error: {resp.error}")
                    raise RuntimeError(f"Failed to update: {resp.error}")
                    
                logger.info("Successfully updated via Supabase direct")
            else:
                logger.error("No suitable storage method available")
                raise RuntimeError("Storage backend doesn't support agent configuration")
        
        # Return success message with warning if API keys are missing
        if missing_keys:
            return {
                'message': f'Configuration saved. Warning: Missing API keys for {", ".join(missing_keys)}. Agents using these providers will fail.'
            }
        else:
            return {'message': 'Agent configuration updated successfully'}
        
    except ValidationError as e:
        logger.error(f"Validation error: {e.errors()}")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid configuration data: {e.errors()}"
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error updating agent configuration: {str(e)}',
        )

@app.get('/agent-config/validate')  # Remove duplicate /api prefix
async def validate_agent_configuration(
    user_id: str = Depends(require_user)
) -> Dict:
    """
    Validate the current agent configuration.
    Returns whether the configuration is valid and lists any missing API keys.
    """
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Get current configuration
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        
        try:
            raw_settings = await settings_store.get_raw_settings()
        except (NotImplementedError, AttributeError):
            raw_settings = {}
        
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            multi_agent_config = MultiAgentConfig(**config_data)
        else:
            multi_agent_config = MultiAgentConfig()
        
        # Validate API keys
        missing_keys = validate_api_keys(multi_agent_config)
        
        # Prepare detailed response
        providers_status = {}
        
        if multi_agent_config.configuration_mode == "unified":
            # Check unified provider
            providers_status[multi_agent_config.unified_provider] = {
                "required": True,
                "configured": bool(multi_agent_config.unified_api_key),
                "agents_affected": AVAILABLE_AGENTS
            }
        else:
            # Check each provider used
            provider_agents = {}
            
            for agent_name in AVAILABLE_AGENTS:
                agent_config = multi_agent_config.get_agent_config(agent_name)
                provider = multi_agent_config.unified_provider if agent_config.use_default else agent_config.provider
                
                if provider not in provider_agents:
                    provider_agents[provider] = []
                provider_agents[provider].append(agent_name)
            
            for provider, agents in provider_agents.items():
                has_key = provider in multi_agent_config.provider_api_keys and multi_agent_config.provider_api_keys[provider]
                providers_status[provider] = {
                    "required": True,
                    "configured": bool(has_key),
                    "agents_affected": agents
                }
        
        return {
            "valid": len(missing_keys) == 0,
            "missing_api_keys": missing_keys,
            "providers_status": providers_status,
            "configuration_mode": multi_agent_config.configuration_mode,
            "message": "Configuration is valid" if len(missing_keys) == 0 else f"Missing API keys for: {', '.join(missing_keys)}"
        }
        
    except Exception as e:
        logger.error(f"Error validating configuration: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error validating agent configuration: {str(e)}',
        )

@app.get('/agent-metadata')  # Remove duplicate /api prefix
async def get_agent_metadata(
    user_id: str = Depends(require_user)
) -> dict:
    """Get metadata about available agents."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    return {
        "agents": AVAILABLE_AGENTS,
        "metadata": AGENT_METADATA
    }
'''
## openhands\server\routes\settings.py:-
'''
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
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)

        existing_settings = await settings_store.load()

        updated_settings = _from_post_model(settings_update, existing_settings)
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
        return {'message': 'Settings stored successfully'}

    except HTTPException as e:
         raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error storing settings: {e}',
        ) from e
'''
## openhands\server\agent_config.py:-
'''
# Path: openhands/server/agent_config.py
# Remove the problematic json_encoders that cause masking

from typing import Dict, List, Optional, Literal
from pydantic import BaseModel, Field, SecretStr

# Define available agents in the system
AVAILABLE_AGENTS = ["Kooder", "Executor", "Designer", "General_Executor"]

# Agent roles and descriptions with YOUR original models
AGENT_METADATA = {
    "Kooder": {
        "role": "Main Orchestrator",
        "icon_letter": "K",
        "is_main": True,
        "recommended_model": "o3-2025-04-16",
        "color_gradient": "from-blue-600 to-blue-800"
    },
    "Executor": {
        "role": "Task Execution", 
        "icon_letter": "E",
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-green-600 to-green-800"
    },
    "Designer": {
        "role": "UI/UX Design",
        "icon_letter": "D", 
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-orange-600 to-orange-800"
    },
    "General_Executor": {
        "role": "General Tasks",
        "icon_letter": "G",
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-pink-600 to-pink-800"
    }
}

class AgentModelConfig(BaseModel):
    """Configuration for a single agent's model settings"""
    agent_name: str = Field(..., description="Name of the agent")
    provider: str = Field(default="anthropic", description="LLM provider")
    model: str = Field(..., description="Model identifier")
    api_key: Optional[SecretStr] = Field(default=None, description="API key for this specific agent")
    base_url: Optional[str] = Field(default=None, description="Custom base URL if needed")
    use_default: bool = Field(default=True, description="Whether to use the default/unified model")
    
    # REMOVED the Config class with json_encoders to prevent automatic masking

class MultiAgentConfig(BaseModel):
    """Configuration for multi-agent system"""
    configuration_mode: Literal["unified", "individual"] = Field(
        default="unified",
        description="Configuration mode: unified (all agents use same model) or individual"
    )
    
    # Global/unified settings (used when configuration_mode is "unified")
    unified_provider: str = Field(default="anthropic", description="Default provider for all agents")
    unified_model: str = Field(default="claude-sonnet-4-20250514", description="Default model for all agents")
    unified_api_key: Optional[SecretStr] = Field(default=None, description="Default API key")
    unified_base_url: Optional[str] = Field(default=None, description="Default base URL")
    
    # Individual agent configurations (used when configuration_mode is "individual")
    agent_configs: Dict[str, AgentModelConfig] = Field(
        default_factory=dict,
        description="Individual configuration for each agent"
    )
    
    # API keys for different providers (shared across agents)
    provider_api_keys: Dict[str, Optional[SecretStr]] = Field(
        default_factory=lambda: {
            "anthropic": None,
            "openai": None,
            "google": None,
            "moonshot": None,
            "qwen": None,
            "custom": None
        },
        description="API keys for different providers"
    )
    
    def get_agent_config(self, agent_name: str) -> AgentModelConfig:
        """Get configuration for a specific agent"""
        if self.configuration_mode == "unified" or agent_name not in self.agent_configs:
            # Return unified configuration
            return AgentModelConfig(
                agent_name=agent_name,
                provider=self.unified_provider,
                model=self.unified_model,
                api_key=self.unified_api_key,
                base_url=self.unified_base_url,
                use_default=True
            )
        return self.agent_configs[agent_name]
    
    def set_agent_config(self, agent_name: str, config: AgentModelConfig) -> None:
        """Set configuration for a specific agent"""
        self.agent_configs[agent_name] = config
    
    def get_active_models_count(self) -> int:
        """Get count of unique models being used"""
        if self.configuration_mode == "unified":
            return 1
        
        unique_models = set()
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            if not config.use_default:
                unique_models.add(f"{config.provider}/{config.model}")
            else:
                unique_models.add(f"{self.unified_provider}/{self.unified_model}")
        return len(unique_models)
    
    def get_required_api_keys(self) -> List[str]:
        """Get list of providers that need API keys"""
        if self.configuration_mode == "unified":
            return [self.unified_provider]
        
        providers = set()
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            if config.use_default:
                providers.add(self.unified_provider)
            else:
                providers.add(config.provider)
        return list(providers)

# GET and POST models for API remain the same
class GETMultiAgentConfig(BaseModel):
    """Response model for GET /api/agent-config"""
    configuration_mode: str
    unified_provider: str
    unified_model: str
    unified_api_key: Optional[str]  # Will contain actual value or None
    unified_base_url: Optional[str]
    agent_configs: Dict[str, dict]
    provider_api_keys: Dict[str, Optional[str]]  # Will contain actual values
    
class POSTMultiAgentConfig(BaseModel):
    """Request model for POST /api/agent-config"""
    configuration_mode: Optional[str] = None
    unified_provider: Optional[str] = None
    unified_model: Optional[str] = None
    unified_api_key: Optional[str] = None
    unified_base_url: Optional[str] = None
    agent_configs: Optional[Dict[str, dict]] = None
    provider_api_keys: Optional[Dict[str, Optional[str]]] = None
'''
## frontend\src\components\features\agent-config\agent-configuration.tsx:-
'''
// Path: frontend/src/components/features/agent-config/agent-configuration.tsx
// Fixed type mismatch for providerApiKeys (nullables → strings) and wired to new verified-models helpers.

import React, { useState, useEffect } from "react";
import {
  MultiAgentConfig,
  AGENT_METADATA,
  calculateModelStats,
  AgentName,
  AVAILABLE_AGENTS,
} from "#/types/agent-config";

import {
  PROVIDER_LABELS,
  ALL_PROVIDER_IDS,
  getProvidersForAgent,
  getModelsForAgentProvider,
  getDefaultModelForAgentProvider,
  type ProviderId,
} from "#/utils/verified-models";

import { BrandButton } from "#/components/features/settings/brand-button";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop";

// Icons
const EyeIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
  </svg>
);
const EyeOffIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
    <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
  </svg>
);

interface AgentConfigurationProps {
  config?: MultiAgentConfig;
  onSave: (config: Partial<MultiAgentConfig>) => void;
  isSaving: boolean;
}

// normalize null → "" for safer local state typing
const normalizeProviderApiKeys = (input?: Record<string, string | null>): Record<string, string> => {
  if (!input) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) out[k] = v ?? "";
  return out;
};

export const AgentConfiguration: React.FC<AgentConfigurationProps> = ({
  config: initialConfig,
  onSave,
  isSaving,
}) => {
  const [configMode, setConfigMode] = useState<"unified" | "individual">(
    initialConfig?.configurationMode || "unified",
  );
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  // Unified selections
  const [selectedProvider, setSelectedProvider] = useState<string>(
    initialConfig?.unifiedProvider || "anthropic",
  );
  const [selectedModel, setSelectedModel] = useState<string>(
    initialConfig?.unifiedModel || "claude-sonnet-4-20250514",
  );

  // Provider API keys (now guaranteed non-null strings in state)
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(
    normalizeProviderApiKeys(initialConfig?.providerApiKeys),
  );

  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({
    unified: true,
  });

  const [agentConfigs, setAgentConfigs] = useState<Record<string, any>>({});
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [unifiedApiKey, setUnifiedApiKey] = useState("");
  const [unifiedApiKeyChanged, setUnifiedApiKeyChanged] = useState(false);

  // helpers wired to new catalog
  const getDefaultModelForProvider = (agent: AgentName, provider: string): string => {
    const prov = (provider || "anthropic").toLowerCase() as ProviderId;
    return getDefaultModelForAgentProvider(agent, prov) || "claude-sonnet-4-20250514";
    };
  const getRequiredProviders = (): Set<string> => {
    const required = new Set<string>();
    if (configMode === "unified") {
      required.add(selectedProvider);
    } else {
      Object.values(agentConfigs).forEach((cfg: any) => {
        if (cfg.useDefault) required.add(selectedProvider);
        else if (cfg.provider) required.add(String(cfg.provider));
      });
    }
    return required;
  };
  const getMissingApiKeys = (): string[] => {
    const required = getRequiredProviders();
    const missing: string[] = [];
    required.forEach((provider) => {
      const hasKey =
        (configMode === "unified" && provider === selectedProvider
          ? unifiedApiKey || initialConfig?.unifiedApiKey
          : apiKeys[provider] || initialConfig?.providerApiKeys?.[provider]) || "";
      if (!hasKey) missing.push(provider);
    });
    return missing;
  };

  // Initialize agent configs from props
  useEffect(() => {
    if (initialConfig?.agentConfigs) {
      const configs: Record<string, any> = {};
      Object.entries(initialConfig.agentConfigs).forEach(([agent, cfg]) => {
        configs[agent] = { ...cfg, agentName: agent };
      });
      setAgentConfigs(configs);
    } else {
      const defaults: Record<string, any> = {};
      AVAILABLE_AGENTS.forEach((agent) => {
        const meta = AGENT_METADATA[agent as AgentName];
        defaults[agent] = {
          agentName: agent,
          useDefault: true,
          provider: "anthropic",
          model: meta.recommendedModel,
        };
      });
      setAgentConfigs(defaults);
    }

    if (initialConfig?.providerApiKeys) {
      setApiKeys(normalizeProviderApiKeys(initialConfig.providerApiKeys));
    }
    if (initialConfig?.unifiedApiKey) {
      setUnifiedApiKey(initialConfig.unifiedApiKey);
      setUnifiedApiKeyChanged(false);
    }
  }, [initialConfig]);

  // Stats
  const stats = calculateModelStats({
    configurationMode: configMode,
    unifiedProvider: selectedProvider,
    unifiedModel: selectedModel,
    unifiedApiKey: unifiedApiKey || initialConfig?.unifiedApiKey || null,
    unifiedBaseUrl: null,
    agentConfigs,
    providerApiKeys: apiKeys,
  });

  // UI handlers
  const handleToggleAgentDefault = (agent: string) => {
    setAgentConfigs((prev) => ({
      ...prev,
      [agent]: { ...prev[agent], agentName: agent, useDefault: !prev[agent]?.useDefault },
    }));
  };

  const handleAgentConfigChange = (agent: AgentName, field: string, value: any) => {
    setAgentConfigs((prev) => {
      const updated = { ...prev[agent], agentName: agent, [field]: value };

      if (field === "provider") {
        const newModel = getDefaultModelForProvider(agent, value);
        updated.model = newModel;
      }

      if (field === "model" && updated.provider) {
        const prov = (updated.provider as string).toLowerCase() as ProviderId;
        const options = getModelsForAgentProvider(agent, prov);
        if (!options.some((m) => m.id === value)) {
          updated.model = getDefaultModelForProvider(agent, prov);
        }
      }

      return { ...prev, [agent]: updated };
    });
  };

  const handleSave = () => {
    const missing = getMissingApiKeys();
    if (missing.length > 0) {
      const names = missing
        .filter(Boolean)
        .map((p) => p[0].toUpperCase() + p.slice(1))
        .join(", ");
      if (
        !confirm(
          `⚠️ Missing API keys for: ${names}\n\nAgents using these providers will fail at runtime.\n\nSave anyway?`,
        )
      ) {
        return;
      }
    }

    const processed: Record<string, any> = {};
    Object.entries(agentConfigs).forEach(([agent, cfg]) => {
      const a = agent as AgentName;
      let provider = (cfg.provider || "anthropic") as string;
      let model = cfg.model;

      if (!cfg.useDefault) {
        const prov = provider.toLowerCase() as ProviderId;
        const models = getModelsForAgentProvider(a, prov);
        if (!models.some((m) => m.id === model)) {
          model = getDefaultModelForAgentProvider(a, prov);
        }
      }

      processed[agent] = { ...cfg, agentName: agent, provider, model };
    });

    const payload: Partial<MultiAgentConfig> = {
      configurationMode: configMode,
      unifiedProvider: selectedProvider,
      unifiedModel: selectedModel,
      agentConfigs: processed,
      providerApiKeys: apiKeys,
    };

    if (unifiedApiKeyChanged) {
      payload.unifiedApiKey = unifiedApiKey || null;
    }

    onSave(payload);
  };

  const handleReset = () => {
    setConfigMode("unified");
    setSelectedProvider("anthropic");
    setSelectedModel("claude-sonnet-4-20250514");
    setApiKeys({});
    setUnifiedApiKey("");
    setUnifiedApiKeyChanged(true);

    const reset: Record<string, any> = {};
    AVAILABLE_AGENTS.forEach((agent) => {
      reset[agent] = {
        agentName: agent,
        useDefault: true,
        provider: "anthropic",
        model: AGENT_METADATA[agent as AgentName].recommendedModel,
      };
    });
    setAgentConfigs(reset);
    setResetModalOpen(false);
  };

  const toggleApiKeyVisibility = (key: string) => {
    setShowApiKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleUnifiedApiKeyChange = (v: string) => {
    setUnifiedApiKey(v);
    setUnifiedApiKeyChanged(true);
  };

  const handleUnifiedProviderChange = (provider: string) => {
    setSelectedProvider(provider);
    // pick a sensible default model (use Kooder's allowlist for unified picker)
    const def = getDefaultModelForAgentProvider("Kooder", provider as ProviderId) || "";
    setSelectedModel(def || selectedModel);
  };

  const missingApiKeys = getMissingApiKeys();
  const requiredProviders = Array.from(getRequiredProviders());

  // Provider list for Unified mode (dynamic from catalog)
  const unifiedProviderIds = ALL_PROVIDER_IDS.filter((p) => p !== "custom");

  return (
    <div className="space-y-6">
      {/* Missing keys alert */}
      {missingApiKeys.length > 0 && (
        <div className="bg-yellow-900/20 border border-yellow-600/30 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-yellow-500 text-xl">⚠️</span>
            <div>
              <h3 className="text-yellow-400 font-semibold mb-1">API Keys Required</h3>
              <p className="text-yellow-300/80 text-sm">
                Providers need keys:{" "}
                {missingApiKeys.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(", ")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-base-secondary border border-tertiary rounded-xl p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Agent Configuration</h2>
          <p className="text-gray-400 text-sm">Choose how to configure AI models for your agents</p>
        </div>

        {/* Mode selector */}
        <div className="flex gap-2 p-1 bg-neutral-800 rounded-lg mb-6">
          <button
            onClick={() => setConfigMode("unified")}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
              configMode === "unified" ? "bg-white text-black" : "text-gray-400 hover:text-white"
            }`}
          >
            🎯 Unified Configuration
          </button>
          <button
            onClick={() => setConfigMode("individual")}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
              configMode === "individual" ? "bg-white text-black" : "text-gray-400 hover:text-white"
            }`}
          >
            🔧 Individual Configuration
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-neutral-900 rounded-lg mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">4</div>
            <div className="text-xs text-gray-400">Total Agents</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.modelsUsed}</div>
            <div className="text-xs text-gray-400">Models Used</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.apiKeysRequired}</div>
            <div className="text-xs text-gray-400">API Keys Required</div>
          </div>
        </div>

        {/* Content */}
        {configMode === "unified" ? (
          <div>
            {/* Info */}
            <div className="flex gap-3 p-3 bg-primary/10 border border-primary/20 rounded-lg mb-6">
              <span className="text-primary">ℹ️</span>
              <p className="text-sm text-primary-light">All agents will use the same model. Simple setup.</p>
            </div>

            {/* Unified settings */}
            <div className="bg-neutral-900 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-6">Global Model Settings</h3>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">LLM Provider</label>
                  <select
                    value={selectedProvider}
                    onChange={(e) => handleUnifiedProviderChange(e.target.value)}
                    className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-white"
                  >
                    {unifiedProviderIds.map((pid) => (
                      <option key={pid} value={pid}>
                        {PROVIDER_LABELS[pid]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <label className="block text-sm text-gray-300 mb-2">Model</label>
                  <button
                    onClick={() => setShowModelDropdown(!showModelDropdown)}
                    className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-left flex justify-between items-center text-white"
                  >
                    <span>{selectedModel}</span>
                    <span>▼</span>
                  </button>

                  {showModelDropdown && (
                    <div className="absolute top-full mt-1 w-full bg-neutral-900 border border-tertiary rounded-lg shadow-lg z-10 p-2 max-h-64 overflow-y-auto">
                      {getModelsForAgentProvider("Kooder", selectedProvider as ProviderId).map((model) => (
                        <div key={model.id}>
                          <button
                            onClick={() => {
                              setSelectedModel(model.id);
                              setShowModelDropdown(false);
                            }}
                            className={`w-full px-3 py-2 text-left rounded hover:bg-neutral-700 flex justify-between items-center text-white ${
                              selectedModel === model.id ? "bg-primary/20" : ""
                            }`}
                          >
                            <span>{model.name}</span>
                            {model.recommended && (
                              <span className="text-xs px-2 py-0.5 bg-success/20 text-success rounded">
                                Recommended
                              </span>
                            )}
                          </button>
                          {model.info && <p className="text-xs text-gray-500 px-3 pb-2">{model.info}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  API Key for {selectedProvider ? selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1) : "Provider"}
                  {missingApiKeys.includes(selectedProvider) && <span className="text-yellow-400 ml-2">⚠️ Required</span>}
                </label>
                <div className="relative">
                  <input
                    type={showApiKeys.unified ? "text" : "password"}
                    value={unifiedApiKey}
                    onChange={(e) => handleUnifiedApiKeyChange(e.target.value)}
                    placeholder="Enter your API key"
                    className="w-full px-3 py-2 pr-10 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-white"
                  />
                  <button
                    type="button"
                    onClick={() => toggleApiKeyVisibility("unified")}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
                  >
                    {showApiKeys.unified ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  </button>
                </div>
                {(unifiedApiKey || initialConfig?.unifiedApiKey) && <p className="text-xs text-success mt-2">✓ API key is configured</p>}
              </div>
            </div>

            {/* Agent overview */}
            <h3 className="text-lg font-semibold mb-4">Agent Overview</h3>
            <div className="grid grid-cols-2 gap-4">
              {AVAILABLE_AGENTS.map((agent) => {
                const meta = AGENT_METADATA[agent as AgentName];
                return (
                  <div key={agent} className="bg-neutral-900 border border-tertiary rounded-lg p-4 hover:border-primary transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 bg-gradient-to-br ${meta.colorGradient} rounded-lg flex items-center justify-center font-bold text-white`}>
                          {meta.iconLetter}
                        </div>
                        <div>
                          <div className="font-semibold flex items-center gap-2 text-white">
                            {agent}
                            {meta.isMain && <span className="text-xs px-2 py-0.5 bg-yellow-600/20 text-yellow-400 rounded">MAIN</span>}
                          </div>
                          <div className="text-xs text-gray-400">{meta.role}</div>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-1 bg-success/20 text-success rounded border border-success/30">Active</span>
                    </div>
                    <div className="flex items-center gap-2 opacity-50">
                      <div className="w-10 h-5 bg-neutral-700 rounded-full relative">
                        <div className="w-4 h-4 bg-gray-500 rounded-full absolute top-0.5 left-0.5" />
                      </div>
                      <span className="text-xs text-gray-500">Override Settings</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          // Individual configuration
          <div>
            <div className="flex gap-3 p-3 bg-primary/10 border border-primary/20 rounded-lg mb-6">
              <span className="text-primary">ℹ️</span>
              <p className="text-sm text-primary-light">
                Configure a specific model for each agent. The provider/model dropdowns are filtered to that agent’s allowlist.
              </p>
            </div>

            {/* Required API Keys (only providers used) */}
            <div className="bg-neutral-900 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-4 text-white">
                🔑 Required API Keys <span className="text-sm font-normal text-gray-400 ml-2">(Only showing providers in use)</span>
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {requiredProviders.map((provider) => (
                  <div key={provider}>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm text-gray-300">
                        {provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "Provider"} API Key
                      </label>
                      <span
                        className={`text-xs px-2 py-0.5 rounded ${
                          (apiKeys[provider] || initialConfig?.providerApiKeys?.[provider]) ? "bg-success/20 text-success" : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {(apiKeys[provider] || initialConfig?.providerApiKeys?.[provider]) ? "Configured" : "Required"}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type={showApiKeys[provider] ? "text" : "password"}
                        value={apiKeys[provider] || ""}
                        onChange={(e) => setApiKeys((prev) => ({ ...prev, [provider]: e.target.value }))}
                        placeholder={`Enter ${provider || "provider"} API key`}
                        className={`w-full px-3 py-2 pr-10 bg-base-primary border ${
                          missingApiKeys.includes(provider) ? "border-yellow-600" : "border-tertiary"
                        } rounded-lg focus:border-primary focus:outline-none text-sm text-white`}
                      />
                      <button
                        type="button"
                        onClick={() => toggleApiKeyVisibility(provider)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
                      >
                        {showApiKeys[provider] ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Agent cards */}
            <h3 className="text-lg font-semibold mb-4 text-white">Individual Agent Configuration</h3>
            <div className="grid grid-cols-2 gap-4">
              {AVAILABLE_AGENTS.map((agentName) => {
                const agent = agentName as AgentName;
                const meta = AGENT_METADATA[agent];
                const agentConfig = agentConfigs[agent] || {};
                const provider = agentConfig.useDefault ? selectedProvider : (agentConfig.provider || "anthropic");
                const provId = (provider.toLowerCase() as ProviderId);

                const providerOptions = getProvidersForAgent(agent);
                const modelOptions = getModelsForAgentProvider(agent, provId);

                const hasApiKey = agentConfig.useDefault
                  ? apiKeys[selectedProvider] || initialConfig?.providerApiKeys?.[selectedProvider]
                  : apiKeys[provId] || initialConfig?.providerApiKeys?.[provId];

                return (
                  <div key={agent} className={`bg-neutral-900 border ${!hasApiKey ? "border-yellow-600/50" : "border-tertiary"} rounded-lg p-4`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 bg-gradient-to-br ${meta.colorGradient} rounded-lg flex items-center justify-center font-bold text-white`}>
                          {meta.iconLetter}
                        </div>
                        <div>
                          <div className="font-semibold flex items-center gap-2 text-white">
                            {agent}
                            {meta.isMain && <span className="text-xs px-2 py-0.5 bg-yellow-600/20 text-yellow-400 rounded">MAIN</span>}
                          </div>
                          <div className="text-xs text-gray-400">{meta.role}</div>
                        </div>
                      </div>
                      {!hasApiKey && <span className="text-xs text-yellow-400">⚠️</span>}
                    </div>

                    <button onClick={() => handleToggleAgentDefault(agent)} className="flex items-center gap-2 mb-4">
                      <div className={`w-10 h-5 rounded-full relative transition-colors ${agentConfig.useDefault ? "bg-primary" : "bg-neutral-700"}`}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${agentConfig.useDefault ? "translate-x-5" : "translate-x-0.5"}`} />
                      </div>
                      <span className="text-sm text-gray-300">Use default model</span>
                    </button>

                    <div className={agentConfig.useDefault ? "opacity-50 pointer-events-none" : ""}>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Provider</label>
                          <select
                            value={provider}
                            onChange={(e) => handleAgentConfigChange(agent, "provider", e.target.value)}
                            disabled={agentConfig.useDefault}
                            className="w-full px-2 py-1.5 bg-base-primary border border-tertiary rounded text-sm focus:border-primary focus:outline-none text-white"
                          >
                            {providerOptions.map((pid) => (
                              <option key={pid} value={pid}>
                                {PROVIDER_LABELS[pid]}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Model</label>
                          <select
                            value={agentConfig.model || meta.recommendedModel}
                            onChange={(e) => handleAgentConfigChange(agent, "model", e.target.value)}
                            disabled={agentConfig.useDefault}
                            className="w-full px-2 py-1.5 bg-base-primary border border-tertiary rounded text-sm focus:border-primary focus:outline-none text-white"
                          >
                            {modelOptions.length > 0 ? (
                              modelOptions.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))
                            ) : (
                              <option value={agentConfig.model || meta.recommendedModel}>
                                {agentConfig.model || meta.recommendedModel}
                              </option>
                            )}
                          </select>
                          <p className="text-xs text-success mt-1">Recommended: {meta.recommendedModel}</p>
                        </div>

                        <p className={`text-xs ${hasApiKey ? "text-success" : "text-yellow-400"}`}>
                          {hasApiKey
                            ? `✓ Using ${provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "Provider"} API key`
                            : `⚠️ ${provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "Provider"} API key required`}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Action bar */}
      <div className="bg-base-secondary/50 backdrop-blur-sm border border-tertiary rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${missingApiKeys.length > 0 ? "bg-yellow-500 animate-pulse" : "bg-success"}`} />
            <span className="text-sm text-tertiary-alt">
              {missingApiKeys.length > 0
                ? `⚠️ Missing API keys for: ${missingApiKeys
                    .filter((p) => p)
                    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
                    .join(", ")}`
                : "✅ Configuration is ready"}
            </span>
          </div>
          <div className="flex gap-3">
            <BrandButton
              type="button"
              variant="secondary"
              onClick={() => setResetModalOpen(true)}
              className="border-neutral-600 hover:border-red-600 hover:text-red-500"
            >
              Reset to Defaults
            </BrandButton>
            <BrandButton type="button" variant="primary" onClick={handleSave} isDisabled={isSaving}>
              {isSaving ? "Saving..." : "Save Configuration"}
            </BrandButton>
          </div>
        </div>
      </div>

      {/* Reset modal */}
      {resetModalOpen && (
        <ModalBackdrop onClose={() => setResetModalOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-base-secondary p-6 rounded-xl flex flex-col gap-4 border border-tertiary max-w-sm text-white"
          >
            <p className="text-lg font-semibold">Reset Configuration?</p>
            <p className="text-sm text-tertiary-alt">Are you sure you want to reset all agent configurations to their default values?</p>
            <div className="w-full flex gap-3 mt-4">
              <BrandButton type="button" variant="secondary" className="grow" onClick={() => setResetModalOpen(false)}>
                Cancel
              </BrandButton>
              <BrandButton type="button" variant="primary" className="grow" onClick={handleReset}>
                Reset
              </BrandButton>
            </div>
          </div>
        </ModalBackdrop>
      )}
    </div>
  );
};

'''
## frontend\src\types\agent-config.ts:-
'''
// Path: frontend/src/types/agent-config.ts

export type ConfigurationMode = "unified" | "individual";

export interface AgentMetadata {
  role: string;
  iconLetter: string;
  isMain: boolean;
  recommendedModel: string; // just a hint for UI
  colorGradient: string;
}

// A user's chosen config per agent (selection), not the allowlist.
export interface AgentModelConfig {
  agentName: string;
  provider: string; // ProviderId, but keep string to be tolerant to future values
  model: string;
  apiKey: string | null;
  baseUrl: string | null;
  useDefault: boolean; // uses unified provider/model if true
}

export interface MultiAgentConfig {
  configurationMode: ConfigurationMode;
  unifiedProvider: string;
  unifiedModel: string;
  unifiedApiKey: string | null;
  unifiedBaseUrl: string | null;
  agentConfigs: Record<string, AgentModelConfig>;
  providerApiKeys: Record<string, string | null>;
}

// API request/response types
export interface AgentConfigApiItem {
  agent_name: string;
  provider: string;
  model: string;
  api_key: string | null;
  base_url: string | null;
  use_default: boolean;
}

export interface GetMultiAgentConfigResponse {
  configuration_mode: string;
  unified_provider: string;
  unified_model: string;
  unified_api_key: string | null;
  unified_base_url: string | null;
  agent_configs: Record<string, AgentConfigApiItem>;
  provider_api_keys: Record<string, string | null>;
}

export interface PostMultiAgentConfig {
  configuration_mode?: string;
  unified_provider?: string;
  unified_model?: string;
  unified_api_key?: string | null;
  unified_base_url?: string | null;
  agent_configs?: Record<string, AgentConfigApiItem>;
  provider_api_keys?: Record<string, string | null>;
}

// Available agents in the system
export const AVAILABLE_AGENTS = [
  "Kooder",
  "Executor",
  "Designer",
  "General_Executor",
] as const;

export type AgentName = (typeof AVAILABLE_AGENTS)[number];

// Agent metadata (kept as before)
export const AGENT_METADATA: Record<AgentName, AgentMetadata> = {
  Kooder: {
    role: "Main Orchestrator",
    iconLetter: "K",
    isMain: true,
    recommendedModel: "o3-2025-04-16",
    colorGradient: "from-blue-600 to-blue-800",
  },
  Executor: {
    role: "Task Execution",
    iconLetter: "E",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-green-600 to-green-800",
  },
  Designer: {
    role: "UI/UX Design",
    iconLetter: "D",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-orange-600 to-orange-800",
  },
  General_Executor: {
    role: "General Tasks",
    iconLetter: "G",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-pink-600 to-pink-800",
  },
};

// Helper for UI stats
export const calculateModelStats = (config: MultiAgentConfig) => {
  if (config.configurationMode === "unified") {
    return { modelsUsed: 1, apiKeysRequired: 1 };
  }

  const uniqueProviders = new Set<string>();
  const customAgents = Object.values(config.agentConfigs).filter((c) => !c.useDefault);

  Object.values(config.agentConfigs).forEach((agentConfig) => {
    uniqueProviders.add(agentConfig.useDefault ? config.unifiedProvider : agentConfig.provider);
  });

  return {
    modelsUsed: Math.max(1, customAgents.length),
    apiKeysRequired: uniqueProviders.size,
  };
};

'''
## frontend\src\utils\verified-models.ts:-
'''
// Path: frontend/src/utils/verified-models.ts
// Single source of truth for providers, model catalogs, and per-agent allowlists.
// Includes backward-compat shims: VERIFIED_PROVIDERS / VERIFIED_MODELS.

import type { AgentName } from "#/types/agent-config";

// -----------------------------
// Provider + Model primitives
// -----------------------------
export type ProviderId =
  | "anthropic"
  | "openai"
  | "google"
  | "moonshot"
  | "qwen"
  | "mistral"
  | "openhands"
  | "custom";

export interface ModelOption {
  id: string;
  name: string;
  info: string;
  recommended?: boolean;
}

// Labels for UI (keys must match ProviderId)
export const PROVIDER_LABELS: Record<ProviderId, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
  moonshot: "Moonshot",
  qwen: "Qwen",
  mistral: "Mistral",
  openhands: "OpenHands",
  custom: "Custom",
};

// A global catalog of models per provider.
// Keep this exhaustive; per-agent allowlists will filter it.
export const MODEL_CATALOG: Record<ProviderId, ModelOption[]> = {
  anthropic: [
    {
      id: "claude-opus-4-1-20250805",
      name: "claude-opus-4-1-20250805",
      info: "Highest capability",
    },
    {
      id: "claude-sonnet-4-20250514",
      name: "claude-sonnet-4-20250514",
      info: "Best balance",
      recommended: true,
    },
    {
      id: "claude-3-7-sonnet-20250219",
      name: "claude-3-7-sonnet-20250219",
      info: "Strong reasoning",
    },
    {
      id: "claude-3-5-sonnet-20241022",
      name: "claude-3-5-sonnet-20241022",
      info: "Previous stable",
    },
    {
      id: "claude-3-5-haiku-20241022",
      name: "claude-3-5-haiku-20241022",
      info: "Fastest/cheapest",
    },
  ],
  openai: [
    {
      id: "o3-2025-04-16",
      name: "o3-2025-04-16",
      info: "Great instruction following",
      recommended: true,
    },
    {
      id: "o4-mini-2025-04-16",
      name: "o4-mini-2025-04-16",
      info: "Smaller, cheaper",
    },
    { id: "o4-mini", name: "o4-mini", info: "Mini variant" },
    { id: "o3", name: "o3", info: "General reasoning" },
    { id: "gpt-4o", name: "gpt-4o", info: "Multimodal" },
    { id: "gpt-4o-mini", name: "gpt-4o-mini", info: "Cheaper multimodal" },
    {
      id: "gpt-4.1-2025-04-14",
      name: "gpt-4.1-2025-04-14",
      info: "Legacy 4.1",
    },
    {
      id: "codex-mini-latest",
      name: "codex-mini-latest",
      info: "Code tasks on a budget",
    },
  ],
  google: [
    {
      id: "gemini-2.5-pro",
      name: "gemini-2.5-pro",
      info: "Latest Gemini Pro",
      recommended: true,
    },
  ],
  moonshot: [
    {
      id: "moonshot/kimi-k2-0711-preview",
      name: "kimi-k2-0711-preview",
      info: "Kimi preview",
      recommended: true,
    },
  ],
  qwen: [
    {
      id: "dashscope/qwen3-coder-plus-2025-07-22",
      name: "qwen3-coder-plus-2025-07-22",
      info: "Great coder+cost",
      recommended: true,
    },
    { id: "qwen3-coder-480b", name: "qwen3-coder-480b", info: "Large coder" },
  ],
  mistral: [
    {
      id: "devstral-small-2507",
      name: "devstral-small-2507",
      info: "Small (July 2025)",
      recommended: true,
    },
    {
      id: "devstral-medium-2507",
      name: "devstral-medium-2507",
      info: "Medium (July 2025)",
    },
    {
      id: "devstral-small-2505",
      name: "devstral-small-2505",
      info: "Small (May 2025)",
    },
  ],
  openhands: [
    {
      id: "claude-sonnet-4-20250514",
      name: "claude-sonnet-4-20250514",
      info: "Anthropic via OpenHands",
    },
    {
      id: "claude-opus-4-20250514",
      name: "claude-opus-4-20250514",
      info: "Anthropic via OpenHands",
    },
    {
      id: "gemini-2.5-pro",
      name: "gemini-2.5-pro",
      info: "Google via OpenHands",
    },
    { id: "o3", name: "o3", info: "OpenAI via OpenHands" },
    { id: "o4-mini", name: "o4-mini", info: "OpenAI via OpenHands" },
    {
      id: "devstral-small-2507",
      name: "devstral-small-2507",
      info: "Mistral via OpenHands",
    },
    {
      id: "devstral-medium-2507",
      name: "devstral-medium-2507",
      info: "Mistral via OpenHands",
    },
    {
      id: "devstral-small-2505",
      name: "devstral-small-2505",
      info: "Mistral via OpenHands",
    },
    {
      id: "kimi-k2-0711-preview",
      name: "kimi-k2-0711-preview",
      info: "Moonshot via OpenHands",
    },
    {
      id: "qwen3-coder-480b",
      name: "qwen3-coder-480b",
      info: "Qwen via OpenHands",
    },
  ],
  custom: [],
};

// For Unified mode dropdowns (all providers)
export const ALL_PROVIDER_IDS = Object.keys(PROVIDER_LABELS) as ProviderId[];

// -----------------------------
// Back-compat shims (used by old UI pieces)
// -----------------------------
export const VERIFIED_PROVIDERS = Object.keys(MODEL_CATALOG);
export const VERIFIED_MODELS = Array.from(
  new Set(
    Object.values(MODEL_CATALOG)
      .flat()
      .map((m) => m.id),
  ),
);

// For normalizing LiteLLM responses missing provider prefix
export const VERIFIED_OPENAI_MODELS = [
  "gpt-4o",
  "gpt-4o-mini",
  "gpt-4.1",
  "gpt-4.1-2025-04-14",
  "o3",
  "o3-2025-04-16",
  "o4-mini",
  "o4-mini-2025-04-16",
  "codex-mini-latest",
];

export const VERIFIED_ANTHROPIC_MODELS = [
  "claude-3-5-sonnet-20240620",
  "claude-3-5-sonnet-20241022",
  "claude-3-5-haiku-20241022",
  "claude-3-7-sonnet-20250219",
  "claude-sonnet-4-20250514",
  "claude-opus-4-20250514",
];

export const VERIFIED_MISTRAL_MODELS = [
  "devstral-small-2507",
  "devstral-medium-2507",
  "devstral-small-2505",
];

export const VERIFIED_OPENHANDS_MODELS = [
  "claude-sonnet-4-20250514",
  "claude-opus-4-20250514",
  "gemini-2.5-pro",
  "o3",
  "o4-mini",
  "devstral-small-2507",
  "devstral-medium-2507",
  "devstral-small-2505",
  "kimi-k2-0711-preview",
  "qwen3-coder-480b",
];

// Default model for OpenHands provider
export const DEFAULT_OPENHANDS_MODEL = "openhands/claude-sonnet-4-20250514";

// -----------------------------
// Per-agent allowlists
// -----------------------------
export const AGENT_MODEL_ALLOWLIST: Record<
  AgentName,
  {
    providers: ProviderId[];
    // If omitted for a provider, agent can use any model from MODEL_CATALOG[provider]
    modelsByProvider?: Partial<Record<ProviderId, string[]>>;
  }
> = {
  Kooder: {
    providers: ["openai", "anthropic", "google", "mistral", "qwen"],
    modelsByProvider: {
      openai: ["o3-2025-04-16", "o3", "o4-mini-2025-04-16", "o4-mini"],
      anthropic: ["claude-sonnet-4-20250514", "claude-3-7-sonnet-20250219"],
      google: ["gemini-2.5-pro"],
      mistral: ["devstral-medium-2507", "devstral-small-2507"],
      qwen: ["dashscope/qwen3-coder-plus-2025-07-22", "qwen3-coder-480b"],
    },
  },
  Executor: {
    providers: ["anthropic", "mistral", "openai"],
    modelsByProvider: {
      anthropic: ["claude-sonnet-4-20250514", "claude-3-5-haiku-20241022"],
      mistral: ["devstral-medium-2507", "devstral-small-2507"],
      openai: ["o4-mini-2025-04-16", "o4-mini"],
    },
  },
  Designer: {
    providers: ["anthropic", "openai", "google"],
    modelsByProvider: {
      anthropic: ["claude-sonnet-4-20250514"],
      openai: ["gpt-4o", "gpt-4o-mini"],
      google: ["gemini-2.5-pro"],
    },
  },
  General_Executor: {
    providers: ["anthropic", "openai", "mistral", "qwen"],
    modelsByProvider: {
      anthropic: ["claude-3-5-haiku-20241022", "claude-sonnet-4-20250514"],
      openai: ["o4-mini"],
      mistral: ["devstral-small-2507"],
      qwen: ["dashscope/qwen3-coder-plus-2025-07-22"],
    },
  },
};

// -----------------------------
// Helper functions
// -----------------------------
export function getProvidersForAgent(agent: AgentName): ProviderId[] {
  return (
    AGENT_MODEL_ALLOWLIST[agent]?.providers ??
    (Object.keys(PROVIDER_LABELS) as ProviderId[])
  );
}

export function getModelsForAgentProvider(
  agent: AgentName,
  provider: ProviderId,
): ModelOption[] {
  const catalog = MODEL_CATALOG[provider] ?? [];
  const allow = AGENT_MODEL_ALLOWLIST[agent]?.modelsByProvider?.[provider];

  if (!allow || allow.length === 0) return catalog;
  const set = new Set(allow);
  const filtered = catalog.filter((m) => set.has(m.id));
  // Include custom/missing ids if present in allowlist
  const missing = allow
    .filter((id) => !filtered.some((m) => m.id === id))
    .map((id) => ({ id, name: id, info: "Custom/External" }) as ModelOption);
  return [...filtered, ...missing];
}

export function getDefaultModelForAgentProvider(
  agent: AgentName,
  provider: ProviderId,
): string {
  const options = getModelsForAgentProvider(agent, provider);
  const preferred = options.find((m) => m.recommended);
  return (preferred ?? options[0] ?? { id: "" }).id || "";
}

'''
## openhands/controller/agent.py:-
'''
from abc import ABC, abstractmethod
from typing import TYPE_CHECKING, Type

if TYPE_CHECKING:
    from openhands.controller.state.state import State
    from openhands.core.config import AgentConfig
    from openhands.events.action import Action
from openhands.core.exceptions import (
    AgentAlreadyRegisteredError,
    AgentNotRegisteredError,
)
from openhands.llm.llm import LLM
from openhands.runtime.plugins import PluginRequirement

if TYPE_CHECKING:
    from openhands.utils.prompt import PromptManager


class Agent(ABC):
    DEPRECATED = False
    """
    This abstract base class is an general interface for an agent dedicated to
    executing a specific instruction and allowing human interaction with the
    agent during execution.
    It tracks the execution status and maintains a history of interactions.
    """

    _registry: dict[str, Type['Agent']] = {}
    sandbox_plugins: list[PluginRequirement] = []

    def __init__(
        self,
        llm: LLM,
        config: 'AgentConfig'= None,
    ):
        self.llm = llm
        self.config = config
        self._complete = False
        self.prompt_manager: 'PromptManager' | None = None

    @property
    def complete(self) -> bool:
        """Indicates whether the current instruction execution is complete.

        Returns:
        - complete (bool): True if execution is complete; False otherwise.
        """
        return self._complete

    @abstractmethod
    def step(self, state: 'State') -> 'Action':
        """Starts the execution of the assigned instruction. This method should
        be implemented by subclasses to define the specific execution logic.
        """
        pass

    def reset(self) -> None:
        """Resets the agent's execution status and clears the history. This method can be used
        to prepare the agent for restarting the instruction or cleaning up before destruction.

        """
        # TODO clear history
        self._complete = False

        if self.llm:
            self.llm.reset()

    @property
    def name(self):
        return self.__class__.__name__

    @classmethod
    def register(cls, name: str, agent_cls: Type['Agent']):
        """Registers an agent class in the registry.

        Parameters:
        - name (str): The name to register the class under.
        - agent_cls (Type['Agent']): The class to register.

        Raises:
        - AgentAlreadyRegisteredError: If name already registered
        """
        if name in cls._registry:
            raise AgentAlreadyRegisteredError(name)
        cls._registry[name] = agent_cls

    @classmethod
    def get_cls(cls, name: str) -> Type['Agent']:
        """Retrieves an agent class from the registry.

        Parameters:
        - name (str): The name of the class to retrieve

        Returns:
        - agent_cls (Type['Agent']): The class registered under the specified name.

        Raises:
        - AgentNotRegisteredError: If name not registered
        """
        if name not in cls._registry:
            raise AgentNotRegisteredError(name)
        return cls._registry[name]

    @classmethod
    def list_agents(cls) -> list[str]:
        """Retrieves the list of all agent names from the registry.

        Raises:
        - AgentNotRegisteredError: If no agent is registered
        """
        if not bool(cls._registry):
            raise AgentNotRegisteredError()
        return list(cls._registry.keys())

'''
## openhands/server/session/agent_session.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/session/agent_session.py
#  * Action: REPLACE
#  * Changes: [Updated _create_controller to accept and pass other_agent_streams.
#  *           Modified start method to provide other_agent_streams when creating controllers.
#  *           Added lazy initialization for executor controller.
#  *           Updated get_state to aggregate states from both controllers.]
#  */
import asyncio
import time
from logging import LoggerAdapter
from types import MappingProxyType
from typing import Callable, cast, List, Optional, Dict
from copy import deepcopy

from openhands.events.observation import AgentStateChangedObservation
from openhands.controller import AgentController
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig, AppConfig, LLMConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema.agent import AgentState
from openhands.events.action import ChangeAgentStateAction, MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream, EventStreamSubscriber
from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderHandler
from openhands.memory.memory import Memory
from openhands.microagent.microagent import BaseMicroAgent
from openhands.runtime import DockerRuntime
from openhands.runtime.base import Runtime
# from openhands.runtime.impl.remote.remote_runtime import RemoteRuntime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import EXECUTOR, call_sync_from_async
from openhands.utils.shutdown_listener import should_continue

WAIT_TIME_BEFORE_CLOSE = 90
WAIT_TIME_BEFORE_CLOSE_INTERVAL = 5


class AgentSession:
    sid: str
    user_id: str | None
    file_store: FileStore
    
    # Event Streams for different agents
    planner_event_stream: EventStream
    executor_event_stream: EventStream | None
    
    # Controllers for different agents
    planner_controller: Optional[AgentController] = None
    executor_controller: Optional[AgentController] = None
    
    # Shared components
    memory: Optional[Memory] = None
    runtime: Optional[Runtime] = None
    security_analyzer: Optional[SecurityAnalyzer] = None # TODO: How will this interact with multiple streams? For now, primary.

    # Primary stream/controller for some session-level ops (e.g. initial messages, overall state)
    # In this setup, Planner is considered the primary.
    event_stream: EventStream # Alias to planner_event_stream
    controller: Optional[AgentController] = None # Alias to planner_controller

    # Executor agent instance for lazy initialization
    _executor_agent_template: Optional[Agent] = None
    
    # Session configuration for lazy initialization
    max_iterations: int = 0
    agent_to_llm_config: Optional[dict[str, LLMConfig]] = None
    agent_configs: Optional[dict[str, AgentConfig]] = None
    headless_mode: bool = False

    _starting: bool = False
    _started_at: float = 0
    _closed: bool = False
    loop: Optional[asyncio.AbstractEventLoop] = None
    logger: LoggerAdapter
    _status_callback: Optional[Callable]

    def __init__(
        self,
        sid: str,
        user_id: str | None,
        file_store: FileStore,
        status_callback: Optional[Callable] = None,
    ):
        self.sid = sid
        self.user_id = user_id
        self.file_store = file_store
        self._status_callback = status_callback
        
        self.logger = OpenHandsLoggerAdapter(
            extra={'session_id': sid, 'user_id': user_id or 'global'}
        )
        self.logger.info(
            f'🔍plan_debugging: AgentSession.__init__ called. '
            f'SID: {sid}, User ID: {user_id}'
        )
        self._start_count = 0

        self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="KooderAgent")
        
        # 2️⃣ 𝗟𝗮𝘇𝘆 init — Executor is created only on first use
        self.executor_event_stream = None
        self.executor_controller = None
        self._executor_agent_template = None   # keep a template to clone

        # Alias primary stream/controller for convenience and minimal changes to some existing logic
        self.event_stream = self.planner_event_stream 
        # self.controller will be aliased after planner_controller is created in start()

        self.loop = asyncio.get_event_loop() # Get loop in init

    # ────────────────────────────────────────────────────────────────
    # ensure_executor() – safe to call any time, idempotent
    # ────────────────────────────────────────────────────────────────
    def ensure_executor(self) -> None:
        """
        Lazily spin-up the Executor controller and make sure its event stream is
        visible to both the Planner *and* the server-side Session.

        Calling this a second time is a no-op.
        """
        self.logger.info(
            f'🔍plan_debugging: ensure_executor called. '
            f'Executor controller exists: {self.executor_controller is not None}'
        )
        # 0️⃣ Executor already running? – bail out
        if self.executor_controller is not None:
            return

        # 1️⃣ Build a fresh event-stream for the Executor
        self.executor_event_stream = EventStream(
            self.sid, self.file_store, self.user_id, agent_name="ExecutorAgent"
        )

        # 🔥 FIX: Subscribe Memory and Runtime to the new executor stream
        agent_id_suffix = self.executor_event_stream.agent_name
        
        if self.memory:
            # Add to memory's list
            self.memory.event_streams.append(self.executor_event_stream)
            # Subscribe using the same pattern as in Memory.__init__
            callback_id = f"{EventStreamSubscriber.MEMORY.value}-{agent_id_suffix}"
            self.executor_event_stream.subscribe(
                EventStreamSubscriber.MEMORY,
                self.memory.on_event,
                callback_id,
            )
            
        if self.runtime:
            # Add to runtime's list  
            self.runtime.event_streams.append(self.executor_event_stream)
            # Subscribe using the same pattern as in Runtime.__init__
            callback_id = f"{EventStreamSubscriber.RUNTIME.value}-{agent_id_suffix}"
            self.executor_event_stream.subscribe(
                EventStreamSubscriber.RUNTIME,
                self.runtime.on_event,
                callback_id,
            )

        # 2️⃣ Clone the template agent so token counters start at 0
        executor_agent = self._executor_agent_template

        # 3️⃣ Instantiate the controller
        self.executor_controller = AgentController(
            sid=f"{self.sid}-Executor",
            agent=executor_agent,
            event_stream=self.executor_event_stream,
            max_iterations=self.max_iterations,
            agent_to_llm_config=self.agent_to_llm_config,
            agent_configs=self.agent_configs,
            other_agent_streams={"KooderAgent": self.planner_event_stream},  # 🔥 FIX: Add planner stream reference
            headless_mode=self.headless_mode,
            status_callback=self._status_callback,
        )

        # 4️⃣ Let the Planner know the Executor exists
        if self.planner_controller:
            self.planner_controller.other_agent_streams["ExecutorAgent"] = (
                self.executor_event_stream
            )

        # 5️⃣ Cross-references so either controller can call ensure_executor()
        self.executor_controller.session = self
        if self.planner_controller and not hasattr(self.planner_controller, 'session'):
            self.planner_controller.session = self
            self.logger.info(f"🔍 DELEGATION_DEBUG: Updated session reference on planner controller during executor init")

        # 6️⃣ Make *server-side* Session listen to Executor events  🔥
        server_sess = getattr(self, "server_session", None)  # set in session.py
        if server_sess is not None:
            # avoid ValueError if we re-register
            try:
                self.executor_event_stream.subscribe(
                    EventStreamSubscriber.SERVER,
                    server_sess.on_event,
                    f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent",
                )
            except ValueError:
                # already subscribed – ignore
                pass

        # 7️⃣ Immediately emit a LOADING/RUNNING state so idle-cleanup never
        #    mistakes the brand-new Executor for an idle one
        self.executor_event_stream.add_event(
            AgentStateChangedObservation(
                content="Executor initialising…",
                agent_state=AgentState.RUNNING,
                reason="",
            ),
            EventSource.ENVIRONMENT,
        )

    async def start(
        self,
        runtime_name: str,
        config: AppConfig,
        planner_agent: Agent, # Specific agent instance for the planner
        executor_agent: Agent, # Specific agent instance for the executor
        max_iterations: int,
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        max_budget_per_task: Optional[float] = None,
        agent_to_llm_config: Optional[dict[str, LLMConfig]] = None,
        agent_configs: Optional[dict[str, AgentConfig]] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
        initial_message: Optional[MessageAction] = None,
    ):
        self.logger.info(
            f"🔍plan_debugging: AgentSession.start() called. "
            f"SID: {self.sid}, User ID: {self.user_id}, "
            f"Controllers exist - Planner: {self.planner_controller is not None}, "
            f"Executor: {self.executor_controller is not None}, "
            f"Runtime: {self.runtime is not None}"
        )
        self._start_count += 1
        if self._start_count > 1:
            self.logger.error(
                f"🔍plan_debugging: CRITICAL! AgentSession.start() called {self._start_count} times "
                f"for SID {self.sid}. This will cause controller reinitialization!"
            )
        if self.planner_controller or self.executor_controller or self.runtime:
            self.logger.error(
                f"🔍plan_debugging: ERROR! AgentSession.start() called but session already started! "
                f"This could cause controller reinitialization. "
                f"Planner controller ID: {self.planner_controller.id if self.planner_controller else 'None'}"
            )
            raise RuntimeError(
                'Session already started. You need to close this session and start a new one.'
            )

        if self._closed:
            self.logger.warning('Session closed before starting')
            return
        
        self._starting = True
        started_at_wall = time.time()
        started_at_perf = time.perf_counter()
        self._started_at = started_at_wall
        
        # Store configuration for lazy initialization
        self.max_iterations = max_iterations
        self.agent_to_llm_config = agent_to_llm_config
        self.agent_configs = agent_configs
        self.headless_mode = False
        self._executor_agent_template = executor_agent   # keep a template to clone
        
        # self.logger.info(f"🔍kooder_debugging: AgentSession.start() initiated for sid={self.sid}")
        
        finished_planner_setup = False
        runtime_connected = False
        
        # List of event streams for shared components (only planner initially)
        all_event_streams = [self.planner_event_stream]
        # self.logger.info(f"🔍kooder_debugging: Created {len(all_event_streams)} event streams")

        try:
            # Security Analyzer might need to subscribe to multiple streams or a combined one.
            # For now, let's assume it's tied to the primary (planner) stream if it's used.
            # self._create_security_analyzer(config.security.security_analyzer, self.planner_event_stream)

            # Runtime creation timing
            t_runtime_start = time.perf_counter()
            # self.logger.info(f"🔍kooder_debugging: Starting runtime creation...")
            
            # Runtime needs to listen to events from all agents that can issue commands.
            # The `agent` parameter here is for sandbox plugin configuration. Planner's plugins are used.
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                agent=planner_agent, 
                event_streams=all_event_streams, # Pass initial streams
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
            )
            runtime_init_duration = time.perf_counter() - t_runtime_start
            # self.logger.info(f"🔍kooder_debugging: Runtime creation finished in {runtime_init_duration:.3f}s, connected={runtime_connected}")
            self.logger.info(
                '[Performance] Runtime initialization finished in %.3f seconds',
                runtime_init_duration,
            )

            if runtime_connected and self.runtime:
                # Memory creation timing
                t_memory_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Starting memory creation...")
                
                # Memory needs to listen to recall actions from all agents.
                memory_creation_task = self._create_memory(
                    event_streams=all_event_streams, # Pass initial streams
                    selected_repository=selected_repository,
                    repo_directory=selected_repository.split('/')[-1] if selected_repository else None,
                )
                
                # Controller creation timing - only planner initially
                t_controllers_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Starting controller creation...")
                
                # Create Planner Controller only
                # For Phase 1, state restoration is global and applies to Planner.
                planner_initial_state = self._maybe_restore_state()
                
                # Define other_agent_streams for Planner (empty initially, populated when executor is created)
                planner_other_streams = {}
                
                t_planner_start = time.perf_counter()
                planner_controller_task = call_sync_from_async(
                    self._create_controller,
                    agent=planner_agent,
                    event_stream=self.planner_event_stream, # Planner's own stream
                    confirmation_mode=config.security.confirmation_mode,
                    max_iterations=max_iterations, # Max iterations is per-session for now
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                    initial_state=planner_initial_state, # Planner gets potentially restored state
                    controller_id_suffix="KooderAgent", # Use agent name for suffix
                    other_agent_streams=planner_other_streams # Pass other streams
                )
                
                # self.logger.info(f"🔍kooder_debugging: Planner controller task created in {time.perf_counter() - t_planner_start:.3f}s")
                
                # Wait for memory and planner controller only
                t_gather_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Waiting for memory and planner controller to complete...")
                
                # Wait for memory and planner controller
                created_memory, created_planner_controller = await asyncio.gather(
                    memory_creation_task,
                    planner_controller_task,
                )
                
                gather_duration = time.perf_counter() - t_gather_start
                memory_duration = time.perf_counter() - t_memory_start
                controllers_duration = time.perf_counter() - t_controllers_start
                
                # self.logger.info(f"🔍kooder_debugging: Memory creation completed in {memory_duration:.3f}s")
                # self.logger.info(f"🔍kooder_debugging: Controller creation completed in {controllers_duration:.3f}s")
                # self.logger.info(f"🔍kooder_debugging: Async gather completed in {gather_duration:.3f}s")
                
                self.logger.info(
                    '[Performance] Controllers & Memory ready in %.3f seconds',
                    controllers_duration,
                )

                self.memory = created_memory
                self.planner_controller = created_planner_controller
                self.logger.info(
                    f"🔍plan_debugging: Planner controller assigned. "
                    f"Controller ID: {self.planner_controller.id if self.planner_controller else 'None'}"
                )
                
                # IMPORTANT FIX: Set session reference on planner controller for lazy executor initialization
                if self.planner_controller:
                    self.planner_controller.session = self
                    self.logger.info(f"🔍 DELEGATION_DEBUG: Set session reference on planner controller")
                
                # Alias primary controller
                self.controller = self.planner_controller 
                finished_planner_setup = True
                # self.logger.info(f"🔍kooder_debugging: Planner component initialized successfully")

            else: # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.logger.warning(
                    'Runtime did not connect. Controllers and Memory will not be initialized.'
                )
                # self.logger.info(f"🔍kooder_debugging: Runtime not connected - skipping memory and controller initialization")

            if not self._closed: # If session not closed during setup
                # Initial message handling
                t_initial_msg_start = time.perf_counter()
                # Initial message and state change go to the primary agent (Planner)
                if initial_message:
                    self.planner_event_stream.add_event(initial_message, EventSource.USER)
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.RUNNING, ''),
                        EventSource.ENVIRONMENT,
                    )
                    # self.logger.info(f"🔍kooder_debugging: Added initial message to planner stream")
                else:
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.AWAITING_USER_INPUT, ''),
                        EventSource.ENVIRONMENT,
                    )
                    # self.logger.info(f"🔍kooder_debugging: Set planner to awaiting user input")
                
                initial_msg_duration = time.perf_counter() - t_initial_msg_start
                # self.logger.info(f"🔍kooder_debugging: Initial message handling completed in {initial_msg_duration:.3f}s")
        finally:
            self._starting = False
            total_start_duration = time.perf_counter() - started_at_perf
            success = (
                runtime_connected
                and finished_planner_setup
                and bool(self.memory)
            )
            # self.logger.info(f"🔍kooder_debugging: AgentSession.start() COMPLETE | success={success} | total={total_start_duration:.3f}s")
            self.logger.info(
                '[Performance] AgentSession start complete | success=%s | total=%.3f seconds',
                success,
                total_start_duration,
            )

    async def close(self):
        self.logger.info(
            f'🔍plan_debugging: AgentSession.close() called. '
            f'SID: {self.sid}, _closed: {self._closed}, '
            f'_starting: {self._starting}'
        )
        self.logger.warning(f"==> AgentSession.close() called for sid={self.sid}")
        if self._closed:
            return
        self._closed = True
        self.logger.info(f"Closing AgentSession {self.sid}...")

        while self._starting and should_continue():
            self.logger.debug(f'Waiting for AgentSession {self.sid} initialization to finish before closing...')
            await asyncio.sleep(WAIT_TIME_BEFORE_CLOSE_INTERVAL)
            if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE:
                self.logger.error(f'Waited too long for AgentSession {self.sid} initialization to finish.')
                break
        
        # Close event streams
        if self.planner_event_stream:
            self.planner_event_stream.close()
        if self.executor_event_stream:
            self.executor_event_stream.close()

        # Close controllers
        controllers_to_close = {
            "planner_controller": self.planner_controller,
            "executor_controller": self.executor_controller,
        }
        for name, controller_instance in controllers_to_close.items():
            if controller_instance:
                try:
                    end_state = controller_instance.get_state() # This is a State object
                    if end_state:
                         # State saving path needs to be controller-specific if states are separate
                         # For now, using session_id (self.sid) means they might overwrite or use the same file
                         # if not managed carefully. The `agent_name` in State helps differentiate if loaded.
                         # However, AgentSession._maybe_restore_state currently only loads one state file.
                         # This needs to be addressed if separate state persistence per agent is required.
                         # For Phase 2A, let's assume state saving is still primarily for the Planner via self.sid.
                         if name == "planner_controller": # Only save planner's state for now, or make it controller_id specific
                            end_state.save_to_session(self.sid, self.file_store, self.user_id) 
                    await controller_instance.close()
                    self.logger.debug(f"Closed {name} for session {self.sid}")
                except Exception as e:
                    self.logger.error(f"Error closing {name} for session {self.sid}: {e}", exc_info=True)

        if self.runtime:
            await call_sync_from_async(self.runtime.close) # Assuming runtime.close() can be sync
            self.logger.debug(f"Closed runtime for session {self.sid}")


        if self.security_analyzer:
            await self.security_analyzer.close()
            self.logger.debug(f"Closed security_analyzer for session {self.sid}")
        
        self.logger.info(f"AgentSession {self.sid} closed.")

    def _create_security_analyzer(self, security_analyzer_name: Optional[str], event_stream_for_analyzer: EventStream):
        # Associates security analyzer with a specific stream (e.g., primary/planner)
        if security_analyzer_name:
            self.logger.debug(f'Using security analyzer: {security_analyzer_name} on stream for {event_stream_for_analyzer.agent_name}')
            self.security_analyzer = options.SecurityAnalyzers.get(
                security_analyzer_name, SecurityAnalyzer
            )(event_stream_for_analyzer) # Pass the specific stream

    async def _create_runtime(
        self,
        runtime_name: str,
        config: AppConfig,
        agent: Agent, # Agent for plugin configuration
        event_streams: List[EventStream], # List of streams for runtime to subscribe to
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
    ) -> bool:
        if self.runtime:
            raise RuntimeError('Runtime already created')

        provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({}))
        )
        env_vars = await provider_handler.get_env_vars(expose_secrets=True)
        
        # Runtime is initialized with ALL event_streams it needs to listen to
        self.runtime = DockerRuntime( # Assuming DockerRuntime, adjust if other types
            config=config,
            event_streams=event_streams, 
            user_id=self.user_id,
            sid=self.sid,
            plugins=agent.sandbox_plugins, # Plugins from one representative agent (e.g., Planner)
            status_callback=self._status_callback,
            headless_mode=False, 
            attach_to_existing=False,
            env_vars=env_vars,
        )
        
        try:
            await self.runtime.connect()
        except AgentRuntimeUnavailableError as e:
            self.logger.error(f'Runtime initialization failed: {e}')
            if self._status_callback:
                self._status_callback('error', 'STATUS$ERROR_RUNTIME_DISCONNECTED', str(e))
            return False

        if selected_repository and git_provider_tokens:
            await call_sync_from_async(
                self.runtime.clone_repo, git_provider_tokens, selected_repository, selected_branch
            )
            await call_sync_from_async(self.runtime.maybe_run_setup_script)
        return True

    def _create_controller(
        self,
        agent: Agent, 
        event_stream: EventStream, # Specific event stream for this controller
        confirmation_mode: bool,
        max_iterations: int,
        max_budget_per_task: Optional[float],
        agent_to_llm_config: Optional[dict[str, LLMConfig]],
        agent_configs: Optional[dict[str, AgentConfig]],
        initial_state: Optional[State], # Can be None for fresh state
        controller_id_suffix: str = "", # To make controller SID unique if needed for logging/tracking
        other_agent_streams: Optional[Dict[str, EventStream]] = None # New parameter
    ) -> AgentController:
        self.logger.info(
            f"🔍plan_debugging: _create_controller called. "
            f"Agent: {agent.name}, Controller ID suffix: {controller_id_suffix}, "
            f"Event stream agent: {event_stream.agent_name}, "
            f"Initial state exists: {initial_state is not None}"
        )
        if not self.runtime: # Ensure runtime is up
            raise RuntimeError('Runtime must be initialized before agent controllers')

        # Construct a unique ID for this controller instance, e.g., "session123-KooderAgent"
        # This sid is passed to AgentController and can be used for its State's session_id if states are per-controller.
        controller_instance_id = f"{self.sid}-{controller_id_suffix}" 

        # Controller is initialized with ITS OWN agent-specific event_stream
        controller = AgentController(
            sid=controller_instance_id, # Pass unique ID for this controller 
            agent=agent,
            event_stream=event_stream, 
            max_iterations=max_iterations,
            max_budget_per_task=max_budget_per_task,
            agent_to_llm_config=agent_to_llm_config,
            agent_configs=agent_configs,
            confirmation_mode=confirmation_mode,
            headless_mode=False, 
            status_callback=self._status_callback,
            initial_state=initial_state, # Use provided initial state
            other_agent_streams=other_agent_streams or {} # Pass other streams here
        )
        
        self.logger.info(
            f"🔍plan_debugging: Created controller {controller.id} for agent {agent.name}. "
            f"Event stream: {event_stream.agent_name}"
        )
        self.logger.info(f"Created controller ({controller_instance_id}) for agent: {agent.name} using its event stream (agent: {event_stream.agent_name})")
        return controller

    async def _create_memory(
        self, 
        event_streams: List[EventStream], # List of streams for memory to subscribe to
        selected_repository: Optional[str], 
        repo_directory: Optional[str]
    ) -> Memory:
        # Memory is initialized with ALL event_streams it needs to listen to
        memory = Memory(
            event_streams=event_streams, 
            sid=self.sid, # Memory is session-global for now
            status_callback=self._status_callback,
        )

        if self.runtime:
            memory.set_runtime_info(self.runtime)
            microagents: list[BaseMicroAgent] = await call_sync_from_async(
                self.runtime.get_microagents_from_selected_repo, selected_repository
            )
            memory.load_user_workspace_microagents(microagents)
            if selected_repository and repo_directory:
                memory.set_repository_info(selected_repository, repo_directory)
        
        stream_names = [s.agent_name for s in event_streams if s.agent_name]
        self.logger.info(f"Created memory instance listening to event streams for agents: {stream_names}")
        return memory

    def _maybe_restore_state(self) -> Optional[State]:
        restored_state = None
        try:
            # For Phase 2A, this still loads a single session-global state file.
            # This state is intended for the Planner. Executor starts fresh.
            # If agent-specific state files are needed, this logic (and State.restore_from_session pathing)
            # would need to use a controller-specific ID.
            restored_state = State.restore_from_session(self.sid, self.file_store, self.user_id)
            if restored_state:
                self.logger.info(f'Restored global state from session: {self.sid}. This will be used for KooderAgent.')
        except FileNotFoundError:
             self.logger.info(f'No global state file found for session {self.sid}. KooderAgent will start with a fresh state.')
        except Exception as e:
            # It's normal for state to not be found on first run.
            # Check primary stream (Planner's) for existing events to decide if warning is needed.
            if self.planner_event_stream.get_latest_event_id() > -1:
                self.logger.warning(f'Global state could not be restored for session {self.sid}: {e}', exc_info=True)
            else:
                self.logger.debug(f'No prior events in Planner\'s stream, no global state to restore for session {self.sid}.')
        return restored_state

    def _verify_session_state(self, context: str):
        """Debug method to log current session state"""
        self.logger.info(
            f"🔍plan_debugging: VERIFY SESSION STATE at {context} - "
            f"SID: {self.sid}, Start count: {getattr(self, '_start_count', 0)}, "
            f"Planner controller: {self.planner_controller.id if self.planner_controller else 'None'}, "
            f"Executor controller: {self.executor_controller.id if self.executor_controller else 'None'}"
        )

    def get_state(self) -> Optional[AgentState]:
        # Aggregate Planner + Executor so the session is RUNNING if
        # *either* controller is still busy.
        states: list[AgentState] = []
        if self.planner_controller and self.planner_controller.state:
            states.append(self.planner_controller.state.agent_state)
        if self.executor_controller and self.executor_controller.state:
            states.append(self.executor_controller.state.agent_state)

        if not states:
            return AgentState.LOADING
        if AgentState.ERROR in states:
            return AgentState.ERROR
        if AgentState.RUNNING in states or AgentState.LOADING in states:
            return AgentState.RUNNING
        return states[0]          # both FINISHED / STOPPED

    def is_closed(self) -> bool:
        return self._closed
'''
## openhands/core/config/app_config.py:-
'''
from typing import ClassVar

from pydantic import BaseModel, Field, SecretStr

from openhands.core import logger
from openhands.core.config.agent_config import AgentConfig
from openhands.core.config.config_utils import (
    OH_DEFAULT_AGENT,
    OH_MAX_ITERATIONS,
    model_defaults_to_dict,
)
from openhands.core.config.extended_config import ExtendedConfig
from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.sandbox_config import SandboxConfig
from openhands.core.config.security_config import SecurityConfig


class AppConfig(BaseModel):
    """Configuration for the app.

    Attributes:
        llms: Dictionary mapping LLM names to their configurations.
            The default configuration is stored under the 'llm' key.
        agents: Dictionary mapping agent names to their configurations.
            The default configuration is stored under the 'agent' key.
        default_agent: Name of the default agent to use.
        sandbox: Sandbox configuration settings.
        runtime: Runtime environment identifier.
        file_store: Type of file store to use.
        file_store_path: Path to the file store.
        save_trajectory_path: Either a folder path to store trajectories with auto-generated filenames, or a designated trajectory file path.
        save_screenshots_in_trajectory: Whether to save screenshots in trajectory (in encoded image format).        
        replay_trajectory_path: Path to load trajectory and replay. If provided, trajectory would be replayed first before user's instruction.
        workspace_base: Base path for the workspace. Defaults to `./workspace` as absolute path.
        workspace_mount_path: Path to mount the workspace. Defaults to `workspace_base`.
        workspace_mount_path_in_sandbox: Path to mount the workspace in sandbox. Defaults to `/workspace`.
        workspace_mount_rewrite: Path to rewrite the workspace mount path.
        cache_dir: Path to cache directory. Defaults to `/tmp/cache`.
        run_as_openhands: Whether to run as openhands.
        max_iterations: Maximum number of iterations allowed.
        max_budget_per_task: Maximum budget per task, agent stops if exceeded.
        e2b_api_key: E2B API key.
        disable_color: Whether to disable terminal colors. For terminals that don't support color.
        debug: Whether to enable debugging mode.
        file_uploads_max_file_size_mb: Maximum file upload size in MB. `0` means unlimited.
        file_uploads_restrict_file_types: Whether to restrict upload file types.
        file_uploads_allowed_extensions: Allowed file extensions. `['.*']` allows all.
        cli_multiline_input: Whether to enable multiline input in CLI. When disabled,
            input is read line by line. When enabled, input continues until /exit command.
    """

    llms: dict[str, LLMConfig] = Field(default_factory=dict)
    agents: dict = Field(default_factory=dict)
    default_agent: str = Field(default=OH_DEFAULT_AGENT)
    sandbox: SandboxConfig = Field(default_factory=SandboxConfig)
    security: SecurityConfig = Field(default_factory=SecurityConfig)
    extended: ExtendedConfig = Field(default_factory=lambda: ExtendedConfig({}))
    runtime: str = Field(default='docker')
    file_store: str = Field(default='local')
    file_store_path: str = Field(default='/tmp/openhands_file_store')
    save_trajectory_path: str | None = Field(default=None)
    save_screenshots_in_trajectory: bool = Field(default=False)    
    replay_trajectory_path: str | None = Field(default=None)
    workspace_base: str | None = Field(default=None)
    workspace_mount_path: str | None = Field(default=None)
    workspace_mount_path_in_sandbox: str = Field(default='/workspace')
    workspace_mount_rewrite: str | None = Field(default=None)
    cache_dir: str = Field(default='/tmp/cache')
    run_as_openhands: bool = Field(default=True)
    max_iterations: int = Field(default=OH_MAX_ITERATIONS)
    max_budget_per_task: float | None = Field(default=None)
    e2b_api_key: SecretStr | None = Field(default=None)
    modal_api_token_id: SecretStr | None = Field(default=None)
    modal_api_token_secret: SecretStr | None = Field(default=None)
    disable_color: bool = Field(default=False)
    jwt_secret: SecretStr | None = Field(default=None)
    debug: bool = Field(default=False)
    file_uploads_max_file_size_mb: int = Field(default=0)
    file_uploads_restrict_file_types: bool = Field(default=False)
    file_uploads_allowed_extensions: list[str] = Field(default_factory=lambda: ['.*'])
    runloop_api_key: SecretStr | None = Field(default=None)
    daytona_api_key: SecretStr | None = Field(default=None)
    daytona_api_url: str = Field(default='https://app.daytona.io/api')
    daytona_target: str = Field(default='eu')
    cli_multiline_input: bool = Field(default=False)
    conversation_max_age_seconds: int = Field(default=864000)  # 10 days in seconds
    enable_default_condenser: bool = Field(default=True)
    max_concurrent_conversations: int = Field(
        default=3
    )  # Maximum number of concurrent agent loops allowed per user
    # Add Supabase configuration
    supabase_url: str = Field(
        default="",
        description="Supabase URL for authentication",
    )
    supabase_service_key: SecretStr = Field(
        default="",
        description="Supabase service key for server-side token verification",
    )
    
    defaults_dict: ClassVar[dict] = {}

    model_config = {'extra': 'forbid'}

    def get_llm_config(self, name='llm') -> LLMConfig:
        """'llm' is the name for default config (for backward compatibility prior to 0.8)."""
        if name in self.llms:
            return self.llms[name]
        if name is not None and name != 'llm':
            logger.openhands_logger.warning(
                f'llm config group {name} not found, using default config'
            )
        if 'llm' not in self.llms:
            self.llms['llm'] = LLMConfig()
        return self.llms['llm']

    def set_llm_config(self, value: LLMConfig, name='llm') -> None:
        self.llms[name] = value

    def get_agent_config(self, name='agent') -> AgentConfig:
        """'agent' is the name for default config (for backward compatibility prior to 0.8)."""
        if name in self.agents:
            return self.agents[name]
        if 'agent' not in self.agents:
            self.agents['agent'] = AgentConfig()
        return self.agents['agent']

    def set_agent_config(self, value: AgentConfig, name='agent') -> None:
        self.agents[name] = value

    def get_agent_to_llm_config_map(self) -> dict[str, LLMConfig]:
        """Get a map of agent names to llm configs."""
        return {name: self.get_llm_config_from_agent(name) for name in self.agents}

    def get_llm_config_from_agent(self, name='agent') -> LLMConfig:
        agent_config: AgentConfig = self.get_agent_config(name)
        llm_config_name = agent_config.llm_config
        return self.get_llm_config(llm_config_name)

    def get_agent_configs(self) -> dict[str, AgentConfig]:
        return self.agents

    def model_post_init(self, __context):
        """Post-initialization hook, called when the instance is created with only default values."""
        super().model_post_init(__context)
        if not AppConfig.defaults_dict:  # Only set defaults_dict if it's empty
            AppConfig.defaults_dict = model_defaults_to_dict(self)

'''
## openhands/controller/AgentController:-
'''
import asyncio
import copy
import os
import traceback
from typing import Callable, ClassVar, Type, TYPE_CHECKING, Dict
import json
import uuid

import litellm  # noqa
from litellm.exceptions import (  # noqa
    APIConnectionError,
    APIError,
    AuthenticationError,
    BadRequestError,
    ContextWindowExceededError,
    InternalServerError,
    NotFoundError,
    OpenAIError,
    RateLimitError,
    ServiceUnavailableError,
    Timeout,
)

from openhands.controller.agent import Agent
from openhands.controller.replay import ReplayManager
from openhands.controller.state.state import State, TrafficControlState
from openhands.controller.stuck import StuckDetector
from openhands.core.config import AgentConfig, LLMConfig
from openhands.core.exceptions import (
    AgentStuckInLoopError,
    FunctionCallNotExistsError,
    FunctionCallValidationError,
    LLMContextWindowExceedError,
    LLMMalformedActionError,
    LLMNoActionError,
    LLMResponseError,
)
from openhands.core.logger import LOG_ALL_EVENTS
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema import AgentState
from openhands.events import (
    EventSource,
    EventStreamSubscriber,
    RecallType,
)
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentDelegateAction,
    AgentFinishAction,
    AgentRejectAction,
    ChangeAgentStateAction,
    CmdRunAction,
    IPythonRunCellAction,
    MessageAction,
    NullAction,
)
from openhands.events.action.agent import RecallAction, AgentThinkAction
from openhands.events.action.agent import AppIsRunning
from openhands.events.action.api_values import APIValuesRequestAction, APIValuesResponseAction
# New import for inter-agent delegation
from openhands.events.action.inter_agent import DelegateToExistingAgentAction
# NEW: Import plan actions
from openhands.events.action.plan import PlanAction, PlanResponseAction
from openhands.events.event import Event
from openhands.events.observation import (
    AgentCondensationObservation,
    AgentDelegateObservation,
    AgentStateChangedObservation,
    ErrorObservation,
    NullObservation,
    Observation,
    AgentThinkObservation,
)
# New import for inter-agent delegation results
from openhands.events.observation.inter_agent import InterAgentDelegateObservation
from openhands.events.serialization.event import event_to_trajectory, truncate_content
from openhands.llm.llm import LLM
from openhands.llm.metrics import Metrics, TokenUsage

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType

# note: RESUME is only available on web GUI
TRAFFIC_CONTROL_REMINDER = (
    "Please click on resume button if you'd like to continue, or start a new task."
)

# Define a prefix for inter-agent task messages
INTER_AGENT_TASK_PREFIX = "INTER_AGENT_TASK::"


class AgentController:
    id: str  # Unique ID for this controller instance, e.g., session_id-AgentName
    agent: Agent
    max_iterations: int
    event_stream: "EventStreamType"  # The specific event stream this controller is bound to
    state: State
    confirmation_mode: bool
    agent_to_llm_config: dict[str, LLMConfig]
    agent_configs: dict[str, AgentConfig]
    parent_controller: 'AgentController | None' = None  # For original AgentDelegateAction
    delegate_controller: 'AgentController | None' = None  # For original AgentDelegateAction

    # For the new inter-agent delegation (Phase 2)
    # This AgentController might need a way to access other top-level AgentControllers
    # This could be passed in during __init__ from AgentSession, or retrieved via a shared registry.
    # For now, we'll assume AgentSession will inject this if needed, or AgentController will have a method
    # to request another controller's stream from a central place (AgentSession being the likely candidate).
    # Let's call this `other_agent_streams` for now, to be populated by AgentSession.
    other_agent_streams: Dict[str, "EventStreamType"]

    _pending_action: Action | None = None
    _pending_plan_action: PlanAction | None = None  # NEW: Track pending plan actions
    _pending_api_values_action: APIValuesRequestAction | None = None  # NEW
    _closed: bool = False
    filter_out: ClassVar[tuple[type[Event], ...]] = (
        NullAction,
        NullObservation,
        ChangeAgentStateAction,
        AgentStateChangedObservation,
    )
    _cached_first_user_message: MessageAction | None = None

    def __init__(
        self,
        agent: Agent,
        event_stream: "EventStreamType",  # Controller gets its own specific stream
        max_iterations: int,
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
        sid: str | None = None,  # This sid is now the unique controller ID
        confirmation_mode: bool = False,
        initial_state: State | None = None,
        is_delegate: bool = False,  # For original AgentDelegateAction sub-delegates
        headless_mode: bool = True,
        status_callback: Callable | None = None,
        replay_events: list[Event] | None = None,
        # For Phase 2: to allow this controller to send tasks to other top-level agents
        other_agent_streams: Dict[str, "EventStreamType"] | None = None,
    ):
        self.id = sid or event_stream.sid  # sid should be unique controller ID
        self._instance_id = str(uuid.uuid4())[:8]  # Short unique ID for this instance
        logger.info(
            f"🔍plan_debugging: CONTROLLER INSTANCE CREATED - "
            f"Instance ID: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Agent: {agent.name}"
        )
        logger.info(
            f"🔍plan_debugging: AgentController.__init__ called. "
            f"Controller ID: {self.id}, Agent: {agent.name}, "
            f"Is delegate: {is_delegate}, Session: {sid}, "
            f"Event stream SID: {event_stream.sid}"
        )
        self.agent = agent
        self.headless_mode = headless_mode
        self.is_delegate = is_delegate  # True if this is a sub-delegate of another controller

        self.event_stream = event_stream  # This controller's dedicated event stream
        self.other_agent_streams = (
            other_agent_streams if other_agent_streams is not None else {}
        )  # For sending tasks to other agents
        self._waiting_on_delegate = False  # ← new flag
        self.session = None  # Reference to AgentSession for lazy initialization

        # 🔍 DELEGATION_DEBUG: Log controller initialization with delegation context
        logger.info(
            f'🔍 DELEGATION_DEBUG: Initializing AgentController {self.id} for agent {self.agent.name}. '
            f'Is delegate: {self.is_delegate}, Other agent streams available: {list(self.other_agent_streams.keys())}'
        )

        # An AgentController only subscribes to its OWN event stream.
        # The is_delegate flag is for the *original* delegation mechanism where a sub-delegate
        # doesn't re-subscribe because its events are part of the parent's stream.
        # Top-level controllers (Planner, Executor) are NOT delegates in that sense.
        if not self.is_delegate:  # Only non-sub-delegates subscribe
            # Callback_id should be unique for this controller's subscription to its own stream
            # Using the controller's unique id (self.id) is appropriate here.
            self.event_stream.subscribe(
                EventStreamSubscriber.AGENT_CONTROLLER, self.on_event, self.id
            )
            logger.info(
                f'🔍 DELEGATION_DEBUG: AgentController {self.id} for agent {self.agent.name} subscribed to its event stream {self.event_stream.agent_name}'
            )

        # state from the previous session, state from a parent agent, or a fresh state
        self.set_initial_state(
            state=initial_state,
            max_iterations=max_iterations,
            confirmation_mode=confirmation_mode,
        )
        self.max_budget_per_task = max_budget_per_task
        self.agent_to_llm_config = agent_to_llm_config if agent_to_llm_config else {}
        self.agent_configs = agent_configs if agent_configs else {}
        self._initial_max_iterations = max_iterations
        self._initial_max_budget_per_task = max_budget_per_task

        # stuck helper
        self._stuck_detector = StuckDetector(self.state)
        self.status_callback = status_callback

        # replay-related
        self._replay_manager = ReplayManager(replay_events)
        logger.info(
            f"🔍plan_debugging: AgentController {self.id} initialized. "
            f"_pending_plan_action initialized to None"
        )

        logger.info(
            f"🔍 DELEGATION_DEBUG: AgentController {self.id} initialized. "
            f"Agent: {self.agent.name}, Session: {self.session}, "
            f"Other streams: {list(self.other_agent_streams.keys())}"
        )

    async def close(self, set_stop_state=True) -> None:
        logger.info(
            f"🔍plan_debugging: CONTROLLER CLOSING - "
            f"Instance: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Had pending plan: {self._pending_plan_action is not None}, "
            f"Had pending API values: {self._pending_api_values_action is not None}"  # NEW
        )
        logger.info(
            f"🔍plan_debugging: close() called for controller {self.id}. "
            f"Agent: {self.agent.name}, _closed: {self._closed}, "
            f"Has pending plan: {self._pending_plan_action is not None}"
        )
        if self._closed:
            return  # Avoid double-closing

        logger.info(f'🔍 DELEGATION_DEBUG: Closing AgentController {self.id} for agent {self.agent.name}...')

        # Handle original delegate type closing
        if self.delegate_controller is not None:
            await self.delegate_controller.close(
                set_stop_state=set_stop_state
            )  # Pass down set_stop_state
            self.delegate_controller = None  # Clear reference
        elif (
            set_stop_state
            and self.get_agent_state()
            not in [
                AgentState.STOPPED,
                AgentState.ERROR,
                AgentState.FINISHED,
                AgentState.REJECTED,
            ]
        ):
            # Only set to stopped if not already in a terminal state by its own accord
            await self.set_agent_state_to(AgentState.STOPPED)

        # we made history, now is the time to rewrite it!
        # the final state.history will be used by external scripts like evals, tests, etc.
        # history will need to be complete WITH delegates events
        # like the regular agent history, it does not include:
        # - 'hidden' events, events with hidden=True
        # - backend events (the default 'filtered out' types, types in self.filter_out)
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        end_id = (
            self.state.end_id
            if self.state.end_id >= 0
            else self.event_stream.get_latest_event_id()
        )  # Use its own stream
        # Ensure history is loaded before trying to access it, especially if it wasn't fully initialized
        if (
            not self.state.history and end_id >= start_id
        ):  # Only load if history is empty and there are events
            self._init_history()  # This ensures state.history is populated

        self.state.history = list(
            self.event_stream.get_events(  # Get events from its own stream
                start_id=start_id,
                end_id=end_id,
                reverse=False,
                filter_out_type=self.filter_out,
                filter_hidden=True,
            )
        )

        # unsubscribe from the event stream
        # only the root parent controller subscribes to the event stream
        if not self.is_delegate:  # Only non-sub-delegates unsubscribe
            try:
                if not self.event_stream._closed:
                    self.event_stream.unsubscribe(
                        EventStreamSubscriber.AGENT_CONTROLLER, self.id
                    )
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: AgentController {self.id} for agent {self.agent.name} unsubscribed from its event stream.'
                    )
                else:
                    logger.warning(
                        f'🔍 DELEGATION_DEBUG: AgentController {self.id}: Did not unsubscribe because event stream was already closed.'
                    )
            except Exception as e:
                logger.error(
                    f'🔍 DELEGATION_DEBUG: Error unsubscribing controller {self.id} from stream {self.event_stream.agent_name}: {e}'
                )

        self._closed = True
        logger.info(f'🔍 DELEGATION_DEBUG: AgentController {self.id} for agent {self.agent.name} closed.')

    def log(self, level: str, message: str, extra: dict | None = None) -> None:
        message = f'[Agent Controller {self.id} ({self.agent.name})] {message}'
        if extra is None:
            extra = {}
        extra_merged = {'session_id': self.id, 'agent_name': self.agent.name, **extra}
        getattr(logger, level)(message, extra=extra_merged, stacklevel=2)

    def update_state_before_step(self):
        self.state.iteration += 1
        self.state.local_iteration += 1

    async def update_state_after_step(self):
        # update metrics especially for cost. Use deepcopy to avoid it being modified by agent._reset()
        self.state.local_metrics = copy.deepcopy(self.agent.llm.metrics)

    async def _react_to_exception(self, e: Exception):
        # Store the error reason before setting the agent state
        self.state.last_error = f'{type(e).__name__}: {str(e)}'
        logger.error(
            f'AgentController {self.id} ({self.agent.name}) reacting to exception: {self.state.last_error}',
            exc_info=True,
        )

        if self.status_callback is not None:
            err_id = ''
            if isinstance(e, AuthenticationError):
                err_id = 'STATUS$ERROR_LLM_AUTHENTICATION'
            elif isinstance(e, (ServiceUnavailableError, APIConnectionError, APIError)):
                err_id = 'STATUS$ERROR_LLM_SERVICE_UNAVAILABLE'
            elif isinstance(e, InternalServerError):
                err_id = 'STATUS$ERROR_LLM_INTERNAL_SERVER_ERROR'
            elif isinstance(e, BadRequestError) and 'ExceededBudget' in str(e):
                err_id = 'STATUS$ERROR_LLM_OUT_OF_CREDITS'
            elif isinstance(e, RateLimitError):
                await self.set_agent_state_to(AgentState.RATE_LIMITED)
                return
            if err_id:
                self.state.last_error = err_id  # Overwrite generic error with specific ID for status message
            self.status_callback(
                'error',
                err_id or f'AGENT_ERROR_{type(e).__name__.upper()[:20]}',
                self.state.last_error,
            )

        # Set the agent state to ERROR after storing the reason
        await self.set_agent_state_to(AgentState.ERROR)

    def step(self):
        asyncio.create_task(self._step_with_exception_handling())

    async def _step_with_exception_handling(self):
        try:
            await self._step()
        except Exception as e:
            self.log(
                'error',
                f'Error while running agent ({self.agent.name}): {e}. Traceback: {traceback.format_exc()}',
            )
            reported_error = e
            if not isinstance(
                e,
                (
                    Timeout,
                    APIError,
                    BadRequestError,
                    NotFoundError,
                    InternalServerError,
                    AuthenticationError,
                    RateLimitError,
                    LLMContextWindowExceedError,
                ),
            ):
                reported_error = RuntimeError(
                    f'There was an unexpected error in {self.agent.name}: {e.__class__.__name__}.'
                )
            await self._react_to_exception(reported_error)

    def should_step(
        self, event: Event, originating_stream: 'EventStreamType'
    ) -> bool:  # Added originating_stream
        # Add at the very beginning:
        logger.info(
            f'🔍 DELEGATION_DEBUG: should_step called for {self.agent.name}. '
            f'Event type: {type(event).__name__}, Event ID: {event.id}, '
            f'Agent state: {self.get_agent_state()}, '
            f'Waiting on delegate: {self._waiting_on_delegate}, '
            f'Has pending action: {self._pending_action is not None}'
        )

        # This controller should only care about events from ITS OWN stream for stepping.
        if originating_stream != self.event_stream:
            # This event is from another agent's stream, this controller instance should ignore it for stepping decision.
            # It might still process it if it's a direct message (e.g., InterAgentDelegateObservation in Phase 2).
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: event from different stream')
            return False

        # it might be the delegate's day in the sun
        if self.delegate_controller is not None:  # Original sub-delegate active
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: delegate controller active')
            return False

        if isinstance(event, Action):
            if isinstance(event, MessageAction) and event.source == EventSource.USER:
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: user MessageAction')
                return True
            if (
                isinstance(event, MessageAction)
                and self.get_agent_state() != AgentState.AWAITING_USER_INPUT
            ):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: MessageAction and not awaiting user input')
                return True
            if isinstance(event, AgentDelegateAction):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: AgentDelegateAction')
                return True  # Original delegate action
            # NEW: Handle plan response actions
            if isinstance(event, PlanResponseAction):
                logger.info(
                    '🔍plan_debugging: should_step is True due to PlanResponseAction.'
                )
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: PlanResponseAction')
                return True
            # NEW: Handle API values response actions
            if isinstance(event, APIValuesResponseAction):
                logger.info(
                    '🔍api_values_debugging: should_step is True due to APIValuesResponseAction.'
                )
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: APIValuesResponseAction')
                return True
            
            # For Phase 2: If DelegateToExistingAgentAction is meant to trigger a step in *this* controller (e.g. to note it down)
            # if isinstance(event, DelegateToExistingAgentAction) and event.target_agent_name != self.agent.name: return True
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: Action but no matching conditions')
            return False
        if isinstance(event, Observation):
            if self.get_agent_state() == AgentState.AWAITING_USER_INPUT:
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: awaiting user input')
                return False

            if isinstance(event, AgentDelegateObservation):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: AgentDelegateObservation')
                return True  # Result from original sub-delegate
            # For Phase 2: InterAgentDelegateObservation would trigger a step in the original delegator
            if (
                isinstance(event, InterAgentDelegateObservation)
                and event.original_delegator_agent_name == self.agent.name
            ):
                logger.info(
                    f'🔍 DELEGATION_DEBUG: should_step TRUE for InterAgentDelegateObservation. '
                    f'Agent {self.agent.name} receiving result from {event.delegated_agent_name}'
                )
                return True
            if (
                isinstance(event, NullObservation)
                and event.cause is not None
                and event.cause > 0
            ):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: NullObservation with cause')
                return True
            if isinstance(event, (AgentStateChangedObservation, NullObservation)):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: AgentStateChangedObservation or NullObservation without cause')
                return False
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: other Observation type')
            return True
        logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: unknown event type')
        return False

    # Modified signature
    def on_event(self, event: Event, originating_stream: 'EventStreamType') -> None:
        # Add at the very beginning:
        logger.info(
            f'🔍 DELEGATION_DEBUG: Controller {self.id} on_event callback. '
            f'Event type: {type(event).__name__}, Event ID: {event.id}, '
            f'Has delegate controller: {self.delegate_controller is not None}'
        )

        # This is the callback for this controller's OWN event stream.
        # originating_stream will be self.event_stream here.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) received event (id={event.id}, type={type(event).__name__}) from its stream {originating_stream.agent_name}")

        # Handle original sub-delegation first
        if self.delegate_controller is not None:
            delegate_state = self.delegate_controller.get_agent_state()
            if delegate_state not in (
                AgentState.FINISHED,
                AgentState.ERROR,
                AgentState.REJECTED,
            ):
                # Pass this controller's stream as the originating_stream for the delegate, as its events are part of this flow
                asyncio.get_event_loop().run_until_complete(
                    self.delegate_controller._on_event(event, self.event_stream)
                )
                return
            else:
                asyncio.get_event_loop().run_until_complete(self.end_delegate())
                # After ending a delegate, the parent might need to react to the AgentDelegateObservation.
                # The _on_event call below will handle this if `event` was that observation.

        # Process event for this controller
        asyncio.get_event_loop().run_until_complete(
            self._on_event(event, originating_stream)
        )

    # Modified signature
    async def _on_event(
        self, event: Event, originating_stream: 'EventStreamType'
    ) -> None:
        self._verify_plan_action_state(f"_on_event start for event {type(event).__name__}")
        # Add after the hidden check:
        logger.info(
            f'🔍 DELEGATION_DEBUG: _on_event for {self.agent.name}. '
            f'Event type: {type(event).__name__}, Event ID: {event.id}, '
            f'Source: {getattr(event, "source", "unknown")}'
        )
        logger.info(f"🔍plan_debugging: _on_event received {type(event).__name__}, hidden={getattr(event, 'hidden', False)}")
        # Here, originating_stream is expected to be self.event_stream because this controller
        # is only subscribed to its own stream.
        if hasattr(event, 'hidden') and event.hidden:
            return
        await asyncio.sleep(0.01)

        # if the event is not filtered out, add it to the history
        if not any(isinstance(event, filter_type) for filter_type in self.filter_out):
            self.state.history.append(event)

        if isinstance(event, Action):
            await self._handle_action(
                event, originating_stream
            )  # Pass originating_stream
        elif isinstance(event, Observation):
            await self._handle_observation(
                event, originating_stream
            )  # Pass originating_stream

        # should_step also needs originating_stream for context
        if self.should_step(event, originating_stream):
            self.step()

    # Modified signature
    async def _handle_action(
        self, action: Action, originating_stream: "EventStreamType"
    ) -> None:
        logger.info(
            f"🔍plan_debugging: _handle_action called for {self.agent.name}. "
            f"Action type: {type(action).__name__}, Action ID: {action.id}"
        )
        # originating_stream is this controller's own stream.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) handling action: {type(action).__name__} from stream {originating_stream.agent_name}")

        if isinstance(action, ChangeAgentStateAction):
            await self.set_agent_state_to(action.agent_state)

        elif isinstance(action, MessageAction):
            await self._handle_message_action(action, originating_stream)

        elif isinstance(action, AgentDelegateAction):  # Original sub-delegation
            await self.start_delegate(action)  # This uses self.event_stream for the sub-delegate
            # If the sub-delegate needs to send a task, it should be to self.event_stream (parent's stream)
            if self.delegate_controller and "task" in action.inputs:
                self.event_stream.add_event(
                    MessageAction(content="TASK: " + action.inputs["task"]),
                    EventSource.USER,
                )
                await self.delegate_controller.set_agent_state_to(AgentState.RUNNING)
            # (Similar for 'command' input if needed)
            return  # Stop further processing by this controller for this tick

        # NEW: Handle PlanAction
        elif isinstance(action, PlanAction):
            logger.info(
                f"🔍plan_debugging: ===== PLANACTION RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Action ID: {action.id}"
                f"\n  Current _pending_plan_action: {self._pending_plan_action.id if self._pending_plan_action else 'None'}"
                f"\n  Setting _pending_plan_action NOW"
            )

            self.log("info", f"Plan action received with {len(action.phases)} phases")
            self._pending_plan_action = action

            # Verify it was set
            logger.info(
                f"🔍plan_debugging: PLANACTION SET VERIFICATION - "
                f"Instance: {self._instance_id}, "
                f"_pending_plan_action is now: {self._pending_plan_action.id if self._pending_plan_action else 'FAILED TO SET!'}"
            )

            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle PlanResponseAction
        elif isinstance(action, PlanResponseAction):
            logger.info(
                f"🔍plan_debugging: ===== PLANRESPONSE RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Response: {action.response_type}"
                f"\n  Current _pending_plan_action: {self._pending_plan_action.id if self._pending_plan_action else 'None'}"
            )

            if not self._pending_plan_action:
                logger.error(
                    f"🔍plan_debugging: !!!!! CRITICAL ERROR !!!!!"
                    f"\n  No pending plan action found!"
                    f"\n  Controller Instance: {self._instance_id}"
                    f"\n  Controller ID: {self.id}"
                    f"\n  This means the controller was reinitialized between PlanAction and PlanResponseAction!"
                )
            else:
                logger.info(
                    f"🔍plan_debugging: SUCCESS - Found pending plan action {self._pending_plan_action.id}"
                )

            self.log("info", f"Plan response received: {action.response_type}")
            self._pending_plan_action = None

            if action.response_type == "confirmed":
                self.log("info", "Plan confirmed by user, resuming execution")
                logger.info(
                    "🔍plan_debugging: Plan confirmed. Setting agent state to RUNNING."
                )
            elif action.response_type == "rejected":
                self.log(
                    "info", f"Plan rejected by user with feedback: {action.feedback}"
                )
                logger.info(
                    f"🔍plan_debugging: Plan rejected. Feedback: {action.feedback}. Setting agent state to RUNNING."
                )

            await self.set_agent_state_to(AgentState.RUNNING)
            # DON'T convert to MessageAction – let ConversationMemory handle it
            return

        elif isinstance(action, AppIsRunning):
            await self._handle_app_is_running_action(action)
            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle APIValuesRequestAction  
        elif isinstance(action, APIValuesRequestAction):
            logger.info(
                f"🔍api_values_debugging: ===== API VALUES REQUEST RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Action ID: {action.id}"
                f"\n  Required values: {action.required_values}"
                f"\n  Setting _pending_api_values_action NOW"
            )

            self.log("info", f"API values request received for {len(action.required_values)} values")
            self._pending_api_values_action = action

            # Verify it was set
            logger.info(
                f"🔍api_values_debugging: API VALUES REQUEST SET VERIFICATION - "
                f"Instance: {self._instance_id}, "
                f"_pending_api_values_action is now: {self._pending_api_values_action.id if self._pending_api_values_action else 'FAILED TO SET!'}"
            )

            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle APIValuesResponseAction
        elif isinstance(action, APIValuesResponseAction):
            logger.info(
                f"🔍api_values_debugging: ===== API VALUES RESPONSE RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Values provided: {list(action.values.keys())}"
                f"\n  Current _pending_api_values_action: {self._pending_api_values_action.id if self._pending_api_values_action else 'None'}"
            )

            if not self._pending_api_values_action:
                logger.error(
                    f"🔍api_values_debugging: !!!!! CRITICAL ERROR !!!!!"
                    f"\n  No pending API values action found!"
                    f"\n  Controller Instance: {self._instance_id}"
                    f"\n  Controller ID: {self.id}"
                    f"\n  This means the controller was reinitialized between APIValuesRequestAction and APIValuesResponseAction!"
                )
            else:
                logger.info(
                    f"🔍api_values_debugging: SUCCESS - Found pending API values action {self._pending_api_values_action.id}"
                )

            self.log("info", f"API values response received with {len(action.values)} values")
            self._pending_api_values_action = None

            self.log("info", "API values provided by user, resuming execution")
            logger.info(
                "🔍api_values_debugging: API values received. Setting agent state to RUNNING."
            )

            await self.set_agent_state_to(AgentState.RUNNING)
            # DON'T convert to MessageAction – let ConversationMemory handle it
            return
        
        # ──────────────────────────────────────────────
        # PHASE 2: Handle DelegateToExistingAgentAction
        # ──────────────────────────────────────────────
        elif isinstance(action, DelegateToExistingAgentAction):
            target_agent_name = action.target_agent_name
            task_input_for_target = action.task_input or {}  # Ensure dict

            logger.info(
                f"🔍 DELEGATION_DEBUG: Agent {self.agent.name} initiating delegation to {target_agent_name}. "
                f"Task input: {task_input_for_target}. Available streams: {list(self.other_agent_streams.keys())}"
            )

            self.log(
                "info",
                f"Attempting to delegate task to existing agent: {target_agent_name} with input: {task_input_for_target}",
            )
            self._waiting_on_delegate = True
            logger.info(
                f"🔍 DELEGATION_DEBUG: Set _waiting_on_delegate=True for agent {self.agent.name}"
            )

            # ───── lazy-init hook ─────
            target_stream = self.other_agent_streams.get(target_agent_name)
            logger.info(
                f"🔍 DELEGATION_DEBUG: Initial target stream lookup for {target_agent_name}: "
                f"{'Found' if target_stream else 'Not found'}. Has session: {hasattr(self, 'session')}, "
                f"Session is None: {getattr(self, 'session', None) is None}"
            )

            if target_stream is None:
                if hasattr(self, "session") and self.session is not None:
                    logger.info(f"🔍 DELEGATION_DEBUG: Attempting lazy initialization of {target_agent_name}")
                    try:
                        # Ensure the Executor (or other target) is spun up on demand
                        self.session.ensure_executor()
                        target_stream = self.other_agent_streams.get(target_agent_name)
                        logger.info(
                            f"🔍 DELEGATION_DEBUG: After lazy init, target stream for {target_agent_name}: "
                            f"{'Found' if target_stream else 'Still not found'}"
                        )
                    except Exception as e:
                        logger.error(f"🔍 DELEGATION_DEBUG: Failed to lazy-init Executor: {e}", exc_info=True)
                else:
                    logger.warning(
                        f"🔍 DELEGATION_DEBUG: Cannot lazy-init {target_agent_name} - "
                        f"session not available on controller"
                    )

            if target_stream:
                logger.info(
                    f"🔍 DELEGATION_DEBUG: Found target stream for {target_agent_name}: {target_stream.agent_name}"
                )

                # Construct a message for the target agent
                task_description = task_input_for_target.get(
                    "task", str(task_input_for_target)
                )

                # Serialize payload for inter-agent message
                inter_agent_task_payload = {
                    "original_delegator_agent_name": self.agent.name,
                    "task_details": task_input_for_target,
                }
                try:
                    content_for_target = (
                        f"{INTER_AGENT_TASK_PREFIX}{json.dumps(inter_agent_task_payload)}"
                    )
                    logger.info(
                        f"🔍 DELEGATION_DEBUG: Created delegation message content: {content_for_target[:200]}..."
                    )
                except TypeError as e:
                    logger.error(
                        f"🔍 DELEGATION_DEBUG: Failed to serialize task_input for delegation: {e}. "
                        f"Input: {task_input_for_target}"
                    )
                    self.log(
                        "error",
                        f"Failed to serialize task_input for delegation: {e}. Input: {task_input_for_target}",
                    )
                    self.event_stream.add_event(
                        ErrorObservation(
                            content=f"Failed to serialize task for {target_agent_name}: {e}"
                        ),
                        EventSource.AGENT,
                    )
                    return

                delegated_task_action = MessageAction(content=content_for_target)
                target_stream.add_event(
                    delegated_task_action, EventSource.USER
                )  # Source is USER to mimic a user prompt

                logger.info(
                    f"🔍 DELEGATION_DEBUG: Task message sent to {target_agent_name} stream ({target_stream.agent_name}). "
                    f"Event added with source: {EventSource.USER}"
                )
                self.log(
                    "info",
                    f"Task message sent to {target_agent_name}'s stream ({target_stream.agent_name}).",
                )

                # Log a thought/observation in the current agent's stream
                think_content = (
                    f"Delegated task to {target_agent_name}. Details: "
                    f"{task_description[:100]}{'...' if len(task_description) > 100 else ''}"
                )
                think_obs = AgentThinkObservation(content=think_content)
                think_obs._cause = action.id
                self.event_stream.add_event(think_obs, EventSource.AGENT)

            else:
                error_msg = (
                    f"Target agent '{target_agent_name}' not found or its event stream is not available for delegation."
                )
                logger.error(
                    f"🔍 DELEGATION_DEBUG: {error_msg}. "
                    f"Available streams: {list(self.other_agent_streams.keys())}"
                )
                self.log("error", error_msg)
                err_obs = ErrorObservation(content=error_msg)
                err_obs._cause = action.id
                self.event_stream.add_event(err_obs, EventSource.AGENT)
            return

        elif isinstance(action, AgentFinishAction):
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} executing AgentFinishAction. '
                f'Delegated by: {self.state.delegated_by_agent_name}, '
                f'Outputs: {action.outputs}'
            )

            # Check if this agent was working on a task delegated by another top-level agent
            if self.state.delegated_by_agent_name:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} finishing an inter-agent delegated task from {self.state.delegated_by_agent_name}.'
                )

                self.log(
                    'info',
                    f'Agent {self.agent.name} finishing an inter-agent delegated task from {self.state.delegated_by_agent_name}.',
                )
                original_delegator_stream = self.other_agent_streams.get(
                    self.state.delegated_by_agent_name
                )

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Looking for stream for delegator {self.state.delegated_by_agent_name}. '
                    f'Found: {original_delegator_stream is not None}. '
                    f'Available streams: {list(self.other_agent_streams.keys())}'
                )

                if original_delegator_stream:
                    inter_agent_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs or {},
                        content=f'Task completed by {self.agent.name}. {action.outputs.get("content", "")}',
                    )
                    inter_agent_obs._cause = action.id  # Link to the FinishAction

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Created InterAgentDelegateObservation from {self.agent.name} to {self.state.delegated_by_agent_name}. '
                        f'Content: {inter_agent_obs.content}'
                    )

                    original_delegator_stream.add_event(
                        inter_agent_obs, EventSource.AGENT
                    )

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Successfully sent InterAgentDelegateObservation to {self.state.delegated_by_agent_name} stream ({original_delegator_stream.agent_name})'
                    )

                    self.log(
                        'info',
                        f"Sent InterAgentDelegateObservation to {self.state.delegated_by_agent_name}'s stream.",
                    )
                else:
                    logger.error(
                        f'🔍 DELEGATION_DEBUG: Could not find stream for original delegator {self.state.delegated_by_agent_name} to send results. '
                        f'Available streams: {list(self.other_agent_streams.keys())}'
                    )
                    self.log(
                        'error',
                        f'Could not find stream for original delegator {self.state.delegated_by_agent_name} to send results.',
                    )

                # Reset the delegation marker for this agent's state
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Resetting delegated_by_agent_name for {self.agent.name} (was: {self.state.delegated_by_agent_name})'
                )
                self.state.delegated_by_agent_name = None

            # Proceed with normal finish for this agent's controller
            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.FINISHED)
        elif isinstance(action, AgentRejectAction):
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} executing AgentRejectAction. '
                f'Delegated by: {self.state.delegated_by_agent_name}, '
                f'Outputs: {action.outputs}'
            )

            # Similar logic for rejection if it was an inter-agent task
            if self.state.delegated_by_agent_name:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} rejecting an inter-agent delegated task from {self.state.delegated_by_agent_name}.'
                )

                self.log(
                    'info',
                    f'Agent {self.agent.name} rejecting an inter-agent delegated task from {self.state.delegated_by_agent_name}.',
                )
                original_delegator_stream = self.other_agent_streams.get(
                    self.state.delegated_by_agent_name
                )
                if original_delegator_stream:
                    # Create a specific observation or use ErrorObservation for rejection feedback
                    rejection_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs
                        or {'error': 'Task rejected by delegate'},
                        content=f"Task rejected by {self.agent.name}. Reason: {action.outputs.get('reason', 'No specific reason given.')}",
                    )
                    rejection_obs._cause = action.id
                    original_delegator_stream.add_event(
                        rejection_obs, EventSource.AGENT
                    )

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Sent rejection (as InterAgentDelegateObservation) to {self.state.delegated_by_agent_name} stream'
                    )

                    self.log(
                        'info',
                        f"Sent rejection (as InterAgentDelegateObservation) to {self.state.delegated_by_agent_name}'s stream.",
                    )
                self.state.delegated_by_agent_name = None

            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.REJECTED)

    # Modified signature
    async def _handle_observation(
        self, observation: Observation, originating_stream: 'EventStreamType'
    ) -> None:
        # Add at the beginning:
        logger.info(
            f'🔍 DELEGATION_DEBUG: _handle_observation for {self.agent.name}. '
            f'Observation type: {type(observation).__name__}, '
            f'Cause: {getattr(observation, "cause", None)}, '
            f'Has pending action: {self._pending_action is not None}'
        )

        # originating_stream is this controller's own stream.
        obs_to_print = copy.deepcopy(observation)
        # Ensure agent and llm config are available before trying to access max_message_chars
        if (
            self.agent
            and self.agent.llm
            and self.agent.llm.config
            and len(obs_to_print.content) > self.agent.llm.config.max_message_chars
        ):
            obs_to_print.content = truncate_content(
                obs_to_print.content, self.agent.llm.config.max_message_chars
            )
        # Use info level if LOG_ALL_EVENTS is set
        log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
        self.log(log_level, str(obs_to_print), extra={'msg_type': 'OBSERVATION'})

        if observation.llm_metrics:
            self.agent.llm.metrics.merge(observation.llm_metrics)

        # this happens for runnable actions and microagent actions
        if self._pending_action and self._pending_action.id == observation.cause:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Observation matches pending action for {self.agent.name}. '
                f'Pending action type: {type(self._pending_action).__name__}, '
                f'Agent state: {self.state.agent_state}'
            )
            if self.state.agent_state == AgentState.AWAITING_USER_CONFIRMATION:
                return
            self._pending_action = None
            logger.info(f'🔍 DELEGATION_DEBUG: Cleared pending action for {self.agent.name}')
            if self.state.agent_state == AgentState.USER_CONFIRMED:
                await self.set_agent_state_to(AgentState.RUNNING)
            if self.state.agent_state == AgentState.USER_REJECTED:
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return
        elif isinstance(observation, ErrorObservation):
            if self.state.agent_state == AgentState.ERROR:
                self.state.metrics.merge(self.state.local_metrics)

        # PHASE 2: Handle InterAgentDelegateObservation if this controller was the original delegator
        elif isinstance(observation, InterAgentDelegateObservation):
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} received InterAgentDelegateObservation. '
                f'Original delegator: {observation.original_delegator_agent_name}, '
                f'Delegated agent: {observation.delegated_agent_name}, '
                f'Is for this agent: {observation.original_delegator_agent_name == self.agent.name}, '
                f'Current waiting_on_delegate: {self._waiting_on_delegate}'
            )

            # This controller (e.g., Planner) is receiving a result from an agent it delegated to (e.g., Executor)
            if observation.original_delegator_agent_name == self.agent.name:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} processing delegation result from {observation.delegated_agent_name}. '
                    f'Outputs: {observation.outputs}, Current state: {self.get_agent_state()}'
                )

                self.log(
                    'info',
                    f'Received InterAgentDelegateObservation from {observation.delegated_agent_name}. Outputs: {observation.outputs}',
                )
                # The observation is already in history via _on_event.
                # The Planner agent will see this in its next step.
                # Ensure Planner is in a state to process this.
                self._waiting_on_delegate = False

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Set _waiting_on_delegate=False for agent {self.agent.name}'
                )

                if self.get_agent_state() != AgentState.RUNNING:
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Setting agent {self.agent.name} state to RUNNING after receiving delegation result'
                    )
                    await self.set_agent_state_to(AgentState.RUNNING)
                else:
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} already in RUNNING state after receiving delegation result'
                    )
            else:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: InterAgentDelegateObservation not for this agent ({self.agent.name}). '
                    f'It\'s for {observation.original_delegator_agent_name}'
                )
            # else: This observation is for some other delegator, this controller instance ignores it.
            # This should not happen if events are correctly routed only to the relevant controller's on_event.

    # Modified signature
    async def _handle_message_action(
        self, action: MessageAction, originating_stream: 'EventStreamType'
    ) -> None:
        # First, check if this is an inter-agent task, regardless of source
        is_delegated_task = (
            action.content and action.content.startswith(INTER_AGENT_TASK_PREFIX)
        )
        recall_query = action.content

        if is_delegated_task:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} received inter-agent task message: {action.content[:200]}...'
            )

            self.log('info', f'Received an inter-agent task: {action.content}')
            try:
                payload_str = action.content[len(INTER_AGENT_TASK_PREFIX) :]
                payload = json.loads(payload_str)
                original_delegator = payload.get('original_delegator_agent_name')
                task_details = payload.get('task_details')

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Parsed delegation payload. Delegator: {original_delegator}, '
                    f'Task details: {task_details}, Current delegated_by: {self.state.delegated_by_agent_name}'
                )

                if original_delegator and task_details:
                    self.state.delegated_by_agent_name = original_delegator

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Set delegated_by_agent_name={original_delegator} for agent {self.agent.name}'
                    )

                    # Extract a better query for the recall action
                    recall_query = task_details.get('task', action.content)
                    self.log(
                        'info',
                        f'Task delegated from {original_delegator}. Details: {task_details}. Setting agent to RUNNING.',
                    )
                    self.event_stream.add_event(
                        AgentThinkObservation(
                            content=f'Received delegated task from {original_delegator}. Task: {str(task_details)[:100]}...'
                        ),
                        EventSource.AGENT,
                    )
                    if self.get_agent_state() != AgentState.RUNNING:
                        logger.info(
                            f'🔍 DELEGATION_DEBUG: Setting delegated agent {self.agent.name} to RUNNING state'
                        )
                        await self.set_agent_state_to(AgentState.RUNNING)

                    else:
                        logger.info(
                            f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} already in RUNNING state after receiving delegation'
                        )
                else:
                    logger.error(
                        f'🔍 DELEGATION_DEBUG: Malformed inter-agent task payload: {payload_str}'
                    )
                    self.log('error', f'Malformed inter-agent task payload: {payload_str}')
                    self.event_stream.add_event(
                        ErrorObservation(content='Malformed inter-agent task received.'),
                        EventSource.AGENT,
                    )

            except (json.JSONDecodeError, TypeError) as e:
                logger.error(
                    f'🔍 DELEGATION_DEBUG: Failed to decode JSON from inter-agent task: {action.content}. Error: {e}'
                )
                self.log(
                    'error',
                    f'Failed to decode or process JSON from inter-agent task: {action.content}. Error: {e}',
                )
                self.event_stream.add_event(
                    ErrorObservation(
                        content='Failed to decode or process inter-agent task message.'
                    ),
                    EventSource.AGENT,
                )

        # Second, decide if a recall is needed based on the source
        if action.source == EventSource.USER:
            if action.wait_for_response:
                return  # we're explicitly waiting for the user, no recall

            log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
            self.log(
                log_level,
                str(action),
                extra={'msg_type': 'ACTION', 'event_source': EventSource.USER},
            )

            # Extend max iterations when the user sends a message (only in non-headless mode)
            if self._initial_max_iterations is not None and not self.headless_mode:
                self.state.max_iterations = (
                    self.state.iteration + self._initial_max_iterations
                )
                if self.state.traffic_control_state in (
                    TrafficControlState.THROTTLING,
                    TrafficControlState.PAUSED,
                ):
                    self.state.traffic_control_state = TrafficControlState.NORMAL
                self.log('debug', f'Extended max iterations to {self.state.max_iterations}')

            # Determine recall type
            first_user_msg = self._first_user_message(originating_stream)
            is_first = action.id == first_user_msg.id if first_user_msg else False
            recall_type = (
                RecallType.WORKSPACE_CONTEXT if is_first else RecallType.KNOWLEDGE
            )

            # Trigger recall
            recall_action = RecallAction(query=recall_query, recall_type=recall_type)
            self._pending_action = recall_action

            # Add logging after RecallAction creation:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Created RecallAction for {self.agent.name}. '
                f'Query: {recall_query[:100]}..., '
                f'Recall type: {recall_type}, '
                f'Setting as pending: {self._pending_action is not None}'
            )

            self.event_stream.add_event(recall_action, EventSource.USER)

            if self.get_agent_state() != AgentState.RUNNING:
                await self.set_agent_state_to(AgentState.RUNNING)

        elif action.source == EventSource.AGENT:
            # If it was a delegated task, we already handled it.
            # Now handle regular agent-to-self messages that are NOT delegated tasks.
            if self._waiting_on_delegate and action.wait_for_response:
                action.wait_for_response = False  # ← neutralise the flag

            if not is_delegated_task:
                recall_action = RecallAction(
                    query=action.content, recall_type=RecallType.KNOWLEDGE
                )
                self._pending_action = recall_action

                # Add logging after RecallAction creation:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Created RecallAction for {self.agent.name}. '
                    f'Query: {action.content[:100]}..., '
                    f'Recall type: {RecallType.KNOWLEDGE}, '
                    f'Setting as pending: {self._pending_action is not None}'
                )

                self.event_stream.add_event(recall_action, EventSource.AGENT)

            # Handle wait_for_response for all agent messages
            if action.wait_for_response:
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)

    async def _handle_app_is_running_action(self, action: AppIsRunning) -> None:
        """Handle AppIsRunning action from the agent."""

        if action.app_is_running:
            # App is starting
            if action.port:
                self.log('info', f'Application started on port {action.port}')
                # Note: No observation created to avoid agent loop
            else:
                self.log(
                    'warning', 'AppIsRunning action for start received without port number'
                )
                # Create error observation only for invalid actions
                error_obs = ErrorObservation(
                    content='Application start notification received but no port specified'
                )
                error_obs._cause = action.id
                self.event_stream.add_event(error_obs, EventSource.AGENT)
        else:
            # App is stopping
            port_msg = f'on port {action.port}' if action.port else ''
            self.log('info', f'Application stopped {port_msg}')
            # Note: No observation created to avoid agent loop

    def _reset(self) -> None:
        logger.info(
            f"🔍plan_debugging: CONTROLLER RESET - "
            f"Instance: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Had pending plan: {self._pending_plan_action is not None}"
        )
        # Runnable actions need an Observation
        # make sure there is an Observation with the tool call metadata to be recognized by the agent
        # otherwise the pending action is found in history, but it's incomplete without an obs with tool result
        if self._pending_action and hasattr(self._pending_action, 'tool_call_metadata'):
            # find out if there already is an observation with the same tool call metadata
            found_observation = False
            for event_item in self.state.history:
                if (
                    isinstance(event_item, Observation)
                    and event_item.tool_call_metadata
                    == self._pending_action.tool_call_metadata
                ):
                    found_observation = True
                    break
            # make a new ErrorObservation with the tool call metadata
            if not found_observation:
                obs = ErrorObservation(content='The action has not been executed.')
                obs.tool_call_metadata = self._pending_action.tool_call_metadata
                obs._cause = self._pending_action.id  # type: ignore[attr-defined]
                self.event_stream.add_event(
                    obs, EventSource.AGENT
                )  # Add to its own stream

        # NOTE: RecallActions don't need an ErrorObservation upon reset, as long as they have no tool calls

        # reset the pending action, this will be called when the agent is STOPPED or ERROR
        self._pending_action = None
        self._pending_plan_action = None  # NEW: Reset pending plan action
        self._pending_api_values_action = None  # NEW: Reset pending API values action

        logger.info(
            f"🔍plan_debugging: _reset called for controller {self.id}. "
            f"_pending_plan_action cleared"
        )
        self.agent.reset()
        # Reset inter-agent delegation state upon a full reset for this controller
        logger.info(
            f'🔍 DELEGATION_DEBUG: Resetting agent controller for {self.agent.name}. '
            f'Clearing delegated_by_agent_name (was: {self.state.delegated_by_agent_name}), '
            f'Clearing _waiting_on_delegate (was: {self._waiting_on_delegate})'
        )
        self.state.delegated_by_agent_name = None
        self._waiting_on_delegate = False

    async def set_agent_state_to(self, new_state: AgentState) -> None:
        logger.info(
            f"🔍plan_debugging: set_agent_state_to called for {self.agent.name}. "
            f"Controller ID: {self.id}, Current state: {self.state.agent_state}, "
            f"New state: {new_state}, Has pending plan: {self._pending_plan_action is not None}"
        )
        if new_state == self.state.agent_state:
            return

        logger.info(
            f'🔍 DELEGATION_DEBUG: Setting agent {self.agent.name} state from {self.state.agent_state} to {new_state}. '
            f'Delegated by: {self.state.delegated_by_agent_name}, '
            f'Waiting on delegate: {self._waiting_on_delegate}'
        )

        self.log(
            'info',
            f'Setting agent({self.agent.name}) state from {self.state.agent_state} to {new_state}',
        )

        if new_state in (AgentState.STOPPED, AgentState.ERROR):
            # sync existing metrics BEFORE resetting the agent
            await self.update_state_after_step()
            self.state.metrics.merge(self.state.local_metrics)
            self._reset()
        elif (
            new_state == AgentState.RUNNING
            and self.state.agent_state == AgentState.PAUSED
            and self.state.traffic_control_state == TrafficControlState.THROTTLING
        ):
            # user intends to interrupt traffic control and let the task resume temporarily
            self.state.traffic_control_state = TrafficControlState.PAUSED
            # User has chosen to deliberately continue - lets double the max iterations
            if (
                self.state.iteration is not None
                and self.state.max_iterations is not None
                and self._initial_max_iterations is not None
                and not self.headless_mode
            ):
                if self.state.iteration >= self.state.max_iterations:
                    self.state.max_iterations += self._initial_max_iterations

            if (
                self.state.metrics.accumulated_cost is not None
                and self.max_budget_per_task is not None
                and self._initial_max_budget_per_task is not None
            ):
                if self.state.metrics.accumulated_cost >= self.max_budget_per_task:
                    self.max_budget_per_task += self._initial_max_budget_per_task
        elif self._pending_action is not None and new_state in (
            AgentState.USER_CONFIRMED,
            AgentState.USER_REJECTED,
        ):
            if hasattr(self._pending_action, 'thought'):
                self._pending_action.thought = ''
            confirmation_status = (
                ActionConfirmationStatus.CONFIRMED
                if new_state == AgentState.USER_CONFIRMED
                else ActionConfirmationStatus.REJECTED
            )
            # Ensure confirmation_state attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, 'confirmation_state'):
                self._pending_action.confirmation_state = confirmation_status
            # Ensure _id attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, '_id'):
                self._pending_action._id = None
            self.event_stream.add_event(
                self._pending_action, EventSource.AGENT
            )  # Add to its own stream

        self.state.agent_state = new_state

        # Create observation with reason field if it's an error state
        reason = self.state.last_error if new_state == AgentState.ERROR else ''
        # Add AgentStateChangedObservation to its own stream
        self.event_stream.add_event(
            AgentStateChangedObservation('', self.state.agent_state, reason),
            EventSource.ENVIRONMENT,
        )

    def get_agent_state(self) -> AgentState:
        return self.state.agent_state

    # This is for the original AgentDelegateAction (sub-tasking within the same controller context conceptually)

    async def start_delegate(self, action: AgentDelegateAction) -> None:
        logger.info(
            f'Controller {self.id} ({self.agent.name}) starting SUB-delegate for agent type: {action.agent} with model: {action.model}'
        )
        try:
            agent_cls: Type[Agent] = Agent.get_cls(action.agent)
        except Exception as e:
            logger.error(f'Failed to get agent class for sub-delegate {action.agent}: {e}')
            self.event_stream.add_event(
                ErrorObservation(
                    content=f'Failed to sub-delegate to agent {action.agent}: {e}'
                ),
                EventSource.AGENT,
            )
            return

        try:
            # Import config from shared.py to access model configurations
            from openhands.server.shared import config as shared_config

            agent_config = self.agent_configs.get(action.agent, self.agent.config)
            # Use the model specified in the action (defaults to 'openai_model')
            llm_config = shared_config.get_llm_config(action.model)
            llm = LLM(config=llm_config, retry_listener=self._notify_on_llm_retry)

            delegate_agent_instance_args = {'llm': llm, 'config': agent_config}
            if action.role:
                try:
                    delegate_agent_instance = agent_cls(
                        **delegate_agent_instance_args, role=action.role
                    )
                except TypeError:
                    logger.warning(
                        f"Agent class {agent_cls.__name__} does not accept 'role'. Creating without it for sub-delegation."
                    )
                    delegate_agent_instance = agent_cls(**delegate_agent_instance_args)
            else:
                delegate_agent_instance = agent_cls(**delegate_agent_instance_args)

            # Sub-delegate state
            delegate_state = State(
                session_id=self.id,  # Sub-delegate shares session_id concept for state file, but operates on parent's stream
                agent_name=delegate_agent_instance.name,  # Set agent name for sub-delegate's state
                inputs=action.inputs or {},
                local_iteration=0,
                iteration=self.state.iteration,  # Global iteration continues
                max_iterations=self.state.max_iterations,
                delegate_level=self.state.delegate_level + 1,
                metrics=self.state.metrics,  # Shared global metrics
                # Sub-delegate starts from the current tip of the PARENT'S stream
                start_id=self.event_stream.get_latest_event_id() + 1,
            )

            # Create the sub-delegate controller. It uses the PARENT'S event stream.
            # Its is_delegate=True flag prevents it from re-subscribing.
            self.delegate_controller = AgentController(
                sid=f"{self.id}-subdelegate-{action.agent.replace('Agent','')}-{delegate_state.delegate_level}",  # Unique ID for sub-delegate controller
                agent=delegate_agent_instance,
                event_stream=self.event_stream,  # IMPORTANT: Sub-delegate uses parent's stream
                max_iterations=self.state.max_iterations,
                max_budget_per_task=self.max_budget_per_task,
                agent_to_llm_config=self.agent_to_llm_config,
                agent_configs=self.agent_configs,
                initial_state=delegate_state,
                is_delegate=True,  # Mark as a sub-delegate
                headless_mode=self.headless_mode,
                status_callback=self.status_callback,
                other_agent_streams=self.other_agent_streams,  # Pass along for consistency, though sub-delegate might not use it
            )
            self.delegate_controller.parent_controller = self  # Link back to parent
            logger.info(
                f'Controller {self.id} successfully created sub-delegate controller: {self.delegate_controller.id} for agent {delegate_agent_instance.name} using model {action.model}'
            )

        except Exception as e:
            logger.error(
                f'Failed to create sub-delegate agent controller for {action.agent} with model {action.model}: {e}',
                exc_info=True,
            )
            self.event_stream.add_event(
                ErrorObservation(
                    content=f'Failed to create sub-delegate for {action.agent} with model {action.model}: {e}'
                ),
                EventSource.AGENT,
            )
            self.delegate_controller = None  # Ensure it's None on failure
            
    # For original AgentDelegateAction (sub-tasking)
    async def end_delegate(self) -> None:
        if self.delegate_controller is None:
            logger.warning(
                f'Controller {self.id} ({self.agent.name}) attempted to end sub-delegate, but no sub-delegate exists.'
            )
            return

        delegate_agent_name = (
            self.delegate_controller.agent.name
            if self.delegate_controller.agent
            else 'UnknownSubDelegate'
        )
        delegate_final_state = self.delegate_controller.get_agent_state()
        logger.info(
            f'Controller {self.id} ({self.agent.name}) ending sub-delegate ({delegate_agent_name}) with state: {delegate_final_state}'
        )
        # sync iteration counter
        self.state.iteration = self.delegate_controller.state.iteration
        # graceful close of delegate controller
        try:
            await self.delegate_controller.close(
                set_stop_state=False
            )  # Don't let delegate set its own final STOPPED state, parent controls flow
        except Exception as e:
            logger.error(f'Error closing sub-delegate: {e}')

        obs_content = f'Sub-delegate {delegate_agent_name} finished.'
        delegate_outputs = {}
        if self.delegate_controller.state:  # Check if state exists
            delegate_outputs = self.delegate_controller.state.outputs or {}
            if delegate_outputs:
                obs_content += f' Outputs: {delegate_outputs}'

        # Observation goes to the parent's (this controller's) stream
        obs = AgentDelegateObservation(outputs=delegate_outputs, content=obs_content)
        obs._cause = (
            self.delegate_controller.state.history[-1].id
            if self.delegate_controller.state.history
            else None
        )  # Link to last action of delegate

        # Reset sub-delegate refs *before* processing the observation that might trigger a new step
        self.delegate_controller = None
        # Parent controller processes the observation from the sub-delegate
        await self._on_event(obs, self.event_stream)
        logger.info(
            f'Controller {self.id} ({self.agent.name}) processed sub-delegate completion. Parent can resume.'
        )

    async def _step(self) -> None:
        logger.info(
            f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} entering _step. '
            f'State: {self.get_agent_state()}, '
            f'waiting_on_delegate: {self._waiting_on_delegate}, '
            f'pending_action: {self._pending_action is not None}, '
            f'delegated_by: {self.state.delegated_by_agent_name}'
        )

        logger.info(
            f'🔍plan_debugging: Entering _step. Agent state: {self.get_agent_state()}, waiting_on_delegate: {self._waiting_on_delegate}, pending_action: {self._pending_action is not None}'
        )
        if self.get_agent_state() != AgentState.RUNNING or self._waiting_on_delegate:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} skipping step. '
                f'State: {self.get_agent_state()}, waiting_on_delegate: {self._waiting_on_delegate}'
            )
            return

        if self._pending_action:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} skipping step due to pending action: {type(self._pending_action).__name__}'
            )
            return

        self.log(
            'info',
            f'LEVEL {self.state.delegate_level} LOCAL_STEP {self.state.local_iteration} GLOBAL_STEP {self.state.iteration}',
            extra={'msg_type': 'STEP'},
        )

        stop_step = False
        if self.state.iteration >= self.state.max_iterations:
            stop_step = await self._handle_traffic_control(
                'iteration', self.state.iteration, self.state.max_iterations
            )
        if (
            self.max_budget_per_task is not None
            and self.state.metrics.accumulated_cost > self.max_budget_per_task
        ):
            stop_step = await self._handle_traffic_control(
                'budget',
                self.state.metrics.accumulated_cost,
                self.max_budget_per_task,
            )
        if stop_step:
            logger.warning(f'Agent {self.agent.name} stopping due to traffic control.')
            return

        if self._is_stuck():
            await self._react_to_exception(
                AgentStuckInLoopError(f'Agent {self.agent.name} got stuck in a loop')
            )
            return

        self.update_state_before_step()
        action_from_agent: Action = NullAction()

        if self._replay_manager.should_replay():
            # in replay mode, we don't let the agent to proceed
            # instead, we replay the action from the replay trajectory
            action_from_agent = self._replay_manager.step()
        else:
            try:
                action_from_agent = self.agent.step(self.state)
                if action_from_agent is None:
                    raise LLMNoActionError('No action was returned by agent.step')
                setattr(
                    action_from_agent, '_source', EventSource.AGENT
                )  # Ensure source is set

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} generated action: {type(action_from_agent).__name__}'
                )

            except (
                LLMMalformedActionError,
                LLMNoActionError,
                LLMResponseError,
                FunctionCallValidationError,
                FunctionCallNotExistsError,
            ) as e:
                self.event_stream.add_event(
                    ErrorObservation(content=str(e)),
                    EventSource.AGENT,
                )
                return
            except (ContextWindowExceededError, BadRequestError, OpenAIError) as e:
                # FIXME: this is a hack until a litellm fix is confirmed
                # Check if this is a nested context window error
                # We have to rely on string-matching because LiteLLM doesn't consistently
                # wrap the failure in a ContextWindowExceededError
                error_str = str(e).lower()
                if (
                    'contextwindowexceedederror' in error_str
                    or 'prompt is too long' in error_str
                    or 'input length and `max_tokens` exceed context limit' in error_str
                    or isinstance(e, ContextWindowExceededError)
                ):
                    if (
                        self.agent.config
                        and self.agent.config.enable_history_truncation
                    ):
                        self._handle_long_context_error()
                        return
                    else:
                        raise LLMContextWindowExceedError(
                            message=str(e)
                        )  # Raise with original message
                else:
                    raise e

        if hasattr(action_from_agent, 'runnable') and action_from_agent.runnable:
            if self.state.confirmation_mode and type(action_from_agent) in (
                CmdRunAction,
                IPythonRunCellAction,
            ):
                if hasattr(action_from_agent, 'confirmation_state'):
                    action_from_agent.confirmation_state = (
                        ActionConfirmationStatus.AWAITING_CONFIRMATION
                    )
            self._pending_action = action_from_agent

        if not isinstance(action_from_agent, NullAction):
            if (
                hasattr(action_from_agent, 'confirmation_state')
                and action_from_agent.confirmation_state
                == ActionConfirmationStatus.AWAITING_CONFIRMATION
            ):
                await self.set_agent_state_to(AgentState.AWAITING_USER_CONFIRMATION)

            # Create and log metrics for frontend display
            self._prepare_metrics_for_frontend(action_from_agent)

            # Add detailed logging before adding to event stream
            logger.info(f"🔍plan_debugging: About to add {type(action_from_agent).__name__} to event stream")
            logger.info(f"🔍plan_debugging: Action details - id: {getattr(action_from_agent, 'id', 'None')}, source: {getattr(action_from_agent, '_source', 'None')}")
            if isinstance(action_from_agent, PlanAction):
                logger.info(f"🔍plan_debugging: PlanAction phases: {action_from_agent.phases}")

            self.event_stream.add_event(
                action_from_agent,
                getattr(action_from_agent, '_source', EventSource.AGENT),
            )
            logger.info(f"🔍plan_debugging: Successfully added {type(action_from_agent).__name__} to event stream")

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$LLM_RETRY', f'Retrying LLM request, {retries} / {max_retries}'
            )

    async def _handle_traffic_control(
        self, limit_type: str, current_value: float, max_value: float
    ) -> bool:
        """Handles agent state after hitting the traffic control limit.

        Args:
            limit_type (str): The type of limit that was hit.
            current_value (float): The current value of the limit.
            max_value (float): The maximum value of the limit.
        """
        stop_step = False
        if self.state.traffic_control_state == TrafficControlState.PAUSED:
            self.log('debug', 'Hitting traffic control, temporarily resume upon user request')
            self.state.traffic_control_state = TrafficControlState.NORMAL
        else:
            self.state.traffic_control_state = TrafficControlState.THROTTLING
            current_str, max_str = (
                (str(int(current_value)), str(int(max_value)))
                if limit_type == 'iteration'
                else (f'{current_value:.2f}', f'{max_value:.2f}')
            )
            error_message = f'Agent {self.agent.name} reached maximum {limit_type}. Current: {current_str}, Max: {max_str}.'
            if self.headless_mode:
                error_message += ' (headless mode)'
            await self._react_to_exception(RuntimeError(error_message))
            stop_step = True
        return stop_step

    def get_state(self) -> State:
        """Returns the current running state object.

        Returns:
            State: The current state object.
        """
        return self.state

    def set_initial_state(
        self, state: State | None, max_iterations: int, confirmation_mode: bool = False
    ) -> None:
        """Sets the initial state for the agent, either from the previous session, or from a parent agent, or by creating a new one.

        Args:
            state: The state to initialize with, or None to create a new state.
            max_iterations: The maximum number of iterations allowed for the task.
            confirmation_mode: Whether to enable confirmation mode.
        """
        # state can come from:
        # - the previous session, in which case it has history
        # - from a parent agent, in which case it has no history
        # - None / a new state

        # If state is None, we create a brand new state and still load the event stream so we can restore the history
        if state is None:
            self.state = State(
                session_id=self.id,  # Use controller's unique ID as session_id for its state
                agent_name=self.agent.name,  # Set agent_name here
                inputs={},
                max_iterations=max_iterations,
                confirmation_mode=confirmation_mode,
            )
            self.state.start_id = 0
            self.log(
                'debug',
                f'Created new state for {self.agent.name}. start_id: {self.state.start_id}',
            )
        else:
            self.state = state
            # Ensure agent_name is set, especially if restoring a state from an older version
            if not hasattr(self.state, 'agent_name') or not self.state.agent_name:
                self.state.agent_name = self.agent.name
            if self.state.start_id <= -1:
                self.state.start_id = 0
            self.log(
                'debug',
                f'Restored state for {self.agent.name}. Initializing history from event {self.state.start_id}',
            )

        # Ensure new fields from State are present if loading older pickled state
        if not hasattr(self.state, 'delegated_by_agent_name'):
            self.state.delegated_by_agent_name = None

        # Always load from the event stream to avoid losing history
        self._init_history()

    def get_trajectory(self, include_screenshots: bool = False) -> list[dict]:
        if not self._closed:
            logger.warning(
                f"Getting trajectory for controller {self.id} ({self.agent.name}) that isn't closed. History might be incomplete."
            )
        return [
            event_to_trajectory(event, include_screenshots)
            for event in self.state.history
        ]

    def _init_history(self) -> None:
        """Initializes the agent's history from the event stream.

        The history is a list of events that:
        - Excludes events of types listed in self.filter_out
        - Excludes events with hidden=True attribute
        - For delegate events (between AgentDelegateAction and AgentDelegateObservation):
            - Excludes all events between the action and observation
            - Includes the delegate action and observation themselves

        The history is loaded in two parts if truncation_id is set:
        1. First user message from start_id onwards
        2. Rest of history from truncation_id to the end

        Otherwise loads normally from start_id.
        """
        # define range of events to fetch
        # delegates start with a start_id and initially won't find any events
        # otherwise we're restoring a previous session
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        # Use this controller's specific event_stream
        latest_event_id_on_stream = self.event_stream.get_latest_event_id()
        end_id = (
            self.state.end_id
            if self.state.end_id >= 0
            else latest_event_id_on_stream
        )

        # Additional check: if latest_event_id_on_stream is -1 (empty stream), end_id should reflect that.
        if latest_event_id_on_stream == -1:  # Event.INVALID_ID is -1
            end_id = -1  # Ensure end_id is also -1 for an empty stream

        # sanity check
        if (
            start_id > end_id + 1 and end_id != -1
        ):  # Allow start_id=0, end_id=-1 for empty stream
            self.log(
                'warning',
                f'start_id {start_id} > end_id+1 ({end_id+1}). History will be empty for {self.agent.name}.',
            )
            self.state.history = []
            return

        events: list[Event] = []

        # If we have a truncation point, get first user message and then rest of history
        if hasattr(self.state, 'truncation_id') and self.state.truncation_id > 0:
            # Find first user message from stream
            first_user_msg = self._first_user_message(
                self.event_stream
            )  # Use its own stream
            if first_user_msg:
                events.append(first_user_msg)

            # the rest of the events are from the truncation point
            start_id = self.state.truncation_id

        # Only attempt to get events if there are any to get
        if end_id >= start_id:
            events.extend(
                list(
                    self.event_stream.get_events(
                        start_id=start_id,
                        end_id=end_id,
                        reverse=False,
                        filter_out_type=self.filter_out,
                        filter_hidden=True,
                    )
                )
            )

        # Filter out events between original AgentDelegateAction/Observation pairs
        # This logic applies to sub-delegation history within this controller's context.
        delegate_ranges: list[tuple[int, int]] = []
        delegate_action_ids: list[int] = []  # stack of unmatched delegate action IDs

        for evt in events:
            if isinstance(evt, AgentDelegateAction):
                delegate_action_ids.append(evt.id)
            elif isinstance(evt, AgentDelegateObservation) and delegate_action_ids:
                # Match with most recent unmatched delegate action
                delegate_ranges.append((delegate_action_ids.pop(), evt.id))

        if delegate_ranges:
            processed_events: list[Event] = []
            event_idx = 0
            for delegate_start_id, delegate_end_id in sorted(delegate_ranges):
                # Add events before delegate range
                while (
                    event_idx < len(events) and events[event_idx].id < delegate_start_id
                ):
                    processed_events.append(events[event_idx])
                    event_idx += 1
                # Add the delegate action itself
                if event_idx < len(events) and events[event_idx].id == delegate_start_id:
                    processed_events.append(events[event_idx])
                    event_idx += 1
                # Skip events within the delegate range until the observation
                while event_idx < len(events) and events[event_idx].id < delegate_end_id:
                    event_idx += 1
                # Add the delegate observation itself
                if event_idx < len(events) and events[event_idx].id == delegate_end_id:
                    processed_events.append(events[event_idx])
                    event_idx += 1
            # Add any remaining events after last delegate range
            processed_events.extend(events[event_idx:])
            self.state.history = processed_events
        else:
            self.state.history = events

        # If history is not empty, ensure start_id is consistent with the first event in history.
        # This is crucial if truncation or filtering changed the effective start.
        if self.state.history:
            self.state.start_id = self.state.history[0].id
        elif start_id == 0 and end_id == -1:  # Empty stream originally
            self.state.start_id = 0
        # else: start_id remains as is if history is empty due to filtering or non-zero start on empty section

        logger.debug(
            f'History initialized for {self.agent.name} with {len(self.state.history)} events. Effective start_id: {self.state.start_id}'
        )

    def _handle_long_context_error(self) -> None:
        # ADD THIS LOG HERE:
        logger.info("🔍plan_debugging: _handle_long_context_error – history before=%d",
                    len(self.state.history))

        # When context window is exceeded, keep roughly half of agent interactions
        self.state.history = self._apply_conversation_window(self.state.history)

        # Save the ID of the first event in our truncated history for future reloading
        if self.state.history:
            self.state.start_id = self.state.history[0].id

        # Add an error event to trigger another step by the agent
        # Add to this controller's own stream
        self.event_stream.add_event(
            AgentCondensationObservation(
                content='Trimming prompt to meet context window limitations'
            ),
            EventSource.AGENT,
        )

    def _apply_conversation_window(self, events: list[Event]) -> list[Event]:
        """Cuts history roughly in half when context window is exceeded.

        It preserves action-observation pairs and ensures that the first user message is always included.

        The algorithm:
        1. Cut history in half
        2. Check first event in new history:
           - If Observation: find and include its Action
           - If MessageAction: ensure its related Action-Observation pair isn't split
        3. Always include the first user message

        Args:
            events: List of events to filter

        Returns:
            Filtered list of events keeping newest half while preserving pairs
        """
        if not events:
            return events

        # Find first user message - we'll need to ensure it's included
        # Use this controller's own stream
        first_user_msg = self._first_user_message(self.event_stream)

        # cut in half
        mid_point = max(1, len(events) // 2)
        kept_events = events[mid_point:]

        # Handle first event in truncated history
        if kept_events:
            i = 0
            while i < len(kept_events):
                first_event = kept_events[i]
                if isinstance(first_event, Observation) and first_event.cause:
                    # Find its action and include it
                    matching_action = next(
                        (
                            e
                            for e in reversed(events[:mid_point])
                            if isinstance(e, Action) and e.id == first_event.cause
                        ),
                        None,
                    )
                    if matching_action:
                        kept_events = [matching_action] + kept_events
                    else:
                        self.log(
                            'warning',
                            f'Found Observation without matching Action at id={first_event.id} during truncation for {self.agent.name}.',
                        )
                        # drop this observation
                        kept_events = kept_events[1:]
                    break

                elif isinstance(first_event, MessageAction) or (
                    isinstance(first_event, Action)
                    and first_event.source == EventSource.USER
                ):
                    # if it's a message action or a user action, keep it and continue to find the next event
                    i += 1
                    continue

                else:
                    break  # AGENT action, good starting point

        # Ensure first user message is included
        if first_user_msg and first_user_msg not in kept_events:
            kept_events = [first_user_msg] + kept_events

        # start_id points to first user message
        if first_user_msg:
            self.state.start_id = first_user_msg.id

        # ADD THIS LOG HERE (before the return statement):
        logger.info("🔍plan_debugging: _apply_conversation_window – kept=%d, dropped=%d, "
                    "first_kept_id=%s",
                    len(kept_events), len(events)-len(kept_events),
                    kept_events[0].id if kept_events else "N/A")

        return kept_events

    def _is_stuck(self) -> bool:
        """Checks if the agent or its delegate is stuck in a loop.

        Returns:
            bool: True if the agent is stuck, False otherwise.
        """
        # check if delegate stuck
        if (
            self.delegate_controller and self.delegate_controller._is_stuck()
        ):
            return True  # Original sub-delegate

        return self._stuck_detector.is_stuck(self.headless_mode)

    def _prepare_metrics_for_frontend(self, action: Action) -> None:
        """Create a minimal metrics object for frontend display and log it.

        To avoid performance issues with long conversations, we only keep:
        - accumulated_cost: The current total cost
        - latest token_usage: Token statistics from the most recent API call

        Args:
            action: The action to attach metrics to
        """
        metrics = Metrics(model_name=self.agent.llm.metrics.model_name)
        metrics.accumulated_cost = self.agent.llm.metrics.accumulated_cost
        if self.agent.llm.metrics.token_usages:
            latest_usage = self.agent.llm.metrics.token_usages[-1]
            metrics.add_token_usage(
                prompt_tokens=latest_usage.prompt_tokens,
                completion_tokens=latest_usage.completion_tokens,
                cache_read_tokens=latest_usage.cache_read_tokens,
                cache_write_tokens=latest_usage.cache_write_tokens,
                response_id=latest_usage.response_id,
            )
        action.llm_metrics = metrics

        # Log the metrics information for frontend display
        log_usage: TokenUsage | None = (
            metrics.token_usages[-1] if metrics.token_usages else None
        )
        self.log(
            'debug',
            f'Action metrics - cost: {metrics.accumulated_cost}, tokens (p/c/cr/cw): '
            f'{log_usage.prompt_tokens if log_usage else 0}/{log_usage.completion_tokens if log_usage else 0}/'
            f'{log_usage.cache_read_tokens if log_usage else 0}/{log_usage.cache_write_tokens if log_usage else 0}',
            extra={'msg_type': 'METRICS'},
        )

    def _log_controller_state(self, context: str = ""):
        """Periodic state logging for debugging"""
        logger.debug(
            f"🔍plan_debugging: STATE CHECK {context} - "
            f"Instance: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Has pending plan: {self._pending_plan_action is not None}, "
            f"Agent state: {self.state.agent_state}"
        )

    def _verify_plan_action_state(self, context: str):
        """Debug method to log current plan action state"""
        logger.info(
            f"🔍plan_debugging: VERIFY STATE at {context} - "
            f"Controller ID: {self.id}, Agent: {self.agent.name}, "
            f"Has pending plan: {self._pending_plan_action is not None}, "
            f"Pending plan ID: {self._pending_plan_action.id if self._pending_plan_action else 'None'}"
        )

    def __repr__(self):
        return f'AgentController(id={self.id}, agent={self.agent.name}, event_stream_agent={self.event_stream.agent_name})'

    def _is_awaiting_observation(self):
        # This logic might need refinement for multi-agent if it looks at global stream state
        # For now, assumes it checks its own stream context
        for event_item in self.event_stream.get_events(
            reverse=True, end_id=self.event_stream.get_latest_event_id()
        ):  # Check its own stream
            if isinstance(event_item, AgentStateChangedObservation):
                return event_item.agent_state == AgentState.RUNNING
        return False

    # Modified to accept stream for context
    def _first_user_message(
        self, stream_to_check: 'EventStreamType'
    ) -> MessageAction | None:
        """Get the first user message for this agent.

        For regular agents, this is the first user message from the beginning (start_id=0).
        For delegate agents, this is.
        ..
        Returns:
            MessageAction | None: The first user message, or None if no user message found
        """
        # This method should ideally check the specific stream associated with this controller
        # The cached message should also be invalidated if the stream context changes, though here it won't.
        # For simplicity, we don't cache here to always get fresh from the given stream.
        # Ensure state.start_id is valid before using it
        current_start_id = self.state.start_id if self.state.start_id >= 0 else 0
        return next(
            (
                e
                for e in stream_to_check.get_events(start_id=current_start_id)
                if isinstance(e, MessageAction) and e.source == EventSource.USER
            ),
            None,
        )
'''
## openhands/llm/llm.py:-
'''
import copy
import os
import time
import warnings
from functools import partial
from typing import Any, Callable

import httpx

from openhands.core.config import LLMConfig

with warnings.catch_warnings():
    warnings.simplefilter('ignore')
    import litellm

from litellm import ChatCompletionMessageToolCall, ModelInfo, PromptTokensDetails
from litellm import Message as LiteLLMMessage
from litellm import completion as litellm_completion
from litellm import completion_cost as litellm_completion_cost
from litellm.exceptions import (
    RateLimitError,
)
from litellm.types.utils import CostPerToken, ModelResponse, Usage
from litellm.utils import create_pretrained_tokenizer

from openhands.core.logger import openhands_logger as logger
from openhands.core.message import Message
from openhands.llm.debug_mixin import DebugMixin
from openhands.llm.fn_call_converter import (
    STOP_WORDS,
    convert_fncall_messages_to_non_fncall_messages,
    convert_non_fncall_messages_to_fncall_messages,
)
from openhands.llm.metrics import Metrics
from openhands.llm.retry_mixin import RetryMixin

__all__ = ['LLM']

# tuple of exceptions to retry on
LLM_RETRY_EXCEPTIONS: tuple[type[Exception], ...] = (RateLimitError,)

# cache prompt supporting models
# remove this when we gemini and deepseek are supported
CACHE_PROMPT_SUPPORTED_MODELS = [
    'claude-3-7-sonnet-20250219',
    'claude-3-5-sonnet-20241022',
    'claude-3-5-sonnet-20240620',
    'claude-3-5-haiku-20241022',
    'claude-3-haiku-20240307',
    'claude-3-opus-20240229',
]

# function calling supporting models 
FUNCTION_CALLING_SUPPORTED_MODELS = [
    # Anthropic models
    'claude-3-7-sonnet-20250219',
    'claude-sonnet-3-7-latest',
    'claude-3-5-sonnet',
    'claude-3-5-sonnet-20240620',
    'claude-3-5-sonnet-20241022',
    'claude-3.5-haiku',
    'claude-3-5-haiku-20241022',
    'claude-sonnet-4-20250514',
    'claude-sonnet-4',
    'claude-opus-4-20250514',
    'claude-opus-4-1-20250805',
    
    # OpenAI models
    'gpt-4o-mini',
    'gpt-4o',
    'o1-2024-12-17',
    'o3-mini-2025-01-31',
    'o3-mini',
    'o3',
    'o3-2025-04-16',
    'o4-mini',
    'o4-mini-2025-04-16',
    'gpt-4.1',
    'gpt-5-2025-08-07',
    'gpt-5-mini-2025-08-07',
    'gpt-5-nano-2025-08-07',
    
    # Google Gemini models
    'gemini/gemini-2.5-pro',
    'gemini/gemini-2.5-flash-preview-05-20',
    'gemini/gemini-2.5-flash-preview-04-17',
    'gemini-2.5-flash-preview-04-17',
    'gemini-2.5-pro-preview-05-06',
    'gemini/gemini-2.5-pro-preview-05-06',
    'gemini-2.0-flash',
    'gemini/gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini/gemini-2.5-flash-lite',
    
    # Moonshot models
    'moonshot/kimi-k2-0711-preview',
    'moonshot/kimi-k2-instruct',
    
    # Alibaba/Dashscope models
    'Qwen3-Coder-480B-A35B-Instruct',
]

REASONING_EFFORT_SUPPORTED_MODELS = [
    # OpenAI models
    'o1-2024-12-17',
    'o1',
    'o3',
    'o3-2025-04-16',
    'o3-mini-2025-01-31',
    'o3-mini',
    'o4-mini',
    'o4-mini-2025-04-16',
    'gpt-5-2025-08-07',
    'gpt-5-mini-2025-08-07',
    'gpt-5-nano-2025-08-07',
    
    
    'gemini-2.5-flash',
    'gemini/gemini-2.5-pro',
]

MODELS_WITHOUT_STOP_WORDS = [
    'o1-mini',
    'o1-preview',
    'o1',
    'o1-2024-12-17',
]


class LLM(RetryMixin, DebugMixin):
    """The LLM class represents a Language Model instance.

    Attributes:
        config: an LLMConfig object specifying the configuration of the LLM.
    """

    def __init__(
        self,
        config: LLMConfig,
        metrics: Metrics | None = None,
        retry_listener: Callable[[int, int], None] | None = None,
    ):
        """Initializes the LLM. If LLMConfig is passed, its values will be the fallback.

        Passing simple parameters always overrides config.

        Args:
            config: The LLM configuration.
            metrics: The metrics to use.
        """
        self._tried_model_info = False
        self.metrics: Metrics = (
            metrics if metrics is not None else Metrics(model_name=config.model)
        )
        self.cost_metric_supported: bool = True
        self.config: LLMConfig = copy.deepcopy(config)

        self.model_info: ModelInfo | None = None
        self.retry_listener = retry_listener
        if self.config.log_completions:
            if self.config.log_completions_folder is None:
                raise RuntimeError(
                    'log_completions_folder is required when log_completions is enabled'
                )
            os.makedirs(self.config.log_completions_folder, exist_ok=True)

        # call init_model_info to initialize config.max_output_tokens
        # which is used in partial function
        with warnings.catch_warnings():
            warnings.simplefilter('ignore')
            self.init_model_info()
        if self.vision_is_active():
            logger.debug('LLM: model has vision enabled')
        if self.is_caching_prompt_active():
            logger.debug('LLM: caching prompt enabled')
        if self.is_function_calling_active():
            logger.debug('LLM: model supports function calling')

        # if using a custom tokenizer, make sure it's loaded and accessible in the format expected by litellm
        if self.config.custom_tokenizer is not None:
            self.tokenizer = create_pretrained_tokenizer(self.config.custom_tokenizer)
        else:
            self.tokenizer = None

        # set up the completion function
        kwargs: dict[str, Any] = {
            'temperature': self.config.temperature,
        }
        if (
            self.config.model.lower() in REASONING_EFFORT_SUPPORTED_MODELS
            or self.config.model.split('/')[-1] in REASONING_EFFORT_SUPPORTED_MODELS
        ):
            # For Gemini models, only map 'low' to optimized thinking budget
            # Let other reasoning_effort values pass through to API as-is
            if 'gemini/gemini-2.5-pro' in self.config.model:
                logger.debug(
                    f'Gemini model {self.config.model} with reasoning_effort {self.config.reasoning_effort}'
                )
                if self.config.reasoning_effort in {None, 'low', 'none'}:
                    kwargs['thinking'] = {'budget_tokens': 128}
                    kwargs['allowed_openai_params'] = ['thinking']
                    kwargs.pop('reasoning_effort', None)
                else:
                    kwargs['reasoning_effort'] = self.config.reasoning_effort
                logger.debug(
                    f'Gemini model {self.config.model} with reasoning_effort {self.config.reasoning_effort} mapped to thinking {kwargs.get("thinking")}'
                )

            else:
                kwargs['reasoning_effort'] = self.config.reasoning_effort
            kwargs.pop(
                'temperature'
            )  # temperature is not supported for reasoning models


        self._completion = partial(
            litellm_completion,
            model=self.config.model,
            api_key=self.config.api_key.get_secret_value()
            if self.config.api_key
            else None,
            base_url=self.config.base_url,
            api_version=self.config.api_version,
            custom_llm_provider=self.config.custom_llm_provider,
            max_completion_tokens=self.config.max_output_tokens,
            timeout=self.config.timeout,
            top_p=self.config.top_p,
            drop_params=self.config.drop_params,
            seed=self.config.seed,            
            **kwargs,
        )

        self._completion_unwrapped = self._completion

        @self.retry_decorator(
            num_retries=self.config.num_retries,
            retry_exceptions=LLM_RETRY_EXCEPTIONS,
            retry_min_wait=self.config.retry_min_wait,
            retry_max_wait=self.config.retry_max_wait,
            retry_multiplier=self.config.retry_multiplier,
            retry_listener=self.retry_listener,
        )
        def wrapper(*args, **kwargs):
            """Wrapper for the litellm completion function. Logs the input and output of the completion function."""
            from openhands.io import json

            messages: list[dict[str, Any]] | dict[str, Any] = []
            mock_function_calling = not self.is_function_calling_active()

            # some callers might send the model and messages directly
            # litellm allows positional args, like completion(model, messages, **kwargs)
            if len(args) > 1:
                # ignore the first argument if it's provided (it would be the model)
                # design wise: we don't allow overriding the configured values
                # implementation wise: the partial function set the model as a kwarg already
                # as well as other kwargs
                messages = args[1] if len(args) > 1 else args[0]
                kwargs['messages'] = messages

                # remove the first args, they're sent in kwargs
                args = args[2:]
            elif 'messages' in kwargs:
                messages = kwargs['messages']

            # ensure we work with a list of messages
            messages = messages if isinstance(messages, list) else [messages]

            # handle conversion of to non-function calling messages if needed
            original_fncall_messages = copy.deepcopy(messages)
            mock_fncall_tools = None
            # if the agent or caller has defined tools, and we mock via prompting, convert the messages
            if mock_function_calling and 'tools' in kwargs:
                messages = convert_fncall_messages_to_non_fncall_messages(
                    messages,
                    kwargs['tools'],
                    add_in_context_learning_example=bool(
                        'openhands-lm' not in self.config.model
                    ),
                )
                kwargs['messages'] = messages

                # add stop words if the model supports it
                if self.config.model not in MODELS_WITHOUT_STOP_WORDS:
                    kwargs['stop'] = STOP_WORDS

                mock_fncall_tools = kwargs.pop('tools')
                if 'openhands-lm' in self.config.model:
                    # If we don't have this, we might run into issue when serving openhands-lm
                    # using SGLang
                    # BadRequestError: litellm.BadRequestError: OpenAIException - Error code: 400 - {'object': 'error', 'message': '400', 'type': 'Failed to parse fc related info to json format!', 'param': None, 'code': 400}
                    kwargs['tool_choice'] = 'none'
                else:
                    # tool_choice should not be specified when mocking function calling
                    kwargs.pop('tool_choice', None)

            # if we have no messages, something went very wrong
            if not messages:
                raise ValueError(
                    'The messages list is empty. At least one message is required.'
                )

            # log the entire LLM prompt
            self.log_prompt(messages)

            # set litellm modify_params to the configured value
            # True by default to allow litellm to do transformations like adding a default message, when a message is empty
            # NOTE: this setting is global; unlike drop_params, it cannot be overridden in the litellm completion partial
            litellm.modify_params = self.config.modify_params

            # if we're not using litellm proxy, remove the extra_body
            if 'litellm_proxy' not in self.config.model:
                kwargs.pop('extra_body', None)
                 
            # Record start time for latency measurement
            start_time = time.time()
            # we don't support streaming here, thus we get a ModelResponse
            logger.debug(
                f'LLM: calling litellm completion with model: {self.config.model}, base_url: {self.config.base_url}, args: {args}, kwargs: {kwargs}'
            )
            resp: ModelResponse = self._completion_unwrapped(*args, **kwargs)

            # Check if choices are empty, which can happen with content filtering
            if not resp.choices:
                from openhands.core.exceptions import LLMResponseError

                logger.error(f'LLM response has no choices. Response: {resp}')
                raise LLMResponseError('LLM response is empty or filtered.')

            # Calculate and record latency
            latency = time.time() - start_time
            response_id = resp.get('id', 'unknown')
            self.metrics.add_response_latency(latency, response_id)

            non_fncall_response = copy.deepcopy(resp)

            # if we mocked function calling, and we have tools, convert the response back to function calling format
            if mock_function_calling and mock_fncall_tools is not None:
                logger.debug(f'Response choices: {len(resp.choices)}')
                assert len(resp.choices) >= 1
                non_fncall_response_message = resp.choices[0].message
                fn_call_messages_with_response = (
                    convert_non_fncall_messages_to_fncall_messages(
                        messages + [non_fncall_response_message], mock_fncall_tools
                    )
                )
                fn_call_response_message = fn_call_messages_with_response[-1]
                if not isinstance(fn_call_response_message, LiteLLMMessage):
                    fn_call_response_message = LiteLLMMessage(
                        **fn_call_response_message
                    )
                resp.choices[0].message = fn_call_response_message

            message_back: str = resp['choices'][0]['message']['content'] or ''
            tool_calls: list[ChatCompletionMessageToolCall] = resp['choices'][0][
                'message'
            ].get('tool_calls', [])
            if tool_calls:
                for tool_call in tool_calls:
                    fn_name = tool_call.function.name
                    fn_args = tool_call.function.arguments
                    message_back += f'\nFunction call: {fn_name}({fn_args})'

            # log the LLM response
            self.log_response(message_back)

            # post-process the response first to calculate cost
            cost = self._post_completion(resp)

            # log for evals or other scripts that need the raw completion
            if self.config.log_completions:
                assert self.config.log_completions_folder is not None
                log_file = os.path.join(
                    self.config.log_completions_folder,
                    # use the metric model name (for draft editor)
                    f'{self.metrics.model_name.replace("/", "__")}-{time.time()}.json',
                )

                # set up the dict to be logged
                _d = {
                    'messages': messages,
                    'response': resp,
                    'args': args,
                    'kwargs': {
                        k: v
                        for k, v in kwargs.items()
                        if k not in ('messages', 'client')
                    },
                    'timestamp': time.time(),
                    'cost': cost,
                }

                # if non-native function calling, save messages/response separately
                if mock_function_calling:
                    # Overwrite response as non-fncall to be consistent with messages
                    _d['response'] = non_fncall_response

                    # Save fncall_messages/response separately
                    _d['fncall_messages'] = original_fncall_messages
                    _d['fncall_response'] = resp
                with open(log_file, 'w') as f:
                    f.write(json.dumps(_d))

            return resp

        self._completion = wrapper

    @property
    def completion(self):
        """Decorator for the litellm completion function.

        Check the complete documentation at https://litellm.vercel.app/docs/completion
        """
        return self._completion

    def init_model_info(self):
        if self._tried_model_info:
            return
        self._tried_model_info = True
        try:
            if self.config.model.startswith('openrouter'):
                self.model_info = litellm.get_model_info(self.config.model)
        except Exception as e:
            logger.debug(f'Error getting model info: {e}')

        if self.config.model.startswith('litellm_proxy/'):
            # IF we are using LiteLLM proxy, get model info from LiteLLM proxy
            # GET {base_url}/v1/model/info with litellm_model_id as path param
            response = httpx.get(
                f'{self.config.base_url}/v1/model/info',
                headers={
                    'Authorization': f'Bearer {self.config.api_key.get_secret_value() if self.config.api_key else None}'
                },
            )
            resp_json = response.json()
            if 'data' not in resp_json:
                logger.error(
                    f'Error getting model info from LiteLLM proxy: {resp_json}'
                )
            all_model_info = resp_json.get('data', [])
            current_model_info = next(
                (
                    info
                    for info in all_model_info
                    if info['model_name']
                    == self.config.model.removeprefix('litellm_proxy/')
                ),
                None,
            )
            if current_model_info:
                self.model_info = current_model_info['model_info']

        # Last two attempts to get model info from NAME
        if not self.model_info:
            try:
                self.model_info = litellm.get_model_info(
                    self.config.model.split(':')[0]
                )
            # noinspection PyBroadException
            except Exception:
                pass
        if not self.model_info:
            try:
                self.model_info = litellm.get_model_info(
                    self.config.model.split('/')[-1]
                )
            # noinspection PyBroadException
            except Exception:
                pass
        from openhands.io import json

        logger.debug(f'Model info: {json.dumps(self.model_info, indent=2)}')

        if self.config.model.startswith('huggingface'):
            # HF doesn't support the OpenAI default value for top_p (1)
            logger.debug(
                f'Setting top_p to 0.9 for Hugging Face model: {self.config.model}'
            )
            self.config.top_p = 0.9 if self.config.top_p == 1 else self.config.top_p

        # Set the max tokens in an LM-specific way if not set
        if self.config.max_input_tokens is None:
            if (
                self.model_info is not None
                and 'max_input_tokens' in self.model_info
                and isinstance(self.model_info['max_input_tokens'], int)
            ):
                self.config.max_input_tokens = self.model_info['max_input_tokens']
            else:
                # Safe fallback for any potentially viable model
                self.config.max_input_tokens = 4096

        if self.config.max_output_tokens is None:
            # Safe default for any potentially viable model
            self.config.max_output_tokens = 4096
            if self.model_info is not None:
                # max_output_tokens has precedence over max_tokens, if either exists.
                # litellm has models with both, one or none of these 2 parameters!
                if 'max_output_tokens' in self.model_info and isinstance(
                    self.model_info['max_output_tokens'], int
                ):
                    self.config.max_output_tokens = self.model_info['max_output_tokens']
                elif 'max_tokens' in self.model_info and isinstance(
                    self.model_info['max_tokens'], int
                ):
                    self.config.max_output_tokens = self.model_info['max_tokens']
            if 'claude-3-7-sonnet' in self.config.model:
                self.config.max_output_tokens = 64000  # litellm set max to 128k, but that requires a header to be set

        # Initialize function calling capability
        # Check if model name is in our supported list
        model_name_supported = (
            self.config.model in FUNCTION_CALLING_SUPPORTED_MODELS
            or self.config.model.split('/')[-1] in FUNCTION_CALLING_SUPPORTED_MODELS
            or any(m in self.config.model for m in FUNCTION_CALLING_SUPPORTED_MODELS)
        )

        # Handle native_tool_calling user-defined configuration
        if self.config.native_tool_calling is None:
            self._function_calling_active = model_name_supported
        elif self.config.native_tool_calling is False:
            self._function_calling_active = False
        else:
            # try to enable native tool calling if supported by the model
            self._function_calling_active = litellm.supports_function_calling(
                model=self.config.model
            )

    def vision_is_active(self) -> bool:
        with warnings.catch_warnings():
            warnings.simplefilter('ignore')
            return not self.config.disable_vision and self._supports_vision()

    def _supports_vision(self) -> bool:
        """Acquire from litellm if model is vision capable.

        Returns:
            bool: True if model is vision capable. Return False if model not supported by litellm.
        """
        # litellm.supports_vision currently returns False for 'openai/gpt-...' or 'anthropic/claude-...' (with prefixes)
        # but model_info will have the correct value for some reason.
        # we can go with it, but we will need to keep an eye if model_info is correct for Vertex or other providers
        # remove when litellm is updated to fix https://github.com/BerriAI/litellm/issues/5608
        # Check both the full model name and the name after proxy prefix for vision support
        return (
            litellm.supports_vision(self.config.model)
            or litellm.supports_vision(self.config.model.split('/')[-1])
            or (
                self.model_info is not None
                and self.model_info.get('supports_vision', False)
            )
        )

    def is_caching_prompt_active(self) -> bool:
        """Check if prompt caching is supported and enabled for current model.

        Returns:
            boolean: True if prompt caching is supported and enabled for the given model.
        """
        return (
            self.config.caching_prompt is True
            and (
                self.config.model in CACHE_PROMPT_SUPPORTED_MODELS
                or self.config.model.split('/')[-1] in CACHE_PROMPT_SUPPORTED_MODELS
            )
            # We don't need to look-up model_info, because only Anthropic models needs the explicit caching breakpoint
        )

    def is_function_calling_active(self) -> bool:
        """Returns whether function calling is supported and enabled for this LLM instance.

        The result is cached during initialization for performance.
        """
        return self._function_calling_active

    def _post_completion(self, response: ModelResponse) -> float:
        """Post-process the completion response.

        Logs the cost and usage stats of the completion call.
        """
        try:
            cur_cost = self._completion_cost(response)
        except Exception:
            cur_cost = 0

        stats = ''
        if self.cost_metric_supported:
            # keep track of the cost
            stats = 'Cost: %.2f USD | Accumulated Cost: %.2f USD\n' % (
                cur_cost,
                self.metrics.accumulated_cost,
            )

        # Add latency to stats if available
        if self.metrics.response_latencies:
            latest_latency = self.metrics.response_latencies[-1]
            stats += 'Response Latency: %.3f seconds\n' % latest_latency.latency

        usage: Usage | None = response.get('usage')
        response_id = response.get('id', 'unknown')

        if usage:
            # keep track of the input and output tokens
            prompt_tokens = usage.get('prompt_tokens', 0)
            completion_tokens = usage.get('completion_tokens', 0)

            if prompt_tokens:
                stats += 'Input tokens: ' + str(prompt_tokens)

            if completion_tokens:
                stats += (
                    (' | ' if prompt_tokens else '')
                    + 'Output tokens: '
                    + str(completion_tokens)
                    + '\n'
                )

            # read the prompt cache hit, if any
            prompt_tokens_details: PromptTokensDetails = usage.get(
                'prompt_tokens_details'
            )
            cache_hit_tokens = (
                prompt_tokens_details.cached_tokens if prompt_tokens_details else 0
            )
            if cache_hit_tokens:
                stats += 'Input tokens (cache hit): ' + str(cache_hit_tokens) + '\n'

            # For Anthropic, the cache writes have a different cost than regular input tokens
            # but litellm doesn't separate them in the usage stats
            # so we can read it from the provider-specific extra field
            model_extra = usage.get('model_extra', {})
            cache_write_tokens = model_extra.get('cache_creation_input_tokens', 0)
            if cache_write_tokens:
                stats += 'Input tokens (cache write): ' + str(cache_write_tokens) + '\n'

            # Record in metrics
            # We'll treat cache_hit_tokens as "cache read" and cache_write_tokens as "cache write"
            self.metrics.add_token_usage(
                prompt_tokens=prompt_tokens,
                completion_tokens=completion_tokens,
                cache_read_tokens=cache_hit_tokens,
                cache_write_tokens=cache_write_tokens,
                response_id=response_id,
            )

        # log the stats
        if stats:
            logger.debug(stats)

        return cur_cost

    def get_token_count(self, messages: list[dict] | list[Message]) -> int:
        """Get the number of tokens in a list of messages. Use dicts for better token counting.

        Args:
            messages (list): A list of messages, either as a list of dicts or as a list of Message objects.
        Returns:
            int: The number of tokens.
        """
        # attempt to convert Message objects to dicts, litellm expects dicts
        if (
            isinstance(messages, list)
            and len(messages) > 0
            and isinstance(messages[0], Message)
        ):
            logger.info(
                'Message objects now include serialized tool calls in token counting'
            )
            messages = self.format_messages_for_llm(messages)  # type: ignore

        # try to get the token count with the default litellm tokenizers
        # or the custom tokenizer if set for this LLM configuration
        try:
            return litellm.token_counter(
                model=self.config.model,
                messages=messages,
                custom_tokenizer=self.tokenizer,
            )
        except Exception as e:
            # limit logspam in case token count is not supported
            logger.error(
                f'Error getting token count for\n model {self.config.model}\n{e}'
                + (
                    f'\ncustom_tokenizer: {self.config.custom_tokenizer}'
                    if self.config.custom_tokenizer is not None
                    else ''
                )
            )
            return 0

    def _is_local(self) -> bool:
        """Determines if the system is using a locally running LLM.

        Returns:
            boolean: True if executing a local model.
        """
        if self.config.base_url is not None:
            for substring in ['localhost', '127.0.0.1' '0.0.0.0']:
                if substring in self.config.base_url:
                    return True
        elif self.config.model is not None:
            if self.config.model.startswith('ollama'):
                return True
        return False

    def _completion_cost(self, response) -> float:
        """Calculate completion cost and update metrics with running total.

        Calculate the cost of a completion response based on the model. Local models are treated as free.
        Add the current cost into total cost in metrics.

        Args:
            response: A response from a model invocation.

        Returns:
            number: The cost of the response.
        """
        if not self.cost_metric_supported:
            return 0.0

        extra_kwargs = {}
        if (
            self.config.input_cost_per_token is not None
            and self.config.output_cost_per_token is not None
        ):
            cost_per_token = CostPerToken(
                input_cost_per_token=self.config.input_cost_per_token,
                output_cost_per_token=self.config.output_cost_per_token,
            )
            logger.debug(f'Using custom cost per token: {cost_per_token}')
            extra_kwargs['custom_cost_per_token'] = cost_per_token

        # try directly get response_cost from response
        _hidden_params = getattr(response, '_hidden_params', {})
        cost = _hidden_params.get('additional_headers', {}).get(
            'llm_provider-x-litellm-response-cost', None
        )
        if cost is not None:
            cost = float(cost)
            logger.debug(f'Got response_cost from response: {cost}')

        try:
            if cost is None:
                try:
                    cost = litellm_completion_cost(
                        completion_response=response, **extra_kwargs
                    )
                except Exception as e:
                    logger.error(f'Error getting cost from litellm: {e}')

            if cost is None:
                _model_name = '/'.join(self.config.model.split('/')[1:])
                cost = litellm_completion_cost(
                    completion_response=response, model=_model_name, **extra_kwargs
                )
                logger.debug(
                    f'Using fallback model name {_model_name} to get cost: {cost}'
                )
            self.metrics.add_cost(cost)
            return cost
        except Exception:
            self.cost_metric_supported = False
            logger.debug('Cost calculation not supported for this model.')
        return 0.0

    def __str__(self):
        if self.config.api_version:
            return f'LLM(model={self.config.model}, api_version={self.config.api_version}, base_url={self.config.base_url})'
        elif self.config.base_url:
            return f'LLM(model={self.config.model}, base_url={self.config.base_url})'
        return f'LLM(model={self.config.model})'

    def __repr__(self):
        return str(self)

    def reset(self) -> None:
        self.metrics.reset()

    def format_messages_for_llm(self, messages: Message | list[Message]) -> list[dict]:
        if isinstance(messages, Message):
            messages = [messages]

        # set flags to know how to serialize the messages
        for message in messages:
            message.cache_enabled = self.is_caching_prompt_active()
            message.vision_enabled = self.vision_is_active()
            message.function_calling_enabled = self.is_function_calling_active()
            if 'deepseek' in self.config.model:
                message.force_string_serializer = True

        # let pydantic handle the serialization
        return [message.model_dump() for message in messages]
'''
## openhands/core/config/llm_config.py:-
'''
from __future__ import annotations

import os
from typing import Any

from pydantic import BaseModel, Field, SecretStr, ValidationError

from openhands.core.logger import LOG_DIR
from openhands.core.logger import openhands_logger as logger


class LLMConfig(BaseModel):
    """Configuration for the LLM model.

    Attributes:
        model: The model to use.
        api_key: The API key to use.
        base_url: The base URL for the API. This is necessary for local LLMs.
        api_version: The version of the API.
        aws_access_key_id: The AWS access key ID.
        aws_secret_access_key: The AWS secret access key.
        aws_region_name: The AWS region name.
        num_retries: The number of retries to attempt.
        retry_multiplier: The multiplier for the exponential backoff.
        retry_min_wait: The minimum time to wait between retries, in seconds. This is exponential backoff minimum. For models with very low limits, this can be set to 15-20.
        retry_max_wait: The maximum time to wait between retries, in seconds. This is exponential backoff maximum.
        timeout: The timeout for the API.
        max_message_chars: The approximate max number of characters in the content of an event included in the prompt to the LLM. Larger observations are truncated.
        temperature: The temperature for the API.
        top_p: The top p for the API.
        custom_llm_provider: The custom LLM provider to use. This is undocumented in openhands, and normally not used. It is documented on the litellm side.
        max_input_tokens: The maximum number of input tokens. Note that this is currently unused, and the value at runtime is actually the total tokens in OpenAI (e.g. 128,000 tokens for GPT-4).
        max_output_tokens: The maximum number of output tokens. This is sent to the LLM.
        input_cost_per_token: The cost per input token. This will available in logs for the user to check.
        output_cost_per_token: The cost per output token. This will available in logs for the user to check.
        ollama_base_url: The base URL for the OLLAMA API.
        drop_params: Drop any unmapped (unsupported) params without causing an exception.
        modify_params: Modify params allows litellm to do transformations like adding a default message, when a message is empty.
        disable_vision: If model is vision capable, this option allows to disable image processing (useful for cost reduction).
        caching_prompt: Use the prompt caching feature if provided by the LLM and supported by the provider.
        log_completions: Whether to log LLM completions to the state.
        log_completions_folder: The folder to log LLM completions to. Required if log_completions is True.
        custom_tokenizer: A custom tokenizer to use for token counting.
        native_tool_calling: Whether to use native tool calling if supported by the model. Can be True, False, or not set.
        reasoning_effort: The effort to put into reasoning. This is a string that can be one of 'low', 'medium', 'high', 'minimal', or 'none'. Can apply to all reasoning models.
        verbosity: The verbosity level for GPT-5 models. Can be 'low', 'medium', or 'high'. Controls the length and detail of model responses.
        seed: The seed to use for the LLM.
    """

    model: str = Field(default='gemini/gemini-2.5-pro')
    api_key: SecretStr | None = Field(default=None)
    base_url: str | None = Field(default=None)
    api_version: str | None = Field(default=None)
    aws_access_key_id: SecretStr | None = Field(default=None)
    aws_secret_access_key: SecretStr | None = Field(default=None)
    aws_region_name: str | None = Field(default=None)
    openrouter_site_url: str = Field(default='https://docs.all-hands.dev/')
    openrouter_app_name: str = Field(default='OpenHands')
    # total wait time: 5 + 10 + 20 + 30 = 65 seconds
    num_retries: int = Field(default=4)
    retry_multiplier: float = Field(default=2)
    retry_min_wait: int = Field(default=5)
    retry_max_wait: int = Field(default=30)
    timeout: int | None = Field(default=None)
    max_message_chars: int = Field(
        default=100_000
    )  # maximum number of characters in an observation's content when sent to the llm
    temperature: float = Field(default=0.0)
    top_p: float = Field(default=1.0)
    custom_llm_provider: str | None = Field(default=None)
    max_input_tokens: int | None = Field(default=None)
    max_output_tokens: int | None = Field(default=None)
    input_cost_per_token: float | None = Field(default=None)
    output_cost_per_token: float | None = Field(default=None)
    ollama_base_url: str | None = Field(default=None)
    # This setting can be sent in each call to litellm
    drop_params: bool = Field(default=True)
    # Note: this setting is actually global, unlike drop_params
    modify_params: bool = Field(default=True)
    disable_vision: bool | None = Field(default=None)
    caching_prompt: bool = Field(default=True)
    log_completions: bool = Field(default=False)
    log_completions_folder: str = Field(default=os.path.join(LOG_DIR, 'completions'))
    custom_tokenizer: str | None = Field(default=None)
    native_tool_calling: bool | None = Field(default=None)
    reasoning_effort: str | None = Field(default=None)
    verbosity: str | None = Field(default=None)  # New field for GPT-5 verbosity
    seed: int | None = Field(default=None)
    
    model_config = {'extra': 'forbid'}

    @classmethod
    def from_toml_section(cls, data: dict) -> dict[str, LLMConfig]:
        """
        Create a mapping of LLMConfig instances from a toml dictionary representing the [llm] section.

        The default configuration is built from all non-dict keys in data.
        Then, each key with a dict value (e.g. [llm.random_name]) is treated as a custom LLM configuration,
        and its values override the default configuration.

        Example:
        Apply generic LLM config with custom LLM overrides, e.g.
            [llm]
            model=...
            num_retries = 5
            [llm.claude]
            model="claude-3-5-sonnet"
        results in num_retries APPLIED to claude-3-5-sonnet.

        Returns:
            dict[str, LLMConfig]: A mapping where the key "llm" corresponds to the default configuration
            and additional keys represent custom configurations.
        """

        # Initialize the result mapping
        llm_mapping: dict[str, LLMConfig] = {}

        # Extract base config data (non-dict values)
        base_data = {}
        custom_sections: dict[str, dict] = {}
        for key, value in data.items():
            if isinstance(value, dict):
                custom_sections[key] = value
            else:
                base_data[key] = value

        # Try to create the base config
        try:
            base_config = cls.model_validate(base_data)
            llm_mapping['llm'] = base_config
        except ValidationError:
            logger.warning(
                'Cannot parse [llm] config from toml. Continuing with defaults.'
            )
            # If base config fails, create a default one
            base_config = cls()
            # Still add it to the mapping
            llm_mapping['llm'] = base_config

        # Process each custom section independently
        for name, overrides in custom_sections.items():
            try:
                # Merge base config with overrides
                merged = {**base_config.model_dump(), **overrides}
                custom_config = cls.model_validate(merged)
                llm_mapping[name] = custom_config
            except ValidationError:
                logger.warning(
                    f'Cannot parse [{name}] config from toml. This section will be skipped.'
                )
                # Skip this custom section but continue with others
                continue

        return llm_mapping

    def model_post_init(self, __context: Any):
        """Post-initialization hook to assign OpenRouter-related variables to environment variables.

        This ensures that these values are accessible to litellm at runtime.
        """
        super().model_post_init(__context)

        # Assign OpenRouter-specific variables to environment variables
        if self.openrouter_site_url:
            os.environ['OR_SITE_URL'] = self.openrouter_site_url
        if self.openrouter_app_name:
            os.environ['OR_APP_NAME'] = self.openrouter_app_name

        
         # Set reasoning_effort to 'high' by default for non-Gemini models
        # Gemini models use optimized thinking budget when reasoning_effort is None
        logger.debug(
            f'Setting reasoning_effort for model {self.model} with reasoning_effort {self.reasoning_effort}'
        )
        if self.reasoning_effort is None and 'gemini/gemini-2.5-pro' not in self.model:
            self.reasoning_effort = 'high'
        
        # Assign an API version for Azure models
        # While it doesn't seem required, the format supported by the API without version seems old and will likely break.
        # Azure issue: https://github.com/All-Hands-AI/OpenHands/issues/6777
        if self.model.startswith('azure') and self.api_version is None:
            self.api_version = '2024-08-01-preview'
'''