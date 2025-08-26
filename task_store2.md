Now I see the reop and its branches and when i select the repo and branch it always clone the defult brnach not what I selected.

YOu must to review the files and them create map for where is works and where is could stuck to be easier to figure out the source of the problem or not handled thing.

# Instructions:-
1. You have to review the files first and then decide which file needed for the task to be review.
2. Don't over engineering the solution I need you to use my exit files not create new files and I already have files do the same job, unless there is a new thing needs new file.
3. don't start to adjust files if there is any missing file related to the task and wait until i gave it to you.

# Backend logs:-
'''
13:38:17 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [8a331a85] GET / started
13:38:17 - openhands:WARNING: middleware.py:199 - [GET /] [Client: 172.18.0.1] Authorization header IS MISSING!
13:38:17 - openhands:WARNING: middleware.py:227 - [GET /] [Client: 172.18.0.1] No valid Authorization header found.
13:38:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [8a331a85] GET / completed
INFO:     172.18.0.1:56880 - "GET / HTTP/1.1" 200 OK
13:38:17 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [f632f5de] GET /kooder-1.png started
13:38:17 - openhands:WARNING: middleware.py:199 - [GET /kooder-1.png] [Client: 172.18.0.1] Authorization header IS MISSING!
13:38:17 - openhands:WARNING: middleware.py:227 - [GET /kooder-1.png] [Client: 172.18.0.1] No valid Authorization header found.
13:38:17 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [aac6d910] GET /locales/en/translation.json started
13:38:17 - openhands:WARNING: middleware.py:199 - [GET /locales/en/translation.json] [Client: 172.18.0.1] Authorization header IS MISSING!
13:38:17 - openhands:WARNING: middleware.py:227 - [GET /locales/en/translation.json] [Client: 172.18.0.1] No valid Authorization header found.
13:38:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [f632f5de] GET /kooder-1.png completed
INFO:     172.18.0.1:56896 - "GET /kooder-1.png HTTP/1.1" 200 OK
13:38:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [aac6d910] GET /locales/en/translation.json completed
INFO:     172.18.0.1:56898 - "GET /locales/en/translation.json HTTP/1.1" 200 OK
13:38:17 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [a99c6b5a] GET /api/options/config started
13:38:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [a99c6b5a] GET /api/options/config completed
INFO:     172.18.0.1:56902 - "GET /api/options/config HTTP/1.1" 200 OK
13:38:17 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [9b819809] GET /site.webmanifest started
13:38:17 - openhands:WARNING: middleware.py:199 - [GET /site.webmanifest] [Client: 172.18.0.1] Authorization header IS MISSING!
13:38:17 - openhands:WARNING: middleware.py:227 - [GET /site.webmanifest] [Client: 172.18.0.1] No valid Authorization header found.
13:38:17 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [9b819809] GET /site.webmanifest completed
INFO:     172.18.0.1:56912 - "GET /site.webmanifest HTTP/1.1" 200 OK
13:38:17 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [49dbbe92] GET /api/settings started
13:38:17 - openhands:WARNING: shared.py:297 - get_supabase called but global client is None. Attempting initialization...
13:38:17 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [957887dc] GET /api/github/installations started
13:38:17 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [c3a03ee2] GET /api/billing/credits started
13:38:18 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [c3a03ee2] GET /api/billing/credits completed
INFO:     172.18.0.1:56958 - "GET /api/billing/credits HTTP/1.1" 200 OK
13:38:19 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [49dbbe92] GET /api/settings completed
INFO:     172.18.0.1:56926 - "GET /api/settings HTTP/1.1" 200 OK
13:38:19 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [957887dc] GET /api/github/installations completed
INFO:     172.18.0.1:56942 - "GET /api/github/installations HTTP/1.1" 200 OK
13:38:41 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [8bce7a4c] GET /api/github/repositories started
13:38:43 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [8bce7a4c] GET /api/github/repositories completed
INFO:     172.18.0.1:40298 - "GET /api/github/repositories?sort=pushed&page=1&per_page=100&installation_id=82743434 HTTP/1.1" 200 OK
13:38:47 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [87a23d03] GET /api/github/repositories/Ahmed91235/kooder.dev/branches started
13:38:48 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [293c4c2e] GET /api/github/search/repositories started
13:38:48 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [87a23d03] GET /api/github/repositories/Ahmed91235/kooder.dev/branches completed
INFO:     172.18.0.1:54940 - "GET /api/github/repositories/Ahmed91235/kooder.dev/branches?installation_id=82743434 HTTP/1.1" 200 OK
13:38:48 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [293c4c2e] GET /api/github/search/repositories completed
INFO:     172.18.0.1:54946 - "GET /api/github/search/repositories?query=ahmed91235%2Fkooder.dev&per_page=3&installation_id=82743434 HTTP/1.1" 200 OK
13:39:21 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [ad973517] POST /api/conversations started
13:39:21 - openhands:INFO: manage_conversations.py:267 - Initializing new conversation for user aa756de0-2da6-410c-88bb-b8df870b26c5 with repository: Ahmed91235/kooder.dev
13:39:21 - openhands:INFO: manage_conversations.py:83 - Creating conversation
13:39:21 - openhands:INFO: manage_conversations.py:103 - Getting GitHub App installation token for repository: Ahmed91235/kooder.dev
13:39:21 - openhands:INFO: manage_conversations.py:115 - Found installation ID: 82743434 for user aa756de0-2da6-410c-88bb-b8df870b26c5
13:39:22 - openhands:INFO: manage_conversations.py:122 - Successfully obtained GitHub App installation token for installation 82743434
13:39:22 - openhands:INFO: manage_conversations.py:139 - GitHub App installation token added to provider tokens
13:39:22 - openhands:INFO: manage_conversations.py:174 - CREATE | sid=ee95f4c19f4c402d8f146437d86c2caa user_id=aa756de0-2da6-410c-88bb-b8df870b26c5
13:39:22 - openhands:INFO: manage_conversations.py:179 - New conversation ID: ee95f4c19f4c402d8f146437d86c2caa
13:39:22 - openhands:INFO: manage_conversations.py:188 - Saving metadata for conversation ee95f4c19f4c402d8f146437d86c2caa
13:39:22 - openhands:INFO: manage_conversations.py:201 - Starting agent loop for conversation ee95f4c19f4c402d8f146437d86c2caa
13:39:22 - openhands:INFO: standalone_conversation_manager.py:498 - 🔍plan_debugging: is_agent_loop_running check. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5, Result: False
13:39:22 - openhands:INFO: standalone_conversation_manager.py:525 - 🔍plan_debugging: maybe_start_agent_loop called. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5, Agent loop running: False, Has initial message: True
13:39:22 - openhands:INFO: standalone_conversation_manager.py:498 - 🔍plan_debugging: is_agent_loop_running check. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5, Result: False
13:39:22 - openhands:INFO: standalone_conversation_manager.py:537 - 🔍plan_debugging: Agent loop NOT running for SID ee95f4c19f4c402d8f146437d86c2caa. Creating new session.
13:39:22 - openhands:INFO: session.py:61 - 🔍plan_debugging: Session.__init__ called. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5
13:39:22 - openhands:INFO: agent_session.py:97 - 🔍plan_debugging: AgentSession.__init__ called. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5
13:39:22 - openhands:INFO: session.py:76 - 🔍plan_debugging: Created AgentSession for SID ee95f4c19f4c402d8f146437d86c2caa
13:39:22 - openhands:INFO: stream.py:440 - Subscribed server/server-KooderAgent to event stream for sid=ee95f4c19f4c402d8f146437d86c2caa, agent=KooderAgent
13:39:22 - openhands:INFO: standalone_conversation_manager.py:594 - 🔍plan_debugging: Created new Session and stored in _local_agent_loops_by_sid. SID: ee95f4c19f4c402d8f146437d86c2caa, Total sessions: 1
13:39:22 - openhands:INFO: standalone_conversation_manager.py:602 - 🔍plan_debugging: About to call session.initialize_agent. SID: ee95f4c19f4c402d8f146437d86c2caa, Session object ID: 125041807690112
13:39:22 - openhands:INFO: stream.py:440 - Subscribed server/updated_at_callback_id to event stream for sid=ee95f4c19f4c402d8f146437d86c2caa, agent=KooderAgent
13:39:22 - openhands:INFO: manage_conversations.py:228 - Finished initializing conversation ee95f4c19f4c402d8f146437d86c2caa
13:39:22 - openhands:INFO: session.py:128 - 🔍plan_debugging: Session.initialize_agent called. SID: ee95f4c19f4c402d8f146437d86c2caa, Has initial message: True
13:39:22 - openhands:INFO: stream.py:483 - 🔍plan_debugging: Adding AgentStateChangedObservation id=0 from ENVIRONMENT to stream for agent KooderAgent
13:39:22 - openhands:INFO: stream.py:503 - 🔍plan_debugging: Writing AgentStateChangedObservation with id=0 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/ee95f4c19f4c402d8f146437d86c2caa/KooderAgent/events/0.json
13:39:22 - openhands:INFO: stream.py:509 - 🔍plan_debugging: Successfully wrote AgentStateChangedObservation to storage
13:39:22 - openhands:INFO: llm_factory.py:79 - User aa756de0-2da6-410c-88bb-b8df870b26c5 paid status check: balance=$0.0, is_paid=False (minimum=$0.50)
13:39:22 - openhands:INFO: llm_factory.py:115 - User aa756de0-2da6-410c-88bb-b8df870b26c5 is free - using user-provided configurations
emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
INFO:socketio.server:emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
13:39:22 - openhands:INFO: middleware.py:353 - 🔍 REQUEST_TRACKING: [ad973517] POST /api/conversations completed
INFO:     172.18.0.1:40974 - "POST /api/conversations HTTP/1.1" 200 OK
13:39:22 - openhands:WARNING: llm_factory.py:281 - No API key provided for provider 'anthropic'
13:39:22 - openhands:WARNING: llm_factory.py:248 - Failed to create LLM config for agent 'CodeSeekerAgent' - missing API key for provider 'anthropic'
13:39:22 - openhands:INFO: session.py:186 - Loaded LLM configurations for user aa756de0-2da6-410c-88bb-b8df870b26c5: agents=['KooderAgent', 'ExecutorAgent', 'Designer', 'GeneralExecutorAgent', 'CodeSeekerAgent']
13:39:22 - openhands:INFO: metrics.py:69 - 🔍Debug agent_metrics: Created Metrics instance for agent: , model: gpt-5
13:39:22 - openhands:INFO: metrics.py:69 - 🔍Debug agent_metrics: Created Metrics instance for agent: , model: gpt-5
13:39:22 - openhands:INFO: session.py:256 - Enabled two condensers: type='pipeline' condensers=[ConversationWindowCondenserConfig(type='conversation_window'), LLMSummarizingCondenserConfig(type='llm', llm_config=LLMConfig(model='gpt-5', api_key='******'('**********'), base_url=None, api_version=None, aws_access_key_id='******', aws_secret_access_key='******', aws_region_name=None, openrouter_site_url='https://docs.all-hands.dev/', openrouter_app_name='OpenHands', num_retries=4, retry_multiplier=2, retry_min_wait=5, retry_max_wait=30, timeout=None, max_message_chars=100000, temperature=1.0, top_p=1.0, custom_llm_provider=None, max_input_tokens=400000, max_output_tokens=128000, input_cost_per_token=None, output_cost_per_token=None, ollama_base_url=None, drop_params=True, modify_params=True, disable_vision=None, caching_prompt=True, log_completions=False, log_completions_folder='/app/logs/completions', custom_tokenizer=None, native_tool_calling=None, reasoning_effort='high', verbosity=None, seed=None), keep_first=3, max_size=80, max_event_length=10000)] and type='pipeline' condensers=[ConversationWindowCondenserConfig(type='conversation_window'), BrowserOutputCondenserConfig(type='browser_output_masking', attention_window=2), LLMSummarizingCondenserConfig(type='llm', llm_config=LLMConfig(model='gpt-5', api_key='******'('**********'), base_url=None, api_version=None, aws_access_key_id='******', aws_secret_access_key='******', aws_region_name=None, openrouter_site_url='https://docs.all-hands.dev/', openrouter_app_name='OpenHands', num_retries=4, retry_multiplier=2, retry_min_wait=5, retry_max_wait=30, timeout=None, max_message_chars=100000, temperature=1.0, top_p=1.0, custom_llm_provider=None, max_input_tokens=400000, max_output_tokens=128000, input_cost_per_token=None, output_cost_per_token=None, ollama_base_url=None, drop_params=True, modify_params=True, disable_vision=None, caching_prompt=True, log_completions=False, log_completions_folder='/app/logs/completions', custom_tokenizer=None, native_tool_calling=None, reasoning_effort='high', verbosity=None, seed=None), keep_first=4, max_size=80, max_event_length=10000)]
13:39:22 - openhands:INFO: kooder_agent.py:72 - Model 'gpt-5' using system prompt: gpt_system_prompt.j2
13:39:22 - openhands:INFO: metrics.py:69 - 🔍Debug agent_metrics: Created Metrics instance for agent: , model: gpt-5
13:39:22 - openhands:INFO: metrics.py:69 - 🔍Debug agent_metrics: Created Metrics instance for agent: , model: gpt-5
13:39:22 - openhands:INFO: session.py:278 - 🔍plan_debugging: About to call agent_session.start for SID ee95f4c19f4c402d8f146437d86c2caa
13:39:22 - openhands:INFO: agent_session.py:232 - 🔍plan_debugging: AgentSession.start() called. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5, Controllers exist - Planner: False, Executor: False, Runtime: False
13:39:23 - openhands:INFO: stream.py:440 - Subscribed runtime/runtime-KooderAgent to event stream for sid=ee95f4c19f4c402d8f146437d86c2caa, agent=KooderAgent
13:39:23 - openhands:INFO: base.py:131 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
13:39:23 - openhands:INFO: metrics.py:69 - 🔍Debug agent_metrics: Created Metrics instance for agent: , model: draft_editor:gemini/gemini-2.5-flash-lite-preview-06-17
13:39:23 - openhands:INFO: docker_runtime.py:157 - [runtime ee95f4c19f4c402d8f146437d86c2caa] Starting runtime with image: ghcr.io/all-hands-ai/runtime:oh_v0.31.0_4yo9x30a6bj4ck4j_nmrbirm0sww6e9qk
emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
INFO:socketio.server:emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
13:39:23 - openhands:INFO: middleware.py:345 - 🔍 REQUEST_TRACKING: [eccb8dd1] GET /api/conversations/ee95f4c19f4c402d8f146437d86c2caa started
13:39:23 - openhands:WARNING: docker_runtime.py:245 - [runtime ee95f4c19f4c402d8f146437d86c2caa] Using host network mode. If you are using MacOS, please make sure you have the latest version of Docker Desktop and enabled host network feature: https://docs.docker.com/network/drivers/host/#docker-desktop
13:39:23 - openhands:INFO: stream.py:440 - Subscribed runtime/runtime-KooderAgent to event stream for sid=ee95f4c19f4c402d8f146437d86c2caa, agent=KooderAgent
13:39:23 - openhands:INFO: base.py:131 - Runtime subscribed to event stream for agent: KooderAgent with callback_id: runtime-KooderAgent
13:39:23 - openhands:INFO: metrics.py:69 - 🔍Debug agent_metrics: Created Metrics instance for agent: , model: draft_editor:gemini/gemini-2.5-flash-lite-preview-06-17
emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
INFO:socketio.server:emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
Zz1V1wyPHn1QKvmmAAAA: Sending packet OPEN data {'sid': 'Zz1V1wyPHn1QKvmmAAAA', 'upgrades': [], 'pingTimeout': 25000, 'pingInterval': 15000, 'maxPayload': 1000000}
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Sending packet OPEN data {'sid': 'Zz1V1wyPHn1QKvmmAAAA', 'upgrades': [], 'pingTimeout': 25000, 'pingInterval': 15000, 'maxPayload': 1000000}
aioredis backend initialized.
INFO:socketio.server:aioredis backend initialized.
Zz1V1wyPHn1QKvmmAAAA: Received request to upgrade to websocket
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Received request to upgrade to websocket
INFO:     172.18.0.1:40980 - "WebSocket /socket.io/?latest_event_id=-1&conversation_id=ee95f4c19f4c402d8f146437d86c2caa&user_id=aa756de0-2da6-410c-88bb-b8df870b26c5&EIO=4&transport=websocket" [accepted]
Zz1V1wyPHn1QKvmmAAAA: Upgrade to websocket successful
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Upgrade to websocket successful
INFO:     connection open
Zz1V1wyPHn1QKvmmAAAA: Received packet MESSAGE data 0
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Received packet MESSAGE data 0
13:39:23 - openhands:INFO: listen_socket.py:39 - 🔍plan_debugging: WebSocket connect event. Connection ID: vdQimEFxgeOM90HzAAAB, Query string: latest_event_id=-1&conversation_id=ee95f4c19f4c402d8f146437d86c2caa&user_id=aa756de0-2da6-410c-88bb-
13:39:23 - openhands:INFO: listen_socket.py:52 - 🔍plan_debugging: WebSocket connect for conversation ee95f4c19f4c402d8f146437d86c2caa, Connection ID: vdQimEFxgeOM90HzAAAB
13:39:23 - openhands:INFO: listen_socket.py:124 - 🔍plan_debugging: About to join conversation. Conversation ID: ee95f4c19f4c402d8f146437d86c2caa, Connection ID: vdQimEFxgeOM90HzAAAB, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5
13:39:23 - openhands:INFO: listen_socket.py:129 - 🐬verify_fixes: WebSocket connection vdQimEFxgeOM90HzAAAB attempting to join conversation ee95f4c19f4c402d8f146437d86c2caa
13:39:23 - openhands:INFO: standalone_conversation_manager.py:175 - 🔍plan_debugging: join_conversation called. SID: ee95f4c19f4c402d8f146437d86c2caa, Connection ID: vdQimEFxgeOM90HzAAAB, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5
vdQimEFxgeOM90HzAAAB is entering room room:ee95f4c19f4c402d8f146437d86c2caa [/]
INFO:socketio.server:vdQimEFxgeOM90HzAAAB is entering room room:ee95f4c19f4c402d8f146437d86c2caa [/]
13:39:23 - openhands:INFO: standalone_conversation_manager.py:221 - 🔍plan_debugging: About to call maybe_start_agent_loop. SID: ee95f4c19f4c402d8f146437d86c2caa, Existing session: True
13:39:23 - openhands:INFO: standalone_conversation_manager.py:498 - 🔍plan_debugging: is_agent_loop_running check. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5, Result: True
13:39:23 - openhands:INFO: standalone_conversation_manager.py:525 - 🔍plan_debugging: maybe_start_agent_loop called. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5, Agent loop running: True, Has initial message: False
13:39:23 - openhands:INFO: standalone_conversation_manager.py:498 - 🔍plan_debugging: is_agent_loop_running check. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5, Result: True
13:39:23 - openhands:INFO: standalone_conversation_manager.py:634 - 🔍plan_debugging: Agent loop ALREADY running for SID ee95f4c19f4c402d8f146437d86c2caa. Reusing existing session.
13:39:23 - openhands:INFO: listen_socket.py:139 - 🐬verify_fixes: ✅ WebSocket vdQimEFxgeOM90HzAAAB successfully joined conversation ee95f4c19f4c402d8f146437d86c2caa
emitting event "oh_event" to vdQimEFxgeOM90HzAAAB [/]
INFO:socketio.server:emitting event "oh_event" to vdQimEFxgeOM90HzAAAB [/]
Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 2["oh_event",{"id":0,"timestamp":"2025-08-26T13:39:22.375480","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 2["oh_event",{"id":0,"timestamp":"2025-08-26T13:39:22.375480","source":"environment","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"loading","reason":""}}]
Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 0{"sid":"vdQimEFxgeOM90HzAAAB"}
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 0{"sid":"vdQimEFxgeOM90HzAAAB"}
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 0{"sid":"vdQimEFxgeOM90HzAAAB"}
13:39:37 - openhands:INFO: standalone_conversation_manager.py:498 - 🔍plan_debugging: is_agent_loop_running check. SID: ee95f4c19f4c402d8f146437d86c2caa, User ID: aa756de0-2da6-410c-88bb-b8df870b26c5, Result: True
13:39:37 - openhands:INFO: middleware.py:373 - 🔍 REQUEST_TRACKING: [eccb8dd1] GET /api/conversations/ee95f4c19f4c402d8f146437d86c2caa completed
INFO:     172.18.0.1:40978 - "GET /api/conversations/ee95f4c19f4c402d8f146437d86c2caa HTTP/1.1" 200 OK
Zz1V1wyPHn1QKvmmAAAA: Sending packet PING data None
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Sending packet PING data None
Zz1V1wyPHn1QKvmmAAAA: Received packet PONG data 
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Received packet PONG data 
emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
13:39:38 - openhands:INFO: base.py:481 - [runtime ee95f4c19f4c402d8f146437d86c2caa] Cloning repo: Ahmed91235/kooder.dev
INFO:socketio.server:emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":" ","message":""}]
emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
INFO:socketio.server:emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":"STATUS$SETTING_UP_WORKSPACE","message":"Setting up workspace..."}]
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":"STATUS$SETTING_UP_WORKSPACE","message":"Setting up workspace..."}]
emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
INFO:socketio.server:emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":"STATUS$SETTING_UP_WORKSPACE","message":"Setting up workspace..."}]
INFO:engineio.server:Zz1V1wyPHn1QKvmmAAAA: Sending packet MESSAGE data 2["oh_event",{"status_update":true,"type":"info","id":"STATUS$SETTING_UP_WORKSPACE","message":"Setting up workspace..."}]
13:39:47 - openhands:INFO: agent_session.py:302 - [Performance] Runtime initialization finished in 24.501 seconds
13:39:47 - openhands:INFO: action_execution_client.py:460 - [runtime ee95f4c19f4c402d8f146437d86c2caa] Updated MCP config: [MCPSSEServerConfig(url='http://host.docker.internal:35374/sse', api_key='******')]
13:39:47 - openhands:INFO: utils.py:52 - Initializing MCP agent for url='http://host.docker.internal:35374/sse' api_key='******' with SSE connection...
13:39:47 - openhands:ERROR: client.py:64 - Error connecting to http://host.docker.internal:35374/sse: 1 validation error for ListToolsResult
tools
  Field required [type=missing, input_value={}, input_type=dict]
    For further information visit https://errors.pydantic.dev/2.11/v/missing
13:39:47 - openhands:INFO: client.py:117 - Disconnected from MCP server
13:39:47 - openhands:ERROR: utils.py:63 - Failed to connect to url='http://host.docker.internal:35374/sse' api_key='******': 1 validation error for ListToolsResult
tools
  Field required [type=missing, input_value={}, input_type=dict]
    For further information visit https://errors.pydantic.dev/2.11/v/missing
13:39:47 - openhands:INFO: utils.py:173 - Loaded 0 MCP tools: []
13:39:47 - openhands:INFO: agent.py:162 - Setting 0 MCP tools for agent KooderAgent: []
13:39:47 - openhands:INFO: agent.py:174 - Tools updated for agent KooderAgent, total 12: ['DesignAssistant', 'For_Executor', 'For_User', 'Finish', 'run_apps', 'codebase_discovery', 'request_condensation', 'str_replace_editor', 'execute_bash', 'task_tracker', 'browser', 'web_read']
13:39:47 - openhands:INFO: state.py:146 - No state file found for session ee95f4c19f4c402d8f146437d86c2caa. A new state will be created.
13:39:47 - openhands:INFO: agent_session.py:620 - No global state file found for session ee95f4c19f4c402d8f146437d86c2caa. KooderAgent will start with a fresh state.
13:39:47 - openhands:INFO: stream.py:440 - Subscribed memory/memory-KooderAgent to event stream for sid=ee95f4c19f4c402d8f146437d86c2caa, agent=KooderAgent
13:39:47 - openhands:INFO: memory.py:67 - Memory subscribed to event stream for agent: KooderAgent with callback_id: memory-KooderAgent
13:39:47 - openhands:INFO: base.py:524 - [runtime ee95f4c19f4c402d8f146437d86c2caa] Selected repo: Ahmed91235/kooder.dev, loading microagents from /workspace/kooder.dev/.openhands/microagents (inside runtime)
13:39:47 - openhands:INFO: agent_session.py:547 - 🔍plan_debugging: _create_controller called. Agent: KooderAgent, Controller ID suffix: KooderAgent, Event stream agent: KooderAgent, Initial state exists: False
13:39:47 - openhands:INFO: agent_controller.py:157 - 🔍plan_debugging: CONTROLLER INSTANCE CREATED - Instance ID: 52466782, Controller ID: ee95f4c19f4c402d8f146437d86c2caa-KooderAgent, Agent: KooderAgent
13:39:47 - openhands:INFO: agent_controller.py:163 - 🔍plan_debugging: AgentController.__init__ called. Controller ID: ee95f4c19f4c402d8f146437d86c2caa-KooderAgent, Agent: KooderAgent, Is delegate: False, Session: ee95f4c19f4c402d8f146437d86c2caa-KooderAgent, Event stream SID: ee95f4c19f4c402d8f146437d86c2caa
13:39:47 - openhands:INFO: agent_controller.py:190 - 🔍 DELEGATION_DEBUG: Initializing AgentController ee95f4c19f4c402d8f146437d86c2caa-KooderAgent for agent KooderAgent. Is delegate: False, Other agent streams available: []
13:39:47 - openhands:INFO: stream.py:440 - Subscribed agent_controller/ee95f4c19f4c402d8f146437d86c2caa-KooderAgent to event stream for sid=ee95f4c19f4c402d8f146437d86c2caa, agent=KooderAgent
13:39:47 - openhands:INFO: agent_controller.py:205 - 🔍 DELEGATION_DEBUG: AgentController ee95f4c19f4c402d8f146437d86c2caa-KooderAgent for agent KooderAgent subscribed to its event stream KooderAgent
13:39:47 - openhands:INFO: metrics.py:69 - 🔍Debug agent_metrics: Created Metrics instance for agent: , model: default
13:39:47 - openhands:INFO: metrics.py:69 - 🔍Debug agent_metrics: Created Metrics instance for agent: , model: default
13:39:47 - openhands:INFO: base.py:555 - [runtime ee95f4c19f4c402d8f146437d86c2caa] Found 2 files in microagents directory.
13:39:47 - openhands:INFO: base.py:577 - [runtime ee95f4c19f4c402d8f146437d86c2caa] Loaded 1 repo agents, 1 knowledge agents, and 0 task agents
13:39:47 - openhands:INFO: memory.py:244 - Loading user workspace microagents: ['repo', 'default']
13:39:47 - openhands:INFO: agent_session.py:606 - Created memory instance listening to event streams for agents: ['KooderAgent']
13:39:47 - openhands:INFO: stream.py:483 - 🔍plan_debugging: Adding SystemMessageAction id=1 from AGENT to stream for agent KooderAgent
13:39:47 - openhands:INFO: stream.py:503 - 🔍plan_debugging: Writing SystemMessageAction with id=1 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/ee95f4c19f4c402d8f146437d86c2caa/KooderAgent/events/1.json
13:39:47 - openhands:INFO: stream.py:509 - 🔍plan_debugging: Successfully wrote SystemMessageAction to storage
13:39:47 - openhands:INFO: agent_session.py:576 - 🔍plan_debugging: Created controller ee95f4c19f4c402d8f146437d86c2caa-KooderAgent for agent KooderAgent. Event stream: KooderAgent
13:39:47 - openhands:INFO: agent_session.py:580 - Created controller (ee95f4c19f4c402d8f146437d86c2caa-KooderAgent) for agent: KooderAgent using its event stream (agent: KooderAgent)
emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86c2caa [/]
INFO:socketio.server:emitting event "oh_event" to room:ee95f4c19f4c402d8f146437d86
'''
# Console logs:-
'''
Selected branch: dependabot/github_actions/actions/download-artifact-5
'''

# Backend
## openhands\server\session\session.py:-
'''
import asyncio
import time
from copy import deepcopy
from logging import LoggerAdapter

import socketio

from openhands.controller.agent import Agent
from openhands.core.config import AppConfig, MCPConfig
from openhands.core.config.condenser_config import (
    BrowserOutputCondenserConfig,
    CondenserPipelineConfig,
    ConversationWindowCondenserConfig,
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
from openhands.server.llm_factory import LLMFactory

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
        
        # Configure settings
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
        self.config.mcp = settings.mcp_config or MCPConfig()
        max_iterations = settings.max_iterations or self.config.max_iterations

        # ========== NEW SECTION: Dynamic LLM Configuration ==========
        # Get appropriate LLM configurations based on user type
        try:
            # Force user config can be controlled via environment variable for testing
            import os
            force_user_config = os.getenv('FORCE_USER_LLM_CONFIG', 'false').lower() == 'true'
            
            # Get LLM configurations from factory
            llm_configs = await LLMFactory.get_llm_configs_for_session(
                user_id=self.user_id,
                config=self.config,
                force_user_config=force_user_config
            )
            
            logger.info(
                f"Loaded LLM configurations for user {self.user_id}: "
                f"agents={list(llm_configs.keys())}"
            )
            
        except Exception as e:
            logger.error(f"Failed to load LLM configurations: {e}", exc_info=True)
            # Fallback to default configuration
            default_llm_config = self.config.get_llm_config()
            llm_configs = {
                "KooderAgent": default_llm_config,
                "ExecutorAgent": default_llm_config,
                "Designer": default_llm_config,
                "GeneralExecutorAgent": default_llm_config,
            }
        
        # Create LLM instances from configurations
        planner_llm = LLM(
            config=llm_configs.get("KooderAgent", self.config.get_llm_config()),
            retry_listener=self._notify_on_llm_retry,
            agent_name="KooderAgent",
        )
        
        executor_llm = LLM(
            config=llm_configs.get("ExecutorAgent", self.config.get_llm_config()),
            retry_listener=self._notify_on_llm_retry,
            agent_name="ExecutorAgent",
        )
        
        # Store additional LLM configs for other agents (Designer, General_Executor)
        # These will be used when delegating to these agents
        self.config.llms["Designer"] = llm_configs.get("Designer", self.config.get_llm_config())
        self.config.llms["GeneralExecutorAgent"] = llm_configs.get("GeneralExecutorAgent", self.config.get_llm_config())
        # Add this to ensure CodeSeekerAgent uses the same as GeneralExecutorAgent
        self.config.llms["CodeSeekerAgent"] = llm_configs.get(
            "CodeSeekerAgent", 
            llm_configs.get("GeneralExecutorAgent", self.config.get_llm_config())
        )
        
        # Agent configurations (rest remains the same)
        planner_agent_config = self.config.get_agent_config("KooderAgent")
        executor_agent_config = self.config.get_agent_config("ExecutorAgent")

        # Default condenser chains three condensers together:
            # 1. a conversation window condenser that handles explicit
            # condensation requests,
            # 2. a condenser that limits the total size of browser observations,
            # and
            # 3. a condenser that limits the size of the view given to the LLM.
            # The order matters: with the browser output first, the summarizer
            # will only see the most recent browser output, which should keep
            # the summarization cost down.
        planner_condenser_config = CondenserPipelineConfig(
                condensers=[
                    ConversationWindowCondenserConfig(),
                    BrowserOutputCondenserConfig(attention_window=2),
                    LLMSummarizingCondenserConfig(            
            llm_config=planner_llm.config, keep_first=4, max_size=80
                    ),
                ]
            )
        executor_condenser_config = CondenserPipelineConfig(
                condensers=[
                    ConversationWindowCondenserConfig(),
                    # BrowserOutputCondenserConfig(attention_window=2),
                    LLMSummarizingCondenserConfig(            
            llm_config=executor_llm.config, keep_first=3, max_size=80
                    ),
                ]
            )
        self.logger.info(f'Enabled two condensers: {executor_condenser_config} and {planner_condenser_config}')
        planner_agent_config.condenser = planner_condenser_config
        executor_agent_config.condenser = executor_condenser_config

        # Instantiate Agents
        try:
            planner_agent_instance = Agent.get_cls("KooderAgent")(planner_llm, planner_agent_config)
            executor_agent_instance = Agent.get_cls("ExecutorAgent")(executor_llm, executor_agent_config)
        except Exception as e:
            self.logger.error(f"Failed to instantiate agents: {e}", exc_info=True)
            await self.send_error(f"Failed to create agents: {e.__class__.__name__}")
            return
        
        # Handle git provider tokens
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
            # ========== MODIFIED: Pass LLM configs to agent session ==========
            # Create agent_to_llm_config mapping for all agents
            agent_to_llm_config = {}
            for agent_name, llm_config in llm_configs.items():
                agent_to_llm_config[agent_name] = llm_config
            
            await self.agent_session.start(
                runtime_name=self.config.runtime,
                config=self.config,
                planner_agent=planner_agent_instance,
                executor_agent=executor_agent_instance,
                max_iterations=max_iterations,
                max_budget_per_task=self.config.max_budget_per_task,
                agent_to_llm_config=agent_to_llm_config,  # Pass the dynamic configs
                agent_configs=self.config.get_agent_configs(),
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
                initial_message=initial_message,
            )
            # ========== END MODIFIED ==========
            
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
        if isinstance(event, NullAction):
            return
        if isinstance(event, NullObservation):
            return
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

    def _get_active_inter_agent_delegate_stream(self) -> EventStream | None:
        """
        Check if there's an active inter-agent delegation (DelegateToExistingAgentAction).
        Returns the delegate's stream if active, None otherwise.
        """
        # Check if Planner is waiting on Executor
        planner = self.agent_session.planner_controller
        if planner and getattr(planner, '_waiting_on_delegate', False):
            # Executor should be handling the task
            if self.agent_session.executor_event_stream:
                return self.agent_session.executor_event_stream
        
        # Check if Executor is actively working on a delegated task
        executor = self.agent_session.executor_controller
        if executor and executor.state:
            if executor.state.delegated_by_agent_name == "KooderAgent":
                return self.agent_session.executor_event_stream
        
        return None

    def _determine_target_event_stream(self) -> EventStream:
        """
        Determine which event stream should receive user events.
        """
        # Check for active inter-agent delegation
        delegate_stream = self._get_active_inter_agent_delegate_stream()
        if delegate_stream:
            logger.info(f"🔍 event_routing: Routing to delegate: {delegate_stream.agent_name}")
            return delegate_stream
        
        # Default to planner stream
        logger.info("🔍 event_routing: Routing to planner (default)")
        return self.agent_session.planner_event_stream

    def _get_controller_for_stream(self, stream: EventStream):
        """Get the controller associated with a given event stream."""
        if stream == self.agent_session.planner_event_stream:
            return self.agent_session.planner_controller
        elif stream == self.agent_session.executor_event_stream:
            return self.agent_session.executor_controller
        return None

    async def dispatch(self, data: dict):
        """Route user messages to the appropriate agent stream."""
        logger.info(f"🔍 Session.dispatch: type={data.get('type', 'unknown')}")
        
        # Determine target stream ONCE at the beginning
        target_stream = self._determine_target_event_stream()
        
        # Handle special message types
        if data.get("type") == "api_values_response":
            api_values_resp = APIValuesResponseAction(
                message_id=str(data.get("messageId")),
                values=data.get("values", {})
            )
            target_stream.add_event(api_values_resp, EventSource.USER)
            return
        
        if data.get("type") == "plan_response":
            plan_resp = PlanResponseAction(
                message_id=str(data.get("messageId")),
                response_type=data.get("response"),
                feedback=data.get("feedback", "")
            )
            target_stream.add_event(plan_resp, EventSource.USER)
            return
        
        # Parse regular events
        event = event_from_dict(data.copy())
        
        # Validate images if needed
        if isinstance(event, MessageAction) and event.image_urls:
            controller = self._get_controller_for_stream(target_stream)
            if controller:
                if controller.agent.llm.config.disable_vision:
                    await self.send_error('Support for images is disabled for this model.')
                    return
                if not controller.agent.llm.vision_is_active():
                    await self.send_error('Model does not support image upload.')
                    return
            else:
                await self.send_error('Agent controller not ready.')
                return
        
        # Route to target stream
        target_stream.add_event(event, EventSource.USER)
        logger.info(f"🔍 event_routing: Routed to {target_stream.agent_name}")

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
from openhands.mcp import add_mcp_tools_to_agent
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

            # NOTE: this needs to happen before controller is created
            # so MCP tools can be included into the SystemMessageAction
            if self.runtime and runtime_connected:
                await add_mcp_tools_to_agent(planner_agent, self.runtime, config.mcp)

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
                                
                # Wait for memory and planner controller only
                t_gather_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Waiting for memory and planner controller to complete...")
                
                # Wait for memory and planner controller
                created_memory, created_planner_controller = await asyncio.gather(
                    memory_creation_task,
                    planner_controller_task,
                )
                
                controllers_duration = time.perf_counter() - t_controllers_start
                

                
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

            else: # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.logger.warning(
                    'Runtime did not connect. Controllers and Memory will not be initialized.'
                )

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
                and bool(self.memory)
            )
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
## openhands\integrations\github\github_service.py:-
'''
# FILE STATUS: COMPLETE (P1)
# Path: openhands/integrations/github/github_service.py
# Action: REPLACE

import os
import time
from typing import Any

import httpx
import jwt  # PyJWT
from pydantic import SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.integrations.service_types import (
    AuthenticationError,
    GitService,
    Repository,
    SuggestedTask,
    TaskType,
    UnknownException,
    User,
)
from openhands.utils.import_utils import get_impl

class GitHubService(GitService):
    BASE_URL = 'https://api.github.com'

    def __init__(
        self,
        user_id: str,
        external_auth_id: str | None = None,
        external_auth_token: SecretStr | None = None,
        token: SecretStr | None = None,  # unused in P1 (no user token)
        external_token_manager: bool = False,
    ):
        self.user_id = user_id
        # App credentials from env
        self.app_id = os.getenv("GITHUB_APP_ID")
        self.app_pk_pem = os.getenv("GITHUB_APP_PRIVATE_KEY")  # PEM string; may contain \n
        if not self.app_id or not self.app_pk_pem:
            raise RuntimeError("GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY are required for P1")

    # ──────────────────────────────────────────────────────────────────────
    # App auth helpers
    # ──────────────────────────────────────────────────────────────────────
    def _get_app_jwt(self) -> str:
        try:
            now = int(time.time())
            payload = {
                "iat": now - 60,
                "exp": now + (9 * 60),
                "iss": int(self.app_id),
            }
            pk = self.app_pk_pem.replace("\\n", "\n")
            token = jwt.encode(payload, pk, algorithm="RS256")
            return token if isinstance(token, str) else token.decode("utf-8")
        except Exception as e:
            logger.error(f"Failed to build GitHub App JWT: {e}", exc_info=True)
            raise AuthenticationError("GitHub App JWT build failed")

    async def _get_installation_token(self, installation_id: int) -> str:
        app_jwt = self._get_app_jwt()
        url = f"{self.BASE_URL}/app/installations/{installation_id}/access_tokens"
        try:
            async with httpx.AsyncClient() as client:
                r = await client.post(
                    url,
                    headers={
                        "Authorization": f"Bearer {app_jwt}",
                        "Accept": "application/vnd.github+json",
                    },
                )
                r.raise_for_status()
                data = r.json()
                return data["token"]
        except httpx.HTTPStatusError as e:
            logger.error(f"Failed to get installation token (id={installation_id}): {e.response.text}")
            raise AuthenticationError("Invalid GitHub App credentials or installation revoked")
        except Exception as e:
            logger.error(f"Error getting installation token: {e}", exc_info=True)
            raise UnknownException("Unknown error getting installation token")

    async def _headers_for_installation(self, installation_id: int) -> dict[str, str]:
        token = await self._get_installation_token(installation_id)
        return {
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
        }

    # ──────────────────────────────────────────────────────────────────────
    # GitService API (P1)
    # ──────────────────────────────────────────────────────────────────────
    async def get_user(self) -> User:
        # Not used in P1 (no user token). Return minimal stub so callers don't crash.
        return User(id=0, login="", avatar_url="", company=None, name=None, email=None)

    async def get_repositories(
        self, page: int, per_page: int, sort: str, installation_id: int | None
    ) -> list[Repository]:
        if not installation_id:
            raise AuthenticationError("installation_id is required")

        params = {"page": str(page), "per_page": str(per_page)}
        url = f"{self.BASE_URL}/installation/repositories"

        try:
            async with httpx.AsyncClient() as client:
                headers = await self._headers_for_installation(installation_id)
                r = await client.get(url, headers=headers, params=params)
                r.raise_for_status()
                data = r.json() or {}
                repos_json = data.get("repositories", [])

                # no 'Link' pagination header via this payload; GitHub embeds next via standard headers
                next_link = r.headers.get("Link", "")

                return [
                    Repository(
                        id=repo.get("id"),
                        full_name=repo.get("full_name"),
                        stargazers_count=repo.get("stargazers_count"),
                        link_header=next_link,
                    )
                    for repo in repos_json
                ]
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 401:
                raise AuthenticationError("Installation token rejected")
            logger.warning(f"Status error on GH API: {e}")
            raise UnknownException("Unknown error")
        except httpx.HTTPError as e:
            logger.warning(f"HTTP error on GH API: {e}")
            raise UnknownException("Unknown error")

    async def get_installation_ids(self) -> list[int]:
        # Not used in P1 (we read from our Supabase mapping in the route).
        return []

    async def search_repositories(
        self, query: str, per_page: int, sort: str, order: str
    ) -> list[Repository]:
        # Unused in P1; the route performs a lightweight filter over installed repos.
        return []

    async def execute_graphql_query(self, query: str, variables: dict[str, Any]) -> dict[str, Any]:
        # Not used in P1
        return {}

    async def get_suggested_tasks(self) -> list[SuggestedTask]:
        # Disabled in P1
        return []


github_service_cls = os.environ.get(
    'OPENHANDS_GITHUB_SERVICE_CLS',
    'openhands.integrations.github.github_service.GitHubService',
)
GithubServiceImpl = get_impl(GitHubService, github_service_cls)

'''
## openhands\integrations\provider.py:-
'''
# FILE STATUS: PARTIAL
# Path: openhands/integrations/provider.py
# Action: UPDATE
# Changes: [Adjust SecretStore validation if affected by Settings changes and update ProviderHandler initialization and methods]

from __future__ import annotations

from enum import Enum
from types import MappingProxyType
from typing import Annotated, Any, Coroutine, Literal, overload

from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    WithJsonSchema,
    field_serializer,
    model_validator,
)
from pydantic.json import pydantic_encoder

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.action import Action
from openhands.events.action.commands import CmdRunAction
from openhands.events.stream import EventStream
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.integrations.gitlab.gitlab_service import GitLabServiceImpl
from openhands.integrations.service_types import (
    AuthenticationError,
    GitService,
    Repository,
    User,
)

class ProviderType(Enum):
    GITHUB = 'github'
    GITLAB = 'gitlab'

class ProviderToken(BaseModel):
    token: SecretStr | None = Field(default=None)
    user_id: str | None = Field(default=None)

    model_config = {
        'frozen': True,  # Makes the entire model immutable
        'validate_assignment': True,
    }

    @classmethod
    def from_value(cls, token_value: ProviderToken | dict[str, str]) -> ProviderToken:
        """Factory method to create a ProviderToken from various input types"""
        if isinstance(token_value, ProviderToken):
            return token_value
        elif isinstance(token_value, dict):
            token_str = token_value.get('token')
            user_id = token_value.get('user_id')
            return cls(token=SecretStr(token_str), user_id=user_id)
        else:
            raise ValueError('Unsupport Provider token type')

PROVIDER_TOKEN_TYPE = MappingProxyType[ProviderType, ProviderToken]
CUSTOM_SECRETS_TYPE = MappingProxyType[str, SecretStr]
PROVIDER_TOKEN_TYPE_WITH_JSON_SCHEMA = Annotated[
    PROVIDER_TOKEN_TYPE,
    WithJsonSchema({'type': 'object', 'additionalProperties': {'type': 'string'}}),
]
class SecretStore(BaseModel):
    provider_tokens: PROVIDER_TOKEN_TYPE_WITH_JSON_SCHEMA = Field(
        default_factory=lambda: MappingProxyType({})
    )

    model_config = {
        'frozen': True,
        'validate_assignment': True,
        'arbitrary_types_allowed': True,
    }

    @field_serializer('provider_tokens')
    def provider_tokens_serializer(
        self, provider_tokens: PROVIDER_TOKEN_TYPE, info: SerializationInfo
    ):
        tokens = {}
        expose_secrets = info.context and info.context.get('expose_secrets', False)
        for token_type, provider_token in provider_tokens.items():
            if not provider_token or not provider_token.token:
                continue
            token_type_str = (
                token_type.value if isinstance(token_type, ProviderType) else str(token_type)
            )
            tokens[token_type_str] = {
                'token': provider_token.token.get_secret_value()
                if expose_secrets
                else pydantic_encoder(provider_token.token),
                'user_id': provider_token.user_id,
            }
        return tokens

    @model_validator(mode='before')
    @classmethod
    def convert_dict_to_mappingproxy(cls, data: Any) -> Any:
        """Custom deserializer to convert dictionary into MappingProxyType"""
        if not isinstance(data, dict):
            # If data is not a dict (e.g., already a SecretStore or None), return it as is.
            return data

        new_data = {}

        if 'provider_tokens' in data:
            tokens = data['provider_tokens']
            if isinstance(tokens, dict):
                converted_tokens = {}
                for key, value in tokens.items():
                    try:
                        provider_type = ProviderType(key) if isinstance(key, str) else key
                        # Ensure value is a dict before passing to from_value
                        if isinstance(value, dict):
                            converted_tokens[provider_type] = ProviderToken.from_value(value)
                        else:
                            logger.warning(f"Skipping invalid provider token value for key '{key}': {value}")
                    except ValueError:
                        logger.warning(f"Skipping invalid provider type key: '{key}'")
                        continue
                    except Exception as e:
                        logger.warning(f"Error converting provider token for key '{key}': {e}")
                        continue
                new_data['provider_tokens'] = MappingProxyType(converted_tokens)
            elif isinstance(tokens, MappingProxyType):
                new_data['provider_tokens'] = tokens
            else:
                logger.warning(f"Invalid 'provider_tokens' format found: {type(tokens)}. Initializing empty.")
                new_data['provider_tokens'] = MappingProxyType({})
        elif 'provider_tokens' not in new_data:
            new_data['provider_tokens'] = MappingProxyType({})

        return new_data

# ProviderHandler initialization now happens in middleware/routes using tokens from request.state
class ProviderHandler:
    def __init__(
        self,
        provider_tokens: PROVIDER_TOKEN_TYPE,  # Expect tokens directly
        # Remove external auth fields if no longer used
        # external_auth_id: str | None = None,
        # external_auth_token: SecretStr | None = None,
        # external_token_manager: bool = False,
    ):
        if not isinstance(provider_tokens, MappingProxyType):
            raise TypeError(
                f'provider_tokens must be a MappingProxyType, got {type(provider_tokens).__name__}'
            )

        self.service_class_map: dict[ProviderType, type[GitService]] = {
            ProviderType.GITHUB: GithubServiceImpl,
            ProviderType.GITLAB: GitLabServiceImpl,
        }

        # Store tokens internally
        self._provider_tokens = provider_tokens
        # Store user ID if needed by services (assuming it's consistent across tokens)
        self.user_id = next((pt.user_id for pt in provider_tokens.values() if pt.user_id), None)

    @property
    def provider_tokens(self) -> PROVIDER_TOKEN_TYPE:
        """Read-only access to provider tokens."""
        return self._provider_tokens

    def _get_service(self, provider: ProviderType) -> GitService:
        """Helper method to instantiate a service for a given provider"""
        if provider not in self.provider_tokens:
            raise ValueError(f"Token for provider {provider.value} not available.")
        token_info = self.provider_tokens[provider]
        service_class = self.service_class_map[provider]
        # Initialize service - adjust parameters as needed by service implementations
        # Pass the primary user ID if required by the service for logging/context
        return service_class(
            token=token_info.token,
            user_id=self.user_id,  # Pass primary user ID
            # Removed external auth fields
        )

    async def get_user(self) -> User:
        """Get user information from the first available provider."""
        for provider in self.provider_tokens:
            try:
                service = self._get_service(provider)
                return await service.get_user()  # Service fetches its own user details
            except AuthenticationError:
                logger.warning(f"Auth error fetching user details from {provider.value}")
                continue  # Try next provider
            except Exception as e:
                logger.error(f"Error fetching user details from {provider.value}: {e}")
                continue  # Try next provider
        raise AuthenticationError('Could not fetch user details from any provider.')

    async def _get_latest_provider_token(self, provider: ProviderType) -> SecretStr | None:
        """
        Placeholder/Needs Review: Token refresh logic is typically handled by Supabase.
        This method might be deprecated unless there's a specific need to manually refresh
        or validate tokens outside the Supabase flow.
        """
        logger.warning("_get_latest_provider_token called, review if token refresh is handled by Supabase.")
        if provider in self.provider_tokens:
            # Returning current token, assuming Supabase keeps it fresh
            return self.provider_tokens[provider].token
        return None

    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[True],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[str, str]]: ...
    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[False],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[ProviderType, SecretStr]]: ...

    async def get_env_vars(
        self,
        expose_secrets: bool = False,
        providers: list[ProviderType] | None = None,
        get_latest: bool = False,  # get_latest might be ignored now
    ) -> dict[ProviderType, SecretStr] | dict[str, str]:
        """
        Retrieves provider tokens from the handler instance.
        Used for exporting tokens to runtime environments.
        """
        if not self.provider_tokens:
            return {}

        env_vars: dict[ProviderType, SecretStr] = {}
        all_providers = list(self.provider_tokens.keys())
        provider_list = providers if providers else all_providers

        for provider in provider_list:
            if provider in self.provider_tokens:
                token_info = self.provider_tokens[provider]
                # Ignore get_latest flag for now, assume Supabase handles refresh
                if token_info and token_info.token:
                    env_vars[provider] = token_info.token

        if not expose_secrets:
            return env_vars
        return self.expose_env_vars(env_vars)

    def expose_env_vars(self, env_secrets: dict[ProviderType, SecretStr]) -> dict[str, str]:
        """
        Return string values instead of typed values for environment secrets.
        Called just before exporting secrets to runtime, or setting secrets in the event stream.
        """
        exposed_envs = {}
        for provider, token in env_secrets.items():
            env_key = ProviderHandler.get_provider_env_key(provider)
            exposed_envs[env_key] = token.get_secret_value()
        return exposed_envs

    @classmethod
    def check_cmd_action_for_provider_token_ref(cls, event: Action) -> list[ProviderType]:
        """
        Detect if agent run action is using a provider token (e.g. $GITHUB_TOKEN).
        Returns a list of providers which are called by the agent.
        """
        if not isinstance(event, CmdRunAction):
            return []
        called_providers = []
        for provider in ProviderType:
            env_key = ProviderHandler.get_provider_env_key(provider)
            # Check both upper and lower case just in case
            if env_key.upper() in event.command or f'${env_key.upper()}' in event.command or \
               env_key.lower() in event.command or f'${env_key.lower()}' in event.command:
                called_providers.append(provider)
        return called_providers

    @classmethod
    def get_provider_env_key(cls, provider: ProviderType) -> str:
        """
        Map ProviderType value to the environment variable name in the runtime.
        Uses uppercase convention for environment variables.
        """
        return f'{provider.value.upper()}_TOKEN'

'''
## openhands\integrations\service_types.py:-
'''
from enum import Enum
from typing import Protocol

from pydantic import BaseModel, SecretStr


class TaskType(str, Enum):
    MERGE_CONFLICTS = 'MERGE_CONFLICTS'
    FAILING_CHECKS = 'FAILING_CHECKS'
    UNRESOLVED_COMMENTS = 'UNRESOLVED_COMMENTS'
    OPEN_ISSUE = 'OPEN_ISSUE'
    OPEN_PR = 'OPEN_PR'


class SuggestedTask(BaseModel):
    task_type: TaskType
    repo: str
    issue_number: int
    title: str


class User(BaseModel):
    id: int
    login: str
    avatar_url: str
    company: str | None = None
    name: str | None = None
    email: str | None = None


class Repository(BaseModel):
    id: int
    full_name: str
    stargazers_count: int | None = None
    link_header: str | None = None


class AuthenticationError(ValueError):
    """Raised when there is an issue with GitHub authentication."""

    pass


class UnknownException(ValueError):
    """Raised when there is an issue with GitHub communcation."""

    pass


class GitService(Protocol):
    """Protocol defining the interface for Git service providers"""

    def __init__(
        self,
        user_id: str,
        token: SecretStr | None = None,
        # external_auth_id: str | None = None,
        external_auth_token: SecretStr | None = None,
        external_token_manager: bool = False,
    ) -> None:
        """Initialize the service with authentication details"""
        ...

    async def get_latest_token(self) -> SecretStr | None:
        """Get latest working token of the user"""
        ...

    async def get_user(self) -> User:
        """Get the authenticated user's information"""
        ...

    async def search_repositories(
        self,
        query: str,
        per_page: int,
        sort: str,
        order: str,
    ) -> list[Repository]:
        """Search for repositories"""
        ...

    async def get_repositories(
        self,
        page: int,
        per_page: int,
        sort: str,
        installation_id: int | None,
    ) -> list[Repository]:
        """Get repositories for the authenticated user"""

'''
## openhands\integrations\utils.py:-
'''
from pydantic import SecretStr

from openhands.integrations.github.github_service import GitHubService
from openhands.integrations.gitlab.gitlab_service import GitLabService
from openhands.integrations.provider import ProviderType


async def validate_provider_token(token: SecretStr) -> ProviderType | None:
    """
    Determine whether a token is for GitHub or GitLab by attempting to get user info
    from both services.

    Args:
        token: The token to check

    Returns:
        'github' if it's a GitHub token
        'gitlab' if it's a GitLab token
        None if the token is invalid for both services
    """
    # Try GitHub first
    try:
        github_service = GitHubService(token=token)
        await github_service.get_user()
        return ProviderType.GITHUB
    except Exception:
        pass

    # Try GitLab next
    try:
        gitlab_service = GitLabService(token=token)
        await gitlab_service.get_user()
        return ProviderType.GITLAB
    except Exception:
        pass

    return None
'''
## openhands\server\routes\github.py:-
'''
# FILE STATUS: COMPLETE (P1)
# Path: openhands/server/routes/github.py
# Action: REPLACE

from fastapi import APIRouter, Depends, status, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import httpx 

from openhands.integrations.service_types import (
    AuthenticationError,
    Repository,
    SuggestedTask,
    UnknownException,
    GitService,
)
from openhands.server.auth import require_user
from openhands.core.logger import openhands_logger as logger
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.server.shared import get_supabase

app = APIRouter(prefix='/api/github')

# ──────────────────────────────────────────────────────────────────────────────
# Supabase mapping models
# ──────────────────────────────────────────────────────────────────────────────
SUPABASE_INSTALLATIONS_TABLE = "github_installations"

class BindInstallationBody(BaseModel):
    installation_id: int
    account_login: str | None = None
    account_type: str | None = None  # "User" | "Organization"
    # backward-compat with any old client:
    target_type: str | None = None



# ──────────────────────────────────────────────────────────────────────────────
# Dependency: GitHub service (App-mode; no user OAuth token required)
# ──────────────────────────────────────────────────────────────────────────────
async def get_github_service(
    user_id: str = Depends(require_user),
) -> GitService:
    try:
        # In P1, GithubServiceImpl operates in *App mode*: it mints installation tokens.
        service = GithubServiceImpl(
            user_id=user_id,
            token=None,  # no user provider token
        )
        return service
    except Exception as e:
        logger.error(f"Failed to init GithubServiceImpl for user {user_id}: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to initialize GitHub service."
        )


# ──────────────────────────────────────────────────────────────────────────────
# POST /api/github/installations/bind  → store mapping user_id <-> installation_id
# Call this after GitHub redirects back to your app (from the App install UI).
# ──────────────────────────────────────────────────────────────────────────────
@app.post('/installations/bind')
async def bind_installation(
    body: BindInstallationBody,
    user_id: str = Depends(require_user),
):
    if not body.installation_id:
        raise HTTPException(status_code=400, detail="installation_id is required")

    sb = await get_supabase()
    if not sb:
        raise HTTPException(status_code=503, detail="Supabase unavailable")

    try:
        # upsert to keep it idempotent
        resp = await (
            sb.table(SUPABASE_INSTALLATIONS_TABLE)
              .upsert(
                  {
                      "user_id": user_id,
                      "installation_id": body.installation_id,
                      "account_login": body.account_login,
                      "account_type": body.account_type or body.target_type,
                  },
                  on_conflict="user_id,installation_id"
              ).execute()
        )
        if getattr(resp, "error", None):
            logger.error(f"Supabase error upserting installation mapping: {resp.error}")
            raise HTTPException(status_code=500, detail="Failed to store installation mapping")
        return {"ok": True}
    except Exception as e:
        logger.error(f"Error binding installation: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to bind installation")


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/github/installations → read mapping for the current user
# (No user OAuth; we rely on our mapping)
# ──────────────────────────────────────────────────────────────────────────────
@app.get('/installations', response_model=list[int])
async def get_github_installation_ids(
    user_id: str = Depends(require_user),
):
    sb = await get_supabase()
    if not sb:
        raise HTTPException(status_code=503, detail="Supabase unavailable")

    try:
        resp = await (
            sb.table(SUPABASE_INSTALLATIONS_TABLE)
              .select("installation_id")
              .eq("user_id", user_id)
              .execute()
        )
        rows = (resp.data or []) if hasattr(resp, "data") else []
        return [int(r["installation_id"]) for r in rows if "installation_id" in r]
    except Exception as e:
        logger.error(f"Error reading installations for user {user_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to load installations")


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/github/repositories → requires installation_id; uses installation token
# ──────────────────────────────────────────────────────────────────────────────
@app.get('/repositories', response_model=list[Repository])
async def get_github_repositories(
    page: int = 1,
    per_page: int = 10,
    sort: str = 'pushed',
    installation_id: int | None = None,
    client: GitService = Depends(get_github_service),
):
    if not installation_id:
        raise HTTPException(status_code=400, detail="installation_id is required in P1")

    try:
        repos: list[Repository] = await client.get_repositories(
            page, per_page, sort, installation_id
        )
        return repos
    except AuthenticationError as e:
        logger.warning(f"GitHub auth error get_repositories: {e}")
        raise HTTPException(status_code=401, detail=str(e))
    except UnknownException as e:
        logger.error(f"GitHub unknown error get_repositories: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error get_repositories: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Unexpected error getting repositories.")


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/github/search/repositories → light server-side name filter over installed repos
# (We avoid global /search with user tokens; this is enough for P1 UX.)
# ──────────────────────────────────────────────────────────────────────────────
@app.get('/search/repositories', response_model=list[Repository])
async def search_github_repositories(
    query: str,
    per_page: int = 5,
    sort: str = 'stars',
    order: str = 'desc',
    installation_id: int | None = None,
    client: GitService = Depends(get_github_service),
):
    if not query or not query.strip():
        raise HTTPException(status_code=400, detail="Search query cannot be empty.")
    if not installation_id:
        raise HTTPException(status_code=400, detail="installation_id is required in P1")

    try:
        # fetch one page of repos then filter client-side by name
        repos: list[Repository] = await client.get_repositories(
            page=1, per_page=max(per_page, 10), sort='pushed', installation_id=installation_id
        )
        q = query.strip().lower()
        return [r for r in repos if q in (r.full_name or "").lower()][:per_page]
    except AuthenticationError as e:
        logger.warning(f"GitHub auth error search_repositories: {e}")
        raise HTTPException(status_code=401, detail=str(e))
    except UnknownException as e:
        logger.error(f"GitHub unknown error search_repositories: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error search_repositories: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Unexpected error searching repositories.")


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/github/suggested-tasks → optional; skip in strict P1
# (Return 501 to keep P1 minimal and scope-safe)
# ──────────────────────────────────────────────────────────────────────────────
@app.get('/suggested-tasks', response_model=list[SuggestedTask])
async def get_suggested_tasks():
    raise HTTPException(status_code=501, detail="Suggested tasks are disabled in P1")


@app.get('/repositories/{owner}/{repo}/branches')
async def get_github_branches(
    owner: str,
    repo: str,
    installation_id: int,
    client: GitService = Depends(get_github_service),
):
    """Get branches for a specific repository using GitHub App installation token."""
    if not installation_id:
        raise HTTPException(status_code=400, detail="installation_id is required")
    
    try:
        # Get installation token through the service
        github_service = client  # This is already GithubServiceImpl
        headers = await github_service._headers_for_installation(installation_id)
        
        # Fetch branches from GitHub API
        url = f"{github_service.BASE_URL}/repos/{owner}/{repo}/branches"
        async with httpx.AsyncClient() as http_client:
            response = await http_client.get(
                url,
                headers=headers,
                params={"per_page": 100}  # Get up to 100 branches
            )
            response.raise_for_status()
            
            branches = response.json()
            # Return simplified branch data
            return [
                {
                    "name": branch["name"],
                    "protected": branch.get("protected", False),
                    "commit": {
                        "sha": branch["commit"]["sha"],
                        "url": branch["commit"]["url"]
                    }
                }
                for branch in branches
            ]
            
    except httpx.HTTPStatusError as e:
        if e.response.status_code == 404:
            raise HTTPException(status_code=404, detail="Repository not found")
        elif e.response.status_code == 401:
            raise HTTPException(status_code=401, detail="Authentication failed")
        else:
            logger.error(f"GitHub API error fetching branches: {e}")
            raise HTTPException(status_code=500, detail="Failed to fetch branches")
    except Exception as e:
        logger.error(f"Error fetching branches for {owner}/{repo}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to fetch branches")

'''
## openhands\server\routes\manage_conversations.py:-
'''
from types import MappingProxyType
import uuid
import time
import json
import os
import traceback
import asyncio
from datetime import datetime, timezone
from openhands.utils.conversation_summary import generate_conversation_title
from fastapi import APIRouter, Body, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.message import MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream
from openhands.events.action.agent import RecallAction
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderToken,
    ProviderType,
)
from openhands.integrations.github.github_service import GithubServiceImpl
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
    get_supabase,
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

        # Handle GitHub App installation token for repository cloning
        if selected_repository and user_id:
            logger.info(f"Getting GitHub App installation token for repository: {selected_repository}")
            
            try:
                # Get the installation ID for this user
                sb = await get_supabase()
                if sb:
                    # Get user's installations from database
                    resp = await sb.table("github_installations").select("installation_id").eq("user_id", user_id).execute()
                    
                    if resp.data and len(resp.data) > 0:
                        # Use the first installation (in production, you might want to match by repo)
                        installation_id = resp.data[0]["installation_id"]
                        logger.info(f"Found installation ID: {installation_id} for user {user_id}")
                        
                        # Create GitHub service to get installation token
                        github_service = GithubServiceImpl(user_id=user_id, token=None)
                        
                        # Get installation token
                        installation_token = await github_service._get_installation_token(installation_id)
                        logger.info(f"Successfully obtained GitHub App installation token for installation {installation_id}")
                        
                        # Create ProviderToken
                        github_token = ProviderToken(
                            token=SecretStr(installation_token),
                            token_type="installation"
                        )
                        
                        # Convert MappingProxyType to mutable dict if needed
                        if git_provider_tokens is None:
                            git_provider_tokens = {}
                        elif hasattr(git_provider_tokens, 'items'):
                            # If it's a MappingProxyType or similar, convert to regular dict
                            git_provider_tokens = dict(git_provider_tokens)
                        
                        # Add the GitHub token
                        git_provider_tokens[ProviderType.GITHUB] = github_token
                        logger.info("GitHub App installation token added to provider tokens")
                        
                        # Convert back to MappingProxyType as required by ConversationInitData
                        git_provider_tokens = MappingProxyType(git_provider_tokens)
                        
                    else:
                        logger.warning(f"No GitHub App installations found for user {user_id}")
                else:
                    logger.error("Supabase client not available")
                    
            except Exception as e:
                logger.error(f"Error getting GitHub App installation token: {e}", exc_info=True)
                # Don't fail the conversation creation, just log the error
                # The repository won't be cloned but the conversation can still proceed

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
    logger.info(f'Initializing new conversation for user {user_id} with repository: {data.selected_repository}')
    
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

        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    except LLMAuthenticationError as e:
        return JSONResponse(
            content={
                'status': 'error',
                'message': str(e),
                'msg_id': 'STATUS$ERROR_LLM_AUTHENTICATION',
            },
            status_code=status.HTTP_400_BAD_REQUEST,
        )
    except Exception as e:
        logger.error(f"Error creating conversation: {e}", exc_info=True)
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
    # Wait 5 seconds to allow user events to be fully processed and stored
    await asyncio.sleep(5)

    try:
        # Try the KooderAgent stream first (primary agent that receives user messages)
        event_stream = EventStream(conversation_id, file_store, user_id, agent_name="KooderAgent")

        # Find the first user message
        first_user_message = None
        event_count = 0
        user_event_count = 0

        for event in event_stream.get_events():
            event_count += 1

            if event.source == EventSource.USER:
                user_event_count += 1

                if isinstance(event, MessageAction):
                    if event.content and event.content.strip():
                        first_user_message = event.content
                        break

                elif RecallAction and isinstance(event, RecallAction):
                    if hasattr(event.args, 'query') and event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        break

                elif hasattr(event, 'args') and hasattr(event.args, 'query'):
                    if event.args.query and event.args.query.strip():
                        first_user_message = event.args.query
                        break

                elif hasattr(event, 'content') and event.content:
                    if event.content.strip():
                        first_user_message = event.content
                        break

        if not first_user_message:
            logger.warning(f'No user message found in {event_count} events for conversation {conversation_id}')
            return ''

        # Try LLM-based title generation first
        try:
            sm_llm = config.get_llm_config('conversation_title_llm')
            if sm_llm:
                llm_title = await generate_conversation_title(first_user_message, sm_llm)
                if llm_title:
                    return llm_title
                else:
                    logger.warning('LLM returned empty title')
            else:
                logger.warning('No LLM config available for sm_llm')

        except ImportError as e:
            logger.error(f'Import error during LLM title generation: {e}')
        except Exception as e:
            logger.error(f'Error using LLM for title generation: {e}', exc_info=True)

        # Fall back to simple truncation if LLM generation fails or is unavailable
        first_user_message = first_user_message.strip()
        title = first_user_message[:30]
        if len(first_user_message) > 30:
            title += '...'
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
## openhands\runtime\base.py(part of file):-
'''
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
        token_value = github_token.get_secret_value()
        
        # Check if this is a GitHub App installation token (starts with ghs_)
        # GitHub App tokens need x-access-token as the username
        if token_value.startswith('ghs_'):
            url = f'https://x-access-token:{token_value}@github.com/{selected_repository}.git'
        else:
            # Regular personal access token or OAuth token
            url = f'https://{token_value}@github.com/{selected_repository}.git'
        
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
        
        # Check if clone was successful
        if isinstance(obs, CmdOutputObservation):
            if obs.exit_code != 0:
                self.log('error', f'Clone failed: {obs.content}')
                raise RuntimeError(f'Failed to clone repository: {obs.content}')
        
        return dir_name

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
# Changes: [Verify user_id handling originates correctly from WS connect, Added conversation creation in attach_to_conversation, Fixed join_conversation method signature and enter_room handling, Updated _cleanup_stale to immediately disconnect detached conversations]

import asyncio
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
import traceback
import uuid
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
    _active_requests: dict[str, float] = field(default_factory=dict)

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
        logger.debug(
            f"attach_to_conversation: Attempting attach for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )

        logger.debug(
            f"attach_to_conversation: Checking session existence for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )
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
                logger.debug(
                    f"attach_to_conversation: Reusing active conversation {sid} (count={count+1}) for UserID={user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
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
                logger.debug(
                    f"attach_to_conversation: Reusing detached conversation {sid} (detached for {time_detached:.2f}s) for UserID={user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
                return conversation

            # Create new conversation if none exists
            logger.debug(
                f"attach_to_conversation: No existing conversation found. Creating new conversation for SID={sid}, UserID={user_id}",
                extra={'session_id': sid, 'user_id': user_id}
            )
            c = Conversation(
                sid, file_store=self.file_store, config=self.config, user_id=user_id
            )
            try:
                await c.connect()
                self._active_conversations[sid] = (c, 1)
                end_time = time.time()
                logger.debug(
                    f"Conversation {c.sid} connected in {end_time - start_time:.2f} seconds for user {user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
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
        logger.info(
            f"🔍plan_debugging: join_conversation called. "
            f"SID: {sid}, Connection ID: {connection_id}, "
            f"User ID: {user_id}"
        )
        logger.debug(
            f"join_conversation: Starting join for SID={sid}, ConnID={connection_id}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id, 'connection_id': connection_id},
        )

        # Guard against uninitialized Socket.IO server
        if self.sio is None:
            error_msg = (
                "Socket.IO server is None in join_conversation! "
                "This is likely due to an initialization order problem."
            )
            logger.error(error_msg, extra={'session_id': sid, 'connection_id': connection_id})
            raise RuntimeError(error_msg)

        room_name = ROOM_KEY.format(sid=sid)
        logger.debug(
            f"join_conversation: Entering SocketIO room '{room_name}' for ConnID={connection_id}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        try:
            await self.sio.enter_room(connection_id, room_name)
            logger.debug(f"Successfully entered room {room_name} for connection {connection_id}")
        except Exception as e:
            logger.error(
                f"Error entering room {room_name} for connection {connection_id}: {e}",
                exc_info=True,
                extra={'session_id': sid, 'connection_id': connection_id}
            )
            raise RuntimeError(f"Failed to enter room: {e}")

        # Map the connection to the session
        self._local_connection_id_to_session_id[connection_id] = sid
        logger.debug(
            f"join_conversation: Mapped ConnID={connection_id} to SID={sid}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )

        logger.debug(
            f"join_conversation: Starting or getting agent loop for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )
        logger.info(
            f"🔍plan_debugging: About to call maybe_start_agent_loop. "
            f"SID: {sid}, Existing session: {sid in self._local_agent_loops_by_sid}"
        )
        event_stream = await self.maybe_start_agent_loop(sid, settings, user_id)
        if not event_stream:
            logger.error(
                f"join_conversation: Failed to obtain event stream after joining conversation: SID={sid} for UserID={user_id}",
                extra={'session_id': sid, 'user_id': user_id, 'connection_id': connection_id},
            )
            try:
                await self.sio.leave_room(connection_id, room_name)
                logger.debug(
                    f"join_conversation: Left SocketIO room '{room_name}' after failing to get event stream.",
                    extra={'session_id': sid, 'connection_id': connection_id}
                )
            except Exception as leave_err:
                logger.error(
                    f"join_conversation: Error leaving room '{room_name}' after stream failure: {leave_err}",
                    extra={'session_id': sid, 'connection_id': connection_id}
                )
            self._local_connection_id_to_session_id.pop(connection_id, None)
            raise RuntimeError(f"no_event_stream:{sid}")

        logger.debug(
            f"join_conversation: Successfully joined conversation and obtained event stream for SID={sid}, ConnID={connection_id}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        return event_stream


    async def detach_from_conversation(self, conversation: Conversation):
        sid = conversation.sid
        user_id = conversation.user_id  # Get user_id from conversation object
        logger.debug(
            f"detach_from_conversation: Attempting detach for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )
        async with self._conversations_lock:
            if sid in self._active_conversations:
                conv, count = self._active_conversations[sid]
                if count > 1:
                    self._active_conversations[sid] = (conv, count - 1)
                    logger.debug(
                        f"detach_from_conversation: Decremented active count for SID={sid} to {count - 1}. Still active.",
                        extra={'session_id': sid}
                    )
                    return
                else:
                    logger.debug(
                        f"detach_from_conversation: Last active connection detached for SID={sid}. Moving to detached pool.",
                        extra={'session_id': sid}
                    )
                    self._active_conversations.pop(sid)
                    self._detached_conversations[sid] = (conversation, time.time())
            else:
                logger.warning(
                    f"detach_from_conversation: Attempted to detach SID={sid}, but it was not found in active conversations.",
                    extra={'session_id': sid}
                )
                # if sid in self._detached_conversations:
                logger.debug(
                    f"detach_from_conversation: SID={sid} was already in the detached pool.",
                    extra={'session_id': sid}
                )

    async def _cleanup_stale(self):
        """Clean up stale sessions and immediately disconnect detached conversations."""
        logger.info("🐬verify_fixes: Cleanup task started - will disconnect detached conversations IMMEDIATELY")
        while should_continue():
            try:
                logger.debug("_cleanup_stale: Starting cleanup cycle.")
                
                # Count detached conversations
                detached_count = len(self._detached_conversations)
                if detached_count > 0:
                    logger.info(f"🐬verify_fixes: Found {detached_count} detached conversations - disconnecting immediately (no 60s timeout)")
                
                # CRITICAL FIX: Disconnect detached conversations IMMEDIATELY
                # No 60-second timeout - detached means no active connections
                detached_sids_to_disconnect = []
                
                async with self._conversations_lock:
                    # Get all detached conversations
                    items = list(self._detached_conversations.items())
                    for sid, (conversation, detach_time) in items:
                        # Log how long it's been detached
                        time_detached = time.time() - detach_time
                        logger.info(f"🐬verify_fixes: Conversation {sid} has been detached for {time_detached:.2f}s - disconnecting now")
                        detached_sids_to_disconnect.append(sid)

                    # Remove from detached pool and prepare for disconnection
                    conversations_to_disconnect = []
                    for sid in detached_sids_to_disconnect:
                        conversation_tuple = self._detached_conversations.pop(sid, None)
                        if conversation_tuple:
                            conversations_to_disconnect.append(conversation_tuple[0])
                            logger.debug(
                                f"_cleanup_stale: Marked detached conversation SID={sid} for immediate disconnection.",
                                extra={'session_id': sid}
                            )

                # Disconnect detached conversations
                for conversation in conversations_to_disconnect:
                    sid = conversation.sid
                    try:
                        logger.debug(
                            f"_cleanup_stale: Disconnecting detached conversation SID={sid}.",
                            extra={'session_id': sid}
                        )
                        await conversation.disconnect()
                        logger.debug(
                            f"_cleanup_stale: Successfully disconnected detached conversation SID={sid}.",
                            extra={'session_id': sid}
                        )
                    except Exception as e:
                        logger.error(
                            f"_cleanup_stale: Error disconnecting detached conversation SID={sid}: {e}",
                            exc_info=True,
                            extra={'session_id': sid}
                        )

                # Cleanup idle agent loops / sessions (unchanged)
                close_threshold = time.time() - self.config.sandbox.close_delay
                running_loops = list(self._local_agent_loops_by_sid.items())
                running_loops.sort(key=lambda item: item[1].last_active_ts)
                sid_to_potentially_close: list[str] = []

                logger.debug(
                    f"_cleanup_stale: Checking {len(running_loops)} running agent loops for inactivity (threshold: {self.config.sandbox.close_delay}s)."
                )
                for sid, session in running_loops:
                    state = session.agent_session.get_state()
                    last_active_str = datetime.fromtimestamp(session.last_active_ts).isoformat()
                    is_idle = session.last_active_ts < close_threshold
                    can_close = state not in [AgentState.RUNNING, None]
                    logger.debug(
                        f"_cleanup_stale: Checking SID={sid}: LastActive={last_active_str}, State={state}, Idle={is_idle}, CanClose={can_close}",
                        extra={'session_id': sid}
                    )
                    if is_idle and can_close:
                        sid_to_potentially_close.append(sid)
                        logger.debug(
                            f"_cleanup_stale: SID={sid} is idle and in a closable state. Candidate for closing.",
                            extra={'session_id': sid}
                        )

                if not sid_to_potentially_close:
                    logger.debug("_cleanup_stale: No idle sessions eligible for closing in this cycle.")
                else:
                    logger.debug(
                        f"_cleanup_stale: Checking active connections for potential close candidates: {sid_to_potentially_close}"
                    )
                    connections = await self.get_connections(None, filter_to_sids=set(sid_to_potentially_close))
                    connected_sids = {sid for _, sid in connections.items()}
                    logger.debug(f"_cleanup_stale: Active connections found for SIDs: {connected_sids}")

                    sid_to_close = [sid for sid in sid_to_potentially_close if sid not in connected_sids]

                    if sid_to_close:
                        logger.debug(f"_cleanup_stale: Closing {len(sid_to_close)} idle and disconnected sessions: {sid_to_close}")
                        await wait_all(
                            (self._close_session(sid) for sid in sid_to_close),
                            timeout=WAIT_TIME_BEFORE_CLOSE,
                        )
                        logger.debug(f"_cleanup_stale: Finished closing batch of {len(sid_to_close)} sessions.")
                    else:
                        logger.debug("_cleanup_stale: All idle candidate sessions still have active connections. Not closing any loops this cycle.")

                logger.debug(f"_cleanup_stale: Cleanup cycle finished. Sleeping for {_CLEANUP_INTERVAL}s.")
                await asyncio.sleep(_CLEANUP_INTERVAL)
                
            except asyncio.CancelledError:
                logger.debug("_cleanup_stale: Task cancelled. Cleaning up remaining resources.")
                async with self._conversations_lock:
                    logger.debug(
                        f"_cleanup_stale: Disconnecting {len(self._detached_conversations)} detached conversations on cancellation."
                    )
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

                logger.debug(f"_cleanup_stale: Closing {len(self._local_agent_loops_by_sid)} agent loops on cancellation.")
                await wait_all(
                    self._close_session(sid) for sid in list(self._local_agent_loops_by_sid.keys())
                )
                logger.debug("_cleanup_stale: Final cleanup on cancellation complete.")
                return
            except Exception as e:
                logger.error(f'_cleanup_stale: Unexpected error during cleanup cycle: {e}', exc_info=True)
                logger.debug(f"_cleanup_stale: Sleeping for {_CLEANUP_INTERVAL}s after error.")
                await asyncio.sleep(_CLEANUP_INTERVAL)

    async def _get_conversation_store(
        self, user_id: str
    ) -> ConversationStore:
        logger.debug(f"_get_conversation_store: Getting store instance for UserID={user_id}")
        conversation_store_class = self._conversation_store_class
        if not conversation_store_class:
            store_class_name = self.server_config.conversation_store_class
            logger.debug(f"_get_conversation_store: Conversation store class not cached. Importing '{store_class_name}'.")
            self._conversation_store_class = conversation_store_class = get_impl(
                ConversationStore,  # type: ignore
                store_class_name,
            )
            logger.debug(f"_get_conversation_store: Successfully imported and cached ConversationStore implementation: {conversation_store_class.__name__}")

        store = await conversation_store_class.get_instance(
            self.config, user_id=user_id
        )
        logger.debug(f"_get_conversation_store: Obtained store instance: {store}")
        return store

    async def get_running_agent_loops(
        self, user_id: str, filter_to_sids: set[str] | None = None
    ) -> set[str]:
        logger.debug(f"get_running_agent_loops: Called with UserID={user_id}, FilterSIDs={filter_to_sids}")
        items: Iterable[tuple[str, Session]] = self._local_agent_loops_by_sid.items()
        initial_count = len(self._local_agent_loops_by_sid)

        if filter_to_sids is not None:
            items = (item for item in items if item[0] in filter_to_sids)
        if user_id:
            items = (item for item in items if item[1].user_id == user_id)

        filtered_items = list(items)
        sids = {sid for sid, _ in filtered_items}
        logger.debug(f"get_running_agent_loops: Found {len(sids)} matching loops out of {initial_count} total.")
        return sids

    async def get_connections(
        self, user_id: str | None, filter_to_sids: set[str] | None = None
    ) -> dict[str, str]:
        logger.debug(f"get_connections: Called with UserID={user_id}, FilterSIDs={filter_to_sids}")
        connections = dict(**self._local_connection_id_to_session_id)
        initial_count = len(connections)
        logger.debug(f"get_connections: Initial connection count: {initial_count}")

        if filter_to_sids is not None:
            connections = {
                connection_id: sid
                for connection_id, sid in connections.items()
                if sid in filter_to_sids
            }
            logger.debug(f"get_connections: Connections after SID filter ({filter_to_sids}): {len(connections)}")

        if user_id:
            filtered_connections = {}
            sids_to_check = {sid for sid in connections.values()}
            logger.debug(f"get_connections: Filtering by UserID={user_id}. Checking SIDs: {sids_to_check}")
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
            logger.debug(f"get_connections: Connections after UserID filter ({user_id}): {len(connections)}")

        logger.debug(f"get_connections: Returning {len(connections)} connections.")
        return connections

    async def is_agent_loop_running(self, user_id: str, sid: str) -> bool:
        result = sid in self._local_agent_loops_by_sid
        logger.info(
            f"🔍plan_debugging: is_agent_loop_running check. "
            f"SID: {sid}, User ID: {user_id}, Result: {result}"
        )
        return result

    async def maybe_start_agent_loop(
        self,
        sid: str,
        settings: Settings,  # Updated Settings model
        user_id: str,  # Verified Supabase user ID
        initial_user_msg: MessageAction | None = None,
    ) -> EventStream:
        request_id = str(uuid.uuid4())[:8]
        current_time = time.time()

        # Check for concurrent requests
        if sid in self._active_requests:
            time_since_last = current_time - self._active_requests[sid]
            logger.warning(
                f"🔍plan_debugging: CONCURRENT REQUEST DETECTED! "
                f"SID: {sid}, Request ID: {request_id}, "
                f"Time since last request: {time_since_last:.3f}s"
            )

        self._active_requests[sid] = current_time
        try:
            logger.info(
                f"🔍plan_debugging: maybe_start_agent_loop called. "
                f"SID: {sid}, User ID: {user_id}, "
                f"Agent loop running: {await self.is_agent_loop_running(user_id, sid)}, "
                f"Has initial message: {initial_user_msg is not None}"
            )
            logger.debug(
                f'maybe_start_agent_loop: Checking agent loop for SID={sid}, UserID={user_id}',
                extra={'session_id': sid, 'user_id': user_id,}
            )
            session: Session | None = None
            if not await self.is_agent_loop_running(user_id, sid):
                logger.info(
                    f"🔍plan_debugging: Agent loop NOT running for SID {sid}. Creating new session."
                )
                logger.debug(
                    f'maybe_start_agent_loop: Agent loop not running for SID={sid}. Starting new loop.',
                    extra={'session_id': sid}
                )

                logger.debug(
                    f"maybe_start_agent_loop: Checking concurrent session limit ({self.config.max_concurrent_conversations}) for UserID={user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
                response_ids = await self.get_running_agent_loops(user_id)
                if len(response_ids) >= self.config.max_concurrent_conversations:
                    logger.debug(
                        f'maybe_start_agent_loop: Max concurrent sessions ({self.config.max_concurrent_conversations}) reached for UserID={user_id}. Attempting to close oldest session.',
                        extra={'session_id': sid, 'user_id': user_id},
                    )
                    try:
                        conversation_store = await self._get_conversation_store(user_id)
                        conversations = await conversation_store.get_all_metadata(response_ids)
                        conversations.sort(key=_last_updated_at_key, reverse=True)  # Newest first

                        if len(conversations) >= self.config.max_concurrent_conversations:
                            oldest_conversation = conversations[-1]  # Get the oldest one
                            oldest_conversation_id = oldest_conversation.conversation_id
                            logger.debug(
                                f"maybe_start_agent_loop: Closing oldest session SID={oldest_conversation_id} "
                                f"(LastUpdated: {oldest_conversation.last_updated_at}) to make room.",
                                extra={'session_id': sid, 'user_id': user_id, 'closed_sid': oldest_conversation_id}
                            )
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

                logger.debug(
                    f"maybe_start_agent_loop: Creating new Session instance for SID={sid}, UserID={user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
                session = Session(
                    sid=sid,
                    file_store=self.file_store,
                    config=self.config,
                    sio=self.sio,
                    user_id=user_id,  # Pass verified user_id
                )
                self._local_agent_loops_by_sid[sid] = session
                logger.info(
                    f"🔍plan_debugging: Created new Session and stored in _local_agent_loops_by_sid. "
                    f"SID: {sid}, Total sessions: {len(self._local_agent_loops_by_sid)}"
                )
                logger.debug(
                    f"maybe_start_agent_loop: Initializing agent asynchronously for SID={sid}. InitialMsg provided: {initial_user_msg is not None}",
                    extra={'session_id': sid}
                )
                logger.info(
                    f"🔍plan_debugging: About to call session.initialize_agent. "
                    f"SID: {sid}, Session object ID: {id(session)}"
                )
                asyncio.create_task(session.initialize_agent(settings, initial_user_msg))
                try:
                    logger.debug(
                        f"maybe_start_agent_loop: Subscribing server to event stream for timestamp updates (CallbackID: {UPDATED_AT_CALLBACK_ID}) for SID={sid}",
                        extra={'session_id': sid}
                    )
                    callback = self._create_conversation_update_callback(user_id, sid)
                    session.agent_session.event_stream.subscribe(
                        EventStreamSubscriber.SERVER,
                        callback,
                        UPDATED_AT_CALLBACK_ID,
                    )
                    logger.debug(
                        f"maybe_start_agent_loop: Successfully subscribed to event stream for SID={sid}",
                        extra={'session_id': sid}
                    )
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
                logger.info(
                    f"🔍plan_debugging: Agent loop ALREADY running for SID {sid}. Reusing existing session."
                )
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

            logger.debug(
                f"maybe_start_agent_loop: Returning event stream for SID={sid}",
                extra={'session_id': sid}
            )
            return event_stream
        finally:
            self._active_requests.pop(sid, None)

    async def _get_event_stream(
        self, sid: str, user_id: str
    ) -> EventStream | None:
        logger.debug(
            f'_get_event_stream: Attempting to get event stream for SID={sid}, UserID={user_id}',
            extra={'session_id': sid, 'user_id': user_id}
        )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            if user_id and session.user_id != user_id:
                logger.error(
                    f"_get_event_stream: UserID mismatch! Requested UserID={user_id} but session SID={sid} belongs to UserID={session.user_id}. Denying stream access.",
                    extra={'session_id': sid, 'user_id': user_id, 'session_user_id': session.user_id}
                )
                return None
            logger.debug(
                f'_get_event_stream: Found local agent loop session for SID={sid}. Returning its event stream.',
                extra={'session_id': sid}
            )
            return session.agent_session.event_stream

        logger.warning(
            f"_get_event_stream: No local agent loop session found for SID={sid}.",
            extra={'session_id': sid}
        )
        return None

    async def send_to_event_stream(self, connection_id: str, data: dict):
        action_type = data.get("action", "N/A") if isinstance(data, dict) else "N/A"
        logger.debug(
            f"send_to_event_stream: Received event for ConnID={connection_id}. Action: {action_type}",
            extra={'connection_id': connection_id}
        )
        sid = self._local_connection_id_to_session_id.get(connection_id)
        if not sid:
            logger.error(
                f"send_to_event_stream: No SID mapping found for ConnID={connection_id}. Cannot dispatch event.",
                extra={'connection_id': connection_id}
            )
            raise RuntimeError(f'no_connected_session:{connection_id}')

        logger.debug(
            f"send_to_event_stream: Found SID={sid} for ConnID={connection_id}. Looking for session.",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            logger.debug(
                f"send_to_event_stream: Dispatching event (Action: {action_type}) to session SID={sid} via ConnID={connection_id}",
                extra={'session_id': sid, 'connection_id': connection_id}
            )
            await session.dispatch(data)
            logger.debug(
                f"send_to_event_stream: Successfully dispatched event to session SID={sid}",
                extra={'session_id': sid, 'connection_id': connection_id}
            )
            return

        logger.error(
            f"send_to_event_stream: Found SID={sid} for ConnID={connection_id}, but no active session instance found in _local_agent_loops_by_sid.",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        raise RuntimeError(f'no_connected_session:{connection_id}:{sid}')


    async def disconnect_from_session(self, connection_id: str):
        """Handle WebSocket disconnection - this is the ONLY place conversations should be detached."""
        sid = self._local_connection_id_to_session_id.pop(connection_id, None)
        if not sid:
            logger.warning(
                f"disconnect_from_session: No session mapping found for connection {connection_id}",
                extra={'connection_id': connection_id}
            )
            return
        logger.debug(
            f"disconnect_from_session: Processing disconnect for connection {connection_id}, session {sid}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        # Detach the conversation for this connection
        async with self._conversations_lock:
            if sid in self._active_conversations:
                conversation, count = self._active_conversations[sid]
                if count > 1:
                    # Other connections still active
                    self._active_conversations[sid] = (conversation, count - 1)
                    logger.debug(
                        f"disconnect_from_session: Decremented active count for SID={sid} to {count - 1}. Still active.",
                        extra={'session_id': sid}
                    )
                else:
                    # Last connection disconnected - move to detached pool
                    self._active_conversations.pop(sid)
                    self._detached_conversations[sid] = (conversation, time.time())
                    logger.debug(
                        f"disconnect_from_session: Last connection disconnected for SID={sid}. Moved to detached pool for immediate cleanup.",
                        extra={'session_id': sid}
                    )
            else:
                logger.warning(
                    f"disconnect_from_session: Session {sid} not found in active conversations",
                    extra={'session_id': sid}
                )


    async def close_session(self, sid: str):
        logger.info(
            f"🔍plan_debugging: close_session called for SID {sid}"
        )
        logger.debug(
            f"close_session: Request received to close session SID={sid}",
            extra={'session_id': sid}
        )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            logger.debug(
                f"close_session: Session SID={sid} found. Proceeding with closure.",
                extra={'session_id': sid}
            )
            await self._close_session(sid)
        else:
            logger.warning(
                f"close_session: Request to close session SID={sid}, but no active session found in _local_agent_loops_by_sid.",
                extra={'session_id': sid}
            )

    async def _close_session(self, sid: str):
        logger.info(
            f"🔍plan_debugging: _close_session called. "
            f"SID: {sid}, Session exists: {sid in self._local_agent_loops_by_sid}"
        )
        logger.debug(
            f'_close_session: Starting closure process for SID={sid}',
            extra={'session_id': sid}
        )
        connection_ids_to_remove = [
            connection_id
            for connection_id, conn_sid in self._local_connection_id_to_session_id.items()
            if sid == conn_sid
        ]
        if connection_ids_to_remove:
            logger.debug(
                f'_close_session: Removing {len(connection_ids_to_remove)} connection mappings associated with SID={sid}: {connection_ids_to_remove}',
                extra={'session_id': sid}
            )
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
            logger.debug(
                f'_close_session: Calling session.close() for SID={session.sid}',
                extra={'session_id': sid}
            )
            await session.close()
            logger.debug(
                f'_close_session: Successfully closed session SID={session.sid}',
                extra={'session_id': sid}
            )
        except Exception as e:
            logger.error(
                f"_close_session: Error during session.close() for SID={sid}: {e}",
                exc_info=True,
                extra={'session_id': sid}
            )

    def _verify_session_tracking(self, context: str):
        """Debug method to verify session tracking state"""
        logger.info(
            f"🔍plan_debugging: VERIFY SESSION TRACKING at {context} - "
            f"Total agent loops: {len(self._local_agent_loops_by_sid)}, "
            f"Total connections: {len(self._local_connection_id_to_session_id)}, "
            f"Active conversations: {len(self._active_conversations)}, "
            f"Detached conversations: {len(self._detached_conversations)}"
        )
    
        # Log all active sessions
        for sid in self._local_agent_loops_by_sid:
            logger.info(
                f"🔍plan_debugging: Active session: {sid}"
            )

    def log_timing_analysis(self):
        """Call this to analyze timing patterns"""
        logger.info(
            f"🔍plan_debugging: TIMING ANALYSIS - "
            f"Active API requests: {len(_active_api_requests)}, "
            f"Active WS connections: {len(_ws_connection_times)}, "
            f"Active manager requests: {len(self._active_requests)}"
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
        logger.debug(f"StandaloneConversationManager.get_instance: Creating new instance.")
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
        def callback(event, *args, **kwargs):
            call_async_from_sync(
                self._update_conversation_for_event,
                GENERAL_TIMEOUT,
                user_id,
                conversation_id,
            )
        return callback

    async def _update_conversation_for_event(
        self, user_id: str, conversation_id: str, event=None
    ):
        conversation_store = await self._get_conversation_store(user_id)
        conversation = await conversation_store.get_metadata(conversation_id)
        conversation.last_updated_at = datetime.now(timezone.utc)
        
        # Update cost/token metrics if event has llm_metrics
        if event and hasattr(event, 'llm_metrics') and event.llm_metrics:
            metrics = event.llm_metrics
            
            # Update accumulated cost
            if hasattr(metrics, 'accumulated_cost'):
                conversation.accumulated_cost = metrics.accumulated_cost
            
            # Update token usage
            if hasattr(metrics, 'accumulated_token_usage'):
                token_usage = metrics.accumulated_token_usage
                conversation.prompt_tokens = token_usage.prompt_tokens
                conversation.completion_tokens = token_usage.completion_tokens
                conversation.total_tokens = (
                    token_usage.prompt_tokens + token_usage.completion_tokens
                )
        
        await conversation_store.save_metadata(conversation)


def _last_updated_at_key(conversation: ConversationMetadata) -> float:
    last_updated_at = conversation.last_updated_at
    if last_updated_at is None:
        logger.debug(
            f"_last_updated_at_key: Conversation SID={conversation.conversation_id} has None last_updated_at. Using 0.0 for sorting."
        )
        return 0.0
    return last_updated_at.timestamp()
'''


# Frontend:-
## frontend\src\api\github.ts:-
'''
import { extractNextPageFromLink } from "#/utils/extract-next-page-from-link";
import { openHands } from "./open-hands-axios";
import type { GitHubRepository } from "./open-hands.types"; // ✅ add this import

// App installation scoped repos (already OK)
export const retrieveGitHubAppRepositories = async (
  installationIndex: number,
  installations: number[],
  page = 1,
  per_page = 30,
) => {
  const installationId = installations[installationIndex];
  const response = await openHands.get<GitHubRepository[]>(
    "/api/github/repositories",
    {
      params: {
        sort: "pushed",
        page,
        per_page,
        installation_id: installationId,
      },
    },
  );

  const link =
    response.data.length > 0 && response.data[0].link_header
      ? response.data[0].link_header
      : "";
  const nextPage = extractNextPageFromLink(link);

  let nextInstallation: number | null;
  if (nextPage) nextInstallation = installationIndex;
  else if (installationIndex + 1 < installations.length)
    nextInstallation = installationIndex + 1;
  else nextInstallation = null;

  return { data: response.data, nextPage, installationIndex: nextInstallation };
};

// ❌ Old (no installation_id) -> ✅ New (requires installationId)
export const retrieveGitHubUserRepositories = async (
  installationId: number,
  page = 1,
  per_page = 30,
) => {
  const response = await openHands.get<GitHubRepository[]>(
    "/api/github/repositories",
    {
      params: {
        sort: "pushed",
        page,
        per_page,
        installation_id: installationId,
      },
    },
  );

  const link =
    response.data.length > 0 && response.data[0].link_header
      ? response.data[0].link_header
      : "";
  const nextPage = extractNextPageFromLink(link);
  return { data: response.data, nextPage };
};

'''
## frontend\src\api\open-hands-axios.ts:-
'''
/* FILE STATUS: REWRITE (2025-07-03)
 * Path: frontend/src/api/open-hands-axios.ts
 * Summary: Fixed token refresh race conditions
 */

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { supabase } from '#/lib/supabaseClient';

export const openHands = axios.create({
  baseURL:
    import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/+$/, '') ||
    window.location.origin,
  withCredentials: false,
});

export function setAuthTokenHeader(token: string | null) {
  if (token) {
    openHands.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete openHands.defaults.headers.common.Authorization;
  }
}

export function removeAuthTokenHeader() {
  delete openHands.defaults.headers.common.Authorization;
}

// REQUEST interceptor - always get fresh token
openHands.interceptors.request.use(async (config) => {
  // Always get fresh session to avoid expired tokens
  try {
    const { data, error } = await supabase.auth.getSession();
    
    // If session is expired, refresh it
    if (error || !data.session) {
      const refreshResult = await supabase.auth.refreshSession();
      if (refreshResult.data?.session?.access_token) {
        config.headers!.Authorization = `Bearer ${refreshResult.data.session.access_token}`;
      }
    } else if (data.session?.access_token) {
      config.headers!.Authorization = `Bearer ${data.session.access_token}`;
    }
  } catch (e) {
    console.error('[Axios] Failed to get/refresh session:', e);
  }

  // Remove GitHub token header (not needed in P1)
  if (config.headers) {
    delete (config.headers as any)['X-GitHub-Token'];
  }

  return config;
});

// RESPONSE interceptor - handle 401s
let isRefreshing = false;
let refreshQueue: ((token?: string) => void)[] = [];

openHands.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalConfig = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Only retry on 401 and if not already retried
    if (error.response?.status === 401 && !originalConfig._retry) {
      originalConfig._retry = true;

      if (isRefreshing) {
        // Wait for ongoing refresh
        return new Promise<AxiosResponse>((resolve, reject) => {
          refreshQueue.push((token) => {
            if (token) {
              originalConfig.headers!.Authorization = `Bearer ${token}`;
              resolve(openHands(originalConfig));
            } else {
              reject(error);
            }
          });
        });
      }

      isRefreshing = true;

      try {
        const { data, error: refreshErr } = await supabase.auth.refreshSession();
        
        if (refreshErr || !data.session) {
          throw refreshErr || new Error('Session refresh failed');
        }

        const newToken = data.session.access_token;
        
        // Process queued requests
        refreshQueue.forEach(cb => cb(newToken));
        refreshQueue = [];
        
        // Retry original request
        originalConfig.headers!.Authorization = `Bearer ${newToken}`;
        return openHands(originalConfig);
        
      } catch (refreshError) {
        // Refresh failed - logout
        refreshQueue.forEach(cb => cb(undefined));
        refreshQueue = [];
        await supabase.auth.signOut();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
'''
## frontend\src\api\open-hands.ts:-
'''
/* FILE STATUS: UPDATED
 * Path: frontend/src/api/open-hands.ts
 * Action: ADD AGENT CONFIGURATION METHODS
 * Changes: [Added agent configuration API methods]
 */
import {
  SaveFileSuccessResponse,
  FileUploadSuccessResponse,
  Feedback,
  FeedbackResponse,
  ErrorResponse,
  GetConfigResponse,
  GetVSCodeUrlResponse,
  Conversation,
  ResultSet,
  GetTrajectoryResponse,
  GitHubRepository,
  SuggestedTask,
  GitHubBranch,
} from "./open-hands.types";
import { openHands } from "./open-hands-axios";
import { ApiSettings, PostApiSettings } from "#/types/settings";
import {
  GetMultiAgentConfigResponse,
  PostMultiAgentConfig,
} from "#/types/agent-config";

class OpenHands {
  // === Options ===
  static async getModels(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/models");
    return data;
  }

  static async getAgents(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/agents");
    return data;
  }

  static async getSecurityAnalyzers(): Promise<string[]> {
    const { data } = await openHands.get<string[]>(
      "/api/options/security-analyzers",
    );
    return data;
  }

  static async getConfig(): Promise<GetConfigResponse> {
    const { data } = await openHands.get<GetConfigResponse>(
      "/api/options/config",
    );
    return data;
  }

  // === Conversation Files ===
  static async getFiles(
    conversationId: string,
    path?: string,
  ): Promise<string[]> {
    const url = `/api/conversations/${conversationId}/list-files`;
    const { data } = await openHands.get<string[]>(url, { params: { path } });
    return data;
  }

  static async getFile(conversationId: string, path: string): Promise<string> {
    const url = `/api/conversations/${conversationId}/select-file`;
    const { data } = await openHands.get<{ code: string }>(url, {
      params: { file: path },
    });
    return data.code;
  }

  static async saveFile(
    conversationId: string,
    path: string,
    content: string,
  ): Promise<SaveFileSuccessResponse> {
    const url = `/api/conversations/${conversationId}/save-file`;
    const { data } = await openHands.post<
      SaveFileSuccessResponse | ErrorResponse
    >(url, { filePath: path, content });
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  static async uploadFiles(
    conversationId: string,
    files: File[],
  ): Promise<FileUploadSuccessResponse> {
    const url = `/api/conversations/${conversationId}/upload-files`;
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const { data } = await openHands.post<
      FileUploadSuccessResponse | ErrorResponse
    >(url, formData);
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  // === Feedback ===
  static async submitFeedback(
    conversationId: string,
    feedback: Feedback,
  ): Promise<FeedbackResponse> {
    const url = `/api/conversations/${conversationId}/submit-feedback`;
    const { data } = await openHands.post<FeedbackResponse>(url, feedback);
    return data;
  }

  // === Workspace / Runtime ===
  static async getWorkspaceZip(conversationId: string): Promise<Blob> {
    const url = `/api/conversations/${conversationId}/zip-directory`;
    const response = await openHands.get(url, { responseType: "blob" });
    return response.data;
  }

  static async getVSCodeUrl(
    conversationId: string,
  ): Promise<GetVSCodeUrlResponse> {
    const { data } = await openHands.get<GetVSCodeUrlResponse>(
      `/api/conversations/${conversationId}/vscode-url`,
    );
    return data;
  }

  static async getRuntimeId(
    conversationId: string,
  ): Promise<{ runtime_id: string }> {
    const { data } = await openHands.get<{ runtime_id: string }>(
      `/api/conversations/${conversationId}/config`,
    );
    return data;
  }

  static async getTrajectory(
    conversationId: string,
  ): Promise<GetTrajectoryResponse> {
    const { data } = await openHands.get<GetTrajectoryResponse>(
      `/api/conversations/${conversationId}/trajectory`,
    );
    return data;
  }

  // === Conversation Management ===
  static async getUserConversations(): Promise<Conversation[]> {
    const { data } = await openHands.get<ResultSet<Conversation>>(
      "/api/conversations?limit=9",
    );
    return data.results;
  }

  static async deleteUserConversation(conversationId: string): Promise<void> {
    await openHands.delete(`/api/conversations/${conversationId}`);
  }

  static async updateUserConversation(
    conversationId: string,
    conversation: Partial<Omit<Conversation, "conversation_id">>,
  ): Promise<void> {
    await openHands.patch(`/api/conversations/${conversationId}`, conversation);
  }

  static async createConversation(
    selectedRepository?: string,
    selectedBranch?: string,  // Branch as second parameter
    initialUserMsg?: string,
    imageUrls?: string[],      // This should be imageUrls, not files
    replayJson?: string,
  ): Promise<Conversation> {
    const body = {
      selected_repository: selectedRepository,
      selected_branch: selectedBranch,  // Include branch in request body
      initial_user_msg: initialUserMsg,
      image_urls: imageUrls,
      replay_json: replayJson,
    };
    
    console.log('Creating conversation with:', {
      repository: selectedRepository,
      branch: selectedBranch,  // Debug log to verify branch is passed
    });
    
    const { data } = await openHands.post<Conversation>(
      "/api/conversations",
      body,
    );
    return data;
  }

  static async getConversation(
    conversationId: string,
  ): Promise<Conversation | null> {
    const { data } = await openHands.get<Conversation | null>(
      `/api/conversations/${conversationId}`,
    );
    return data;
  }

  // === Settings ===
  static async getSettings(): Promise<ApiSettings> {
    const { data } = await openHands.get<ApiSettings>("/api/settings");
    return data;
  }

  static async saveSettings(
    settings: Partial<PostApiSettings>,
  ): Promise<boolean> {
    const response = await openHands.post("/api/settings", settings);
    return response.status === 200;
  }

  // === Agent Configuration ===
  static async getAgentConfig(): Promise<GetMultiAgentConfigResponse> {
    const { data } =
      await openHands.get<GetMultiAgentConfigResponse>("/api/agent-config");
    return data;
  }

  static async updateAgentConfig(config: PostMultiAgentConfig): Promise<void> {
    await openHands.post("/api/agent-config", config);
  }

  static async validateAgentConfig(): Promise<{
    valid: boolean;
    missing_api_keys: string[];
    providers_status: Record<
      string,
      {
        required: boolean;
        configured: boolean;
        agents_affected: string[];
      }
    >;
    configuration_mode: string;
    message: string;
  }> {
    const { data } = await openHands.get("/api/agent-config/validate");
    return data;
  }

  static async getAgentMetadata(): Promise<{
    agents: string[];
    metadata: Record<string, any>;
  }> {
    const { data } = await openHands.get<{
      agents: string[];
      metadata: Record<string, any>;
    }>("/api/agent-metadata");
    return data;
  }

  // === Prompt Enhancement ===
  static async enhancePrompt(message: string): Promise<Response> {
    const response = await fetch("/api/enhance-prompt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response;
  }

  // === Billing ===
  static async createCheckoutSession(amount: number): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-checkout-session",
      { amount },
    );
    return data.redirect_url;
  }

  static async createBillingSessionResponse(): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-customer-setup-session",
    );
    return data.redirect_url;
  }

  static async getBalance(): Promise<string> {
    const { data } = await openHands.get<{ credits: string }>(
      "/api/billing/credits",
    );
    return data.credits;
  }

  // === GitHub API ===
  static async getGitHubUserInstallationIds(): Promise<number[]> {
    const response = await openHands.get<number[]>("/api/github/installations");
    return response.data;
  }

  static async searchGitHubRepositories(
    query: string,
    per_page = 5,
    installation_id: number,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/search/repositories",
      { params: { query, per_page, installation_id } } // 👈 add installation_id
    );
    return response.data;
  }

  static async bindGitHubInstallation(payload: {
    installation_id: number;
    account_login?: string;
    account_type?: "User" | "Organization";
  }): Promise<{ ok: boolean }> {
    const { data } = await openHands.post<{ ok: boolean }>(
      "/api/github/installations/bind",
      payload,
    );
    return data;
  }

  static async getGitHubRepositories(
    page = 1,
    per_page = 10,
    sort = "pushed",
    installation_id?: number,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/repositories",
      {
        params: { page, per_page, sort, installation_id },
      },
    );
    return response.data;
  }

  static async getSuggestedGitHubTasks(): Promise<SuggestedTask[]> {
    const response = await openHands.get<SuggestedTask[]>(
      "/api/github/suggested-tasks",
    );
    return response.data;
  }

  // Add this method to the OpenHands class
  static async getGitHubBranches(
    owner: string,
    repo: string,
    installation_id: number,
  ): Promise<GitHubBranch[]> {
    const response = await openHands.get<GitHubBranch[]>(
      `/api/github/repositories/${owner}/${repo}/branches`,
      { params: { installation_id } },
    );
    return response.data;
  }
}

export default OpenHands;

'''
## frontend\src\api\open-hands.types.ts:-
'''
/* FILE STATUS: SIMPLIFIED
 * Path: frontend/src/api/open-hands.types.ts
 * Action: SIMPLIFY PREVIEW TYPES
 * Changes: [Simplified preview types for agent-driven app management]
 */
import { ProjectStatus } from "#/components/features/conversation-panel/conversation-state-indicator";

export interface ErrorResponse {
  error: string;
}

export interface SaveFileSuccessResponse {
  message: string;
}

export interface FileUploadSuccessResponse {
  message: string;
  uploaded_files: string[];
  skipped_files: { name: string; reason: string }[];
}

export interface FeedbackBodyResponse {
  message: string;
  feedback_id: string;
  password: string;
}

export interface FeedbackResponse {
  statusCode: number;
  body: FeedbackBodyResponse;
}

export interface Feedback {
  version: string;
  email: string;
  token: string;
  polarity: "positive" | "negative";
  permissions: "public" | "private";
  trajectory: unknown[];
}

export interface GetConfigResponse {
  APP_MODE: "saas" | "oss";
  APP_SLUG?: string;
  GITHUB_CLIENT_ID: string;
  POSTHOG_CLIENT_KEY: string;
  STRIPE_PUBLISHABLE_KEY?: string;
  FEATURE_FLAGS: {
    ENABLE_BILLING: boolean;
    HIDE_LLM_SETTINGS: boolean;
  };
}

export interface GetVSCodeUrlResponse {
  vscode_url: string | null;
  error?: string;
}

export interface GetTrajectoryResponse {
  trajectory: unknown[] | null;
  error?: string;
}

export interface Conversation {
  conversation_id: string;
  title: string;
  selected_repository: string | null;
  last_updated_at: string;
  created_at: string;
  status: ProjectStatus;
}

export interface ResultSet<T> {
  results: T[];
  next_page_id: string | null;
}

// === Preview / Running Apps Types (Simplified) ===
export interface AppIsRunningEvent {
  app_is_running: boolean;
  port?: number;
}

// === GitHub Types ===
export interface GitHubRepository {
  id: number;
  full_name: string;
  stargazers_count?: number | null;
  html_url?: string;
  description?: string | null;
  link_header?: string | null;
}

export interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  company?: string | null;
  name?: string | null;
  email?: string | null;
}

// Corresponds to TaskType enum in Python
export enum TaskType {
  MERGE_CONFLICTS = "MERGE_CONFLICTS",
  FAILING_CHECKS = "FAILING_CHECKS",
  UNRESOLVED_COMMENTS = "UNRESOLVED_COMMENTS",
  OPEN_ISSUE = "OPEN_ISSUE",
  OPEN_PR = "OPEN_PR",
}

// Corresponds to SuggestedTask model in Python
export interface SuggestedTask {
  task_type: TaskType;
  repo: string;
  issue_number: number;
  title: string;
}

export interface GitHubBranch {
  name: string;
  protected: boolean;
  commit: {
    sha: string;
    url: string;
  };
}
'''
## frontend\src\hooks\query\use-search-repositories.ts:-
'''
import { useQuery } from "@tanstack/react-query";
import OpenHands from "#/api/open-hands";

export function useSearchRepositories(query: string, installationId: number | null) {
  return useQuery({
    queryKey: ["repositories", "search", query, installationId],
    queryFn: () => OpenHands.searchGitHubRepositories(query, 3, installationId as number),
    enabled: !!query && typeof installationId === "number",
    select: (data) => data.map((repo) => ({ ...repo, is_public: true })),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}
'''
## frontend\src\hooks\query\use-user-repositories.ts:-
'''
import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import { retrieveGitHubUserRepositories } from "#/api/github";

export const useUserRepositories = (installationId: number | null) => {
  const repos = useInfiniteQuery({
    queryKey: ["repositories", "user", installationId],
    queryFn: async ({ pageParam }) =>
      retrieveGitHubUserRepositories(installationId as number, pageParam ?? 1, 100),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: typeof installationId === "number",
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  const { isSuccess, isFetchingNextPage, hasNextPage, fetchNextPage } = repos;
  React.useEffect(() => {
    if (!isFetchingNextPage && isSuccess && hasNextPage) fetchNextPage();
  }, [isFetchingNextPage, isSuccess, hasNextPage, fetchNextPage]);

  return repos;
};

'''
## frontend\src\hooks\query\use-app-installations.ts:-
'''
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/query/use-app-installations.ts
 * Action: UPDATE
 * Changes: [Updated useAuth import path][Changed isAuthenticated check to user check]
 */

import { useQuery } from "@tanstack/react-query";
import { useConfig } from "./use-config";
import OpenHands from "#/api/open-hands";
import { useAuth } from "#/context/auth-context";

export const useAppInstallations = () => {
  const { data: config } = useConfig();
  const { user } = useAuth();

  // Authentication check
  const isAuthenticated = !!user;

  return useQuery({
    queryKey: ["installations", isAuthenticated, config?.GITHUB_CLIENT_ID],
    queryFn: OpenHands.getGitHubUserInstallationIds,
    enabled:
      isAuthenticated &&
      !!config?.GITHUB_CLIENT_ID &&
      config?.APP_MODE === "saas",
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
  });
};

'''
## frontend\src\hooks\query\use-app-repositories.ts:-
'''
import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import { retrieveGitHubAppRepositories } from "#/api/github";
import { useAuth } from "#/context/auth-context";
import OpenHands from "#/api/open-hands";

export const useAppRepositories = () => {
  const { user } = useAuth();
  const [installations, setInstallations] = React.useState<number[]>([]);
  
  // Fetch installations directly
  React.useEffect(() => {
    if (user) {
      OpenHands.getGitHubUserInstallationIds()
        .then(ids => setInstallations(ids || []))
        .catch(() => setInstallations([]));
    }
  }, [user]);

  const repos = useInfiniteQuery({
    queryKey: ["repositories", "app", installations],
    queryFn: async ({ pageParam }) => {
      const { repoPage, installationIndex } = pageParam;
      
      if (!installations.length || installationIndex === null) {
        return { data: [], nextPage: null, installationIndex: null };
      }

      return retrieveGitHubAppRepositories(
        installationIndex,  // Now guaranteed to be a number
        installations,
        repoPage || 1,
        30,
      );
    },
    initialPageParam: { installationIndex: 0 as number | null, repoPage: 1 as number | null },
    getNextPageParam: (lastPage) => {
      if (lastPage.nextPage) {
        return {
          installationIndex: lastPage.installationIndex,
          repoPage: lastPage.nextPage,
        };
      }
      if (lastPage.installationIndex !== null && installations.length > 0) {
        return { installationIndex: lastPage.installationIndex, repoPage: 1 };
      }
      return undefined; // Changed from null to undefined for react-query
    },
    enabled: !!user && installations.length > 0,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  // Auto-fetch next page
  const { isSuccess, isFetchingNextPage, hasNextPage, fetchNextPage } = repos;
  React.useEffect(() => {
    if (!isFetchingNextPage && isSuccess && hasNextPage) {
      fetchNextPage();
    }
  }, [isFetchingNextPage, isSuccess, hasNextPage, fetchNextPage]);

  return repos;
};
'''
## frontend\src\components\features\github\github-repo-selector.tsx:-
'''
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Autocomplete,
  AutocompleteItem,
  AutocompleteSection,
} from "@heroui/react";
import { useDispatch } from "react-redux";
import posthog from "posthog-js";
import { I18nKey } from "#/i18n/declaration";
import { setSelectedRepository } from "#/state/initial-query-slice";
import { useConfig } from "#/hooks/query/use-config";
import { sanitizeQuery } from "#/utils/sanitize-query";

interface GitHubRepositorySelectorProps {
  onInputChange: (value: string) => void;
  onSelect: () => void;
  userRepositories: GitHubRepository[];
  publicRepositories: GitHubRepository[];
}
 
export function GitHubRepositorySelector({
  onInputChange,
  onSelect,
  userRepositories,
  publicRepositories,
}: GitHubRepositorySelectorProps) {
  const { t } = useTranslation();
  const { data: config } = useConfig();
  const [selectedKey, setSelectedKey] = React.useState<string | null>(null);

  const allRepositories: GitHubRepository[] = [
    ...publicRepositories.filter(
      (repo) => !userRepositories.find((r) => r.id === repo.id),
    ),
    ...userRepositories,
  ];

  const dispatch = useDispatch();

  const handleRepoSelection = (id: string | null) => {
    const repo = allRepositories.find((r) => r.id.toString() === id);
    if (repo) {
      dispatch(setSelectedRepository(repo.full_name));
      posthog.capture("repository_selected");
      onSelect();
      setSelectedKey(id);
    }
  };

  const handleClearSelection = () => {
    dispatch(setSelectedRepository(null));
  };

  const emptyContent = t(I18nKey.GITHUB$NO_RESULTS);

  return (
    <Autocomplete
      data-testid="github-repo-selector"
      name="repo"
      aria-label="GitHub Repository"
      placeholder={t(I18nKey.LANDING$SELECT_REPO)}
      className="max-w-md" // Add this to limit width
      isVirtualized={false}
      selectedKey={selectedKey}
      inputProps={{
        classNames: {
          inputWrapper: "bg-secondary border-0 !h-8 text-sm rounded-full min-h-0 max-w-md",
          input: "text-foreground placeholder:text-muted-foreground h-full",
        },
      }}
      onSelectionChange={(id) => handleRepoSelection(id?.toString() ?? null)}
      onInputChange={onInputChange}
      clearButtonProps={{ onPress: handleClearSelection }}
      listboxProps={{
        emptyContent,
      }}
      defaultFilter={(textValue, inputValue) =>
        !inputValue ||
        sanitizeQuery(textValue).includes(sanitizeQuery(inputValue))
      }
    >
      {config?.APP_MODE === "saas" &&
        config?.APP_SLUG &&
        ((
          <AutocompleteItem key="install">
            <a
              href={`https://github.com/apps/${config.APP_SLUG}/installations/new`}
              target="_blank"
              rel="noreferrer noopener"
              onClick={(e) => e.stopPropagation()}
            >
              {t(I18nKey.GITHUB$ADD_MORE_REPOS)}
            </a>
          </AutocompleteItem> // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ) as any)}
      {userRepositories.length > 0 && (
        <AutocompleteSection showDivider title={t(I18nKey.GITHUB$YOUR_REPOS)}>
          {userRepositories.map((repo) => (
            <AutocompleteItem
              data-testid="github-repo-item"
              key={repo.id}
              className="data-[selected=true]:bg-accent"
              textValue={repo.full_name}
            >
              {repo.full_name}
            </AutocompleteItem>
          ))}
        </AutocompleteSection>
      )}
      {publicRepositories.length > 0 && (
        <AutocompleteSection showDivider title={t(I18nKey.GITHUB$PUBLIC_REPOS)}>
          {publicRepositories.map((repo) => (
            <AutocompleteItem
              data-testid="github-repo-item"
              key={repo.id}
              className="data-[selected=true]:bg-accent"
              textValue={repo.full_name}
            >
              {repo.full_name}
              <span className="ml-1 text-muted-foreground">
                ({repo.stargazers_count || 0}⭐)
              </span>
            </AutocompleteItem>
          ))}
        </AutocompleteSection>
      )}
    </Autocomplete>
  );
}
'''
## frontend\src\components\features\github\github-repositories-suggestion-box.tsx:-
'''
// Updated version with always visible branch selector
// frontend/src/components/features/github/github-repositories-suggestion-box.tsx

import React from "react";
import { useTranslation } from "react-i18next";
import { User } from "@supabase/supabase-js";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useConfig } from "#/hooks/query/use-config";
import OpenHands from "#/api/open-hands";
import { I18nKey } from "#/i18n/declaration";
import { SuggestionBox } from "#/components/features/suggestions/suggestion-box";
import { GitHubRepositorySelector } from "./github-repo-selector";
import { GitHubBranchSelector } from "./github-branch-selector";
import { useSearchRepositories } from "#/hooks/query/use-search-repositories";
import { useUserRepositories } from "#/hooks/query/use-user-repositories";
import { sanitizeQuery } from "#/utils/sanitize-query";
import { useDebounce } from "#/hooks/use-debounce";
import { BrandButton } from "../settings/brand-button";

interface GitHubRepositoriesSuggestionBoxProps {
  handleSubmit: () => void;
  user: User | null;
}

export function GitHubRepositoriesSuggestionBox({
  handleSubmit,
  user,
}: GitHubRepositoriesSuggestionBoxProps) {
  const { data: config } = useConfig();
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  // Get selected repository from Redux
  const selectedRepository = useSelector((state: any) => state.initialQuery.selectedRepository);

  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const isLoggedIn = !!user;

  // Track installations and a selected installation id
  const [installationIds, setInstallationIds] = React.useState<number[]>([]);
  const [selectedInstallationId, setSelectedInstallationId] =
    React.useState<number | null>(null);
  const hasInstallations = installationIds.length > 0;

  // Fetch installation IDs for the signed-in user
  React.useEffect(() => {
    if (!isLoggedIn) {
      setInstallationIds([]);
      setSelectedInstallationId(null);
      return;
    }
    (async () => {
      try {
        const ids = await OpenHands.getGitHubUserInstallationIds();
        const list = Array.isArray(ids) ? ids : [];
        setInstallationIds(list);
        // auto-select if there is exactly one installation
        if (list.length === 1) setSelectedInstallationId(list[0]);
      } catch {
        setInstallationIds([]);
        setSelectedInstallationId(null);
      }
    })();
  }, [isLoggedIn]);

  // Load repos for the chosen installation (P1 requires installation_id)
  const { data: userRepositoriesPages } = useUserRepositories(
    selectedInstallationId
  );
  const userRepositories =
    userRepositoriesPages?.pages?.flatMap((page: any) => page.data) || [];

  // Search within the chosen installation
  const { data: searchedRepos } = useSearchRepositories(
    sanitizeQuery(debouncedSearchQuery),
    selectedInstallationId
  );

  const handleConnectToGitHub = () => {
    navigate("/login");
  };
  
  // Handle repository selection - maintains existing immediate submit behavior
  const handleRepoSelect = () => {
    // If no branch selected, it will use default (main/master) on backend
    handleSubmit();
  };

  const renderInstallationSelector = () => {
    if (!hasInstallations || installationIds.length <= 1) return null;

    return (
      <div className="mb-3">
        <label
          htmlFor="gh-installation-select"
          className="block text-xs font-medium text-gray-400"
        >
          {t(I18nKey.GITHUB$YOUR_REPOS)} – Select installation
        </label>
        <select
          id="gh-installation-select"
          className="mt-1 w-full rounded-md border border-gray-700 bg-neutral-900 px-3 py-2 text-sm text-white"
          value={selectedInstallationId ?? ""}
          onChange={(e) =>
            setSelectedInstallationId(
              e.target.value ? Number(e.target.value) : null
            )
          }
        >
          <option value="">{t(I18nKey.LANDING$SELECT_REPO)}</option>
          {installationIds.map((id) => (
            <option key={id} value={id}>
              Installation #{id}
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <SuggestionBox
      title={t(I18nKey.LANDING$OPEN_REPO)}
      content={
        isLoggedIn && hasInstallations ? (
          <div className="w-full space-y-2">
            {renderInstallationSelector()}
            {selectedInstallationId ? (
              <>
                <GitHubRepositorySelector
                  onInputChange={setSearchQuery}
                  onSelect={handleRepoSelect}  // Maintains existing behavior
                  publicRepositories={searchedRepos || []}
                  userRepositories={userRepositories}
                />
                
                {/* Branch selector - always visible when repo is selected */}
                {selectedRepository && (
                  <GitHubBranchSelector
                    repository={selectedRepository}
                    installationId={selectedInstallationId}
                  />
                )}
              </>
            ) : (
              <div className="text-sm text-gray-500">
                Please select an installation to view repositories.
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center">
            {/* If logged in but no installation -> send to GitHub App install */}
            {isLoggedIn ? (
              <a
                className="w-full"
                href={`https://github.com/apps/${config?.APP_SLUG}/installations/new`}
                target="_blank"
                rel="noreferrer noopener"
              >
                <BrandButton
                  type="button"
                  variant="secondary"
                  className="h-8 w-full"
                >
                  Install GitHub App (select repos)
                </BrandButton>
              </a>
            ) : (
              <BrandButton
                type="button"
                variant="secondary"
                onClick={handleConnectToGitHub}
                className="h-8 w-full"
              >
                {t(I18nKey.CONNECT_TO_GITHUB_MODAL$CONNECT)}
              </BrandButton>
            )}
          </div>
        )
      }
    />
  );
}
'''
## frontend\src\components\features\github\github-branch-selector.tsx:-
'''
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { Autocomplete, AutocompleteItem } from "@heroui/react";
import OpenHands from "#/api/open-hands";
import { setSelectedBranch } from "#/state/initial-query-slice";

interface GitHubBranchSelectorProps {
  repository: string | null;
  installationId: number | null;
  disabled?: boolean;
}

export function GitHubBranchSelector({
  repository,
  installationId,
  disabled = false
}: GitHubBranchSelectorProps) {
  const dispatch = useDispatch();
  const selectedBranch = useSelector((state: any) => state.initialQuery.selectedBranch);
  const [selectedKey, setSelectedKey] = React.useState<string | null>(null);
  
  // Parse owner and repo from repository string (format: "owner/repo")
  const [owner, repo] = repository?.split("/") || [];
  
  // Fetch branches when repository and installation are available
  const { data: branches, isLoading, error } = useQuery({
    queryKey: ["branches", owner, repo, installationId],
    queryFn: () => OpenHands.getGitHubBranches(owner, repo, installationId!),
    enabled: !!owner && !!repo && !!installationId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
  
  // Auto-select default branch when branches are loaded
  React.useEffect(() => {
    if (branches && branches.length > 0 && !selectedBranch) {
      // Try to find main or master as default
      const defaultBranch = branches.find(b => b.name === "main" || b.name === "master");
      if (defaultBranch) {
        dispatch(setSelectedBranch(defaultBranch.name));
        setSelectedKey(defaultBranch.name);
      } else {
        // Select first branch if no main/master
        dispatch(setSelectedBranch(branches[0].name));
        setSelectedKey(branches[0].name);
      }
    }
  }, [branches, selectedBranch, dispatch]);
  
  const handleBranchChange = (key: string | null) => {
    if (key) {
      dispatch(setSelectedBranch(key));
      setSelectedKey(key);
    }
  };
  
  if (!repository || !installationId) {
    return null;
  }
  
  // Determine placeholder text
  let placeholder = "Select branch";
  if (isLoading) placeholder = "Loading branches...";
  if (error) placeholder = "Error loading branches";
  if (!isLoading && !error && branches?.length === 0) placeholder = "No branches found";
  
  return (
    <Autocomplete
      data-testid="github-branch-selector"
      name="branch"
      aria-label="GitHub Branch"
      placeholder={placeholder}
      className="max-w-md"
      isVirtualized={false}
      isDisabled={disabled || isLoading || !!error || !branches || branches.length === 0}
      selectedKey={selectedKey}
      inputProps={{
        classNames: {
          inputWrapper: "bg-secondary border-0 !h-8 text-sm rounded-full min-h-0 max-w-md",
          input: "text-foreground placeholder:text-muted-foreground h-full",
        },
      }}
      onSelectionChange={(key) => handleBranchChange(key?.toString() ?? null)}
    >
      {branches?.map((branch) => (
        <AutocompleteItem
          key={branch.name}
          className="data-[selected=true]:bg-accent"
          textValue={branch.name}
        >
          <div className="flex items-center justify-between w-full">
            <span>{branch.name}</span>
            {branch.protected && <span className="text-xs">🔒</span>}
          </div>
        </AutocompleteItem>
      )) || []}
    </Autocomplete>
  );
}
'''
## frontend\src\state\initial-query-slice.ts:-
'''
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type SliceState = {
  files: string[]; // base64 encoded images
  initialPrompt: string | null;
  selectedRepository: string | null;
  selectedBranch: string | null;  // ADD THIS
  importedProjectZip: string | null; // base64 encoded zip
};

const initialState: SliceState = {
  files: [],
  initialPrompt: null,
  selectedRepository: null,
  selectedBranch: null,  // ADD THIS
  importedProjectZip: null,
};

export const selectedFilesSlice = createSlice({
  name: "initialQuery",
  initialState,
  reducers: {
    addFile(state, action: PayloadAction<string>) {
      state.files.push(action.payload);
    },
    removeFile(state, action: PayloadAction<number>) {
      state.files.splice(action.payload, 1);
    },
    clearFiles(state) {
      state.files = [];
    },
    setInitialPrompt(state, action: PayloadAction<string>) {
      state.initialPrompt = action.payload;
    },
    clearInitialPrompt(state) {
      state.initialPrompt = null;
    },
    setSelectedRepository(state, action: PayloadAction<string | null>) {
      state.selectedRepository = action.payload;
      // Clear branch when repository changes
      if (!action.payload) {
        state.selectedBranch = null;
      }
    },
    clearSelectedRepository(state) {
      state.selectedRepository = null;
      state.selectedBranch = null;  // Also clear branch
    },
    setSelectedBranch(state, action: PayloadAction<string | null>) {  // ADD THIS
      state.selectedBranch = action.payload;
    },
    clearSelectedBranch(state) {  // ADD THIS
      state.selectedBranch = null;
    },
    setImportedProjectZip(state, action: PayloadAction<string | null>) {
      state.importedProjectZip = action.payload;
    },
  },
});

export const {
  addFile,
  removeFile,
  clearFiles,
  setInitialPrompt,
  clearInitialPrompt,
  setSelectedRepository,
  clearSelectedRepository,
  setSelectedBranch,
  clearSelectedBranch,
  setImportedProjectZip,
} = selectedFilesSlice.actions;
export default selectedFilesSlice.reducer;
'''
## frontend\src\hooks\mutation\use-create-conversation.ts:-
'''
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import posthog from "posthog-js";
import { useDispatch, useSelector } from "react-redux";
import OpenHands from "#/api/open-hands";
import { setInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";

export const useCreateConversation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // Extract selectedBranch along with other values
  const { selectedRepository, selectedBranch, files, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );

  return useMutation({
    mutationFn: async (variables: { q?: string }) => {
      if (variables.q) dispatch(setInitialPrompt(variables.q));

      console.log('Selected branch:', selectedBranch);
      // Pass selectedBranch as the second parameter
      return OpenHands.createConversation(
        selectedRepository || undefined,
        selectedBranch || undefined,  // Pass selected branch here
        variables.q,
        files,
        undefined, // No replay JSON
      );
    },
    onSuccess: async ({ conversation_id: conversationId }, { q }) => {
      posthog.capture("initial_query_submitted", {
        entry_point: "task_form",
        query_character_length: q?.length,
        has_repository: !!selectedRepository,
        has_branch: !!selectedBranch,  // Track branch selection
        has_files: files.length > 0,
      });
      await queryClient.invalidateQueries({
        queryKey: ["user", "conversations"],
      });
      navigate(`/conversations/${conversationId}`);
    },
  });
};
'''
