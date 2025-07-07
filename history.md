# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc. And I have many agents like the main two agents Kooder and Executor and There is small agents avilable for kooder and Executor like General_Executor.

# My Problem:-
When kooder created a plan using planAction i don't find it in the events that stroed that I gave you them for the conversation and this cause error that you will see it in the picture that the agent ask me for the task that I already approved its plan. you have to look at the logs you will to get the source of the problem.

This picture confirm that there is a problem because after I click on appovered and the agent get the message that mean user approved it ask me for what task that I need this affter it generated the plan this mean there is a problem.
Important note the messge that I got it from the agent 'What task should I execute? Please specify the project or feature you're working on.' I don't refresh this is happen at the same time, you can notice this from logs time.


# Instructions:-
1. If you need to inspect in other files not provided related to the problem, Give me their name or path and i'll give you thme and you must to do this before you start sovle the problem.
2. You must identiry the problem not its symptoms, By go deep and if you need to add logs to detect the source of the problem tell me.
3. If you still didn't get the source of the problem, Ask you self if we can get more data to help as via logs to ensure.

# logs that i got:-
'''
16:44:52 - openhands:INFO: agent_controller.py:1028 - 🔍 DELEGATION_DEBUG: Created RecallAction for KooderAgent. Query: I want you to build a full stack todo list and I only need frontend, without database or authanticat..., Recall type: RecallType.WORKSPACE_CONTEXT, Setting as pending: True
16:44:52 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding RecallAction id=3 from USER to stream for agent KooderAgent
16:44:52 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing RecallAction with id=3 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/3.json
16:44:52 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote RecallAction to storage
16:44:52 - openhands:INFO: agent_controller.py:1133 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.LOADING to AgentState.RUNNING. Delegated by: None, Waiting on delegate: False
16:44:52 - openhands:INFO: agent_controller.py:1139 - [Agent Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.LOADING to AgentState.RUNNING
16:44:52 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding AgentStateChangedObservation id=4 from ENVIRONMENT to stream for agent KooderAgent
16:44:52 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing AgentStateChangedObservation with id=4 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/4.json
16:44:52 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote AgentStateChangedObservation to storage
16:44:52 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: MessageAction, Event ID: 1, Agent state: AgentState.RUNNING, Waiting on delegate: False, Has pending action: True
16:44:52 - openhands:INFO: agent_controller.py:376 - 🔍 DELEGATION_DEBUG: should_step returning True - reason: user MessageAction
16:44:52 - openhands:INFO: agent_controller.py:1347 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.RUNNING, waiting_on_delegate: False, pending_action: True, delegated_by: None
16:44:52 - openhands:INFO: agent_controller.py:1355 - 🔍plan_debugging: Entering _step. Agent state: AgentState.RUNNING, waiting_on_delegate: False, pending_action: True
16:44:52 - openhands:INFO: agent_controller.py:1366 - 🔍 DELEGATION_DEBUG: Agent KooderAgent skipping step due to pending action: RecallAction
16:44:52 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: ChangeAgentStateAction, Event ID: 2, Has delegate controller: False
16:44:52 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: ChangeAgentStateAction, Event ID: 2, Source: EventSource.ENVIRONMENT
16:44:52 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received ChangeAgentStateAction, hidden=False
8Ipsa7V8nPDQTrNWAAAA: Sending packet PING data None
INFO:engineio.server:8Ipsa7V8nPDQTrNWAAAA: Sending packet PING data None
16:44:52 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: ChangeAgentStateAction, Event ID: 2, Agent state: AgentState.RUNNING, Waiting on delegate: False, Has pending action: True
16:44:52 - openhands:INFO: agent_controller.py:396 - 🔍 DELEGATION_DEBUG: should_step returning False - reason: Action but no matching conditions
16:44:52 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: RecallAction, Event ID: 3, Has delegate controller: False
16:44:52 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: RecallAction, Event ID: 3, Source: EventSource.USER
16:44:52 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received RecallAction, hidden=False
emitting event "oh_event" to room:82d1d7cf19a64ffe859004857b46d9fc [/]
INFO:socketio.server:emitting event "oh_event" to room:82d1d7cf19a64ffe859004857b46d9fc [/]
emitting event "oh_event" to room:82d1d7cf19a64ffe859004857b46d9fc [/]
16:44:52 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: RecallAction, Event ID: 3, Agent state: AgentState.RUNNING, Waiting on delegate: False, Has pending action: True
16:44:52 - openhands:INFO: agent_controller.py:396 - 🔍 DELEGATION_DEBUG: should_step returning False - reason: Action but no matching conditions
16:44:52 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: AgentStateChangedObservation, Event ID: 4, Has delegate controller: False
16:44:52 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: AgentStateChangedObservation, Event ID: 4, Source: EventSource.ENVIRONMENT
16:44:52 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received AgentStateChangedObservation, hidden=False
16:44:52 - openhands:INFO: agent_controller.py:818 - 🔍 DELEGATION_DEBUG: _handle_observation for KooderAgent. Observation type: AgentStateChangedObservation, Cause: None, Has pending action: True
16:44:52 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: AgentStateChangedObservation, Event ID: 4, Agent state: AgentState.RUNNING, Waiting on delegate: False, Has pending action: True
16:44:52 - openhands:INFO: agent_controller.py:424 - 🔍 DELEGATION_DEBUG: should_step returning False - reason: AgentStateChangedObservation or NullObservation without cause
16:44:52 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding RecallObservation id=5 from ENVIRONMENT to stream for agent KooderAgent
16:44:52 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing RecallObservation with id=5 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/5.json
8Ipsa7V8nPDQTrNWAAAA: Received packet PONG data 
INFO:engineio.server:8Ipsa7V8nPDQTrNWAAAA: Received packet PONG data 
16:44:52 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote RecallObservation to storage
16:44:52 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: RecallObservation, Event ID: 5, Has delegate controller: False
16:44:52 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: RecallObservation, Event ID: 5, Source: EventSource.ENVIRONMENT
16:44:52 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received RecallObservation, hidden=False
16:44:52 - openhands:INFO: agent_controller.py:818 - 🔍 DELEGATION_DEBUG: _handle_observation for KooderAgent. Observation type: RecallObservation, Cause: 3, Has pending action: True
16:44:52 - openhands:INFO: agent_controller.py:846 - 🔍 DELEGATION_DEBUG: Observation matches pending action for KooderAgent. Pending action type: RecallAction, Agent state: AgentState.RUNNING
16:44:52 - openhands:INFO: agent_controller.py:854 - 🔍 DELEGATION_DEBUG: Cleared pending action for KooderAgent
16:44:52 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: RecallObservation, Event ID: 5, Agent state: AgentState.RUNNING, Waiting on delegate: False, Has pending action: False
16:44:52 - openhands:INFO: agent_controller.py:426 - 🔍 DELEGATION_DEBUG: should_step returning True - reason: other Observation type
16:44:52 - openhands:INFO: agent_controller.py:1347 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False, delegated_by: None
16:44:52 - openhands:INFO: agent_controller.py:1355 - 🔍plan_debugging: Entering _step. Agent state: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False
[Agent Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent (KooderAgent)] LEVEL 0 LOCAL_STEP 0 GLOBAL_STEP 0
16:44:52 - openhands:INFO: kooder_agent.py:88 - 🔍plan_debugging: KooderAgent.step() called. Pending actions: 0
16:44:52 - openhands:INFO: kooder_agent.py:114 - 🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: 3. Last message role: user
16:44:52 - openhands:INFO: kooder_agent.py:133 - 🔍plan_debugging: Calling LLM with tools: ['MediaDescriber', 'DesignAssistant', 'For_Executor', 'For_User', 'Finish', 'run_apps']
emitting event "oh_event" to room:82d1d7cf19a64ffe859004857b46d9fc [/]
INFO:socketio.server:emitting event "oh_event" to room:82d1d7cf19a64ffe859004857b46d9fc [/]
8Ipsa7V8nPDQTrNWAAAA: Sending packet MESSAGE data 2["oh_event",{"id":5,"timestamp":"2025-07-07T16:44:52.631304","source":"environment","message":"Added workspace context","cause":3,"observation":"recall","content":"Added workspace context","extras":{"recall_type":"workspace_context","repo_name":"","repo_directory":"","repo_instructions":"","runtime_hosts":{"https://54090.kooder.dev":54090,"https://56098.kooder.dev":56098},"additional_agent_instructions":"","date":"2025-07-07","microagent_knowledge":[]}}]
INFO:engineio.server:8Ipsa7V8nPDQTrNWAAAA: Sending packet MESSAGE data 2["oh_event",{"id":5,"timestamp":"2025-07-07T16:44:52.631304","source":"environment","message":"Added workspace context","cause":3,"observation":"recall","content":"Added workspace context","extras":{"recall_type":"workspace_context","repo_name":"","repo_directory":"","repo_instructions":"","runtime_hosts":{"https://54090.kooder.dev":54090,"https://56098.kooder.dev":56098},"additional_agent_instructions":"","date":"2025-07-07","microagent_knowledge":[]}}]
INFO:     172.18.0.1:59428 - "GET /api/conversations/82d1d7cf19a64ffe859004857b46d9fc/list-files HTTP/1.1" 200 OK
16:44:55 - openhands:WARNING: stream.py:188 - ==> EventStream.close() called for sid=82d1d7cf19a64ffe859004857b46d9fc, agent=KooderAgent
16:44:55 - openhands:INFO: stream.py:212 - EventStream closed for sid=82d1d7cf19a64ffe859004857b46d9fc, agent=KooderAgent
INFO:     172.18.0.1:55704 - "GET /api/conversations/82d1d7cf19a64ffe859004857b46d9fc HTTP/1.1" 200 OK
16:44:59 - openhands:INFO: kooder_agent.py:136 - 🔍plan_debugging: LLM response received. Response ID: chatcmpl-3d1be3cf-9938-4e41-b6b6-54fcb61f936f
16:44:59 - openhands:INFO: kooder_agent.py:138 - 🔍plan_debugging: LLM response parsed into 1 actions: ['AgentOneTask']
16:44:59 - openhands:INFO: kooder_agent.py:142 - 🔍plan_debugging: Action 0: AgentOneTask
16:44:59 - openhands:INFO: kooder_agent.py:172 - 🔍plan_debugging: Found AgentOneTask action
16:44:59 - openhands:INFO: kooder_agent.py:184 - 🔍plan_debugging: Executing microagent OT_Agent.DESIGNER_AGENT for task: {'task': 'Create a detailed design specification for a modern and clean todo list application. The application should be frontend-only. The design should include:\n- A clear and simple layout.\n- Color palette (including primary, secondary, and background colors).\n- Typography (font choices, sizes, and weights).\n- Component specifications for:\n    - Main application container.\n    - Header/Title.\n    - Todo item input form (input field and "Add" button).\n    - Todo list.\n    - Individual todo items (including a checkbox for completion, the task text, and a delete button).\n- Interaction design for adding, completing, and deleting todos.\n- Styling for different states (e.g., completed todo item).'}
16:45:38 - openhands:INFO: kooder_agent.py:114 - 🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: 5. Last message role: assistant
16:45:38 - openhands:INFO: kooder_agent.py:133 - 🔍plan_debugging: Calling LLM with tools: ['MediaDescriber', 'DesignAssistant', 'For_Executor', 'For_User', 'Finish', 'run_apps']
16:45:57 - openhands:WARNING: stream.py:188 - ==> EventStream.close() called for sid=82d1d7cf19a64ffe859004857b46d9fc, agent=KooderAgent
16:45:57 - openhands:INFO: stream.py:212 - EventStream closed for sid=82d1d7cf19a64ffe859004857b46d9fc, agent=KooderAgent
16:45:57 - openhands:WARNING: stream.py:188 - ==> EventStream.close() called for sid=82d1d7cf19a64ffe859004857b46d9fc, agent=ExecutorAgent
16:45:57 - openhands:INFO: stream.py:212 - EventStream closed for sid=82d1d7cf19a64ffe859004857b46d9fc, agent=ExecutorAgent
16:45:59 - openhands:INFO: kooder_agent.py:136 - 🔍plan_debugging: LLM response received. Response ID: chatcmpl-6bb1a430-69ce-415b-9357-e730649cda79
16:45:59 - openhands:INFO: kooder_agent.py:138 - 🔍plan_debugging: LLM response parsed into 1 actions: ['PlanAction']
16:45:59 - openhands:INFO: kooder_agent.py:142 - 🔍plan_debugging: Action 0: PlanAction
16:45:59 - openhands:INFO: kooder_agent.py:144 - 🔍plan_debugging: PlanAction details - phases: 2, wait_for_response: True
16:45:59 - openhands:INFO: kooder_agent.py:145 - 🔍plan_debugging: PlanAction phases content: [{'phase_details': 'I will create a new React application using Vite, a modern build tool that provides a fast development environment. This will set up the basic file structure, dependencies, and configuration needed for the project.\n\n**Key Tasks:**\n- Initialize a Vite project with the React template.\n- Name the project `todo-list-app`.\n- Install necessary dependencies.', 'phase_title': 'Phase 1: Project Setup'}, {'phase_title': 'Phase 2: Frontend Implementation', 'phase_details': "Using the design specifications, I will build the complete frontend for the todo list application. This includes creating all the visual components and implementing the application's logic.\n\n**Key Tasks:**\n- **Component Creation:**\n  - Main application container and layout.\n  - Header component.\n  - Input form for adding new todos.\n  - List component to display todos.\n  - Individual todo item component with checkbox and delete button.\n- **Styling:**\n  - Apply the color palette, typography, and spacing from the design.\n  - Implement light and dark mode styles.\n- **Functionality:**\n  - Implement state management to handle adding, completing, and deleting todos.\n- **Interactivity:**\n  - Add the specified animations and transitions for a smooth user experience."}]
16:45:59 - openhands:INFO: kooder_agent.py:151 - 🔍plan_debugging: Found 1 PlanAction(s) in response
16:45:59 - openhands:INFO: kooder_agent.py:157 - 🔍plan_debugging: Appending PlanAction to pending_actions: PlanAction
16:45:59 - openhands:INFO: kooder_agent.py:158 - 🔍plan_debugging: PlanAction object ID before append: 136689531088256
16:45:59 - openhands:INFO: kooder_agent.py:160 - 🔍plan_debugging: Pending actions after append: 1
16:45:59 - openhands:INFO: kooder_agent.py:164 - 🔍plan_debugging: Breaking out of micro-agent loop due to PlanAction
16:45:59 - openhands:INFO: kooder_agent.py:201 - 🔍plan_debugging: End of step, returning pending action: PlanAction
16:45:59 - openhands:INFO: kooder_agent.py:203 - 🔍plan_debugging: Final return is PlanAction with 2 phases
16:45:59 - openhands:INFO: agent_controller.py:1417 - 🔍 DELEGATION_DEBUG: Agent KooderAgent generated action: PlanAction
16:45:59 - openhands:INFO: agent_controller.py:1481 - 🔍plan_debugging: About to add PlanAction to event stream
16:45:59 - openhands:INFO: agent_controller.py:1482 - 🔍plan_debugging: Action details - id: -1, source: EventSource.AGENT
16:45:59 - openhands:INFO: agent_controller.py:1484 - 🔍plan_debugging: PlanAction phases: [{'phase_details': 'I will create a new React application using Vite, a modern build tool that provides a fast development environment. This will set up the basic file structure, dependencies, and configuration needed for the project.\n\n**Key Tasks:**\n- Initialize a Vite project with the React template.\n- Name the project `todo-list-app`.\n- Install necessary dependencies.', 'phase_title': 'Phase 1: Project Setup'}, {'phase_title': 'Phase 2: Frontend Implementation', 'phase_details': "Using the design specifications, I will build the complete frontend for the todo list application. This includes creating all the visual components and implementing the application's logic.\n\n**Key Tasks:**\n- **Component Creation:**\n  - Main application container and layout.\n  - Header component.\n  - Input form for adding new todos.\n  - List component to display todos.\n  - Individual todo item component with checkbox and delete button.\n- **Styling:**\n  - Apply the color palette, typography, and spacing from the design.\n  - Implement light and dark mode styles.\n- **Functionality:**\n  - Implement state management to handle adding, completing, and deleting todos.\n- **Interactivity:**\n  - Add the specified animations and transitions for a smooth user experience."}]
16:45:59 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding PlanAction id=6 from AGENT to stream for agent KooderAgent
16:45:59 - openhands:INFO: stream.py:432 - 🔍plan_debugging: PlanAction serialized data: {
  "id": 6,
  "timestamp": "2025-07-07T16:45:59.556298",
  "source": "agent",
  "message": "Plan proposed with 2 phases",
  "action": "plan",
  "tool_call_metadata": {
    "function_name": "For_User",
    "tool_call_id": "call_5ec4a389-49ba-43ee-a6b7-dc9055ccfe86",
    "model_response": {
      "id": "chatcmpl-6bb1a430-69ce-415b-9357-e730649cda79",
      "created": 1751906738,
      "model": "gemini-2.5-pro-preview-06-05",
      "object": "chat.completion",
      "system_fingerprint": null,
      "choices": [
        {
          "finish_reason": "stop",
          "index": 0,
          "message": {
            "content": "\nthought\nThe user wants to build a frontend-only todo list application.\nThey have asked me to first design the application and then implement it.\n\n**Mental Sandbox Simulation:**\n1.  **Design Phase:** I need to come up with a design for the todo list. The user said \"think in the app and decide how it will look like\". This is a perfect use case for the `DesignAssistant`. I will ask it to generate a detailed design specification for a modern todo list application. This will cover colors, typography, component specs, and interactions. This fulfills the user's first request.\n\n2.  **Implementation Phase:** After getting the design, I need to implement it. Since it's a new project, I'll need to set up the project structure. A simple frontend application can be built with React, Vue, or Svelte. Given the modern design, I'll choose React with Vite for a fast development experience.\n\n3.  **Decomposition:**\n    *   **Phase 1: Project Setup.** This involves creating a new React project using Vite. This is a `General_Executor` task.\n    *   **Phase 2: Implementation.** This involves taking the design specifications from the `DesignAssistant` and building the React components. This includes the main app layout, header, input form, todo list, and todo items. It also includes implementing the state management for adding, completing, and deleting todos. This is a `FullStack_Executor` task (even though it's frontend only, this executor is for application logic).\n\n4.  **Consolidation Check:** Can these phases be consolidated?\n    *   Phase 1 (Setup) uses `General_Executor`.\n    *   Phase 2 (Implementation) uses `FullStack_Executor`.\n    *   The executors are different, so separating them is valid. Setup must happen before implementation. This is a hard dependency.\n    *   Therefore, a two-phase plan is appropriate.\n\n**Pre-computation/Pre-analysis:**\n*   **Tool Call:** I will call `DesignAssistant` first to get the design specs.\n*   **User Interaction:** I will present the design to the user first. However, the user said \"decide how it will look like and then start implement\", which implies I have the authority to make the design decision and proceed. I will show the plan to the user for confirmation before executing.\n*   **Plan Generation:** I will create a two-phase plan.\n    *   Phase 1: Use `General_Executor` to initialize a React + Vite project.\n    *   Phase 2: Use `FullStack_Executor` to build the UI and logic based on the design from `DesignAssistant`. I will pass the detailed design specs into the task description for the executor.\n\n**Revised Plan:**\n1.  Call `DesignAssistant` to generate the design for a todo list app.\n2.  Present a two-phase plan to the user.\n    *   **Phase 1: Project Setup:** Create a React + Vite application named `todo-list-app`.\n    *   **Phase 2: Frontend Implementation:** Build the todo list application based on the generated design specifications.\n3.  Delegate Phase 1 to `General_Executor`.\n4.  Upon completion, delegate Phase 2 to `FullStack_Executor`, providing the design specs as context.\n\nThe `DesignAssistant` has already been called in the previous turn and the result is available. I can now proceed with creating the plan.\n\nThe user has approved the design by asking me to \"start implement\". I will now create and present the implementation plan.\n\n**Plan:**\n\n*   **Phase 1: Project Setup**\n    *   **Executor:** `General_Executor`\n    *   **Task:** Create a new React application using Vite. The project name should be `todo-list-app`.\n    *   **Reasoning:** This sets up the foundational structure for the application.\n\n*   **Phase 2: Frontend Implementation**\n    *   **Executor:** `FullStack_Executor`\n    *   **Task:** Implement the frontend for the todo list application based on the provided design specifications.\n        *   Create the main application container.\n        *   Implement the header.\n        *   Create the todo input form with an \"Add\" button.\n        *   Create the todo list display.\n        *   Implement the individual todo items with checkbox and delete functionality.\n        *   Implement state management for adding, completing, and deleting todos.\n        *   Apply all styling and animations from the design document.\n    *   **Reasoning:** This phase builds the complete user-facing application. The design specifications from the previous step will be included in the prompt for the executor.\n\nThis looks like a solid plan. I will now present this to the user.I have the design specifications for the todo list application. Here is the plan to build it.\n\nI will create the application in two phases:\n1.  **Project Setup**: I'll start by creating a new React project to provide the basic structure for your application.\n2.  **Frontend Implementation**: Then, I'll build the complete user interface and functionality for the todo list based on the design I created.\n\nI will now proceed with the first phase.",
            "role": "assistant",
            "tool_calls": [
              {
                "index": 0,
                "function": {
                  "arguments": "{\"phases\": [{\"phase_details\": \"I will create a new React application using Vite, a modern build tool that provides a fast development environment. This will set up the basic file structure, dependencies, and configuration needed for the project.\\n\\n**Key Tasks:**\\n- Initialize a Vite project with the React template.\\n- Name the project `todo-list-app`.\\n- Install necessary dependencies.\", \"phase_title\": \"Phase 1: Project Setup\"}, {\"phase_title\": \"Phase 2: Frontend Implementation\", \"phase_details\": \"Using the design specifications, I will build the complete frontend for the todo list application. This includes creating all the visual components and implementing the application's logic.\\n\\n**Key Tasks:**\\n- **Component Creation:**\\n  - Main application container and layout.\\n  - Header component.\\n  - Input form for adding new todos.\\n  - List component to display todos.\\n  - Individual todo item component with checkbox and delete button.\\n- **Styling:**\\n  - Apply the color palette, typography, and spacing from the design.\\n  - Implement light and dark mode styles.\\n- **Functionality:**\\n  - Implement state management to handle adding, completing, and deleting todos.\\n- **Interactivity:**\\n  - Add the specified animations and transitions for a smooth user experience.\"}]}",
                  "name": "For_User"
                },
                "id": "call_5ec4a389-49ba-43ee-a6b7-dc9055ccfe86",
                "type": "function"
              }
            ],
            "function_call": null
          }
        }
      ],
      "usage": {
        "completion_tokens": 1429,
        "prompt_tokens": 17541,
        "total_tokens": 18970,
        "completion_tokens_details": null,
        "prompt_tokens_details": {
          "audio_tokens": null,
          "cached_tokens": 8109
        }
      },
      "vertex_ai_grounding_metadata": [],
      "vertex_ai_safety_results": [],
      "vertex_ai_citation_metadata": []
    },
    "total_calls_in_response": 1
  },
  "llm_metrics": {
    "accumulated_cost": 0.042278750000000004,
    "accumulated_token_usage": {
      "model": "gemini/gemini-2.5-pro-preview-06-05",
      "prompt_tokens": 17541,
      "completion_tokens": 1429,
      "cache_read_tokens": 8109,
      "cache_write_tokens": 0,
      "response_id": ""
    },
    "costs": [],
    "response_latencies": [],
    "token_usages": [
      {
        "model": "gemini/gemini-2.5-pro-preview-06-05",
        "prompt_tokens": 17541,
        "completion_tokens": 1429,
        "cache_read_tokens": 8109,
        "cache_write_tokens": 0,
        "response_id": "chatcmpl-6bb1a430-69ce-415b-9357-e730649cda79"
      }
    ]
  },
  "args": {
    "phases": [
      {
        "phase_details": "I will create a new React application using Vite, a modern build tool that provides a fast development environment. This will set up the basic file structure, dependencies, and configuration needed for the project.\n\n**Key Tasks:**\n- Initialize a Vite project with the React template.\n- Name the project `todo-list-app`.\n- Install necessary dependencies.",
        "phase_title": "Phase 1: Project Setup"
      },
      {
        "phase_title": "Phase 2: Frontend Implementation",
        "phase_details": "Using the design specifications, I will build the complete frontend for the todo list application. This includes creating all the visual components and implementing the application's logic.\n\n**Key Tasks:**\n- **Component Creation:**\n  - Main application container and layout.\n  - Header component.\n  - Input form for adding new todos.\n  - List component to display todos.\n  - Individual todo item component with checkbox and delete button.\n- **Styling:**\n  - Apply the color palette, typography, and spacing from the design.\n  - Implement light and dark mode styles.\n- **Functionality:**\n  - Implement state management to handle adding, completing, and deleting todos.\n- **Interactivity:**\n  - Add the specified animations and transitions for a smooth user experience."
      }
    ],
    "wait_for_response": true
  }
}
16:45:59 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing PlanAction with id=6 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/6.json
16:45:59 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote PlanAction to storage
16:45:59 - openhands:INFO: stream.py:446 - 🔍plan_debugging: Read back PlanAction from storage: {"id": 6, "timestamp": "2025-07-07T16:45:59.556298", "source": "agent", "message": "Plan proposed with 2 phases", "action": "plan", "tool_call_metadata": {"function_name": "For_User", "tool_call_id": "call_5ec4a389-49ba-43ee-a6b7-dc9055ccfe86", "model_response": {"id": "chatcmpl-6bb1a430-69ce-415b-9357-e730649cda79", "created": 1751906738, "model": "gemini-2.5-pro-preview-06-05", "object": "chat.completion", "system_fingerprint": null, "choices": [{"finish_reason": "stop", "index": 0, "message": {"content": "\nthought\nThe user wants to build a frontend-only todo list application.\nThey have asked me to first design the application and then implement it.\n\n**Mental Sandbox Simulation:**\n1.  **Design Phase:** I need to come up with a design for the todo list. The user said \"think in the app and decide how it will look like\". This is a perfect use case for the `DesignAssistant`. I will ask it to generate a detailed design specification for a modern todo list application. This will cover colors, typography, component specs, and interactions. This fulfills the user's first request.\n\n2.  **Implementation Phase:** After getting the design, I need to implement it. Since it's a new project, I'll need to set up the project structure. A simple frontend application can be built with React, Vue, or Svelte. Given the modern design, I'll choose React with Vite for a fast development experience.\n\n3.  **Decomposition:**\n    *   **Phase 1: Project Setup.** This involves creating a new React project using Vite. This is a `General_Executor` task.\n    *   **Phase 2: Implementation.** This involves taking the design specifications from the `DesignAssistant` and building the React components. This includes the main app layout, header, input form, todo list, and todo items. It also includes implementing the state management for adding, completing, and deleting todos. This is a `FullStack_Executor` task (even though it's frontend only, this executor is for application logic).\n\n4.  **Consolidation Check:** Can these phases be consolidated?\n    *   Phase 1 (Setup) uses `General_Executor`.\n    *   Phase 2 (Implementation) uses `FullStack_Executor`.\n    *   The executors are different, so separating them is valid. Setup must happen before implementation. This is a hard dependency.\n    *   Therefore, a two-phase plan is appropriate.\n\n**Pre-computation/Pre-analysis:**\n*   **Tool Call:** I will call `DesignAssistant` first to get the design specs.\n*   **User Interaction:** I will present the design to the user first. However, the user said \"decide how it will look like and then start implement\", which implies I have the authority to make the design decision and proceed. I will show the plan to the user for confirmation before executing.\n*   **Plan Generation:** I will create a two-phase plan.\n    *   Phase 1: Use `General_Executor` to initialize a React + Vite project.\n    *   Phase 2: Use `FullStack_Executor` to build the UI and logic based on the design from `DesignAssistant`. I will pass the detailed design specs into the task description for the executor.\n\n**Revised Plan:**\n1.  Call `DesignAssistant` to generate the design for a todo list app.\n2.  Present a two-phase plan to the user.\n    *   **Phase 1: Project Setup:** Create a React + Vite application named `todo-list-app`.\n    *   **Phase 2: Frontend Implementation:** Build the todo list application based on the generated design specifications.\n3.  Delegate Phase 1 to `General_Executor`.\n4.  Upon completion, delegate Phase 2 to `FullStack_Executor`, providing the design specs as context.\n\nThe `DesignAssistant` has already been called in the previous turn and the result is available. I can now proceed with creating the plan.\n\nThe user has approved the design by asking me to \"start implement\". I will now create and present the implementation plan.\n\n**Plan:**\n\n*   **Phase 1: Project Setup**\n    *   **Executor:** `General_Executor`\n    *   **Task:** Create a new React application using Vite. The project name should be `todo-list-app`.\n    *   **Reasoning:** This sets up the foundational structure for the application.\n\n*   **Phase 2: Frontend Implementation**\n    *   **Executor:** `FullStack_Executor`\n    *   **Task:** Implement the frontend for the todo list application based on the provided design specifications.\n        *   Create the main application container.\n        *   Implement the header.\n        *   Create the todo input form with an \"Add\" button.\n        *   Create the todo list display.\n        *   Implement the individual todo items with checkbox and delete functionality.\n        *   Implement state management for adding, completing, and deleting todos.\n        *   Apply all styling and animations from the design document.\n    *   **Reasoning:** This phase builds the complete user-facing application. The design specifications from the previous step will be included in the prompt for the executor.\n\nThis looks like a solid plan. I will now present this to the user.I have the design specifications for the todo list application. Here is the plan to build it.\n\nI will create the application in two phases:\n1.  **Project Setup**: I'll start by creating a new React project to provide the basic structure for your application.\n2.  **Frontend Implementation**: Then, I'll build the complete user interface and functionality for the todo list based on the design I created.\n\nI will now proceed with the first phase.", "role": "assistant", "tool_calls": [{"index": 0, "function": {"arguments": "{\"phases\": [{\"phase_details\": \"I will create a new React application using Vite, a modern build tool that provides a fast development environment. This will set up the basic file structure, dependencies, and configuration needed for the project.\\n\\n**Key Tasks:**\\n- Initialize a Vite project with the React template.\\n- Name the project `todo-list-app`.\\n- Install necessary dependencies.\", \"phase_title\": \"Phase 1: Project Setup\"}, {\"phase_title\": \"Phase 2: Frontend Implementation\", \"phase_details\": \"Using the design specifications, I will build the complete frontend for the todo list application. This includes creating all the visual components and implementing the application's logic.\\n\\n**Key Tasks:**\\n- **Component Creation:**\\n  - Main application container and layout.\\n  - Header component.\\n  - Input form for adding new todos.\\n  - List component to display todos.\\n  - Individual todo item component with checkbox and delete button.\\n- **Styling:**\\n  - Apply the color palette, typography, and spacing from the design.\\n  - Implement light and dark mode styles.\\n- **Functionality:**\\n  - Implement state management to handle adding, completing, and deleting todos.\\n- **Interactivity:**\\n  - Add the specified animations and transitions for a smooth user experience.\"}]}", "name": "For_User"}, "id": "call_5ec4a389-49ba-43ee-a6b7-dc9055ccfe86", "type": "function"}], "function_call": null}}], "usage": {"completion_tokens": 1429, "prompt_tokens": 17541, "total_tokens": 18970, "completion_tokens_details": null, "prompt_tokens_details": {"audio_tokens": null, "cached_tokens": 8109}}, "vertex_ai_grounding_metadata": [], "vertex_ai_safety_results": [], "vertex_ai_citation_metadata": []}, "total_calls_in_response": 1}, "llm_metrics": {"accumulated_cost": 0.042278750000000004, "accumulated_token_usage": {"model": "gemini/gemini-2.5-pro-preview-06-05", "prompt_tokens": 17541, "completion_tokens": 1429, "cache_read_tokens": 8109, "cache_write_tokens": 0, "response_id": ""}, "costs": [], "response_latencies": [], "token_usages": [{"model": "gemini/gemini-2.5-pro-preview-06-05", "prompt_tokens": 17541, "completion_tokens": 1429, "cache_read_tokens": 8109, "cache_write_tokens": 0, "response_id": "chatcmpl-6bb1a430-69ce-415b-9357-e730649cda79"}]}, "args": {"phases": [{"phase_details": "I will create a new React application using Vite, a modern build tool that provides a fast development environment. This will set up the basic file structure, dependencies, and configuration needed for the project.\n\n**Key Tasks:**\n- Initialize a Vite project with the React template.\n- Name the project `todo-list-app`.\n- Install necessary dependencies.", "phase_title": "Phase 1: Project Setup"}, {"phase_title": "Phase 2: Frontend Implementation", "phase_details": "Using the design specifications, I will build the complete frontend for the todo list application. This includes creating all the visual components and implementing the application's logic.\n\n**Key Tasks:**\n- **Component Creation:**\n  - Main application container and layout.\n  - Header component.\n  - Input form for adding new todos.\n  - List component to display todos.\n  - Individual todo item component with checkbox and delete button.\n- **Styling:**\n  - Apply the color palette, typography, and spacing from the design.\n  - Implement light and dark mode styles.\n- **Functionality:**\n  - Implement state management to handle adding, completing, and deleting todos.\n- **Interactivity:**\n  - Add the specified animations and transitions for a smooth user experience."}], "wait_for_response": true}}
16:45:59 - openhands:INFO: agent_controller.py:1490 - 🔍plan_debugging: Successfully added PlanAction to event stream
16:45:59 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: PlanAction, Event ID: 6, Has delegate controller: False
emitting event "oh_event" to room:82d1d7cf19a64ffe859004857b46d9fc [/]
16:45:59 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: PlanAction, Event ID: 6, Source: EventSource.AGENT
16:45:59 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received PlanAction, hidden=False
andle adding, completing, and deleting todos.\n- **Interactivity:**\n  - Add the specified animations and transitions for a smooth user experience."}],"wait_for_response":true}}]
16:45:59 - openhands:INFO: agent_controller.py:528 - 🔍plan_debugging: Handling PlanAction. Setting state to AWAITING_USER_INPUT.
16:45:59 - openhands:INFO: agent_controller.py:531 - [Agent Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent (KooderAgent)] Plan action received with 2 phases
16:45:59 - openhands:INFO: agent_controller.py:1133 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.RUNNING to AgentState.AWAITING_USER_INPUT. Delegated by: None, Waiting on delegate: False
16:45:59 - openhands:INFO: agent_controller.py:1139 - [Agent Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.RUNNING to AgentState.AWAITING_USER_INPUT
16:45:59 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding AgentStateChangedObservation id=7 from ENVIRONMENT to stream for agent KooderAgent
16:45:59 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing AgentStateChangedObservation with id=7 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/7.json
16:45:59 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote AgentStateChangedObservation to storage
16:45:59 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: PlanAction, Event ID: 6, Agent state: AgentState.AWAITING_USER_INPUT, Waiting on delegate: False, Has pending action: False
16:45:59 - openhands:INFO: agent_controller.py:396 - 🔍 DELEGATION_DEBUG: should_step returning False - reason: Action but no matching conditions
16:45:59 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: AgentStateChangedObservation, Event ID: 7, Has delegate controller: False
16:45:59 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: AgentStateChangedObservation, Event ID: 7, Source: EventSource.ENVIRONMENT
16:45:59 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received AgentStateChangedObservation, hidden=False
16:45:59 - openhands:INFO: agent_controller.py:818 - 🔍 DELEGATION_DEBUG: _handle_observation for KooderAgent. Observation type: AgentStateChangedObservation, Cause: None, Has pending action: False
16:45:59 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: AgentStateChangedObservation, Event ID: 7, Agent state: AgentState.AWAITING_USER_INPUT, Waiting on delegate: False, Has pending action: False
16:45:59 - openhands:INFO: agent_controller.py:400 - 🔍 DELEGATION_DEBUG: should_step returning False - reason: awaiting user input
emitting event "oh_event" to room:82d1d7cf19a64ffe859004857b46d9fc [/]
INFO:socketio.server:emitting event "oh_event" to room:82d1d7cf19a64ffe859004857b46d9fc [/]
8Ipsa7V8nPDQTrNWAAAA: Sending packet MESSAGE data 2["oh_event",{"id":7,"timestamp":"2025-07-07T16:45:59.681759","source":"agent","message":"","observation":"agent_state_changed","content":"","extras":{"agent_state":"awaiting_user_input","reason":""}}]
INFO:engineio.server:8Ipsa7V8nPDQTrNWAAAA: Sending packet MESSAGE data 2["oh_event",{"id":7,"timestamp":"2025-07-07T
16:46:30 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding PlanResponseAction id=4 from USER to stream for agent KooderAgent
16:46:30 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing PlanResponseAction with id=4 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/4.json
16:46:30 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote PlanResponseAction to storage
16:46:30 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: PlanResponseAction, Event ID: 4, Has delegate controller: False
16:46:30 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: PlanResponseAction, Event ID: 4, Source: EventSource.USER
16:46:30 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received PlanResponseAction, hidden=False
16:46:30 - openhands:INFO: agent_controller.py:539 - 🔍plan_debugging: Handling PlanResponseAction. Response: confirmed
16:46:30 - openhands:INFO: agent_controller.py:542 - [Agent Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent (KooderAgent)] Plan response received: confirmed
16:46:30 - openhands:INFO: agent_controller.py:547 - [Agent Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent (KooderAgent)] Plan confirmed by user, resuming execution
16:46:30 - openhands:INFO: agent_controller.py:548 - 🔍plan_debugging: Plan confirmed. Setting agent state to RUNNING.
16:46:30 - openhands:INFO: agent_controller.py:1133 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.AWAITING_USER_INPUT to AgentState.RUNNING. Delegated by: None, Waiting on delegate: False
16:46:30 - openhands:INFO: agent_controller.py:1139 - [Agent Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.AWAITING_USER_INPUT to AgentState.RUNNING
16:46:30 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding AgentStateChangedObservation id=5 from ENVIRONMENT to stream for agent KooderAgent
16:46:30 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing AgentStateChangedObservation with id=5 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/5.json
16:46:30 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote AgentStateChangedObservation to storage
16:46:30 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: PlanResponseAction, Event ID: 4, Agent state: AgentState.RUNNING, Waiting on delegate: False, Has pending action: False
16:46:30 - openhands:INFO: agent_controller.py:389 - 🔍plan_debugging: should_step is True due to PlanResponseAction.
16:46:30 - openhands:INFO: agent_controller.py:392 - 🔍 DELEGATION_DEBUG: should_step returning True - reason: PlanResponseAction
16:46:30 - openhands:INFO: agent_controller.py:1347 - 🔍 DELEGATION_DEBUG: Agent KooderAgent entering _step. State: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False, delegated_by: None
16:46:30 - openhands:INFO: agent_controller.py:1355 - 🔍plan_debugging: Entering _step. Agent state: AgentState.RUNNING, waiting_on_delegate: False, pending_action: False
[Agent Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent (KooderAgent)] LEVEL 0 LOCAL_STEP 0 GLOBAL_STEP 0
16:46:30 - openhands:INFO: kooder_agent.py:88 - 🔍plan_debugging: KooderAgent.step() called. Pending actions: 0
16:46:30 - openhands:INFO: conversation_memory.py:225 - 🔍plan_debugging: Processing PlanResponseAction into user message: 'Plan confirmed – proceed to execution.'
16:46:30 - openhands:INFO: conversation_memory.py:226 - 🔍plan_debugging: PlanResponseAction details - message_id: 6, response_type: confirmed
16:46:30 - openhands:INFO: kooder_agent.py:114 - 🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: 2. Last message role: user
16:46:30 - openhands:INFO: kooder_agent.py:133 - 🔍plan_debugging: Calling LLM with tools: ['MediaDescriber', 'DesignAssistant', 'For_Executor', 'For_User', 'Finish', 'run_apps']
16:46:43 - openhands:INFO: kooder_agent.py:136 - 🔍plan_debugging: LLM response received. Response ID: chatcmpl-24e802c3-0e07-4b50-9749-25cbad0ba531
16:46:43 - openhands:INFO: kooder_agent.py:138 - 🔍plan_debugging: LLM response parsed into 1 actions: ['MessageAction']
16:46:43 - openhands:INFO: kooder_agent.py:142 - 🔍plan_debugging: Action 0: MessageAction
16:46:43 - openhands:INFO: kooder_agent.py:175 - 🔍plan_debugging: Appending non-AgentOneTask action to pending_actions: MessageAction
16:46:43 - openhands:INFO: kooder_agent.py:180 - 🔍plan_debugging: No AgentOneTask found, exiting micro-agent loop
16:46:43 - openhands:INFO: kooder_agent.py:201 - 🔍plan_debugging: End of step, returning pending action: MessageAction
16:46:43 - openhands:INFO: agent_controller.py:1417 - 🔍 DELEGATION_DEBUG: Agent KooderAgent generated action: MessageAction
16:46:43 - openhands:INFO: agent_controller.py:1481 - 🔍plan_debugging: About to add MessageAction to event stream
16:46:43 - openhands:INFO: agent_controller.py:1482 - 🔍plan_debugging: Action details - id: -1, source: EventSource.AGENT
16:46:43 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding MessageAction id=6 from AGENT to stream for agent KooderAgent
16:46:43 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing MessageAction with id=6 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/6.json
16:46:43 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote MessageAction to storage
16:46:43 - openhands:INFO: agent_controller.py:1490 - 🔍plan_debugging: Successfully added MessageAction to event stream
16:46:43 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: AgentStateChangedObservation, Event ID: 5, Has delegate controller: False
16:46:43 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: AgentStateChangedObservation, Event ID: 5, Source: EventSource.ENVIRONMENT
16:46:43 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received AgentStateChangedObservation, hidden=False
16:46:43 - openhands:INFO: agent_controller.py:818 - 🔍 DELEGATION_DEBUG: _handle_observation for KooderAgent. Observation type: AgentStateChangedObservation, Cause: None, Has pending action: False
16:46:43 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: AgentStateChangedObservation, Event ID: 5, Agent state: AgentState.RUNNING, Waiting on delegate: False, Has pending action: False
16:46:43 - openhands:INFO: agent_controller.py:424 - 🔍 DELEGATION_DEBUG: should_step returning False - reason: AgentStateChangedObservation or NullObservation without cause
16:46:43 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: MessageAction, Event ID: 6, Has delegate controller: False
16:46:43 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: MessageAction, Event ID: 6, Source: EventSource.AGENT
16:46:43 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received MessageAction, hidden=False
16:46:43 - openhands:INFO: agent_controller.py:1053 - 🔍 DELEGATION_DEBUG: Created RecallAction for KooderAgent. Query: What task should I execute? Please specify the project or feature you're working on...., Recall type: RecallType.KNOWLEDGE, Setting as pending: True
16:46:43 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding RecallAction id=7 from AGENT to stream for agent KooderAgent
16:46:43 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing RecallAction with id=7 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/7.json
16:46:43 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote RecallAction to storage
16:46:43 - openhands:INFO: agent_controller.py:1133 - 🔍 DELEGATION_DEBUG: Setting agent KooderAgent state from AgentState.RUNNING to AgentState.AWAITING_USER_INPUT. Delegated by: None, Waiting on delegate: False
16:46:43 - openhands:INFO: agent_controller.py:1139 - [Agent Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent (KooderAgent)] Setting agent(KooderAgent) state from AgentState.RUNNING to AgentState.AWAITING_USER_INPUT
16:46:43 - openhands:INFO: stream.py:424 - 🔍plan_debugging: Adding AgentStateChangedObservation id=8 from ENVIRONMENT to stream for agent KooderAgent
16:46:43 - openhands:INFO: stream.py:438 - 🔍plan_debugging: Writing AgentStateChangedObservation with id=8 to users/aa756de0-2da6-410c-88bb-b8df870b26c5/conversations/82d1d7cf19a64ffe859004857b46d9fc/KooderAgent/events/8.json
16:46:43 - openhands:INFO: stream.py:441 - 🔍plan_debugging: Successfully wrote AgentStateChangedObservation to storage
16:46:43 - openhands:INFO: agent_controller.py:354 - 🔍 DELEGATION_DEBUG: should_step called for KooderAgent. Event type: MessageAction, Event ID: 6, Agent state: AgentState.AWAITING_USER_INPUT, Waiting on delegate: False, Has pending action: True
16:46:43 - openhands:INFO: agent_controller.py:396 - 🔍 DELEGATION_DEBUG: should_step returning False - reason: Action but no matching conditions
16:46:43 - openhands:INFO: agent_controller.py:434 - 🔍 DELEGATION_DEBUG: Controller 82d1d7cf19a64ffe859004857b46d9fc-KooderAgent on_event callback. Event type: RecallAction, Event ID: 7, Has delegate controller: False
16:46:43 - openhands:INFO: agent_controller.py:472 - 🔍 DELEGATION_DEBUG: _on_event for KooderAgent. Event type: RecallAction, Event ID: 7, Source: EventSource.AGENT
16:46:43 - openhands:INFO: agent_controller.py:477 - 🔍plan_debugging: _on_event received RecallAction, hidden=False
'''

# Conversion events that saved to show you the plan not saved:-
'''

'''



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
            f"🔍 DELEGATION_DEBUG: AgentController {self.id} initialized. "
            f"Agent: {self.agent.name}, Session: {self.session}, "
            f"Other streams: {list(self.other_agent_streams.keys())}"
        )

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
                "🔍plan_debugging: Handling PlanAction. Setting state to AWAITING_USER_INPUT."
            )
            self.log("info", f"Plan action received with {len(action.phases)} phases")
            self._pending_plan_action = action
            # Plan actions require user response, so set state to awaiting input
            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle PlanResponseAction
        elif isinstance(action, PlanResponseAction):
            logger.info(
                f"🔍plan_debugging: Handling PlanResponseAction. Response: {action.response_type}"
            )
            self.log("info", f"Plan response received: {action.response_type}")
            # Clear the pending plan action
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
            # Import config from shared.py to access azure_o4_mini
            from openhands.server.shared import config as shared_config
            
            agent_config = self.agent_configs.get(action.agent, self.agent.config)
            # Use azure_o4_mini for all delegate agents
            llm_config = shared_config.get_llm_config("azure_o4_mini")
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
from openhands.core.schema.agent import OT_Agent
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
        logger.info(f"🔍plan_debugging: KooderAgent.step() called. Pending actions: {len(self.pending_actions)}")
        
        # Continue with pending actions if any
        if self.pending_actions:
            action_to_return = self.pending_actions.popleft()
            logger.info(f"🔍plan_debugging: Returning pending action: {type(action_to_return).__name__}. Remaining pending: {len(self.pending_actions)}")
            if isinstance(action_to_return, PlanAction):
                logger.info(f"🔍plan_debugging: Returning PlanAction with {len(action_to_return.phases)} phases")
                logger.info(f"🔍plan_debugging: PlanAction phases: {action_to_return.phases}")
            return action_to_return

        # if we're done, go back
        latest_user_message = state.get_last_user_message()
        if latest_user_message and latest_user_message.content.strip() == '/exit':
            logger.info(f"🔍plan_debugging: User exited, returning AgentFinishAction")
            return AgentFinishAction()

        # Set up for microagent loop
        current_state = state
        micro_agent_result = None
        max_micro_agent_calls = 5  # Safety limit to prevent infinite loops
        micro_agent_count = 0

        while micro_agent_count < max_micro_agent_calls:
            # prepare what we want to send to the LLM
            messages = self._get_messages(current_state)
            logger.info(f"🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: {len(messages)}. Last message role: {messages[-1].role if messages else 'None'}")
            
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
            
            logger.info(f"🔍plan_debugging: Calling LLM with tools: {[t['function']['name'] for t in self.tools]}")
            response = self.llm.completion(**params)
            
            logger.info(f"🔍plan_debugging: LLM response received. Response ID: {response.id}")
            actions = kooder_function_calling.response_to_actions(response)
            logger.info(f"🔍plan_debugging: LLM response parsed into {len(actions)} actions: {[type(a).__name__ for a in actions]}")
            
            # Log details of each action
            for i, action in enumerate(actions):
                logger.info(f"🔍plan_debugging: Action {i}: {type(action).__name__}")
                if isinstance(action, PlanAction):
                    logger.info(f"🔍plan_debugging: PlanAction details - phases: {len(action.phases)}, wait_for_response: {action.wait_for_response}")
                    logger.info(f"🔍plan_debugging: PlanAction phases content: {action.phases}")

            # If the LLM returns a plan, we only take the FIRST plan and stop processing further actions from this response.
            # This is a safeguard against the LLM returning multiple plans and causing a loop.
            plan_actions = [action for action in actions if isinstance(action, PlanAction)]
            if plan_actions:
                logger.info(f"🔍plan_debugging: Found {len(plan_actions)} PlanAction(s) in response")
                if len(plan_actions) > 1:
                    logger.warning(f"🔍plan_debugging: LLM returned {len(plan_actions)} plans. Using the first and discarding the rest.")
                
                # We only queue the first plan action
                first_plan = plan_actions[0]
                logger.info(f"🔍plan_debugging: Appending PlanAction to pending_actions: {type(first_plan).__name__}")
                logger.info(f"🔍plan_debugging: PlanAction object ID before append: {id(first_plan)}")
                self.pending_actions.append(first_plan)
                logger.info(f"🔍plan_debugging: Pending actions after append: {len(self.pending_actions)}")
                
                # Since we have a plan, we break out of the micro-agent loop.
                # The plan will be returned in the next call to step().
                logger.info(f"🔍plan_debugging: Breaking out of micro-agent loop due to PlanAction")
                break

            # Check if there's an AgentOneTask action
            agent_one_task = None
            for action in actions:
                if isinstance(action, AgentOneTask):
                    agent_one_task = action
                    logger.info(f"🔍plan_debugging: Found AgentOneTask action")
                    break
                else:
                    logger.info(f"🔍plan_debugging: Appending non-AgentOneTask action to pending_actions: {type(action).__name__}")
                    self.pending_actions.append(action)
            
            # If no AgentOneTask found, exit the loop
            if not agent_one_task:
                logger.info(f"🔍plan_debugging: No AgentOneTask found, exiting micro-agent loop")
                break
                
            # Execute the microagent and get its result
            logger.info(f"🔍plan_debugging: Executing microagent {agent_one_task.agent} for task: {agent_one_task.inputs}")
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
        
        # Final return logic
        if self.pending_actions:
            action_to_return = self.pending_actions.popleft()
            logger.info(f"🔍plan_debugging: End of step, returning pending action: {type(action_to_return).__name__}")
            if isinstance(action_to_return, PlanAction):
                logger.info(f"🔍plan_debugging: Final return is PlanAction with {len(action_to_return.phases)} phases")
        else:
            logger.info(f"🔍plan_debugging: No pending actions, returning AgentFinishAction")
            action_to_return = AgentFinishAction()
        
        return action_to_return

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
            llm_config = agent_to_llm_config.get(action.agent, self.llm.config)
            llm = LLM(config=llm_config)
            
            # Create the OneTaskAgent with the specific agent type
            micro_agent = OneTaskAgent(agent_name=action.agent, llm=llm)
            # logger.info(f"[KooderAgent] Created OneTaskAgent for {action.agent}")

            # Prepare inputs safely whether it's a dict or object
            inputs = action.inputs
            if isinstance(inputs, dict):
                # Handle different input structures based on agent type
                if action.agent == OT_Agent.MEDIA_AGENT:
                    task_context = inputs.get('task_context', '')
                    analysis_focus = inputs.get('analysis_focus', '')
                    media_type = inputs.get('media_type', '')
                    text = (
                        f"Media Type: {media_type}\n"
                        f"Task Context: {task_context}\n"
                        f"Analysis Focus: {analysis_focus}"
                    )
                elif action.agent == OT_Agent.DESIGNER_AGENT:
                    task = inputs.get('task', '')
                    text = f"Design Task: {task}"
                else:
                    # Generic fallback for future agent types
                    text = f"Task: {inputs}"
            else:
                # Handle object inputs
                if hasattr(inputs, 'task_context'):
                    task_context = inputs.task_context
                    analysis_focus = getattr(inputs, 'analysis_focus', '')
                    text = (
                        f"Task: {task_context}\n"
                        f"Analysis Focus: {analysis_focus}"
                    )
                elif hasattr(inputs, 'task'):
                    text = f"Design Task: {inputs.task}"
                else:
                    text = str(inputs)

            # Get image URLs from the last user message if available
            image_urls = []
            last_user_message = state.get_last_user_message()
            if last_user_message and hasattr(last_user_message, 'image_urls'):
                image_urls = last_user_message.image_urls

            # Create the message for the micro agent
            message = Message(
                role='user',
                content=[
                    TextContent(text=text),
                    ImageContent(image_urls=image_urls),
                ],
            )
            
            # logger.info(f"[KooderAgent] Calling micro_agent.step() for {action.agent}")
            result = micro_agent.step(message)
            # logger.info(f"[KooderAgent] Result from {action.agent}: {result[:100]}..." if len(result) > 100 else f"[KooderAgent] Result from {action.agent}: {result}")
            return result

        except Exception as e:
            logger.error(f"[KooderAgent] Error executing microagent {action.agent}: {str(e)}")
            return f"Error in microagent {action.agent} execution: {str(e)}"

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

## openhands\agenthub\kooder\function_calling.py:-
'''
"""This file contains the function calling implementation for different actions.

This is similar to the functionality of `KooderResponseParser`.
"""

import json

from litellm import ( # type: ignore
    ChatCompletionToolParam,
    ModelResponse,
)
from openhands.core.logger import openhands_logger as logger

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
)
from openhands.events.action.files import FileEditAction, FileReadAction
from openhands.events.action.plan import PlanAction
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
                # logger.info(f"🔍plan_debugging: Creating PlanAction from tool call: {arguments}")
                action = PlanAction(
                    phases=arguments['phases'],
                    wait_for_response=True,
                )
                
            # ================================================
            # Planner_For_ExecutorTool (Executor Delegation)
            # ================================================
            elif tool_call.function.name == Planner_For_ExecutorTool['function']['name']:
                if arguments['role'] != 'General_Executor':                
                    action = DelegateToExistingAgentAction(
                        target_agent_name='ExecutorAgent',
                        task_input=arguments,
                        thought=arguments.get('thought', '')
                    )
                    # logger.info(f"Creating DelegateToExistingAgentAction for ExecutorAgent with inputs: {arguments}")
                else:
                    action = AgentDelegateAction(
                        agent='ExecutorAgent',
                        inputs=arguments,
                        role='General_Executor'
                    )
            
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
                action = AgentOneTask(
                    agent=OT_Agent.DESIGNER_AGENT,
                    inputs=arguments,
                )
                # logger.info(f"Creating AgentOneTask for DESIGNER_AGENT with inputs: {arguments}")
            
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

    # logger.info(f"🔍plan_debugging: response_to_actions created {len(actions)} actions total: {[type(a).__name__ for a in actions]}")
    assert len(actions) >= 1
    return actions


def get_tools() -> list[ChatCompletionToolParam]:
    """Return the list of tools available for the KooderAgent."""
    tools = [
        ForMediaDescriberTool,
        ForDesignAssistantTool,  # Added the design assistant tool
        Planner_For_ExecutorTool,
        For_UserTool,
        FinishTool,
        APP_Is_Running,
        # Uncomment these as needed:
        # ForCodeRetrivalTool,
        # CmdRunTool,
    ]    
    return tools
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
            logger.info(f"🔍plan_debugging: PlanResponseAction details - message_id: {action.message_id}, response_type: {action.response_type}")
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

## openhands\events\action\plan.py:-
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

## openhands/events/stream.py:-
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
from openhands.events.action.plan import PlanAction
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
        logger.info(f'🔍plan_debugging: Adding {event_type_name} id={event.id} from {source.name} to stream for agent {self.agent_name or "shared"}')
        
        event._timestamp = datetime.now().isoformat()
        event._source = source  # type: ignore [attr-defined]
        data = event_to_dict(event)
        
        # Add logging here to see the serialized data
        if isinstance(event, PlanAction):
            logger.info(f'🔍plan_debugging: PlanAction serialized data: {json.dumps(data, indent=2)}')
        
        data = self._replace_secrets(data)
        
        if event.id is not None:
            filename_to_write = get_conversation_event_filename(self.sid, event.id, self.user_id, self.agent_name)
            logger.info(f"🔍plan_debugging: Writing {event_type_name} with id={event.id} to {filename_to_write}")
            try:
                self.file_store.write(filename_to_write, json.dumps(data))
                logger.info(f"🔍plan_debugging: Successfully wrote {event_type_name} to storage")
                
                # Immediately read it back to verify
                if isinstance(event, PlanAction):
                    read_back = self.file_store.read(filename_to_write)
                    logger.info(f"🔍plan_debugging: Read back PlanAction from storage: {read_back}")
            except Exception as e:
                logger.error(f"🔍plan_debugging: Failed to write {event_type_name}: {e}", exc_info=True)
        
        self._queue.put(event)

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
