I have the system that was run only one agent and only one EventStream for this agent and now I asked LLM to adjust this to make two agent with two eventstream for example at the begging with only Kooder agent and its eventsteam, Now there are two agents Kooder and executor and Eventstream for kooder and Eventstream for Executor.

Now I have many issues,
First Issue now I don't see the new conversation in the conversations I don't know why I'll give you picture to show you I only see two conversations from the old setup(Only one agent)(this mean everything is working and the new conversation opens but its not in the conversation list), For this reason I'll give you backend file to inspect the problem i'll not give you the backend because I didn't adjust them to run two agents


My Opinon:-
'''
I think the problem happened when I added a agent and the location file adjusted to serve many agents. For this reason you must look at stream.py and location.py and file_conversation_store.py and standalone_conversation.py origainl and adjusted to detect the source of the problem
'''

Instructions:-
1. If anyfile is missing or reqired ask me the file before you start to adjust the files to see the big picture.
2. I gave you the current file and if you need any files before adjustments to see it give me its name.

Logs:-
'''
05:06:16 - openhands:INFO: server_config.py:76 - No specific config class specified. Using default ServerConfig.
05:06:16 - openhands:INFO: server_config.py:89 - Running in mode: AppMode.SAAS
05:06:16 - openhands:INFO: server_config.py:90 - Loaded server config: ServerConfig
05:06:16 - openhands:INFO: shared.py:79 - Using Redis client manager: master.kr-redis.05uotg.use1.cache.amazonaws.com:6379
05:06:16 - openhands:INFO: shared.py:87 - Successfully created Redis client manager
Server initialized for asgi.
INFO:engineio.server:Server initialized for asgi.
05:06:16 - openhands:INFO: server_config.py:76 - No specific config class specified. Using default ServerConfig.
05:06:16 - openhands:INFO: server_config.py:89 - Running in mode: AppMode.SAAS
05:06:16 - openhands:INFO: server_config.py:90 - Loaded server config: ServerConfig
05:06:16 - openhands:INFO: shared.py:79 - Using Redis client manager: master.kr-redis.05uotg.use1.cache.amazonaws.com:6379
05:06:16 - openhands:INFO: shared.py:87 - Successfully created Redis client manager
Server initialized for asgi.
INFO:engineio.server:Server initialized for asgi.
05:06:17 - openhands:INFO: server_config.py:76 - No specific config class specified. Using default ServerConfig.
05:06:17 - openhands:INFO: server_config.py:89 - Running in mode: AppMode.SAAS
05:06:17 - openhands:INFO: server_config.py:90 - Loaded server config: ServerConfig
05:06:17 - openhands:INFO: server_config.py:76 - No specific config class specified. Using default ServerConfig.
05:06:17 - openhands:INFO: server_config.py:89 - Running in mode: AppMode.SAAS
05:06:17 - openhands:INFO: server_config.py:90 - Loaded server config: ServerConfig
05:06:17 - openhands:INFO: shared.py:79 - Using Redis client manager: master.kr-redis.05uotg.use1.cache.amazonaws.com:6379
05:06:17 - openhands:INFO: shared.py:87 - Successfully created Redis client manager
Server initialized for asgi.
INFO:engineio.server:Server initialized for asgi.
05:06:17 - openhands:INFO: shared.py:79 - Using Redis client manager: master.kr-redis.05uotg.use1.cache.amazonaws.com:6379
05:06:17 - openhands:INFO: shared.py:87 - Successfully created Redis client manager
05:06:25 - openhands:INFO: manage_conversations.py:450 - Initializing new conversation
05:06:25 - openhands:INFO: manage_conversations.py:144 - Creating conversation
05:06:26 - openhands:INFO: manage_conversations.py:268 - CREATE | sid=7c8527f77630465eb4b0b02656c824a4 user_id=aa756de0-2da6-410c-88bb-b8df870b26c5
05:06:26 - openhands:INFO: manage_conversations.py:284 - New conversation ID: 7c8527f77630465eb4b0b02656c824a4
05:06:26 - openhands:INFO: manage_conversations.py:312 - Saving metadata for conversation 7c8527f77630465eb4b0b02656c824a4
05:06:26 - openhands:INFO: manage_conversations.py:343 - Starting agent loop for conversation 7c8527f77630465eb4b0b02656c824a4
05:06:27 - openhands:INFO: stream.py:394 - Subscribed server/server-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:27 - openhands:INFO: stream.py:394 - Subscribed server/server-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
05:06:27 - openhands:INFO: stream.py:394 - Subscribed server/updated_at_callback_id to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:27 - openhands:INFO: manage_conversations.py:395 - Finished initializing conversation 7c8527f77630465eb4b0b02656c824a4
05:06:27 - openhands:INFO: session.py:155 - Using LLM gemini/gemini-2.5-pro-preview-06-05 for KooderAgent and ExecutorAgent
05:06:27 - openhands:INFO: executor_agent.py:56 - TOOLS loaded for ExecutorAgent: execute_bash, finish, edit_file
05:06:27 - openhands:INFO: executor_agent.py:59 - Rollllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllle of the agent is FullStack_Executor.
05:06:27 - openhands:INFO: agent_session.py:122 - 🔍kooder_debugging: AgentSession.start() initiated for sid=7c8527f77630465eb4b0b02656c824a4
05:06:27 - openhands:INFO: agent_session.py:130 - 🔍kooder_debugging: Created 2 event streams
05:06:27 - openhands:INFO: agent_session.py:139 - 🔍kooder_debugging: Starting runtime creation...
05:06:27 - openhands:INFO: action_execution_client.py:123 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ called for sid=7c8527f77630465eb4b0b02656c824a4
05:06:27 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:27 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:06:27 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
05:06:27 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
05:06:27 - openhands:INFO: action_execution_client.py:141 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ completed
05:06:29 - openhands:INFO: action_execution_client.py:123 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ called for sid=7c8527f77630465eb4b0b02656c824a4
05:06:29 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:29 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:06:29 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
05:06:29 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
05:06:29 - openhands:INFO: action_execution_client.py:141 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ completed
q900FtZqTFJMUBp6AAAB is entering room room:7c8527f77630465eb4b0b02656c824a4 [/]
INFO:socketio.server:q900FtZqTFJMUBp6AAAB is entering room room:7c8527f77630465eb4b0b02656c824a4 [/]
05:06:29 - openhands:INFO: stream.py:394 - Subscribed server/server-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:29 - openhands:INFO: stream.py:394 - Subscribed server/server-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
05:06:29 - openhands:INFO: stream.py:394 - Subscribed server/updated_at_callback_id to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:29 - openhands:INFO: action_execution_client.py:181 - 🔍 RUNTIME_DEBUG: check_if_alive called
05:06:29 - openhands:INFO: action_execution_client.py:166 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://host.docker.internal:37049/alive
05:06:29 - openhands:INFO: action_execution_client.py:172 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
05:06:30 - openhands:INFO: session.py:155 - Using LLM gemini/gemini-2.5-pro-preview-06-05 for KooderAgent and ExecutorAgent
05:06:30 - openhands:INFO: executor_agent.py:56 - TOOLS loaded for ExecutorAgent: execute_bash, finish, edit_file
05:06:30 - openhands:INFO: executor_agent.py:59 - Rollllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllle of the agent is FullStack_Executor.
05:06:30 - openhands:INFO: agent_session.py:122 - 🔍kooder_debugging: AgentSession.start() initiated for sid=7c8527f77630465eb4b0b02656c824a4
05:06:30 - openhands:INFO: agent_session.py:130 - 🔍kooder_debugging: Created 2 event streams
05:06:30 - openhands:INFO: agent_session.py:139 - 🔍kooder_debugging: Starting runtime creation...
05:06:30 - openhands:INFO: action_execution_client.py:123 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ called for sid=7c8527f77630465eb4b0b02656c824a4
05:06:30 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:30 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:06:30 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
05:06:30 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
05:06:30 - openhands:INFO: action_execution_client.py:141 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ completed
emitting event "oh_event" to room:7c8527f77630465eb4b0b02656c824a4 [/]
INFO:socketio.server:emitting event "oh_event" to room:7c8527f77630465eb4b0b02656c824a4 [/]
05:06:30 - openhands:INFO: action_execution_client.py:181 - 🔍 RUNTIME_DEBUG: check_if_alive called
05:06:30 - openhands:INFO: action_execution_client.py:166 - 🔍 RUNTIME_DEBUG: _send_action_server_request GET http://host.docker.internal:37049/alive
05:06:30 - openhands:INFO: action_execution_client.py:172 - 🔍 RUNTIME_DEBUG: _send_action_server_request failed: ConnectError: [Errno 111] Connection refused
0Xu6DP0Tw
05:06:42 - openhands:INFO: agent_session.py:153 - 🔍kooder_debugging: Runtime creation finished in 12.205s, connected=True
05:06:42 - openhands:INFO: agent_session.py:154 - [Performance] Runtime initialization finished in 12.205 seconds
05:06:42 - openhands:INFO: agent_session.py:162 - 🔍kooder_debugging: Starting memory creation...
05:06:42 - openhands:INFO: agent_session.py:173 - 🔍kooder_debugging: Starting controller creation...
05:06:42 - openhands:INFO: state.py:146 - No state file found for session 7c8527f77630465eb4b0b02656c824a4. A new state will be created.
05:06:42 - openhands:INFO: agent_session.py:482 - No global state file found for session 7c8527f77630465eb4b0b02656c824a4. KooderAgent will start with a fresh state.
05:06:42 - openhands:INFO: agent_session.py:217 - 🔍kooder_debugging: Planner controller task created in 0.000s
05:06:42 - openhands:INFO: agent_session.py:218 - 🔍kooder_debugging: Executor controller task created in 0.000s
05:06:42 - openhands:INFO: agent_session.py:222 - 🔍kooder_debugging: Waiting for memory and controllers to complete...
05:06:42 - openhands:INFO: stream.py:394 - Subscribed memory/memory-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:42 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: KooderAgent with callback_id: memory-KooderAgent
05:06:42 - openhands:INFO: stream.py:394 - Subscribed memory/memory-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
05:06:42 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: ExecutorAgent with callback_id: memory-ExecutorAgent
05:06:42 - openhands:INFO: base.py:499 - [runtime 7c8527f77630465eb4b0b02656c824a4] Selected repo: None, loading microagents from /workspace/.openhands/microagents (inside runtime)
05:06:42 - openhands:INFO: stream.py:394 - Subscribed agent_controller/7c8527f77630465eb4b0b02656c824a4-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
emitting event "oh_event" to room:7c8527f77630465eb4b0b02656c824a4 [/]
INFO:socketio.server:emitting event "oh_event" to room:7c8527f77630465eb4b0b02656c824a4 [/]
05:06:42 - openhands:INFO: action_execution_client.py:412 - 🔍 RUNTIME_DEBUG: read called
0Xu6DP0TwxIptfFZAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
INFO:engineio.server:0Xu6DP0TwxIptfFZAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
05:06:42 - openhands:INFO: stream.py:394 - Subscribed agent_controller/7c8527f77630465eb4b0b02656c824a4-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
05:06:42 - openhands:INFO: agent_controller.py:161 - AgentController 7c8527f77630465eb4b0b02656c824a4-KooderAgent for agent KooderAgent subscribed to its event stream KooderAgent
05:06:42 - openhands:INFO: action_execution_client.py:326 - 🔍 RUNTIME_DEBUG: send_action_for_execution called for ActionType.READ
05:06:42 - openhands:INFO: agent_controller.py:161 - AgentController 7c8527f77630465eb4b0b02656c824a4-ExecutorAgent for agent ExecutorAgent subscribed to its event stream ExecutorAgent
05:06:42 - openhands:INFO: action_execution_client.py:379 - 🔍 RUNTIME_DEBUG: Sending HTTP request to action execution server
05:06:42 - openhands:INFO: agent_session.py:442 - Created controller (7c8527f77630465eb4b0b02656c824a4-ExecutorAgent) for agent: ExecutorAgent using its event stream (agent: ExecutorAgent)
05:06:42 - openhands:INFO: action_execution_client.py:166 - 🔍 RUNTIME_DEBUG: _send_action_server_request POST http://host.docker.internal:37049/execute_action
05:06:42 - openhands:INFO: agent_session.py:442 - Created controller (7c8527f77630465eb4b0b02656c824a4-KooderAgent) for agent: KooderAgent using its event stream (agent: KooderAgent)
05:06:42 - openhands:INFO: action_execution_client.py:169 - 🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: 200
05:06:42 - openhands:INFO: memory.py:240 - Loading user workspace microagents: []
05:06:42 - openhands:INFO: agent_session.py:468 - Created memory instance listening to event streams for agents: ['KooderAgent', 'ExecutorAgent']
05:06:42 - openhands:INFO: agent_session.py:235 - 🔍kooder_debugging: Memory creation completed in 0.626s
05:06:42 - openhands:INFO: agent_session.py:236 - 🔍kooder_debugging: Controllers creation completed in 0.624s
05:06:42 - openhands:INFO: agent_session.py:237 - 🔍kooder_debugging: Async gather completed in 0.308s
05:06:42 - openhands:INFO: agent_session.py:239 - [Performance] Controllers & Memory ready in 0.624 seconds
05:06:42 - openhands:INFO: agent_session.py:252 - 🔍kooder_debugging: All components initialized successfully
05:06:43 - openhands:INFO: agent_session.py:279 - 🔍kooder_debugging: Set planner to awaiting user input
05:06:43 - openhands:INFO: agent_session.py:282 - 🔍kooder_debugging: Initial message handling completed in 0.201s
05:06:43 - openhands:INFO: agent_session.py:292 - 🔍kooder_debugging: AgentSession.start() COMPLETE | success=True | total=13.043s
05:06:43 - openhands:INFO: agent_session.py:293 - [Performance] AgentSession start complete | success=True | total=13.043 seconds
emitting event "oh_event" to room:7c8527f77630465eb4b0b02656c824a4 [/]
INFO:socketio.server:emitting event "oh_event" to room:7c8527f77630465eb4b0b02656c824a4 [/]
05:06:43 - openhands:INFO: manage_conversations.py:663 - Auto-generating title for conversation 7c8527f77630465eb4b0b02656c824a4
05:06:43 - openhands:INFO: agent_controller.py:871 - [Agent Controller 7c8527f77630465eb4b0b02656c824a4-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.LOADING to AgentState.AWAITING_USER_INPUT
05:06:43 - openhands:INFO: agent_session.py:153 - 🔍kooder_debugging: Runtime creation finished in 16.082s, connected=True
05:06:43 - openhands:INFO: agent_session.py:154 - [Performance] Runtime initialization finished in 16.082 seconds
05:06:43 - openhands:INFO: agent_session.py:162 - 🔍kooder_debugging: Starting memory creation...
05:06:43 - openhands:INFO: agent_session.py:173 - 🔍kooder_debugging: Starting controller creation...
05:06:43 - openhands:INFO: state.py:146 - No state file found for session 7c8527f77630465eb4b0b02656c824a4. A new state will be created.
05:06:43 - openhands:INFO: agent_session.py:482 - No global state file found for session 7c8527f77630465eb4b0b02656c824a4. KooderAgent will start with a fresh state.
05:06:43 - openhands:INFO: agent_session.py:217 - 🔍kooder_debugging: Planner controller task created in 0.000s
05:06:43 - openhands:INFO: agent_session.py:218 - 🔍kooder_debugging: Executor controller task created in 0.000s
05:06:43 - openhands:INFO: agent_session.py:222 - 🔍kooder_debugging: Waiting for memory and controllers to complete...
05:06:43 - openhands:INFO: stream.py:394 - Subscribed memory/memory-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:43 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: KooderAgent with callback_id: memory-KooderAgent
05:06:43 - openhands:INFO: stream.py:394 - Subscribed memory/memory-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
05:06:43 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: ExecutorAgent with callback_id: memory-ExecutorAgent
05:06:43 - openhands:INFO: base.py:499 - [runtime 7c8527f77630465eb4b0b02656c824a4] Selected repo: None, loading microagents from /workspace/.openhands/microagents (inside runtime)
emitting event "oh_event" to room:7c8527f77630465eb4b0b02656c824a4 [/]
05:06:43 - openhands:INFO: stream.py:394 - Subscribed agent_controller/7c8527f77630465eb4b0b02656c824a4-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
INFO:socketio.server:emitting event "oh_event" to room:7c8527f77630465eb4b0b02656c824a4 [/]
05:06:43 - openhands:INFO: stream.py:394 - Subscribed agent_controller/7c8527f77630465eb4b0b02656c824a4-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
05:06:48 - openhands:INFO: function_calling.py:263 - 🔍plan_debugging: response_to_actions created 1 actions total: ['MessageAction']
05:06:48 - openhands:INFO: kooder_agent.py:129 - 🔍plan_debugging: LLM response parsed into 1 actions: ['MessageAction']
05:06:48 - openhands:INFO: kooder_agent.py:154 - 🔍plan_debugging: Appending to pending_actions: MessageAction
05:06:50 - openhands:INFO: action_execution_client.py:123 - 🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ called for sid=7c8527f77630465eb4b0b02656c824a4
05:06:50 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=KooderAgent
05:06:50 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:06:50 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=7c8527f77630465eb4b0b02656c824a4, agent=ExecutorAgent
INFO:     172.18.0.1:36156 - "GET /api/conversations/7c8527f77630465eb4b0b02656c824a4/list-files HTTP/1.1" 200 OK
INFO:     172.18.0.1:36144 - "GET /api/conversations?limit=9 HTTP/1.1" 200 OK
'''

<files>
### openhands\controller\state\state.py:-
'''
import base64
import os
import pickle
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

import openhands
from openhands.controller.state.task import RootTask
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema import AgentState
from openhands.events.action import (
    MessageAction,
)
from openhands.events.action.agent import AgentFinishAction
from openhands.events.event import Event, EventSource
from openhands.llm.metrics import Metrics
from openhands.storage.files import FileStore
from openhands.storage.locations import get_conversation_agent_state_filename


class TrafficControlState(str, Enum):
    # default state, no rate limiting
    NORMAL = 'normal'

    # task paused due to traffic control
    THROTTLING = 'throttling'

    # traffic control is temporarily paused
    PAUSED = 'paused'


RESUMABLE_STATES = [
    AgentState.RUNNING,
    AgentState.PAUSED,
    AgentState.AWAITING_USER_INPUT,
    AgentState.FINISHED,
]


@dataclass
class State:
    """
    Represents the running state of an agent in the OpenHands system, saving data of its operation and memory.

    - Multi-agent/delegate state:
      - store the task (conversation between the agent and the user)
      - the subtask (conversation between an agent and the user or another agent)
      - global and local iterations
      - delegate levels for multi-agent interactions
      - almost stuck state

    - Running state of an agent:
      - current agent state (e.g., LOADING, RUNNING, PAUSED)
      - traffic control state for rate limiting
      - confirmation mode
      - the last error encountered

    - Data for saving and restoring the agent:
      - save to and restore from a session
      - serialize with pickle and base64

    - Save / restore data about message history
      - start and end IDs for events in agent's history
      - summaries and delegate summaries

    - Metrics:
      - global metrics for the current task
      - local metrics for the current subtask

    - Extra data:
      - additional task-specific data
    """

    root_task: RootTask = field(default_factory=RootTask)
    session_id: str = '' # This will be the unique controller_id (e.g. session_id-AgentName)
    agent_name: str = "" # Name of the agent this state belongs to
    # global iteration for the current task
    iteration: int = 0
    # local iteration for the current subtask
    local_iteration: int = 0
    # max number of iterations for the current task
    max_iterations: int = 100
    confirmation_mode: bool = False
    history: list[Event] = field(default_factory=list)
    inputs: dict = field(default_factory=dict)
    outputs: dict = field(default_factory=dict)
    agent_state: AgentState = AgentState.LOADING
    resume_state: AgentState | None = None
    traffic_control_state: TrafficControlState = TrafficControlState.NORMAL
    # global metrics for the current task
    metrics: Metrics = field(default_factory=Metrics)
    # local metrics for the current subtask
    local_metrics: Metrics = field(default_factory=Metrics)
    # root agent has level 0, and every delegate increases the level by one
    delegate_level: int = 0
    # start_id and end_id track the range of events in history
    start_id: int = -1
    end_id: int = -1
    # truncation_id tracks where to load history after context window truncation
    truncation_id: int = -1

    delegates: dict[tuple[int, int], tuple[str, str]] = field(default_factory=dict) # For original sub-delegation
    delegated_by_agent_name: str | None = None # For new inter-agent delegation: stores name of agent who delegated TO this agent
    # NOTE: This will never be used by the controller, but it can be used by different
    # evaluation tasks to store extra data needed to track the progress/state of the task.
    extra_data: dict[str, Any] = field(default_factory=dict)
    last_error: str = ''

    def save_to_session(self, sid: str, file_store: FileStore, user_id: str | None):
        # For Phase 2, state is still saved per-session (sid), not per-agent-controller yet.
        # If agent-specific state files are needed, sid here would need to be the unique controller_id
        # or a new function like get_controller_specific_state_filename(controller_id, user_id)
        pickled = pickle.dumps(self)
        logger.debug(f'Saving state for agent {self.agent_name} in session {sid}, state: {self.agent_state}')
        encoded = base64.b64encode(pickled).decode('utf-8')
        try:
            # Currently uses session_id (original sid) for path. If state becomes controller-specific,
            # this pathing (and restore) needs to use the controller's unique ID.
            # For now, assumes one state file per session, primarily for the Planner.
            file_store.write(
                get_conversation_agent_state_filename(sid, user_id), encoded
            )
        except Exception as e:
            logger.error(f'Failed to save state for agent {self.agent_name} in session {sid}: {e}')
            raise e

    @staticmethod
    def restore_from_session(
        sid: str, file_store: FileStore, user_id: str | None
    ) -> 'State':
        """
        Restores the state from the previously saved session.
        """

        state: State
        try:
            # Pathing currently uses session_id. See note in save_to_session.
            encoded = file_store.read(
                get_conversation_agent_state_filename(sid, user_id)
            )
            pickled = base64.b64decode(encoded)
            state = pickle.loads(pickled)
            logger.info(f"State restored for session {sid}. Agent name in state: {state.agent_name if hasattr(state, 'agent_name') else 'N/A'}")
        except FileNotFoundError:
            logger.info(f'No state file found for session {sid}. A new state will be created.')
            # This should not re-raise FileNotFoundError if it's okay for state to be missing.
            # The caller (AgentSession._maybe_restore_state) handles this gracefully.
            raise # Re-raise so caller knows it wasn't found
        except Exception as e:
            logger.error(f'Could not restore state from session {sid}: {e}', exc_info=True)
            raise e

        # update state
        if state.agent_state in RESUMABLE_STATES:
            state.resume_state = state.agent_state
        else:
            state.resume_state = None

        # first state after restore
        state.agent_state = AgentState.LOADING
        return state

    def __getstate__(self):
        # don't pickle history, it will be restored from the event stream
        state = self.__dict__.copy()
        state['history'] = []
        return state

    def __setstate__(self, state):
        self.__dict__.update(state)

        # make sure we always have the attribute history
        if not hasattr(self, 'history'):
            self.history = []
        if not hasattr(self, 'agent_name'): self.agent_name = "" # ensure new field exists
        if not hasattr(self, 'delegated_by_agent_name'): self.delegated_by_agent_name = None # ensure new field exists


    def get_current_user_intent(self) -> tuple[str | None, list[str] | None]:
        """Returns the latest user message and image(if provided) that appears after a FinishAction, or the first (the task) if nothing was finished yet."""
        last_user_message = None
        last_user_message_image_urls: list[str] | None = []
        for event in reversed(self.history):
            if isinstance(event, MessageAction) and event.source == 'user':
                last_user_message = event.content
                last_user_message_image_urls = event.image_urls # May be None
            elif isinstance(event, AgentFinishAction):
                if last_user_message is not None:
                    return last_user_message, last_user_message_image_urls

        return last_user_message, last_user_message_image_urls

    def get_last_agent_message(self) -> MessageAction | None:
        for event in reversed(self.history):
            if isinstance(event, MessageAction) and event.source == EventSource.AGENT:
                return event
        return None

    def get_last_user_message(self) -> MessageAction | None:
        for event in reversed(self.history):
            if isinstance(event, MessageAction) and event.source == EventSource.USER:
                return event
        return None
    
    def to_llm_metadata(self, agent_name: str | None = None) -> dict[str, Any]:
        """Returns the LLM metadata for the current state."""
        return {
            'session_id': self.session_id,
            'agent_name': agent_name,
        }
'''
### openhands/server/session/session.py:-
'''

import asyncio
import time
from copy import deepcopy
from logging import LoggerAdapter

from openhands.events.action.plan import PlanResponseAction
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
        # Session subscribes to the primary agent's (Planner) event stream for UI updates
        # agent_session.event_stream is an alias for agent_session.planner_event_stream
        self.agent_session.event_stream.subscribe(
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-KooderAgent"
        )
        # If server needs to react to Executor events for UI, subscribe here too:
        self.agent_session.executor_event_stream.subscribe(
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent"
        )

        # Copying this means that when we update variables they are not applied to the shared global configuration!
        self.config = deepcopy(config)
        self.loop = asyncio.get_event_loop()
        self.user_id = user_id

    async def close(self):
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
        planner_executor_llm = LLM(
            config=self.config.get_llm_config("llm2"),
            retry_listener=self._notify_on_llm_retry,
        )
        
        # Log the LLMs being used for transparency
        self.logger.info(f'Using LLM {planner_executor_llm.config.model} for KooderAgent and ExecutorAgent')

        # Agent configurations
        planner_agent_config = self.config.get_agent_config("KooderAgent")
        executor_agent_config = self.config.get_agent_config("ExecutorAgent")

        # Create condensers if needed
        if settings.enable_default_condenser:
            # Use the kooder LLM for condenser
            default_condenser_config = LLMSummarizingCondenserConfig(
                llm_config=default_llm_config.config, keep_first=3, max_size=40
            )
            self.logger.info(f'Enabling default condenser: {default_condenser_config}')
            planner_agent_config.condenser = default_condenser_config
            executor_agent_config.condenser = default_condenser_config

        # Instantiate Agents
        # The original code used Agent.get_cls("KooderAgent") and Agent.get_cls("KooderAgent")
        # We will assume "KooderAgent" is the primary planner role.
        # And "ExecutorAgent" is the new executor role.
        try:
            planner_agent_instance = Agent.get_cls("KooderAgent")(planner_executor_llm, planner_agent_config)
            executor_agent_instance = Agent.get_cls("ExecutorAgent")(planner_executor_llm, executor_agent_config)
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
        except Exception as e:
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

    async def dispatch(self, data: dict):
        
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

### openhands/server/session/agent_session.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/session/agent_session.py
#  * Action: REPLACE
#  * Changes: [Updated _create_controller to accept and pass other_agent_streams.
#  *           Modified start method to provide other_agent_streams when creating controllers.]
#  */
import asyncio
import time
from logging import LoggerAdapter
from types import MappingProxyType
from typing import Callable, cast, List, Optional, Dict

from openhands.controller import AgentController
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig, AppConfig, LLMConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema.agent import AgentState
from openhands.events.action import ChangeAgentStateAction, MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream 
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
    executor_event_stream: EventStream
    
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

        self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="KooderAgent")
        self.executor_event_stream = EventStream(sid, file_store, user_id, agent_name="ExecutorAgent")

        # Alias primary stream/controller for convenience and minimal changes to some existing logic
        self.event_stream = self.planner_event_stream 
        # self.controller will be aliased after planner_controller is created in start()

        self.loop = asyncio.get_event_loop() # Get loop in init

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
        if self.planner_controller or self.executor_controller or self.runtime:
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
        
        self.logger.info(f"🔍kooder_debugging: AgentSession.start() initiated for sid={self.sid}")
        
        finished_planner_setup = False
        finished_executor_setup = False
        runtime_connected = False
        
        # List of all event streams for shared components
        all_event_streams = [self.planner_event_stream, self.executor_event_stream]
        self.logger.info(f"🔍kooder_debugging: Created {len(all_event_streams)} event streams")

        try:
            # Security Analyzer might need to subscribe to multiple streams or a combined one.
            # For now, let's assume it's tied to the primary (planner) stream if it's used.
            # self._create_security_analyzer(config.security.security_analyzer, self.planner_event_stream)

            # Runtime creation timing
            t_runtime_start = time.perf_counter()
            self.logger.info(f"🔍kooder_debugging: Starting runtime creation...")
            
            # Runtime needs to listen to events from all agents that can issue commands.
            # The `agent` parameter here is for sandbox plugin configuration. Planner's plugins are used.
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                agent=planner_agent, 
                event_streams=all_event_streams, # Pass all streams
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
            )
            runtime_init_duration = time.perf_counter() - t_runtime_start
            self.logger.info(f"🔍kooder_debugging: Runtime creation finished in {runtime_init_duration:.3f}s, connected={runtime_connected}")
            self.logger.info(
                '[Performance] Runtime initialization finished in %.3f seconds',
                runtime_init_duration,
            )

            if runtime_connected and self.runtime:
                # Memory creation timing
                t_memory_start = time.perf_counter()
                self.logger.info(f"🔍kooder_debugging: Starting memory creation...")
                
                # Memory needs to listen to recall actions from all agents.
                memory_creation_task = self._create_memory(
                    event_streams=all_event_streams, # Pass all streams
                    selected_repository=selected_repository,
                    repo_directory=selected_repository.split('/')[-1] if selected_repository else None,
                )
                
                # Controller creation timing
                t_controllers_start = time.perf_counter()
                self.logger.info(f"🔍kooder_debugging: Starting controller creation...")
                
                # Create Planner Controller
                # For Phase 1, state restoration is global and applies to Planner.
                planner_initial_state = self._maybe_restore_state()
                
                # Define other_agent_streams for Planner
                planner_other_streams = {"ExecutorAgent": self.executor_event_stream}
                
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

                # Create Executor Controller
                # Executor starts with a fresh state in Phase 1.
                # Define other_agent_streams for Executor
                executor_other_streams = {"KooderAgent": self.planner_event_stream}
                
                t_executor_start = time.perf_counter()
                executor_controller_task = call_sync_from_async(
                    self._create_controller,
                    agent=executor_agent,
                    event_stream=self.executor_event_stream, # Executor's own stream
                    confirmation_mode=config.security.confirmation_mode, # Use global config for now
                    max_iterations=max_iterations,
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                    initial_state=None, # Executor starts fresh
                    controller_id_suffix="ExecutorAgent", # Use agent name for suffix
                    other_agent_streams=executor_other_streams # Pass other streams
                )
                
                self.logger.info(f"🔍kooder_debugging: Planner controller task created in {time.perf_counter() - t_planner_start:.3f}s")
                self.logger.info(f"🔍kooder_debugging: Executor controller task created in {time.perf_counter() - t_executor_start:.3f}s")
                
                # Wait for all components
                t_gather_start = time.perf_counter()
                self.logger.info(f"🔍kooder_debugging: Waiting for memory and controllers to complete...")
                
                # Wait for memory and both controllers
                created_memory, created_planner_controller, created_executor_controller = await asyncio.gather(
                    memory_creation_task,
                    planner_controller_task,
                    executor_controller_task,
                )
                
                gather_duration = time.perf_counter() - t_gather_start
                memory_duration = time.perf_counter() - t_memory_start
                controllers_duration = time.perf_counter() - t_controllers_start
                
                self.logger.info(f"🔍kooder_debugging: Memory creation completed in {memory_duration:.3f}s")
                self.logger.info(f"🔍kooder_debugging: Controllers creation completed in {controllers_duration:.3f}s")
                self.logger.info(f"🔍kooder_debugging: Async gather completed in {gather_duration:.3f}s")
                
                self.logger.info(
                    '[Performance] Controllers & Memory ready in %.3f seconds',
                    controllers_duration,
                )

                self.memory = created_memory
                self.planner_controller = created_planner_controller
                self.executor_controller = created_executor_controller
                
                # Alias primary controller
                self.controller = self.planner_controller 
                finished_planner_setup = True
                finished_executor_setup = True
                self.logger.info(f"🔍kooder_debugging: All components initialized successfully")

            else: # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.executor_controller = None
                self.logger.warning(
                    'Runtime did not connect. Controllers and Memory will not be initialized.'
                )
                self.logger.info(f"🔍kooder_debugging: Runtime not connected - skipping memory and controller initialization")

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
                    self.logger.info(f"🔍kooder_debugging: Added initial message to planner stream")
                else:
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.AWAITING_USER_INPUT, ''),
                        EventSource.ENVIRONMENT,
                    )
                    self.logger.info(f"🔍kooder_debugging: Set planner to awaiting user input")
                
                initial_msg_duration = time.perf_counter() - t_initial_msg_start
                self.logger.info(f"🔍kooder_debugging: Initial message handling completed in {initial_msg_duration:.3f}s")
        finally:
            self._starting = False
            total_start_duration = time.perf_counter() - started_at_perf
            success = (
                runtime_connected
                and finished_planner_setup
                and finished_executor_setup
                and bool(self.memory)
            )
            self.logger.info(f"🔍kooder_debugging: AgentSession.start() COMPLETE | success={success} | total={total_start_duration:.3f}s")
            self.logger.info(
                '[Performance] AgentSession start complete | success=%s | total=%.3f seconds',
                success,
                total_start_duration,
            )

    async def close(self):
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

    def get_state(self) -> Optional[AgentState]:
        # Returns the state of the primary (Planner) controller
        if self.planner_controller and self.planner_controller.state:
            return self.planner_controller.state.agent_state
        # Fallback logic if planner_controller isn't ready or has no state
        if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE and not self._starting :
            return AgentState.ERROR
        return AgentState.LOADING # Default if no controller state available yet

    def is_closed(self) -> bool:
        return self._closed'''
### openhands/server/session/conversation_init_data.py:-
'''
from pydantic import Field

from openhands.integrations.provider import PROVIDER_TOKEN_TYPE
from openhands.server.settings import Settings


class ConversationInitData(Settings):
    """
    Session initialization data for the web environment - a deep copy of the global config is made and then overridden with this data.
    """

    git_provider_tokens: PROVIDER_TOKEN_TYPE | None = Field(default=None, frozen=True)
    selected_repository: str | None = Field(default=None)
    selected_branch: str | None = Field(default=None)
    
    model_config = {
         'arbitrary_types_allowed': True,
     }
'''
### openhands/server/session/conversation.py:-
'''
import asyncio

from openhands.core.config import AppConfig
from openhands.events.stream import EventStream
from openhands.runtime import get_runtime_cls
from openhands.runtime.base import Runtime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import call_sync_from_async


class Conversation:
    sid: str
    file_store: FileStore
    planner_event_stream: EventStream
    executor_event_stream: EventStream
    runtime: Runtime
    security_analyzer: SecurityAnalyzer | None = None

    def __init__(
        self, sid: str, file_store: FileStore, config: AppConfig, user_id: str | None
    ):
        self.sid = sid
        self.config = config
        self.file_store = file_store
        self.user_id = user_id
        
        # Create streams for both agents
        self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="KooderAgent")
        self.executor_event_stream = EventStream(sid, file_store, user_id, agent_name="ExecutorAgent")
        # For compatibility, alias event_stream to the primary stream
        self.event_stream = self.planner_event_stream
        
        if config.security.security_analyzer:
            self.security_analyzer = options.SecurityAnalyzers.get(
                config.security.security_analyzer, SecurityAnalyzer
            )(self.planner_event_stream) # Security analyzer on planner stream

        runtime_cls = get_runtime_cls(self.config.runtime)
        
        # Runtime needs a list of all event streams it should listen to.
        all_streams = [self.planner_event_stream, self.executor_event_stream]
        
        self.runtime = runtime_cls(
            config=config,
            event_streams=all_streams, # Pass all streams
            user_id=self.user_id,            
            sid=self.sid,
            attach_to_existing=True,
            headless_mode=False,
        )

    async def connect(self):
        await self.runtime.connect()

    async def disconnect(self):
        if self.planner_event_stream:
            self.planner_event_stream.close()
        if self.executor_event_stream:
            self.executor_event_stream.close()
        # Ensure runtime.close is called correctly
        # If runtime.close can be synchronous and involves I/O, ensure it is awaited properly if it becomes async
        # or run in an executor if it's blocking sync.
        # Assuming call_sync_from_async is appropriate if runtime.close() is blocking.
        asyncio.create_task(call_sync_from_async(self.runtime.close))'''
### openhands/server/routes/manage_conversations.py:-
'''
import uuid
import time
import json
import os
import traceback
from datetime import datetime, timezone

from fastapi import APIRouter, Body, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.message import MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
)
from openhands.runtime import get_runtime_cls
from openhands.server.auth import (
    get_provider_tokens,
    get_user_id,
)
from openhands.server.data_models.conversation_info import ConversationInfo
from openhands.server.data_models.conversation_info_result_set import (
    ConversationInfoResultSet,
)
from openhands.server.session.conversation_init_data import ConversationInitData
from openhands.server.shared import (
    ConversationStoreImpl,
    SettingsStoreImpl,
    config,
    conversation_manager,
    file_store,
)
from openhands.server.types import LLMAuthenticationError, MissingSettingsError
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.data_models.conversation_status import ConversationStatus
from openhands.utils.async_utils import wait_all

app = APIRouter(prefix='/api')


class InitSessionRequest(BaseModel):
    selected_repository: str | None = None
    selected_branch: str | None = None
    initial_user_msg: str | None = None
    image_urls: list[str] | None = None


# Helper function for structured logging
# def log_structured(level: str, event_name: str, message: str, context: dict, 
#                   metrics: dict = None, error_info: dict = None, additional_context: dict = None) -> None:
#     """Create structured log entries following the logging framework.
    
#     Args:
#         level: Log level (info, INFO, WARNING, ERROR, CRITICAL)
#         event_name: Name of the event being logged
#         message: Human-readable message
#         context: Base context dictionary with correlation_id, user_id, etc.
#         metrics: Optional performance metrics
#         error_info: Optional error details
#         additional_context: Optional additional context to merge with base context
#     """
#     # Create a copy of context to avoid modifying the original
#     context_copy = context.copy() if context else {}
    
#     # Merge additional context if provided
#     if additional_context:
#         context_copy.update(additional_context)
    
#     log_data = {
#         "event": event_name,
#         "message": message,
#         "context": context_copy
#     }
    
#     # Add optional metrics
#     if metrics:
#         log_data["metrics"] = metrics
    
#     # Add error information if applicable
#     if error_info:
#         log_data["error"] = error_info
    
#     # Add standard operational context
#     log_data["context"].update({
#         "component": "conversation_service",
#         "hostname": os.environ.get("HOSTNAME", "unknown"),
#         "environment": os.environ.get("DEPLOYMENT_ENV", "unknown"),
#         "process_id": os.getpid(),
#         "timestamp": datetime.now(timezone.utc).isoformat()
#     })
    
#     # Convert to JSON string for extra field
#     log_extra = {"structured_data": json.dumps(log_data)}
    
#     # Log at the appropriate level
#     if level == "info":
#         logger.info(message, extra=log_extra)
#     elif level == "INFO":
#         logger.info(message, extra=log_extra)
#     elif level == "WARNING":
#         logger.warning(message, extra=log_extra)
#     elif level == "ERROR":
#         logger.error(message, extra=log_extra)
#     elif level == "CRITICAL":
#         logger.critical(message, extra=log_extra)


async def _create_new_conversation(
    user_id: str,
    git_provider_tokens: PROVIDER_TOKEN_TYPE | None,
    selected_repository: str | None,
    selected_branch: str | None,
    initial_user_msg: str | None,
    image_urls: list[str] | None,
    attach_convo_id: bool = False,
):
    # Generate correlation ID for tracking this conversation creation
    correlation_id = f"conv_create_{uuid.uuid4().hex[:8]}"
    start_time = time.time()
    
    # Create initial context for logging
    context = {
        "correlation_id": correlation_id,
        "user_id": user_id,
        "operation": "conversation_creation",
        "selected_repository": selected_repository,
        "selected_branch": selected_branch,
        "has_initial_message": bool(initial_user_msg),
        "has_images": bool(image_urls and len(image_urls) > 0)
    }
    
    # Start of conversation creation - comprehensive logging
    # log_structured(
    #     "INFO", 
    #     "conversation_creation_started", 
    #     "Creating new conversation",
    #     context
    # )
    
    # Legacy logging for backward compatibility
    logger.info(
        'Creating conversation',
        extra={'signal': 'create_conversation', 'user_id': user_id},
    )
    
    settings_time_start = time.time()
    # log_structured(
    #     "INFO", 
    #     "settings_load_started", 
    #     "Loading user settings",
    #     context
    # )
    
    try:
        # Load settings
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()
        
        settings_time_ms = round((time.time() - settings_time_start) * 1000)
        # log_structured(
        #     "INFO", 
        #     "settings_loaded", 
        #     "User settings loaded successfully",
        #     context,
        #     metrics={"settings_load_time_ms": settings_time_ms}
        # )

        session_init_args: dict = {}
        if settings:
            session_init_args = {**settings.__dict__, **session_init_args}
            # Check LLM API key
            if (
                not settings.llm_api_key
                or settings.llm_api_key.get_secret_value().isspace()
            ):
                # log_structured(
                #     "ERROR", 
                #     "llm_api_key_missing", 
                #     f"Missing API key for model {settings.llm_model}",
                #     context,
                #     error_info={
                #         "error_type": "LLMAuthenticationError",
                #         "model": settings.llm_model
                #     }
                # )
                
                # Legacy logging
                logger.warn(f'Missing api key for model {settings.llm_model}')
                raise LLMAuthenticationError(
                    'Error authenticating with the LLM provider. Please check your API key'
                )
        # else:
        #     log_structured(
        #         "ERROR", 
        #         "settings_not_found", 
        #         "Settings not present, cannot start conversation",
        #         context,
        #         error_info={"error_type": "MissingSettingsError"}
        #     )
            
            # Legacy logging
            # logger.warn('Settings not present, not starting conversation')
            # raise MissingSettingsError('Settings not found')

        # Continue with conversation initialization
        session_init_args['git_provider_tokens'] = git_provider_tokens
        session_init_args['selected_repository'] = selected_repository
        session_init_args['selected_branch'] = selected_branch
        conversation_init_data = ConversationInitData(**session_init_args)
        
        # # Load conversation store
        # store_time_start = time.time()
        # # log_structured(
        # #     "INFO", 
        # #     "conversation_store_loading", 
        # #     "Loading conversation store",
        # #     context
        # # )
        
        conversation_store = await ConversationStoreImpl.get_instance(config, user_id)
        
        # store_time_ms = round((time.time() - store_time_start) * 1000)
        # log_structured(
        #     "INFO", 
        #     "conversation_store_loaded", 
        #     "Conversation store loaded successfully",
        #     context,
        #     metrics={"store_load_time_ms": store_time_ms}
        # )

        # Generate unique conversation ID
        # id_generation_start = time.time()
        conversation_id = uuid.uuid4().hex
        # collision_count = 0
        
        # log_structured(
        #     "info", 
        #     "conversation_id_generated", 
        #     f"Generated initial conversation ID: {conversation_id}",
        #     context,
        #     additional_context={"conversation_id": conversation_id}
        # )
        
        while await conversation_store.exists(conversation_id):
            # collision_count += 1
            # log_structured(
            #     "WARNING", 
            #     "conversation_id_collision", 
            #     f"Collision on conversation ID: {conversation_id}. Retrying...",
            #     context,
            #     additional_context={"conversation_id": conversation_id},
            #     metrics={"collision_count": collision_count}
            # )
            
            # Legacy logging
            logger.warning(f'Collision on conversation ID: {conversation_id}. Retrying...')
            conversation_id = uuid.uuid4().hex
        
        # id_generation_time_ms = round((time.time() - id_generation_start) * 1000)
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        
        # Add the specifically requested info log
        logger.info(
            f"CREATE | sid={conversation_id} user_id={user_id}"
        )
        
        # log_structured(
        #     "INFO", 
        #     "conversation_id_finalized", 
        #     f"New conversation ID finalized: {conversation_id}",
        #     context,
        #     metrics={
        #         "id_generation_time_ms": id_generation_time_ms,
        #         "collision_count": collision_count
        #     }
        # )
        
        # Legacy logging
        logger.info(
            f'New conversation ID: {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )

        # Generate conversation title
        # title_start_time = time.time()
        conversation_title = get_default_conversation_title(conversation_id)
        # title_time_ms = round((time.time() - title_start_time) * 1000)
        
        # log_structured(
        #     "INFO", 
        #     "conversation_title_generated", 
        #     f"Generated default conversation title: {conversation_title}",
        #     context,
        #     metrics={"title_generation_time_ms": title_time_ms}
        # )

        # Save metadata
        # metadata_start_time = time.time()
        # log_structured(
        #     "INFO", 
        #     "metadata_saving", 
        #     f"Saving metadata for conversation {conversation_id}",
        #     context
        # )
        
        # Legacy logging
        logger.info(f'Saving metadata for conversation {conversation_id}')
        
        metadata = ConversationMetadata(
            conversation_id=conversation_id,
            user_id=user_id,            
            title=conversation_title,
            selected_repository=selected_repository,
            selected_branch=selected_branch,
        )
        
        await conversation_store.save_metadata(metadata)
        
        # metadata_time_ms = round((time.time() - metadata_start_time) * 1000)
        # log_structured(
        #     "INFO", 
        #     "metadata_saved", 
        #     f"Successfully saved metadata for conversation {conversation_id}",
        #     context,
        #     metrics={"metadata_save_time_ms": metadata_time_ms}
        # )

        # Start agent loop
        # agent_start_time = time.time()
        # log_structured(
        #     "INFO", 
        #     "agent_loop_starting", 
        #     f"Starting agent loop for conversation {conversation_id}",
        #     context
        # )
        
        # Legacy logging
        logger.info(
            f'Starting agent loop for conversation {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )
        
        # Handle initial message
        initial_message_action = None
        if initial_user_msg or image_urls:
            user_msg = (
                initial_user_msg.format(conversation_id)
                if attach_convo_id and initial_user_msg
                else initial_user_msg
            )
            initial_message_action = MessageAction(
                content=user_msg or '',
                image_urls=image_urls or [],
            )
            
            # log_structured(
            #     "INFO", 
            #     "initial_message_created", 
            #     "Created initial message action for conversation",
            #     context,
            #     additional_context={
            #         "has_text": bool(user_msg),
            #         "image_count": len(image_urls or [])
            #     }
            # )
            
        # Start agent loop with optional initial message
        await conversation_manager.maybe_start_agent_loop(
            conversation_id,
            conversation_init_data,
            user_id,
            initial_user_msg=initial_message_action,
        )
        
        # agent_time_ms = round((time.time() - agent_start_time) * 1000)
        # total_time_ms = round((time.time() - start_time) * 1000)
        
        # log_structured(
        #     "INFO", 
        #     "conversation_created", 
        #     f"Successfully created and initialized conversation {conversation_id}",
        #     context,
        #     metrics={
        #         "agent_loop_start_time_ms": agent_time_ms,
        #         "total_creation_time_ms": total_time_ms
        #     }
        # )
        
        # Legacy logging
        logger.info(f'Finished initializing conversation {conversation_id}')

        return conversation_id
        
    except (LLMAuthenticationError, MissingSettingsError) as e:
        # These errors are already logged above, just re-raise
        raise
    except Exception as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        
        # log_structured(
        #     "ERROR", 
        #     "conversation_creation_failed", 
        #     f"Unexpected error creating conversation: {e}",
        #     context,
        #     error_info=error_details,
        #     metrics={"time_at_error_ms": error_time_ms}
        # )
        raise


@app.post('/conversations')
async def new_conversation(request: Request, data: InitSessionRequest):
    """Initialize a new session or join an existing one.

    After successful initialization, the client should connect to the WebSocket
    using the returned conversation ID.
    """
    correlation_id = f"api_newconv_{uuid.uuid4().hex[:8]}"
    start_time = time.time()
    user_id = get_user_id(request)
    
    context = {
        "correlation_id": correlation_id,
        "user_id": user_id,
        "operation": "api_new_conversation",
        "client_ip": request.client.host if hasattr(request, 'client') else "unknown",
        "selected_repository": data.selected_repository,
        "has_initial_message": bool(data.initial_user_msg),
        "has_images": bool(data.image_urls and len(data.image_urls) > 0)
    }
    
    # log_structured(
    #     "INFO", 
    #     "api_new_conversation_request", 
    #     "Received request to initialize new conversation",
    #     context
    # )
    
    # Legacy logging
    logger.info('Initializing new conversation')
    
    provider_tokens = get_provider_tokens(request)
    selected_repository = data.selected_repository
    selected_branch = data.selected_branch
    initial_user_msg = data.initial_user_msg
    image_urls = data.image_urls or []

    try:
        # Create conversation with initial message
        conversation_id = await _create_new_conversation(
            user_id,
            provider_tokens,
            selected_repository,
            selected_branch,
            initial_user_msg,
            image_urls,
        )
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        # total_time_ms = round((time.time() - start_time) * 1000)
        
        # log_structured(
        #     "INFO", 
        #     "api_new_conversation_success", 
        #     f"Successfully created new conversation {conversation_id}",
        #     context,
        #     metrics={"total_api_time_ms": total_time_ms}
        # )

        return JSONResponse(
            content={'status': 'ok', 'conversation_id': conversation_id}
        )
    except MissingSettingsError as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": "MissingSettingsError",
            "error_message": str(e)
        }
        
        # log_structured(
        #     "ERROR", 
        #     "api_new_conversation_settings_error", 
        #     f"Settings error when creating conversation: {e}",
        #     context,
        #     error_info=error_details,
        #     metrics={"time_at_error_ms": error_time_ms}
        # )
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    except LLMAuthenticationError as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": "LLMAuthenticationError",
            "error_message": str(e)
        }
        
        # log_structured(
        #     "ERROR", 
        #     "api_new_conversation_llm_auth_error", 
        #     f"LLM authentication error when creating conversation: {e}",
        #     context,
        #     error_info=error_details,
        #     metrics={"time_at_error_ms": error_time_ms}
        # )
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'STATUS$ERROR_LLM_AUTHENTICATION',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )
    except Exception as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        
        # log_structured(
        #     "ERROR", 
        #     "api_new_conversation_unexpected_error", 
        #     f"Unexpected error during conversation creation: {e}",
        #     context,
        #     error_info=error_details,
        #     metrics={"time_at_error_ms": error_time_ms}
        # )
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': 'Internal server error',
                'msg_id': 'STATUS$INTERNAL_ERROR',
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# The rest of the file continues with the existing code...
# I'm only showing the conversation creation parts that needed enhanced logging

@app.get('/conversations')
async def search_conversations(
    request: Request,
    page_id: str | None = None,
    limit: int = 20,
) -> ConversationInfoResultSet:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    conversation_metadata_result_set = await conversation_store.search(page_id, limit)

    # Filter out conversations older than max_age
    now = datetime.now(timezone.utc)
    max_age = config.conversation_max_age_seconds
    filtered_results = [
        conversation
        for conversation in conversation_metadata_result_set.results
        if hasattr(conversation, 'created_at')
        and (now - conversation.created_at.replace(tzinfo=timezone.utc)).total_seconds()
        <= max_age
    ]

    conversation_ids = set(
        conversation.conversation_id for conversation in filtered_results
    )
    running_conversations = await conversation_manager.get_running_agent_loops(
        get_user_id(request), set(conversation_ids)
    )
    result = ConversationInfoResultSet(
        results=await wait_all(
            _get_conversation_info(
                conversation=conversation,
                is_running=conversation.conversation_id in running_conversations,
            )
            for conversation in filtered_results
        ),
        next_page_id=conversation_metadata_result_set.next_page_id,
    )
    return result


@app.get('/conversations/{conversation_id}')
async def get_conversation(
    conversation_id: str, request: Request
) -> ConversationInfo | None:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    try:
        metadata = await conversation_store.get_metadata(conversation_id)
        is_running = await conversation_manager.is_agent_loop_running(get_user_id(request), conversation_id)
        
        # Check if we need to update the title
        if is_running and metadata:
            # Check if the title is a default title (contains the conversation ID)
            if metadata.title and conversation_id[:5] in metadata.title:
                # Generate a new title
                new_title = await auto_generate_title(
                    conversation_id, get_user_id(request)
                )

                if new_title:
                    # Update the metadata
                    metadata.title = new_title
                    await conversation_store.save_metadata(metadata)

                    # Refresh metadata after update
                    metadata = await conversation_store.get_metadata(conversation_id)
                    
        conversation_info = await _get_conversation_info(metadata, is_running)
        return conversation_info
    except FileNotFoundError:
        return None


def get_default_conversation_title(conversation_id: str) -> str:
    """
    Generate a default title for a conversation based on its ID.

    Args:
        conversation_id: The ID of the conversation

    Returns:
        A default title string
    """
    return f'Conversation {conversation_id[:5]}'


async def auto_generate_title(conversation_id: str, user_id: str) -> str:
    """
    Auto-generate a title for a conversation based on the first user message.
    Uses LLM-based title generation if available, otherwise falls back to a simple truncation.

    Args:
        conversation_id: The ID of the conversation
        user_id: The ID of the user

    Returns:
        A generated title string
    """
    logger.info(f'Auto-generating title for conversation {conversation_id}')

    try:
        # Create an event stream for the conversation
        event_stream = EventStream(conversation_id, file_store, user_id)

        # Find the first user message
        first_user_message = None
        for event in event_stream.get_events():
            if (
                event.source == EventSource.USER
                and isinstance(event, MessageAction)
                and event.content
                and event.content.strip()
            ):
                first_user_message = event.content
                break

        if first_user_message:
            # Try LLM-based title generation first
            from openhands.core.config import AppConfig
            from openhands.llm.llm import LLM
            from openhands.utils.conversation_summary import generate_conversation_title

            # Get LLM config from user settings
            try:
                # Create LLM config from settings
                sm_llm = AppConfig.get_llm_config('sm_llm')
                # Try to generate title using LLM
                llm_title = await generate_conversation_title(
                    first_user_message, sm_llm
                )
                if llm_title:
                    logger.info(f'Generated title using LLM: {llm_title}')
                    return llm_title
            except Exception as e:
                logger.error(f'Error using LLM for title generation: {e}')

            # Fall back to simple truncation if LLM generation fails or is unavailable
            first_user_message = first_user_message.strip()
            title = first_user_message[:30]
            if len(first_user_message) > 30:
                title += '...'
            logger.info(f'Generated title using truncation: {title}')
            return title
    except Exception as e:
        logger.error(f'Error generating title: {str(e)}')
    return ''


@app.patch('/conversations/{conversation_id}')
async def update_conversation(
    request: Request, conversation_id: str, title: str = Body(embed=True)
) -> bool:
    user_id = get_user_id(request)
    conversation_store = await ConversationStoreImpl.get_instance(
        config, user_id
    )
    metadata = await conversation_store.get_metadata(conversation_id)
    if not metadata:
        return False

    # If title is empty or unspecified, auto-generate it
    if not title or title.isspace():
        title = await auto_generate_title(conversation_id, user_id)
        
        # If we still don't have a title, use the default
        if not title or title.isspace():
            title = get_default_conversation_title(conversation_id)

    metadata.title = title
    await conversation_store.save_metadata(metadata)
    return True


@app.delete('/conversations/{conversation_id}')
async def delete_conversation(
    conversation_id: str,
    request: Request,
) -> bool:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    try:
        await conversation_store.get_metadata(conversation_id)
    except FileNotFoundError:
        return False
    user_id = get_user_id(request)
    is_running = await conversation_manager.is_agent_loop_running(user_id, conversation_id)
    if is_running:
        await conversation_manager.close_session(conversation_id)
    runtime_cls = get_runtime_cls(config.runtime)
    await runtime_cls.delete(conversation_id)
    await conversation_store.delete_metadata(conversation_id)
    return True


async def _get_conversation_info(
    conversation: ConversationMetadata,
    is_running: bool,
) -> ConversationInfo | None:
    try:
        title = conversation.title
        if not title:
            title = get_default_conversation_title(conversation.conversation_id)
        return ConversationInfo(
            conversation_id=conversation.conversation_id,
            title=title,
            last_updated_at=conversation.last_updated_at,
            created_at=conversation.created_at,
            selected_repository=conversation.selected_repository,
            status=(
                ConversationStatus.RUNNING if is_running else ConversationStatus.STOPPED
            ),
        )
    except Exception as e:
        logger.error(
            f'Error loading conversation {conversation.conversation_id}: {str(e)}',
            extra={'session_id': conversation.conversation_id},
        )
        return None'''
openhands\server\conversation_manager\standalone_conversation_manager.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/conversation_manager/standalone_conversation_manager.py
# Action: UPDATE
# Changes: [Verify user_id handling originates correctly from WS connect, Added conversation creation in attach_to_conversation, Fixed join_conversation method signature and enter_room handling]

import asyncio
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Callable, Iterable, Type

import socketio

from openhands.core.config.app_config import AppConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema.agent import AgentState
from openhands.events.action import MessageAction
from openhands.events.stream import EventStream, EventStreamSubscriber, session_exists
from openhands.server.config.server_config import ServerConfig
from openhands.server.monitoring import MonitoringListener
from openhands.server.session.agent_session import WAIT_TIME_BEFORE_CLOSE
from openhands.server.session.conversation import Conversation
from openhands.server.session.session import ROOM_KEY, Session
from openhands.server.settings import Settings  # Uses updated Settings model
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.files import FileStore
from openhands.utils.async_utils import GENERAL_TIMEOUT, call_async_from_sync, wait_all
from openhands.utils.import_utils import get_impl
from openhands.utils.shutdown_listener import should_continue

from .conversation_manager import ConversationManager

_CLEANUP_INTERVAL = 15
UPDATED_AT_CALLBACK_ID = 'updated_at_callback_id'


@dataclass
class StandaloneConversationManager(ConversationManager):
    """Manages conversations in standalone mode (single server instance)."""

    sio: socketio.AsyncServer
    config: AppConfig
    file_store: FileStore
    server_config: ServerConfig
    monitoring_listener: MonitoringListener = MonitoringListener()
    _local_agent_loops_by_sid: dict[str, Session] = field(default_factory=dict)
    _local_connection_id_to_session_id: dict[str, str] = field(default_factory=dict)
    _active_conversations: dict[str, tuple[Conversation, int]] = field(default_factory=dict)
    _detached_conversations: dict[str, tuple[Conversation, float]] = field(default_factory=dict)
    _conversations_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    _cleanup_task: asyncio.Task | None = None
    _conversation_store_class: Type | None = None

    async def __aenter__(self):
        logger.debug("StandaloneConversationManager: Entering context, starting cleanup task.")
        self._cleanup_task = asyncio.create_task(self._cleanup_stale())
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        logger.debug("StandaloneConversationManager: Exiting context, cancelling cleanup task.")
        if exc_type:
            logger.error(
                f"StandaloneConversationManager: Exiting due to exception: {exc_type.__name__} - {exc_value}",
                exc_info=(exc_type, exc_value, traceback)
            )
        if self._cleanup_task:
            self._cleanup_task.cancel()
            try:
                await self._cleanup_task
            except asyncio.CancelledError:
                logger.debug("StandaloneConversationManager: Cleanup task successfully cancelled.")
            except Exception as e:
                logger.error(
                    f"StandaloneConversationManager: Error during cleanup task cancellation wait: {e}",
                    exc_info=True
                )
            self._cleanup_task = None
        logger.debug("StandaloneConversationManager: Cleanup task stopped.")

    async def attach_to_conversation(
        self, sid: str, user_id: str 
    ) -> Conversation | None:
        start_time = time.time()
        # logger.debug(
        #     f"attach_to_conversation: Attempting attach for SID={sid}, UserID={user_id}",
        #     extra={'session_id': sid, 'user_id': user_id}
        # )

        # logger.debug(
        #     f"attach_to_conversation: Checking session existence for SID={sid}, UserID={user_id}",
        #     extra={'session_id': sid, 'user_id': user_id}
        # )
        if not await session_exists(sid, self.file_store, user_id=user_id):
            logger.warning(
                f"attach_to_conversation: Session file not found for sid={sid}, user_id={user_id}. Cannot attach.",
                extra={'session_id': sid, 'user_id': user_id}
            )
            return None

        async with self._conversations_lock:
            # Reuse active conversation if exists
            if sid in self._active_conversations:
                conversation, count = self._active_conversations[sid]
                if conversation.user_id != user_id:
                    logger.warning(
                        f"attach_to_conversation: user_id mismatch. Conversation belongs to {conversation.user_id}, requested {user_id}",
                        extra={'session_id': sid, 'conversation_user_id': conversation.user_id}
                    )
                    return None
                self._active_conversations[sid] = (conversation, count + 1)
                # logger.debug(
                #     f"attach_to_conversation: Reusing active conversation {sid} (count={count+1}) for UserID={user_id}",
                #     extra={'session_id': sid, 'user_id': user_id}
                # )
                return conversation

            # Reuse detached conversation if exists
            if sid in self._detached_conversations:
                conversation, detach_time = self._detached_conversations.pop(sid)
                if conversation.user_id != user_id:
                    logger.warning(
                        f"attach_to_conversation: user_id mismatch. Detached conversation belongs to {conversation.user_id}, requested {user_id}",
                        extra={'session_id': sid, 'conversation_user_id': conversation.user_id}
                    )
                    return None
                self._active_conversations[sid] = (conversation, 1)
                time_detached = time.time() - detach_time
                # logger.debug(
                #     f"attach_to_conversation: Reusing detached conversation {sid} (detached for {time_detached:.2f}s) for UserID={user_id}",
                #     extra={'session_id': sid, 'user_id': user_id}
                # )
                return conversation

            # Create new conversation if none exists
            # logger.debug(
            #     f"attach_to_conversation: No existing conversation found. Creating new conversation for SID={sid}, UserID={user_id}",
            #     extra={'session_id': sid, 'user_id': user_id}
            # )
            c = Conversation(
                sid, file_store=self.file_store, config=self.config, user_id=user_id
            )
            try:
                await c.connect()
                self._active_conversations[sid] = (c, 1)
                end_time = time.time()
                # logger.debug(
                #     f"Conversation {c.sid} connected in {end_time - start_time:.2f} seconds for user {user_id}",
                #     extra={'session_id': sid, 'user_id': user_id}
                # )
                return c
            except AgentRuntimeUnavailableError as e:
                logger.error(
                    f"Error connecting to conversation {c.sid}: {e}",
                    extra={'session_id': sid}
                )
                await c.disconnect()
                return None

    async def join_conversation(
        self,
        sid: str,
        connection_id: str,
        settings: Settings,
        user_id: str,
    ) -> EventStream:
        """Join a conversation with the specified parameters.

        NOTE: Method signature has been updated to match the parameters passed from listen_socket.py
        """
        # logger.debug(
        #     f"join_conversation: Starting join for SID={sid}, ConnID={connection_id}, UserID={user_id}",
        #     extra={'session_id': sid, 'user_id': user_id, 'connection_id': connection_id},
        # )

        # Guard against uninitialized Socket.IO server
        if self.sio is None:
            error_msg = (
                "Socket.IO server is None in join_conversation! "
                "This is likely due to an initialization order problem."
            )
            logger.error(error_msg, extra={'session_id': sid, 'connection_id': connection_id})
            raise RuntimeError(error_msg)

        room_name = ROOM_KEY.format(sid=sid)
        # logger.debug(
        #     f"join_conversation: Entering SocketIO room '{room_name}' for ConnID={connection_id}",
        #     extra={'session_id': sid, 'connection_id': connection_id}
        # )
        try:
            await self.sio.enter_room(connection_id, room_name)
            # logger.debug(f"Successfully entered room {room_name} for connection {connection_id}")
        except Exception as e:
            logger.error(
                f"Error entering room {room_name} for connection {connection_id}: {e}",
                exc_info=True,
                extra={'session_id': sid, 'connection_id': connection_id}
            )
            raise RuntimeError(f"Failed to enter room: {e}")

        # Map the connection to the session
        self._local_connection_id_to_session_id[connection_id] = sid
        # logger.debug(
        #     f"join_conversation: Mapped ConnID={connection_id} to SID={sid}",
        #     extra={'session_id': sid, 'connection_id': connection_id}
        # )

        # logger.debug(
        #     f"join_conversation: Starting or getting agent loop for SID={sid}, UserID={user_id}",
        #     extra={'session_id': sid, 'user_id': user_id}
        # )
        event_stream = await self.maybe_start_agent_loop(sid, settings, user_id)
        if not event_stream:
            logger.error(
                f"join_conversation: Failed to obtain event stream after joining conversation: SID={sid} for UserID={user_id}",
                extra={'session_id': sid, 'user_id': user_id, 'connection_id': connection_id},
            )
            try:
                await self.sio.leave_room(connection_id, room_name)
                # logger.debug(
                #     f"join_conversation: Left SocketIO room '{room_name}' after failing to get event stream.",
                #     extra={'session_id': sid, 'connection_id': connection_id}
                # )
            except Exception as leave_err:
                logger.error(
                    f"join_conversation: Error leaving room '{room_name}' after stream failure: {leave_err}",
                    extra={'session_id': sid, 'connection_id': connection_id}
                )
            self._local_connection_id_to_session_id.pop(connection_id, None)
            raise RuntimeError(f"no_event_stream:{sid}")

        # logger.debug(
        #     f"join_conversation: Successfully joined conversation and obtained event stream for SID={sid}, ConnID={connection_id}",
        #     extra={'session_id': sid, 'connection_id': connection_id}
        # )
        return event_stream


    async def detach_from_conversation(self, conversation: Conversation):
        sid = conversation.sid
        user_id = conversation.user_id  # Get user_id from conversation object
        # logger.debug(
        #     f"detach_from_conversation: Attempting detach for SID={sid}, UserID={user_id}",
        #     extra={'session_id': sid, 'user_id': user_id}
        # )
        async with self._conversations_lock:
            if sid in self._active_conversations:
                conv, count = self._active_conversations[sid]
                if count > 1:
                    self._active_conversations[sid] = (conv, count - 1)
                    # logger.debug(
                    #     f"detach_from_conversation: Decremented active count for SID={sid} to {count - 1}. Still active.",
                    #     extra={'session_id': sid}
                    # )
                    return
                else:
                    # logger.debug(
                    #     f"detach_from_conversation: Last active connection detached for SID={sid}. Moving to detached pool.",
                    #     extra={'session_id': sid}
                    # )
                    self._active_conversations.pop(sid)
                    self._detached_conversations[sid] = (conversation, time.time())
            else:
                logger.warning(
                    f"detach_from_conversation: Attempted to detach SID={sid}, but it was not found in active conversations.",
                    extra={'session_id': sid}
                )
                # if sid in self._detached_conversations:
                #     logger.debug(
                #         f"detach_from_conversation: SID={sid} was already in the detached pool.",
                #         extra={'session_id': sid}
                #     )

    async def _cleanup_stale(self):
        # logger.debug("Cleanup task started.")
        while should_continue():
            try:
                # logger.debug("_cleanup_stale: Starting cleanup cycle.")
                # --- Cleanup detached conversations immediately ---
                detached_sids_to_disconnect = []
                async with self._conversations_lock:
                    items = list(self._detached_conversations.items())
                    for sid, (conversation, detach_time) in items:
                        detached_sids_to_disconnect.append(sid)

                    conversations_to_disconnect = []
                    for sid in detached_sids_to_disconnect:
                        conversation_tuple = self._detached_conversations.pop(sid, None)
                        if conversation_tuple:
                            conversations_to_disconnect.append(conversation_tuple[0])
                            # logger.debug(
                            #     f"_cleanup_stale: Marked detached conversation SID={sid} for disconnection.",
                            #     extra={'session_id': sid}
                            # )

                for conversation in conversations_to_disconnect:
                    sid = conversation.sid
                    try:
                        # logger.debug(
                        #     f"_cleanup_stale: Disconnecting detached conversation SID={sid}.",
                        #     extra={'session_id': sid}
                        # )
                        await conversation.disconnect()
                        # logger.debug(
                        #     f"_cleanup_stale: Successfully disconnected detached conversation SID={sid}.",
                        #     extra={'session_id': sid}
                        # )
                    except Exception as e:
                        logger.error(
                            f"_cleanup_stale: Error disconnecting detached conversation SID={sid}: {e}",
                            exc_info=True,
                            extra={'session_id': sid}
                        )

                # --- Cleanup idle agent loops / sessions ---
                close_threshold = time.time() - self.config.sandbox.close_delay
                running_loops = list(self._local_agent_loops_by_sid.items())
                running_loops.sort(key=lambda item: item[1].last_active_ts)
                sid_to_potentially_close: list[str] = []

                # logger.debug(
                #     f"_cleanup_stale: Checking {len(running_loops)} running agent loops for inactivity (threshold: {self.config.sandbox.close_delay}s)."
                # )
                for sid, session in running_loops:
                    state = session.agent_session.get_state()
                    last_active_str = datetime.fromtimestamp(session.last_active_ts).isoformat()
                    is_idle = session.last_active_ts < close_threshold
                    can_close = state not in [AgentState.RUNNING, None]  # Don't close running agents
                    # logger.debug(
                    #     f"_cleanup_stale: Checking SID={sid}: LastActive={last_active_str}, State={state}, Idle={is_idle}, CanClose={can_close}",
                    #     extra={'session_id': sid}
                    # )
                    if is_idle and can_close:
                        sid_to_potentially_close.append(sid)
                        # logger.debug(
                        #     f"_cleanup_stale: SID={sid} is idle and in a closable state. Candidate for closing.",
                        #     extra={'session_id': sid}
                        # )

                # if not sid_to_potentially_close:
                #     logger.debug("_cleanup_stale: No idle sessions eligible for closing in this cycle.")
                else:
                    # logger.debug(
                    #     f"_cleanup_stale: Checking active connections for potential close candidates: {sid_to_potentially_close}"
                    # )
                    connections = await self.get_connections( None, filter_to_sids=set(sid_to_potentially_close))
                    connected_sids = {sid for _, sid in connections.items()}
                    # logger.debug(f"_cleanup_stale: Active connections found for SIDs: {connected_sids}")

                    sid_to_close = [sid for sid in sid_to_potentially_close if sid not in connected_sids]

                    if sid_to_close:
                        # logger.debug(f"_cleanup_stale: Closing {len(sid_to_close)} idle and disconnected sessions: {sid_to_close}")
                        await wait_all(
                            (self._close_session(sid) for sid in sid_to_close),
                            timeout=WAIT_TIME_BEFORE_CLOSE,
                        )
                        # logger.debug(f"_cleanup_stale: Finished closing batch of {len(sid_to_close)} sessions.")
                    else:
                        logger.debug("_cleanup_stale: All idle candidate sessions still have active connections. Not closing any loops this cycle.")

                # logger.debug(f"_cleanup_stale: Cleanup cycle finished. Sleeping for {_CLEANUP_INTERVAL}s.")
                await asyncio.sleep(_CLEANUP_INTERVAL)
            except asyncio.CancelledError:
                logger.debug("_cleanup_stale: Task cancelled. Cleaning up remaining resources.")
                async with self._conversations_lock:
                    # logger.debug(
                    #     f"_cleanup_stale: Disconnecting {len(self._detached_conversations)} detached conversations on cancellation."
                    # )
                    conversations_to_disconnect = [conv for conv, _ in self._detached_conversations.values()]
                    self._detached_conversations.clear()

                for conversation in conversations_to_disconnect:
                    try:
                        await conversation.disconnect()
                    except Exception as e:
                        logger.error(
                            f"_cleanup_stale: Error disconnecting detached conversation SID={conversation.sid} during cancellation: {e}",
                            exc_info=True
                        )

                # logger.debug(f"_cleanup_stale: Closing {len(self._local_agent_loops_by_sid)} agent loops on cancellation.")
                await wait_all(
                    self._close_session(sid) for sid in list(self._local_agent_loops_by_sid.keys())
                )
                # logger.debug("_cleanup_stale: Final cleanup on cancellation complete.")
                return
            except Exception as e:
                # logger.error(f'_cleanup_stale: Unexpected error during cleanup cycle: {e}', exc_info=True)
                # logger.debug(f"_cleanup_stale: Sleeping for {_CLEANUP_INTERVAL}s after error.")
                await asyncio.sleep(_CLEANUP_INTERVAL)

    async def _get_conversation_store(
        self, user_id: str 
    ) -> ConversationStore:
        # logger.debug(f"_get_conversation_store: Getting store instance for UserID={user_id}")
        conversation_store_class = self._conversation_store_class
        if not conversation_store_class:
            store_class_name = self.server_config.conversation_store_class
            # logger.debug(f"_get_conversation_store: Conversation store class not cached. Importing '{store_class_name}'.")
            self._conversation_store_class = conversation_store_class = get_impl(
                ConversationStore,  # type: ignore
                store_class_name,
            )
            # logger.debug(f"_get_conversation_store: Successfully imported and cached ConversationStore implementation: {conversation_store_class.__name__}")

        store = await conversation_store_class.get_instance(
            self.config, user_id=user_id
        )
        # logger.debug(f"_get_conversation_store: Obtained store instance: {store}")
        return store

    async def get_running_agent_loops(
        self, user_id: str, filter_to_sids: set[str] | None = None
    ) -> set[str]:
        # logger.debug(f"get_running_agent_loops: Called with UserID={user_id}, FilterSIDs={filter_to_sids}")
        items: Iterable[tuple[str, Session]] = self._local_agent_loops_by_sid.items()
        initial_count = len(self._local_agent_loops_by_sid)

        if filter_to_sids is not None:
            items = (item for item in items if item[0] in filter_to_sids)
        if user_id:
            items = (item for item in items if item[1].user_id == user_id)

        filtered_items = list(items)
        sids = {sid for sid, _ in filtered_items}
        # logger.debug(f"get_running_agent_loops: Found {len(sids)} matching loops out of {initial_count} total.")
        return sids

    async def get_connections(
        self, user_id: str | None, filter_to_sids: set[str] | None = None
    ) -> dict[str, str]:
        # logger.debug(f"get_connections: Called with UserID={user_id}, FilterSIDs={filter_to_sids}")
        connections = dict(**self._local_connection_id_to_session_id)
        initial_count = len(connections)
        # logger.debug(f"get_connections: Initial connection count: {initial_count}")

        if filter_to_sids is not None:
            connections = {
                connection_id: sid
                for connection_id, sid in connections.items()
                if sid in filter_to_sids
            }
            # logger.debug(f"get_connections: Connections after SID filter ({filter_to_sids}): {len(connections)}")

        if user_id:
            filtered_connections = {}
            sids_to_check = {sid for sid in connections.values()}
            # logger.debug(f"get_connections: Filtering by UserID={user_id}. Checking SIDs: {sids_to_check}")
            sessions_to_check = {sid: self._local_agent_loops_by_sid.get(sid) for sid in sids_to_check}
            for connection_id, sid in connections.items():
                session = sessions_to_check.get(sid)
                if session and session.user_id == user_id:
                    filtered_connections[connection_id] = sid
                else:
                    logger.debug(
                        f"get_connections: Removing ConnID={connection_id} (SID={sid}) because session user mismatch "
                        f"(SessionUser={session.user_id if session else 'NotFound'}, TargetUser={user_id})"
                    )

            connections = filtered_connections
            # logger.debug(f"get_connections: Connections after UserID filter ({user_id}): {len(connections)}")

        # logger.debug(f"get_connections: Returning {len(connections)} connections.")
        return connections

    async def maybe_start_agent_loop(
        self,
        sid: str,
        settings: Settings,  # Updated Settings model
        user_id: str,  # Verified Supabase user ID
        initial_user_msg: MessageAction | None = None,
    ) -> EventStream:
        # logger.debug(
        #     f'maybe_start_agent_loop: Checking agent loop for SID={sid}, UserID={user_id}',
        #     extra={'session_id': sid, 'user_id': user_id,}
        # )
        session: Session | None = None
        if not await self.is_agent_loop_running(user_id, sid):
            # logger.debug(
            #     f'maybe_start_agent_loop: Agent loop not running for SID={sid}. Starting new loop.',
            #     extra={'session_id': sid}
            # )

            # logger.debug(
            #     f"maybe_start_agent_loop: Checking concurrent session limit ({self.config.max_concurrent_conversations}) for UserID={user_id}",
            #     extra={'session_id': sid, 'user_id': user_id}
            # )
            response_ids = await self.get_running_agent_loops(user_id)
            if len(response_ids) >= self.config.max_concurrent_conversations:
                # logger.debug(
                #     f'maybe_start_agent_loop: Max concurrent sessions ({self.config.max_concurrent_conversations}) reached for UserID={user_id}. Attempting to close oldest session.',
                #     extra={'session_id': sid, 'user_id': user_id},
                # )
                try:
                    conversation_store = await self._get_conversation_store(user_id)
                    conversations = await conversation_store.get_all_metadata(response_ids)
                    conversations.sort(key=_last_updated_at_key, reverse=True)  # Newest first

                    if len(conversations) >= self.config.max_concurrent_conversations:
                        oldest_conversation = conversations[-1]  # Get the oldest one
                        oldest_conversation_id = oldest_conversation.conversation_id
                        # logger.debug(
                        #     f"maybe_start_agent_loop: Closing oldest session SID={oldest_conversation_id} "
                        #     f"(LastUpdated: {oldest_conversation.last_updated_at}) to make room.",
                        #     extra={'session_id': sid, 'user_id': user_id, 'closed_sid': oldest_conversation_id}
                        # )
                        await self.close_session(oldest_conversation_id)
                    else:
                        logger.warning(
                            f"maybe_start_agent_loop: Concurrent session count discrepancy. Found {len(response_ids)} running loops "
                            f"but only {len(conversations)} metadata records.",
                            extra={'session_id': sid, 'user_id': user_id}
                        )
                except Exception as close_err:
                    logger.error(
                        f"maybe_start_agent_loop: Error closing oldest session for UserID={user_id}: {close_err}",
                        exc_info=True,
                        extra={'session_id': sid, 'user_id': user_id}
                    )

            # logger.debug(
            #     f"maybe_start_agent_loop: Creating new Session instance for SID={sid}, UserID={user_id}",
            #     extra={'session_id': sid, 'user_id': user_id}
            # )
            session = Session(
                sid=sid,
                file_store=self.file_store,
                config=self.config,
                sio=self.sio,
                user_id=user_id,  # Pass verified user_id
            )
            self._local_agent_loops_by_sid[sid] = session
            # logger.debug(
            #     f"maybe_start_agent_loop: Initializing agent asynchronously for SID={sid}. InitialMsg provided: {initial_user_msg is not None}",
            #     extra={'session_id': sid}
            # )
            asyncio.create_task(session.initialize_agent(settings, initial_user_msg))
            try:
                # logger.debug(
                #     f"maybe_start_agent_loop: Subscribing server to event stream for timestamp updates (CallbackID: {UPDATED_AT_CALLBACK_ID}) for SID={sid}",
                #     extra={'session_id': sid}
                # )
                callback = self._create_conversation_update_callback(user_id, sid)
                session.agent_session.event_stream.subscribe(
                    EventStreamSubscriber.SERVER,
                    callback,
                    UPDATED_AT_CALLBACK_ID,
                )
                # logger.debug(
                #     f"maybe_start_agent_loop: Successfully subscribed to event stream for SID={sid}",
                #     extra={'session_id': sid}
                # )
            except ValueError:
                logger.debug(
                    f"maybe_start_agent_loop: Server already subscribed to event stream (CallbackID: {UPDATED_AT_CALLBACK_ID}) for SID={sid}.",
                    extra={'session_id': sid}
                )
            except Exception as e:
                logger.error(
                    f"maybe_start_agent_loop: Error subscribing server to event stream for timestamp update for SID={sid}: {e}",
                    exc_info=True,
                    extra={'session_id': sid}
                )
        else:
            logger.debug(
                f"maybe_start_agent_loop: Agent loop already running for SID={sid}. Reusing existing session.",
                extra={'session_id': sid}
            )

        event_stream = await self._get_event_stream(sid, user_id)
        if not event_stream:
            logger.error(
                f'maybe_start_agent_loop: Failed to obtain event stream even after starting/checking agent loop for SID={sid}',
                extra={'session_id': sid},
            )
            raise RuntimeError(f'no_event_stream:{sid}')

        # logger.debug(
        #     f"maybe_start_agent_loop: Returning event stream for SID={sid}",
        #     extra={'session_id': sid}
        # )
        return event_stream

    async def _get_event_stream(
        self, sid: str, user_id: str
    ) -> EventStream | None:
        # logger.debug(
        #     f'_get_event_stream: Attempting to get event stream for SID={sid}, UserID={user_id}',
        #     extra={'session_id': sid, 'user_id': user_id}
        # )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            if user_id and session.user_id != user_id:
                logger.error(
                    f"_get_event_stream: UserID mismatch! Requested UserID={user_id} but session SID={sid} belongs to UserID={session.user_id}. Denying stream access.",
                    extra={'session_id': sid, 'user_id': user_id, 'session_user_id': session.user_id}
                )
                return None
            # logger.debug(
            #     f'_get_event_stream: Found local agent loop session for SID={sid}. Returning its event stream.',
            #     extra={'session_id': sid}
            # )
            return session.agent_session.event_stream

        logger.warning(
            f"_get_event_stream: No local agent loop session found for SID={sid}.",
            extra={'session_id': sid}
        )
        return None

    async def send_to_event_stream(self, connection_id: str, data: dict):
        action_type = data.get("action", "N/A") if isinstance(data, dict) else "N/A"
        # logger.debug(
        #     f"send_to_event_stream: Received event for ConnID={connection_id}. Action: {action_type}",
        #     extra={'connection_id': connection_id}
        # )
        sid = self._local_connection_id_to_session_id.get(connection_id)
        if not sid:
            logger.error(
                f"send_to_event_stream: No SID mapping found for ConnID={connection_id}. Cannot dispatch event.",
                extra={'connection_id': connection_id}
            )
            raise RuntimeError(f'no_connected_session:{connection_id}')

        # logger.debug(
        #     f"send_to_event_stream: Found SID={sid} for ConnID={connection_id}. Looking for session.",
        #     extra={'session_id': sid, 'connection_id': connection_id}
        # )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            # logger.debug(
            #     f"send_to_event_stream: Dispatching event (Action: {action_type}) to session SID={sid} via ConnID={connection_id}",
            #     extra={'session_id': sid, 'connection_id': connection_id}
            # )
            await session.dispatch(data)
            # logger.debug(
            #     f"send_to_event_stream: Successfully dispatched event to session SID={sid}",
            #     extra={'session_id': sid, 'connection_id': connection_id}
            # )
            return

        logger.error(
            f"send_to_event_stream: Found SID={sid} for ConnID={connection_id}, but no active session instance found in _local_agent_loops_by_sid.",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        raise RuntimeError(f'no_connected_session:{connection_id}:{sid}')

    async def disconnect_from_session(self, connection_id: str):
        # logger.debug(
        #     f'disconnect_from_session: Processing disconnect for ConnID={connection_id}',
        #     extra={'connection_id': connection_id}
        # )
        sid = self._local_connection_id_to_session_id.pop(connection_id, None)
        # logger.debug(
        #     f'disconnect_from_session: Removed mapping ConnID={connection_id} -> SID={sid}',
        #     extra={'session_id': sid, 'connection_id': connection_id}
        # )
        if not sid:
            logger.warning(
                f'disconnect_from_session: No SID mapping found for disconnected ConnID={connection_id}. Possibly already disconnected or never fully joined.',
                extra={'connection_id': connection_id}
            )
            return
        # logger.debug(
        #     f"disconnect_from_session: Connection ConnID={connection_id} removed. Session SID={sid} may remain active if other connections exist or if detached.",
        #     extra={'session_id': sid, 'connection_id': connection_id}
        # )

    async def close_session(self, sid: str):
        # logger.debug(
        #     f"close_session: Request received to close session SID={sid}",
        #     extra={'session_id': sid}
        # )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            # logger.debug(
            #     f"close_session: Session SID={sid} found. Proceeding with closure.",
            #     extra={'session_id': sid}
            # )
            await self._close_session(sid)
        else:
            logger.warning(
                f"close_session: Request to close session SID={sid}, but no active session found in _local_agent_loops_by_sid.",
                extra={'session_id': sid}
            )

    async def _close_session(self, sid: str):
        # logger.debug(
        #     f'_close_session: Starting closure process for SID={sid}',
        #     extra={'session_id': sid}
        # )
        connection_ids_to_remove = [
            connection_id
            for connection_id, conn_sid in self._local_connection_id_to_session_id.items()
            if sid == conn_sid
        ]
        if connection_ids_to_remove:
            # logger.debug(
            #     f'_close_session: Removing {len(connection_ids_to_remove)} connection mappings associated with SID={sid}: {connection_ids_to_remove}',
            #     extra={'session_id': sid}
            # )
            for connection_id in connection_ids_to_remove:
                self._local_connection_id_to_session_id.pop(connection_id, None)
        else:
            logger.debug(
                f"_close_session: No active connection mappings found for SID={sid}.",
                extra={'session_id': sid}
            )

        session = self._local_agent_loops_by_sid.pop(sid, None)
        if not session:
            logger.warning(
                f'_close_session: Session SID={sid} was already removed from active loops before close operation could complete.',
                extra={'session_id': sid}
            )
            return

        try:
            # logger.debug(
            #     f'_close_session: Calling session.close() for SID={session.sid}',
            #     extra={'session_id': sid}
            # )
            await session.close()
            # logger.debug(
            #     f'_close_session: Successfully closed session SID={session.sid}',
            #     extra={'session_id': sid}
            # )
        except Exception as e:
            logger.error(
                f"_close_session: Error during session.close() for SID={sid}: {e}",
                exc_info=True,
                extra={'session_id': sid}
            )

    @classmethod
    def get_instance(
        cls,
        sio: socketio.AsyncServer,
        config: AppConfig,
        file_store: FileStore,
        server_config: ServerConfig,
        monitoring_listener: MonitoringListener | None,
    ) -> ConversationManager:
        # logger.debug(f"StandaloneConversationManager.get_instance: Creating new instance.")
        return StandaloneConversationManager(
            sio,
            config,
            file_store,
            server_config,
            monitoring_listener or MonitoringListener(),
        )

    def _create_conversation_update_callback(
        self, user_id: str,  conversation_id: str
    ) -> Callable:
        # logger.debug(
        #     f"_create_conversation_update_callback: Creating callback for SID={conversation_id}, UserID={user_id}",
        #     extra={'session_id': conversation_id, 'user_id': user_id}
        # )
        def callback(*args, **kwargs):
            event_type = args[0].__class__.__name__ if args else "UnknownEvent"
            # logger.debug(
            #     f"_conversation_update_callback: Triggered for SID={conversation_id} by event: {event_type}. Scheduling timestamp update.",
            #     extra={'session_id': conversation_id, 'event_type': event_type}
            # )
            call_async_from_sync(
                self._update_timestamp_for_conversation,
                GENERAL_TIMEOUT,
                user_id,
                conversation_id,
            )
        return callback

    async def _update_timestamp_for_conversation(
        self, user_id: str, conversation_id: str
    ):
        # logger.debug(
        #     f"_update_timestamp_for_conversation: Attempting update for SID={conversation_id}, UserID={user_id}",
        #     extra={'session_id': conversation_id, 'user_id': user_id}
        # )
        try:
            conversation_store = await self._get_conversation_store(user_id)
            # logger.debug(
            #     f"_update_timestamp_for_conversation: Getting metadata for SID={conversation_id}",
            #     extra={'session_id': conversation_id}
            # )
            conversation = await conversation_store.get_metadata(conversation_id)
            if conversation:
                new_timestamp = datetime.now(timezone.utc)
                conversation.last_updated_at = new_timestamp
                # logger.debug(
                #     f"_update_timestamp_for_conversation: Saving updated metadata for SID={conversation_id} with timestamp {new_timestamp.isoformat()}",
                #     extra={'session_id': conversation_id}
                # )
                await conversation_store.save_metadata(conversation)
                # logger.debug(
                #     f"_update_timestamp_for_conversation: Successfully updated timestamp for SID={conversation_id}",
                #     extra={'session_id': conversation_id}
                # )
            else:
                logger.warning(
                    f"_update_timestamp_for_conversation: Could not find conversation metadata for SID={conversation_id} to update timestamp.",
                    extra={'session_id': conversation_id}
                )
        except Exception as e:
            logger.error(
                f"_update_timestamp_for_conversation: Error updating timestamp for conversation SID={conversation_id}: {e}",
                exc_info=True,
                extra={'session_id': conversation_id}
            )


def _last_updated_at_key(conversation: ConversationMetadata) -> float:
    last_updated_at = conversation.last_updated_at
    if last_updated_at is None:
        # logger.debug(
        #     f"_last_updated_at_key: Conversation SID={conversation.conversation_id} has None last_updated_at. Using 0.0 for sorting."
        # )
        return 0.0
    return last_updated_at.timestamp()

'''

openhands\storage\conversation\file_conversation_store.py:-
'''
# openhands/storage/conversation/file_conversation_store.py
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from pydantic import TypeAdapter

from openhands.core.config.app_config import AppConfig
from openhands.core.logger import openhands_logger as logger
from openhands.storage import get_file_store
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.data_models.conversation_metadata_result_set import (
    ConversationMetadataResultSet,
)
from openhands.storage.files import FileStore
from openhands.storage.locations import (
    CONVERSATION_BASE_DIR,
    get_conversation_metadata_filename,
    # Import the user-aware directory function
    get_conversation_dir,
)
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.search_utils import offset_to_page_id, page_id_to_offset

conversation_metadata_type_adapter = TypeAdapter(ConversationMetadata)


@dataclass
class FileConversationStore(ConversationStore):
    file_store: FileStore
    # Store user_id for path construction
    user_id: str
    
    async def save_metadata(self, metadata: ConversationMetadata) -> None:
        # Ensure metadata user_id matches the store's user_id if set
        if self.user_id and metadata.user_id != self.user_id:
             logger.error(f"User ID mismatch! Store user: {self.user_id}, Metadata user: {metadata.user_id}. Cannot save.")
             raise ValueError("User ID mismatch during metadata save.")

        json_str = conversation_metadata_type_adapter.dump_json(metadata)
        # === FIX: Use user_id when getting path ===
        path = self.get_conversation_metadata_filename(metadata.conversation_id, self.user_id)
        logger.debug(f"FileConversationStore.save_metadata: Saving to path: {path}")
        # ===========================================
        await call_sync_from_async(self.file_store.write, path, json_str)

    async def get_metadata(self, conversation_id: str) -> ConversationMetadata:
        # === FIX: Use user_id when getting path ===
        path = self.get_conversation_metadata_filename(conversation_id, self.user_id)
        logger.debug(f"FileConversationStore.get_metadata: Reading from path: {path}")
        # ===========================================
        try:
            json_str = await call_sync_from_async(self.file_store.read, path)
        except FileNotFoundError:
            logger.warning(f"FileConversationStore.get_metadata: Metadata file not found at {path}")
            # Optionally, check the old path for backward compatibility during migration
            old_path = self.get_conversation_metadata_filename(conversation_id, None) # Check path without user_id
            logger.debug(f"FileConversationStore.get_metadata: Checking old path for compatibility: {old_path}")
            try:
                json_str = await call_sync_from_async(self.file_store.read, old_path)
                logger.warning(f"FileConversationStore.get_metadata: Found metadata at OLD path {old_path}. Consider migration.")
            except FileNotFoundError:
                 logger.error(f"FileConversationStore.get_metadata: Metadata not found at new path ({path}) or old path ({old_path}).")
                 raise # Re-raise the original FileNotFoundError

        # Temp: force int to str to stop pydandic being, well... pedantic
        json_obj = json.loads(json_str)
        # Removed created_at check here as FileNotFoundError handles it

        # Validate user_id if store is user-specific
        if self.user_id and json_obj.get('user_id') != self.user_id:
             logger.error(f"User ID mismatch! Store user: {self.user_id}, Metadata user: {json_obj.get('user_id')}. Access denied.")
             # Raise a more specific error or return None/empty based on desired behavior
             raise PermissionError(f"Conversation {conversation_id} does not belong to user {self.user_id}")

        result = conversation_metadata_type_adapter.validate_python(json_obj)
        return result

    async def delete_metadata(self, conversation_id: str) -> None:
        # === FIX: Use user_id when getting path ===
        # Delete the whole user-specific conversation directory
        path = get_conversation_dir(conversation_id, self.user_id)
        logger.debug(f"FileConversationStore.delete_metadata: Deleting directory: {path}")
        # ===========================================
        try:
             await call_sync_from_async(self.file_store.delete, path)
             logger.debug(f"FileConversationStore.delete_metadata: Successfully deleted {path}")
        except FileNotFoundError:
             logger.warning(f"FileConversationStore.delete_metadata: Directory not found for deletion: {path}. Checking old path.")
             old_path = get_conversation_dir(conversation_id, None)
             try:
                  await call_sync_from_async(self.file_store.delete, old_path)
                  logger.debug(f"FileConversationStore.delete_metadata: Successfully deleted OLD path {old_path}")
             except FileNotFoundError:
                   logger.error(f"FileConversationStore.delete_metadata: Directory not found at new path ({path}) or old path ({old_path}).")
                   # Decide if this should raise an error or just log
                   raise # Re-raise error if deletion target must exist


    async def exists(self, conversation_id: str) -> bool:
        path = self.get_conversation_metadata_filename(conversation_id, self.user_id)

        # ↓ Downgrade to info, because this runs on every check
        logger.debug("STORE.EX | attempting | path=%s", path)

        try:
            await call_sync_from_async(self.file_store.read, path)

            # ↓ New concise exit‑point log
            logger.debug("STORE.EX | path_checked=%s exists=True", path)
            return True

        except FileNotFoundError:
            old_path = self.get_conversation_metadata_filename(conversation_id, None)

            try:
                await call_sync_from_async(self.file_store.read, old_path)
                logger.debug("STORE.EX | path_checked=%s exists=False (found at old=%s)", path, old_path)
                return False  # strict isolation

            except FileNotFoundError:
                logger.debug("STORE.EX | path_checked=%s exists=False (none)", path)
                return False


    async def search(
        self,
        page_id: str | None = None,
        limit: int = 20,
    ) -> ConversationMetadataResultSet:
        conversations: list[ConversationMetadata] = []
        # === FIX: Search within the user's directory if user_id is set ===
        if self.user_id:
            # Construct the path to the user's conversations directory
            metadata_base_dir = f'users/{self.user_id}/conversations/'
            logger.debug(f"FileConversationStore.search: Searching within user directory: {metadata_base_dir}")
        else:
            # Fallback to the old base directory if no user_id
            metadata_base_dir = CONVERSATION_BASE_DIR + '/'
            logger.debug(f"FileConversationStore.search: Searching within base directory: {metadata_base_dir}")
        # ================================================================

        try:
            # List directories (each directory name is a conversation_id)
            # Note: file_store.list might need adjustment if it doesn't list directories effectively
            # This assumes listing 'users/user_id/conversations/' returns paths like
            # 'users/user_id/conversations/conv_id_1/', 'users/user_id/conversations/conv_id_2/'
            listed_paths = await call_sync_from_async(self.file_store.list, metadata_base_dir)
            # Extract conversation IDs (the directory names)
            conversation_ids = []
            for path in listed_paths:
                 # Ensure path ends with '/' for reliable splitting
                 norm_path = path if path.endswith('/') else path + '/'
                 # Split and get the second-to-last part (the conversation ID)
                 parts = norm_path.rstrip('/').split('/')
                 if len(parts) >= 2:
                      conv_id = parts[-1]
                      # Basic check to avoid hidden files/dirs like .DS_Store
                      if not conv_id.startswith('.'):
                           conversation_ids.append(conv_id)
            logger.debug(f"FileConversationStore.search: Found potential conversation IDs: {conversation_ids}")

        except FileNotFoundError:
            logger.warning(f"FileConversationStore.search: Directory not found: {metadata_base_dir}")
            return ConversationMetadataResultSet([])

        num_conversations = len(conversation_ids)
        start = page_id_to_offset(page_id)
        end = min(limit + start, num_conversations)

        # Fetch metadata only for the relevant IDs
        conversations_to_fetch = conversation_ids # We'll sort *after* fetching

        fetched_conversations = []
        for conversation_id in conversations_to_fetch:
            try:
                # Use self.get_metadata which now correctly uses user_id
                metadata = await self.get_metadata(conversation_id)
                fetched_conversations.append(metadata)
            except Exception as e:
                logger.warning(
                    f'FileConversationStore.search: Could not load metadata for conversation: {conversation_id}. Error: {e}'
                )

        # Sort fetched conversations and apply pagination
        fetched_conversations.sort(key=_sort_key, reverse=True)
        paginated_conversations = fetched_conversations[start:end]
        next_page_id = offset_to_page_id(end, end < len(fetched_conversations)) # Use length of *fetched* list for next page check

        logger.debug(f"FileConversationStore.search: Returning {len(paginated_conversations)} conversations. Next page ID: {next_page_id}")
        return ConversationMetadataResultSet(paginated_conversations, next_page_id)

    def get_conversation_metadata_filename(self, conversation_id: str, user_id: str) -> str:
        # Pass user_id to the location function
        return get_conversation_metadata_filename(conversation_id, user_id)

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str,
    ) -> FileConversationStore:
        logger.debug(f"FileConversationStore.get_instance: Creating instance for UserID={user_id}")
        file_store = get_file_store(config.file_store, config.file_store_path)
        return FileConversationStore(file_store=file_store, user_id=user_id)
        # =============================================


def _sort_key(conversation: ConversationMetadata) -> str:
    created_at = conversation.created_at
    if created_at:
        # Ensure timezone-aware comparison if needed, though ISO format sorts correctly
        return created_at.isoformat()
    logger.debug(f"_sort_key: Conversation SID={conversation.conversation_id} has no created_at. Using empty string.")
    return '' # Handle cases where created_at might be missing
'''
openhands\events\stream.py:-
'''
import asyncio
import os
import queue
import threading
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from enum import Enum
from functools import partial
from typing import Any, AsyncIterator, Callable, Iterable, TYPE_CHECKING

from openhands.core.logger import openhands_logger as logger
from openhands.events.event import Event, EventSource
from openhands.events.serialization.event import event_from_dict, event_to_dict
from openhands.io import json
from openhands.storage import FileStore
from openhands.storage.locations import (
    get_conversation_dir,
    get_conversation_event_filename,
    get_conversation_events_dir,
)
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.shutdown_listener import should_continue

if TYPE_CHECKING:
    # This is to avoid circular import, EventStream is used in type hints for callbacks
    _EventStreamSelf = Any
else:
    _EventStreamSelf = 'EventStream'


class EventStreamSubscriber(str, Enum):
    AGENT_CONTROLLER = 'agent_controller'
    SECURITY_ANALYZER = 'security_analyzer'
    RESOLVER = 'openhands_resolver'
    SERVER = 'server'
    RUNTIME = 'runtime'
    MEMORY = 'memory'
    MAIN = 'main'
    TEST = 'test'


async def session_exists(
    sid: str, file_store: FileStore, user_id: str | None # Allow user_id to be None
) -> bool:
    # Log session existence check start
    logger.debug(f"session_exists called with sid={sid}, user_id={user_id}")
    directory = get_conversation_dir(sid, user_id)
    logger.debug(f"Computed conversation directory: {directory}")
    try:
        logger.debug("Calling file_store.list to check session directory existence...")
        await call_sync_from_async(file_store.list, directory)
        logger.debug("file_store.list completed successfully, session exists")
        return True
    except FileNotFoundError as e:
        logger.debug(f"FileNotFoundError: session directory not found: {e}")
        return False
    except Exception as e:
        logger.debug(f"Unexpected error in session_exists: {e}")
        raise


class AsyncEventStreamWrapper:
    def __init__(self, event_stream: 'EventStream', *args: Any, **kwargs: Any) -> None:
        self.event_stream = event_stream
        self.args = args
        self.kwargs = kwargs

    async def __aiter__(self) -> AsyncIterator[Event]:
        loop = asyncio.get_running_loop()

        # Create an async generator that yields events
        for event in self.event_stream.get_events(*self.args, **self.kwargs):
            # Run the blocking get_events() in a thread pool
            def get_event(e: Event = event) -> Event:
                return e

            yield await loop.run_in_executor(None, get_event)

class EventStream:
    sid: str
    user_id: str | None
    agent_name: str | None
    file_store: FileStore
    secrets: dict[str, str]
    # For each subscriber ID, there is a map of callback functions - useful
    # when there are multiple listeners
    _subscribers: dict[str, dict[str, Callable[[Event, _EventStreamSelf], None]]] # Callback now takes Event and EventStream
    _cur_id: int = 0
    _lock: threading.Lock
    _queue: queue.Queue[Event]
    _queue_thread: threading.Thread
    _queue_loop: asyncio.AbstractEventLoop | None
    _thread_pools: dict[str, dict[str, ThreadPoolExecutor]]
    _thread_loops: dict[str, dict[str, asyncio.AbstractEventLoop]]

    def __init__(self, sid: str, file_store: FileStore, user_id: str | None, agent_name: str | None = None):
        # Log session initialization
        logger.debug(f"Initializing EventStream for sid={sid}, user_id={user_id}, agent_name={agent_name}")
        self.sid = sid
        self.file_store = file_store
        self.user_id = user_id
        self.agent_name = agent_name
        self._stop_flag = threading.Event()
        self._closed = False
        self._queue: queue.Queue[Event] = queue.Queue()
        self._thread_pools = {}
        self._thread_loops = {}
        self._queue_loop = None
        self._queue_thread = threading.Thread(target=self._run_queue_loop, name=f"EventStreamQueue-{sid}-{agent_name or 'shared'}")
        self._queue_thread.daemon = True
        self._queue_thread.start()
        self._subscribers = {}
        self._lock = threading.Lock()
        self._cur_id = 0
        self.secrets = {}

        # load the stream
        self.__post_init__()
        

    def __post_init__(self) -> None:
        # Log retrieval of stored events
        logger.debug(f"Retrieving events for session {self.sid}, user {self.user_id}, agent {self.agent_name}")
        
        all_event_filenames = []

        # Path 1: Current agent-specific path
        events_dir_agent_specific = get_conversation_events_dir(self.sid, self.user_id, self.agent_name)
        try:
            all_event_filenames.extend(self.file_store.list(events_dir_agent_specific))
            logger.debug(f"Found {len(all_event_filenames)} events in agent-specific path: {events_dir_agent_specific}")
        except FileNotFoundError:
            logger.debug(f'No events found for session {self.sid}, agent {self.agent_name} at {events_dir_agent_specific}')

        # Path 2: Fallback to shared path if agent_name is specified and agent-specific path yielded no events
        # This helps load history if transitioning from shared to agent-specific for an existing session
        if self.agent_name and not all_event_filenames:
            events_dir_shared = get_conversation_events_dir(self.sid, self.user_id, None)
            try:
                shared_events = self.file_store.list(events_dir_shared)
                all_event_filenames.extend(shared_events)
                logger.debug(f"Found {len(shared_events)} events in shared path (fallback): {events_dir_shared}")
            except FileNotFoundError:
                logger.debug(f'No events found at shared path {events_dir_shared} either.')
        
        # Path 3: Legacy fallback (user_id/sid swap, shared events)
        # This is typically for older sessions before user_id was consistently in the primary path slot.
        # This should ideally also check a shared path (agent_name=None).
        if not all_event_filenames and self.user_id: # Only if user_id was present
            # Assuming the legacy structure had sid where user_id is now, and user_id where sid is now.
            # And it was a shared event log.
            events_dir_legacy_shared = get_conversation_events_dir(sid=self.user_id, user_id=self.sid, agent_name=None)
            try:
                legacy_events = self.file_store.list(events_dir_legacy_shared)
                all_event_filenames.extend(legacy_events)
                logger.debug(f"Found {len(legacy_events)} events in legacy shared path (fallback): {events_dir_legacy_shared}")
            except FileNotFoundError:
                logger.debug(f'No events found for session {self.sid} at legacy shared path {events_dir_legacy_shared}')
        
        # Deduplicate filenames in case fallbacks listed the same directory (e.g., agent_name=None initially)
        # This is unlikely if paths are truly distinct but safe.
        unique_event_filenames = sorted(list(set(all_event_filenames)))

        if not unique_event_filenames:
            self._cur_id = 0
            return

        # if we have events, we need to find the highest id to prepare for new events
        for event_str in unique_event_filenames:
            id_val = self._get_id_from_filename(event_str)
            if id_val >= self._cur_id:
                self._cur_id = id_val + 1
        logger.debug(f"Event stream for agent '{self.agent_name}' initialized. Next event ID will be: {self._cur_id}")


    def _init_thread_loop(self, subscriber_id: str, callback_id: str) -> None:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        if subscriber_id not in self._thread_loops:
            self._thread_loops[subscriber_id] = {}
        self._thread_loops[subscriber_id][callback_id] = loop

    def close(self) -> None:
        if self._closed:
            return
        self._closed = True
        logger.warning(
            f"==> EventStream.close() called for sid={self.sid}, agent={self.agent_name}"
        )
        logger.debug(f"Closing EventStream for sid={self.sid}, agent={self.agent_name}")
        self._stop_flag.set()
        if self._queue_thread.is_alive():
            self._queue_thread.join(timeout=5.0)  # Add timeout to join
            if self._queue_thread.is_alive():
                logger.warning(
                    f"EventStream queue thread for sid={self.sid}, agent={self.agent_name} did not terminate gracefully."
                )

        subscriber_ids = list(self._subscribers.keys())
        for subscriber_id in subscriber_ids:
            callback_ids = list(self._subscribers[subscriber_id].keys())
            for callback_id in callback_ids:
                self._clean_up_subscriber(subscriber_id, callback_id)

        # Clear queue
        while not self._queue.empty():
            try:
                self._queue.get_nowait()
            except queue.Empty:
                break
        logger.info(f"EventStream closed for sid={self.sid}, agent={self.agent_name}")

    def _clean_up_subscriber(self, subscriber_id: str, callback_id: str) -> None:
        logger.debug(f"Cleaning up subscriber {subscriber_id}/{callback_id} for agent {self.agent_name}")
        if subscriber_id not in self._subscribers:
            logger.warning(f'Subscriber not found during cleanup: {subscriber_id}')
            return
        if callback_id not in self._subscribers[subscriber_id]:
            logger.warning(f'Callback not found during cleanup: {callback_id}')
            return
        
        # Stop and close the asyncio event loop for the subscriber thread
        if (
            subscriber_id in self._thread_loops
            and callback_id in self._thread_loops[subscriber_id]
        ):
            loop = self._thread_loops[subscriber_id][callback_id]
            if loop.is_running():
                loop.call_soon_threadsafe(loop.stop) # Request stop
            # Give some time for tasks to finish, then close
            # Note: Direct loop.close() can be problematic if tasks are pending.
            # Consider a more robust shutdown if issues arise.
            try:
                # Ensure all tasks are given a chance to complete or cancel
                # This is a simplified shutdown. For robust handling, might need to gather all tasks and await/cancel them.
                # loop.run_until_complete(loop.shutdown_asyncgens()) # If using async generators
                # loop.run_until_complete(loop.shutdown_default_executor()) # If using default executor
                if not loop.is_closed():
                    loop.close()
            except Exception as e:
                logger.warning(
                    f'Error closing loop for {subscriber_id}/{callback_id} on agent {self.agent_name}: {e}'
                )
            del self._thread_loops[subscriber_id][callback_id]

        # Shutdown the ThreadPoolExecutor
        if (
            subscriber_id in self._thread_pools
            and callback_id in self._thread_pools[subscriber_id]
        ):
            pool = self._thread_pools[subscriber_id][callback_id]
            pool.shutdown(wait=True) # Wait for tasks to complete
            del self._thread_pools[subscriber_id][callback_id]

        del self._subscribers[subscriber_id][callback_id]
        logger.debug(f"Finished cleaning up subscriber {subscriber_id}/{callback_id} for agent {self.agent_name}")

    @staticmethod
    def _get_id_from_filename(filename: str) -> int:
        try:
            # Ensure we only split the actual filename, not directory parts
            return int(os.path.basename(filename).split('.')[0])
        except ValueError:
            logger.warning(f'get id from filename ({filename}) failed.')
            return -1

    def get_events(
        self,
        start_id: int = 0,
        end_id: int | None = None,
        reverse: bool = False,
        filter_out_type: tuple[type[Event], ...] | None = None,
        filter_hidden: bool = False,
    ) -> Iterable[Event]:
        """
        Retrieve events from the event stream, optionally filtering out events of a given type
        and events marked as hidden.

        Args:
            start_id: The ID of the first event to retrieve. Defaults to 0.
            end_id: The ID of the last event to retrieve. Defaults to the last event in the stream.
            reverse: Whether to retrieve events in reverse order. Defaults to False.
            filter_out_type: A tuple of event types to filter out. Typically used to filter out backend events from the agent.
            filter_hidden: If True, filters out events with the 'hidden' attribute set to True.

        Yields:
            Events from the stream that match the criteria.
        """
        # Log event retrieval parameters
        logger.debug(f"Retrieving events for session {self.sid}, user {self.user_id}, agent {self.agent_name}, start_id={start_id}, end_id={end_id}, reverse={reverse}")

        def should_filter(event: Event) -> bool:
            if filter_hidden and hasattr(event, 'hidden') and event.hidden:
                return True
            if filter_out_type is not None and isinstance(event, filter_out_type):
                return True
            return False

        if reverse:
            current_event_id = (self._cur_id - 1) if end_id is None else end_id
            while current_event_id >= start_id and should_continue():
                try:
                    event = self.get_event(current_event_id)
                    if not should_filter(event):
                        yield event
                except FileNotFoundError:
                    logger.debug(f'No event found for ID {current_event_id} (reverse iteration) on agent {self.agent_name}')
                current_event_id -= 1
        else:
            current_event_id = start_id
            while should_continue():
                if end_id is not None and current_event_id > end_id:
                    break
                try:
                    event = self.get_event(current_event_id)
                    if not should_filter(event):
                        yield event
                except FileNotFoundError:
                    logger.debug(f"No event found for ID {current_event_id} (forward iteration) on agent {self.agent_name}, stopping.")
                    break # Stop if an event ID is missing in sequential order
                current_event_id += 1

    def get_event(self, id: int) -> Event:
        # Path 1: Try with current agent_name and user_id
        filename_agent_specific = get_conversation_event_filename(self.sid, id, self.user_id, self.agent_name)
        try:
            content = self.file_store.read(filename_agent_specific)
            data = json.loads(content)
            return event_from_dict(data)
        except FileNotFoundError:
            logger.debug(f"Event id={id} not found at agent-specific path for agent '{self.agent_name}': {filename_agent_specific}")

            # Path 2: Fallback to shared path (agent_name=None) if an agent_name was originally specified
            if self.agent_name is not None:
                filename_shared = get_conversation_event_filename(self.sid, id, self.user_id, None)
                try:
                    content = self.file_store.read(filename_shared)
                    data = json.loads(content)
                    logger.debug(f"Found event id={id} in shared path (fallback 1) for agent '{self.agent_name}': {filename_shared}")
                    return event_from_dict(data)
                except FileNotFoundError:
                    logger.debug(f"Event id={id} not found at shared path for agent '{self.agent_name}': {filename_shared}")
            
            # Path 3: Legacy fallback (user_id/sid swap, shared events)
            # This is tried if user_id was present, as the original fallback logic implied.
            if self.user_id:
                # Assuming sid was old user_id, and user_id was old sid, and events were shared.
                filename_legacy_shared = get_conversation_event_filename(sid=self.user_id, id=id, user_id=self.sid, agent_name=None)
                try:
                    content = self.file_store.read(filename_legacy_shared)
                    data = json.loads(content)
                    logger.debug(f"Found event id={id} in legacy shared path (fallback 2) for agent '{self.agent_name}': {filename_legacy_shared}")
                    return event_from_dict(data)
                except FileNotFoundError:
                    logger.debug(f"Event id={id} not found at legacy shared path for agent '{self.agent_name}': {filename_legacy_shared}")

            # If all fallbacks fail, raise the error for the primary (agent-specific) path
            raise FileNotFoundError(f"Event file not found for id {id} for agent '{self.agent_name}' at primary path {filename_agent_specific} or any fallback paths.")

    def get_latest_event(self) -> Event:
        if self._cur_id == 0:
            raise FileNotFoundError(f"No events in the stream for agent '{self.agent_name}' to get the latest event.")
        return self.get_event(self._cur_id - 1)

    def get_latest_event_id(self) -> int:
        return self._cur_id - 1

    def subscribe(
        self,
        subscriber_id: EventStreamSubscriber,
        callback: Callable[[Event, _EventStreamSelf], None], # Callback now takes Event and EventStream
        callback_id: str,
    ) -> None:
        sub_id_val = subscriber_id.value
        initializer = partial(self._init_thread_loop, sub_id_val, callback_id) # Use .value for Enum
        # Using a more descriptive thread name prefix
        thread_name = f"EventStream-{self.sid}-{self.agent_name or 'shared'}-{sub_id_val}-{callback_id}"
        pool = ThreadPoolExecutor(max_workers=1, thread_name_prefix=thread_name, initializer=initializer)
        
        if sub_id_val not in self._subscribers:
            self._subscribers[sub_id_val] = {}
            self._thread_pools[sub_id_val] = {}

        if callback_id in self._subscribers[sub_id_val]:
            # Clean up existing before re-subscribing to avoid resource leaks
            logger.warning(f'Callback ID {callback_id} on subscriber {sub_id_val} for agent {self.agent_name} already exists. Cleaning up old one first.')
            self._clean_up_subscriber(sub_id_val, callback_id)
            # raise ValueError(
            #     f'Callback ID on subscriber {subscriber_id.value} already exists: {callback_id}'
            # )

        self._subscribers[sub_id_val][callback_id] = callback
        self._thread_pools[sub_id_val][callback_id] = pool
        logger.info(f"Subscribed {sub_id_val}/{callback_id} to event stream for sid={self.sid}, agent={self.agent_name or 'shared'}")


    def unsubscribe(
        self, subscriber_id: EventStreamSubscriber, callback_id: str
    ) -> None:
        sub_id_val = subscriber_id.value
        if sub_id_val not in self._subscribers:
            logger.warning(f'Subscriber not found during unsubscribe: {sub_id_val} for agent {self.agent_name}')
            return

        if callback_id not in self._subscribers[sub_id_val]:
            logger.warning(f'Callback not found during unsubscribe for {sub_id_val}: {callback_id} for agent {self.agent_name}')
            return

        self._clean_up_subscriber(sub_id_val, callback_id)
        logger.info(f"Unsubscribed {sub_id_val}/{callback_id} from event stream for sid={self.sid}, agent={self.agent_name or 'shared'}")


    def add_event(self, event: Event, source: EventSource) -> None:
        if event.id != Event.INVALID_ID:
            raise ValueError(
                f'Event already has an ID:{event.id}. It was probably added back to the EventStream for agent {self.agent_name} from inside a handler, triggering a loop.'
            )
        with self._lock:
            event._id = self._cur_id  # type: ignore [attr-defined]
            self._cur_id += 1
        
        event_type_name = type(event).__name__
        logger.debug(f'Adding {event_type_name} id={event.id} from {source.name} to stream for agent {self.agent_name or "shared"}')
        
        event._timestamp = datetime.now().isoformat()
        event._source = source  # type: ignore [attr-defined]
        data = event_to_dict(event)
        data = self._replace_secrets(data) # Sanitize secrets before writing
        
        # event_from_dict(data) # This was here, maybe to re-validate, but seems redundant if we just wrote it
                                # Keeping it commented out as it might be a source of an issue if data is mutated
                                # and then used by _queue.put(event) if `event` object was intended.
                                # The current code puts the original `event` object in the queue, which is fine.
        
        if event.id is not None: # Should always be true due to lock assignment
            filename_to_write = get_conversation_event_filename(self.sid, event.id, self.user_id, self.agent_name)
            self.file_store.write(
                filename_to_write, json.dumps(data)
            )
            logger.debug(f"Event id={event.id} for agent {self.agent_name or 'shared'} written to {filename_to_write}")
        
        self._queue.put(event) # Put the original, in-memory event object

    def set_secrets(self, secrets: dict[str, str]) -> None:
        self.secrets = secrets.copy()

    def update_secrets(self, secrets: dict[str, str]) -> None:
        self.secrets.update(secrets)

    def _replace_secrets(self, data: dict[str, Any]) -> dict[str, Any]:
        # Protect against very large or deeply nested data structures if they are not expected
        # This is a basic check; more sophisticated checks might be needed for production systems.
        MAX_DEPTH = 20 
        
        def recursive_replace(current_data, depth):
            if depth > MAX_DEPTH:
                logger.warning("Max recursion depth reached in _replace_secrets. Skipping deeper levels.")
                return current_data

            if isinstance(current_data, dict):
                new_dict = {}
                for key, value in current_data.items():
                    new_dict[key] = recursive_replace(value, depth + 1)
                return new_dict
            elif isinstance(current_data, list):
                new_list = []
                for item in current_data:
                    new_list.append(recursive_replace(item, depth + 1))
                return new_list
            elif isinstance(current_data, str):
                temp_val = current_data
                for secret_val in self.secrets.values():
                    if secret_val and isinstance(secret_val, str) and secret_val in temp_val: # Ensure secret_val is not empty and is a string
                        temp_val = temp_val.replace(secret_val, '<secret_hidden>')
                return temp_val
            return current_data

        return recursive_replace(data, 0)


    def _run_queue_loop(self) -> None:
        self._queue_loop = asyncio.new_event_loop()
        asyncio.set_event_loop(self._queue_loop)
        try:
            logger.debug(f"Starting event processing queue loop for sid={self.sid}, agent={self.agent_name or 'shared'}")
            self._queue_loop.run_until_complete(self._process_queue())
        except Exception as e:
            logger.error(f"Exception in _run_queue_loop for sid={self.sid}, agent={self.agent_name or 'shared'}: {e}", exc_info=True)
        finally:
            if self._queue_loop and not self._queue_loop.is_closed():
                self._queue_loop.close()
            logger.debug(f"Event processing queue loop stopped for sid={self.sid}, agent={self.agent_name or 'shared'}")


    async def _process_queue(self) -> None:
        while should_continue() and not self._stop_flag.is_set():
            event_to_process: Event | None = None
            try:
                event_to_process = self._queue.get(timeout=0.1) # Non-blocking get with timeout
            except queue.Empty:
                await asyncio.sleep(0.01) # Brief sleep to prevent busy-waiting if queue is often empty
                continue
            
            if event_to_process is None: # Should not happen with timeout, but as a safeguard
                continue

            # pass each event to each callback in order
            # Make a copy of subscriber keys for safe iteration if _subscribers can change during iteration
            subscriber_keys = list(self._subscribers.keys())
            for (
                key_sub_id_val
            ) in subscriber_keys:  # Iterate over sorted keys if order matters, e.g. sorted(subscriber_keys)
                if key_sub_id_val not in self._subscribers:  # Check if subscriber was removed
                    continue
                callbacks_for_sub = self._subscribers[key_sub_id_val]
                callback_ids = list(callbacks_for_sub.keys())  # Copy for safe iteration
                for cb_id in callback_ids:
                    if cb_id not in callbacks_for_sub:  # Check if callback was removed
                        continue

                    actual_callback = callbacks_for_sub[cb_id]
                    thread_pool = self._thread_pools.get(key_sub_id_val, {}).get(
                        cb_id
                    )  # Safely get pool

                    if thread_pool and not getattr(
                        thread_pool, '_shutdown', True
                    ):  # Check if pool exists and is not shut down
                        try:
                            # Pass self (the current EventStream instance) as the second argument
                            future = thread_pool.submit(
                                actual_callback, event_to_process, self
                            )
                            # Consider adding timeout to future.result() if callbacks can hang
                            future.add_done_callback(
                                self._make_error_handler(cb_id, key_sub_id_val)
                            )
                        except RuntimeError as e:  # Catch if pool is shutting down
                            logger.error(
                                f"RuntimeError submitting task to pool for {key_sub_id_val}/{cb_id} (agent {self.agent_name}): {e}"
                            )
                        except Exception as e:  # Catch other submission errors
                            logger.error(
                                f"Error submitting task to pool for {key_sub_id_val}/{cb_id} (agent {self.agent_name}): {e}",
                                exc_info=True,
                            )
                    elif thread_pool and getattr(thread_pool, '_shutdown', False):
                        logger.warning(
                            f"ThreadPoolExecutor for {key_sub_id_val}/{cb_id} (agent {self.agent_name}) is shutdown. Cannot submit event."
                        )
                    else:
                        logger.warning(
                            f"ThreadPoolExecutor not found or already shutdown for {key_sub_id_val}/{cb_id} (agent {self.agent_name})."
                        )


    def _make_error_handler(
        self, callback_id: str, subscriber_id: str 
    ) -> Callable[[Any], None]:
        def _handle_callback_error(fut: Any) -> None:
            try:
                # This will raise any exception that occurred during callback execution
                fut.result(timeout=10.0) # Increased timeout for callbacks
            except asyncio.TimeoutError:
                logger.error(f'Timeout in event callback {callback_id} for subscriber {subscriber_id} on agent {self.agent_name}')
            except Exception as e:
                logger.error(
                    f'Error in event callback {callback_id} for subscriber {subscriber_id} on agent {self.agent_name}: {str(e)}',
                    exc_info=True # Log full traceback
                )
                # Depending on severity, you might want to re-raise or handle differently
                # For now, just logging. Re-raising might stop the event processing loop.
        return _handle_callback_error

    def filtered_events_by_source(self, source: EventSource) -> Iterable[Event]:
        for event in self.get_events():
            if event.source == source:
                yield event

    def _should_filter_event(
        self,
        event: Event,
        query: str | None = None,
        event_types: tuple[type[Event], ...] | None = None,
        source: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
    ) -> bool:
        """Check if an event should be filtered out based on the given criteria.

        Args:
            event: The event to check
            query: Text to search for in event content
            event_type: Filter by event type classes (e.g., (FileReadAction, ) ).
            source: Filter by event source
            start_date: Filter events after this date (ISO format)
            end_date: Filter events before this date (ISO format)

        Returns:
            bool: True if the event should be filtered out, False if it matches all criteria
        """
        if event_types and not isinstance(event, event_types):
            return True

        if source:
            if event.source is None or event.source.value != source:
                return True

        if start_date and event.timestamp is not None and event.timestamp < start_date:
            return True

        if end_date and event.timestamp is not None and event.timestamp > end_date:
            return True

        # Text search in event content if query provided
        if query:
            event_dict = event_to_dict(event)
            event_str = json.dumps(event_dict).lower()
            if query.lower() not in event_str:
                return True

        return False

    def get_matching_events(
        self,
        query: str | None = None,
        event_types: tuple[type[Event], ...] | None = None,
        source: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        start_id: int = 0,
        limit: int = 100,
        reverse: bool = False,
    ) -> list[Event]:
        """Get matching events from the event stream based on filters.

        Args:
            query: Text to search for in event content
            event_types: Filter by event type classes (e.g., (FileReadAction, ) ).
            source: Filter by event source
            start_date: Filter events after this date (ISO format)
            end_date: Filter events before this date (ISO format)
            start_id: Starting ID in the event stream. Defaults to 0
            limit: Maximum number of events to return. Must be between 1 and 100. Defaults to 100
            reverse: Whether to retrieve events in reverse order. Defaults to False.

        Returns:
            list: List of matching events (as dicts)

        Raises:
            ValueError: If limit is less than 1 or greater than 100
        """
        if not 1 <= limit <= 100:
            raise ValueError('Limit must be between 1 and 100')

        matching_events: list = []

        for event in self.get_events(start_id=start_id, reverse=reverse):
            if self._should_filter_event(
                event, query, event_types, source, start_date, end_date
            ):
                continue

            matching_events.append(event)

            # Stop if we have enough events
            if len(matching_events) >= limit:
                break

        return matching_events
'''
openhands\storage\locations.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/storage/locations.py
#  * Action: REPLACE
#  */
CONVERSATION_BASE_DIR = 'sessions'


def get_conversation_dir(sid: str, user_id: str | None) -> str:
    """
    Returns the base directory for a conversation.
    Path structure:
    - users/{user_id}/conversations/{sid}/  (if user_id is provided)
    - sessions/{sid}/                       (if user_id is None)
    """
    if user_id:
        return f'users/{user_id}/conversations/{sid}/'
    else:
        return f'{CONVERSATION_BASE_DIR}/{sid}/'


def get_conversation_events_dir(sid: str, user_id: str | None, agent_name: str | None = None) -> str:
    """
    Returns the directory for events within a conversation, potentially agent-specific.
    Path structure examples:
    - users/{user_id}/conversations/{sid}/{agent_name}/events/ (user-specific, agent-specific)
    - users/{user_id}/conversations/{sid}/events/           (user-specific, shared)
    - sessions/{sid}/{agent_name}/events/                   (global, agent-specific)
    - sessions/{sid}/events/                               (global, shared)
    """
    base_dir = get_conversation_dir(sid, user_id)
    if agent_name:
        return f'{base_dir}{agent_name}/events/'
    return f'{base_dir}events/'


def get_conversation_event_filename(
    sid: str, id: int, user_id: str | None, agent_name: str | None = None
) -> str:
    """
    Returns the full path to an event file, potentially agent-specific.
    """
    events_dir = get_conversation_events_dir(sid, user_id, agent_name)
    return f'{events_dir}{id}.json'


def get_conversation_metadata_filename(sid: str, user_id: str | None) -> str:
    """
    Returns the full path to the conversation metadata file.
    This remains at the session level, not agent-specific.
    """
    return f'{get_conversation_dir(sid, user_id)}metadata.json'


def get_conversation_init_data_filename(sid: str, user_id: str | None) -> str:
    """
    Returns the full path to the conversation initialization data file.
    This remains at the session level.
    """
    return f'{get_conversation_dir(sid, user_id)}init.json'


def get_conversation_agent_state_filename(sid: str, user_id: str | None) -> str:
    """
    Returns the full path to the agent state pickle file.
    This remains at the session level for now.
    If agent-specific state persistence is needed later, this function would also
    need to accept an agent_name.
    """
    return f'{get_conversation_dir(sid, user_id)}agent_state.pkl'
'''
<files>

<Origainl_files>
openhands/events/stream.py:-
'''
import asyncio
import queue
import threading
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from enum import Enum
from functools import partial
from typing import Callable, Iterable

from openhands.core.logger import openhands_logger as logger
from openhands.events.event import Event, EventSource
from openhands.events.serialization.event import event_from_dict, event_to_dict
from openhands.io import json
from openhands.storage import FileStore
from openhands.storage.locations import (
    get_conversation_dir,
    get_conversation_event_filename,
    get_conversation_events_dir,
)
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.shutdown_listener import should_continue


class EventStreamSubscriber(str, Enum):
    AGENT_CONTROLLER = 'agent_controller'
    SECURITY_ANALYZER = 'security_analyzer'
    RESOLVER = 'openhands_resolver'
    SERVER = 'server'
    RUNTIME = 'runtime'
    MAIN = 'main'
    TEST = 'test'


async def session_exists(sid: str, file_store: FileStore) -> bool:
    try:
        await call_sync_from_async(file_store.list, get_conversation_dir(sid))
        return True
    except FileNotFoundError:
        return False


class AsyncEventStreamWrapper:
    def __init__(self, event_stream, *args, **kwargs):
        self.event_stream = event_stream
        self.args = args
        self.kwargs = kwargs

    async def __aiter__(self):
        loop = asyncio.get_running_loop()

        # Create an async generator that yields events
        for event in self.event_stream.get_events(*self.args, **self.kwargs):
            # Run the blocking get_events() in a thread pool
            yield await loop.run_in_executor(None, lambda e=event: e)  # type: ignore


class EventStream:
    sid: str
    file_store: FileStore
    secrets: dict[str, str]
    # For each subscriber ID, there is a map of callback functions - useful
    # when there are multiple listeners
    _subscribers: dict[str, dict[str, Callable]]
    _cur_id: int = 0
    _lock: threading.Lock
    _queue: queue.Queue[Event]
    _queue_thread: threading.Thread
    _queue_loop: asyncio.AbstractEventLoop | None
    _thread_pools: dict[str, dict[str, ThreadPoolExecutor]]
    _thread_loops: dict[str, dict[str, asyncio.AbstractEventLoop]]

    def __init__(self, sid: str, file_store: FileStore):
        self.sid = sid
        self.file_store = file_store
        self._stop_flag = threading.Event()
        self._queue: queue.Queue[Event] = queue.Queue()
        self._thread_pools = {}
        self._thread_loops = {}
        self._queue_loop = None
        self._queue_thread = threading.Thread(target=self._run_queue_loop)
        self._queue_thread.daemon = True
        self._queue_thread.start()
        self._subscribers = {}
        self._lock = threading.Lock()
        self._cur_id = 0
        self.secrets = {}

        # load the stream
        self.__post_init__()

    def __post_init__(self) -> None:
        try:
            events = self.file_store.list(get_conversation_events_dir(self.sid))
        except FileNotFoundError:
            logger.debug(f'No events found for session {self.sid}')
            self._cur_id = 0
            return

        # if we have events, we need to find the highest id to prepare for new events
        for event_str in events:
            id = self._get_id_from_filename(event_str)
            if id >= self._cur_id:
                self._cur_id = id + 1

    def _init_thread_loop(self, subscriber_id: str, callback_id: str):
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        if subscriber_id not in self._thread_loops:
            self._thread_loops[subscriber_id] = {}
        self._thread_loops[subscriber_id][callback_id] = loop

    def close(self):
        self._stop_flag.set()
        if self._queue_thread.is_alive():
            self._queue_thread.join()

        subscriber_ids = list(self._subscribers.keys())
        for subscriber_id in subscriber_ids:
            callback_ids = list(self._subscribers[subscriber_id].keys())
            for callback_id in callback_ids:
                self._clean_up_subscriber(subscriber_id, callback_id)

        # Clear queue
        while not self._queue.empty():
            self._queue.get()

    def _clean_up_subscriber(self, subscriber_id: str, callback_id: str):
        if subscriber_id not in self._subscribers:
            logger.warning(f'Subscriber not found during cleanup: {subscriber_id}')
            return
        if callback_id not in self._subscribers[subscriber_id]:
            logger.warning(f'Callback not found during cleanup: {callback_id}')
            return
        if (
            subscriber_id in self._thread_loops
            and callback_id in self._thread_loops[subscriber_id]
        ):
            loop = self._thread_loops[subscriber_id][callback_id]
            try:
                loop.stop()
                loop.close()
            except Exception as e:
                logger.warning(
                    f'Error closing loop for {subscriber_id}/{callback_id}: {e}'
                )
            del self._thread_loops[subscriber_id][callback_id]

        if (
            subscriber_id in self._thread_pools
            and callback_id in self._thread_pools[subscriber_id]
        ):
            pool = self._thread_pools[subscriber_id][callback_id]
            pool.shutdown()
            del self._thread_pools[subscriber_id][callback_id]

        del self._subscribers[subscriber_id][callback_id]

    def _get_filename_for_id(self, id: int) -> str:
        return get_conversation_event_filename(self.sid, id)

    @staticmethod
    def _get_id_from_filename(filename: str) -> int:
        try:
            return int(filename.split('/')[-1].split('.')[0])
        except ValueError:
            logger.warning(f'get id from filename ({filename}) failed.')
            return -1

    def get_events(
        self,
        start_id: int = 0,
        end_id: int | None = None,
        reverse: bool = False,
        filter_out_type: tuple[type[Event], ...] | None = None,
        filter_hidden=False,
    ) -> Iterable[Event]:
        """
        Retrieve events from the event stream, optionally filtering out events of a given type
        and events marked as hidden.

        Args:
            start_id: The ID of the first event to retrieve. Defaults to 0.
            end_id: The ID of the last event to retrieve. Defaults to the last event in the stream.
            reverse: Whether to retrieve events in reverse order. Defaults to False.
            filter_out_type: A tuple of event types to filter out. Typically used to filter out backend events from the agent.
            filter_hidden: If True, filters out events with the 'hidden' attribute set to True.

        Yields:
            Events from the stream that match the criteria.
        """

        def should_filter(event: Event):
            if filter_hidden and hasattr(event, 'hidden') and event.hidden:
                return True
            if filter_out_type is not None and isinstance(event, filter_out_type):
                return True
            return False

        if reverse:
            if end_id is None:
                end_id = self._cur_id - 1
            event_id = end_id
            while event_id >= start_id:
                try:
                    event = self.get_event(event_id)
                    if not should_filter(event):
                        yield event
                except FileNotFoundError:
                    logger.debug(f'No event found for ID {event_id}')
                event_id -= 1
        else:
            event_id = start_id
            while should_continue():
                if end_id is not None and event_id > end_id:
                    break
                try:
                    event = self.get_event(event_id)
                    if not should_filter(event):
                        yield event
                except FileNotFoundError:
                    break
                event_id += 1

    def get_event(self, id: int) -> Event:
        filename = self._get_filename_for_id(id)
        content = self.file_store.read(filename)
        data = json.loads(content)
        return event_from_dict(data)

    def get_latest_event(self) -> Event:
        return self.get_event(self._cur_id - 1)

    def get_latest_event_id(self) -> int:
        return self._cur_id - 1

    def subscribe(
        self, subscriber_id: EventStreamSubscriber, callback: Callable, callback_id: str
    ):
        initializer = partial(self._init_thread_loop, subscriber_id, callback_id)
        pool = ThreadPoolExecutor(max_workers=1, initializer=initializer)
        if subscriber_id not in self._subscribers:
            self._subscribers[subscriber_id] = {}
            self._thread_pools[subscriber_id] = {}

        if callback_id in self._subscribers[subscriber_id]:
            raise ValueError(
                f'Callback ID on subscriber {subscriber_id} already exists: {callback_id}'
            )

        self._subscribers[subscriber_id][callback_id] = callback
        self._thread_pools[subscriber_id][callback_id] = pool

    def unsubscribe(self, subscriber_id: EventStreamSubscriber, callback_id: str):
        if subscriber_id not in self._subscribers:
            logger.warning(f'Subscriber not found during unsubscribe: {subscriber_id}')
            return

        if callback_id not in self._subscribers[subscriber_id]:
            logger.warning(f'Callback not found during unsubscribe: {callback_id}')
            return

        self._clean_up_subscriber(subscriber_id, callback_id)

    def add_event(self, event: Event, source: EventSource):
        if hasattr(event, '_id') and event.id is not None:
            raise ValueError(
                f'Event already has an ID:{event.id}. It was probably added back to the EventStream from inside a handler, triggering a loop.'
            )
        with self._lock:
            event._id = self._cur_id  # type: ignore [attr-defined]
            self._cur_id += 1
        logger.debug(f'Adding {type(event).__name__} id={event.id} from {source.name}')
        event._timestamp = datetime.now().isoformat()
        event._source = source  # type: ignore [attr-defined]
        data = event_to_dict(event)
        data = self._replace_secrets(data)
        event = event_from_dict(data)
        if event.id is not None:
            self.file_store.write(self._get_filename_for_id(event.id), json.dumps(data))
        self._queue.put(event)

    def set_secrets(self, secrets: dict[str, str]):
        self.secrets = secrets.copy()

    def update_secrets(self, secrets: dict[str, str]):
        self.secrets.update(secrets)

    def _replace_secrets(self, data: dict) -> dict:
        for key in data:
            if isinstance(data[key], dict):
                data[key] = self._replace_secrets(data[key])
            elif isinstance(data[key], str):
                for secret in self.secrets.values():
                    data[key] = data[key].replace(secret, '<secret_hidden>')
        return data

    def _run_queue_loop(self):
        self._queue_loop = asyncio.new_event_loop()
        asyncio.set_event_loop(self._queue_loop)
        try:
            self._queue_loop.run_until_complete(self._process_queue())
        finally:
            self._queue_loop.close()

    async def _process_queue(self):
        while should_continue() and not self._stop_flag.is_set():
            event = None
            try:
                event = self._queue.get(timeout=0.1)
            except queue.Empty:
                continue

            # pass each event to each callback in order
            for key in sorted(self._subscribers.keys()):
                callbacks = self._subscribers[key]
                for callback_id in callbacks:
                    callback = callbacks[callback_id]
                    pool = self._thread_pools[key][callback_id]
                    future = pool.submit(callback, event)
                    future.add_done_callback(self._make_error_handler(callback_id, key))

    def _make_error_handler(self, callback_id: str, subscriber_id: str):
        def _handle_callback_error(fut):
            try:
                # This will raise any exception that occurred during callback execution
                fut.result()
            except Exception as e:
                logger.error(
                    f'Error in event callback {callback_id} for subscriber {subscriber_id}: {str(e)}',
                )
                # Re-raise in the main thread so the error is not swallowed
                raise e

        return _handle_callback_error

    def filtered_events_by_source(self, source: EventSource):
        for event in self.get_events():
            if event.source == source:
                yield event

    def _should_filter_event(
        self,
        event,
        query: str | None = None,
        event_types: tuple[type[Event], ...] | None = None,
        source: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
    ) -> bool:
        """Check if an event should be filtered out based on the given criteria.

        Args:
            event: The event to check
            query: Text to search for in event content
            event_type: Filter by event type classes (e.g., (FileReadAction, ) ).
            source: Filter by event source
            start_date: Filter events after this date (ISO format)
            end_date: Filter events before this date (ISO format)

        Returns:
            bool: True if the event should be filtered out, False if it matches all criteria
        """
        if event_types and not isinstance(event, event_types):
            return True

        if source and not event.source.value == source:
            return True

        if start_date and event.timestamp < start_date:
            return True

        if end_date and event.timestamp > end_date:
            return True

        # Text search in event content if query provided
        if query:
            event_dict = event_to_dict(event)
            event_str = str(event_dict).lower()
            if query.lower() not in event_str:
                return True

        return False

    def get_matching_events(
        self,
        query: str | None = None,
        event_types: tuple[type[Event], ...] | None = None,
        source: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        start_id: int = 0,
        limit: int = 100,
        reverse: bool = False,
    ) -> list[type[Event]]:
        """Get matching events from the event stream based on filters.

        Args:
            query: Text to search for in event content
            event_types: Filter by event type classes (e.g., (FileReadAction, ) ).
            source: Filter by event source
            start_date: Filter events after this date (ISO format)
            end_date: Filter events before this date (ISO format)
            start_id: Starting ID in the event stream. Defaults to 0
            limit: Maximum number of events to return. Must be between 1 and 100. Defaults to 100
            reverse: Whether to retrieve events in reverse order. Defaults to False.

        Returns:
            list: List of matching events (as dicts)

        Raises:
            ValueError: If limit is less than 1 or greater than 100
        """
        if limit < 1 or limit > 100:
            raise ValueError('Limit must be between 1 and 100')

        matching_events: list = []

        for event in self.get_events(start_id=start_id, reverse=reverse):
            if self._should_filter_event(
                event, query, event_types, source, start_date, end_date
            ):
                continue

            matching_events.append(event)

            # Stop if we have enough events
            if len(matching_events) >= limit:
                break

        return matching_events
'''

openhands/storage/conversation/file_conversation_store.py:-
'''
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from pydantic import TypeAdapter

from openhands.core.config.app_config import AppConfig
from openhands.core.logger import openhands_logger as logger
from openhands.storage import get_file_store
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.data_models.conversation_metadata_result_set import (
    ConversationMetadataResultSet,
)
from openhands.storage.files import FileStore
from openhands.storage.locations import (
    CONVERSATION_BASE_DIR,
    get_conversation_metadata_filename,
)
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.search_utils import offset_to_page_id, page_id_to_offset

conversation_metadata_type_adapter = TypeAdapter(ConversationMetadata)


@dataclass
class FileConversationStore(ConversationStore):
    file_store: FileStore

    async def save_metadata(self, metadata: ConversationMetadata) -> None:
        json_str = conversation_metadata_type_adapter.dump_json(metadata)
        path = self.get_conversation_metadata_filename(metadata.conversation_id)
        await call_sync_from_async(self.file_store.write, path, json_str)

    async def get_metadata(self, conversation_id: str) -> ConversationMetadata:
        path = self.get_conversation_metadata_filename(conversation_id)
        json_str = await call_sync_from_async(self.file_store.read, path)

        # Temp: force int to str to stop pydandic being, well... pedantic
        json_obj = json.loads(json_str)
        if 'created_at' not in json_obj:
            raise FileNotFoundError(path)
        if isinstance(json_obj.get('github_user_id'), int):
            json_obj['github_user_id'] = str(json_obj.get('github_user_id'))

        result = conversation_metadata_type_adapter.validate_python(json_obj)
        return result

    async def delete_metadata(self, conversation_id: str) -> None:
        path = str(
            Path(self.get_conversation_metadata_filename(conversation_id)).parent
        )
        await call_sync_from_async(self.file_store.delete, path)

    async def exists(self, conversation_id: str) -> bool:
        path = self.get_conversation_metadata_filename(conversation_id)
        try:
            await call_sync_from_async(self.file_store.read, path)
            return True
        except FileNotFoundError:
            return False

    async def search(
        self,
        page_id: str | None = None,
        limit: int = 20,
    ) -> ConversationMetadataResultSet:
        conversations: list[ConversationMetadata] = []
        metadata_dir = self.get_conversation_metadata_dir()
        try:
            conversation_ids = [
                path.split('/')[-2]
                for path in self.file_store.list(metadata_dir)
                if not path.startswith(f'{metadata_dir}/.')
            ]
        except FileNotFoundError:
            return ConversationMetadataResultSet([])
        num_conversations = len(conversation_ids)
        start = page_id_to_offset(page_id)
        end = min(limit + start, num_conversations)
        conversations = []
        for conversation_id in conversation_ids:
            try:
                conversations.append(await self.get_metadata(conversation_id))
            except Exception:
                logger.error(
                    f'Error loading conversation: {conversation_id}',
                )
        conversations.sort(key=_sort_key, reverse=True)
        conversations = conversations[start:end]
        next_page_id = offset_to_page_id(end, end < num_conversations)
        return ConversationMetadataResultSet(conversations, next_page_id)

    def get_conversation_metadata_dir(self) -> str:
        return CONVERSATION_BASE_DIR

    def get_conversation_metadata_filename(self, conversation_id: str) -> str:
        return get_conversation_metadata_filename(conversation_id)

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str | None
    ) -> FileConversationStore:
        file_store = get_file_store(config.file_store, config.file_store_path)
        return FileConversationStore(file_store)


def _sort_key(conversation: ConversationMetadata) -> str:
    created_at = conversation.created_at
    if created_at:
        return created_at.isoformat()  # YYYY-MM-DDTHH:MM:SS for sorting
    return ''
'''

openhands/storage/locations.py:-
'''
CONVERSATION_BASE_DIR = 'sessions'


def get_conversation_dir(sid: str) -> str:
    return f'{CONVERSATION_BASE_DIR}/{sid}/'


def get_conversation_events_dir(sid: str) -> str:
    return f'{get_conversation_dir(sid)}events/'


def get_conversation_event_filename(sid: str, id: int) -> str:
    return f'{get_conversation_events_dir(sid)}{id}.json'


def get_conversation_metadata_filename(sid: str) -> str:
    return f'{get_conversation_dir(sid)}metadata.json'


def get_conversation_init_data_filename(sid: str) -> str:
    return f'{get_conversation_dir(sid)}init.json'


def get_conversation_agent_state_filename(sid: str) -> str:
    return f'{get_conversation_dir(sid)}agent_state.pkl'
'''

openhands/server/conversation_manager/standalone_conversation_manager.py:-
'''
import asyncio
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Callable, Iterable, Type

import socketio

from openhands.core.config.app_config import AppConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema.agent import AgentState
from openhands.events.action import MessageAction
from openhands.events.observation.agent import AgentStateChangedObservation
from openhands.events.stream import EventStream, EventStreamSubscriber, session_exists
from openhands.server.config.server_config import ServerConfig
from openhands.server.monitoring import MonitoringListener
from openhands.server.session.agent_session import WAIT_TIME_BEFORE_CLOSE
from openhands.server.session.conversation import Conversation
from openhands.server.session.session import ROOM_KEY, Session
from openhands.server.settings import Settings
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.files import FileStore
from openhands.utils.async_utils import GENERAL_TIMEOUT, call_async_from_sync, wait_all
from openhands.utils.import_utils import get_impl
from openhands.utils.shutdown_listener import should_continue

from .conversation_manager import ConversationManager

_CLEANUP_INTERVAL = 15
UPDATED_AT_CALLBACK_ID = 'updated_at_callback_id'


@dataclass
class StandaloneConversationManager(ConversationManager):
    """Manages conversations in standalone mode (single server instance)."""

    sio: socketio.AsyncServer
    config: AppConfig
    file_store: FileStore
    server_config: ServerConfig
    # Defaulting monitoring_listener for temp backward compatibility.
    monitoring_listener: MonitoringListener = MonitoringListener()
    _local_agent_loops_by_sid: dict[str, Session] = field(default_factory=dict)
    _local_connection_id_to_session_id: dict[str, str] = field(default_factory=dict)
    _active_conversations: dict[str, tuple[Conversation, int]] = field(
        default_factory=dict
    )
    _detached_conversations: dict[str, tuple[Conversation, float]] = field(
        default_factory=dict
    )
    _conversations_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    _cleanup_task: asyncio.Task | None = None
    _conversation_store_class: Type | None = None

    async def __aenter__(self):
        self._cleanup_task = asyncio.create_task(self._cleanup_stale())
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        if self._cleanup_task:
            self._cleanup_task.cancel()
            self._cleanup_task = None

    async def attach_to_conversation(self, sid: str) -> Conversation | None:
        start_time = time.time()
        if not await session_exists(sid, self.file_store):
            return None

        async with self._conversations_lock:
            # Check if we have an active conversation we can reuse
            if sid in self._active_conversations:
                conversation, count = self._active_conversations[sid]
                self._active_conversations[sid] = (conversation, count + 1)
                logger.info(
                    f'Reusing active conversation {sid}', extra={'session_id': sid}
                )
                return conversation

            # Check if we have a detached conversation we can reuse
            if sid in self._detached_conversations:
                conversation, _ = self._detached_conversations.pop(sid)
                self._active_conversations[sid] = (conversation, 1)
                logger.info(
                    f'Reusing detached conversation {sid}', extra={'session_id': sid}
                )
                return conversation

            # Create new conversation if none exists
            c = Conversation(sid, file_store=self.file_store, config=self.config)
            try:
                await c.connect()
            except AgentRuntimeUnavailableError as e:
                logger.error(
                    f'Error connecting to conversation {c.sid}: {e}',
                    extra={'session_id': sid},
                )
                await c.disconnect()
                return None
            end_time = time.time()
            logger.info(
                f'Conversation {c.sid} connected in {end_time - start_time} seconds'
            )
            self._active_conversations[sid] = (c, 1)
            return c

    async def join_conversation(
        self, sid: str, connection_id: str, settings: Settings, user_id: str | None
    ):
        logger.info(
            f'join_conversation:{sid}:{connection_id}',
            extra={'session_id': sid, 'user_id': user_id},
        )
        await self.sio.enter_room(connection_id, ROOM_KEY.format(sid=sid))
        self._local_connection_id_to_session_id[connection_id] = sid
        event_stream = await self._get_event_stream(sid)
        if not event_stream:
            return await self.maybe_start_agent_loop(sid, settings, user_id)
        for event in event_stream.get_events(reverse=True):
            if isinstance(event, AgentStateChangedObservation):
                if event.agent_state in (
                    AgentState.STOPPED.value,
                    AgentState.ERROR.value,
                ):
                    await self.close_session(sid)
                    return await self.maybe_start_agent_loop(sid, settings, user_id)
                break
        return event_stream

    async def detach_from_conversation(self, conversation: Conversation):
        sid = conversation.sid
        async with self._conversations_lock:
            if sid in self._active_conversations:
                conv, count = self._active_conversations[sid]
                if count > 1:
                    self._active_conversations[sid] = (conv, count - 1)
                    return
                else:
                    self._active_conversations.pop(sid)
                    self._detached_conversations[sid] = (conversation, time.time())

    async def _cleanup_stale(self):
        while should_continue():
            try:
                async with self._conversations_lock:
                    # Create a list of items to process to avoid modifying dict during iteration
                    items = list(self._detached_conversations.items())
                    for sid, (conversation, detach_time) in items:
                        await conversation.disconnect()
                        self._detached_conversations.pop(sid, None)

                close_threshold = time.time() - self.config.sandbox.close_delay
                running_loops = list(self._local_agent_loops_by_sid.items())
                running_loops.sort(key=lambda item: item[1].last_active_ts)
                sid_to_close: list[str] = []
                for sid, session in running_loops:
                    state = session.agent_session.get_state()
                    if session.last_active_ts < close_threshold and state not in [
                        AgentState.RUNNING,
                        None,
                    ]:
                        sid_to_close.append(sid)

                connections = await self.get_connections(
                    filter_to_sids=set(sid_to_close)  # get_connections expects a set
                )
                connected_sids = {sid for _, sid in connections.items()}
                sid_to_close = [
                    sid for sid in sid_to_close if sid not in connected_sids
                ]
                await wait_all(
                    (self._close_session(sid) for sid in sid_to_close),
                    timeout=WAIT_TIME_BEFORE_CLOSE,
                )
                await asyncio.sleep(_CLEANUP_INTERVAL)
            except asyncio.CancelledError:
                async with self._conversations_lock:
                    for conversation, _ in self._detached_conversations.values():
                        await conversation.disconnect()
                    self._detached_conversations.clear()
                await wait_all(
                    self._close_session(sid) for sid in self._local_agent_loops_by_sid
                )
                return
            except Exception:
                logger.error('error_cleaning_stale')
                await asyncio.sleep(_CLEANUP_INTERVAL)

    async def _get_conversation_store(self, user_id: str | None) -> ConversationStore:
        conversation_store_class = self._conversation_store_class
        if not conversation_store_class:
            self._conversation_store_class = conversation_store_class = get_impl(
                ConversationStore,  # type: ignore
                self.server_config.conversation_store_class,
            )
        store = await conversation_store_class.get_instance(self.config, user_id)
        return store

    async def get_running_agent_loops(
        self, user_id: str | None = None, filter_to_sids: set[str] | None = None
    ) -> set[str]:
        """Get the running session ids in chronological order (oldest first).

        If a user is supplied, then the results are limited to session ids for that user.
        If a set of filter_to_sids is supplied, then results are limited to these ids of interest.

        Returns:
            A set of session IDs
        """
        # Get all items and convert to list for sorting
        items: Iterable[tuple[str, Session]] = self._local_agent_loops_by_sid.items()

        # Filter items if needed
        if filter_to_sids is not None:
            items = (item for item in items if item[0] in filter_to_sids)
        if user_id:
            items = (item for item in items if item[1].user_id == user_id)

        sids = {sid for sid, _ in items}
        return sids

    async def get_connections(
        self, user_id: str | None = None, filter_to_sids: set[str] | None = None
    ) -> dict[str, str]:
        connections = dict(**self._local_connection_id_to_session_id)
        if filter_to_sids is not None:
            connections = {
                connection_id: sid
                for connection_id, sid in connections.items()
                if sid in filter_to_sids
            }
        if user_id:
            for connection_id, sid in list(connections.items()):
                session = self._local_agent_loops_by_sid.get(sid)
                if not session or session.user_id != user_id:
                    connections.pop(connection_id)
        return connections

    async def maybe_start_agent_loop(
        self,
        sid: str,
        settings: Settings,
        user_id: str | None,
        initial_user_msg: MessageAction | None = None,
    ) -> EventStream:
        logger.info(f'maybe_start_agent_loop:{sid}', extra={'session_id': sid})
        session: Session | None = None
        if not await self.is_agent_loop_running(sid):
            logger.info(f'start_agent_loop:{sid}', extra={'session_id': sid})

            response_ids = await self.get_running_agent_loops(user_id)
            if len(response_ids) >= self.config.max_concurrent_conversations:
                logger.info(
                    'too_many_sessions_for:{user_id}',
                    extra={'session_id': sid, 'user_id': user_id},
                )
                # Get the conversations sorted (oldest first)
                conversation_store = await self._get_conversation_store(user_id)
                conversations = await conversation_store.get_all_metadata(response_ids)
                conversations.sort(key=_last_updated_at_key, reverse=True)

                while len(conversations) >= self.config.max_concurrent_conversations:
                    oldest_conversation_id = conversations.pop().conversation_id
                    await self.close_session(oldest_conversation_id)

            session = Session(
                sid=sid,
                file_store=self.file_store,
                config=self.config,
                sio=self.sio,
                user_id=user_id,
            )
            self._local_agent_loops_by_sid[sid] = session
            asyncio.create_task(session.initialize_agent(settings, initial_user_msg))
            # This does not get added when resuming an existing conversation
            try:
                session.agent_session.event_stream.subscribe(
                    EventStreamSubscriber.SERVER,
                    self._create_conversation_update_callback(user_id, sid),
                    UPDATED_AT_CALLBACK_ID,
                )
            except ValueError:
                pass  # Already subscribed - take no action

        event_stream = await self._get_event_stream(sid)
        if not event_stream:
            logger.error(
                f'No event stream after starting agent loop: {sid}',
                extra={'session_id': sid},
            )
            raise RuntimeError(f'no_event_stream:{sid}')
        return event_stream

    async def _get_event_stream(self, sid: str) -> EventStream | None:
        logger.info(f'_get_event_stream:{sid}', extra={'session_id': sid})
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            logger.info(f'found_local_agent_loop:{sid}', extra={'session_id': sid})
            return session.agent_session.event_stream
        return None

    async def send_to_event_stream(self, connection_id: str, data: dict):
        # If there is a local session running, send to that
        sid = self._local_connection_id_to_session_id.get(connection_id)
        if not sid:
            raise RuntimeError(f'no_connected_session:{connection_id}')

        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            await session.dispatch(data)
            return

        raise RuntimeError(f'no_connected_session:{connection_id}:{sid}')

    async def disconnect_from_session(self, connection_id: str):
        sid = self._local_connection_id_to_session_id.pop(connection_id, None)
        logger.info(
            f'disconnect_from_session:{connection_id}:{sid}', extra={'session_id': sid}
        )
        if not sid:
            # This can occur if the init action was never run.
            logger.warning(
                f'disconnect_from_uninitialized_session:{connection_id}',
                extra={'session_id': sid},
            )
            return

    async def close_session(self, sid: str):
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            await self._close_session(sid)

    async def _close_session(self, sid: str):
        logger.info(f'_close_session:{sid}', extra={'session_id': sid})

        # Clear up local variables
        connection_ids_to_remove = list(
            connection_id
            for connection_id, conn_sid in self._local_connection_id_to_session_id.items()
            if sid == conn_sid
        )
        logger.info(
            f'removing connections: {connection_ids_to_remove}',
            extra={'session_id': sid},
        )
        for connnnection_id in connection_ids_to_remove:
            self._local_connection_id_to_session_id.pop(connnnection_id, None)

        session = self._local_agent_loops_by_sid.pop(sid, None)
        if not session:
            logger.warning(f'no_session_to_close:{sid}', extra={'session_id': sid})
            return

        logger.info(f'closing_session:{session.sid}', extra={'session_id': sid})
        await session.close()
        logger.info(f'closed_session:{session.sid}', extra={'session_id': sid})

    @classmethod
    def get_instance(
        cls,
        sio: socketio.AsyncServer,
        config: AppConfig,
        file_store: FileStore,
        server_config: ServerConfig,
        monitoring_listener: MonitoringListener | None,
    ) -> ConversationManager:
        return StandaloneConversationManager(
            sio,
            config,
            file_store,
            server_config,
            monitoring_listener or MonitoringListener(),
        )

    def _create_conversation_update_callback(
        self, user_id: str | None, conversation_id: str
    ) -> Callable:
        def callback(*args, **kwargs):
            call_async_from_sync(
                self._update_timestamp_for_conversation,
                GENERAL_TIMEOUT,
                user_id,
                conversation_id,
            )

        return callback

    async def _update_timestamp_for_conversation(
        self, user_id: str, conversation_id: str
    ):
        conversation_store = await self._get_conversation_store(user_id)
        conversation = await conversation_store.get_metadata(conversation_id)
        conversation.last_updated_at = datetime.now(timezone.utc)
        await conversation_store.save_metadata(conversation)


def _last_updated_at_key(conversation: ConversationMetadata) -> float:
    last_updated_at = conversation.last_updated_at
    if last_updated_at is None:
        return 0.0
    return last_updated_at.timestamp()
'''
<Orgianl_files>