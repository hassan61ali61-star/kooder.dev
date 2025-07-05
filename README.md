I have an  agentic system and i'll give you some files for this agents to show you how my system work and I'll tell you the problem to help me fix it.


# Instructions:-
1. If you need to inspect in other files not provided related to the problem, Give me their name or path and i'll give you thme and you must to do this before you start sovle the problem.


# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc. And I have many agents like the main two agents Kooder and Executor and There is small agents avilable for kooder and Executor like General_Executor.

# My Problem:-
The agent took so much time and I don't know why this problem but I'll give you picture to show you the last output form the model its a tool calling and then it hullusinated.

# My opion:-
I think this problem happened after my system use AppIsRunning and I think this isn't handled correctly for this reason when I send message after my system used AppIsRunning and sent it to frontned I'm sure there is a problem here but I don't have anything to support my option. Or from tools output that the model get(Executor because this happens in executor.)

# Conversation(this line I have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. I'll now mark the task as complete. I got it 1000 time):-
'''
Okay, I will now apply the new styles to page.tsx.



Edited the contents of a file
Action
undefined
I have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. I'll now mark the task as complete.
'''

# Expectations:-
I expect you will reveiw the files and look at the result and define where is the source of this problem. and tell me if you suspect in any files and you need to review them.


# Part of the logs:
action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
INFO:engineio.server:rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 2["oh_event",{"id":29,"timestamp":"2025-07-03T09:48:29.961186","source":"environment","message":"Agent state changed to awaiting_user_input","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
emitting event "oh_event" to OX8nVTUbyyMtTGNMAAAJ [/]
INFO:socketio.server:emitting event "oh_event" to OX8nVTUbyyMtTGNMAAAJ [/]
rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 2["oh_event",{"id":32,"timestamp":"2025-07-03T11:47:46.114041","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
INFO:engineio.server:rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 2["oh_event",{"id":32,"timestamp":"2025-07-03T11:47:46.114041","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 0{"sid":"OX8nVTUbyyMtTGNMAAAJ"}
INFO:engineio.server:rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 0{"sid":"OX8nVTUbyyMtTGNMAAAJ"}
11:47:50 - openhands:INFO: agent_session.py:154 - [Performance] Runtime initialization finished in 4.131 seconds
11:47:50 - openhands:INFO: state.py:144 - State restored for session 2f54ca27742249318c291d9692c1ff06. Agent name in state: KooderAgent
11:47:50 - openhands:INFO: agent_session.py:480 - Restored global state from session: 2f54ca27742249318c291d9692c1ff06. This will be used for KooderAgent.
11:47:50 - openhands:INFO: stream.py:394 - Subscribed memory/memory-KooderAgent to event stream for sid=2f54ca27742249318c291d9692c1ff06, agent=KooderAgent
11:47:50 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: KooderAgent with callback_id: memory-KooderAgent
11:47:50 - openhands:INFO: stream.py:394 - Subscribed memory/memory-ExecutorAgent to event stream for sid=2f54ca27742249318c291d9692c1ff06, agent=ExecutorAgent
11:47:50 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: ExecutorAgent with callback_id: memory-ExecutorAgent
11:47:50 - openhands:INFO: base.py:499 - [runtime 2f54ca27742249318c291d9692c1ff06] Selected repo: None, loading microagents from /workspace/.openhands/microagents (inside runtime)
emitting event "oh_event" to room:2f54ca27742249318c291d9692c1ff06 [/]
11:47:50 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController 2f54ca27742249318c291d9692c1ff06-KooderAgent for agent KooderAgent. Is delegate: False, Other agent streams available: ['ExecutorAgent']
INFO:socketio.server:emitting event "oh_event" to room:2f54ca27742249318c291d9692c1ff06 [/]
rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
INFO:engineio.server:rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
11:47:50 - openhands:INFO: agent_controller.py:152 - 🔍 DELEGATION_DEBUG: Initializing AgentController 2f54ca27742249318c291d9692c1ff06-ExecutorAgent for agent ExecutorAgent. Is delegate: False, Other agent streams available: ['KooderAgent']
11:47:50 - openhands:INFO: stream.py:394 - Subscribed agent_controller/2f54ca27742249318c291d9692c1ff06-KooderAgent to event stream for sid=2f54ca27742249318c291d9692c1ff06, agent=KooderAgent
11:47:50 - openhands:INFO: stream.py:394 - Subscribed agent_controller/2f54ca27742249318c291d9692c1ff06-ExecutorAgent to event stream for sid=2f54ca27742249318c291d9692c1ff06, agent=ExecutorAgent
11:47:50 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController 2f54ca27742249318c291d9692c1ff06-KooderAgent for agent KooderAgent subscribed to its event stream KooderAgent
11:47:50 - openhands:INFO: agent_controller.py:167 - 🔍 DELEGATION_DEBUG: AgentController 2f54ca27742249318c291d9692c1ff06-ExecutorAgent for agent ExecutorAgent subscribed to its event stream ExecutorAgent
11:47:50 - openhands:INFO: memory.py:240 - Loading user workspace microagents: []
11:47:50 - openhands:INFO: agent_session.py:468 - Created memory instance listening to event streams for agents: ['KooderAgent', 'ExecutorAgent']
INFO:     172.18.0.1:49874 - "GET /api/conversations/2f54ca27742249318c291d9692c1ff06 HTTP/1.1" 200 OK
11:47:52 - openhands:INFO: agent_session.py:442 - Created controller (2f54ca27742249318c291d9692c1ff06-ExecutorAgent) for agent: ExecutorAgent using its event stream (agent: ExecutorAgent)
eQJ4wHRHeUcOSq6BAAAO: Sending packet PING data None
INFO:engineio.server:eQJ4wHRHeUcOSq6BAAAO: Sending packet PING data None
eQJ4wHRHeUcOSq6BAAAO: Received packet PONG data 
INFO:engineio.server:eQJ4wHRHeUcOSq6BAAAO: Received packet PONG data 
11:47:53 - openhands:INFO: agent_session.py:442 - Created controller (2f54ca27742249318c291d9692c1ff06-KooderAgent) for agent: KooderAgent using its event stream (agent: KooderAgent)
11:47:53 - openhands:INFO: agent_session.py:239 - [Performance] Controllers & Memory ready in 3.398 seconds
11:47:54 - openhands:INFO: agent_session.py:293 - [Performance] AgentSession start complete | success=True | total=7.726 seconds
emitting event "oh_event" to room:2f54ca27742249318c291d9692c1ff06 [/]
INFO:socketio.server:emitting event "oh_event" to room:2f54ca27742249318c291d9692c1ff06 [/]
rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 2["oh_event",{"id":33,"timestamp":"2025-07-03T11:47:53.893676","source":"environment","message":"Agent state changed to AgentState.AWAITING_USER_INPUT","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
INFO:engineio.server:rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 2["oh_event",{"id":33,"timestamp":"2025-07-03T11:47:53.893676","source":"environment","message":"Agent state changed to AgentState.AWAITING_USER_INPUT","action":"change_agent_state","args":{"agent_state":"awaiting_user_input","thought":""}}]
11:47:54 - openhands:INFO: agent_controller.py:1027 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.LOADING to AgentState.AWAITING_USER_INPUT. Delegated by: None, Waiting on delegate: False
11:47:54 - openhands:INFO: agent_controller.py:1033 - [Agent Controller 2f54ca27742249318c291d9692c1ff06-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.LOADING to AgentState.AWAITING_USER_INPUT
emitting event "oh_event" to room:2f54ca27742249318c291d9692c1ff06 [/]
INFO:socketio.server:emitting event "oh_event" to room:2f54ca27742249318c291d9692c1ff06 [/]
rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 2["oh_event",{"id":34,"timestamp":"2025-07-03T11:47:54.105485","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
INFO:engineio.server:rggZxrIHQ9iqiEx_AAAI: Sending packet MESSAGE data 2["oh_event",{"id":34,"timestamp":"2025-07-03T11:47:54.105485","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
11:47:55 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=2f54ca27742249318c291d9692c1ff06, agent=KooderAgent
11:47:55 - openhands:INFO: stream.py:211 - EventStream closed for sid=2f54ca27742249318c291d9692c1ff06, agent=KooderAgent
11:47:55 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=2f54ca27742249318c291d9692c1ff06, agent=ExecutorAgent
11:47:55 - openhands:INFO: stream.py:211 - EventStream closed for sid=2f54ca27742249318c291d9692c1ff06, agent=ExecutorAgent
11:47:55 - openhands:INFO: action_execution_client.py:432 - 🔍 RUNTIME_DEBUG: close called
11:47:55 - openhands:INFO: action_execution_client.py:440 - 🔍 RUNTIME_DEBUG: close completed
11:47:57 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-KooderAgent to event stream for sid=2f54ca27742249318c291d9692c1ff06, agent=KooderAgent
11:47:57 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
11:47:57 - openhands:INFO: stream.py:394 - Subscribed runtime/runtime-ExecutorAgent to event stream for sid=2f54ca27742249318c291d9692c1ff06, agent=ExecutorAgent
11:47:57 - openhands:INFO: base.py:127 - Runtime subscribed to event stream for agent: ExecutorAgent with callback_id: runtime-ExecutorAgent
INFO:     172.18.0.1:49742 - "GET /api/conversations/2f54ca27742249318c291d9692c1ff06/list-files HTTP/1.1" 200 OK
INFO:     172.18.0.1:50372 - "GET /api/conversations/2f54ca27742249318c291d9692c1ff06/vscode-url HTTP/1.1" 200 OK
rggZxrIHQ9iqiEx_AAAI: Sending packet PING data None
INFO:engineio.server:rggZxrIHQ9iqiEx_AAAI: Sending packet PING data None
rggZxrIHQ9iqiEx_AAAI: Received packet PONG data 
INFO:engineio.server:rggZxrIHQ9iqiEx_AAAI: Received packet PONG data 
eQJ4wHRHeUcOSq6BAAAO: Sending packet PING data None
INFO:engineio.server:eQJ4wHRHeUcOSq6BAAAO: Sending packet PING data None
eQJ4wHRHeUcOSq6BAAAO: Received packet PONG data 
INFO:engineio.server:eQJ4wHRHeUcOSq6BAAAO: Received packet PONG data 
11:48:10 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=2f54ca27742249318c291d9692c1ff06, agent=KooderAgent
11:48:11 - openhands:INFO: stream.py:211 - EventStream closed for sid=2f54ca27742249318c291d9692c1ff06, agent=KooderAgent
11:48:11 - openhands:WARNING: stream.py:187 - ==> EventStream.close() called for sid=2f54ca27742249318c291d9692c1ff06, agent=ExecutorAgent
11:48:11 - openhands:INFO: stream.py:211 - EventStream closed for sid=2f54ca27742249318c291d9692c1ff06, agent=ExecutorAgent
11:48:11 - openhands:INFO: action_execution_client.py:432 - 🔍 RUNTIME_DEBUG: close called
11:48:11 - openhands:INFO: action_execution_client.py:440 - 🔍 RUNTIME_DEBUG: close completed
rggZxrIHQ9iqiEx_AAAI: Sending packet PING data None

12:01:40 - openhands:INFO: agent_controller.py:1238 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False, delegated_by: None
12:01:40 - openhands:INFO: agent_controller.py:1246 - 🔍plan_debugging: Entering _step. Agent state: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False
[Agent Controller a5f0eca84d194a40b64e8fc402553a9f-KooderAgent (KooderAgent)] LEVEL 0 LOCAL_STEP 3 GLOBAL_STEP 3
12:01:40 - openhands:INFO: conversation_memory.py:225 - 🔍plan_debugging: Processing PlanResponseAction into user message: 'Plan confirmed – proceed to execution.'
12:01:40 - openhands:INFO: conversation_memory.py:271 - inside conversation memory file and AgentFinishAction
12:01:40 - openhands:INFO: conversation_memory.py:272 - AgentFinishAction details: thought='', outputs='{'content': '## Project Type\nNext.js with TypeScript and Tailwind CSS\n\n## Project Structure\n```\n/workspace/todo-app/\n├── src/\n│   ├── app/\n│   │   ├── layout.tsx\n│   │   ├── page.tsx\n│   │   └── globals.css\n├── public/\n├── package.json\n├── tsconfig.json\n└── tailwind.config.ts\n```\n\n## Key Files\n- Configuration: /workspace/todo-app/package.json, /workspace/todo-app/tsconfig.json\n- Entry Points: /workspace/todo-app/src/app/layout.tsx, /workspace/todo-app/src/app/page.tsx\n- Styles: /workspace/todo-app/src/app/globals.css\n\n## Excluded\nnode_modules/, .git/'}'
12:01:40 - openhands:INFO: conversation_memory.py:271 - inside conversation memory file and AgentFinishAction
12:01:40 - openhands:INFO: conversation_memory.py:272 - AgentFinishAction details: thought='', outputs='{'content': '## Task Outcome\nSuccessfully started the Next.js application in development mode.\n\n## Application Status\n🚀 **APP_RUNNING**: True\n🌐 **PORT**: 5137\n⚠️ **ERRORS**: None\n\n## Live Update Status\n✅ **LIVE_UPDATES_ENABLED**: Turbopack\n✅ **UPDATE_MECHANISM**: Fast Refresh + Hot Module Replacement\n✅ **USER_EXPERIENCE**: Changes appear instantly without page reload.\n\n## Project Context\n- **Project Path:** /workspace/todo-app\n- **Technology Stack:** Next.js\n- **Key Files:** \n  - `package.json`\n  - `next.config.js`\n  - `src/app/page.tsx`\n- **Project Structure:** Standard Next.js project with a `src` directory.'}'
12:01:40 - openhands:INFO: kooder_agent.py:107 - 🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: 38. Last message: role='tool' content=[TextContent(type='text', cache_prompt=False, text="> todo-app@0.1.0 dev\n> next dev --turbopack -p 5137\n\n   ▲ Next.js 15.3.4 (Turbopack)\n   - Local:        http://localhost:5137\n   - Network:      http://172.31.78.173:5137\n\n ✓ Starting...\n ✓ Ready in 1152ms\n[The command has no new output after 5 seconds. You may wait longer to see additional output by sending empty command '', send other commands to interact with the current process, or send keys to interrupt/kill the command.]")] cache_enabled=False vision_enabled=False function_calling_enabled=False tool_calls=None tool_call_id='call_af87def3-c5e3-47eb-b541-529d06be13d1' name='execute_bash' force_string_serializer=False
emitting event "oh_event" to room:a5f0eca84d194a40b64e8fc402553a9f [/]
INFO:socketio.server:emitting event "oh_event" to room:a5f0eca84d194a40b64e8fc402553a9f [/]
eQJ4wHRHeUcOSq6BAAAO: Sending packet MESSAGE data 2["oh_event",{"id":72,"timestamp":"2025-07-03T12:01:40.546899","source":"agent","message":"Command `cd /workspace/todo-app && npm run dev -- -p 5137` executed with exit code -1.","cause":71,"observation":"run","tool_call_metadata":{"function_name":"execute_bash","tool_call_id":"call_af87def3-c5e3-47eb-b541-529d06be13d1","model_response":{"id":"chatcmpl-89a33924-5839-4689-b73b-ac403b860483","created":1751544086,"model":"gemini-2.5-pro-preview-06-05","object":"chat.completion","system_fingerprint":null,"choices":[{"finish_reason":"stop","index":0,"message":{"content":null,"role":"assistant","tool_calls":[{"index":0,"function":{"arguments":"{\"command\": \"cd /workspace/todo-app && npm run dev -- -p 5137\"}","name":"execute_bash"},"id":"call_af87def3-c5e3-47eb-b541-529d06be13d1","type":"function"}],"function_call":null}}],"usage":{"completion_tokens":33,"prompt_tokens":14751,"total_tokens":14862,"completion_tokens_details":null,"prompt_tokens_details":null},"vertex_ai_grounding_metadata":[],"vertex_ai_safety_results":[],"vertex_ai_citation_metadata":[]},"total_calls_in_response":1},"content":"> todo-app@0.1.0 dev\n> next dev --turbopack -p 5137\n\n   \u25b2 Next.js 15.3.4 (Turbopack)\n   - Local:        http://localhost:5137\n   - Network:      http://172.31.78.173:5137\n\n \u2713 Starting...\n \u2713 Ready in 1152ms","extras":{"command":"cd /workspace/todo-app && npm run dev -- -p 5137","metadata":{"exit_code":-1,"pid":-1,"username":null,"hostname":null,"working_dir":null,"py_interpreter_path":null,"prefix":"","suffix":"\n[The command has no new output after 5 seconds. You may wait longer to see additional output by sending empty command '', send other commands to interact with the current process, or send keys to interrupt/kill the command.]"},"hidden":false},"success":false}]
INFO:engineio.server:eQJ4wHRHeUcOSq6BAAAO: Sending packet MESSAGE data 2["oh_event",{"id":72,"timestamp":"2025-07-03T12:01:40.546899","source":"agent","message":"Command `cd /workspace/todo-app && npm run dev -- -p 5137` executed with exit code -1.","cause":71,"observation":"run","tool_call_metadata":{"function_name":"execute_bash","tool_call_id":"call_af87def3-c5e3-47eb-b541-529d06be13d1","model_response":{"id":"chatcmpl-89a33924-5839-4689-b73b-ac403b860483","created":1751544086,"model":"gemini-2.5-pro-preview-06-05","object":"chat.completion","system_fingerprint":null,"choices":[{"finish_reason":"stop","index":0,"message":{"content":null,"role":"assistant","tool_calls":[{"index":0,"function":{"arguments":"{\"command\": \"cd /workspace/todo-app && npm run dev -- -p 5137\"}","name":"execute_bash"},"id":"call_af87def3-c5e3-47eb-b541-529d06be13d1","type":"function"}],"function_call":null}}],"usage":{"completion_tokens":33,"prompt_tokens":14751,"total_tokens":14862,"completion_tokens_details":null,"prompt_tokens_details":null},"vertex_ai_grounding_metadata":[],"vertex_ai_safety_results":[],"vertex_ai_citation_metadata":[]},"total_calls_in_response":1},"content":"> todo-app@0.1.0 dev\n> next dev --turbopack -p 5137\n\n   \u25b2 Next.js 15.3.4 (Turbopack)\n   - Local:        http://localhost:5137\n   - Network:      http://172.31.78.173:5137\n\n \u2713 Starting...\n \u2713 Ready in 1152ms","extras":{"command":"cd /workspace/todo-app && npm run dev -- -p 5137","metadata":{"exit_code":-1,"pid":-1,"username":null,"hostname":null,"working_dir":null,"py_interpreter_path":null,"prefix":"","suffix":"\n[The command has no new output after 5 seconds. You may wait longer to see additional output by sending empty command '', send other commands to interact with the current process, or send keys to interrupt/kill the command.]"},"hidden":false},"success":false}]
12:01:43 - openhands:INFO: function_calling.py:263 - 🔍plan_debugging: response_to_actions created 1 actions total: ['AppIsRunning']
12:01:43 - openhands:INFO: kooder_agent.py:128 - 🔍plan_debugging: LLM response parsed into 1 actions: ['AppIsRunning']
12:01:43 - openhands:INFO: kooder_agent.py:153 - 🔍plan_debugging: Appending to pending_actions: AppIsRunning
12:01:43 - openhands:INFO: agent_controller.py:1308 - 🔍 DELEGATION_DEBUG: Agent KooderAgent generated action: AppIsRunning
12:01:44 - openhands:INFO: agent_controller.py:966 - [Agent Controller a5f0eca84d194a40b64e8fc402553a9f-KooderAgent (KooderAgent)] Application started on port 5137
emitting event "oh_event" to room:a5f0eca84d194a40b64e8fc402553a9f [/]
12:05:23 - openhands:INFO: agent_controller.py:1027 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.RUNNING to stopped. Delegated by: None, Waiting on delegate: False
12:05:23 - openhands:INFO: agent_controller.py:1033 - [Agent Controller a5f0eca84d194a40b64e8fc402553a9f-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.RUNNING to stopped
12:05:23 - openhands:INFO: agent_controller.py:1015 - 🔍 DELEGATION_DEBUG: Resetting agent controller for KooderAgent. Clearing delegated_by_agent_name (was: None), Clearing _waiting_on_delegate (was: False)
emitting event "oh_event" to room:a5f0eca84d194a40b64e8fc402553a9f [/]
INFO:socketio.server:emitting event "oh_event" to room:a5f0eca84d194a40b64e8fc402553a9f [/]
eQJ4wHRHeUcOSq6BAAAO: Sending packet MESSAGE data 2["oh_event",{"id":74,"timestamp":"2025-07-03T12:05:23.310273","source":"user","message":"Agent state changed to stopped","action":"change_agent_state","args":{"agent_state":"stopped","thought":""}}]
INFO:engineio.server:eQJ4wHRHeUcOSq6BAAAO: Sending packet MESSAGE data 2["oh_event",{"id":74,"timestamp":"2025-07-03T12:05:23.310273","source":"user","message":"Agent state changed to stopped","action":"change_agent_state","args":{"agent_state":"stopped","thought":""}}]
emitting event "oh_event" to room:a5f0eca84d194a40b64e8fc402553a9f [/]
INFO:socketio.server:emitting event "oh_event" to room:a5f0eca84d194a40b64e8fc402553a9f [/]
eQJ4wHRHeUcOSq6BAAAO: Sending packet MESSAGE data 2["oh_event",{"id":75,"timestamp":"2025-07-03T12:05:23.742470","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"stopped","reason":""}}]
INFO:engineio.server:eQJ4wHRHeUcOSq6BAAAO: Sending packet MESSAGE data 2["oh_event",{"id":75,"timestamp":"2025-07-03T12:05:23.742470","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"stopped","reason":""}}]


11:42:58 - openhands:INFO: agent_controller.py:1308 - 🔍 DELEGATION_DEBUG: Agent ExecutorAgent generated action: MessageAction
emitting event "oh_event" to room:a5f0eca84d194a40b64e8fc402553a9f [/]
INFO:socketio.server:emitting event "oh_event" to room:a5f0eca84d194a40b64e8fc402553a9f [/]
S6Mm9nFk_1MH-pDCAAAM: Sending packet MESSAGE data 2["oh_event",{"id":39,"timestamp":"2025-07-03T11:42:58.759541","source":"agent","message":"I have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. I'll now mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. Now, I'll mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. I'll now mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. Now, I'll mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. I'll now mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. Now, I'll mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. I'll now mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. Now, I'll mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. I'll now mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. Now, I'll mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. Now, I'll mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. Now, I'll mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. Now, I'll mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme and typography. Now, I'll mark the task as complete.\nI have updated the styling in `page.tsx` and `globals.css` to match the design requirements. The layout is now a centered card on a light gray background, with the specified color scheme a


# Files:-

## openhands\controller\agent_controller.py:-
'''
import asyncio
import copy
import os
import traceback
from typing import Callable, ClassVar, Type, TYPE_CHECKING, Dict
import json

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
        self.agent = agent
        self.headless_mode = headless_mode
        self.is_delegate = is_delegate  # True if this is a sub-delegate of another controller

        self.event_stream = event_stream  # This controller's dedicated event stream
        self.other_agent_streams = (
            other_agent_streams if other_agent_streams is not None else {}
        )  # For sending tasks to other agents
        self._waiting_on_delegate = False  # ← new flag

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

    async def close(self, set_stop_state=True) -> None:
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
        # This controller should only care about events from ITS OWN stream for stepping.
        if originating_stream != self.event_stream:
            # This event is from another agent's stream, this controller instance should ignore it for stepping decision.
            # It might still process it if it's a direct message (e.g., InterAgentDelegateObservation in Phase 2).
            return False

        # it might be the delegate's day in the sun
        if self.delegate_controller is not None:  # Original sub-delegate active
            return False

        if isinstance(event, Action):
            if isinstance(event, MessageAction) and event.source == EventSource.USER:
                return True
            if (
                isinstance(event, MessageAction)
                and self.get_agent_state() != AgentState.AWAITING_USER_INPUT
            ):
                return True
            if isinstance(event, AgentDelegateAction):
                return True  # Original delegate action
            # NEW: Handle plan response actions
            if isinstance(event, PlanResponseAction):
                logger.info(
                    '🔍plan_debugging: should_step is True due to PlanResponseAction.'
                )
                return True
            # For Phase 2: If DelegateToExistingAgentAction is meant to trigger a step in *this* controller (e.g. to note it down)
            # if isinstance(event, DelegateToExistingAgentAction) and event.target_agent_name != self.agent.name: return True
            return False
        if isinstance(event, Observation):
            if isinstance(event, AgentDelegateObservation):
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
                return True
            if isinstance(event, (AgentStateChangedObservation, NullObservation)):
                return False
            return True
        return False

    # Modified signature
    def on_event(self, event: Event, originating_stream: 'EventStreamType') -> None:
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
        self, action: Action, originating_stream: 'EventStreamType'
    ) -> None:
        # originating_stream is this controller's own stream.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) handling action: {type(action).__name__} from stream {originating_stream.agent_name}")

        if isinstance(action, ChangeAgentStateAction):
            await self.set_agent_state_to(action.agent_state)
        elif isinstance(action, MessageAction):
            await self._handle_message_action(action, originating_stream)
        elif isinstance(action, AgentDelegateAction):  # Original sub-delegation
            await self.start_delegate(
                action
            )  # This uses self.event_stream for the sub-delegate
            # If the sub-delegate needs to send a task, it should be to self.event_stream (parent's stream)
            if self.delegate_controller and 'task' in action.inputs:
                self.event_stream.add_event(
                    MessageAction(content='TASK: ' + action.inputs['task']),
                    EventSource.USER,
                )
                await self.delegate_controller.set_agent_state_to(AgentState.RUNNING)
            # (Similar for 'command' input if needed)
            return  # Stop further processing by this controller for this tick

        # NEW: Handle PlanAction
        elif isinstance(action, PlanAction):
            logger.info(
                '🔍plan_debugging: Handling PlanAction. Setting state to AWAITING_USER_INPUT.'
            )
            self.log('info', f'Plan action received with {len(action.phases)} phases')
            self._pending_plan_action = action
            # Plan actions require user response, so set state to awaiting input
            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle PlanResponseAction
        elif isinstance(action, PlanResponseAction):
            logger.info(
                f'🔍plan_debugging: Handling PlanResponseAction. Response: {action.response_type}'
            )
            self.log('info', f'Plan response received: {action.response_type}')
            # Clear the pending plan action
            self._pending_plan_action = None

            if action.response_type == 'confirmed':
                self.log('info', 'Plan confirmed by user, resuming execution')
                logger.info(
                    '🔍plan_debugging: Plan confirmed. Setting agent state to RUNNING.'
                )
            elif action.response_type == 'rejected':
                self.log(
                    'info', f"Plan rejected by user with feedback: {action.feedback}"
                )
                logger.info(
                    f'🔍plan_debugging: Plan rejected. Feedback: {action.feedback}. Setting agent state to RUNNING.'
                )

            await self.set_agent_state_to(AgentState.RUNNING)
            # DON'T convert to MessageAction - let ConversationMemory handle it
            return

        elif isinstance(action, AppIsRunning):
            await self._handle_app_is_running_action(action)
            return

        # PHASE 2: Handle DelegateToExistingAgentAction
        elif isinstance(action, DelegateToExistingAgentAction):
            target_agent_name = action.target_agent_name
            task_input_for_target = (
                action.task_input or {}
            )  # Ensure it's a dict
            
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} initiating delegation to {target_agent_name}. '
                f'Task input: {task_input_for_target}. Available streams: {list(self.other_agent_streams.keys())}'
            )
            
            self.log(
                'info',
                f'Attempting to delegate task to existing agent: {target_agent_name} with input: {task_input_for_target}',
            )
            self._waiting_on_delegate = True
            
            logger.info(
                f'🔍 DELEGATION_DEBUG: Set _waiting_on_delegate=True for agent {self.agent.name}'
            )
            
            target_stream = self.other_agent_streams.get(target_agent_name)
            if target_stream:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Found target stream for {target_agent_name}: {target_stream.agent_name}'
                )
                
                # Construct a message for the target agent
                # Include original delegator name and a clear task description
                # Using a structured approach like JSON within the content might be more robust
                # For now, prefix and simple concatenation.
                task_description = task_input_for_target.get(
                    'task', str(task_input_for_target)
                )

                # Create the payload for the inter-agent task message
                inter_agent_task_payload = {
                    'original_delegator_agent_name': self.agent.name,
                    'task_details': task_input_for_target,  # Pass the whole dict
                }
                # Serialize the payload to a string (e.g., JSON) to embed in MessageAction content
                try:
                    content_for_target = f'{INTER_AGENT_TASK_PREFIX}{json.dumps(inter_agent_task_payload)}'
                    
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Created delegation message content: {content_for_target[:200]}...'
                    )
                    
                except TypeError as e:
                    logger.error(
                        f'🔍 DELEGATION_DEBUG: Failed to serialize task_input for delegation: {e}. Input: {task_input_for_target}'
                    )
                    self.log(
                        'error',
                        f'Failed to serialize task_input for delegation: {e}. Input: {task_input_for_target}',
                    )
                    self.event_stream.add_event(
                        ErrorObservation(
                            content=f'Failed to serialize task for {target_agent_name}: {e}'
                        ),
                        EventSource.AGENT,
                    )
                    return

                delegated_task_action = MessageAction(content=content_for_target)

                target_stream.add_event(
                    delegated_task_action, EventSource.USER
                )  # Source is AGENT as this controller initiates it
                
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Task message sent to {target_agent_name} stream ({target_stream.agent_name}). '
                    f'Event added with source: {EventSource.USER}'
                )
                
                self.log(
                    'info',
                    f"Task message sent to {target_agent_name}'s stream ({target_stream.agent_name}).",
                )

                # Log a thought or observation in the current agent's (Planner's) stream
                think_content = f"Delegated task to {target_agent_name}. Details: {task_description[:100]}{'...' if len(task_description)>100 else ''}"
                self.log('info', f'Think_content')
                think_obs = AgentThinkObservation(content=think_content)
                think_obs._cause = action.id
                self.event_stream.add_event(think_obs, EventSource.AGENT)
                # Optionally, change state to AWAITING_DELEGATE_RESPONSE or similar
                # await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT) # Or a new custom state
            else:
                error_msg = f"Target agent '{target_agent_name}' not found or its event stream is not available for delegation."
                logger.error(
                    f'🔍 DELEGATION_DEBUG: {error_msg}. Available streams: {list(self.other_agent_streams.keys())}'
                )
                self.log('error', error_msg)
                self.event_stream.add_event(
                    ErrorObservation(content=error_msg, cause=action.id),
                    EventSource.AGENT,
                )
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
                        content=f'Task completed by {self.agent.name}. Outputs: {action.outputs}',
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
            if self.state.agent_state == AgentState.AWAITING_USER_CONFIRMATION:
                return
            self._pending_action = None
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
                    content='Application start notification received but no port specified',
                    cause=action.id,
                )
                self.event_stream.add_event(error_obs, EventSource.AGENT)
        else:
            # App is stopping
            port_msg = f'on port {action.port}' if action.port else ''
            self.log('info', f'Application stopped {port_msg}')
            # Note: No observation created to avoid agent loop

    def _reset(self) -> None:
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
            f'Controller {self.id} ({self.agent.name}) starting SUB-delegate for agent type: {action.agent}'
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
            agent_config = self.agent_configs.get(action.agent, self.agent.config)
            llm_config = self.agent_to_llm_config.get(
                action.agent, self.agent.llm.config
            )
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
                f'Controller {self.id} successfully created sub-delegate controller: {self.delegate_controller.id} for agent {delegate_agent_instance.name}'
            )

        except Exception as e:
            logger.error(
                f'Failed to create sub-delegate agent controller for {action.agent}: {e}',
                exc_info=True,
            )
            self.event_stream.add_event(
                ErrorObservation(
                    content=f'Failed to create sub-delegate for {action.agent}: {e}'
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

            self.event_stream.add_event(
                action_from_agent,
                getattr(action_from_agent, '_source', EventSource.AGENT),
            )

        await self.update_state_after_step()

        log_level = 'info' if LOG_ALL_EVENTS else 'debug'
        self.log(log_level, str(action_from_agent), extra={'msg_type': 'ACTION'})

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

        # Save where to continue from in next reload
        if kept_events:
            self.state.truncation_id = kept_events[0].id

        # Ensure first user message is included
        if first_user_msg and first_user_msg not in kept_events:
            kept_events = [first_user_msg] + kept_events

        # start_id points to first user message
        if first_user_msg:
            self.state.start_id = first_user_msg.id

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

## openhands\events\action\agent.py:-
'''
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Optional

from openhands.core.schema import ActionType
from openhands.events.action.action import Action
from openhands.events.event import RecallType

@dataclass
class ChangeAgentStateAction(Action):
    """Fake action, just to notify the client that a task state has changed."""

    agent_state: str
    thought: str = ''
    action: str = ActionType.CHANGE_AGENT_STATE

    @property
    def message(self) -> str:
        return f'Agent state changed to {self.agent_state}'



class AgentFinishTaskCompleted(Enum):
    FALSE = 'false'
    PARTIAL = 'partial'
    TRUE = 'true'


@dataclass
class AgentFinishAction(Action):
    """An action where the agent finishes the task.

    Attributes:
        final_thought (str): The message to send to the user.
        task_completed (enum): Whether the agent believes the task has been completed.
        outputs (dict): The other outputs of the agent, for instance "content".
        thought (str): The agent's explanation of its actions.
        action (str): The action type, namely ActionType.FINISH.
    """

    final_thought: str = ''
    task_completed: AgentFinishTaskCompleted | None = None
    outputs: dict[str, Any] = field(default_factory=dict)
    thought: str = ''
    action: str = ActionType.FINISH
    for_agent: bool = False

    @property
    def message(self) -> str:
        if self.thought != '':
            return self.thought
        return "All done! What's next on the agenda?"


@dataclass
class AgentThinkAction(Action):
    """An action where the agent logs a thought.

    Attributes:
        thought (str): The agent's explanation of its actions.
        action (str): The action type, namely ActionType.THINK.
    """

    thought: str = ''
    action: str = ActionType.THINK

    @property
    def message(self) -> str:
        return f'I am thinking...: {self.thought}'


@dataclass
class AgentRejectAction(Action):
    outputs: dict = field(default_factory=dict)
    thought: str = ''
    action: str = ActionType.REJECT

    @property
    def message(self) -> str:
        msg: str = 'Task is rejected by the agent.'
        if 'reason' in self.outputs:
            msg += ' Reason: ' + self.outputs['reason']
        return msg


@dataclass
class AgentDelegateAction(Action):
    agent: str
    inputs: dict
    role: str | None = None  # Optional role name when an agent exposes multiple roles
    thought: str = ''
    action: str = ActionType.DELEGATE

    @property
    def message(self) -> str:
        return f"I'm asking {self.agent} for help with this task."



@dataclass
class RecallAction(Action):
    """This action is used for retrieving content, e.g., from the global directory or user workspace."""

    recall_type: RecallType
    query: str = ''
    thought: str = ''
    action: str = ActionType.RECALL

    @property
    def message(self) -> str:
        return f'Retrieving content for: {self.query[:50]}'

    def __str__(self) -> str:
        ret = '**RecallAction**\n'
        ret += f'QUERY: {self.query[:50]}'
        return ret
    

@dataclass
class AgentOneTask(Action):
    agent: str
    inputs: dict
    thought: str = ''
    action: str = ActionType.DELEGATE
    
@dataclass
class AppIsRunning(Action):
    """Action to notify that an application is starting or stopping.
    
    Attributes:
        app_is_running (bool): True when starting, False when stopping
        port (Optional[int]): Port number (e.g., 3000)
        action (str): The action type, namely ActionType.DELEGATE
    """
    app_is_running: bool = True
    port: Optional[int] = None
    action: str = ActionType.APP_IS_RUNNING  
    @property
    def message(self) -> str:
        if self.app_is_running and self.port:
            return f'Application started on port {self.port}'
        elif not self.app_is_running:
            return 'Application stopped'
        else:
            return 'Application status changed'
'''

## openhands\agenthub\kooder\kooder_agent.py:-
'''
import os
from collections import deque

import openhands.agenthub.kooder.function_calling as kooder_function_calling
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig
from openhands.core.config.llm_config import LLMConfig
from openhands.core.logger import openhands_logger as logger
from openhands.core.message import ImageContent, Message, TextContent
from openhands.events.action import (
    Action,
    AgentFinishAction,
    AgentOneTask,
)
from openhands.events.action.message import MessageAction
from openhands.events.action.plan import PlanAction
from openhands.events.event import EventSource
from openhands.llm.llm import LLM
from openhands.memory.condenser import Condenser
from openhands.memory.conversation_memory import ConversationMemory

from openhands.utils.prompt import PromptManager
from openhands.agenthub.specilized_agents.one_task_agents.onetask_agent import OneTaskAgent
from openhands.runtime.plugins import (
    AgentSkillsRequirement,
    PluginRequirement,
)


class KooderAgent(Agent):
    VERSION = '1.0'
    """
    The Kooder Agent is a minimalist agent.
    The agent works by passing the model a list of action-observation pairs and prompting the model to take the next step.
    """

    sandbox_plugins: list[PluginRequirement] = [
        # NOTE: AgentSkillsRequirement need to go before JupyterRequirement, since
        # AgentSkillsRequirement provides a lot of Python functions,
        # and it needs to be initialized before Jupyter for Jupyter to use those functions.
        AgentSkillsRequirement(),
        # JupyterRequirement(),
    ]

    def __init__(
        self,
        llm: LLM,
        config: AgentConfig,
    ) -> None:
        """Initializes a new instance of the KooderAgent class.

        Parameters:
        - llm (LLM): The llm to be used by this agent
        """
        super().__init__(llm, config)
        self.pending_actions: deque[Action] = deque()
        self.reset()

        # Retrieve the enabled tools
        self.tools = kooder_function_calling.get_tools()
        logger.debug(
            f"TOOLS loaded for KooderAgent: {', '.join([tool.get('function').get('name') for tool in self.tools])}"
        )
        self.prompt_manager = PromptManager(
            prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'), use_microagent_info=False,
            
        )

        # Create a ConversationMemory instance
        self.conversation_memory = ConversationMemory(self.config, self.prompt_manager)

        self.condenser = Condenser.from_config(self.config.condenser)
        logger.debug(f'Using condenser: {type(self.condenser)}')

    def reset(self) -> None:
        """Resets the Kooder Agent."""
        super().reset()
        self.pending_actions.clear()

    def step(self, state: State) -> Action:
        """Performs one step using the Kooder Agent.
        This includes gathering info on previous steps and prompting the model to make a command to execute.

        Returns various action types depending on the agent's decision.
        """
        # Continue with pending actions if any
        if self.pending_actions:
            action_to_return = self.pending_actions.popleft()
            logger.info(f"🔍plan_debugging: Returning pending action: {type(action_to_return).__name__}. Remaining pending: {len(self.pending_actions)}")
            return action_to_return

        # if we're done, go back
        latest_user_message = state.get_last_user_message()
        if latest_user_message and latest_user_message.content.strip() == '/exit':
            return AgentFinishAction()

        # Set up for microagent loop
        current_state = state
        micro_agent_result = None
        max_micro_agent_calls = 5  # Safety limit to prevent infinite loops
        micro_agent_count = 0

        while micro_agent_count < max_micro_agent_calls:
            # prepare what we want to send to the LLM
            messages = self._get_messages(current_state)
            logger.info(f"🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: {len(messages)}. Last message: {messages[-1] if messages else 'None'}")
            
            # If we have a result from a microagent, append it to messages
            if micro_agent_result:
                messages.append(
                    Message(
                        role="assistant",
                        content=[TextContent(text=f"[Result from delegated_agent]: {micro_agent_result}")],
                    )
                )
                # Reset for next iteration
                micro_agent_result = None
            
            params: dict = {
                'messages': self.llm.format_messages_for_llm(messages),
            }
            params['tools'] = self.tools
            params['extra_body'] = {'metadata': current_state.to_llm_metadata(agent_name=self.name)}
            
            response = self.llm.completion(**params)
            actions = kooder_function_calling.response_to_actions(response)
            logger.info(f"🔍plan_debugging: LLM response parsed into {len(actions)} actions: {[type(a).__name__ for a in actions]}")

            # If the LLM returns a plan, we only take the FIRST plan and stop processing further actions from this response.
            # This is a safeguard against the LLM returning multiple plans and causing a loop.
            plan_actions = [action for action in actions if isinstance(action, PlanAction)]
            if plan_actions:
                if len(plan_actions) > 1:
                    logger.warning(f"🔍plan_debugging: LLM returned {len(plan_actions)} plans. Using the first and discarding the rest.")
                
                # We only queue the first plan action
                first_plan = plan_actions[0]
                logger.info(f"🔍plan_debugging: Appending to pending_actions: {type(first_plan).__name__}")
                self.pending_actions.append(first_plan)
                
                # Since we have a plan, we break out of the micro-agent loop.
                # The plan will be returned in the next call to step().
                break

            # Check if there's an AgentOneTask action
            agent_one_task = None
            for action in actions:
                if isinstance(action, AgentOneTask):
                    agent_one_task = action
                    break
                else:
                    logger.info(f"🔍plan_debugging: Appending to pending_actions: {type(action).__name__}")
                    self.pending_actions.append(action)
            
            # If no AgentOneTask found, exit the loop
            if not agent_one_task:
                break
                
            # Execute the microagent and get its result
            logger.info(f"Executing microagent {agent_one_task.agent} for task: {agent_one_task.inputs}")
            micro_agent_result = self._execute_micro_agent(agent_one_task, current_state)
            # Add microagent interaction to state history
            micro_task_message = MessageAction(
                content=f"[Delegated to microagent {agent_one_task.agent}]: {agent_one_task.inputs}",
            )
            micro_result_message = MessageAction(
                content=f"[Microagent result]: {micro_agent_result}",
            )
            current_state.history.append(micro_task_message)
            current_state.history.append(micro_result_message)
            
            micro_agent_count += 1
        
        return self.pending_actions.popleft() if self.pending_actions else AgentFinishAction()

    def _execute_micro_agent(self, action: AgentOneTask, state: State) -> str:
        """Executes a microagent and returns its result.
        
        Parameters:
        - action (AgentOneTask): The action containing the agent name and task
        - state (State): The current state
        
        Returns:
        - str: The result from the microagent
        """
        try:
            # Define mapping for agent-specific LLM configs (empty by default)
            agent_to_llm_config: dict[str, LLMConfig] = {}
            # Select LLM config: default to this agent's config if no override
            llm_config = agent_to_llm_config.get(action.agent,
                                              self.llm.config)
            llm = LLM(config=llm_config)
            micro_agent = OneTaskAgent(agent_name=action.agent, llm=llm)

            # Prepare inputs safely whether it's a dict or object
            inputs = action.inputs
            if isinstance(inputs, dict):
                task_context = inputs.get('task_context', '')
                analysis_focus = inputs.get('analysis_focus', '')
            else:
                task_context = inputs.task_context
                analysis_focus = inputs.analysis_focus

            image_urls = state.get_last_user_message().image_urls
            text = (
                f"Task: {task_context}\n"
                f"analysis_focus: {analysis_focus}"
            )
            message = Message(
                role='user',
                content=[
                    TextContent(text=text),
                    ImageContent(image_urls=image_urls),
                ],
            )
            result = micro_agent.step(message)
            logger.info(f"Result from microagent: {result}")
            return result

        except Exception as e:
            logger.error(f"Error executing microagent: {str(e)}")
            return f"Error in microagent execution: {str(e)}"

    def _get_messages(self, state: State) -> list[Message]:
        """Constructs the message history for the LLM conversation.

        This method builds a structured conversation history by processing events from the state
        and formatting them into messages that the LLM can understand. It handles both regular
        message flow and function-calling scenarios.

        The method performs the following steps:
        1. Initializes with system prompt and optional initial user message
        2. Processes events (Actions and Observations) into messages
        3. Handles tool calls and their responses in function-calling mode
        4. Manages message role alternation (user/assistant/tool)
        5. Applies caching for specific LLM providers (e.g., Anthropic)
        6. Adds environment reminders for non-function-calling mode

        Args:
            state (State): The current state object containing conversation history and other metadata

        Returns:
            list[Message]: A list of formatted messages ready for LLM consumption, including:
                - System message with prompt
                - Initial user message (if configured)
                - Action messages (from both user and assistant)
                - Observation messages (including tool responses)
                - Environment reminders (in non-function-calling mode)

        Note:
            - In function-calling mode, tool calls and their responses are carefully tracked
              to maintain proper conversation flow
            - Messages from the same role are combined to prevent consecutive same-role messages
            - For Anthropic models, specific messages are cached according to their documentation
        """
        if not self.prompt_manager:
            raise Exception('Prompt Manager not instantiated.')

        # Use ConversationMemory to process initial messages
        messages = self.conversation_memory.process_initial_messages(
            with_caching=self.llm.is_caching_prompt_active()
        )

        # Condense the events from the state.
        events = self.condenser.condensed_history(state)

        logger.debug(
            f'Processing {len(events)} events from a total of {len(state.history)} events'
        )

        # Use ConversationMemory to process events
        messages = self.conversation_memory.process_events(
            condensed_history=events,
            initial_messages=messages,
            max_message_chars=self.llm.config.max_message_chars,
            vision_is_active=self.llm.vision_is_active(),
        )

        # messages = self._enhance_messages(messages)

        if self.llm.is_caching_prompt_active():
            self.conversation_memory.apply_prompt_caching(messages)

        return messages

    def _enhance_messages(self, messages: list[Message]) -> list[Message]:
        """Enhances the user message with additional context based on keywords matched.

        Args:
            messages (list[Message]): The list of messages to enhance

        Returns:
            list[Message]: The enhanced list of messages
        """
        assert self.prompt_manager, 'Prompt Manager not instantiated.'

        results: list[Message] = []
        is_first_message_handled = False
        prev_role = None

        for msg in messages:
            if msg.role == 'user' and not is_first_message_handled:
                is_first_message_handled = True
                # compose the first user message with examples
                self.prompt_manager.add_examples_to_initial_message(msg)

            elif msg.role == 'user':
                # Add double newline between consecutive user messages
                if prev_role == 'user' and len(msg.content) > 0:
                    # Find the first TextContent in the message to add newlines
                    for content_item in msg.content:
                        if isinstance(content_item, TextContent):
                            # If the previous message was also from a user, prepend two newlines to ensure separation
                            content_item.text = '\n\n' + content_item.text
                            break

            results.append(msg)
            prev_role = msg.role

        return results
'''

## openhands\agenthub\specilized_agents\executor\executor_agent.py:-
'''
import os
from collections import deque

import openhands.agenthub.specilized_agents.executor.function_calling as executor_function_calling
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig
from openhands.core.logger import openhands_logger as logger
from openhands.core.message import Message
from openhands.events.action import (
    Action,
    AgentFinishAction,
)
from openhands.llm.llm import LLM
from openhands.memory.condenser import Condenser
from openhands.memory.conversation_memory import ConversationMemory
from openhands.utils.prompt import PromptManager


class ExecutorAgent(Agent):
    VERSION = '1.0'
    """
    The Executor Agent is a minimalist agent.
    """

    def __init__(
        self,
        llm: LLM,
        config: AgentConfig,
        role: str = 'FullStack_Executor'
    ) -> None:
        """Initializes a new instance of the ExecutorAgent class.

        Parameters:
        - llm (LLM): The llm to be used by this agent
        """
        super().__init__(llm, config)
        self.pending_actions: deque[Action] = deque()
        self.reset()

        # Retrieve the enabled tools
        self.tools = executor_function_calling.get_tools(role=role)
        logger.info(
            f"TOOLS loaded for ExecutorAgent: {', '.join([tool.get('function').get('name') for tool in self.tools])}"
        )
        logger.info(f'Rollllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllle of the agent is {role}.')
        self.prompt_manager = PromptManager(
            prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'),
            agent_name=role,
            use_additional_info=True,
            use_microagent_info=False,
        )

        # Create a ConversationMemory instance
        self.conversation_memory = ConversationMemory(self.config, self.prompt_manager)

        self.condenser = Condenser.from_config(self.config.condenser)
        logger.debug(f'Using condenser: {type(self.condenser)}')

    def reset(self) -> None:
        """Resets the Executor Agent."""
        super().reset()
        self.pending_actions.clear()

    def step(self, state: State) -> Action:
        """Performs one step using the Executor Agent.
        This includes gathering info on previous steps and prompting the model to make a command to execute.

        Parameters:
        - state (State): used to get updated info

        Returns:
        - CmdRunAction(command) - bash command to run
        - IPythonRunCellAction(code) - IPython code to run
        - AgentDelegateAction(agent, inputs) - delegate action for (sub)task
        - MessageAction(content) - Message action to run (e.g. ask for clarification)
        - AgentFinishAction() - end the interaction
        """
        import json
        # Continue with pending actions if any
        if self.pending_actions:
            logger.info('Executor Agent: Returning a pending action.')
            return self.pending_actions.popleft()
        
        logger.info('Executor Agent: Starting new step.')
        # if we're done, go back
        latest_user_message = state.get_last_user_message()
        if latest_user_message and latest_user_message.content.strip() == '/exit':
            return AgentFinishAction()

        # prepare what we want to send to the LLM
        messages = self._get_messages(state)
        messages_for_log = [msg.model_dump() for msg in messages]

        params: dict = {
            'messages': self.llm.format_messages_for_llm(messages),
        }
        params['tools'] = self.tools
        # log to litellm proxy if possible
        params['extra_body'] = {'metadata': state.to_llm_metadata(agent_name=self.name)}
        
        response = self.llm.completion(**params)

        actions = executor_function_calling.response_to_actions(response)
        # logger.info(f"ExecutorAgent: PARSED ACTIONS from LLM response: {[type(a).__name__ for a in actions]}")

        if not actions:
            logger.error("ExecutorAgent: No actions were parsed from the LLM response. Returning AgentFinishAction.")
            return AgentFinishAction()

        for action in actions:
            self.pending_actions.append(action)
        return self.pending_actions.popleft()

    def _get_messages(self, state: State) -> list[Message]:
        """Constructs the message history for the LLM conversation.

        This method builds a structured conversation history by processing events from the state
        and formatting them into messages that the LLM can understand. It handles both regular
        message flow and function-calling scenarios.

        The method performs the following steps:
        1. Initializes with system prompt and optional initial user message
        2. Processes events (Actions and Observations) into messages
        3. Handles tool calls and their responses in function-calling mode
        4. Manages message role alternation (user/assistant/tool)
        5. Applies caching for specific LLM providers (e.g., Anthropic)
        6. Adds environment reminders for non-function-calling mode

        Args:
            state (State): The current state object containing conversation history and other metadata

        Returns:
            list[Message]: A list of formatted messages ready for LLM consumption, including:
                - System message with prompt
                - Initial user message (if configured)
                - Action messages (from both user and assistant)
                - Observation messages (including tool responses)
                - Environment reminders (in non-function-calling mode)

        Note:
            - In function-calling mode, tool calls and their responses are carefully tracked
              to maintain proper conversation flow
            - Messages from the same role are combined to prevent consecutive same-role messages
            - For Anthropic models, specific messages are cached according to their documentation
        """
        if not self.prompt_manager:
            raise Exception('Prompt Manager not instantiated.')

        # Use ConversationMemory to process initial messages
        messages = self.conversation_memory.process_initial_messages(
            with_caching=self.llm.is_caching_prompt_active()
        )
        
        # Condense the events from the state.
        # events = self.condenser.condensed_history(state)

        # logger.info(
        #     f'Processing {len(events)} events from a total of {len(state.history)} events'
        # )

        # Use ConversationMemory to process events
        messages = self.conversation_memory.process_events(
            condensed_history=state.history,
            initial_messages=messages,
            max_message_chars=300000,
            vision_is_active=self.llm.vision_is_active(),
        )

        if self.llm.is_caching_prompt_active():
            self.conversation_memory.apply_prompt_caching(messages)

        return messages
'''

## openhands\agenthub\specilized_agents\executor\function_calling.py:-
'''
"""This file contains the function calling implementation for different actions.

This is similar to the functionality of `ExecutorResponseParser`.
"""

import json

from litellm import ( # type: ignore
    ChatCompletionToolParam,
    ModelResponse,
)

from openhands.core.logger import openhands_logger as logger

from openhands.agenthub.specilized_agents.executor.tools import (
    FinishTool,
    For_ExecutorTool,
    LLMBasedFileEditTool,
    ThinkTool,
    CmdRunTool,
    create_str_replace_editor_tool,
)
from openhands.core.exceptions import (
    FunctionCallNotExistsError,
    FunctionCallValidationError,
)
from openhands.events.action import (
    Action,
    AgentDelegateAction,
    AgentFinishAction,
    AgentThinkAction,
    CmdRunAction,
    FileEditAction,
    FileReadAction,
    IPythonRunCellAction,
    MessageAction,
)
from openhands.events.event import FileEditSource, FileReadSource
from openhands.events.tool import ToolCallMetadata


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
            # CmdRunTool (Bash)
            # ================================================

            if tool_call.function.name == CmdRunTool['function']['name']:
                if 'command' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "command" in tool call {tool_call.function.name}'
                    )
                # convert is_input to boolean
                is_input = arguments.get('is_input', 'false') == 'true'
                action = CmdRunAction(command=arguments['command'], is_input=is_input)

            # ================================================
            # For_ExecutorTool 
            # ================================================
            elif tool_call.function.name == For_ExecutorTool['function']['name']:
                action = AgentDelegateAction(
                        agent='ExecutorAgent',
                        inputs=arguments,
                        role='General_Executor'
                    )
            
            # elif tool_call.function.name == 'delegate_to_browsing_agent':
            #     action = AgentDelegateAction(
            #         agent='BrowsingAgent',
            #         inputs=arguments,
            #     )

            # ================================================
            # AgentFinishAction
            # ================================================
            elif tool_call.function.name == FinishTool['function']['name']:
                logger.info(f'End of the agent task, task status:- {arguments.get('outcome')}')
                action = AgentFinishAction(outputs={'content': arguments.get('outcome')}, for_agent=True)
                
            # ================================================
            # LLMBasedFileEditTool (LLM-based file editor, deprecated)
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
            elif (
                tool_call.function.name
                == create_str_replace_editor_tool()['function']['name']
            ):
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
                        # Remove view_range from other_kwargs since it is not needed for FileEditAction
                        other_kwargs.pop('view_range')
                    action = FileEditAction(
                        path=path,
                        command=command,
                        impl_source=FileEditSource.OH_ACI,
                        **other_kwargs,
                    )
                    
            # ================================================
            # AgentThinkAction
            # ================================================
            elif tool_call.function.name == ThinkTool['function']['name']:
                action = AgentThinkAction(thought=arguments.get('thought', ''))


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
    # This will ensure we can match both actions without tool calls (e.g. MessageAction)
    # and actions with tool calls (e.g. CmdRunAction, IPythonRunCellAction, etc.)
    # with the token usage data
    for action in actions:
        action.response_id = response.id
        
    assert len(actions) >= 1
    return actions



def get_tools(role: str) -> list[ChatCompletionToolParam]:
    tools = [
        CmdRunTool,
        FinishTool,
        LLMBasedFileEditTool,
    ]
    if role == 'General_Executor':
        tools.append(For_ExecutorTool)
    return tools



'''

## openhands/events/action/action.py:-
'''
from dataclasses import dataclass
from enum import Enum
from typing import ClassVar

from openhands.events.event import Event


class ActionConfirmationStatus(str, Enum):
    CONFIRMED = 'confirmed'
    REJECTED = 'rejected'
    AWAITING_CONFIRMATION = 'awaiting_confirmation'


class ActionSecurityRisk(int, Enum):
    UNKNOWN = -1
    LOW = 0
    MEDIUM = 1
    HIGH = 2


@dataclass
class Action(Event):
    runnable: ClassVar[bool] = False

'''

## openhands\events\action\files.py:-
'''
from dataclasses import dataclass
from typing import ClassVar

from openhands.core.schema import ActionType
from openhands.events.action.action import Action, ActionSecurityRisk
from openhands.events.event import FileEditSource, FileReadSource


@dataclass
class FileReadAction(Action):
    """Reads a file from a given path.
    Can be set to read specific lines using start and end
    Default lines 0:-1 (whole file)
    """

    path: str
    start: int = 0
    end: int = -1
    thought: str = ''
    action: str = ActionType.READ
    runnable: ClassVar[bool] = True
    security_risk: ActionSecurityRisk | None = None
    impl_source: FileReadSource = FileReadSource.DEFAULT
    view_range: list[int] | None = None  # ONLY used in OH_ACI mode

    @property
    def message(self) -> str:
        return f'Reading file: {self.path}'


@dataclass
class FileWriteAction(Action):
    """Writes a file to a given path.
    Can be set to write specific lines using start and end
    Default lines 0:-1 (whole file)
    """

    path: str
    content: str
    start: int = 0
    end: int = -1
    thought: str = ''
    action: str = ActionType.WRITE
    runnable: ClassVar[bool] = True
    security_risk: ActionSecurityRisk | None = None

    @property
    def message(self) -> str:
        return f'Writing file: {self.path}'

    def __repr__(self) -> str:
        return (
            f'**FileWriteAction**\n'
            f'Path: {self.path}\n'
            f'Range: [L{self.start}:L{self.end}]\n'
            f'Thought: {self.thought}\n'
            f'Content:\n```\n{self.content}\n```\n'
        )


@dataclass
class FileEditAction(Action):
    """Edits a file using various commands including view, create, str_replace, insert, and undo_edit.

    This class supports two main modes of operation:
    1. LLM-based editing (impl_source = FileEditSource.LLM_BASED_EDIT)
    2. ACI-based editing (impl_source = FileEditSource.OH_ACI)

    Attributes:
        path (str): The path to the file being edited. Works for both LLM-based and OH_ACI editing.
        OH_ACI only arguments:
            command (str): The editing command to be performed (view, create, str_replace, insert, undo_edit, write).
            file_text (str): The content of the file to be created (used with 'create' command in OH_ACI mode).
            old_str (str): The string to be replaced (used with 'str_replace' command in OH_ACI mode).
            new_str (str): The string to replace old_str (used with 'str_replace' and 'insert' commands in OH_ACI mode).
            insert_line (int): The line number after which to insert new_str (used with 'insert' command in OH_ACI mode).
        LLM-based editing arguments:
            content (str): The content to be written or edited in the file (used in LLM-based editing and 'write' command).
            start (int): The starting line for editing (1-indexed, inclusive). Default is 1.
            end (int): The ending line for editing (1-indexed, inclusive). Default is -1 (end of file).
            thought (str): The reasoning behind the edit action.
            action (str): The type of action being performed (always ActionType.EDIT).
        runnable (bool): Indicates if the action can be executed (always True).
        security_risk (ActionSecurityRisk | None): Indicates any security risks associated with the action.
        impl_source (FileEditSource): The source of the implementation (LLM_BASED_EDIT or OH_ACI).

    Usage:
        - For LLM-based editing: Use path, content, start, and end attributes.
        - For ACI-based editing: Use path, command, and the appropriate attributes for the specific command.

    Note:
        - If start is set to -1 in LLM-based editing, the content will be appended to the file.
        - The 'write' command behaves similarly to LLM-based editing, using content, start, and end attributes.
    """

    path: str

    # OH_ACI arguments
    command: str = ''
    file_text: str | None = None
    old_str: str | None = None
    new_str: str | None = None
    insert_line: int | None = None

    # LLM-based editing arguments
    content: str = ''
    start: int = 1
    end: int = -1

    # Shared arguments
    thought: str = ''
    action: str = ActionType.EDIT
    runnable: ClassVar[bool] = True
    security_risk: ActionSecurityRisk | None = None
    impl_source: FileEditSource = FileEditSource.OH_ACI

    def __repr__(self) -> str:
        ret = '**FileEditAction**\n'
        ret += f'Path: [{self.path}]\n'
        ret += f'Thought: {self.thought}\n'

        if self.impl_source == FileEditSource.LLM_BASED_EDIT:
            ret += f'Range: [L{self.start}:L{self.end}]\n'
            ret += f'Content:\n```\n{self.content}\n```\n'
        else:  # OH_ACI mode
            ret += f'Command: {self.command}\n'
            if self.command == 'create':
                ret += f'Created File with Text:\n```\n{self.file_text}\n```\n'
            elif self.command == 'str_replace':
                ret += f'Old String: ```\n{self.old_str}\n```\n'
                ret += f'New String: ```\n{self.new_str}\n```\n'
            elif self.command == 'insert':
                ret += f'Insert Line: {self.insert_line}\n'
                ret += f'New String: ```\n{self.new_str}\n```\n'
            elif self.command == 'undo_edit':
                ret += 'Undo Edit\n'
            # We ignore "view" command because it will be mapped to a FileReadAction
        return ret

'''

## openhands\events\event.py:-
'''
from dataclasses import dataclass
from datetime import datetime
from enum import Enum

from openhands.events.tool import ToolCallMetadata
from openhands.llm.metrics import Metrics


class EventSource(str, Enum):
    AGENT = 'agent'
    USER = 'user'
    AGENT_TO_AGENT = 'agent_to_agent'
    ENVIRONMENT = 'environment'


class FileEditSource(str, Enum):
    LLM_BASED_EDIT = 'llm_based_edit'
    OH_ACI = 'oh_aci'  # openhands-aci


class FileReadSource(str, Enum):
    OH_ACI = 'oh_aci'  # openhands-aci
    DEFAULT = 'default'


class RecallType(str, Enum):
    """The type of information that can be retrieved from microagents."""

    WORKSPACE_CONTEXT = 'workspace_context'
    """Workspace context (repo instructions, runtime, etc.)"""

    KNOWLEDGE = 'knowledge'
    """A knowledge microagent."""


@dataclass
class Event:
    INVALID_ID = -1

    @property
    def message(self) -> str | None:
        if hasattr(self, '_message'):
            msg = getattr(self, '_message')
            return str(msg) if msg is not None else None
        return ''

    @property
    def id(self) -> int:
        if hasattr(self, '_id'):
            id_val = getattr(self, '_id')
            return int(id_val) if id_val is not None else Event.INVALID_ID
        return Event.INVALID_ID

    @property
    def timestamp(self) -> str | None:
        if hasattr(self, '_timestamp') and isinstance(self._timestamp, str):
            ts = getattr(self, '_timestamp')
            return str(ts) if ts is not None else None
        return None

    @timestamp.setter
    def timestamp(self, value: datetime) -> None:
        if isinstance(value, datetime):
            self._timestamp = value.isoformat()

    @property
    def source(self) -> EventSource | None:
        if hasattr(self, '_source'):
            src = getattr(self, '_source')
            return EventSource(src) if src is not None else None
        return None

    @property
    def cause(self) -> int | None:
        if hasattr(self, '_cause'):
            cause_val = getattr(self, '_cause')
            return int(cause_val) if cause_val is not None else None
        return None

    @property
    def timeout(self) -> float | None:
        if hasattr(self, '_timeout'):
            timeout_val = getattr(self, '_timeout')
            return float(timeout_val) if timeout_val is not None else None
        return None

    def set_hard_timeout(self, value: float | None, blocking: bool = True) -> None:
        """Set the timeout for the event.

        NOTE, this is a hard timeout, meaning that the event will be blocked
        until the timeout is reached.
        """
        self._timeout = value
        if value is not None and value > 600:
            from openhands.core.logger import openhands_logger as logger

            logger.warning(
                'Timeout greater than 600 seconds may not be supported by '
                'the runtime. Consider setting a lower timeout.'
            )

        # Check if .blocking is an attribute of the event
        if hasattr(self, 'blocking'):
            # .blocking needs to be set to True if .timeout is set
            self.blocking = blocking

    # optional metadata, LLM call cost of the edit
    @property
    def llm_metrics(self) -> Metrics | None:
        if hasattr(self, '_llm_metrics'):
            metrics = getattr(self, '_llm_metrics')
            return metrics if isinstance(metrics, Metrics) else None
        return None

    @llm_metrics.setter
    def llm_metrics(self, value: Metrics) -> None:
        self._llm_metrics = value

    # optional field, metadata about the tool call, if the event has a tool call
    @property
    def tool_call_metadata(self) -> ToolCallMetadata | None:
        if hasattr(self, '_tool_call_metadata'):
            metadata = getattr(self, '_tool_call_metadata')
            return metadata if isinstance(metadata, ToolCallMetadata) else None
        return None

    @tool_call_metadata.setter
    def tool_call_metadata(self, value: ToolCallMetadata) -> None:
        self._tool_call_metadata = value
        
    # optional field, the id of the response from the LLM
    @property
    def response_id(self) -> str | None:
        if hasattr(self, '_response_id'):
            return self._response_id  # type: ignore[attr-defined]
        return None

    @response_id.setter
    def response_id(self, value: str) -> None:
        self._response_id = value
'''

## openhands\runtime\utils\edit.py:-
'''
import os
import re
import tempfile
from abc import ABC, abstractmethod
from typing import Any

from openhands_aci.utils.diff import get_diff  # type: ignore

from openhands.core.config import AppConfig
from openhands.core.logger import openhands_logger as logger
from openhands.events.action import (
    FileEditAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.observation import (
    ErrorObservation,
    FileEditObservation,
    FileReadObservation,
    FileWriteObservation,
    Observation,
)
from openhands.linter import DefaultLinter
from openhands.llm.llm import LLM
from openhands.llm.metrics import Metrics
from openhands.utils.chunk_localizer import Chunk, get_top_k_chunk_matches

SYS_MSG = """Your job is to produce a new version of the file based on the old version and the
provided draft of the new version. The provided draft may be incomplete (it may skip lines) and/or incorrectly indented. You should try to apply the changes present in the draft to the old version, and output a new version of the file.

UNDERSTANDING DRAFT CHANGE MARKERS:
The draft uses specific comment markers to indicate change types:
- `# KEEP: [description]` - Preserve the original code in this section unchanged
- `# ADD: [description]` - Insert new code at this location
- `# MODIFY: [description]` - Replace existing code with the provided new code
- `# REMOVE: [description]` - Delete the specified code from original
- `# ANCHOR: [description]` - Reference point to locate where changes should be applied
- `# === GROUP N: [description] ===` - Organizational markers for multiple change groups

PROCESSING RULES:
- When you see `# KEEP:` comments, replace them with the corresponding original code from that section
- When you see `# ADD:` comments, insert the new code that follows the comment
- When you see `# MODIFY:` comments, replace the old code with the new code that follows
- When you see `# REMOVE:` comments, delete the specified code from the original
- When you see `# ANCHOR:` comments, use them to locate the correct position in the original file
- Ignore organizational markers like `# === GROUP N ===` - they're just for structure

OUTPUT REQUIREMENTS:
- The output file should be COMPLETE and CORRECTLY INDENTED
- Do not omit any lines unless explicitly marked for removal
- Do not change any lines that are not part of the changes
- Replace ALL placeholder comments with actual code content
- Maintain original formatting and indentation style
- You should output the new version of the file by wrapping the new version of the file content in a ``` block
"""

USER_MSG = """
HERE IS THE OLD VERSION OF THE FILE:
```
{old_contents}
```

HERE IS THE DRAFT OF THE NEW VERSION OF THE FILE:
```
{draft_changes}
```

GIVE ME THE NEW VERSION OF THE FILE.
IMPORTANT:
- Process all change markers (# KEEP:, # ADD:, # MODIFY:, # REMOVE:, # ANCHOR:) correctly
- Replace ALL placeholder comments with actual code content from the original file
- The output file should be COMPLETE and CORRECTLY INDENTED
- Do not omit any lines unless explicitly marked with # REMOVE:
- Preserve all comments that are not change markers
- Maintain the original code structure and formatting style
""".strip()


def _extract_code(string: str) -> str | None:
    pattern = r'```(?:\w*\n)?(.*?)```'
    matches = re.findall(pattern, string, re.DOTALL)
    if not matches:
        return None
    return str(matches[0])


def get_new_file_contents(
    llm: LLM, old_contents: str, draft_changes: str, num_retries: int = 3
) -> str | None:
    while num_retries > 0:
        messages = [
            {'role': 'system', 'content': SYS_MSG},
            {
                'role': 'user',
                'content': USER_MSG.format(
                    old_contents=old_contents, draft_changes=draft_changes
                ),
            },
        ]
        resp = llm.completion(messages=messages)
        new_contents = _extract_code(resp['choices'][0]['message']['content'])
        if new_contents is not None:
            return new_contents
        num_retries -= 1
    return None


class FileEditRuntimeInterface(ABC):
    config: AppConfig

    @abstractmethod
    def read(self, action: FileReadAction) -> Observation:
        pass

    @abstractmethod
    def write(self, action: FileWriteAction) -> Observation:
        pass

    @abstractmethod
    def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        pass


class FileEditRuntimeMixin(FileEditRuntimeInterface):
    # Most LLMs have output token limit of 4k tokens.
    # This restricts the number of lines we can edit to avoid exceeding the token limit.
    MAX_LINES_TO_EDIT = 5000

    def __init__(self, enable_llm_editor: bool, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.enable_llm_editor = enable_llm_editor

        if not self.enable_llm_editor:
            return

        draft_editor_config = self.config.get_llm_config('draft_editor')

        # manually set the model name for the draft editor LLM to distinguish token costs
        llm_metrics = Metrics(model_name='draft_editor:' + draft_editor_config.model)
        if draft_editor_config.caching_prompt:
            logger.debug(
                'It is not recommended to cache draft editor LLM prompts as it may incur high costs for the same prompt. '
                'Automatically setting caching_prompt=false.'
            )
            draft_editor_config.caching_prompt = False

        self.draft_editor_llm = LLM(draft_editor_config, metrics=llm_metrics)
        logger.debug(
            f'[Draft edit functionality] enabled with LLM: {self.draft_editor_llm}'
        )

    def _validate_range(
        self, start: int, end: int, total_lines: int
    ) -> Observation | None:
        # start and end are 1-indexed and inclusive
        if (
            (start < 1 and start != -1)
            or start > total_lines
            or (start > end and end != -1 and start != -1)
        ):
            return ErrorObservation(
                f'Invalid range for editing: start={start}, end={end}, total lines={total_lines}. start must be >= 1 and <={total_lines} (total lines of the edited file), start <= end, or start == -1 (append to the end of the file).'
            )
        if (
            (end < 1 and end != -1)
            or end > total_lines
            or (end < start and start != -1 and end != -1)
        ):
            return ErrorObservation(
                f'Invalid range for editing: start={start}, end={end}, total lines={total_lines}. end must be >= 1 and <= {total_lines} (total lines of the edited file), end >= start, or end == -1 (to edit till the end of the file).'
            )
        return None

    def _get_lint_error(
        self,
        suffix: str,
        old_content: str,
        new_content: str,
        filepath: str,
        diff: str,
    ) -> ErrorObservation | None:
        linter = DefaultLinter()
        # Copy the original file to a temporary file (with the same ext) and lint it
        with (
            tempfile.NamedTemporaryFile(
                suffix=suffix, mode='w+', encoding='utf-8'
            ) as original_file_copy,
            tempfile.NamedTemporaryFile(
                suffix=suffix, mode='w+', encoding='utf-8'
            ) as updated_file_copy,
        ):
            # Lint the original file
            original_file_copy.write(old_content)
            original_file_copy.flush()

            # Lint the updated file
            updated_file_copy.write(new_content)
            updated_file_copy.flush()

            updated_lint_error = linter.lint_file_diff(
                original_file_copy.name, updated_file_copy.name
            )

            if len(updated_lint_error) > 0:
                _obs = FileEditObservation(
                    content=diff,
                    path=filepath,
                    prev_exist=True,
                    old_content=old_content,
                    new_content=new_content,
                )
                error_message = (
                    (
                        f'\n[Linting failed for edited file {filepath}. {len(updated_lint_error)} lint errors found.]\n'
                        '[begin attempted changes]\n'
                        f'{_obs.visualize_diff(change_applied=False)}\n'
                        '[end attempted changes]\n'
                    )
                    + '-' * 40
                    + '\n'
                )
                error_message += '-' * 20 + 'First 5 lint errors' + '-' * 20 + '\n'
                for i, lint_error in enumerate(updated_lint_error[:5]):
                    error_message += f'[begin lint error {i}]\n'
                    error_message += lint_error.visualize().strip() + '\n'
                    error_message += f'[end lint error {i}]\n'
                    error_message += '-' * 40 + '\n'
                return ErrorObservation(error_message)
        return None

    def llm_based_edit(self, action: FileEditAction) -> Observation:
        obs = self.read(FileReadAction(path=action.path))
        if (
            isinstance(obs, ErrorObservation)
            and 'File not found'.lower() in obs.content.lower()
        ):
            logger.debug(
                f'Agent attempted to edit a file that does not exist. Creating the file. Error msg: {obs.content}'
            )
            # directly write the new content
            obs = self.write(
                FileWriteAction(path=action.path, content=action.content.strip())
            )
            if isinstance(obs, ErrorObservation):
                return obs
            if not isinstance(obs, FileWriteObservation):
                raise ValueError(
                    f'Expected FileWriteObservation, got {type(obs)}: {str(obs)}'
                )
            return FileEditObservation(
                content=get_diff('', action.content, action.path),
                path=action.path,
                prev_exist=False,
                old_content='',
                new_content=action.content,
            )
        if not isinstance(obs, FileReadObservation):
            raise ValueError(
                f'Expected FileReadObservation, got {type(obs)}: {str(obs)}'
            )

        original_file_content = obs.content
        old_file_lines = original_file_content.split('\n')
        # NOTE: start and end are 1-indexed
        start = action.start
        end = action.end
        # validate the range
        error = self._validate_range(start, end, len(old_file_lines))
        if error is not None:
            return error

        # append to the end of the file
        if start == -1:
            updated_content = '\n'.join(old_file_lines + action.content.split('\n'))
            diff = get_diff(original_file_content, updated_content, action.path)
            # Lint the updated content
            if self.config.sandbox.enable_auto_lint:
                suffix = os.path.splitext(action.path)[1]

                error_obs = self._get_lint_error(
                    suffix,
                    original_file_content,
                    updated_content,
                    action.path,
                    diff,
                )
                if error_obs is not None:
                    return error_obs

            obs = self.write(FileWriteAction(path=action.path, content=updated_content))
            return FileEditObservation(
                content=diff,
                path=action.path,
                prev_exist=True,
                old_content=original_file_content,
                new_content=updated_content,
            )

        # Get the 0-indexed start and end
        start_idx = start - 1
        if end != -1:
            # remove 1 to make it 0-indexed
            # then add 1 since the `end` is inclusive
            end_idx = end - 1 + 1
        else:
            # end == -1 means the user wants to edit till the end of the file
            end_idx = len(old_file_lines)

        # Get the range of lines to edit - reject if too long
        length_of_range = end_idx - start_idx
        if length_of_range > self.MAX_LINES_TO_EDIT + 1:
            error_msg = (
                f'[Edit error: The range of lines to edit is too long.]\n'
                f'[The maximum number of lines allowed to edit at once is {self.MAX_LINES_TO_EDIT}. '
                f'Got (L{start_idx + 1}-L{end_idx}) {length_of_range} lines.]\n'  # [start_idx, end_idx), so no need to + 1
            )
            # search for relevant ranges to hint the agent
            topk_chunks: list[Chunk] = get_top_k_chunk_matches(
                text=original_file_content,
                query=action.content,  # edit draft as query
                k=3,
                max_chunk_size=20,  # lines
            )
            error_msg += (
                'Here are some snippets that maybe relevant to the provided edit.\n'
            )
            for i, chunk in enumerate(topk_chunks):
                error_msg += f'[begin relevant snippet {i + 1}. Line range: L{chunk.line_range[0]}-L{chunk.line_range[1]}. Similarity: {chunk.normalized_lcs}]\n'
                error_msg += f'[Browse around it via `open_file("{action.path}", {(chunk.line_range[0] + chunk.line_range[1]) // 2})`]\n'
                error_msg += chunk.visualize() + '\n'
                error_msg += f'[end relevant snippet {i + 1}]\n'
                error_msg += '-' * 40 + '\n'

            error_msg += 'Consider using `open_file` to explore around the relevant snippets if needed.\n'
            error_msg += f'**IMPORTANT**: Please REDUCE the range of edits to less than {self.MAX_LINES_TO_EDIT} lines by setting `start` and `end` in the edit action (e.g. `<file_edit path="{action.path}" start=[PUT LINE NUMBER HERE] end=[PUT LINE NUMBER HERE] />`). '

            return ErrorObservation(error_msg)

        content_to_edit = '\n'.join(old_file_lines[start_idx:end_idx])
        self.draft_editor_llm.reset()
        _edited_content = get_new_file_contents(
            self.draft_editor_llm, content_to_edit, action.content
        )
        if _edited_content is None:
            ret_err = ErrorObservation(
                'Failed to get new file contents. '
                'Please try to reduce the number of edits and try again.'
            )
            ret_err.llm_metrics = self.draft_editor_llm.metrics
            return ret_err

        # piece the updated content with the unchanged content
        updated_lines = (
            old_file_lines[:start_idx]
            + _edited_content.split('\n')
            + old_file_lines[end_idx:]
        )
        updated_content = '\n'.join(updated_lines)
        diff = get_diff(original_file_content, updated_content, action.path)

        # Lint the updated content
        if self.config.sandbox.enable_auto_lint:
            suffix = os.path.splitext(action.path)[1]
            error_obs = self._get_lint_error(
                suffix, original_file_content, updated_content, action.path, diff
            )
            if error_obs is not None:
                error_obs.llm_metrics = self.draft_editor_llm.metrics
                return error_obs

        obs = self.write(FileWriteAction(path=action.path, content=updated_content))
        ret_obs = FileEditObservation(
            content=diff,
            path=action.path,
            prev_exist=True,
            old_content=original_file_content,
            new_content=updated_content,
        )
        ret_obs.llm_metrics = self.draft_editor_llm.metrics
        return ret_obs

'''

## openhands\controller\stuck.py:-
'''
from openhands.controller.state.state import State
from openhands.core.logger import openhands_logger as logger
from openhands.events.action.action import Action
from openhands.events.action.commands import IPythonRunCellAction
from openhands.events.action.empty import NullAction
from openhands.events.action.message import MessageAction
from openhands.events.event import Event, EventSource
from openhands.events.observation import (
    CmdOutputObservation,
    IPythonRunCellObservation,
)
from openhands.events.observation.agent import AgentCondensationObservation
from openhands.events.observation.empty import NullObservation
from openhands.events.observation.error import ErrorObservation
from openhands.events.observation.observation import Observation


class StuckDetector:
    SYNTAX_ERROR_MESSAGES = [
        'SyntaxError: unterminated string literal (detected at line',
        'SyntaxError: invalid syntax. Perhaps you forgot a comma?',
        'SyntaxError: incomplete input',
    ]

    def __init__(self, state: State):
        self.state = state

    def is_stuck(self, headless_mode: bool = True):
        """Checks if the agent is stuck in a loop.

        Args:
            headless_mode: Matches AgentController's headless_mode.
                          If True: Consider all history (automated/testing)
                          If False: Consider only history after last user message (interactive)

        Returns:
            bool: True if the agent is stuck in a loop, False otherwise.
        """
        if not headless_mode:
            # In interactive mode, only look at history after the last user message
            last_user_msg_idx = -1
            for i, event in enumerate(reversed(self.state.history)):
                if (
                    isinstance(event, MessageAction)
                    and event.source == EventSource.USER
                ):
                    last_user_msg_idx = len(self.state.history) - i - 1
                    break

            history_to_check = self.state.history[last_user_msg_idx + 1 :]
        else:
            # In headless mode, look at all history
            history_to_check = self.state.history

        # Filter out user messages and null events
        filtered_history = [
            event
            for event in history_to_check
            if not (
                # Filter works elegantly in both modes:
                # - In headless: actively filters out user messages from full history
                # - In non-headless: no-op since we already sliced after last user message
                (isinstance(event, MessageAction) and event.source == EventSource.USER)
                # there might be some NullAction or NullObservation in the history at least for now
                or isinstance(event, (NullAction, NullObservation))
            )
        ]

        # it takes 3 actions minimum to detect a loop, otherwise nothing to do here
        if len(filtered_history) < 3:
            return False

        # the first few scenarios detect 3 or 4 repeated steps
        # prepare the last 4 actions and observations, to check them out
        last_actions: list[Event] = []
        last_observations: list[Event] = []

        # retrieve the last four actions and observations starting from the end of history, wherever they are
        for event in reversed(filtered_history):
            if isinstance(event, Action) and len(last_actions) < 4:
                last_actions.append(event)
            elif isinstance(event, Observation) and len(last_observations) < 4:
                last_observations.append(event)

            if len(last_actions) == 4 and len(last_observations) == 4:
                break

        # scenario 1: same action, same observation
        if self._is_stuck_repeating_action_observation(last_actions, last_observations):
            return True

        # scenario 2: same action, errors
        if self._is_stuck_repeating_action_error(last_actions, last_observations):
            return True

        # scenario 3: monologue
        if self._is_stuck_monologue(filtered_history):
            return True

        # scenario 4: action, observation pattern on the last six steps
        if len(filtered_history) >= 6:
            if self._is_stuck_action_observation_pattern(filtered_history):
                return True

        # scenario 5: context window error loop
        if len(filtered_history) >= 10:
            if self._is_stuck_context_window_error(filtered_history):
                return True

        return False

    def _is_stuck_repeating_action_observation(self, last_actions, last_observations):
        # scenario 1: same action, same observation
        # it takes 4 actions and 4 observations to detect a loop
        # assert len(last_actions) == 4 and len(last_observations) == 4

        # Check for a loop of 4 identical action-observation pairs
        if len(last_actions) == 4 and len(last_observations) == 4:
            actions_equal = all(
                self._eq_no_pid(last_actions[0], action) for action in last_actions
            )
            observations_equal = all(
                self._eq_no_pid(last_observations[0], observation)
                for observation in last_observations
            )

            if actions_equal and observations_equal:
                logger.warning('Action, Observation loop detected')
                return True

        return False

    def _is_stuck_repeating_action_error(self, last_actions, last_observations):
        # scenario 2: same action, errors
        # it takes 3 actions and 3 observations to detect a loop
        # check if the last three actions are the same and result in errors

        if len(last_actions) < 3 or len(last_observations) < 3:
            return False

        # are the last three actions the "same"?
        if all(self._eq_no_pid(last_actions[0], action) for action in last_actions[:3]):
            # and the last three observations are all errors?
            if all(isinstance(obs, ErrorObservation) for obs in last_observations[:3]):
                logger.warning('Action, ErrorObservation loop detected')
                return True
            # or, are the last three observations all IPythonRunCellObservation with SyntaxError?
            elif all(
                isinstance(obs, IPythonRunCellObservation)
                for obs in last_observations[:3]
            ):
                warning = 'Action, IPythonRunCellObservation loop detected'
                for error_message in self.SYNTAX_ERROR_MESSAGES:
                    if error_message.startswith(
                        'SyntaxError: unterminated string literal (detected at line'
                    ):
                        if self._check_for_consistent_line_error(
                            last_observations[:3], error_message
                        ):
                            logger.warning(warning)
                            return True
                    elif error_message in (
                        'SyntaxError: invalid syntax. Perhaps you forgot a comma?',
                        'SyntaxError: incomplete input',
                    ) and self._check_for_consistent_invalid_syntax(
                        last_observations[:3], error_message
                    ):
                        logger.warning(warning)
                        return True
        return False

    def _check_for_consistent_invalid_syntax(self, observations, error_message):
        first_lines = []
        valid_observations = []

        for obs in observations:
            content = obs.content
            lines = content.strip().split('\n')

            if len(lines) < 6:  # 6 because a real syntax error has at least 6 lines
                return False

            line1 = lines[0].strip()
            if not line1.startswith('Cell In[1], line'):
                return False

            first_lines.append(line1)  # Store the first line of each observation

            # Check last three lines
            if (
                lines[-1].startswith('[Jupyter Python interpreter:')
                and lines[-2].startswith('[Jupyter current working directory:')
                and error_message in lines[-3]
            ):
                valid_observations.append(obs)

        # Check if:
        # 1. All first lines are identical
        # 2. We have exactly 3 valid observations
        # 3. The error message line is identical in all valid observations
        return (
            len(set(first_lines)) == 1
            and len(valid_observations) == 3
            and len(
                set(
                    obs.content.strip().split('\n')[:-2][-1]
                    for obs in valid_observations
                )
            )
            == 1
        )

    def _check_for_consistent_line_error(self, observations, error_message):
        error_lines = []

        for obs in observations:
            content = obs.content
            lines = content.strip().split('\n')

            if len(lines) < 3:
                return False

            last_lines = lines[-3:]

            # Check if the last two lines are our own
            if not (
                last_lines[-2].startswith('[Jupyter current working directory:')
                and last_lines[-1].startswith('[Jupyter Python interpreter:')
            ):
                return False

            # Check for the error message in the 3rd-to-last line
            if error_message in last_lines[-3]:
                error_lines.append(last_lines[-3])

        # Check if we found the error message in all 3 observations
        # and the 3rd-to-last line is identical across all occurrences
        return len(error_lines) == 3 and len(set(error_lines)) == 1

    def _is_stuck_monologue(self, filtered_history):
        # scenario 3: monologue
        # check for repeated MessageActions with source=AGENT
        # see if the agent is engaged in a good old monologue, telling itself the same thing over and over
        agent_message_actions = [
            (i, event)
            for i, event in enumerate(filtered_history)
            if isinstance(event, MessageAction) and event.source == EventSource.AGENT
        ]

        # last three message actions will do for this check
        if len(agent_message_actions) >= 3:
            last_agent_message_actions = agent_message_actions[-3:]

            if all(
                (last_agent_message_actions[0][1] == action[1])
                for action in last_agent_message_actions
            ):
                # check if there are any observations between the repeated MessageActions
                # then it's not yet a loop, maybe it can recover
                start_index = last_agent_message_actions[0][0]
                end_index = last_agent_message_actions[-1][0]

                has_observation_between = False
                for event in filtered_history[start_index + 1 : end_index]:
                    if isinstance(event, Observation):
                        has_observation_between = True
                        break

                if not has_observation_between:
                    logger.warning('Repeated MessageAction with source=AGENT detected')
                    return True
        return False

    def _is_stuck_action_observation_pattern(self, filtered_history):
        # scenario 4: action, observation pattern on the last six steps
        # check if the agent repeats the same (Action, Observation)
        # every other step in the last six steps
        last_six_actions: list[Event] = []
        last_six_observations: list[Event] = []

        # the end of history is most interesting
        for event in reversed(filtered_history):
            if isinstance(event, Action) and len(last_six_actions) < 6:
                last_six_actions.append(event)
            elif isinstance(event, Observation) and len(last_six_observations) < 6:
                last_six_observations.append(event)

            if len(last_six_actions) == 6 and len(last_six_observations) == 6:
                break

        # this pattern is every other step, like:
        # (action_1, obs_1), (action_2, obs_2), (action_1, obs_1), (action_2, obs_2),...
        if len(last_six_actions) == 6 and len(last_six_observations) == 6:
            actions_equal = (
                # action_0 == action_2 == action_4
                self._eq_no_pid(last_six_actions[0], last_six_actions[2])
                and self._eq_no_pid(last_six_actions[0], last_six_actions[4])
                # action_1 == action_3 == action_5
                and self._eq_no_pid(last_six_actions[1], last_six_actions[3])
                and self._eq_no_pid(last_six_actions[1], last_six_actions[5])
            )
            observations_equal = (
                # obs_0 == obs_2 == obs_4
                self._eq_no_pid(last_six_observations[0], last_six_observations[2])
                and self._eq_no_pid(last_six_observations[0], last_six_observations[4])
                # obs_1 == obs_3 == obs_5
                and self._eq_no_pid(last_six_observations[1], last_six_observations[3])
                and self._eq_no_pid(last_six_observations[1], last_six_observations[5])
            )

            if actions_equal and observations_equal:
                logger.warning('Action, Observation pattern detected')
                return True
        return False

    def _is_stuck_context_window_error(self, filtered_history):
        """Detects if we're stuck in a loop of context window errors.

        This happens when we repeatedly get context window errors and try to trim,
        but the trimming doesn't work, causing us to get more context window errors.
        The pattern is repeated AgentCondensationObservation events without any other
        events between them.

        Args:
            filtered_history: List of filtered events to check

        Returns:
            bool: True if we detect a context window error loop
        """
        # Look for AgentCondensationObservation events
        condensation_events = [
            (i, event)
            for i, event in enumerate(filtered_history)
            if isinstance(event, AgentCondensationObservation)
        ]

        # Need at least 10 condensation events to detect a loop
        if len(condensation_events) < 10:
            return False

        # Get the last 10 condensation events
        last_condensation_events = condensation_events[-10:]

        # Check if there are any non-condensation events between them
        for i in range(len(last_condensation_events) - 1):
            start_idx = last_condensation_events[i][0]
            end_idx = last_condensation_events[i + 1][0]

            # Look for any non-condensation events between these two
            has_other_events = False
            for event in filtered_history[start_idx + 1 : end_idx]:
                if not isinstance(event, AgentCondensationObservation):
                    has_other_events = True
                    break

            if not has_other_events:
                logger.warning(
                    'Context window error loop detected - repeated condensation events'
                )
                return True

        return False

    def _eq_no_pid(self, obj1, obj2):
        if isinstance(obj1, IPythonRunCellAction) and isinstance(
            obj2, IPythonRunCellAction
        ):
            # for loop detection on edit actions, ignore the thought, compare some code
            # the code should have at least 3 lines, to avoid simple one-liners
            if (
                'edit_file_by_replace(' in obj1.code
                and 'edit_file_by_replace(' in obj2.code
            ):
                return (
                    len(obj1.code.split('\n')) > 2
                    and obj1.code.split('\n')[:3] == obj2.code.split('\n')[:3]
                )
            else:
                # default comparison
                return obj1 == obj2
        elif isinstance(obj1, CmdOutputObservation) and isinstance(
            obj2, CmdOutputObservation
        ):
            # for loop detection, ignore command_id, which is the pid
            return obj1.command == obj2.command and obj1.exit_code == obj2.exit_code
        else:
            # this is the default comparison
            return obj1 == obj2

'''

## openhands\memory\conversation_memory.py:-
'''
from litellm import ModelResponse

from openhands.core.config.agent_config import AgentConfig
from openhands.core.logger import openhands_logger as logger
from openhands.core.message import ImageContent, Message, TextContent
from openhands.core.schema import ActionType
from openhands.events.action import (
    Action,
    AgentDelegateAction,
    AgentFinishAction,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    DelegateToExistingAgentAction,
    FileEditAction,
    FileReadAction,
    IPythonRunCellAction,
    MessageAction,
)
# Add plan action imports
from openhands.events.action.plan import PlanAction, PlanResponseAction
from openhands.events.event import Event, RecallType
from openhands.events.observation import (
    AgentCondensationObservation,
    AgentDelegateObservation,
    AgentThinkObservation,
    BrowserOutputObservation,
    CmdOutputObservation,
    FileEditObservation,
    FileReadObservation,
    IPythonRunCellObservation,
    UserRejectObservation,
)
from openhands.events.observation.agent import (
    MicroagentKnowledge,
    RecallObservation,
)
from openhands.events.observation.error import ErrorObservation
from openhands.events.observation.inter_agent import InterAgentDelegateObservation
from openhands.events.observation.observation import Observation
from openhands.events.serialization.event import truncate_content
from openhands.utils.prompt import PromptManager, RepositoryInfo, RuntimeInfo


class ConversationMemory:
    """Processes event history into a coherent conversation for the agent."""

    def __init__(self, config: AgentConfig, prompt_manager: PromptManager):
        self.agent_config = config
        self.prompt_manager = prompt_manager

    def process_events(
        self,
        condensed_history: list[Event],
        initial_messages: list[Message],
        max_message_chars: int | None = None,
        vision_is_active: bool = False,
    ) -> list[Message]:
        """Process state history into a list of messages for the LLM.

        Ensures that tool call actions are processed correctly in function calling mode.

        Args:
            condensed_history: The condensed history of events to convert
            initial_messages: The initial messages to include in the conversation
            max_message_chars: The maximum number of characters in the content of an event included
                in the prompt to the LLM. Larger observations are truncated.
            vision_is_active: Whether vision is active in the LLM. If True, image URLs will be included.
        """

        events = condensed_history

        # log visual browsing status
        logger.debug(f'Visual browsing: {self.agent_config.enable_som_visual_browsing}')

        # Process special events first (system prompts, etc.)
        messages = initial_messages

        # Process regular events
        pending_tool_call_action_messages: dict[str, Message] = {}
        tool_call_id_to_message: dict[str, Message] = {}

        for i, event in enumerate(events):
            # create a regular message from an event
            if isinstance(event, Action):
                messages_to_add = self._process_action(
                    action=event,
                    pending_tool_call_action_messages=pending_tool_call_action_messages,
                    vision_is_active=vision_is_active,
                )
            elif isinstance(event, Observation):
                messages_to_add = self._process_observation(
                    obs=event,
                    tool_call_id_to_message=tool_call_id_to_message,
                    max_message_chars=max_message_chars,
                    vision_is_active=vision_is_active,
                    enable_som_visual_browsing=self.agent_config.enable_som_visual_browsing,
                    current_index=i,
                    events=events,
                )
            else:
                raise ValueError(f'Unknown event type: {type(event)}')

            # Check pending tool call action messages and see if they are complete
            _response_ids_to_remove = []
            for (
                response_id,
                pending_message,
            ) in pending_tool_call_action_messages.items():
                assert pending_message.tool_calls is not None, (
                    'Tool calls should NOT be None when function calling is enabled & the message is considered pending tool call. '
                    f'Pending message: {pending_message}'
                )
                if all(
                    tool_call.id in tool_call_id_to_message
                    for tool_call in pending_message.tool_calls
                ):
                    # If complete:
                    # -- 1. Add the message that **initiated** the tool calls
                    messages_to_add.append(pending_message)
                    # -- 2. Add the tool calls **results***
                    for tool_call in pending_message.tool_calls:
                        messages_to_add.append(tool_call_id_to_message[tool_call.id])
                        tool_call_id_to_message.pop(tool_call.id)
                    _response_ids_to_remove.append(response_id)
            # Cleanup the processed pending tool messages
            for response_id in _response_ids_to_remove:
                pending_tool_call_action_messages.pop(response_id)

            messages += messages_to_add

        return messages

    def process_initial_messages(self, with_caching: bool = False) -> list[Message]:
        """Create the initial messages for the conversation."""
        return [
            Message(
                role='system',
                content=[
                    TextContent(
                        text=self.prompt_manager.get_system_message(),
                        cache_prompt=with_caching,
                    )
                ],
            )
        ]

    def _process_action(
        self,
        action: Action,
        pending_tool_call_action_messages: dict[str, Message],
        vision_is_active: bool = False,
    ) -> list[Message]:
        """Converts an action into a message format that can be sent to the LLM.

        This method handles different types of actions and formats them appropriately:
        1. For tool-based actions (AgentDelegate, CmdRun, IPythonRunCell, FileEdit) and agent-sourced AgentFinish:
            - In function calling mode: Stores the LLM's response in pending_tool_call_action_messages
            - In non-function calling mode: Creates a message with the action string
        2. For MessageActions: Creates a message with the text content and optional image content
        3. For PlanActions: Creates a structured message for plan presentation
        4. For PlanResponseActions: Creates a user message with plan response details

        Args:
            action: The action to convert. Can be one of:
                - CmdRunAction: For executing bash commands
                - IPythonRunCellAction: For running IPython code
                - FileEditAction: For editing files
                - FileReadAction: For reading files using openhands-aci commands
                - BrowseInteractiveAction: For browsing the web
                - AgentFinishAction: For ending the interaction
                - MessageAction: For sending messages
                - PlanAction: For presenting plans to users
                - PlanResponseAction: For user responses to plans

            pending_tool_call_action_messages: Dictionary mapping response IDs to their corresponding messages.
                Used in function calling mode to track tool calls that are waiting for their results.

            vision_is_active: Whether vision is active in the LLM. If True, image URLs will be included

        Returns:
            list[Message]: A list containing the formatted message(s) for the action.
                May be empty if the action is handled as a tool call in function calling mode.

        Note:
            In function calling mode, tool-based actions are stored in pending_tool_call_action_messages
            rather than being returned immediately. They will be processed later when all corresponding
            tool call results are available.
        """
        # Handle PlanAction - when agent presents a plan to user
        if isinstance(action, PlanAction):
            tool_metadata = action.tool_call_metadata
            if tool_metadata is not None:
                # This plan was created via function calling
                llm_response: ModelResponse = tool_metadata.model_response
                assistant_msg = getattr(llm_response.choices[0], 'message')

                # Add the LLM message (assistant) that initiated the tool call
                pending_tool_call_action_messages[llm_response.id] = Message(
                    role=getattr(assistant_msg, 'role', 'assistant'),
                    content=[TextContent(text=assistant_msg.content or '')]
                    if assistant_msg.content is not None
                    else [],
                    tool_calls=assistant_msg.tool_calls,
                )
                return []
            else:
                # Direct plan action without function calling
                plan_text = f"📋 **Development Plan**\n\n"
                for i, phase in enumerate(action.phases, 1):
                    plan_text += f"**Phase {i}: {phase['phase_title']}**\n"
                    plan_text += f"{phase['phase_details']}\n\n"
                
                return [
                    Message(
                        role='assistant',
                        content=[TextContent(text=plan_text)],
                    )
                ]

        # Handle PlanResponseAction - when user responds to a plan
        elif isinstance(action, PlanResponseAction):
            message_text = action.message
            logger.info(f"🔍plan_debugging: Processing PlanResponseAction into user message: '{message_text}'")
            return [
                Message(
                    role='user',
                    content=[TextContent(text=message_text)],
                )
            ]
        
        # create a regular message from an event
        elif isinstance(
            action,
            (
                AgentDelegateAction,
                AgentThinkAction,
                IPythonRunCellAction,
                FileEditAction,
                FileReadAction,
                BrowseInteractiveAction,
                BrowseURLAction,
            ),
        ) or (isinstance(action, CmdRunAction) and action.source == 'agent'):
            tool_metadata = action.tool_call_metadata
            assert tool_metadata is not None, (
                'Tool call metadata should NOT be None when function calling is enabled. Action: '
                + str(action)
            )

            llm_response: ModelResponse = tool_metadata.model_response
            assistant_msg = getattr(llm_response.choices[0], 'message')

            # Add the LLM message (assistant) that initiated the tool calls
            # (overwrites any previous message with the same response_id)
            logger.debug(
                f'Tool calls type: {type(assistant_msg.tool_calls)}, value: {assistant_msg.tool_calls}'
            )
            pending_tool_call_action_messages[llm_response.id] = Message(
                role=getattr(assistant_msg, 'role', 'assistant'),
                # tool call content SHOULD BE a string
                content=[TextContent(text=assistant_msg.content or '')]
                if assistant_msg.content is not None
                else [],
                tool_calls=assistant_msg.tool_calls,
            )
            return []
        elif isinstance(action, AgentFinishAction):
            role = 'user' if action.source == 'user' else 'assistant'
            logger.info('inside conversation memory file and AgentFinishAction')
            logger.info(f"AgentFinishAction details: thought='{action.thought}', outputs='{action.outputs}'")
            # when agent finishes, it has tool_metadata
            # which has already been executed, and it doesn't have a response
            # when the user finishes (/exit), we don't have tool_metadata
            tool_metadata = action.tool_call_metadata
            if tool_metadata is not None:
                # take the response message from the tool call
                assistant_msg = getattr(
                    tool_metadata.model_response.choices[0], 'message'
                )
                content = assistant_msg.content or ''

                # save content if any, to thought
                if action.thought:
                    if action.thought != content:
                        action.thought += '\n' + content
                else:
                    action.thought = content

                # remove the tool call metadata
                action.tool_call_metadata = None
            if role not in ('user', 'system', 'assistant', 'tool'):
                raise ValueError(f'Invalid role: {role}')
            return [
                Message(
                    role=role,  # type: ignore[arg-type]
                    content=[TextContent(text=action.thought)],
                )
            ]
        elif isinstance(action, MessageAction):
            role = 'user' if action.source == 'user' else 'assistant'
            content = [TextContent(text=action.content or '')]
            if vision_is_active and action.image_urls:
                content.append(ImageContent(image_urls=action.image_urls))
            if role not in ('user', 'system', 'assistant', 'tool'):
                raise ValueError(f'Invalid role: {role}')
            return [
                Message(
                    role=role,  # type: ignore[arg-type]
                    content=content,
                )
            ]
        elif isinstance(action, DelegateToExistingAgentAction):
            return [
                Message(
                    role='assistant',
                    content=[TextContent(text=action.thought or action.message)],
                )
            ]
        elif isinstance(action, CmdRunAction) and action.source == 'user':
            content = [
                TextContent(text=f'User executed the command:\n{action.command}')
            ]
            return [
                Message(
                    role='user',  # Always user for CmdRunAction
                    content=content,
                )
            ]
        return []

    def _process_observation(
        self,
        obs: Observation,
        tool_call_id_to_message: dict[str, Message],
        max_message_chars: int | None = None,
        vision_is_active: bool = False,
        enable_som_visual_browsing: bool = False,
        current_index: int = 0,
        events: list[Event] | None = None,
    ) -> list[Message]:
        """Converts an observation into a message format that can be sent to the LLM.

        This method handles different types of observations and formats them appropriately:
        - CmdOutputObservation: Formats command execution results with exit codes
        - IPythonRunCellObservation: Formats IPython cell execution results, replacing base64 images
        - FileEditObservation: Formats file editing results
        - FileReadObservation: Formats file reading results from openhands-aci
        - AgentDelegateObservation: Formats results from delegated agent tasks
        - ErrorObservation: Formats error messages from failed actions
        - UserRejectObservation: Formats user rejection messages

        In function calling mode, observations with tool_call_metadata are stored in
        tool_call_id_to_message for later processing instead of being returned immediately.

        Args:
            obs: The observation to convert
            tool_call_id_to_message: Dictionary mapping tool call IDs to their corresponding messages (used in function calling mode)
            max_message_chars: The maximum number of characters in the content of an observation included in the prompt to the LLM
            vision_is_active: Whether vision is active in the LLM. If True, image URLs will be included
            enable_som_visual_browsing: Whether to enable visual browsing for the SOM model
            current_index: The index of the current event in the events list (for deduplication)
            events: The list of all events (for deduplication)

        Returns:
            list[Message]: A list containing the formatted message(s) for the observation.
                May be empty if the observation is handled as a tool response in function calling mode.

        Raises:
            ValueError: If the observation type is unknown
        """
        message: Message

        if isinstance(obs, CmdOutputObservation):
            # if it doesn't have tool call metadata, it was triggered by a user action
            if obs.tool_call_metadata is None:
                text = truncate_content(
                    f'\nObserved result of command executed by user:\n{obs.to_agent_observation()}',
                    max_message_chars,
                )
            else:
                text = truncate_content(obs.to_agent_observation(), max_message_chars)
            message = Message(role='user', content=[TextContent(text=text)])
        elif isinstance(obs, IPythonRunCellObservation):
            text = obs.content
            # replace base64 images with a placeholder
            splitted = text.split('\n')
            for i, line in enumerate(splitted):
                if '![image](data:image/png;base64,' in line:
                    splitted[i] = (
                        '![image](data:image/png;base64, ...) already displayed to user'
                    )
            text = '\n'.join(splitted)
            text = truncate_content(text, max_message_chars)
            message = Message(role='user', content=[TextContent(text=text)])
        elif isinstance(obs, FileEditObservation):
            text = truncate_content(str(obs), max_message_chars)
            message = Message(role='user', content=[TextContent(text=text)])
        elif isinstance(obs, FileReadObservation):
            message = Message(
                role='user', content=[TextContent(text=obs.content)]
            )  # Content is already truncated by openhands-aci
        elif isinstance(obs, BrowserOutputObservation):
            text = obs.get_agent_obs_text()
            if (
                obs.trigger_by_action == ActionType.BROWSE_INTERACTIVE
                and enable_som_visual_browsing
                and vision_is_active
            ):
                text += 'Image: Current webpage screenshot (Note that only visible portion of webpage is present in the screenshot. You may need to scroll to view the remaining portion of the web-page.)\n'
                message = Message(
                    role='user',
                    content=[
                        TextContent(text=text),
                        ImageContent(
                            image_urls=[
                                # show set of marks if it exists
                                # otherwise, show raw screenshot when using vision-supported model
                                obs.set_of_marks
                                if obs.set_of_marks is not None
                                and len(obs.set_of_marks) > 0
                                else obs.screenshot
                            ]
                        ),
                    ],
                )
                logger.debug(
                    f'Vision enabled for browsing, showing {"set of marks" if obs.set_of_marks and len(obs.set_of_marks) > 0 else "screenshot"}'
                )
            else:
                message = Message(
                    role='user',
                    content=[TextContent(text=text)],
                )
                logger.debug('Vision disabled for browsing, showing text')
        elif isinstance(
            obs,
            (
                AgentDelegateObservation,
                InterAgentDelegateObservation,
            ),
        ):
            # ---  Build a clear, single assistant message with the delegate's result  ---
            parts: list[str] = []

            # 1 summary line (optional – improves prompt readability)
            if isinstance(obs, InterAgentDelegateObservation):
                parts.append(
                    f"📋 **DELEGATION RESULT** from **{obs.delegated_agent_name}** "
                    f"(original delegator = {obs.original_delegator_agent_name})"
                )
            else:  # plain AgentDelegateObservation
                parts.append("📋 **DELEGATION RESULT**")

            # original content (often "Sub-delegate … finished.")
            if obs.content:
                parts.append(obs.content)

            # structured outputs
            if getattr(obs, "outputs", None):
                if isinstance(obs.outputs, dict) and "content" in obs.outputs:
                    parts.append(obs.outputs["content"])
                else:
                    parts.append(str(obs.outputs))

            text = truncate_content("\n\n".join(parts), max_message_chars)
            # IMPORTANT: role **assistant** (or tool) – NOT user
            message = Message(role="assistant", content=[TextContent(text=text)])
        elif isinstance(obs, AgentThinkObservation):
            text = truncate_content(obs.content, max_message_chars)
            message = Message(role='user', content=[TextContent(text=text)])
        elif isinstance(obs, ErrorObservation):
            text = truncate_content(obs.content, max_message_chars)
            text += '\n[Error occurred in processing last action]'
            message = Message(role='user', content=[TextContent(text=text)])
        elif isinstance(obs, UserRejectObservation):
            text = 'OBSERVATION:\n' + truncate_content(obs.content, max_message_chars)
            text += '\n[Last action has been rejected by the user]'
            message = Message(role='user', content=[TextContent(text=text)])
        elif isinstance(obs, AgentCondensationObservation):
            text = truncate_content(obs.content, max_message_chars)
            message = Message(role='user', content=[TextContent(text=text)])
        elif (
            isinstance(obs, RecallObservation)
            and self.agent_config.enable_prompt_extensions
        ):
            if obs.recall_type == RecallType.WORKSPACE_CONTEXT:
                # everything is optional, check if they are present
                if obs.repo_name or obs.repo_directory:
                    repo_info = RepositoryInfo(
                        repo_name=obs.repo_name or '',
                        repo_directory=obs.repo_directory or '',
                    )
                else:
                    repo_info = None

                date = obs.date

                if obs.runtime_hosts or obs.additional_agent_instructions:
                    runtime_info = RuntimeInfo(
                        available_hosts=obs.runtime_hosts,
                        additional_agent_instructions=obs.additional_agent_instructions,
                        date=date,
                    )
                else:
                    runtime_info = RuntimeInfo(date=date)

                repo_instructions = (
                    obs.repo_instructions if obs.repo_instructions else ''
                )

                # Have some meaningful content before calling the template
                has_repo_info = repo_info is not None and (
                    repo_info.repo_name or repo_info.repo_directory
                )
                has_runtime_info = runtime_info is not None and (
                    runtime_info.available_hosts
                    or runtime_info.additional_agent_instructions
                )
                has_repo_instructions = bool(repo_instructions.strip())

                # Filter and process microagent knowledge
                filtered_agents = []
                if obs.microagent_knowledge:
                    # Exclude disabled microagents
                    filtered_agents = [
                        agent
                        for agent in obs.microagent_knowledge
                        if agent.name not in self.agent_config.disabled_microagents
                    ]

                has_microagent_knowledge = bool(filtered_agents)

                # Generate appropriate content based on what is present
                message_content = []

                # Build the workspace context information
                if has_repo_info or has_runtime_info or has_repo_instructions:
                    formatted_workspace_text = (
                        self.prompt_manager.build_workspace_context(
                            repository_info=repo_info,
                            runtime_info=runtime_info,
                            repo_instructions=repo_instructions,
                        )
                    )
                    message_content.append(TextContent(text=formatted_workspace_text))

                # Add microagent knowledge if present
                if has_microagent_knowledge:
                    formatted_microagent_text = (
                        self.prompt_manager.build_microagent_info(
                            triggered_agents=filtered_agents,
                        )
                    )
                    message_content.append(TextContent(text=formatted_microagent_text))

                # Return the combined message if we have any content
                if message_content:
                    message = Message(role='user', content=message_content)
                else:
                    return []
            elif obs.recall_type == RecallType.KNOWLEDGE:
                # Use prompt manager to build the microagent info
                # First, filter out agents that appear in earlier RecallObservations
                filtered_agents = self._filter_agents_in_microagent_obs(
                    obs, current_index, events or []
                )

                # Create and return a message if there is microagent knowledge to include
                if filtered_agents:
                    # Exclude disabled microagents
                    filtered_agents = [
                        agent
                        for agent in filtered_agents
                        if agent.name not in self.agent_config.disabled_microagents
                    ]

                    # Only proceed if we still have agents after filtering out disabled ones
                    if filtered_agents:
                        formatted_text = self.prompt_manager.build_microagent_info(
                            triggered_agents=filtered_agents,
                        )

                        return [
                            Message(
                                role='user', content=[TextContent(text=formatted_text)]
                            )
                        ]

                # Return empty list if no microagents to include or all were disabled
                return []
        elif (
            isinstance(obs, RecallObservation)
            and not self.agent_config.enable_prompt_extensions
        ):
            # If prompt extensions are disabled, we don't add any additional info
            # TODO: test this
            return []
        else:
            # If an observation message is not returned, it will cause an error
            # when the LLM tries to return the next message
            raise ValueError(f'Unknown observation type: {type(obs)}')

        # Update the message as tool response properly
        if (tool_call_metadata := getattr(obs, 'tool_call_metadata', None)) is not None:
            tool_call_id_to_message[tool_call_metadata.tool_call_id] = Message(
                role='tool',
                content=message.content,
                tool_call_id=tool_call_metadata.tool_call_id,
                name=tool_call_metadata.function_name,
            )
            # No need to return the observation message
            # because it will be added by get_action_message when all the corresponding
            # tool calls in the SAME request are processed
            return []

        return [message]

    def apply_prompt_caching(self, messages: list[Message]) -> None:
        """Applies caching breakpoints to the messages.

        For new Anthropic API, we only need to mark the last user or tool message as cacheable.
        """
        # NOTE: this is only needed for anthropic
        for message in reversed(messages):
            if message.role in ('user', 'tool'):
                message.content[
                    -1
                ].cache_prompt = True  # Last item inside the message content
                break

    def _filter_agents_in_microagent_obs(
        self, obs: RecallObservation, current_index: int, events: list[Event]
    ) -> list[MicroagentKnowledge]:
        """Filter out agents that appear in earlier RecallObservations.

        Args:
            obs: The current RecallObservation to filter
            current_index: The index of the current event in the events list
            events: The list of all events

        Returns:
            list[MicroagentKnowledge]: The filtered list of microagent knowledge
        """
        if obs.recall_type != RecallType.KNOWLEDGE:
            return obs.microagent_knowledge

        # For each agent in the current microagent observation, check if it appears in any earlier microagent observation
        filtered_agents = []
        for agent in obs.microagent_knowledge:
            # Keep this agent if it doesn't appear in any earlier observation
            # that is, if this is the first microagent observation with this microagent
            if not self._has_agent_in_earlier_events(agent.name, current_index, events):
                filtered_agents.append(agent)

        return filtered_agents

    def _has_agent_in_earlier_events(
        self, agent_name: str, current_index: int, events: list[Event]
    ) -> bool:
        """Check if an agent appears in any earlier RecallObservation in the event list.

        Args:
            agent_name: The name of the agent to look for
            current_index: The index of the current event in the events list
            events: The list of all events

        Returns:
            bool: True if the agent appears in an earlier RecallObservation, False otherwise
        """
        for event in events[:current_index]:
            # Note that this check includes the WORKSPACE_CONTEXT
            if isinstance(event, RecallObservation):
                if any(
                    agent.name == agent_name for agent in event.microagent_knowledge
                ):
                    return True
        return False
'''

## openhands\events\observation\inter_agent.py:-
'''
from dataclasses import dataclass, field
from typing import Any
from openhands.core.schema.observation import ObservationType
from openhands.events.observation.observation import Observation

@dataclass
class InterAgentDelegateObservation(Observation):
    """
    An observation received from a top-level, existing agent after it has processed
    a delegated task. The 'content' field will hold a summary.
    """
    original_delegator_agent_name: str # The agent that initiated the delegation (e.g., "KooderAgent")
    delegated_agent_name: str          # The agent that performed the task (e.g., "ExecutorAgent")
    outputs: dict[str, Any] = field(default_factory=dict)
    # `content` (from Observation base class) will be a summary string of the result.
    observation: str = ObservationType.INTER_AGENT_DELEGATE_RESULT # Using existing ObservationType.DELEGATE for now.
                                                # Class type is the main differentiator.
                                                # A unique ObsType like 'INTER_AGENT_DELEGATE_RESULT' can be added later.

    @property
    def message(self) -> str:
        # The 'content' field from the base Observation class should be set to a summary
        # of the delegation result by the producing agent.
        return self.content if self.content else f"Received result from delegated agent {self.delegated_agent_name}"
'''

## openhands/events/action/plan.py:-
'''
from dataclasses import dataclass
from typing import List, Dict

from openhands.core.schema import ActionType
from openhands.events.action.action import Action


@dataclass
class PlanAction(Action):
    phases: List[Dict[str, str]]
    action: str = ActionType.PLAN
    wait_for_response: bool = True

    @property
    def message(self) -> str:
        return f"Plan proposed with {len(self.phases)} phases"

    def __str__(self) -> str:
        lines: list[str] = []
        for i, phase in enumerate(self.phases, 1):
            title = (
                phase.get("phase_title")
                or phase.get("title")
                or f"Phase {i}"
            )
            desc = (
                phase.get("phase_details")
                or phase.get("description", "")
            )
            lines.append(f"{i}. {title}")
            if desc:
                lines.append(f"   {desc}")
        return "\n".join(lines)


@dataclass
class PlanResponseAction(Action):
    message_id: str
    response_type: str            # "confirmed" | "rejected"
    feedback: str = ""
    action: str = ActionType.PLAN_RESPONSE

    @property
    def message(self) -> str:
        if self.response_type == "confirmed":
            return "Plan confirmed – proceed to execution."
        # rejected path
        extra = f" Feedback: {self.feedback}" if self.feedback else ""
        return f"Plan rejected – awaiting revised plan.{extra}"

'''