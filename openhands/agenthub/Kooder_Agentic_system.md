# Kooder Agentic System
-------------------------------------------------------------------------------------------
## Structure notice:-
-------------------------------------------------------------------------------------------
## Agents:-
I'll descripe every agent role and tools but I want all agent to have the same project_context to make the agent now the project data and for some agent like kooder and  I need to add, and I need to add action history.

<session_preferences>
clarity_level:  "strict"          # "strict" | "moderate" | "auto"
require_human_on_error: false     # bool
max_auto_retries: 2               # int
notify_channel: "ops-alerts"      # "" = none
</session_preferences>

<project_context>
project_id:        "proj_7a9c"
project_name:      "Acme CRM"
repo_root:         "/workspaces/acme-crm"
default_branch:    "main"
tech_stack:
  frontend:        "Next.js"
  backend:         "FastAPI"
  database:        "Supabase"
</project_context>
-------------------------------------------------------------------------------------------
### Kooder_Agents:-
#### Agent Role and description
• Single entry-point for the user.  
• Decides whether a request is “simple” like run the appliction or remove file(delegate straight to an Executor) or “complex” (escalate to Planner).  
• Streams real-time updates back to the user.

##### Expected input for Kodder(D, U, A)
1. From user:
   - **Feature/task description** – a short, clear summary of what you want (e.g. “Add password-reset via email”).  
   - **Goals & success criteria** – how you’ll know it’s done (e.g. “User receives reset link and can set a new password”).  
   - **Functional requirements** – inputs, outputs, edge cases (e.g. max file size, supported formats).  
   - **Non-functional constraints** – performance targets, security/compliance rules, accessibility.  
   - **Tech-stack preferences** – languages, frameworks, libraries, deployment environment.  
   - **Existing assets or references** – links to repos, design mockups, API docs, database schemas.  
   - **Acceptance tests or QA steps** – unit tests, manual test cases, Gherkin scenarios.  
   - **Timeline & priority** – deadlines, “must-have” vs “nice-to-have.”  
   - **Clarifications** – answers to any follow-up questions the agent might ask when specs are ambiguous.  

2. From Agents:
   - **Task status update** – e.g. `pending`, `in-progress`, `completed`, `blocked`.  
   - **Deliverables/results** – code diffs, documentation links, API specs, design assets.  
   - **Error or exception reports** – stack traces, error messages, failure reasons.  
   - **Clarification requests** – questions about missing or ambiguous requirements.  
   - **Test/QA feedback** – unit-test results, end-to-end test reports, coverage summaries.  
   - **Logs & metrics** – build logs, performance benchmarks, resource usage stats.  
   - **Dependency or environment info** – versions, missing packages, credential needs.  
   - **Proposed next steps** – suggestions for follow-up tasks or refinements.  
   - **Risk or confidence indicators** – warnings about edge cases, performance risks, confidence scores.  

##### Expected output from Kodder (D, U, A)

1. For users  
   - **Live activity feed** – real-time status pings relayed from worker agents  
     *e.g.* “*Planner Agent*: drafting work-plan…”, “*Executor_Backend*: running tests…”.  
   - **Progress milestones** – short human summaries whenever a sub-task reaches *completed*, *failed*, or *blocked*.  
   - **Clarification prompts** – any questions coming from other agents that need user input or approval.  
   - **Result hand-off** – final deliverables: code diffs, PR links, generated files, or demo URLs.  
   - **Next-step suggestions** – optional recommendations after a task finishes (“Deploy to staging?”, “Generate docs?”).

2. For agents  
   - **Structured task payload** – JSON/YAML block with `task_id`, `description`, `inputs`, `expected_outputs`, `priority`, `deadline`.  
   - **Scoped context** – project metadata, relevant history, user prefs, environment variables.  
   - **Upstream answers** – the user’s responses to any previous clarification questions.  
   - **Routing info** – which agent (or tool) should process the task next and any fallback options.  
   - **Feedback channel** – the callback/tool name the agent must call to push status updates, deliverables, or new clarification requests.  

#### Tools/ Functions calling For this agent
1. For_clarifications(This function will be used based on the user choose for the kooder type if kooder_D or Kooder_U, Kooder_A or question from another agent want calrifications from the user to make decisions related to its project/task).
2. For_code_retrival(This will be called olny if we have exist project or in later conversation after the system create project and files this will take the user_query to look ).
3. Executor_General_Agent(simple tasks) like run the project or delete or return the data in certain file like README file,
4. For_planner(This is the main agent that you will delegate User_query, user will ask for creating projects or doing anyting in existing code like update debug or anything else, This agent will handle the task, but if )
5. Update_Conversation_Memory()
6. Update_Porject_Memory()



-------------------------------------------------------------------------------------------
### Code_retrival_Agent:-
#### Agent Role and description
This agent will look at the code strcutre and see files(only paths) that needed to be prepare the file(by creating a shellscript file that contain) 
#### Tools/ Functions calling For this agent

-------------------------------------------------------------------------------------------
### Code_Seeker_Agent(Dynamic):-
#### Agent Role and description

#### Tools/ Functions calling For this agent
5. Update_Conversation_Memory()
6. Update_Porject_Memory()
-------------------------------------------------------------------------------------------
### Code_collector_Agent(Dynamic):-
#### Agent Role and description

#### Tools/ Functions calling For this agent

-------------------------------------------------------------------------------------------
### Planner_Agent(Smart, Thinking, Big Model, Expensive, Slow)(gemini-2.5-flash-preview-04-17,gemini-2.5-pro-preview-03-25, Claude 3.7 Sonnet):-
#### Agent Role and description

#### Tools/ Functions calling For this agent
1. make_search(this tool will use search to search for anything the planner want or Deep search for Better results and complex topics technical or not technical, Whey this agent use it to ensure from anything not work when the executor try to execute part of the plan but not worked and in this case if the executor solved ok if not you will use deep_search to update the plan).
2. For_executor()
3. For_user()
4. Update_system_knowledge(This will only used if there is something the llm assumed and its not correct like )

-------------------------------------------------------------------------------------------
### Executor_Agents:-
#### Agent Role and description
These agents will execute the task that planner provide it. and this will be based on the planner chocies if he choose Executor_Frontend_Agent this mean this agent will get task and will implement it and it will return the task status to make agent take action based on the task status if sucess it will provide the next task if not it will adjust the plan or will ask the user and then adjust the plan
#### Tools/ Functions calling For these agents
1. For_planner()
2. ExecuteBashTool()
3. Update_Conversation_Memory()
4. Update_Porject_Memory()
5. Update_system_knowledge()

#### Executor_Frontend_Agent(Smart, Thinking, Big Model, Expensive, Slow)(Smart, Thinking, Big Model, Expensive, Slow)(gemini-2.5-flash-preview-04-17,gemini-2.5-pro-preview-03-25, Claude 3.7 Sonnet):-

#### Executor_Backend_Agent(Smart, Thinking, Big Model, Expensive, Slow)(Smart, Thinking, Big Model, Expensive, Slow)(gemini-2.5-flash-preview-04-17,gemini-2.5-pro-preview-03-25, Claude 3.7 Sonnet):-

#### Executor_FullStack_Agent(Smart, Thinking, Big Model, Expensive, Slow)(Smart, Thinking, Big Model, Expensive, Slow)(gemini-2.5-flash-preview-04-17,gemini-2.5-pro-preview-03-25, Claude 3.7 Sonnet)):-

#### Executor_Database_Agent(Smart, Thinking, Big Model, Expensive, Slow)(gemini-2.5-flash-preview-04-17,gemini-2.5-pro-preview-03-25, Claude 3.7 Sonnet):-

#### Executor_General_Agent(This for simple task or this is a general agent)((gemini-2.5-flash-preview-04-17,gemini-2.5-pro-preview-03-25, Claude 3.7 Sonnet)):-
### Tools/Functions calling for this agent
1. For_delegator() instead of for_planner

-------------------------------------------------------------------------------------------
### Logger_Agent(Smart, Thinking, Cheap, Fast)(gemini-2.5-flash-preview-04-17):-
#### Agent Role and description
This agent task to add logs to a certain files.
##### Expected input for Logger_Agent
1. File that logs will be added to.
2. Task that descripe the logs that needed for this file.
##### Expected output from Logger_Agent
1. Return the entire file after adding the required logs.
#### Tools/ Functions calling For this agent

-------------------------------------------------------------------------------------------
### Logger_Summarizer_Agent(Smart, Thinking, Cheap, Fast)(gemini-2.5-flash-preview-04-17):-
#### purpose
To make the logs meaning and with less tokens, because when I use big model and expensive if the logs alot I found a problem to provide all these logs in stead I can create this agent to make the logs less(by return one log for the logs that repeated).
#### Agent Role and description
This agent will take any observations or logs and sumarize it. Summarize mean
##### Expected input for Logger_Summarizer_Agent
1. Logs/Observations.
##### Expected output from Logger_Summarizer_Agent
1. Return .
#### Tools/ Functions calling For this agent
1. For_agent(this will return the agent output to the agent that needed that)


#### System prompt:-
'''

'''
-------------------------------------------------------------------------------------------


## Eamples:-
These examples that I’ll provide are for other agents to learn how to create system prompts or tools; they are only examples, so just review them and use whatever you find helpful—otherwise, feel free to ignore them.
### System Prompt
#### First Example:-
'''

'''
#### First Examples:-
'''

'''

### Tools
#### First Examples:-
'''

'''
#### First Examples:-
'''

'''