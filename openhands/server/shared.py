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
# GPT-5 models removed per user request
# gpt_5 = openai_model = LLMConfig(
#     model="gpt-5",
#     api_key=SecretStr(os.environ.get("OPENAI_API_KEY", "")),
#     temperature=1.0,
#     reasoning_effort='high',
#     native_tool_calling=True,
# )
# gpt_5_mini = openai_model = LLMConfig(
#     model="gpt-5-mini-2025-08-07",
#     api_key=SecretStr(os.environ.get("OPENAI_API_KEY", "")),
#     temperature=1.0,
#     reasoning_effort='high',
#     verbosity='high', 
# )
# gpt_5_nano = openai_model = LLMConfig(
#     model="gpt-5-nano-2025-08-07",
#     api_key=SecretStr(os.environ.get("OPENAI_API_KEY", "")),
#     temperature=1.0,
#     reasoning_effort='high',
#     verbosity='high',  
# )
# Azure OpenAI o4-mini configuration
azure_o4_mini = LLMConfig(
    model="azure/o4-mini",
    api_key=SecretStr(os.environ.get("AZURE_OPENAI_API_KEY", "")),
    base_url="https://kooder.openai.azure.com/",
    api_version="2025-01-01-preview",
    temperature=1.0,
    reasoning_effort='high',
)

# kimi_k2_model = LLMConfig(
#     model="moonshot/kimi-k2-0711-preview",
#     api_key=SecretStr(os.environ.get("KIMI_API_KEY", "")),
#     base_url="https://api.moonshot.ai/v1",
#     temperature=1.0,
#     reasoning_effort='high',
# )

# qwen_model = LLMConfig(
#     model="dashscope/qwen3-coder-plus-2025-07-22",
#     api_key=SecretStr(os.environ.get("QWEN_API_KEY", "")),
#     temperature=1.0,
#     base_url="https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
# )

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
config.llms["llm1"] = llm1  # VertixAI (Google)
config.llms["llm2"] = llm2  # VertixAI (Google)
config.llms["draft_editor"] = draft_editor  # VertixAI (Google)
config.llms["sm_llm"] = sm_llm  # VertixAI (Google)
config.llms["anthropic_model"] = anthropic_model  # Anthropic
config.llms["openai_model"] = openai_model  # OpenAI
config.llms["bedrock_model"] = bedrock_model  # Anthropic via AWS
config.llms["azure_o4_mini"] = azure_o4_mini  # OpenAI via Azure
# config.llms["kimi_k2_model"] = kimi_k2_model  # Disabled - Moonshot
# config.llms["qwen_model"] = qwen_model  # Disabled - Qwen
# GPT-5 models removed per user request
# config.llms["gpt_5"] = gpt_5  # OpenAI GPT-5
# config.llms["gpt_5_mini"] = gpt_5_mini  # OpenAI GPT-5 Mini
# config.llms["gpt_5_nano"] = gpt_5_nano  # OpenAI GPT-5 Nano
config.llms["conversation_title_llm"] = conversation_title_llm  # VertixAI (Google)

# Configure agent configs to use specific LLMs
agent2_config = AgentConfig(
                llm_config="openai_model",
                condenser=attention_condenser_premium,
                )
agent3_config = AgentConfig(llm_config="openai_model")

code_seeker_executor_config = AgentConfig(
    llm_config= "openai_model",
    system_prompt_filename='system_prompt.j2',
    enable_prompt_extensions=False,
    enable_history_truncation= True,
)
operator_executor_config = AgentConfig(
    llm_config= "openai_model",
    enable_prompt_extensions=False,
)# Set these agent configs
config.agents["KooderAgent"] = agent2_config
config.agents["ExecutorAgent"] = agent2_config
config.agents["CodeSeekerAgent"] = code_seeker_executor_config
config.agents["Operator"] = operator_executor_config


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
    "http://localhost:3000",
    "http://localhost:3001",
    "http://*.localhost:3001",
    "http://*.localhost:3000",
    "http://127.0.0.1:3000",
]

# Create Socket.IO server with proper configuration
logger.debug(f"Initializing Socket.IO server with allowed origins: {allowed_origins}")
sio = socketio.AsyncServer(
    async_mode='asgi',
    # during debugging it's fine to open this up; you can revert to a list later
    cors_allowed_origins="*",
    cors_credentials=True,
    logger=True,
    engineio_logger=True,
    ping_timeout=60,   # was 25
    ping_interval=25,  # was 15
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