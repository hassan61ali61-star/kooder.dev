I have a problem in my system, I'll give you information about my system and files and logs to inspect them to detect the source of the problem to solve it.


# Instructions:-
1. If you need to inspect in other files not provided related to the problem, Give me their name or path and i'll give you thme and you must to do this before you start sovle the problem.


# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc.

# My Problem:-
The containers for every session didn't close once the session is closed, I need to see why this is happening is this because the session itself didn't close correctly or the session is closed but the sandbox/container not being closed.

## Logs:-
05:22:39 - openhands:INFO: manage_conversations.py:220 - Initializing new conversation
05:22:39 - openhands:INFO: manage_conversations.py:78 - Creating conversation
05:22:40 - openhands:INFO: manage_conversations.py:126 - CREATE | sid=b67479f03c1940ce9972a37d9d7bcc4f user_id=aa756de0-2da6-410c-88bb-b8df870b26c5
05:22:40 - openhands:INFO: manage_conversations.py:131 - New conversation ID: b67479f03c1940ce9972a37d9d7bcc4f
05:22:40 - openhands:INFO: manage_conversations.py:140 - Saving metadata for conversation b67479f03c1940ce9972a37d9d7bcc4f
05:22:40 - openhands:INFO: manage_conversations.py:153 - Starting agent loop for conversation b67479f03c1940ce9972a37d9d7bcc4f
05:22:41 - openhands:INFO: stream.py:394 - Subscribed server/server-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:41 - openhands:INFO: stream.py:394 - Subscribed server/server-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:41 - openhands:INFO: stream.py:394 - Subscribed server/updated_at_callback_id to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:41 - openhands:INFO: manage_conversations.py:180 - Finished initializing conversation b67479f03c1940ce9972a37d9d7bcc4f
05:22:41 - openhands:INFO: executor_agent.py:43 - TOOLS loaded for ExecutorAgent: execute_bash, finish, edit_file
05:22:41 - openhands:INFO: executor_agent.py:46 - Rollllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllle of the agent is FullStack_Executor.
05:22:41 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:41 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:22:41 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:41 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
05:22:41 - openhands:INFO: docker_runtime.py:153 - [runtime b67479f03c1940ce9972a37d9d7bcc4f] Starting runtime with image: ghcr.io/all-hands-ai/runtime:oh_v0.30.1_p7ghavw5sgat5ref_mrquqhwa8ej2q4c8
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:     172.18.0.1:35004 - "POST /api/conversations HTTP/1.1" 200 OK
05:22:41 - openhands:WARNING: docker_runtime.py:241 - [runtime b67479f03c1940ce9972a37d9d7bcc4f] Using host network mode. If you are using MacOS, please make sure you have the latest version of Docker Desktop and enabled host network feature: https://docs.docker.com/network/drivers/host/#docker-desktop
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet OPEN data {'sid': 'pfoUtCJOJTtfZGLuAAAC', 'upgrades': [], 'pingTimeout': 25000, 'pingInterval': 15000, 'maxPayload': 1000000}
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet OPEN data {'sid': 'pfoUtCJOJTtfZGLuAAAC', 'upgrades': [], 'pingTimeout': 25000, 'pingInterval': 15000, 'maxPayload': 1000000}
pfoUtCJOJTtfZGLuAAAC: Received request to upgrade to websocket
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Received request to upgrade to websocket
INFO:     ('172.18.0.1', 35024) - "WebSocket /socket.io/?latest_event_id=-1&conversation_id=b67479f03c1940ce9972a37d9d7bcc4f&user_id=aa756de0-2da6-410c-88bb-b8df870b26c5&EIO=4&transport=websocket" [accepted]
pfoUtCJOJTtfZGLuAAAC: Upgrade to websocket successful
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Upgrade to websocket successful
INFO:     connection open
pfoUtCJOJTtfZGLuAAAC: Received packet MESSAGE data 0
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Received packet MESSAGE data 0
cYlKo2Q7eirMbrreAAAD is entering room room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:cYlKo2Q7eirMbrreAAAD is entering room room:b67479f03c1940ce9972a37d9d7bcc4f [/]
05:22:43 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:43 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:22:43 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:43 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
05:22:43 - openhands:INFO: stream.py:394 - Subscribed server/server-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:43 - openhands:INFO: stream.py:394 - Subscribed server/server-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:43 - openhands:INFO: stream.py:394 - Subscribed server/updated_at_callback_id to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:44 - openhands:INFO: executor_agent.py:43 - TOOLS loaded for ExecutorAgent: execute_bash, finish, edit_file
05:22:44 - openhands:INFO: executor_agent.py:46 - Rollllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllle of the agent is FullStack_Executor.
05:22:44 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:44 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:22:44 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:44 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:43.952602","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:43.952602","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
emitting event "oh_event" to cYlKo2Q7eirMbrreAAAD [/]
INFO:socketio.server:emitting event "oh_event" to cYlKo2Q7eirMbrreAAAD [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:43.952602","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:43.952602","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 0{"sid":"cYlKo2Q7eirMbrreAAAD"}
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 0{"sid":"cYlKo2Q7eirMbrreAAAD"}
wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
pfoUtCJOJTtfZGLuAAAC: Sending packet PING data None
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet PING data None
INFO:     172.18.0.1:35012 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f HTTP/1.1" 200 OK
05:22:58 - openhands:INFO: agent_session.py:154 - [Performance] Runtime initialization finished in 14.141 seconds
05:22:58 - openhands:INFO: state.py:146 - No state file found for session b67479f03c1940ce9972a37d9d7bcc4f. A new state will be created.
05:22:58 - openhands:INFO: agent_session.py:482 - No global state file found for session b67479f03c1940ce9972a37d9d7bcc4f. KooderAgent will start with a fresh state.
05:22:58 - openhands:INFO: stream.py:394 - Subscribed memory/memory-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:58 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: KooderAgent with callback_id: memory-KooderAgent
05:22:58 - openhands:INFO: stream.py:394 - Subscribed memory/memory-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:58 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: ExecutorAgent with callback_id: memory-ExecutorAgent
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
05:22:58 - openhands:INFO: base.py:499 - [runtime b67479f03c1940ce9972a37d9d7bcc4f] Selected repo: None, loading microagents from /workspace/.openhands/microagents (inside runtime)
05:22:58 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent for agent KooderAgent. Is delegate: False, Other agent streams available: ['ExecutorAgent']
05:22:58 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent for agent ExecutorAgent. Is delegate: False, Other agent streams available: ['KooderAgent']
05:22:58 - openhands:INFO: stream.py:394 - Subscribed agent_controller/b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:58 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent for agent KooderAgent subscribed to its event stream KooderAgent
05:22:58 - openhands:INFO: stream.py:394 - Subscribed agent_controller/b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:58 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent for agent ExecutorAgent subscribed to its event stream ExecutorAgent
05:22:58 - openhands:INFO: agent_session.py:442 - Created controller (b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent) for agent: ExecutorAgent using its event stream (agent: ExecutorAgent)
pfoUtCJOJTtfZGLuAAAC: Received packet PONG data 
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Received packet PONG data 
05:22:58 - openhands:INFO: agent_session.py:442 - Created controller (b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent) for agent: KooderAgent using its event stream (agent: KooderAgent)
05:22:58 - openhands:INFO: agent_session.py:154 - [Performance] Runtime initialization finished in 17.693 seconds
05:22:58 - openhands:INFO: memory.py:240 - Loading user workspace microagents: []
05:22:58 - openhands:INFO: agent_session.py:468 - Created memory instance listening to event streams for agents: ['KooderAgent', 'ExecutorAgent']
05:22:58 - openhands:INFO: agent_session.py:239 - [Performance] Controllers & Memory ready in 0.617 seconds
05:22:59 - openhands:INFO: agent_session.py:293 - [Performance] AgentSession start complete | success=True | total=14.957 seconds
05:22:59 - openhands:INFO: agent_controller.py:1027 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.LOADING to AgentState.AWAITING_USER_INPUT. Delegated by: None, Waiting on delegate: False
05:22:59 - openhands:INFO: agent_controller.py:1033 - [Agent Controller b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.LOADING to AgentState.AWAITING_USER_INPUT
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-07-03T05:22:58.945162","source":"environment","message":"Agent state changed to AgentState.AWAITING_USER_INPUT","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-07-03T05:22:58.945162","source":"environment","message":"Agent state changed to AgentState.AWAITING_USER_INPUT","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
05:22:59 - openhands:INFO: state.py:146 - No state file found for session b67479f03c1940ce9972a37d9d7bcc4f. A new state will be created.
05:22:59 - openhands:INFO: agent_session.py:482 - No global state file found for session b67479f03c1940ce9972a37d9d7bcc4f. KooderAgent will start with a fresh state.
05:22:59 - openhands:INFO: stream.py:394 - Subscribed memory/memory-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:59 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: KooderAgent with callback_id: memory-KooderAgent
05:22:59 - openhands:INFO: stream.py:394 - Subscribed memory/memory-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:59 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: ExecutorAgent with callback_id: memory-ExecutorAgent
05:22:59 - openhands:INFO: base.py:499 - [runtime b67479f03c1940ce9972a37d9d7bcc4f] Selected repo: None, loading microagents from /workspace/.openhands/microagents (inside runtime)
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
05:22:59 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent for agent KooderAgent. Is delegate: False, Other agent streams available: ['ExecutorAgent']
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
05:22:59 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent for agent ExecutorAgent. Is delegate: False, Other agent streams available: ['KooderAgent']
05:22:59 - openhands:INFO: stream.py:394 - Subscribed agent_controller/b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:59 - openhands:INFO: stream.py:394 - Subscribed agent_controller/b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:59 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent for agent ExecutorAgent subscribed to its event stream ExecutorAgent
05:22:59 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent for agent KooderAgent subscribed to its event stream KooderAgent
05:22:59 - openhands:INFO: agent_session.py:442 - Created controller (b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent) for agent: ExecutorAgent using its event stream (agent: ExecutorAgent)
05:22:59 - openhands:INFO: memory.py:240 - Loading user workspace microagents: []
05:22:59 - openhands:INFO: agent_session.py:468 - Created memory instance listening to event streams for agents: ['KooderAgent', 'ExecutorAgent']
05:22:59 - openhands:INFO: agent_session.py:442 - Created controller (b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent) for agent: KooderAgent using its event stream (agent: KooderAgent)
05:22:59 - openhands:INFO: agent_session.py:239 - [Performance] Controllers & Memory ready in 0.441 seconds
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-07-03T05:22:59.159710","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-07-03T05:22:59.159710","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
05:22:59 - openhands:INFO: agent_session.py:293 - [Performance] AgentSession start complete | success=True | total=18.521 seconds
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:59.384225","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false},"timeout":30.0}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:59.384225","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false},"timeout":30.0}]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-07-03T05:22:59.578961","source":"environment","message":"Agent state changed to AgentState.RUNNING","action":"change_agent_state","args":{"agent_state":"running","thought":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-07-03T05:22:59.578961","source":"environment","message":"Agent state changed to AgentState.RUNNING","action":"change_agent_state","args":{"agent_state":"running","thought":""}}]
05:23:00 - openhands:INFO: agent_controller.py:1027 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.LOADING to AgentState.RUNNING. Delegated by: None, Waiting on delegate: False
05:23:00 - openhands:INFO: agent_controller.py:1033 - [Agent Controller b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.LOADING to AgentState.RUNNING
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-07-03T05:23:00.046369","source":"user","message":"Retrieving content for: hi","action":"recall","args":{"recall_type":"workspace_context","query":"hi","thought":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-07-03T05:23:00.046369","source":"user","message":"Retrieving content for: hi","action":"recall","args":{"recall_type":"workspace_context","query":"hi","thought":""}}]
05:23:00 - openhands:INFO: agent_controller.py:1238 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.RUNNING, waiting_on_delegate: False, pending_action: True, delegated_by: None
05:23:00 - openhands:INFO: agent_controller.py:1246 - 🔍plan_debugging: Entering _step. Agent state: AgentState.RUNNING, waiting_on_delegate: False, pending_action: True
05:23:00 - openhands:INFO: agent_controller.py:1257 - 🔍 DELEGATION_DEBUG: Agent KooderAgent skipping step due to pending action: RecallAction
wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
05:23:00 - openhands:INFO: agent_controller.py:1238 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False, delegated_by: None
05:23:00 - openhands:INFO: agent_controller.py:1246 - 🔍plan_debugging: Entering _step. Agent state: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False
[Agent Controller b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent (KooderAgent)] LEVEL 0 LOCAL_STEP 0 GLOBAL_STEP 0
05:23:00 - openhands:INFO: kooder_agent.py:107 - 🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: 3. Last message: role='user' content=[TextContent(type='text', cache_prompt=False, text="<RUNTIME_INFORMATION>\n\nThe user has access to the following hosts for accessing a web application,\neach of which has a corresponding port:\n* https://50220.kooder.dev (port 50220)\n* https://59082.kooder.dev (port 59082)\n\nWhen starting a web server, use the corresponding ports. You should also\nset any options to allow iframes and CORS requests, and allow the server to\nbe accessed from any host (e.g. 0.0.0.0).\nFor example, if you are using vite.config.js, you should set server.host and server.allowedHosts to true\n\n\n\nToday's date is 2025-07-03 (UTC).\n\n</RUNTIME_INFORMATION>")] cache_enabled=False vision_enabled=False function_calling_enabled=False tool_calls=None tool_call_id=None name=None force_string_serializer=False
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":4,"timestamp":"2025-07-03T05:23:00.247576","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":4,"timestamp":"2025-07-03T05:23:00.247576","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running","reason":""}}]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":5,"timestamp":"2025-07-03T05:23:00.347105","source":"environment","message":"Added workspace context","cause":3,"observation":"recall","content":"Added workspace context","extras":{"recall_type":"workspace_context","repo_name":"","repo_directory":"","repo_instructions":"","runtime_hosts":{"https://50220.kooder.dev":50220,"https://59082.kooder.dev":59082},"additional_agent_instructions":"","date":"2025-07-03","microagent_knowledge":[]}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":5,"timestamp":"2025-07-03T05:23:00.347105","source":"environment","message":"Added workspace context","cause":3,"observation":"recall","content":"Added workspace context","extras":{"recall_type":"workspace_context","repo_name":"","repo_directory":"","repo_instructions":"","runtime_hosts":{"https://50220.kooder.dev":50220,"https://59082.kooder.dev":59082},"additional_agent_instructions":"","date":"2025-07-03","microagent_knowledge":[]}}]
INFO:     172.18.0.1:58560 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f/list-files HTTP/1.1" 200 OK
INFO:     172.18.0.1:58570 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f/vscode-url HTTP/1.1" 200 OK
wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
05:23:02 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:02 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:23:02 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:02 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
INFO:     172.18.0.1:58584 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f/vscode-url HTTP/1.1" 200 OK
05:23:03 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:04 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:04 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:04 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:04 - openhands:INFO: action_execution_client.py:432 - 🔍 RUNTIME_DEBUG: close called
05:23:04 - openhands:INFO: action_execution_client.py:440 - 🔍 RUNTIME_DEBUG: close completed
05:23:04 - openhands:INFO: function_calling.py:263 - 🔍plan_debugging: response_to_actions created 1 actions total: ['MessageAction']
05:23:04 - openhands:INFO: kooder_agent.py:128 - 🔍plan_debugging: LLM response parsed into 1 actions: ['MessageAction']
05:23:04 - openhands:INFO: kooder_agent.py:153 - 🔍plan_debugging: Appending to pending_actions: MessageAction
05:23:04 - openhands:INFO: agent_controller.py:1308 - 🔍 DELEGATION_DEBUG: Agent KooderAgent generated action: MessageAction
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":6,"timestamp":"2025-07-03T05:23:04.226770","source":"agent","message":"Hello! What can I help you with today?","action":"message","llm_metrics":{"accumulated_cost":0.013835,"accumulated_token_usage":{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":10988,"completion_tokens":10,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":""},"costs":[],"response_latencies":[],"token_usages":[{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":10988,"completion_tokens":10,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":"chatcmpl-7b5dd6b4-b958-4469-93bb-76ff7cd46456"}]},"args":{"content":"Hello! What can I help you with today?","image_urls":null,"wait_for_response":true}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":6,"timestamp":"2025-07-03T05:23:04.226770","source":"agent","message":"Hello! What can I help you with today?","action":"message","llm_metrics":{"accumulated_cost":0.013835,"accumulated_token_usage":{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":10988,"completion_tokens":10,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":""},"costs":[],"response_latencies":[],"token_usages":[{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":10988,"completion_tokens":10,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":"chatcmpl-7b5dd6b4-b958-4469-93bb-76ff7cd46456"}]},"args":{"content":"Hello! What can I help you with today?","image_urls":null,"wait_for_response":true}}]
05:23:04 - openhands:INFO: agent_controller.py:1027 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.RUNNING to AgentState.AWAITING_USER_INPUT. Delegated by: None, Waiting on delegate: False
05:23:04 - openhands:INFO: agent_controller.py:1033 - [Agent Controller b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.RUNNING to AgentState.AWAITING_USER_INPUT
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":7,"timestamp":"2025-07-03T05:23:04.429035","source":"agent","message":"Retrieving content for: Hello! What can I help you with today?","action":"recall","args":{"recall_type":"knowledge","query":"Hello! What can I help you with today?","thought":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":7,"timestamp":"2025-07-03T05:23:04.429035","source":"agent","message":"Retrieving content for: Hello! What can I help you with today?","action":"recall","args":{"recall_type":"knowledge","query":"Hello! What can I help you with today?","thought":""}}]
05:23:04 - openhands:INFO: agent_controller.py:1238 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.AWAITING_USER_INPUT, waiting_on_delegate: False, pending_action: False, delegated_by: None
05:23:04 - openhands:INFO: agent_controller.py:1246 - 🔍plan_debugging: Entering _step. Agent state: AgentState.AWAITING_USER_INPUT, waiting_on_delegate: False, pending_action: False
05:23:04 - openhands:INFO: agent_controller.py:1250 - 🔍 DELEGATION_DEBUG: Agent KooderAgent skipping step. State: AgentState.AWAITING_USER_INPUT, waiting_on_delegate: False
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":8,"timestamp":"2025-07-03T05:23:04.620494","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":8,"timestamp":"2025-07-03T05:23:04.620494","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
05:23:06 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:06 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:23:06 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:06 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
INFO:     172.18.0.1:58598 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f/list-files HTTP/1.1" 200 OK
pfoUtCJOJTtfZGLuAAAC: Received packet MESSAGE data 1
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Received packet MESSAGE data 1
INFO:     connection closed
05:23:12 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:12 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:12 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:12 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:12 - openhands:INFO: action_execution_client.py:432 - 🔍 RUNTIME_DEBUG: close called
05:23:12 - openhands:INFO: action_execution_client.py:440 - 🔍 RUNTIME_DEBUG: close completed
wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
05:23:18 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:18 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:18 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:18 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:18 - openhands:INFO: action_execution_client.py:432 - 🔍 RUNTIME_DEBUG: close called
05:23:18 - openhands:INFO: action_execution_client.py:440 - 🔍 RUNTIME_DEBUG: close completed

# Files:-

## openhands\server\session\session.py:-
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
        planner_llm = LLM(
            config=self.config.get_llm_config("llm2"),
            retry_listener=self._notify_on_llm_retry,
        )
        
        executor_llm = LLM(
            config=self.config.get_llm_config("llm2"),
            retry_listener=self._notify_on_llm_retry,
        )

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

## openhands\server\session\agent_session.py:-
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
        
        # self.logger.info(f"🔍kooder_debugging: AgentSession.start() initiated for sid={self.sid}")
        
        finished_planner_setup = False
        finished_executor_setup = False
        runtime_connected = False
        
        # List of all event streams for shared components
        all_event_streams = [self.planner_event_stream, self.executor_event_stream]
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
                event_streams=all_event_streams, # Pass all streams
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
                    event_streams=all_event_streams, # Pass all streams
                    selected_repository=selected_repository,
                    repo_directory=selected_repository.split('/')[-1] if selected_repository else None,
                )
                
                # Controller creation timing
                t_controllers_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Starting controller creation...")
                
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
                
                # self.logger.info(f"🔍kooder_debugging: Planner controller task created in {time.perf_counter() - t_planner_start:.3f}s")
                # self.logger.info(f"🔍kooder_debugging: Executor controller task created in {time.perf_counter() - t_executor_start:.3f}s")
                
                # Wait for all components
                t_gather_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Waiting for memory and controllers to complete...")
                
                # Wait for memory and both controllers
                created_memory, created_planner_controller, created_executor_controller = await asyncio.gather(
                    memory_creation_task,
                    planner_controller_task,
                    executor_controller_task,
                )
                
                gather_duration = time.perf_counter() - t_gather_start
                memory_duration = time.perf_counter() - t_memory_start
                controllers_duration = time.perf_counter() - t_controllers_start
                
                # self.logger.info(f"🔍kooder_debugging: Memory creation completed in {memory_duration:.3f}s")
                # self.logger.info(f"🔍kooder_debugging: Controllers creation completed in {controllers_duration:.3f}s")
                # self.logger.info(f"🔍kooder_debugging: Async gather completed in {gather_duration:.3f}s")
                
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
                # self.logger.info(f"🔍kooder_debugging: All components initialized successfully")

            else: # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.executor_controller = None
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
                and finished_executor_setup
                and bool(self.memory)
            )
            # self.logger.info(f"🔍kooder_debugging: AgentSession.start() COMPLETE | success={success} | total={total_start_duration:.3f}s")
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
        return self._closed
'''

## openhands\runtime\base.py:-
'''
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
from openhands.core.exceptions import AgentRuntimeDisconnectedError
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventSource, EventStream, EventStreamSubscriber
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.event import Event
from openhands.events.observation import (
    AgentThinkObservation,
    CmdOutputObservation,
    ErrorObservation,
    FileReadObservation,
    NullObservation,
    Observation,
    UserRejectObservation,
)
from openhands.events.serialization.action import ACTION_TYPE_TO_CLASS
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderHandler,
    ProviderType,
)
from openhands.microagent import (
    BaseMicroAgent,
    load_microagents_from_dir,
)
from openhands.runtime.plugins import (
    JupyterRequirement,
    PluginRequirement,
    VSCodeRequirement,
)
from openhands.runtime.utils.edit import FileEditRuntimeMixin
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
            self, enable_llm_editor=config.get_agent_config().codeact_enable_llm_editor
        )

        self.user_id = user_id

        # TODO: remove once done debugging expired github token
        self.prev_token: SecretStr | None = None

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
            observation: Observation = await call_sync_from_async(
                self.run_action, event
            )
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
        url = f'https://{github_token.get_secret_value()}@github.com/{selected_repository}.git'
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
        self.run_action(action)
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

    def get_microagents_from_selected_repo(
        self, selected_repository: str | None
    ) -> list[BaseMicroAgent]:
        """Load microagents from the selected repository.
        If selected_repository is None, load microagents from the current workspace.
        This is the main entry point for loading microagents.
        """

        loaded_microagents: list[BaseMicroAgent] = []
        workspace_root = Path(self.config.workspace_mount_path_in_sandbox)
        microagents_dir = workspace_root / '.openhands' / 'microagents'
        repo_root = None
        if selected_repository:
            repo_root = workspace_root / selected_repository.split('/')[-1]
            microagents_dir = repo_root / '.openhands' / 'microagents'
        self.log(
            'info',
            f'Selected repo: {selected_repository}, loading microagents from {microagents_dir} (inside runtime)',
        )

        # Legacy Repo Instructions
        # Check for legacy .openhands_instructions file
        obs = self.read(
            FileReadAction(path=str(workspace_root / '.openhands_instructions'))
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
                BaseMicroAgent.load(
                    path='.openhands_instructions', file_content=obs.content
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
            repo_agents, knowledge_agents, task_agents = load_microagents_from_dir(
                microagent_folder
            )
            self.log(
                'info',
                f'Loaded {len(repo_agents)} repo agents, {len(knowledge_agents)} knowledge agents, and {len(task_agents)} task agents',
            )
            loaded_microagents.extend(repo_agents.values())
            loaded_microagents.extend(knowledge_agents.values())
            loaded_microagents.extend(task_agents.values())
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
    def browse(self, action: BrowseURLAction) -> Observation:
        pass

    @abstractmethod
    def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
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

    @property
    def additional_agent_instructions(self) -> str:
        return ''
'''

## openhands\runtime\impl\docker\docker_runtime.py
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
            'PYTHONUNBUFFERED': 1,
            'VSCODE_PORT': str(self._vscode_port),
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

        try:
            self.container = self.docker_client.containers.run(
                self.runtime_container_image,
                command=command,
                network_mode=network_mode,
                ports=port_mapping,
                working_dir='/openhands/code/',  # do not change this!
                name=self.container_name,
                detach=True,
                environment=environment,
                volumes=volumes,
                device_requests=(
                    [docker.types.DeviceRequest(capabilities=[['gpu']], count=-1)]
                    if self.config.sandbox.enable_gpu
                    else None
                ),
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

## openhands\runtime\impl\action_execution\action_execution_client.py:-
'''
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

def _is_retryable_check_alive_error(exception):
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
        self._runtime_initialized: bool = False
        self._runtime_closed: bool = False
        self._vscode_token: str | None = None  # initial dummy value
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

    @retry(
        retry=retry_if_exception(_is_retryable_check_alive_error),
        stop=stop_after_attempt(5) | stop_if_should_exit(),
        wait=wait_exponential(multiplier=1, min=4, max=15),
    )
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
                # logger.info(f"🔍 RUNTIME_DEBUG: Sending HTTP request to action execution server")
                response = self._send_action_server_request(
                    'POST',
                    f'{self._get_action_execution_server_host()}/execute_action',
                    json={'action': event_to_dict(action)},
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

    def close(self) -> None:
        logger.info(f"🔍 RUNTIME_DEBUG: close called")
        # Make sure we don't close the session multiple times
        # Can happen in evaluation
        if self._runtime_closed:
            logger.info(f"🔍 RUNTIME_DEBUG: close already called, skipping")
            return
        self._runtime_closed = True
        self.session.close()
        logger.info(f"🔍 RUNTIME_DEBUG: close completed")
'''

## openhands\server\session\conversation.py:-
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
        asyncio.create_task(call_sync_from_async(self.runtime.close))
'''

## openhands\events\stream.py:-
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

## openhands/server/manage_conversations.py:-
'''
import uuid
import time
import json
import os
import traceback
import asyncio
from datetime import datetime, timezone

from fastapi import APIRouter, Body, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.message import MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream
from openhands.events.action.agent import RecallAction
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
    
    # Legacy logging for backward compatibility
    logger.info(
        'Creating conversation',
        extra={'signal': 'create_conversation', 'user_id': user_id},
    )
    
    settings_time_start = time.time()
    
    try:
        # Load settings
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()
        
        settings_time_ms = round((time.time() - settings_time_start) * 1000)

        session_init_args: dict = {}
        if settings:
            session_init_args = {**settings.__dict__, **session_init_args}
            # Check LLM API key
            if (
                not settings.llm_api_key
                or settings.llm_api_key.get_secret_value().isspace()
            ):
                # Legacy logging
                logger.warn(f'Missing api key for model {settings.llm_model}')
                raise LLMAuthenticationError(
                    'Error authenticating with the LLM provider. Please check your API key'
                )

        # Continue with conversation initialization
        session_init_args['git_provider_tokens'] = git_provider_tokens
        session_init_args['selected_repository'] = selected_repository
        session_init_args['selected_branch'] = selected_branch
        conversation_init_data = ConversationInitData(**session_init_args)
        
        conversation_store = await ConversationStoreImpl.get_instance(config, user_id)

        # Generate unique conversation ID
        conversation_id = uuid.uuid4().hex
        
        while await conversation_store.exists(conversation_id):
            # Legacy logging
            logger.warning(f'Collision on conversation ID: {conversation_id}. Retrying...')
            conversation_id = uuid.uuid4().hex
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        
        # Add the specifically requested info log
        logger.info(
            f"CREATE | sid={conversation_id} user_id={user_id}"
        )
        
        # Legacy logging
        logger.info(
            f'New conversation ID: {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )

        # Generate conversation title
        conversation_title = get_default_conversation_title(conversation_id)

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
                        
        # Start agent loop with optional initial message
        await conversation_manager.maybe_start_agent_loop(
            conversation_id,
            conversation_init_data,
            user_id,
            initial_user_msg=initial_message_action,
        )
        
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

        return JSONResponse(
            content={'status': 'ok', 'conversation_id': conversation_id}
        )
    except MissingSettingsError as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": "MissingSettingsError",
            "error_message": str(e)
        }
        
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
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': 'Internal server error',
                'msg_id': 'STATUS$INTERNAL_ERROR',
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@app.get('/conversations')
async def search_conversations(
    request: Request,
    page_id: str | None = None,
    limit: int = 20,
) -> ConversationInfoResultSet:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    
    # Search with age filtering applied at the store level
    conversation_metadata_result_set = await conversation_store.search(
        page_id=page_id, 
        limit=limit, 
        max_age_seconds=config.conversation_max_age_seconds
    )
    
    # Results are already filtered by age in the store
    filtered_results = conversation_metadata_result_set.results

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
            # Check if the title is a default title (contains the conversation ID or is 'Untitled')
            if metadata.title and (conversation_id[:5] in metadata.title or metadata.title == 'Untitled'):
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
    Generate a default title for a conversation.

    Args:
        conversation_id: The ID of the conversation

    Returns:
        A default title string
    """
    return 'Untitled'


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

    # Wait 5 seconds to allow user events to be fully processed and stored
    logger.info(f'Waiting 5 seconds for events to be stored for conversation {conversation_id}')
    await asyncio.sleep(5)
    logger.info(f'Finished waiting, proceeding with title generation for conversation {conversation_id}')

    try:
        logger.info(f'Creating EventStream with agent_name="KooderAgent" for conversation {conversation_id}')
        # Try the KooderAgent stream first (primary agent that receives user messages)
        event_stream = EventStream(conversation_id, file_store, user_id, agent_name="KooderAgent")
        logger.info(f'EventStream created successfully for conversation {conversation_id}')

        # Find the first user message
        first_user_message = None
        event_count = 0
        user_event_count = 0
        
        logger.info(f'Starting to iterate through events for conversation {conversation_id}')
        for event in event_stream.get_events():
            event_count += 1
            logger.info(f'Event {event_count}: type={type(event).__name__}, source={event.source}, id={event.id}')
            
            if event.source == EventSource.USER:
                user_event_count += 1
                logger.info(f'Found USER event #{user_event_count}: type={type(event).__name__}')
                
                if isinstance(event, MessageAction):
                    logger.info(f'User MessageAction found: content="{event.content[:50] if event.content else "None"}"...')
                    if event.content and event.content.strip():
                        first_user_message = event.content
                        logger.info(f'Found valid first user message: "{first_user_message[:50]}"...')
                        break
                    else:
                        logger.info(f'MessageAction has empty or whitespace-only content')
                        
                # Also check for RecallAction which may contain user messages
                elif RecallAction and isinstance(event, RecallAction):
                    logger.info(f'User RecallAction found: query="{event.args.query[:50] if hasattr(event.args, "query") and event.args.query else "None"}"...')
                    if hasattr(event.args, 'query') and event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        logger.info(f'Found valid first user message from RecallAction: "{first_user_message[:50]}"...')
                        break
                    else:
                        logger.info(f'RecallAction has empty or whitespace-only query')
                        
                # Fallback: check for any action with args.query (in case RecallAction import failed)
                elif hasattr(event, 'args') and hasattr(event.args, 'query'):
                    logger.info(f'User action with args.query found: type={type(event).__name__}, query="{event.args.query[:50] if event.args.query else "None"}"...')
                    if event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        logger.info(f'Found valid first user message from {type(event).__name__}: "{first_user_message[:50]}"...')
                        break
                    else:
                        logger.info(f'{type(event).__name__} has empty or whitespace-only query')
                        
                # Handle other action types that might contain user messages
                elif hasattr(event, 'content') and event.content:
                    logger.info(f'User event with content found: type={type(event).__name__}, content="{event.content[:50]}"...')
                    if event.content.strip():
                        first_user_message = event.content
                        logger.info(f'Found valid first user message from {type(event).__name__}: "{first_user_message[:50]}"...')
                        break

        logger.info(f'Event iteration complete. Total events: {event_count}, User events: {user_event_count}')

        if not first_user_message:
            logger.warning(f'No user message found in {event_count} events for conversation {conversation_id}')
            return ''

        if first_user_message:
            logger.info(f'Processing first user message for title generation')
            
            # Try LLM-based title generation first
            try:
                logger.info(f'Attempting LLM-based title generation')
                from openhands.utils.conversation_summary import generate_conversation_title

                # Get LLM config from the global config instance
                logger.info(f'Getting LLM config for sm_llm')
                sm_llm = config.get_llm_config('sm_llm')
                logger.info(f'LLM config obtained: model={sm_llm.model if sm_llm else "None"}')
                
                if sm_llm:
                    # Try to generate title using LLM
                    logger.info(f'Calling generate_conversation_title with LLM')
                    llm_title = await generate_conversation_title(
                        first_user_message, sm_llm
                    )
                    logger.info(f'LLM title generation result: "{llm_title}"')
                    
                    if llm_title:
                        logger.info(f'Successfully generated title using LLM: {llm_title}')
                        return llm_title
                    else:
                        logger.warning(f'LLM returned empty title') 
                else:
                    logger.warning(f'No LLM config available for sm_llm')
                    
            except ImportError as e:
                logger.error(f'Import error during LLM title generation: {e}')
            except Exception as e:
                logger.error(f'Error using LLM for title generation: {e}', exc_info=True)

            # Fall back to simple truncation if LLM generation fails or is unavailable
            logger.info(f'Falling back to simple truncation for title')
            first_user_message = first_user_message.strip()
            title = first_user_message[:30]
            if len(first_user_message) > 30:
                title += '...'
            logger.info(f'Generated title using truncation: "{title}"')
            return title
            
    except FileNotFoundError as e:
        logger.error(f'FileNotFoundError while generating title for {conversation_id}: {e}')
    except Exception as e:
        logger.error(f'Unexpected error generating title for {conversation_id}: {e}', exc_info=True)
    
    logger.warning(f'Returning empty title for conversation {conversation_id}')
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
        return None
'''

## openhands/core/config/sandbox_config.py:-
'''
import os

from pydantic import BaseModel, Field, ValidationError


class SandboxConfig(BaseModel):
    """Configuration for the sandbox.

    Attributes:
        remote_runtime_api_url: The hostname for the Remote Runtime API.
        local_runtime_url: The default hostname for the local runtime. You may want to change to http://host.docker.internal for DIND environments
        base_container_image: The base container image from which to build the runtime image.
        runtime_container_image: The runtime container image to use.
        user_id: The user ID for the sandbox.
        timeout: The timeout for the default sandbox action execution.
        remote_runtime_init_timeout: The timeout for the remote runtime to start.
        remote_runtime_api_timeout: The timeout for the remote runtime API requests.
        remote_runtime_enable_retries: Whether to enable retries (on recoverable errors like requests.ConnectionError) for the remote runtime API requests.        
        enable_auto_lint: Whether to enable auto-lint.
        use_host_network: Whether to use the host network.
        runtime_binding_address: The binding address for the runtime ports.  It specifies which network interface on the host machine Docker should bind the runtime ports to.
        initialize_plugins: Whether to initialize plugins.
        force_rebuild_runtime: Whether to force rebuild the runtime image.
        runtime_extra_deps: The extra dependencies to install in the runtime image (typically used for evaluation).
            This will be rendered into the end of the Dockerfile that builds the runtime image.
            It can contain any valid shell commands (e.g., pip install numpy).
            The path to the interpreter is available as $OH_INTERPRETER_PATH,
            which can be used to install dependencies for the OH-specific Python interpreter.
        runtime_startup_env_vars: The environment variables to set at the launch of the runtime.
            This is a dictionary of key-value pairs.
            This is useful for setting environment variables that are needed by the runtime.
            For example, for specifying the base url of website for browsergym evaluation.
        browsergym_eval_env: The BrowserGym environment to use for evaluation.
            Default is None for general purpose browsing. Check evaluation/miniwob and evaluation/webarena for examples.
        platform: The platform on which the image should be built. Default is None.
        remote_runtime_resource_factor: Factor to scale the resource allocation for remote runtime.
            Must be one of [1, 2, 4, 8]. Will only be used if the runtime is remote.
        enable_gpu: Whether to enable GPU.
        docker_runtime_kwargs: Additional keyword arguments to pass to the Docker runtime when running containers.
            This should be a JSON string that will be parsed into a dictionary.
    """

    remote_runtime_api_url: str | None = Field(default='http://localhost:8000')
    local_runtime_url: str = Field(default='http://localhost')
    keep_runtime_alive: bool = Field(default=False)
    pause_closed_runtimes: bool = Field(default=True)
    rm_all_containers: bool = Field(default=False)
    api_key: str | None = Field(default=None)
    base_container_image: str = Field(
        default='nikolaik/python-nodejs:python3.12-nodejs22'
    )
    runtime_container_image: str | None = Field(default='ghcr.io/all-hands-ai/runtime:oh_v0.30.1_p7ghavw5sgat5ref_mrquqhwa8ej2q4c8')
    # runtime_container_image: str | None = Field(default=None)
    user_id: int = Field(default=os.getuid() if hasattr(os, 'getuid') else 1000)
    timeout: int = Field(default=30)
    remote_runtime_init_timeout: int = Field(default=180)
    remote_runtime_api_timeout: int = Field(default=10)
    remote_runtime_enable_retries: bool = Field(default=True)
    remote_runtime_class: str | None = Field(
        default=None
    )  # can be "None" (default to gvisor) or "sysbox" (support docker inside runtime + more stable)
    enable_auto_lint: bool = Field(
        default=False
    )  # once enabled, OpenHands would lint files after editing
    use_host_network: bool = Field(default=True)
    runtime_binding_address: str = Field(default='0.0.0.0')
    runtime_extra_build_args: list[str] | None = Field(default=None)
    initialize_plugins: bool = Field(default=True)
    force_rebuild_runtime: bool = Field(default=False)
    runtime_extra_deps: str | None = Field(default=None)
    runtime_startup_env_vars: dict[str, str] = Field(default_factory=dict)
    browsergym_eval_env: str | None = Field(default=None)
    platform: str | None = Field(default=None)
    close_delay: int = Field(
        default=3600,
        description='The delay in seconds before closing the sandbox after the agent is done.',
    )
    remote_runtime_resource_factor: int = Field(default=1)
    enable_gpu: bool = Field(default=False)
    docker_runtime_kwargs: dict | None = Field(default=None)
    selected_repo: str | None = Field(default=None)

    model_config = {'extra': 'forbid'}

    @classmethod
    def from_toml_section(cls, data: dict) -> dict[str, 'SandboxConfig']:
        """
        Create a mapping of SandboxConfig instances from a toml dictionary representing the [sandbox] section.

        The configuration is built from all keys in data.

        Returns:
            dict[str, SandboxConfig]: A mapping where the key "sandbox" corresponds to the [sandbox] configuration
        """
        # Initialize the result mapping
        sandbox_mapping: dict[str, SandboxConfig] = {}

        # Try to create the configuration instance
        try:
            sandbox_mapping['sandbox'] = cls.model_validate(data)
        except ValidationError as e:
            raise ValueError(f'Invalid sandbox configuration: {e}')

        return sandbox_mapping

'''

## openhands\server\conversation_manager\conversation_manager.py:-
'''
from __future__ import annotations

from abc import ABC, abstractmethod

import socketio

from openhands.core.config import AppConfig
from openhands.events.action import MessageAction
from openhands.events.stream import EventStream
from openhands.server.config.server_config import ServerConfig
from openhands.server.monitoring import MonitoringListener
from openhands.server.session.conversation import Conversation
from openhands.server.settings import Settings
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.files import FileStore


class ConversationManager(ABC):
    """Abstract base class for managing conversations in OpenHands.

    This class defines the interface for managing conversations, whether in standalone
    or clustered mode. It handles the lifecycle of conversations, including creation,
    attachment, detachment, and cleanup.
    """

    sio: socketio.AsyncServer
    config: AppConfig
    file_store: FileStore
    conversation_store: ConversationStore

    @abstractmethod
    async def __aenter__(self):
        """Initialize the conversation manager."""

    @abstractmethod
    async def __aexit__(self, exc_type, exc_value, traceback):
        """Clean up the conversation manager."""

    @abstractmethod
    async def attach_to_conversation(
        self, sid: str, user_id: str
    ) -> Conversation | None:
        """Attach to an existing conversation or create a new one."""

    @abstractmethod
    async def detach_from_conversation(self, conversation: Conversation):
        """Detach from a conversation."""

    @abstractmethod
    async def join_conversation(
        self,
        sid: str,
        connection_id: str,
        settings: Settings,
        user_id: str,
    ) -> EventStream | None:
        """Join a conversation and return its event stream."""

    async def is_agent_loop_running(self, user_id:str, sid: str) -> bool:
        """Check if an agent loop is running for the given session ID."""
        sids = await self.get_running_agent_loops(user_id, filter_to_sids={sid})
        return bool(sids)

    @abstractmethod
    async def get_running_agent_loops(
        self, user_id: str, filter_to_sids: set[str] | None = None
    ) -> set[str]:
        """Get all running agent loops, optionally filtered by user ID and session IDs."""

    @abstractmethod
    async def get_connections(
        self, user_id: str, filter_to_sids: set[str] | None = None
    ) -> dict[str, str]:
        """Get all connections, optionally filtered by user ID and session IDs."""

    @abstractmethod
    async def maybe_start_agent_loop(
        self,
        sid: str,
        settings: Settings,
        user_id: str,
        initial_user_msg: MessageAction | None = None,
    ) -> EventStream:
        """Start an event loop if one is not already running"""

    @abstractmethod
    async def send_to_event_stream(self, connection_id: str, data: dict):
        """Send data to an event stream."""

    @abstractmethod
    async def disconnect_from_session(self, connection_id: str):
        """Disconnect from a session."""

    @abstractmethod
    async def close_session(self, sid: str):
        """Close a session."""

    @classmethod
    @abstractmethod
    def get_instance(
        cls,
        sio: socketio.AsyncServer,
        config: AppConfig,
        file_store: FileStore,
        server_config: ServerConfig,
        monitoring_listener: MonitoringListener,
    ) -> ConversationManager:
        """Get a conversation manager instance"""

'''

## openhands\server\conversation_manager\standalone_conversation_manager.py:-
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

## openhands\server\listen_socket.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/listen_socket.py
# Action: REPLACE
# Changes: [Enhanced WebSocket connection handler with robust user_id extraction and better error handling]

from urllib.parse import parse_qs

from socketio.exceptions import ConnectionRefusedError # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.events.action import (
    NullAction,
)
from openhands.events.action.agent import RecallAction
from openhands.events.observation import (
    NullObservation,
)
from openhands.events.observation.agent import (
    AgentStateChangedObservation,
    RecallObservation,
)
from openhands.events.serialization import event_to_dict
from openhands.events.stream import AsyncEventStreamWrapper
from openhands.server.shared import (
    SettingsStoreImpl,
    config,
    conversation_manager,
    sio,
    get_supabase,
)
from openhands.storage.conversation.conversation_validator import (
    create_conversation_validator,
)


@sio.event
async def connect(connection_id: str, environ):
    """Handle WebSocket connection requests with improved user validation."""
    try:
        # Log connection attempt
        logger.debug(f'sio:connect: {connection_id}')
        
        # Parse query parameters
        query_params = parse_qs(environ.get('QUERY_STRING', ''))
        latest_event_id = int(query_params.get('latest_event_id', [-1])[0])
        conversation_id = query_params.get('conversation_id', [None])[0]
        
        # Log query params (excluding sensitive data)
        safe_params = {k: v for k, v in query_params.items() if k != 'token'}
        logger.debug(f"Socket connection query params: {safe_params}")
        
        if not conversation_id:
            logger.error('No conversation_id in query params')
            raise ConnectionRefusedError('No conversation_id in query params')

        # ENHANCED USER ID EXTRACTION - Try multiple sources
        user_id = None
        
        # 1. Try from query params first (most direct)
        if 'user_id' in query_params:
            user_id = query_params.get('user_id', [None])[0]
            logger.debug(f"Using user_id from query params: {user_id}")
            
        # 2. Try from cookies/headers if not found
        if not user_id:
            logger.debug("No user_id in query params, checking Authorization header")
            auth_header = environ.get('HTTP_AUTHORIZATION', '')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header.replace('Bearer ', '')
                try:
                    # Try to extract user from token
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            logger.debug(f"Extracted user_id from Authorization header: {user_id}")
                except Exception as e:
                    logger.warning(f"Failed to extract user_id from Authorization header: {e}")
        
        # 3. Fall back to traditional validation as last resort
        if not user_id:
            logger.debug("No user_id from params or headers, attempting to validate from cookies")
            cookies_str = environ.get('HTTP_COOKIE', '')
            conversation_validator = create_conversation_validator()
            validated_user_id, _ = await conversation_validator.validate(
                conversation_id, cookies_str
            )
            user_id = validated_user_id
            
        # Ensure we have a user_id
        if not user_id:
            logger.error('No user_id provided or validated from any source')
            raise ConnectionRefusedError('User ID required')

        logger.debug(f'Using user_id: {user_id} for connection to conversation: {conversation_id}')

        # Load user settings
        try:
            settings_store = await SettingsStoreImpl.get_instance(config, user_id)
            settings = await settings_store.load()

            if not settings:
                logger.error(f"Settings not found for user_id {user_id}")
                raise ConnectionRefusedError(
                    'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
                )
        except Exception as e:
            logger.error(f"Error loading settings: {e}")
            raise ConnectionRefusedError('Error loading user settings')

        # Join conversation with proper parameters
        try:
            # Pass exactly the parameters expected by join_conversation
            event_stream = await conversation_manager.join_conversation(
                conversation_id, connection_id, settings, user_id
            )
            
            if not event_stream:
                logger.error(f"Failed to get event stream for conversation {conversation_id}")
                raise ConnectionRefusedError('Failed to join conversation')
                
        except TypeError as e:
            # Detailed logging for method signature errors
            logger.error(f"Method signature error in join_conversation: {e}")
            raise ConnectionRefusedError(f'Server configuration error: {e}')
        except Exception as e:
            logger.error(f"Error joining conversation: {e}", exc_info=True)
            raise ConnectionRefusedError(f'Error joining conversation: {str(e)}')
            
        logger.debug(
            f'Connected to conversation {conversation_id} with connection_id {connection_id}. Replaying event stream...'
        )
        
        # Event replay logic
        agent_state_changed = None
        if event_stream is None:
            raise ConnectionRefusedError('Failed to join conversation')
        async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
        events_replayed = 0
        
        async for event in async_stream:
            event_type = type(event).__name__
            logger.debug(f'oh_event: {event_type}')
            
            if isinstance(
                event,
                (NullAction, NullObservation, RecallAction, RecallObservation),
            ):
                continue
            elif isinstance(event, AgentStateChangedObservation):
                agent_state_changed = event
            else:
                await sio.emit('oh_event', event_to_dict(event), to=connection_id)
                events_replayed += 1
                
        # Send final agent state if available
        if agent_state_changed:
            await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
            events_replayed += 1
            
        logger.debug(f'Finished replaying event stream. Sent {events_replayed} events for {conversation_id}')
        
    except ConnectionRefusedError:
        # Re-raise connection refused errors
        raise
    except Exception as e:
        # Log unexpected errors but provide a generic message to client
        import traceback
        error_trace = traceback.format_exc()
        logger.error(f"Unexpected error during connection: {str(e)}\n{error_trace}")
        raise ConnectionRefusedError('Internal server error during connection')


@sio.event
async def oh_user_action(connection_id: str, data: dict):
    """Handle user actions sent via WebSocket."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def oh_action(connection_id: str, data: dict):
    """Backward compatibility handler."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def disconnect(connection_id: str):
    """Handle WebSocket disconnection."""
    logger.debug(f'sio:disconnect:{connection_id}')
    await conversation_manager.disconnect_from_session(connection_id)
'''I have a problem in my system, I'll give you information about my system and files and logs to inspect them to detect the source of the problem to solve it.


# Instructions:-
1. If you need to inspect in other files not provided related to the problem, Give me their name or path and i'll give you thme and you must to do this before you start sovle the problem.


# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc.

# My Problem:-
The containers for every session didn't close once the session is closed, I need to see why this is happening is this because the session itself didn't close correctly or the session is closed but the sandbox/container not being closed.

## Logs:-
05:22:39 - openhands:INFO: manage_conversations.py:220 - Initializing new conversation
05:22:39 - openhands:INFO: manage_conversations.py:78 - Creating conversation
05:22:40 - openhands:INFO: manage_conversations.py:126 - CREATE | sid=b67479f03c1940ce9972a37d9d7bcc4f user_id=aa756de0-2da6-410c-88bb-b8df870b26c5
05:22:40 - openhands:INFO: manage_conversations.py:131 - New conversation ID: b67479f03c1940ce9972a37d9d7bcc4f
05:22:40 - openhands:INFO: manage_conversations.py:140 - Saving metadata for conversation b67479f03c1940ce9972a37d9d7bcc4f
05:22:40 - openhands:INFO: manage_conversations.py:153 - Starting agent loop for conversation b67479f03c1940ce9972a37d9d7bcc4f
05:22:41 - openhands:INFO: stream.py:394 - Subscribed server/server-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:41 - openhands:INFO: stream.py:394 - Subscribed server/server-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:41 - openhands:INFO: stream.py:394 - Subscribed server/updated_at_callback_id to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:41 - openhands:INFO: manage_conversations.py:180 - Finished initializing conversation b67479f03c1940ce9972a37d9d7bcc4f
05:22:41 - openhands:INFO: executor_agent.py:43 - TOOLS loaded for ExecutorAgent: execute_bash, finish, edit_file
05:22:41 - openhands:INFO: executor_agent.py:46 - Rollllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllle of the agent is FullStack_Executor.
05:22:41 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:41 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:22:41 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:41 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
05:22:41 - openhands:INFO: docker_runtime.py:153 - [runtime b67479f03c1940ce9972a37d9d7bcc4f] Starting runtime with image: ghcr.io/all-hands-ai/runtime:oh_v0.30.1_p7ghavw5sgat5ref_mrquqhwa8ej2q4c8
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:     172.18.0.1:35004 - "POST /api/conversations HTTP/1.1" 200 OK
05:22:41 - openhands:WARNING: docker_runtime.py:241 - [runtime b67479f03c1940ce9972a37d9d7bcc4f] Using host network mode. If you are using MacOS, please make sure you have the latest version of Docker Desktop and enabled host network feature: https://docs.docker.com/network/drivers/host/#docker-desktop
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet OPEN data {'sid': 'pfoUtCJOJTtfZGLuAAAC', 'upgrades': [], 'pingTimeout': 25000, 'pingInterval': 15000, 'maxPayload': 1000000}
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet OPEN data {'sid': 'pfoUtCJOJTtfZGLuAAAC', 'upgrades': [], 'pingTimeout': 25000, 'pingInterval': 15000, 'maxPayload': 1000000}
pfoUtCJOJTtfZGLuAAAC: Received request to upgrade to websocket
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Received request to upgrade to websocket
INFO:     ('172.18.0.1', 35024) - "WebSocket /socket.io/?latest_event_id=-1&conversation_id=b67479f03c1940ce9972a37d9d7bcc4f&user_id=aa756de0-2da6-410c-88bb-b8df870b26c5&EIO=4&transport=websocket" [accepted]
pfoUtCJOJTtfZGLuAAAC: Upgrade to websocket successful
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Upgrade to websocket successful
INFO:     connection open
pfoUtCJOJTtfZGLuAAAC: Received packet MESSAGE data 0
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Received packet MESSAGE data 0
cYlKo2Q7eirMbrreAAAD is entering room room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:cYlKo2Q7eirMbrreAAAD is entering room room:b67479f03c1940ce9972a37d9d7bcc4f [/]
05:22:43 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:43 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:22:43 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:43 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
05:22:43 - openhands:INFO: stream.py:394 - Subscribed server/server-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:43 - openhands:INFO: stream.py:394 - Subscribed server/server-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:43 - openhands:INFO: stream.py:394 - Subscribed server/updated_at_callback_id to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:44 - openhands:INFO: executor_agent.py:43 - TOOLS loaded for ExecutorAgent: execute_bash, finish, edit_file
05:22:44 - openhands:INFO: executor_agent.py:46 - Rollllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllle of the agent is FullStack_Executor.
05:22:44 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:44 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:22:44 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:44 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:43.952602","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:43.952602","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
emitting event "oh_event" to cYlKo2Q7eirMbrreAAAD [/]
INFO:socketio.server:emitting event "oh_event" to cYlKo2Q7eirMbrreAAAD [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:43.952602","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:43.952602","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 0{"sid":"cYlKo2Q7eirMbrreAAAD"}
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 0{"sid":"cYlKo2Q7eirMbrreAAAD"}
wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
pfoUtCJOJTtfZGLuAAAC: Sending packet PING data None
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet PING data None
INFO:     172.18.0.1:35012 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f HTTP/1.1" 200 OK
05:22:58 - openhands:INFO: agent_session.py:154 - [Performance] Runtime initialization finished in 14.141 seconds
05:22:58 - openhands:INFO: state.py:146 - No state file found for session b67479f03c1940ce9972a37d9d7bcc4f. A new state will be created.
05:22:58 - openhands:INFO: agent_session.py:482 - No global state file found for session b67479f03c1940ce9972a37d9d7bcc4f. KooderAgent will start with a fresh state.
05:22:58 - openhands:INFO: stream.py:394 - Subscribed memory/memory-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:58 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: KooderAgent with callback_id: memory-KooderAgent
05:22:58 - openhands:INFO: stream.py:394 - Subscribed memory/memory-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:58 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: ExecutorAgent with callback_id: memory-ExecutorAgent
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
05:22:58 - openhands:INFO: base.py:499 - [runtime b67479f03c1940ce9972a37d9d7bcc4f] Selected repo: None, loading microagents from /workspace/.openhands/microagents (inside runtime)
05:22:58 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent for agent KooderAgent. Is delegate: False, Other agent streams available: ['ExecutorAgent']
05:22:58 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent for agent ExecutorAgent. Is delegate: False, Other agent streams available: ['KooderAgent']
05:22:58 - openhands:INFO: stream.py:394 - Subscribed agent_controller/b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:58 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent for agent KooderAgent subscribed to its event stream KooderAgent
05:22:58 - openhands:INFO: stream.py:394 - Subscribed agent_controller/b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:58 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent for agent ExecutorAgent subscribed to its event stream ExecutorAgent
05:22:58 - openhands:INFO: agent_session.py:442 - Created controller (b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent) for agent: ExecutorAgent using its event stream (agent: ExecutorAgent)
pfoUtCJOJTtfZGLuAAAC: Received packet PONG data 
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Received packet PONG data 
05:22:58 - openhands:INFO: agent_session.py:442 - Created controller (b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent) for agent: KooderAgent using its event stream (agent: KooderAgent)
05:22:58 - openhands:INFO: agent_session.py:154 - [Performance] Runtime initialization finished in 17.693 seconds
05:22:58 - openhands:INFO: memory.py:240 - Loading user workspace microagents: []
05:22:58 - openhands:INFO: agent_session.py:468 - Created memory instance listening to event streams for agents: ['KooderAgent', 'ExecutorAgent']
05:22:58 - openhands:INFO: agent_session.py:239 - [Performance] Controllers & Memory ready in 0.617 seconds
05:22:59 - openhands:INFO: agent_session.py:293 - [Performance] AgentSession start complete | success=True | total=14.957 seconds
05:22:59 - openhands:INFO: agent_controller.py:1027 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.LOADING to AgentState.AWAITING_USER_INPUT. Delegated by: None, Waiting on delegate: False
05:22:59 - openhands:INFO: agent_controller.py:1033 - [Agent Controller b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.LOADING to AgentState.AWAITING_USER_INPUT
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-07-03T05:22:58.945162","source":"environment","message":"Agent state changed to AgentState.AWAITING_USER_INPUT","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-07-03T05:22:58.945162","source":"environment","message":"Agent state changed to AgentState.AWAITING_USER_INPUT","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
05:22:59 - openhands:INFO: state.py:146 - No state file found for session b67479f03c1940ce9972a37d9d7bcc4f. A new state will be created.
05:22:59 - openhands:INFO: agent_session.py:482 - No global state file found for session b67479f03c1940ce9972a37d9d7bcc4f. KooderAgent will start with a fresh state.
05:22:59 - openhands:INFO: stream.py:394 - Subscribed memory/memory-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:59 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: KooderAgent with callback_id: memory-KooderAgent
05:22:59 - openhands:INFO: stream.py:394 - Subscribed memory/memory-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:59 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: ExecutorAgent with callback_id: memory-ExecutorAgent
05:22:59 - openhands:INFO: base.py:499 - [runtime b67479f03c1940ce9972a37d9d7bcc4f] Selected repo: None, loading microagents from /workspace/.openhands/microagents (inside runtime)
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
05:22:59 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent for agent KooderAgent. Is delegate: False, Other agent streams available: ['ExecutorAgent']
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
05:22:59 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent for agent ExecutorAgent. Is delegate: False, Other agent streams available: ['KooderAgent']
05:22:59 - openhands:INFO: stream.py:394 - Subscribed agent_controller/b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:22:59 - openhands:INFO: stream.py:394 - Subscribed agent_controller/b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:22:59 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent for agent ExecutorAgent subscribed to its event stream ExecutorAgent
05:22:59 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent for agent KooderAgent subscribed to its event stream KooderAgent
05:22:59 - openhands:INFO: agent_session.py:442 - Created controller (b67479f03c1940ce9972a37d9d7bcc4f-ExecutorAgent) for agent: ExecutorAgent using its event stream (agent: ExecutorAgent)
05:22:59 - openhands:INFO: memory.py:240 - Loading user workspace microagents: []
05:22:59 - openhands:INFO: agent_session.py:468 - Created memory instance listening to event streams for agents: ['KooderAgent', 'ExecutorAgent']
05:22:59 - openhands:INFO: agent_session.py:442 - Created controller (b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent) for agent: KooderAgent using its event stream (agent: KooderAgent)
05:22:59 - openhands:INFO: agent_session.py:239 - [Performance] Controllers & Memory ready in 0.441 seconds
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-07-03T05:22:59.159710","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-07-03T05:22:59.159710","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
05:22:59 - openhands:INFO: agent_session.py:293 - [Performance] AgentSession start complete | success=True | total=18.521 seconds
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:59.384225","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false},"timeout":30.0}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":1,"timestamp":"2025-07-03T05:22:59.384225","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false},"timeout":30.0}]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-07-03T05:22:59.578961","source":"environment","message":"Agent state changed to AgentState.RUNNING","action":"change_agent_state","args":{"agent_state":"running","thought":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":2,"timestamp":"2025-07-03T05:22:59.578961","source":"environment","message":"Agent state changed to AgentState.RUNNING","action":"change_agent_state","args":{"agent_state":"running","thought":""}}]
05:23:00 - openhands:INFO: agent_controller.py:1027 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.LOADING to AgentState.RUNNING. Delegated by: None, Waiting on delegate: False
05:23:00 - openhands:INFO: agent_controller.py:1033 - [Agent Controller b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.LOADING to AgentState.RUNNING
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-07-03T05:23:00.046369","source":"user","message":"Retrieving content for: hi","action":"recall","args":{"recall_type":"workspace_context","query":"hi","thought":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":3,"timestamp":"2025-07-03T05:23:00.046369","source":"user","message":"Retrieving content for: hi","action":"recall","args":{"recall_type":"workspace_context","query":"hi","thought":""}}]
05:23:00 - openhands:INFO: agent_controller.py:1238 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.RUNNING, waiting_on_delegate: False, pending_action: True, delegated_by: None
05:23:00 - openhands:INFO: agent_controller.py:1246 - 🔍plan_debugging: Entering _step. Agent state: AgentState.RUNNING, waiting_on_delegate: False, pending_action: True
05:23:00 - openhands:INFO: agent_controller.py:1257 - 🔍 DELEGATION_DEBUG: Agent KooderAgent skipping step due to pending action: RecallAction
wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
05:23:00 - openhands:INFO: agent_controller.py:1238 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False, delegated_by: None
05:23:00 - openhands:INFO: agent_controller.py:1246 - 🔍plan_debugging: Entering _step. Agent state: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False
[Agent Controller b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent (KooderAgent)] LEVEL 0 LOCAL_STEP 0 GLOBAL_STEP 0
05:23:00 - openhands:INFO: kooder_agent.py:107 - 🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: 3. Last message: role='user' content=[TextContent(type='text', cache_prompt=False, text="<RUNTIME_INFORMATION>\n\nThe user has access to the following hosts for accessing a web application,\neach of which has a corresponding port:\n* https://50220.kooder.dev (port 50220)\n* https://59082.kooder.dev (port 59082)\n\nWhen starting a web server, use the corresponding ports. You should also\nset any options to allow iframes and CORS requests, and allow the server to\nbe accessed from any host (e.g. 0.0.0.0).\nFor example, if you are using vite.config.js, you should set server.host and server.allowedHosts to true\n\n\n\nToday's date is 2025-07-03 (UTC).\n\n</RUNTIME_INFORMATION>")] cache_enabled=False vision_enabled=False function_calling_enabled=False tool_calls=None tool_call_id=None name=None force_string_serializer=False
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":4,"timestamp":"2025-07-03T05:23:00.247576","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":4,"timestamp":"2025-07-03T05:23:00.247576","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running","reason":""}}]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":5,"timestamp":"2025-07-03T05:23:00.347105","source":"environment","message":"Added workspace context","cause":3,"observation":"recall","content":"Added workspace context","extras":{"recall_type":"workspace_context","repo_name":"","repo_directory":"","repo_instructions":"","runtime_hosts":{"https://50220.kooder.dev":50220,"https://59082.kooder.dev":59082},"additional_agent_instructions":"","date":"2025-07-03","microagent_knowledge":[]}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":5,"timestamp":"2025-07-03T05:23:00.347105","source":"environment","message":"Added workspace context","cause":3,"observation":"recall","content":"Added workspace context","extras":{"recall_type":"workspace_context","repo_name":"","repo_directory":"","repo_instructions":"","runtime_hosts":{"https://50220.kooder.dev":50220,"https://59082.kooder.dev":59082},"additional_agent_instructions":"","date":"2025-07-03","microagent_knowledge":[]}}]
INFO:     172.18.0.1:58560 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f/list-files HTTP/1.1" 200 OK
INFO:     172.18.0.1:58570 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f/vscode-url HTTP/1.1" 200 OK
wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
05:23:02 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:02 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:23:02 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:02 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
INFO:     172.18.0.1:58584 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f/vscode-url HTTP/1.1" 200 OK
05:23:03 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:04 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:04 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:04 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:04 - openhands:INFO: action_execution_client.py:432 - 🔍 RUNTIME_DEBUG: close called
05:23:04 - openhands:INFO: action_execution_client.py:440 - 🔍 RUNTIME_DEBUG: close completed
05:23:04 - openhands:INFO: function_calling.py:263 - 🔍plan_debugging: response_to_actions created 1 actions total: ['MessageAction']
05:23:04 - openhands:INFO: kooder_agent.py:128 - 🔍plan_debugging: LLM response parsed into 1 actions: ['MessageAction']
05:23:04 - openhands:INFO: kooder_agent.py:153 - 🔍plan_debugging: Appending to pending_actions: MessageAction
05:23:04 - openhands:INFO: agent_controller.py:1308 - 🔍 DELEGATION_DEBUG: Agent KooderAgent generated action: MessageAction
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":6,"timestamp":"2025-07-03T05:23:04.226770","source":"agent","message":"Hello! What can I help you with today?","action":"message","llm_metrics":{"accumulated_cost":0.013835,"accumulated_token_usage":{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":10988,"completion_tokens":10,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":""},"costs":[],"response_latencies":[],"token_usages":[{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":10988,"completion_tokens":10,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":"chatcmpl-7b5dd6b4-b958-4469-93bb-76ff7cd46456"}]},"args":{"content":"Hello! What can I help you with today?","image_urls":null,"wait_for_response":true}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":6,"timestamp":"2025-07-03T05:23:04.226770","source":"agent","message":"Hello! What can I help you with today?","action":"message","llm_metrics":{"accumulated_cost":0.013835,"accumulated_token_usage":{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":10988,"completion_tokens":10,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":""},"costs":[],"response_latencies":[],"token_usages":[{"model":"gemini/gemini-2.5-pro-preview-06-05","prompt_tokens":10988,"completion_tokens":10,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":"chatcmpl-7b5dd6b4-b958-4469-93bb-76ff7cd46456"}]},"args":{"content":"Hello! What can I help you with today?","image_urls":null,"wait_for_response":true}}]
05:23:04 - openhands:INFO: agent_controller.py:1027 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.RUNNING to AgentState.AWAITING_USER_INPUT. Delegated by: None, Waiting on delegate: False
05:23:04 - openhands:INFO: agent_controller.py:1033 - [Agent Controller b67479f03c1940ce9972a37d9d7bcc4f-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.RUNNING to AgentState.AWAITING_USER_INPUT
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":7,"timestamp":"2025-07-03T05:23:04.429035","source":"agent","message":"Retrieving content for: Hello! What can I help you with today?","action":"recall","args":{"recall_type":"knowledge","query":"Hello! What can I help you with today?","thought":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":7,"timestamp":"2025-07-03T05:23:04.429035","source":"agent","message":"Retrieving content for: Hello! What can I help you with today?","action":"recall","args":{"recall_type":"knowledge","query":"Hello! What can I help you with today?","thought":""}}]
05:23:04 - openhands:INFO: agent_controller.py:1238 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.AWAITING_USER_INPUT, waiting_on_delegate: False, pending_action: False, delegated_by: None
05:23:04 - openhands:INFO: agent_controller.py:1246 - 🔍plan_debugging: Entering _step. Agent state: AgentState.AWAITING_USER_INPUT, waiting_on_delegate: False, pending_action: False
05:23:04 - openhands:INFO: agent_controller.py:1250 - 🔍 DELEGATION_DEBUG: Agent KooderAgent skipping step. State: AgentState.AWAITING_USER_INPUT, waiting_on_delegate: False
emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
INFO:socketio.server:emitting event "oh_event" to room:b67479f03c1940ce9972a37d9d7bcc4f [/]
pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":8,"timestamp":"2025-07-03T05:23:04.620494","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Sending packet MESSAGE data 2["oh_event",{"id":8,"timestamp":"2025-07-03T05:23:04.620494","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
05:23:06 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:06 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
05:23:06 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:06 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
INFO:     172.18.0.1:58598 - "GET /api/conversations/b67479f03c1940ce9972a37d9d7bcc4f/list-files HTTP/1.1" 200 OK
pfoUtCJOJTtfZGLuAAAC: Received packet MESSAGE data 1
INFO:engineio.server:pfoUtCJOJTtfZGLuAAAC: Received packet MESSAGE data 1
INFO:     connection closed
05:23:12 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:12 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:12 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:12 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:12 - openhands:INFO: action_execution_client.py:432 - 🔍 RUNTIME_DEBUG: close called
05:23:12 - openhands:INFO: action_execution_client.py:440 - 🔍 RUNTIME_DEBUG: close completed
wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Sending packet PING data None
wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
INFO:engineio.server:wNzy6cuDqYvmD97YAAAA: Received packet PONG data 
05:23:18 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:18 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=KooderAgent
05:23:18 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:18 - openhands:INFO: stream.py:211 - EventStream closed for sid=b67479f03c1940ce9972a37d9d7bcc4f, agent=ExecutorAgent
05:23:18 - openhands:INFO: action_execution_client.py:432 - 🔍 RUNTIME_DEBUG: close called
05:23:18 - openhands:INFO: action_execution_client.py:440 - 🔍 RUNTIME_DEBUG: close completed

# Files:-

## openhands\server\session\session.py:-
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
        planner_llm = LLM(
            config=self.config.get_llm_config("llm2"),
            retry_listener=self._notify_on_llm_retry,
        )
        
        executor_llm = LLM(
            config=self.config.get_llm_config("llm2"),
            retry_listener=self._notify_on_llm_retry,
        )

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

## openhands\server\session\agent_session.py:-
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
        
        # self.logger.info(f"🔍kooder_debugging: AgentSession.start() initiated for sid={self.sid}")
        
        finished_planner_setup = False
        finished_executor_setup = False
        runtime_connected = False
        
        # List of all event streams for shared components
        all_event_streams = [self.planner_event_stream, self.executor_event_stream]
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
                event_streams=all_event_streams, # Pass all streams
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
                    event_streams=all_event_streams, # Pass all streams
                    selected_repository=selected_repository,
                    repo_directory=selected_repository.split('/')[-1] if selected_repository else None,
                )
                
                # Controller creation timing
                t_controllers_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Starting controller creation...")
                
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
                
                # self.logger.info(f"🔍kooder_debugging: Planner controller task created in {time.perf_counter() - t_planner_start:.3f}s")
                # self.logger.info(f"🔍kooder_debugging: Executor controller task created in {time.perf_counter() - t_executor_start:.3f}s")
                
                # Wait for all components
                t_gather_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Waiting for memory and controllers to complete...")
                
                # Wait for memory and both controllers
                created_memory, created_planner_controller, created_executor_controller = await asyncio.gather(
                    memory_creation_task,
                    planner_controller_task,
                    executor_controller_task,
                )
                
                gather_duration = time.perf_counter() - t_gather_start
                memory_duration = time.perf_counter() - t_memory_start
                controllers_duration = time.perf_counter() - t_controllers_start
                
                # self.logger.info(f"🔍kooder_debugging: Memory creation completed in {memory_duration:.3f}s")
                # self.logger.info(f"🔍kooder_debugging: Controllers creation completed in {controllers_duration:.3f}s")
                # self.logger.info(f"🔍kooder_debugging: Async gather completed in {gather_duration:.3f}s")
                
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
                # self.logger.info(f"🔍kooder_debugging: All components initialized successfully")

            else: # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.executor_controller = None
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
                and finished_executor_setup
                and bool(self.memory)
            )
            # self.logger.info(f"🔍kooder_debugging: AgentSession.start() COMPLETE | success={success} | total={total_start_duration:.3f}s")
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
        return self._closed
'''

## openhands\runtime\base.py:-
'''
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
from openhands.core.exceptions import AgentRuntimeDisconnectedError
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventSource, EventStream, EventStreamSubscriber
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.event import Event
from openhands.events.observation import (
    AgentThinkObservation,
    CmdOutputObservation,
    ErrorObservation,
    FileReadObservation,
    NullObservation,
    Observation,
    UserRejectObservation,
)
from openhands.events.serialization.action import ACTION_TYPE_TO_CLASS
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderHandler,
    ProviderType,
)
from openhands.microagent import (
    BaseMicroAgent,
    load_microagents_from_dir,
)
from openhands.runtime.plugins import (
    JupyterRequirement,
    PluginRequirement,
    VSCodeRequirement,
)
from openhands.runtime.utils.edit import FileEditRuntimeMixin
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
            self, enable_llm_editor=config.get_agent_config().codeact_enable_llm_editor
        )

        self.user_id = user_id

        # TODO: remove once done debugging expired github token
        self.prev_token: SecretStr | None = None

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
            observation: Observation = await call_sync_from_async(
                self.run_action, event
            )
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
        url = f'https://{github_token.get_secret_value()}@github.com/{selected_repository}.git'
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
        self.run_action(action)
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

    def get_microagents_from_selected_repo(
        self, selected_repository: str | None
    ) -> list[BaseMicroAgent]:
        """Load microagents from the selected repository.
        If selected_repository is None, load microagents from the current workspace.
        This is the main entry point for loading microagents.
        """

        loaded_microagents: list[BaseMicroAgent] = []
        workspace_root = Path(self.config.workspace_mount_path_in_sandbox)
        microagents_dir = workspace_root / '.openhands' / 'microagents'
        repo_root = None
        if selected_repository:
            repo_root = workspace_root / selected_repository.split('/')[-1]
            microagents_dir = repo_root / '.openhands' / 'microagents'
        self.log(
            'info',
            f'Selected repo: {selected_repository}, loading microagents from {microagents_dir} (inside runtime)',
        )

        # Legacy Repo Instructions
        # Check for legacy .openhands_instructions file
        obs = self.read(
            FileReadAction(path=str(workspace_root / '.openhands_instructions'))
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
                BaseMicroAgent.load(
                    path='.openhands_instructions', file_content=obs.content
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
            repo_agents, knowledge_agents, task_agents = load_microagents_from_dir(
                microagent_folder
            )
            self.log(
                'info',
                f'Loaded {len(repo_agents)} repo agents, {len(knowledge_agents)} knowledge agents, and {len(task_agents)} task agents',
            )
            loaded_microagents.extend(repo_agents.values())
            loaded_microagents.extend(knowledge_agents.values())
            loaded_microagents.extend(task_agents.values())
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
    def browse(self, action: BrowseURLAction) -> Observation:
        pass

    @abstractmethod
    def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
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

    @property
    def additional_agent_instructions(self) -> str:
        return ''
'''

## openhands\runtime\impl\docker\docker_runtime.py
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
            'PYTHONUNBUFFERED': 1,
            'VSCODE_PORT': str(self._vscode_port),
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

        try:
            self.container = self.docker_client.containers.run(
                self.runtime_container_image,
                command=command,
                network_mode=network_mode,
                ports=port_mapping,
                working_dir='/openhands/code/',  # do not change this!
                name=self.container_name,
                detach=True,
                environment=environment,
                volumes=volumes,
                device_requests=(
                    [docker.types.DeviceRequest(capabilities=[['gpu']], count=-1)]
                    if self.config.sandbox.enable_gpu
                    else None
                ),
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

## openhands\runtime\impl\action_execution\action_execution_client.py:-
'''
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

def _is_retryable_check_alive_error(exception):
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
        self._runtime_initialized: bool = False
        self._runtime_closed: bool = False
        self._vscode_token: str | None = None  # initial dummy value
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

    @retry(
        retry=retry_if_exception(_is_retryable_check_alive_error),
        stop=stop_after_attempt(5) | stop_if_should_exit(),
        wait=wait_exponential(multiplier=1, min=4, max=15),
    )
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
                # logger.info(f"🔍 RUNTIME_DEBUG: Sending HTTP request to action execution server")
                response = self._send_action_server_request(
                    'POST',
                    f'{self._get_action_execution_server_host()}/execute_action',
                    json={'action': event_to_dict(action)},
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

    def close(self) -> None:
        logger.info(f"🔍 RUNTIME_DEBUG: close called")
        # Make sure we don't close the session multiple times
        # Can happen in evaluation
        if self._runtime_closed:
            logger.info(f"🔍 RUNTIME_DEBUG: close already called, skipping")
            return
        self._runtime_closed = True
        self.session.close()
        logger.info(f"🔍 RUNTIME_DEBUG: close completed")
'''

## openhands\server\session\conversation.py:-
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
        asyncio.create_task(call_sync_from_async(self.runtime.close))
'''

## openhands\events\stream.py:-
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

## openhands/server/manage_conversations.py:-
'''
import uuid
import time
import json
import os
import traceback
import asyncio
from datetime import datetime, timezone

from fastapi import APIRouter, Body, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.message import MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream
from openhands.events.action.agent import RecallAction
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
    
    # Legacy logging for backward compatibility
    logger.info(
        'Creating conversation',
        extra={'signal': 'create_conversation', 'user_id': user_id},
    )
    
    settings_time_start = time.time()
    
    try:
        # Load settings
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()
        
        settings_time_ms = round((time.time() - settings_time_start) * 1000)

        session_init_args: dict = {}
        if settings:
            session_init_args = {**settings.__dict__, **session_init_args}
            # Check LLM API key
            if (
                not settings.llm_api_key
                or settings.llm_api_key.get_secret_value().isspace()
            ):
                # Legacy logging
                logger.warn(f'Missing api key for model {settings.llm_model}')
                raise LLMAuthenticationError(
                    'Error authenticating with the LLM provider. Please check your API key'
                )

        # Continue with conversation initialization
        session_init_args['git_provider_tokens'] = git_provider_tokens
        session_init_args['selected_repository'] = selected_repository
        session_init_args['selected_branch'] = selected_branch
        conversation_init_data = ConversationInitData(**session_init_args)
        
        conversation_store = await ConversationStoreImpl.get_instance(config, user_id)

        # Generate unique conversation ID
        conversation_id = uuid.uuid4().hex
        
        while await conversation_store.exists(conversation_id):
            # Legacy logging
            logger.warning(f'Collision on conversation ID: {conversation_id}. Retrying...')
            conversation_id = uuid.uuid4().hex
        
        # Update context with conversation ID
        context["conversation_id"] = conversation_id
        
        # Add the specifically requested info log
        logger.info(
            f"CREATE | sid={conversation_id} user_id={user_id}"
        )
        
        # Legacy logging
        logger.info(
            f'New conversation ID: {conversation_id}',
            extra={'user_id': user_id, 'session_id': conversation_id},
        )

        # Generate conversation title
        conversation_title = get_default_conversation_title(conversation_id)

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
                        
        # Start agent loop with optional initial message
        await conversation_manager.maybe_start_agent_loop(
            conversation_id,
            conversation_init_data,
            user_id,
            initial_user_msg=initial_message_action,
        )
        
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

        return JSONResponse(
            content={'status': 'ok', 'conversation_id': conversation_id}
        )
    except MissingSettingsError as e:
        error_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": "MissingSettingsError",
            "error_message": str(e)
        }
        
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
        
        return JSONResponse(
            content={
                'status': 'error',
                'message': 'Internal server error',
                'msg_id': 'STATUS$INTERNAL_ERROR',
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@app.get('/conversations')
async def search_conversations(
    request: Request,
    page_id: str | None = None,
    limit: int = 20,
) -> ConversationInfoResultSet:
    conversation_store = await ConversationStoreImpl.get_instance(
        config, get_user_id(request)
    )
    
    # Search with age filtering applied at the store level
    conversation_metadata_result_set = await conversation_store.search(
        page_id=page_id, 
        limit=limit, 
        max_age_seconds=config.conversation_max_age_seconds
    )
    
    # Results are already filtered by age in the store
    filtered_results = conversation_metadata_result_set.results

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
            # Check if the title is a default title (contains the conversation ID or is 'Untitled')
            if metadata.title and (conversation_id[:5] in metadata.title or metadata.title == 'Untitled'):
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
    Generate a default title for a conversation.

    Args:
        conversation_id: The ID of the conversation

    Returns:
        A default title string
    """
    return 'Untitled'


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

    # Wait 5 seconds to allow user events to be fully processed and stored
    logger.info(f'Waiting 5 seconds for events to be stored for conversation {conversation_id}')
    await asyncio.sleep(5)
    logger.info(f'Finished waiting, proceeding with title generation for conversation {conversation_id}')

    try:
        logger.info(f'Creating EventStream with agent_name="KooderAgent" for conversation {conversation_id}')
        # Try the KooderAgent stream first (primary agent that receives user messages)
        event_stream = EventStream(conversation_id, file_store, user_id, agent_name="KooderAgent")
        logger.info(f'EventStream created successfully for conversation {conversation_id}')

        # Find the first user message
        first_user_message = None
        event_count = 0
        user_event_count = 0
        
        logger.info(f'Starting to iterate through events for conversation {conversation_id}')
        for event in event_stream.get_events():
            event_count += 1
            logger.info(f'Event {event_count}: type={type(event).__name__}, source={event.source}, id={event.id}')
            
            if event.source == EventSource.USER:
                user_event_count += 1
                logger.info(f'Found USER event #{user_event_count}: type={type(event).__name__}')
                
                if isinstance(event, MessageAction):
                    logger.info(f'User MessageAction found: content="{event.content[:50] if event.content else "None"}"...')
                    if event.content and event.content.strip():
                        first_user_message = event.content
                        logger.info(f'Found valid first user message: "{first_user_message[:50]}"...')
                        break
                    else:
                        logger.info(f'MessageAction has empty or whitespace-only content')
                        
                # Also check for RecallAction which may contain user messages
                elif RecallAction and isinstance(event, RecallAction):
                    logger.info(f'User RecallAction found: query="{event.args.query[:50] if hasattr(event.args, "query") and event.args.query else "None"}"...')
                    if hasattr(event.args, 'query') and event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        logger.info(f'Found valid first user message from RecallAction: "{first_user_message[:50]}"...')
                        break
                    else:
                        logger.info(f'RecallAction has empty or whitespace-only query')
                        
                # Fallback: check for any action with args.query (in case RecallAction import failed)
                elif hasattr(event, 'args') and hasattr(event.args, 'query'):
                    logger.info(f'User action with args.query found: type={type(event).__name__}, query="{event.args.query[:50] if event.args.query else "None"}"...')
                    if event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        logger.info(f'Found valid first user message from {type(event).__name__}: "{first_user_message[:50]}"...')
                        break
                    else:
                        logger.info(f'{type(event).__name__} has empty or whitespace-only query')
                        
                # Handle other action types that might contain user messages
                elif hasattr(event, 'content') and event.content:
                    logger.info(f'User event with content found: type={type(event).__name__}, content="{event.content[:50]}"...')
                    if event.content.strip():
                        first_user_message = event.content
                        logger.info(f'Found valid first user message from {type(event).__name__}: "{first_user_message[:50]}"...')
                        break

        logger.info(f'Event iteration complete. Total events: {event_count}, User events: {user_event_count}')

        if not first_user_message:
            logger.warning(f'No user message found in {event_count} events for conversation {conversation_id}')
            return ''

        if first_user_message:
            logger.info(f'Processing first user message for title generation')
            
            # Try LLM-based title generation first
            try:
                logger.info(f'Attempting LLM-based title generation')
                from openhands.utils.conversation_summary import generate_conversation_title

                # Get LLM config from the global config instance
                logger.info(f'Getting LLM config for sm_llm')
                sm_llm = config.get_llm_config('sm_llm')
                logger.info(f'LLM config obtained: model={sm_llm.model if sm_llm else "None"}')
                
                if sm_llm:
                    # Try to generate title using LLM
                    logger.info(f'Calling generate_conversation_title with LLM')
                    llm_title = await generate_conversation_title(
                        first_user_message, sm_llm
                    )
                    logger.info(f'LLM title generation result: "{llm_title}"')
                    
                    if llm_title:
                        logger.info(f'Successfully generated title using LLM: {llm_title}')
                        return llm_title
                    else:
                        logger.warning(f'LLM returned empty title') 
                else:
                    logger.warning(f'No LLM config available for sm_llm')
                    
            except ImportError as e:
                logger.error(f'Import error during LLM title generation: {e}')
            except Exception as e:
                logger.error(f'Error using LLM for title generation: {e}', exc_info=True)

            # Fall back to simple truncation if LLM generation fails or is unavailable
            logger.info(f'Falling back to simple truncation for title')
            first_user_message = first_user_message.strip()
            title = first_user_message[:30]
            if len(first_user_message) > 30:
                title += '...'
            logger.info(f'Generated title using truncation: "{title}"')
            return title
            
    except FileNotFoundError as e:
        logger.error(f'FileNotFoundError while generating title for {conversation_id}: {e}')
    except Exception as e:
        logger.error(f'Unexpected error generating title for {conversation_id}: {e}', exc_info=True)
    
    logger.warning(f'Returning empty title for conversation {conversation_id}')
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
        return None
'''

## openhands/core/config/sandbox_config.py:-
'''
import os

from pydantic import BaseModel, Field, ValidationError


class SandboxConfig(BaseModel):
    """Configuration for the sandbox.

    Attributes:
        remote_runtime_api_url: The hostname for the Remote Runtime API.
        local_runtime_url: The default hostname for the local runtime. You may want to change to http://host.docker.internal for DIND environments
        base_container_image: The base container image from which to build the runtime image.
        runtime_container_image: The runtime container image to use.
        user_id: The user ID for the sandbox.
        timeout: The timeout for the default sandbox action execution.
        remote_runtime_init_timeout: The timeout for the remote runtime to start.
        remote_runtime_api_timeout: The timeout for the remote runtime API requests.
        remote_runtime_enable_retries: Whether to enable retries (on recoverable errors like requests.ConnectionError) for the remote runtime API requests.        
        enable_auto_lint: Whether to enable auto-lint.
        use_host_network: Whether to use the host network.
        runtime_binding_address: The binding address for the runtime ports.  It specifies which network interface on the host machine Docker should bind the runtime ports to.
        initialize_plugins: Whether to initialize plugins.
        force_rebuild_runtime: Whether to force rebuild the runtime image.
        runtime_extra_deps: The extra dependencies to install in the runtime image (typically used for evaluation).
            This will be rendered into the end of the Dockerfile that builds the runtime image.
            It can contain any valid shell commands (e.g., pip install numpy).
            The path to the interpreter is available as $OH_INTERPRETER_PATH,
            which can be used to install dependencies for the OH-specific Python interpreter.
        runtime_startup_env_vars: The environment variables to set at the launch of the runtime.
            This is a dictionary of key-value pairs.
            This is useful for setting environment variables that are needed by the runtime.
            For example, for specifying the base url of website for browsergym evaluation.
        browsergym_eval_env: The BrowserGym environment to use for evaluation.
            Default is None for general purpose browsing. Check evaluation/miniwob and evaluation/webarena for examples.
        platform: The platform on which the image should be built. Default is None.
        remote_runtime_resource_factor: Factor to scale the resource allocation for remote runtime.
            Must be one of [1, 2, 4, 8]. Will only be used if the runtime is remote.
        enable_gpu: Whether to enable GPU.
        docker_runtime_kwargs: Additional keyword arguments to pass to the Docker runtime when running containers.
            This should be a JSON string that will be parsed into a dictionary.
    """

    remote_runtime_api_url: str | None = Field(default='http://localhost:8000')
    local_runtime_url: str = Field(default='http://localhost')
    keep_runtime_alive: bool = Field(default=False)
    pause_closed_runtimes: bool = Field(default=True)
    rm_all_containers: bool = Field(default=False)
    api_key: str | None = Field(default=None)
    base_container_image: str = Field(
        default='nikolaik/python-nodejs:python3.12-nodejs22'
    )
    runtime_container_image: str | None = Field(default='ghcr.io/all-hands-ai/runtime:oh_v0.30.1_p7ghavw5sgat5ref_mrquqhwa8ej2q4c8')
    # runtime_container_image: str | None = Field(default=None)
    user_id: int = Field(default=os.getuid() if hasattr(os, 'getuid') else 1000)
    timeout: int = Field(default=30)
    remote_runtime_init_timeout: int = Field(default=180)
    remote_runtime_api_timeout: int = Field(default=10)
    remote_runtime_enable_retries: bool = Field(default=True)
    remote_runtime_class: str | None = Field(
        default=None
    )  # can be "None" (default to gvisor) or "sysbox" (support docker inside runtime + more stable)
    enable_auto_lint: bool = Field(
        default=False
    )  # once enabled, OpenHands would lint files after editing
    use_host_network: bool = Field(default=True)
    runtime_binding_address: str = Field(default='0.0.0.0')
    runtime_extra_build_args: list[str] | None = Field(default=None)
    initialize_plugins: bool = Field(default=True)
    force_rebuild_runtime: bool = Field(default=False)
    runtime_extra_deps: str | None = Field(default=None)
    runtime_startup_env_vars: dict[str, str] = Field(default_factory=dict)
    browsergym_eval_env: str | None = Field(default=None)
    platform: str | None = Field(default=None)
    close_delay: int = Field(
        default=3600,
        description='The delay in seconds before closing the sandbox after the agent is done.',
    )
    remote_runtime_resource_factor: int = Field(default=1)
    enable_gpu: bool = Field(default=False)
    docker_runtime_kwargs: dict | None = Field(default=None)
    selected_repo: str | None = Field(default=None)

    model_config = {'extra': 'forbid'}

    @classmethod
    def from_toml_section(cls, data: dict) -> dict[str, 'SandboxConfig']:
        """
        Create a mapping of SandboxConfig instances from a toml dictionary representing the [sandbox] section.

        The configuration is built from all keys in data.

        Returns:
            dict[str, SandboxConfig]: A mapping where the key "sandbox" corresponds to the [sandbox] configuration
        """
        # Initialize the result mapping
        sandbox_mapping: dict[str, SandboxConfig] = {}

        # Try to create the configuration instance
        try:
            sandbox_mapping['sandbox'] = cls.model_validate(data)
        except ValidationError as e:
            raise ValueError(f'Invalid sandbox configuration: {e}')

        return sandbox_mapping

'''

## openhands\server\conversation_manager\conversation_manager.py:-
'''
from __future__ import annotations

from abc import ABC, abstractmethod

import socketio

from openhands.core.config import AppConfig
from openhands.events.action import MessageAction
from openhands.events.stream import EventStream
from openhands.server.config.server_config import ServerConfig
from openhands.server.monitoring import MonitoringListener
from openhands.server.session.conversation import Conversation
from openhands.server.settings import Settings
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.files import FileStore


class ConversationManager(ABC):
    """Abstract base class for managing conversations in OpenHands.

    This class defines the interface for managing conversations, whether in standalone
    or clustered mode. It handles the lifecycle of conversations, including creation,
    attachment, detachment, and cleanup.
    """

    sio: socketio.AsyncServer
    config: AppConfig
    file_store: FileStore
    conversation_store: ConversationStore

    @abstractmethod
    async def __aenter__(self):
        """Initialize the conversation manager."""

    @abstractmethod
    async def __aexit__(self, exc_type, exc_value, traceback):
        """Clean up the conversation manager."""

    @abstractmethod
    async def attach_to_conversation(
        self, sid: str, user_id: str
    ) -> Conversation | None:
        """Attach to an existing conversation or create a new one."""

    @abstractmethod
    async def detach_from_conversation(self, conversation: Conversation):
        """Detach from a conversation."""

    @abstractmethod
    async def join_conversation(
        self,
        sid: str,
        connection_id: str,
        settings: Settings,
        user_id: str,
    ) -> EventStream | None:
        """Join a conversation and return its event stream."""

    async def is_agent_loop_running(self, user_id:str, sid: str) -> bool:
        """Check if an agent loop is running for the given session ID."""
        sids = await self.get_running_agent_loops(user_id, filter_to_sids={sid})
        return bool(sids)

    @abstractmethod
    async def get_running_agent_loops(
        self, user_id: str, filter_to_sids: set[str] | None = None
    ) -> set[str]:
        """Get all running agent loops, optionally filtered by user ID and session IDs."""

    @abstractmethod
    async def get_connections(
        self, user_id: str, filter_to_sids: set[str] | None = None
    ) -> dict[str, str]:
        """Get all connections, optionally filtered by user ID and session IDs."""

    @abstractmethod
    async def maybe_start_agent_loop(
        self,
        sid: str,
        settings: Settings,
        user_id: str,
        initial_user_msg: MessageAction | None = None,
    ) -> EventStream:
        """Start an event loop if one is not already running"""

    @abstractmethod
    async def send_to_event_stream(self, connection_id: str, data: dict):
        """Send data to an event stream."""

    @abstractmethod
    async def disconnect_from_session(self, connection_id: str):
        """Disconnect from a session."""

    @abstractmethod
    async def close_session(self, sid: str):
        """Close a session."""

    @classmethod
    @abstractmethod
    def get_instance(
        cls,
        sio: socketio.AsyncServer,
        config: AppConfig,
        file_store: FileStore,
        server_config: ServerConfig,
        monitoring_listener: MonitoringListener,
    ) -> ConversationManager:
        """Get a conversation manager instance"""

'''

## openhands\server\conversation_manager\standalone_conversation_manager.py:-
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

## openhands\server\listen_socket.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/listen_socket.py
# Action: REPLACE
# Changes: [Enhanced WebSocket connection handler with robust user_id extraction and better error handling]

from urllib.parse import parse_qs

from socketio.exceptions import ConnectionRefusedError # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.events.action import (
    NullAction,
)
from openhands.events.action.agent import RecallAction
from openhands.events.observation import (
    NullObservation,
)
from openhands.events.observation.agent import (
    AgentStateChangedObservation,
    RecallObservation,
)
from openhands.events.serialization import event_to_dict
from openhands.events.stream import AsyncEventStreamWrapper
from openhands.server.shared import (
    SettingsStoreImpl,
    config,
    conversation_manager,
    sio,
    get_supabase,
)
from openhands.storage.conversation.conversation_validator import (
    create_conversation_validator,
)


@sio.event
async def connect(connection_id: str, environ):
    """Handle WebSocket connection requests with improved user validation."""
    try:
        # Log connection attempt
        logger.debug(f'sio:connect: {connection_id}')
        
        # Parse query parameters
        query_params = parse_qs(environ.get('QUERY_STRING', ''))
        latest_event_id = int(query_params.get('latest_event_id', [-1])[0])
        conversation_id = query_params.get('conversation_id', [None])[0]
        
        # Log query params (excluding sensitive data)
        safe_params = {k: v for k, v in query_params.items() if k != 'token'}
        logger.debug(f"Socket connection query params: {safe_params}")
        
        if not conversation_id:
            logger.error('No conversation_id in query params')
            raise ConnectionRefusedError('No conversation_id in query params')

        # ENHANCED USER ID EXTRACTION - Try multiple sources
        user_id = None
        
        # 1. Try from query params first (most direct)
        if 'user_id' in query_params:
            user_id = query_params.get('user_id', [None])[0]
            logger.debug(f"Using user_id from query params: {user_id}")
            
        # 2. Try from cookies/headers if not found
        if not user_id:
            logger.debug("No user_id in query params, checking Authorization header")
            auth_header = environ.get('HTTP_AUTHORIZATION', '')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header.replace('Bearer ', '')
                try:
                    # Try to extract user from token
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            logger.debug(f"Extracted user_id from Authorization header: {user_id}")
                except Exception as e:
                    logger.warning(f"Failed to extract user_id from Authorization header: {e}")
        
        # 3. Fall back to traditional validation as last resort
        if not user_id:
            logger.debug("No user_id from params or headers, attempting to validate from cookies")
            cookies_str = environ.get('HTTP_COOKIE', '')
            conversation_validator = create_conversation_validator()
            validated_user_id, _ = await conversation_validator.validate(
                conversation_id, cookies_str
            )
            user_id = validated_user_id
            
        # Ensure we have a user_id
        if not user_id:
            logger.error('No user_id provided or validated from any source')
            raise ConnectionRefusedError('User ID required')

        logger.debug(f'Using user_id: {user_id} for connection to conversation: {conversation_id}')

        # Load user settings
        try:
            settings_store = await SettingsStoreImpl.get_instance(config, user_id)
            settings = await settings_store.load()

            if not settings:
                logger.error(f"Settings not found for user_id {user_id}")
                raise ConnectionRefusedError(
                    'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
                )
        except Exception as e:
            logger.error(f"Error loading settings: {e}")
            raise ConnectionRefusedError('Error loading user settings')

        # Join conversation with proper parameters
        try:
            # Pass exactly the parameters expected by join_conversation
            event_stream = await conversation_manager.join_conversation(
                conversation_id, connection_id, settings, user_id
            )
            
            if not event_stream:
                logger.error(f"Failed to get event stream for conversation {conversation_id}")
                raise ConnectionRefusedError('Failed to join conversation')
                
        except TypeError as e:
            # Detailed logging for method signature errors
            logger.error(f"Method signature error in join_conversation: {e}")
            raise ConnectionRefusedError(f'Server configuration error: {e}')
        except Exception as e:
            logger.error(f"Error joining conversation: {e}", exc_info=True)
            raise ConnectionRefusedError(f'Error joining conversation: {str(e)}')
            
        logger.debug(
            f'Connected to conversation {conversation_id} with connection_id {connection_id}. Replaying event stream...'
        )
        
        # Event replay logic
        agent_state_changed = None
        if event_stream is None:
            raise ConnectionRefusedError('Failed to join conversation')
        async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
        events_replayed = 0
        
        async for event in async_stream:
            event_type = type(event).__name__
            logger.debug(f'oh_event: {event_type}')
            
            if isinstance(
                event,
                (NullAction, NullObservation, RecallAction, RecallObservation),
            ):
                continue
            elif isinstance(event, AgentStateChangedObservation):
                agent_state_changed = event
            else:
                await sio.emit('oh_event', event_to_dict(event), to=connection_id)
                events_replayed += 1
                
        # Send final agent state if available
        if agent_state_changed:
            await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
            events_replayed += 1
            
        logger.debug(f'Finished replaying event stream. Sent {events_replayed} events for {conversation_id}')
        
    except ConnectionRefusedError:
        # Re-raise connection refused errors
        raise
    except Exception as e:
        # Log unexpected errors but provide a generic message to client
        import traceback
        error_trace = traceback.format_exc()
        logger.error(f"Unexpected error during connection: {str(e)}\n{error_trace}")
        raise ConnectionRefusedError('Internal server error during connection')


@sio.event
async def oh_user_action(connection_id: str, data: dict):
    """Handle user actions sent via WebSocket."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def oh_action(connection_id: str, data: dict):
    """Backward compatibility handler."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def disconnect(connection_id: str):
    """Handle WebSocket disconnection."""
    logger.debug(f'sio:disconnect:{connection_id}')
    await conversation_manager.disconnect_from_session(connection_id)
'''