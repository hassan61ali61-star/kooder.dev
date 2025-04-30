kooder-app       | 12:41:11 - openhands:INFO: stream.py:261 - Retrieving event id=1 for session 962ac423218a4569a633a46ddf7e8f91, user aa756de0-2da6-410c-88bb-b8df870b26c5
kooder-app       | 12:41:11 - openhands:INFO: stream.py:320 - Adding RecallAction id=66 from USER
kooder-app       | 12:41:11 - openhands:INFO: agent_controller.py:521 - [Agent Controller 962ac423218a4569a633a46ddf7e8f91] Setting agent(Kooder) state from AgentState.AWAITING_USER_INPUT to AgentState.RUNNING
kooder-app       | 12:41:11 - openhands:INFO: stream.py:320 - Adding AgentStateChangedObservation id=67 from ENVIRONMENT
kooder-app       | 12:41:11 - openhands:INFO: stream.py:320 - Adding NullObservation id=68 from ENVIRONMENT
kooder-app       | emitting event "oh_event" to room:962ac423218a4569a633a46ddf7e8f91 [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:962ac423218a4569a633a46ddf7e8f91 [/]
kooder-app       | 23TaimigpziwAGn7AAAA: Sending packet MESSAGE data 2["oh_event",{"id":66,"timestamp":"2025-04-29T12:41:11.267970","source":"user","message":"Retrieving content for: What is inside this image \"User uploaded image wit","action":"recall","args":{"recall_type":"knowledge","query":"What is inside this image \"User uploaded image with their response/query\"","thought":""}}]
kooder-app       | INFO:engineio.server:23TaimigpziwAGn7AAAA: Sending packet MESSAGE data 2["oh_event",{"id":66,"timestamp":"2025-04-29T12:41:11.267970","source":"user","message":"Retrieving content for: What is inside this image \"User uploaded image wit","action":"recall","args":{"recall_type":"knowledge","query":"What is inside this image \"User uploaded image with their response/query\"","thought":""}}]
kooder-app       | emitting event "oh_event" to room:962ac423218a4569a633a46ddf7e8f91 [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:962ac423218a4569a633a46ddf7e8f91 [/]
kooder-app       | 23TaimigpziwAGn7AAAA: Sending packet MESSAGE data 2["oh_event",{"id":67,"timestamp":"2025-04-29T12:41:11.458151","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running"}}]
kooder-app       | INFO:engineio.server:23TaimigpziwAGn7AAAA: Sending packet MESSAGE data 2["oh_event",{"id":67,"timestamp":"2025-04-29T12:41:11.458151","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"running"}}]
kooder-app       | [Agent Controller 962ac423218a4569a633a46ddf7e8f91] LEVEL 0 LOCAL STEP 0 GLOBAL STEP 0
kooder-app       | 12:41:12 - openhands:INFO: stream.py:39 - session_exists called with sid=962ac423218a4569a633a46ddf7e8f91, user_id=aa756de0-2da6-410c-88bb-b8df870b26c5
kooder-app       | 12:41:12 - openhands:INFO: stream.py:41 - Computed conversation directory: users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/962ac423218a4569a633a46ddf7e8f91/
kooder-app       | 12:41:12 - openhands:INFO: stream.py:43 - Calling file_store.list to check session directory existence...
kooder-app       | 12:41:13 - openhands:INFO: stream.py:45 - file_store.list completed successfully, session exists
kooder-app       | 12:41:13 - openhands:INFO: stream.py:88 - Initializing EventStream for sid=962ac423218a4569a633a46ddf7e8f91, user_id=aa756de0-2da6-410c-88bb-b8df870b26c5
kooder-app       | 12:41:13 - openhands:INFO: stream.py:110 - Retrieving events for session 962ac423218a4569a633a46ddf7e8f91 and user aa756de0-2da6-410c-88bb-b8df870b26c5
kooder-app       | INFO:     172.18.0.1:46072 - "GET /api/conversations/962ac423218a4569a633a46ddf7e8f91/list-files HTTP/1.1" 200 OK
reverse-proxy-1  | 196.154.206.227 - - [29/Apr/2025:12:41:13 +0000] "GET /api/conversations/962ac423218a4569a633a46ddf7e8f91/list-files HTTP/1.1" 200 2 "https://kooder.dev/conversations/962ac423218a4569a633a46ddf7e8f91" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36" "-"
kooder-app       | 12:41:14 - openhands:INFO: kooder_agent.py:137 - Executing microagent OT_Agent.MEDIA_AGENT for task: {'task_context': 'Describe the content of the image.', 'analysis_focus': 'general', 'media_source': 'User uploaded image with their response/query', 'media_type': 'image'}
kooder-app       | 12:41:14 - openhands:ERROR: kooder_agent.py:188 - Error executing microagent: OneTaskAgent.__init__() missing 1 required positional argument: 'config'
kooder-app       | 23TaimigpziwAGn7AAAA: Sending packet PING data None
kooder-app       | INFO:engineio.server:23TaimigpziwAGn7AAAA: Sending packet PING data None
kooder-app       | 12:41:15 - openhands:INFO: kooder_agent.py:137 - Executing microagent OT_Agent.MEDIA_AGENT for task: {'analysis_focus': 'general', 'media_type': 'image', 'media_source': 'User uploaded image with their response/query', 'task_context': 'Describe the content of the image.'}
kooder-app       | 12:41:15 - openhands:ERROR: kooder_agent.py:188 - Error executing microagent: OneTaskAgent.__init__() missing 1 required positional argument: 'config'
kooder-app       | 23TaimigpziwAGn7AAAA: Received packet PONG data 
kooder-app       | INFO:engineio.server:23TaimigpziwAGn7AAAA: Received packet PONG data 
kooder-app       | 12:41:17 - openhands:INFO: kooder_agent.py:137 - Executing microagent OT_Agent.MEDIA_AGENT for task: {'task_context': 'Describe the content of the image.', 'media_source': 'User uploaded image with their response/query', 'media_type': 'image', 'analysis_focus': 'general'}
kooder-app       | 12:41:17 - openhands:ERROR: kooder_agent.py:188 - Error executing microagent: OneTaskAgent.__init__() missing 1 required positional argument: 'config'
kooder-app       | 12:41:18 - openhands:INFO: kooder_agent.py:137 - Executing microagent OT_Agent.MEDIA_AGENT for task: {'analysis_focus': 'general', 'task_context': 'Describe the content of the image.', 'media_type': 'image', 'media_source': 'User uploaded image with their response/query'}
kooder-app       | 12:41:18 - openhands:ERROR: kooder_agent.py:188 - Error executing microagent: OneTaskAgent.__init__() missing 1 required positional argument: 'config'
kooder-app       | 12:41:20 - openhands:INFO: kooder_agent.py:137 - Executing microagent OT_Agent.MEDIA_AGENT for task: {'media_type': 'image', 'analysis_focus': 'general', 'media_source': 'User uploaded image with their response/query', 'task_context': 'Describe the content of the image.'}
kooder-app       | 12:41:20 - openhands:ERROR: kooder_agent.py:188 - Error executing microagent: OneTaskAgent.__init__() missing 1 required positional argument: 'config'
kooder-app       | 12:41:20 - openhands:INFO: stream.py:320 - Adding AgentFinishAction id=69 from AGENT
kooder-app       | 12:41:20 - openhands:INFO: agent_controller.py:521 - [Agent Controller 962ac423218a4569a633a46ddf7e8f91] Setting agent(Kooder) state from AgentState.RUNNING to AgentState.FINISHED
kooder-app       | 12:41:20 - openhands:INFO: stream.py:320 - Adding AgentStateChangedObservation id=70 from ENVIRONMENT
kooder-app       | emitting event "oh_event" to room:962ac423218a4569a633a46ddf7e8f91 [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:962ac423218a4569a633a46ddf7e8f91 [/]
kooder-app       | 23TaimigpziwAGn7AAAA: Sending packet MESSAGE data 2["oh_event",{"id":69,"timestamp":"2025-04-29T12:41:20.465404","source":"agent","message":"All done! What's next on the agenda?","action":"finish","llm_metrics":{"accumulated_cost":0.0025413,"costs":[],"response_latencies":[],"token_usages":[{"model":"gemini/gemini-2.5-flash-preview-04-17","prompt_tokens":3252,"completion_tokens":89,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":"chatcmpl-60c38624-e551-49f6-bb85-d01d21061eae"}]},"args":{"final_thought":"","task_completed":null,"outputs":{},"thought":""},"timeout":120}]
kooder-app       | INFO:engineio.server:23TaimigpziwAGn7AAAA: Sending packet MESSAGE data 2["oh_event",{"id":69,"timestamp":"2025-04-29T12:41:20.465404","source":"agent","message":"All done! What's next on the agenda?","action":"finish","llm_metrics":{"accumulated_cost":0.0025413,"costs":[],"response_latencies":[],"token_usages":[{"model":"gemini/gemini-2.5-flash-preview-04-17","prompt_tokens":3252,"completion_tokens":89,"cache_read_tokens":0,"cache_write_tokens":0,"response_id":"chatcmpl-60c38624-e551-49f6-bb85-d01d21061eae"}]},"args":{"final_thought":"","task_completed":null,"outputs":{},"thought":""},"timeout":120}]
kooder-app       | emitting event "oh_event" to room:962ac423218a4569a633a46ddf7e8f91 [/]
kooder-app       | INFO:socketio.server:emitting event "oh_event" to room:962ac423218a4569a633a46ddf7e8f91 [/]
kooder-app       | 23TaimigpziwAGn7AAAA: Sending packet MESSAGE data 2["oh_event",{"id":70,"timestamp":"2025-04-29T12:41:20.884475","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"finished"}}]
kooder-app       | INFO:engineio.server:23TaimigpziwAGn7AAAA: Sending packet MESSAGE data 2["oh_event",{"id":70,"timestamp":"2025-04-29T12:41:20.884475","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"finished"}}]
kooder-app       | 12:41:22 - openhands:INFO: stream.py:39 - session_exists called with sid=962ac423218a4569a633a46ddf7e8f91, user_id=aa756de0-2da6-410c-88bb-b8df870b26c5
kooder-app       | 12:41:22 - openhands:INFO: stream.py:41 - Computed conversation directory: users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/962ac423218a4569a633a46ddf7e8f91/
kooder-app       | 12:41:22 - openhands:INFO: stream.py:43 - Calling file_store.list to check session directory existence...
kooder-app       | 12:41:22 - openhands:INFO: stream.py:45 - file_store.list completed successfully, session exists
kooder-app       | 12:41:22 - openhands:INFO: stream.py:88 - Initializing EventStream for sid=962ac423218a4569a633a46ddf7e8f91, user_id=aa756de0-2da6-410c-88bb-b8df870b26c5
kooder-app       | 12:41:22 - openhands:INFO: stream.py:110 - Retrieving events for session 962ac423218a4569a633a46ddf7e8f91 and user aa756de0-2da6-410c-88bb-b8df870b26c5
kooder-app       | INFO:     172.18.0.1:56484 - "GET /api/conversations/962ac423218a4569a633a46ddf7e8f91/list-files HTTP/1.1" 200 OK

