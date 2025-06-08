I got these logs:-
'''
r-app       | 18:42:55 - openhands:INFO: stream.py:385 - Subscribed runtime/runtime-PlannerAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | 18:42:55 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: PlannerAgent with callback_id: runtime-PlannerAgent
kooder-app       | INFO:     172.18.0.1:59678 - "GET /api/settings HTTP/1.1" 200 OK
reverse-proxy-1  | 196.154.143.148 - - [05/Jun/2025:18:42:55 +0000] "GET /api/settings HTTP/1.1" 200 478 "https://kooder.dev/conversations/7ea22d986bc340ac8d6d349ec22889db" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36" "-"
kooder-app       | seftcIfrPTGQpA7fAAAB is entering room room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | INFO:socketio.server:seftcIfrPTGQpA7fAAAB is entering room room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | INFO:     172.18.0.1:59684 - "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db HTTP/1.1" 200 OK
reverse-proxy-1  | 196.154.143.148 - - [05/Jun/2025:18:42:55 +0000] "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db HTTP/1.1" 200 220 "https://kooder.dev/conversations/7ea22d986bc340ac8d6d349ec22889db" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36" "-"
kooder-app       | 18:42:55 - openhands:INFO: stream.py:385 - Subscribed server/server-PlannerAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | 18:42:55 - openhands:INFO: stream.py:385 - Subscribed server/updated_at_callback_id to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | 18:42:56 - openhands:INFO: session.py:149 - Using LLM gemini/gemini-2.5-pro-preview-05-06 for PlannerAgent and ExecutorAgent
kooder-app       | 18:42:56 - openhands:INFO: executor_agent.py:56 - TOOLS loaded for ExecutorAgent: execute_bash, finish, edit_file
kooder-app       | 18:42:56 - openhands:INFO: executor_agent.py:59 - Role of the agent is FullStack_Executor.
kooder-app       | 18:42:56 - openhands:INFO: stream.py:385 - Subscribed runtime/runtime-PlannerAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | 18:42:56 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: PlannerAgent with callback_id: runtime-PlannerAgent
kooder-app       | 18:42:56 - openhands:INFO: stream.py:385 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=ExecutorAgent
kooder-app       | 18:42:56 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
kooder-app       | emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":9,"timestamp":"2025-06-05T18:42:55.923043","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":9,"timestamp":"2025-06-05T18:42:55.923043","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
kooder-app       | emitting event "oh_event" to seftcIfrPTGQpA7fAAAB [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to seftcIfrPTGQpA7fAAAB [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":4,"timestamp":"2025-06-05T18:29:40.920999","source":"environment","message":"Agent state changed to awaiting_user_input","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":4,"timestamp":"2025-06-05T18:29:40.920999","source":"environment","message":"Agent state changed to awaiting_user_input","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
kooder-app       | emitting event "oh_event" to seftcIfrPTGQpA7fAAAB [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to seftcIfrPTGQpA7fAAAB [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":6,"timestamp":"2025-06-05T18:29:47.597111","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false}}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":6,"timestamp":"2025-06-05T18:29:47.597111","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false}}]
kooder-app       | emitting event "oh_event" to seftcIfrPTGQpA7fAAAB [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to seftcIfrPTGQpA7fAAAB [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":9,"timestamp":"2025-06-05T18:42:55.923043","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":9,"timestamp":"2025-06-05T18:42:55.923043","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 0{"sid":"seftcIfrPTGQpA7fAAAB"}
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 0{"sid":"seftcIfrPTGQpA7fAAAB"}
kooder-app       | 18:42:57 - openhands:INFO: agent_session.py:146 - [Performance] Runtime initialization finished in 1.516 seconds
kooder-app       | 18:42:57 - openhands:INFO: state.py:146 - No state file found for session 7ea22d986bc340ac8d6d349ec22889db. A new state will be created.
kooder-app       | 18:42:57 - openhands:INFO: agent_session.py:437 - No global state file found for session 7ea22d986bc340ac8d6d349ec22889db. PlannerAgent will start with a fresh state.
kooder-app       | 18:42:57 - openhands:INFO: stream.py:385 - Subscribed memory/memory-PlannerAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | 18:42:57 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: PlannerAgent with callback_id: memory-PlannerAgent
kooder-app       | 18:42:57 - openhands:INFO: stream.py:385 - Subscribed memory/memory-ExecutorAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=ExecutorAgent
kooder-app       | 18:42:57 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: ExecutorAgent with callback_id: memory-ExecutorAgent
kooder-app       | 18:42:57 - openhands:INFO: base.py:419 - [runtime 7ea22d986bc340ac8d6d349ec22889db] Selected repo: None, loading microagents from /workspace/.openhands/microagents (inside runtime)
kooder-app       | emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | 18:42:57 - openhands:INFO: stream.py:385 - Subscribed agent_controller/7ea22d986bc340ac8d6d349ec22889db-PlannerAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
kooder-app       | 18:42:57 - openhands:INFO: stream.py:385 - Subscribed agent_controller/7ea22d986bc340ac8d6d349ec22889db-ExecutorAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=ExecutorAgent
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
kooder-app       | 18:42:57 - openhands:INFO: agent_controller.py:154 - AgentController 7ea22d986bc340ac8d6d349ec22889db-PlannerAgent for agent PlannerAgent subscribed to its event stream PlannerAgent
kooder-app       | 18:42:57 - openhands:INFO: agent_controller.py:154 - AgentController 7ea22d986bc340ac8d6d349ec22889db-ExecutorAgent for agent ExecutorAgent subscribed to its event stream ExecutorAgent
kooder-app       | 18:42:57 - openhands:INFO: agent_session.py:397 - Created controller (7ea22d986bc340ac8d6d349ec22889db-ExecutorAgent) for agent: ExecutorAgent using its event stream (agent: ExecutorAgent)
kooder-app       | 18:42:57 - openhands:INFO: base.py:474 - [runtime 7ea22d986bc340ac8d6d349ec22889db] No files found in microagents directory: /workspace/.openhands/microagents. No microagents loaded from there.
kooder-app       | 18:42:57 - openhands:INFO: memory.py:246 - Loading user workspace microagents: []
kooder-app       | 18:42:57 - openhands:INFO: agent_session.py:423 - Created memory instance listening to event streams for agents: ['PlannerAgent', 'ExecutorAgent']
kooder-app       | 18:42:58 - openhands:INFO: agent_session.py:397 - Created controller (7ea22d986bc340ac8d6d349ec22889db-PlannerAgent) for agent: PlannerAgent using its event stream (agent: PlannerAgent)
kooder-app       | 18:42:58 - openhands:INFO: agent_session.py:205 - [Performance] Controllers & Memory ready in 1.034 seconds
kooder-app       | 18:42:58 - openhands:INFO: agent_session.py:249 - [Performance] AgentSession start complete | success=True | total=2.831 seconds
kooder-app       | emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | 18:42:58 - openhands:ERROR: memory.py:93 - No running asyncio loop in on_event for Memory. Ensure callbacks are run in a loop context.
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":10,"timestamp":"2025-06-05T18:42:58.806209","source":"environment","message":"Agent state changed to AgentState.AWAITING_USER_INPUT","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":10,"timestamp":"2025-06-05T18:42:58.806209","source":"environment","message":"Agent state changed to AgentState.AWAITING_USER_INPUT","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
kooder-app       | 18:42:59 - openhands:INFO: agent_controller.py:600 - [Agent Controller 7ea22d986bc340ac8d6d349ec22889db-PlannerAgent (PlannerAgent)] Setting agent(PlannerAgent) state from AgentState.LOADING to AgentState.AWAITING_USER_INPUT
kooder-app       | 18:42:59 - openhands:ERROR: memory.py:93 - No running asyncio loop in on_event for Memory. Ensure callbacks are run in a loop context.
kooder-app       | emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":11,"timestamp":"2025-06-05T18:42:59.011908","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":11,"timestamp":"2025-06-05T18:42:59.011908","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
kooder-app       | 18:43:00 - openhands:WARNING: middleware.py:223 - [GET /kooder-1.png] [Client: 172.18.0.1] Authorization header IS MISSING!
kooder-app       | 18:43:00 - openhands:WARNING: middleware.py:251 - [GET /kooder-1.png] [Client: 172.18.0.1] No valid Authorization header found.
kooder-app       | INFO:     172.18.0.1:49056 - "GET /kooder-1.png?notification HTTP/1.1" 200 OK
reverse-proxy-1  | 196.154.143.148 - - [05/Jun/2025:18:43:00 +0000] "GET /kooder-1.png?notification HTTP/1.1" 200 5801 "https://kooder.dev/conversations/7ea22d986bc340ac8d6d349ec22889db" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36" "-"
kooder-app       | 18:43:00 - openhands:INFO: stream.py:385 - Subscribed runtime/runtime-PlannerAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | 18:43:00 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: PlannerAgent with callback_id: runtime-PlannerAgent
kooder-app       | INFO:     172.18.0.1:49046 - "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db/web-hosts HTTP/1.1" 200 OK
reverse-proxy-1  | 196.154.143.148 - - [05/Jun/2025:18:43:00 +0000] "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db/web-hosts HTTP/1.1" 200 12 "https://kooder.dev/conversations/7ea22d986bc340ac8d6d349ec22889db" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36" "-"
kooder-app       | INFO:     172.18.0.1:49054 - "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db/vscode-url HTTP/1.1" 200 OK
reverse-proxy-1  | 196.154.143.148 - - [05/Jun/2025:18:43:00 +0000] "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db/vscode-url HTTP/1.1" 200 101 "https://kooder.dev/conversations/7ea22d986bc340ac8d6d349ec22889db" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36" "-"
kooder-app       | INFO:     172.18.0.1:49048 - "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db/list-files HTTP/1.1" 200 OK
reverse-proxy-1  | 196.154.143.148 - - [05/Jun/2025:18:43:00 +0000] "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db/list-files HTTP/1.1" 200 2 "https://kooder.dev/conversations/7ea22d986bc340ac8d6d349ec22889db" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36" "-"
kooder-app       | 18:43:01 - openhands:INFO: stream.py:202 - EventStream closed for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | 18:43:01 - openhands:WARNING: middleware.py:223 - [GET /kooder-1.png] [Client: 172.18.0.1] Authorization header IS MISSING!
kooder-app       | 18:43:01 - openhands:WARNING: middleware.py:251 - [GET /kooder-1.png] [Client: 172.18.0.1] No valid Authorization header found.
kooder-app       | INFO:     172.18.0.1:49068 - "GET /kooder-1.png HTTP/1.1" 200 OK
reverse-proxy-1  | 196.154.143.148 - - [05/Jun/2025:18:43:01 +0000] "GET /kooder-1.png HTTP/1.1" 200 5801 "https://kooder.dev/conversations/7ea22d986bc340ac8d6d349ec22889db" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36" "-"
kooder-app       | 18:43:01 - openhands:INFO: stream.py:202 - EventStream closed for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | CNiBqppzrnpZpb4iAAAA: Received packet MESSAGE data 2["oh_user_action",{"action":"message","args":{"content":"hi","image_urls":[],"timestamp":"2025-06-05T18:43:04.505Z"}}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Received packet MESSAGE data 2["oh_user_action",{"action":"message","args":{"content":"hi","image_urls":[],"timestamp":"2025-06-05T18:43:04.505Z"}}]
kooder-app       | received event "oh_user_action" from seftcIfrPTGQpA7fAAAB [/]
kooder-app       | INFO:socketio.server:received event "oh_user_action" from seftcIfrPTGQpA7fAAAB [/]
kooder-app       | 18:43:05 - openhands:ERROR: memory.py:93 - No running asyncio loop in on_event for Memory. Ensure callbacks are run in a loop context.
kooder-app       | emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":12,"timestamp":"2025-06-05T18:43:05.440254","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false},"timeout":120.0}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":12,"timestamp":"2025-06-05T18:43:05.440254","source":"user","message":"hi","action":"message","args":{"content":"hi","image_urls":[],"wait_for_response":false},"timeout":120.0}]
kooder-app       | 18:43:06 - openhands:INFO: agent_controller.py:600 - [Agent Controller 7ea22d986bc340ac8d6d349ec22889db-PlannerAgent (PlannerAgent)] Setting agent(PlannerAgent) state from AgentState.AWAITING_USER_INPUT to AgentState.RUNNING
kooder-app       | 18:43:06 - openhands:ERROR: memory.py:93 - No running asyncio loop in on_event for Memory. Ensure callbacks are run in a loop context.
kooder-app       | emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":13,"timestamp":"2025-06-05T18:43:05.956652","source":"user","message":"Retrieving content for: hi","action":"recall","args":{"recall_type":"knowledge","query":"hi","thought":""},"timeout":120.0}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":13,"timestamp":"2025-06-05T18:43:05.956652","source":"user","message":"Retrieving content for: hi","action":"recall","args":{"recall_type":"knowledge","query":"hi","thought":""},"timeout":120.0}]
kooder-app       | 18:43:06 - openhands:ERROR: memory.py:93 - No running asyncio loop in on_event for Memory. Ensure callbacks are run in a loop context.
kooder-app       | emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:7ea22d986bc340ac8d6d349ec22889db [/]
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":14,"timestamp":"2025-06-05T18:43:06.148827","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running","reason":""}}]
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet MESSAGE data 2["oh_event",{"id":14,"timestamp":"2025-06-05T18:43:06.148827","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running","reason":""}}]
kooder-app       | 18:43:07 - openhands:INFO: stream.py:385 - Subscribed runtime/runtime-PlannerAgent to event stream for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | 18:43:07 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: PlannerAgent with callback_id: runtime-PlannerAgent
kooder-app       | INFO:     172.18.0.1:60018 - "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db/list-files HTTP/1.1" 200 OK
reverse-proxy-1  | 196.154.143.148 - - [05/Jun/2025:18:43:07 +0000] "GET /api/conversations/7ea22d986bc340ac8d6d349ec22889db/list-files HTTP/1.1" 200 2 "https://kooder.dev/conversations/7ea22d986bc340ac8d6d349ec22889db" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36" "-"
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet PING data None
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet PING data None
kooder-app       | CNiBqppzrnpZpb4iAAAA: Received packet PONG data 
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Received packet PONG data 
kooder-app       | 18:43:16 - openhands:INFO: stream.py:202 - EventStream closed for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
kooder-app       | CNiBqppzrnpZpb4iAAAA: Sending packet PING data None
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Sending packet PING data None
kooder-app       | CNiBqppzrnpZpb4iAAAA: Received packet PONG data 
kooder-app       | INFO:engineio.server:CNiBqppzrnpZpb4iAAAA: Received packet PONG data 
'''
I want you to look at these logs, you will see there is a problem here because user send message and don't get resonpse there is a problem I don't know where but this problem happend after you adjusted code.

I'll give you the files to see the files that I have and you have to know that, I adjusted the files to support many eventstream and I forgot to handle everything for this I got these errors.

the model that adjusted my code gave me this without code adjusments to solve the problem if you see it's right adjust the files as it recommeded:-
'''
You've correctly identified a critical error in the logs: No running asyncio loop in on_event for Memory. Ensure callbacks are run in a loop context. This error indicates a problem with how asynchronous tasks are being scheduled from synchronous callbacks, especially when threads are involved.
The other major issue you've implicitly found is the premature closing of the PlannerAgent's event stream:
18:43:01 - openhands:INFO: stream.py:202 - EventStream closed for sid=7ea22d986bc340ac8d6d349ec22889db, agent=PlannerAgent
This happens before the user sends the "hi" message at 18:43:04. If the stream is closed, new events added to it won't be processed by subscribers like Memory or AgentController, leading to the agent not responding.
Let's address these two main problems.
Problem 1: No running asyncio loop in Memory.on_event (and potentially Runtime.on_event)
When EventStream's ThreadPoolExecutor calls Memory.on_event (or Runtime.on_event), that callback runs in a worker thread. While EventStream._init_thread_loop does call asyncio.set_event_loop() for that worker thread, directly calling current_loop.create_task() from a synchronous function within that thread can be problematic if the loop isn't actively "running" in a way create_task expects for immediate scheduling and execution of the coroutine.
A more robust way to schedule a coroutine (_on_event) from a synchronous callback that runs in a different thread is to use asyncio.run_coroutine_threadsafe with a known, running event loop. The EventStream itself maintains such a loop for its internal queue processing (_queue_loop).
Solution for Problem 1:
Modify Memory.on_event and Runtime.on_event to use asyncio.run_coroutine_threadsafe to schedule their respective async _on_event and _handle_action methods onto the originating_stream._queue_loop.
Problem 2: Premature EventStream closure
The EventStream closed log for PlannerAgent at 18:43:01 is happening too early. This means AgentSession.close() was likely called, which in turn calls planner_event_stream.close(). The mystery is why the usual "Closing server session..." or "Closing AgentSession..." logs are missing, which might indicate an abnormal termination or an issue with logging at that point.
This could be due to an unhandled exception during the latter part of the session startup, or a session management issue (e.g., a timeout an GCF) that incorrectly decides the session is inactive. Since it happens so quickly after startup, an exception during initialization is more likely.
Solution for Problem 2 (Initial step - Improve logging to find the cause):
We'll add more specific logging at the beginning of Session.close(), AgentSession.close(), and EventStream.close() to confirm if these methods are being entered and from where, if possible (though full stack traces in logs can be verbose).
Let's start by fixing Problem 1 and adding initial logging for Problem 2.
Phase 2.C: Fixing Async Loop Issue in Callbacks and Adding Debug Logging
1. Modify openhands/memory/memory.py (Memory.on_event)
2. Modify openhands/runtime/base.py (Runtime.on_event)
3. Add logging to openhands/server/session/session.py (Session.close)
4. Add logging to openhands/server/session/agent_session.py (AgentSession.close)
5. Add logging to openhands/events/stream.py (EventStream.close)
Here are the changes:
An internal error has occurred.

'''

<files>
openhands\server\session\agent_session.py:-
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

        self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="PlannerAgent")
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
        finished_planner_setup = False
        finished_executor_setup = False
        runtime_connected = False
        
        # List of all event streams for shared components
        all_event_streams = [self.planner_event_stream, self.executor_event_stream]

        try:
            # Security Analyzer might need to subscribe to multiple streams or a combined one.
            # For now, let's assume it's tied to the primary (planner) stream if it's used.
            # self._create_security_analyzer(config.security.security_analyzer, self.planner_event_stream)

            t_runtime_start = time.perf_counter()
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
            self.logger.info(
                '[Performance] Runtime initialization finished in %.3f seconds',
                runtime_init_duration,
            )

            if runtime_connected and self.runtime:
                # Memory needs to listen to recall actions from all agents.
                memory_creation_task = self._create_memory(
                    event_streams=all_event_streams, # Pass all streams
                    selected_repository=selected_repository,
                    repo_directory=selected_repository.split('/')[-1] if selected_repository else None,
                )
                
                # Create Planner Controller
                # For Phase 1, state restoration is global and applies to Planner.
                planner_initial_state = self._maybe_restore_state()
                
                # Define other_agent_streams for Planner
                planner_other_streams = {"ExecutorAgent": self.executor_event_stream}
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
                    controller_id_suffix="PlannerAgent", # Use agent name for suffix
                    other_agent_streams=planner_other_streams # Pass other streams
                )

                # Create Executor Controller
                # Executor starts with a fresh state in Phase 1.
                # Define other_agent_streams for Executor
                executor_other_streams = {"PlannerAgent": self.planner_event_stream}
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
                
                t_ctrl_mem_start = time.perf_counter()
                # Wait for memory and both controllers
                created_memory, created_planner_controller, created_executor_controller = await asyncio.gather(
                    memory_creation_task,
                    planner_controller_task,
                    executor_controller_task,
                )
                ctrl_mem_init_duration = time.perf_counter() - t_ctrl_mem_start
                self.logger.info(
                    '[Performance] Controllers & Memory ready in %.3f seconds',
                    ctrl_mem_init_duration,
                )

                self.memory = created_memory
                self.planner_controller = created_planner_controller
                self.executor_controller = created_executor_controller
                
                # Alias primary controller
                self.controller = self.planner_controller 
                finished_planner_setup = True
                finished_executor_setup = True

            else: # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.executor_controller = None
                self.logger.warning(
                    'Runtime did not connect. Controllers and Memory will not be initialized.'
                )

            if not self._closed: # If session not closed during setup
                # Initial message and state change go to the primary agent (Planner)
                if initial_message:
                    self.planner_event_stream.add_event(initial_message, EventSource.USER)
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.RUNNING, ''),
                        EventSource.ENVIRONMENT,
                    )
                else:
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.AWAITING_USER_INPUT, ''),
                        EventSource.ENVIRONMENT,
                    )
        finally:
            self._starting = False
            total_start_duration = time.perf_counter() - started_at_perf
            success = (
                runtime_connected
                and finished_planner_setup
                and finished_executor_setup
                and bool(self.memory)
            )
            self.logger.info(
                '[Performance] AgentSession start complete | success=%s | total=%.3f seconds',
                success,
                total_start_duration,
            )

    async def close(self):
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

        # Construct a unique ID for this controller instance, e.g., "session123-PlannerAgent"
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
                self.logger.info(f'Restored global state from session: {self.sid}. This will be used for PlannerAgent.')
        except FileNotFoundError:
             self.logger.info(f'No global state file found for session {self.sid}. PlannerAgent will start with a fresh state.')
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
openhands\events\stream.py:-
'''

'''
openhands\server\session\session.py:-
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
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-PlannerAgent"
        )
        # If server needs to react to Executor events for UI, subscribe here too:
        # self.agent_session.executor_event_stream.subscribe(
        #     EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent"
        # )

        # Copying this means that when we update variables they are not applied to the shared global configuration!
        self.config = deepcopy(config)
        self.loop = asyncio.get_event_loop()
        self.user_id = user_id

    async def close(self):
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
                self.logger.error(f"Error emitting STOPPED event during session close for {self.sid}: {e}", exc_info=True)
        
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
        self.logger.info(f'Using LLM {planner_executor_llm.config.model} for PlannerAgent and ExecutorAgent')

        # Agent configurations
        planner_agent_config = self.config.get_agent_config("PlannerAgent")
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
        # The original code used Agent.get_cls("Kooder") and Agent.get_cls("PlannerAgent")
        # We will assume "PlannerAgent" is the primary planner role.
        # And "ExecutorAgent" is the new executor role.
        try:
            planner_agent_instance = Agent.get_cls("PlannerAgent")(planner_executor_llm, planner_agent_config)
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
openhands\memory\memory.py:-
'''
import asyncio
import os
import uuid
from datetime import datetime, timezone
from typing import Callable, List, TYPE_CHECKING

import openhands
from openhands.core.logger import openhands_logger as logger
from openhands.events.action.agent import RecallAction
from openhands.events.event import Event, EventSource, RecallType
from openhands.events.observation.agent import (
    MicroagentKnowledge,
    RecallObservation,
)
from openhands.events.observation.empty import NullObservation
# EventStream is imported for type hinting only using TYPE_CHECKING
from openhands.events.stream import EventStreamSubscriber # EventStream removed from direct import
from openhands.microagent import (
    BaseMicroAgent,
    KnowledgeMicroAgent,
    RepoMicroAgent,
    load_microagents_from_dir,
)
from openhands.runtime.base import Runtime
from openhands.utils.prompt import RepositoryInfo, RuntimeInfo

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType

GLOBAL_MICROAGENTS_DIR = os.path.join(
    os.path.dirname(os.path.dirname(openhands.__file__)),
    'microagents',
)


class Memory:
    """
    Memory is a component that listens to the EventStream for information retrieval actions
    (a RecallAction) and publishes observations with the content (such as RecallObservation).
    """

    sid: str
    event_streams: List["EventStreamType"] # Changed to a list of event streams
    status_callback: Callable | None
    loop: asyncio.AbstractEventLoop | None

    def __init__(
        self,
        event_streams: List["EventStreamType"], # Accepts a list of event streams
        sid: str,
        status_callback: Callable | None = None,
    ):
        self.event_streams = event_streams
        self.sid = sid if sid else str(uuid.uuid4())
        self.status_callback = status_callback
        self.loop = None # Loop will be fetched on demand

        for i, stream in enumerate(self.event_streams):
            # Create a unique callback_id for each stream subscription
            agent_id_suffix = stream.agent_name if stream.agent_name else f"stream_{i}"
            callback_id = f"{EventStreamSubscriber.MEMORY.value}-{agent_id_suffix}"
            stream.subscribe(
                EventStreamSubscriber.MEMORY,
                self.on_event, # This callback now needs to handle originating_stream
                callback_id,
            )
            logger.info(f"Memory subscribed to event stream for agent: {stream.agent_name or f'stream_{i}'} with callback_id: {callback_id}")

        # Additional placeholders to store user workspace microagents
        self.repo_microagents: dict[str, RepoMicroAgent] = {}
        self.knowledge_microagents: dict[str, KnowledgeMicroAgent] = {}

        # Store repository / runtime info to send them to the templating later
        self.repository_info: RepositoryInfo | None = None
        self.runtime_info: RuntimeInfo | None = None

        # Load global microagents (Knowledge + Repo)
        # from typically OpenHands/microagents (i.e., the PUBLIC microagents)
        self._load_global_microagents()

    # Modified signature to include originating_stream
    def on_event(self, event: Event, originating_stream: "EventStreamType"):
        """Handle an event from an event stream."""
        # Get or create an event loop for the current thread if not already set for this Memory instance
        # This is complex if on_event is called from different threads by different EventStream dispatchers.
        # Assuming EventStream's callback mechanism handles thread safety for asyncio calls.
        try:
            current_loop = asyncio.get_running_loop()
        except RuntimeError:
            # No running loop in the current OS thread, this might happen if EventStream calls this from a new thread
            # where a loop isn't set. For simplicity, this example relies on EventStream's dispatcher.
            # A more robust solution might involve a dedicated asyncio task queue for Memory.
            logger.error("No running asyncio loop in on_event for Memory. Ensure callbacks are run in a loop context.")
            return
        
        # Pass originating_stream to _on_event
        current_loop.create_task(self._on_event(event, originating_stream))

    # Modified signature to include originating_stream
    async def _on_event(self, event: Event, originating_stream: "EventStreamType"):
        """Handle an event from an event stream asynchronously."""
        try:
            if isinstance(event, RecallAction):
                observation_to_send: RecallObservation | NullObservation | None = None
                # if this is a workspace context recall (on first user message)
                # create and add a RecallObservation
                # with info about repo, runtime, instructions, etc. including microagent knowledge if any
                if (
                    event.source == EventSource.USER
                    and event.recall_type == RecallType.WORKSPACE_CONTEXT
                ):
                    logger.debug(f'Workspace context recall triggered by agent: {originating_stream.agent_name}')
                    observation_to_send = self._on_workspace_context_recall(event)
                    
                # Handle knowledge recall (triggered microagents)
                # Allow triggering from both user and agent messages                
                elif (
                    event.source == EventSource.USER
                    or event.source == EventSource.AGENT # Allow agent to trigger knowledge recall
                ) and event.recall_type == RecallType.KNOWLEDGE:
                    logger.debug(f'Microagent knowledge recall from {event.source} on stream for agent: {originating_stream.agent_name}')
                    microagent_obs: RecallObservation | NullObservation | None = None
                    observation_to_send = self._on_microagent_recall(event)
                
                if observation_to_send is None:
                    observation_to_send = NullObservation(content='')

                # important: this will release the execution flow from waiting for the retrieval to complete
                observation_to_send._cause = event.id # type: ignore[union-attr]
                
                # Add the observation to the stream that originated the action
                originating_stream.add_event(observation_to_send, EventSource.ENVIRONMENT)
                logger.debug(f"Memory processed RecallAction from agent '{originating_stream.agent_name}', observation sent back to its stream.")

        except Exception as e:
            error_str = f'Error in Memory processing event from agent {originating_stream.agent_name}: {e.__class__.__name__} - {e}'
            logger.error(error_str, exc_info=True)
            # Error message should ideally go back to the originating stream or a dedicated error handling mechanism
            self.send_error_message('STATUS$ERROR_MEMORY', error_str) # This sends to a global status_callback if set
            # Consider: originating_stream.add_event(ErrorObservation(content=error_str, cause=event.id), EventSource.ENVIRONMENT)
            return

    def _on_workspace_context_recall(
        self, event: RecallAction # event itself is not used much here, but kept for consistency
    ) -> RecallObservation | None:
        """Add repository and runtime information to the stream as a RecallObservation."""

        # Create WORKSPACE_CONTEXT info:
        # - repository_info
        # - runtime_info
        # - repository_instructions
        # - microagent_knowledge

        # Collect raw repository instructions
        repo_instructions = ''
        assert (
            len(self.repo_microagents) <= 1
        ), f'Expecting at most one repo microagent, but found {len(self.repo_microagents)}: {list(self.repo_microagents.keys())}'

        # Retrieve the context of repo instructions
        for microagent in self.repo_microagents.values():
            if repo_instructions:
                repo_instructions += '\n\n'
            repo_instructions += microagent.content

        # Find any matched microagents based on the query
        microagent_knowledge = self._find_microagent_knowledge(event.query)

        # Create observation if we have anything
        if (
            self.repository_info
            or self.runtime_info
            or repo_instructions
            or microagent_knowledge
        ):
            obs = RecallObservation(
                recall_type=RecallType.WORKSPACE_CONTEXT,
                repo_name=self.repository_info.repo_name if self.repository_info and self.repository_info.repo_name is not None else '',
                repo_directory=self.repository_info.repo_directory if self.repository_info and self.repository_info.repo_directory is not None else '',
                repo_instructions=repo_instructions or '',
                runtime_hosts=self.runtime_info.available_hosts if self.runtime_info and self.runtime_info.available_hosts is not None else {},
                additional_agent_instructions=self.runtime_info.additional_agent_instructions if self.runtime_info and self.runtime_info.additional_agent_instructions is not None else '',
                microagent_knowledge=microagent_knowledge,
                content='Added workspace context',
                date=self.runtime_info.date if self.runtime_info is not None else '',
            )
            return obs
        return None

    def _on_microagent_recall(
        self,
        event: RecallAction,
    ) -> RecallObservation | None:
        """When a microagent action triggers microagents, create a RecallObservation with structured data."""

        # Find any matched microagents based on the query
        microagent_knowledge = self._find_microagent_knowledge(event.query)

        # Create observation if we have anything
        if microagent_knowledge:
            obs = RecallObservation(
                recall_type=RecallType.KNOWLEDGE,
                microagent_knowledge=microagent_knowledge,
                content='Retrieved knowledge from microagents',
            )
            return obs
        return None

    def _find_microagent_knowledge(self, query: str) -> list[MicroagentKnowledge]:
        """Find microagent knowledge based on a query.

        Args:
            query: The query to search for microagent triggers

        Returns:
            A list of MicroagentKnowledge objects for matched triggers
        """
        recalled_content: list[MicroagentKnowledge] = []

        # skip empty queries
        if not query:
            return recalled_content

        # Search for microagent triggers in the query
        for name, microagent in self.knowledge_microagents.items():
            trigger = microagent.match_trigger(query)
            if trigger:
                logger.info("Microagent '%s' triggered by keyword '%s'", name, trigger)
                recalled_content.append(
                    MicroagentKnowledge(
                        name=microagent.name,
                        trigger=trigger,
                        content=microagent.content,
                    )
                )
        return recalled_content

    def load_user_workspace_microagents(
        self, user_microagents: list[BaseMicroAgent]
    ) -> None:
        """
        This method loads microagents from a user's cloned repo or workspace directory.

        This is typically called from agent_session or setup once the workspace is cloned.
        """
        logger.info(
            'Loading user workspace microagents: %s', [m.name for m in user_microagents]
        )
        for user_microagent in user_microagents:
            if isinstance(user_microagent, KnowledgeMicroAgent):
                self.knowledge_microagents[user_microagent.name] = user_microagent
            elif isinstance(user_microagent, RepoMicroAgent):
                self.repo_microagents[user_microagent.name] = user_microagent

    def _load_global_microagents(self) -> None:
        """
        Loads microagents from the global microagents_dir
        """
        repo_agents, knowledge_agents, _ = load_microagents_from_dir(
            GLOBAL_MICROAGENTS_DIR
        )
        for name, agent in knowledge_agents.items():
            if isinstance(agent, KnowledgeMicroAgent):
                self.knowledge_microagents[name] = agent
        for name, agent in repo_agents.items():
            if isinstance(agent, RepoMicroAgent):
                self.repo_microagents[name] = agent

    def set_repository_info(self, repo_name: str, repo_directory: str) -> None:
        """Store repository info so we can reference it in an observation."""
        if repo_name or repo_directory:
            self.repository_info = RepositoryInfo(repo_name, repo_directory)
        else:
            self.repository_info = None

    def set_runtime_info(self, runtime: Runtime) -> None:
        """Store runtime info (web hosts, ports, etc.)."""
        # e.g. { '127.0.0.1': 8080 }
        utc_now = datetime.now(timezone.utc)
        date_str = str(utc_now.date())
        
        if runtime.web_hosts or runtime.additional_agent_instructions:
            self.runtime_info = RuntimeInfo(
                available_hosts=runtime.web_hosts,
                additional_agent_instructions=runtime.additional_agent_instructions,
                date=date_str,
            )
        else:
            self.runtime_info = RuntimeInfo(date=date_str)

    def send_error_message(self, message_id: str, message: str):
        """Sends an error message if the callback function was provided."""
        if self.status_callback:
            try:
                # Ensure there's a running loop in the current context for threadsafe calls
                loop = asyncio.get_running_loop()
                asyncio.run_coroutine_threadsafe(
                    self._send_status_message('error', message_id, message), loop
                )
            except RuntimeError:
                # Fallback if no loop is running in this thread context (e.g. called from a sync context without a loop)
                # This might happen if status_callback itself is not prepared for async calls from arbitrary threads.
                # For simplicity, just log. Robust solution would involve a dedicated queue or ensuring status_callback is threadsafe.
                logger.error(f"Cannot send status message '{message_id}': No running asyncio event loop.")
            except Exception as e:
                logger.error(f'Error sending status message: {e.__class__.__name__}', exc_info=False)

    async def _send_status_message(self, msg_type: str, id_str: str, message: str):
        """Sends a status message to the client."""
        if self.status_callback:
            self.status_callback(msg_type, id_str, message)
'''
openhands\runtime\base.py:-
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
            # Create a unique callback_id for each stream subscription, e.g., runtime-PlannerAgent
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
            # Pass originating_stream to _handle_action
            asyncio.get_event_loop().run_until_complete(self._handle_action(event, originating_stream))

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

    # Modified signature to include originating_stream
    async def _handle_action(self, event: Action, originating_stream: "EventStreamType") -> None:
        if event.timeout is None:
            # We don't block the command if this is a default timeout action
            event.set_hard_timeout(self.config.sandbox.timeout, blocking=False)
        assert event.timeout is not None
        try:
            # Pass originating_stream to _export_latest_git_provider_tokens
            await self._export_latest_git_provider_tokens(event, originating_stream)
            observation: Observation = await call_sync_from_async(
                self.run_action, event
            ) # run_action itself doesn't need originating_stream as it's synchronous and returns obs
        except Exception as e:
            err_id = ''
            if isinstance(e, httpx.NetworkError) or isinstance(
                e, AgentRuntimeDisconnectedError
            ):
                err_id = 'STATUS$ERROR_RUNTIME_DISCONNECTED'
            error_message = f'{type(e).__name__}: {str(e)}'
            self.log('error', f'Unexpected error while running action: {error_message} on stream {originating_stream.agent_name}')
            self.log('error', f'Problematic action: {str(event)}')
            self.send_error_message(err_id, error_message)
            # Potentially add error to originating_stream as an ErrorObservation if appropriate
            # originating_stream.add_event(ErrorObservation(content=error_message, cause=event.id), EventSource.ENVIRONMENT)
            return

        observation._cause = event.id  # type: ignore[attr-defined]
        observation.tool_call_metadata = event.tool_call_metadata

        source = event.source if event.source else EventSource.AGENT
        if isinstance(observation, NullObservation):
            # don't add null observations to the event stream
            return
        
        # Add the observation to the stream that originated the action
        originating_stream.add_event(observation, source) # type: ignore[arg-type]
        logger.debug(f"Runtime processed action from agent '{originating_stream.agent_name}', observation sent back to its stream.")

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
        obs = self.run_action(action)
        if isinstance(obs, ErrorObservation):
            logger.error(f"Error cloning repo: {obs.content}")
            # Depending on desired behavior, could raise here or let caller handle ErrorObservation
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

        action = CmdRunAction(command=f'chmod +x {setup_script} && source {setup_script}')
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
        repo_root = None
        microagents_dir_str = str(workspace_root / '.openhands' / 'microagents') # Default to workspace root

        if selected_repository:
            repo_name = selected_repository.split('/')[-1]
            repo_root = workspace_root / repo_name
            microagents_dir_str = str(repo_root / '.openhands' / 'microagents')
        
        self.log(
            'info',
            f'Selected repo: {selected_repository}, loading microagents from {microagents_dir_str} (inside runtime)',
        )

        # Legacy Repo Instructions
        # Check for legacy .openhands_instructions file
        instructions_path_str = str((repo_root if repo_root else workspace_root) / '.openhands_instructions')
        obs_instructions = self.read(FileReadAction(path=instructions_path_str))
        if isinstance(obs_instructions, FileReadObservation):
            self.log('info', f'.openhands_instructions microagent loaded from {instructions_path_str}.')
            loaded_microagents.append(
                BaseMicroAgent.load(
                    path='.openhands_instructions', file_content=obs_instructions.content
                )
            )
        else:
            self.log('debug', f'.openhands_instructions not found at {instructions_path_str}.')

        # Load microagents from directory
        # Check if microagents_dir_str itself exists as a directory using list_files
        try:
            # list_files on a non-existent path might raise an error or return an empty list depending on impl.
            # Assuming it returns empty or specific error if path doesn't exist.
            files_in_microagents_dir = self.list_files(microagents_dir_str) 
        except Exception as e: # Catch generic exception if list_files raises on non-existent path
            self.log('debug', f"Cannot list microagents directory {microagents_dir_str}, likely doesn't exist or not a dir. Error: {e}")
            files_in_microagents_dir = []

        if files_in_microagents_dir:
            self.log('info', f'Found {len(files_in_microagents_dir)} potential items in microagents directory: {microagents_dir_str}. Attempting to copy.')
            try:
                zip_path = self.copy_from(microagents_dir_str)
                microagent_folder_host = tempfile.mkdtemp()
                with ZipFile(zip_path, 'r') as zip_file:
                    zip_file.extractall(microagent_folder_host)
                zip_path.unlink() # Clean up temp zip

                self.log('debug', f'Microagent folder extracted to host at: {microagent_folder_host}')
                # Add debug print of directory structure
                # for r, _, fs in os.walk(microagent_folder_host):
                #     rel_p = os.path.relpath(r, microagent_folder_host)
                #     self.log('debug', f'Dir: {rel_p}/')
                #     for f_item in fs: self.log('debug', f'  File: {os.path.join(rel_p, f_item)}')
                
                # Load all microagents using the existing function
                repo_agents, knowledge_agents, task_agents = load_microagents_from_dir(microagent_folder_host)
                self.log('info', f'Loaded {len(repo_agents)} repo, {len(knowledge_agents)} knowledge, {len(task_agents)} task agents from {microagents_dir_str}')
                loaded_microagents.extend(repo_agents.values())
                loaded_microagents.extend(knowledge_agents.values())
                loaded_microagents.extend(task_agents.values())
                shutil.rmtree(microagent_folder_host)
            except Exception as e:
                self.log('error', f"Error copying or loading microagents from {microagents_dir_str}: {e}", exc_info=True)
        else:
            self.log('info', f'No files found in microagents directory: {microagents_dir_str}. No microagents loaded from there.')

        return loaded_microagents

    def run_action(self, action: Action) -> Observation:
        """Run an action and return the resulting observation.
        If the action is not runnable in any runtime, a NullObservation is returned.
        If the action is not supported by the current runtime, an ErrorObservation is returned.
        """
        if not action.runnable:
            if isinstance(action, AgentThinkAction):
                return AgentThinkObservation(content='Your thought has been logged.') # Ensure content is passed
            return NullObservation('')
        if (
            hasattr(action, 'confirmation_state')
            and action.confirmation_state
            == ActionConfirmationStatus.AWAITING_CONFIRMATION
        ):
            return NullObservation('')
        action_type = getattr(action, 'action', None) # type: ignore[attr-defined]
        if action_type not in ACTION_TYPE_TO_CLASS:
            return ErrorObservation(f'Action type \'{action_type}\' does not exist.')
        if not hasattr(self, str(action_type)):
            return ErrorObservation(
                f'Action {action_type} is not supported in the current runtime.'
            )
        if (
            getattr(action, 'confirmation_state', None)
            == ActionConfirmationStatus.REJECTED
        ):
            return UserRejectObservation(
                content='Action has been rejected by the user! Waiting for further user input.' # Ensure content is passed
            )
        observation = getattr(self, str(action_type))(action)
        return observation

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
</files>