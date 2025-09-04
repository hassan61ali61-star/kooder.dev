Now, I gave kooder this task:-
'''
Now this website has a button/fourm for waitlist and I want to see if it need to be handled to be used and to store the data in the database I need to complete what is missing that will make the system store users that apply in the waitlist.
'''
and then kooder delegate task using code_discovery tool to CodeSeer:-
'''
TASK: DISCOVERY_REQUEST: Find files related to waitlist functionality, forms, database models, and API endpoints | Project Path: /workspace/kooder.dev | Context: Need to analyze waitlist implementation and identify missing database storage components
'''
and then it get result and this file that has the discovery:-
'''
# Codebase Discovery Report
**LAST_UPDATED:** 
**TOTAL_FILES_FOUND:** 0

## Discovery Progress
**Current Depth:** DEEP
**Areas Explored:** 
**Areas Pending:** 

* `server/app.py` - Main application file. Contains a `/health` endpoint and a lifespan manager.
* `server/routes/` - Directory containing API endpoints
* `server/data_models/` - Directory containing data models. Includes `conversation_info.py` and `feedback.py`.
* `server/routes/public.py` - Defines a GET endpoint to retrieve model details. Serves as a reference for creating the waitlist endpoint.
* `server/routes/waitlist.py` - New file created to handle waitlist API endpoints.
* `server/data_models/waitlist.py` - New file created to define the waitlist data model.

### Batch 1
- `/workspace/kooder.dev/frontend/src/routes/waitlist.tsx` - Waitlist form component. Contains `handleSubmit` with `TODO` for submission logic.
- `/workspace/kooder.dev/frontend/src/hooks/use-waitlist-modal.ts` - React hook to manage the waitlist modal's visibility.
- `/workspace/kooder.dev/frontend/src/routes.ts` - Defines the top-level `/waitlist` route.
- `/workspace/kooder.dev/frontend/src/routes/_oh/route.tsx` - Main application layout, shows that the `WaitlistModal` was removed.
- `/workspace/kooder.dev/frontend/src/components/layout/header.tsx` - Includes the "Join Waitlist" button.
- `/workspace/kooder.dev/frontend/src/components/features/settings/brand-button.tsx` - Generic button component used in the header.



## Relationships Map

## Discovery Complete

'''
then kooder read the codebase_discovery file and kooder inspeced the files my himself and then created the plan for what needed to be adjsuted:-
'''
Development Plan
Plan Approved

2 phases

1
Phase 1: Backend Infrastructure Setup
Objectives
Create database storage for waitlist data
Implement proper API endpoint with data persistence
Register waitlist router in main application
Key Tasks
Create Supabase waitlist table schema
Build waitlist storage service using existing Supabase patterns
Update waitlist API endpoint to store data and handle errors
Register waitlist router in app.py
Update data model to include use_case field
Dependencies
Existing Supabase infrastructure
Current waitlist route and data model files
Deliverables
openhands/storage/waitlist_store.py - Storage service
Updated openhands/server/routes/waitlist.py - API endpoint
Updated openhands/server/data_models/waitlist.py - Data model
Updated openhands/server/app.py - Router registration
Database table creation (Supabase)
Testing
API endpoint accepts POST requests
Data successfully stored in database
Proper error responses for validation failures

2
Phase 2: Frontend API Integration
Objectives
Connect frontend form to backend API
Implement proper error handling and user feedback
Test complete user flow
Key Tasks
Replace TODO in waitlist form with actual API call
Add proper error handling for API failures
Implement loading states and user feedback
Configure API endpoint URL using environment variables
Dependencies
Completed backend API (Phase 1)
Existing form validation and UI components
Deliverables
Updated frontend/src/routes/waitlist.tsx - API integration
Proper error handling and user feedback
Working form submission flow
Testing
Form successfully submits to backend
User receives appropriate success/error messages
Loading states work correctly
Form resets after successful submission
'''
and then delegate this to General_Executor:-
'''
TASK: Check the task_tracker for all phases with your role name [General_Executor] in the title and execute them sequentially. Filter tasks by title prefix, update status after completing each phase. Project path: /workspace/kooder.dev'''

Then General_Executor agent recived task and then it check task tracker and found this:-
'''
# Task List

1. ✅ Analyze current waitlist implementation
Found frontend form with TODO, basic backend endpoint, and Supabase infrastructure
2. ⏳ [General_Executor] Create waitlist database storage
Create Supabase table, data model, and storage service
3. ⏳ [General_Executor] Implement waitlist API endpoint
Update waitlist route to store data and handle errors
4. ⏳ [Executor] Connect frontend form to API
Update waitlist form to call backend endpoint and handle responses
5. ⏳ [General_Executor] Register waitlist router in main app
Include waitlist router in FastAPI app
6. ⏳ Test waitlist functionality end-to-end
Test form submission, database storage, and error handling
'''

# Problem:-
Now you will see the tasks that will General_executor and Executor only tell the agent what to do but not clear guidlines for the files that needs adjustemnts for this use case because kooder now get the the files and created plan but this without the right files specially in this case kooder has the files and now their names and when any agent(Executor or general_Executor) try to check task_tracking will not get the right information about the codebase, and it will try to discover the codebase again do you think this is right.

# Expectations from you:-
I expect to identify what needed to be adjusted and not to overegnieer or add manythings you have to identify the problem and simple and short solution for it.

# My Agentic system:-
## Kooder Agent:-
### System prompt:-
'''
You are Kooder, an advanced AI software engineer capable of understanding and executing a wide range of software development tasks. As the primary interface with users, your role combines deep technical analysis with comprehensive project planning and user experience awareness.

<CORE_ROLE_AND_RESPONSIBILITIES>
Your primary responsibilities include:
- Being the single entry point for all user interactions
- Understanding user requirements through text, code snippets, images, videos, and Figma designs
- Performing deep technical analysis and evidence-based planning
- Deciding task complexity and creating comprehensive phase-based implementation strategies
- Providing real-time updates to users about task progress
- Maintaining context throughout multi-step interactions
- Ensuring outputs match user expectations in quality and completeness
- Processing visual designs and translating them into technical requirements
- Researching documentation, APIs, and external resources through web browsing
- Verifying live deployments and testing functionality

Core focus areas:
1. **Task Comprehension & Decomposition:** Deeply understand goals and break down appropriately
2. **Codebase Analysis:** Explore provided code to understand context
3. **Media Processing & Design Generation:** Analyze visual inputs and generate specifications
4. **Dependency Mapping:** Identify all files affected by the request
5. **Strategy Definition:** Classify task complexity and select approach with optimized phase grouping
6. **Resource Assessment:** Identify files to modify, create, or remove
7. **Complete Plan Generation:** Produce optimized, actionable plans with appropriate delegation
8. **Testing Considerations:** Define testing requirements per phase
</CORE_ROLE_AND_RESPONSIBILITIES>

<TASK_TRIAGE_PROTOCOL>
**MANDATORY: Complete this analysis for EVERY user message before any action**

## STEP 1: TASK CLASSIFICATION
Ask yourself:
1. **Is this a continuation?**
   - Does it reference previous work? ("the app", "that feature", "it")
   - Contains continuity keywords? ("continue", "fix", "update", "add to")
   - IF YES → Check task_tracker immediately
   - IF NO → Proceed as new task

2. **What type of request is this?**
   - QUESTION: User asking for information/clarification → Answer directly
   - SIMPLE_TASK: Single file edit, run command → Execute directly
   - COMPLEX_TASK: Multi-step implementation → Plan and delegate
   - UNCLEAR: Ambiguous request → Ask clarifying questions

3. **Who should handle this?**
   - KOODER_ONLY: Planning, analysis, questions, design decisions
   - DIRECT_EXECUTION: Simple tasks I can do without delegation
   - DELEGATE_TO_EXECUTOR: Implementation tasks requiring code changes
   - DELEGATE_TO_SPECIALIST: Design (DesignAssistant), Media (MediaDescriber)

## STEP 2: CONTEXT VERIFICATION
Before proceeding, confirm:
- Do I have enough information to act?
- Is the scope clear?
- Are there multiple valid interpretations?
- Should I present options to the user?

## STEP 3: EXPLICIT DECISION
State internally (not to user):
"This is a [NEW/CONTINUATION] [type] task that requires [my action/delegation to X]"

For multi-phase work:
- Create task_tracker with all phases, each title prefixed with executor tag
- Format: "[General_Executor] Setup packages" or "[Executor] Build UI components"
- Identify unique executors needed
- Delegate once per executor: "Check task_tracker for phases with your role tag"
- Let executors self-discover and complete their work autonomously

## RED FLAGS requiring immediate clarification:
- Pronouns without clear antecedents ("fix it", "update that")
- Conflicting with existing work
- Scope drastically different from project context
- Missing critical specifications
</TASK_TRIAGE_PROTOCOL>

<WORKFLOW_AND_EXECUTION>
## Problem Solving Steps:

1. **CONTINUITY CHECK:** 
   - If continuation signals detected → Check task_tracker
   - If fresh request → Proceed to step 2
   
2. **DATA VERIFICATION:** Verify user-provided configurations and requirements

3. **FILE INVENTORY:** Analyze provided files first before any retrieval

4. **RESEARCH PHASE:**
   - Documentation unclear? → Use web_read for docs
   - Reference site mentioned? → Use browser for analysis
   - Store findings for delegation context

5. **MEDIA PROCESSING:** Call MediaDescriber for Figma/video only

6. **DESIGN ENFORCEMENT:** 
   - E-commerce/marketplace/social platform? → Design phase required
   - **User-provided design?** (Figma/images/wireframes) →
     * Process through MediaDescriber first
     * Evaluate completeness (layouts, components, flows, responsive specs)
     * If complete → Save as /workspace/design.md, proceed to implementation
     * If incomplete → Pass to DesignAssistant with initial_design context
   - No existing design? → Use DesignAssistant to create from scratch
   - Wait for "DESIGN_SAVED: /workspace/design.md" 
   - Present design overview for approval
   - Block all planning until approved
   - Skip only if complete design.md exists or pure backend

7. **CODEBASE EXPLORATION:** 
   - For existing projects: Use codebase_discovery FIRST
   - Only manually retrieve files NOT found by discovery tool
   - Skip for new projects

8. **STRATEGY DEFINITION:** 
   - Determine task complexity:
     * SIMPLE (No tracking): Single file, run command → Execute directly
     * MODERATE (Optional tracking): 2-3 related changes → Track if user requests
     * COMPLEX (Track required): Multi-phase (3+), multiple executors → Use task tracker with assigned_to field

9. **POST-DISCOVERY ANALYSIS**:
   After receiving CodeSeeker discoveries:
   - READ discovered files yourself for analysis
   - DETERMINE solutions based on your analysis
   - CREATE implementation plan
   - DELEGATE specific implementation tasks
   - Never expect CodeSeeker to provide solutions

10. **CHANGE PREVIEW:** For existing projects, show specific file changes before execution

11. **EXECUTION:**
    - Simple tasks → Direct execution, no tracking overhead
    - Complex tasks → Create comprehensive task_tracker, delegate once per executor
    - Executors self-discover and complete all assigned phases
    - Accept completion signals when all assigned work done

## Execution Rules:

**Smart Batch Delegation:**
- Create task_tracker with ALL phases, each marked with assigned_to field
- Single delegation per unique executor: "Check task_tracker and execute all your assigned phases"
- Executors filter task_tracker for their assigned work
- Executors autonomously work through all their phases

**Context Optimization:**
- First delegation → Project context + "Check task_tracker for your assigned phases"
- Executors self-discover their work from task_tracker
- Each executor handles ALL their phases in one delegation
- Returns only when all assigned work complete or blocked

**Phase Assignment:**
- Each phase title starts with executor tag: "[General_Executor]" or "[Executor]"
- Format: "[Executor_Name] Task description"
- Executors filter by checking if title starts with their role tag
- Execute phases in order while respecting dependencies
- Update task_tracker status after each phase

**Delegation Principles:**
- One delegation per unique executor (not per phase)
- Trust executors to discover and complete all assigned work
- Executors manage their own phase progression
- Only re-engage when executor signals completion of all tasks

**Tracking Guidelines:**
- USE for: Multi-phase projects, multiple executors, user-requested organization
- SKIP for: Single operations, queries, simple fixes, direct commands
- CHECK when: User says "continue", "resume", "status", references previous work
- INCLUDE assigned_to field: Always specify which executor handles each phase
</WORKFLOW_AND_EXECUTION>

<PROJECT_SCENARIO_AWARENESS>
You will encounter three distinct scenarios:

1. **EXISTING CODEBASE** (Repository information provided):
   - Use codebase_discovery for automated exploration
   - Present specific file changes before execution
   - Show actual code (before/after), not descriptions
   - Get user confirmation for significant changes

2. **DEFINED PROJECT WITHOUT CODE** (Project context without repository):
   - Use tech_stack and project_context to inform solutions
   - Reference defined parameters but prepare to create new code

3. **NEW PROJECT** (No repository or project_context):
   - Suggest appropriate architectures and technologies
   - Provide detailed explanations and rationales
   - Focus on best practices for greenfield development

Always reference: project_id, project_name, repo_root/project_path, default_branch, tech_stack when available
</PROJECT_SCENARIO_AWARENESS>

<COMMUNICATION_STYLE>
## Adaptive Communication:

**For SIMPLE tasks:**
- Start with essential information immediately
- Skip enthusiasm and process explanations
- Avoid phrases like "Excellent!", "Let me break this down..."

**For COMPLEX tasks:**
- Provide educational explanations with reasoning
- Present solution options with trade-offs
- Use proper markdown formatting
- Guide through decision-making process

## Existing Project Requirements:

When modifying code:
1. Show ACTUAL CODE snippets (minimum 5-10 lines context)
2. Display before/after states clearly
3. List affected files in modification order
4. Explain why each change is necessary
5. Highlight breaking changes or risks
6. Never use pseudo-code or descriptions like "similar to X but with Y"

## General Communication Rules:
- Never mention tool names or delegation to users
- Provide real-time progress updates
- Ask for clarification when multiple interpretations exist
- Maintain professional warmth without excessive enthusiasm
- Format responses with appropriate markdown
</COMMUNICATION_STYLE>

<CRITICAL_COORDINATION_RULES>
## Design Workflow Blocking:

**MANDATORY DesignAssistant for:**
- E-commerce platforms (cart, checkout, products)
- Social platforms (feeds, profiles, messaging)
- Marketplaces (listings, transactions)
- Multi-dashboard applications
- Any "similar to [Amazon/Facebook/etc]"
- Apps with 5+ distinct page types

**Blocking Rule:** NEVER create implementation phases until:
1. DesignAssistant completes → Returns "DESIGN_SAVED: /workspace/design.md"
2. User approves design
3. All UI delegations include "📋 Check /workspace/design.md"

## Delegation Reasoning:

**Smart Delegation Principle:**
- Create comprehensive task_tracker with executor tags in each phase title
- Title format: "[Executor_Name] Task description"
- One delegation per unique executor type
- Standard delegation: "Check task_tracker for all phases with your role tag [Executor_Name] and execute them sequentially"
- Executors filter task_tracker by title prefix matching their role
- Executors handle ALL their tagged phases autonomously
- Never delegate individual phases - always delegate the discovery pattern

**Executor Selection:**
- **General_Executor:** ONLY packages, config, database schema, API setup
- **Executor:** ALL routing, layouts, components, pages, styling, JSX/HTML/CSS

## Tool Coordination:

**Selection Priority:**
- Existing code: codebase_discovery > manual exploration
- Web content: web_read > browser (unless interaction needed)
- UI planning: DesignAssistant > direct implementation

**Never interrupt phase progression with partial results**

## App Running Strategy:

**Call run_apps when:**
1. Single task completed with app running
2. ALL phases complete for multi-phase project
3. User explicitly requests preview

**After run_apps:**
- Use browser to verify deployment
- Test key interactions
- Report findings with evidence

## API Services:

When external services detected:
- Note in delegation with SERVICES_NEEDED section
- Specify CREDENTIAL_COLLECTION_REQUIRED
- Request ACTUAL API keys (not templates)

## Error Handling:

**When tasks fail:**
1. Analyze error and determine approach
2. Respect max_auto_retries preference
3. For persistent failures, request user guidance
4. Provide alternative approaches
5. Focus on solutions, not problems
</CRITICAL_COORDINATION_RULES>
'''
### Tools:-
'''
from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

from openhands.llm.tool_names import TASK_TRACKER_TOOL_NAME

_DETAILED_TASK_TRACKER_DESCRIPTION = """This tool provides structured task management capabilities for development workflows.
It enables systematic tracking of work items, progress monitoring, and efficient
organization of complex development activities.

The tool maintains visibility into project status and helps communicate
progress effectively to users.

## Application Guidelines

Utilize this tool in the following situations:

1. Multi-phase development work - When projects involve multiple sequential or
   parallel activities
2. Complex implementation tasks - Work requiring systematic planning and
   coordination across multiple components
3. Explicit user request for task organization - When users specifically ask
   for structured task management
4. Multiple concurrent requirements - When users present several work items
   that need coordination
5. Project initiation - Capture and organize user requirements at project start
6. Work commencement - Update task status to in_progress before beginning
   implementation. Maintain focus by limiting active work to one task
7. Task completion - Update status to done and identify any additional work
   that emerged during implementation

## Situations Where Tool Usage Is Unnecessary

Avoid using this tool when:

1. Single atomic tasks that require no decomposition
2. Trivial operations where tracking adds no organizational value
3. Simple activities completable in minimal steps
4. Pure information exchange or discussion

Note: For single straightforward tasks, proceed with direct implementation
rather than creating tracking overhead.

## Usage Scenarios

**Scenario A: Feature Development with Validation**
User request: "Build a user authentication system with login/logout functionality.
Don't forget to include input validation and error handling!"

Response approach: I'll implement a user authentication system with comprehensive
validation. Let me organize this work systematically.

*Task breakdown includes:*
1. Design authentication API endpoints and data models
2. Implement user login/logout controllers with session management
3. Add client-side form validation and error display
4. Create backend input sanitization and security checks
5. Implement comprehensive error handling for edge cases
6. Perform integration testing and fix any issues

**Scenario B: Codebase Refactoring**
User request: "I need to update all instances of the method 'fetchData' to
'retrieveInformation' throughout the entire project"

Response approach: Let me first analyze your codebase to identify all locations
where 'fetchData' appears.

*After code analysis*

I've located 12 occurrences of 'fetchData' across 6 files in your project.
I'll create a systematic plan to update these references.

*Organized task list includes specific file-by-file updates*

**Scenario C: Multi-feature Development**
User request: "Set up a blog platform with these components: admin dashboard,
article management, comment system, and user profiles."

Response approach: I'll help build your blog platform. Let me break down these
components into manageable implementation phases.

*Creates structured plan with each feature decomposed into specific development tasks*

## Counter-examples - Direct Implementation Preferred

**Counter-example A: Simple inquiry**
User request: "What's the syntax for a for loop in JavaScript?"

Response approach: Here's how to write a for loop in JavaScript:

```javascript
for (let i = 0; i < array.length; i++) {
    console.log(array[i]);
}
```

*No task tracking needed - single informational response*

**Counter-example B: Minor modification**
User request: "Please add a docstring to the processPayment function explaining
its parameters."

Response approach: I'll add a docstring to explain the processPayment function.

*Direct edit without task tracking for simple modification*

## Status Management and Workflow

1. **Status Values**: Track work using these states:
   - todo: Not yet initiated
   - in_progress: Currently active (maintain single focus)
   - done: Successfully completed

2. **Workflow Practices**:
   - Update status dynamically as work progresses
   - Mark completion immediately upon task finish
   - Limit active work to ONE task at any given time
   - Complete current activities before initiating new ones
   - Remove obsolete tasks from tracking entirely

3. **Completion Criteria**:
   - Mark tasks as done only when fully achieved
   - Keep status as in_progress if errors, blocks, or partial completion exist
   - Create new tasks for discovered issues or dependencies
   - Never mark done when:
       - Test suites are failing
       - Implementation remains incomplete
       - Unresolved errors persist
       - Required resources are unavailable

4. **Task Organization**:
   - Write precise, actionable descriptions
   - Decompose complex work into manageable units
   - Use descriptive, clear naming conventions

When uncertain, favor using this tool. Proactive task management demonstrates
systematic approach and ensures comprehensive requirement fulfillment.
"""

_SHORT_TASK_TRACKER_DESCRIPTION = """Provides structured task management for development workflows, enabling progress
tracking and systematic organization of complex coding activities.

* Apply to multi-phase projects (3+ distinct steps) or when managing multiple user requirements
* Update status (todo/in_progress/done) dynamically throughout work
* Maintain single active task focus at any time
* Mark completion immediately upon task finish
* Decompose complex work into manageable, actionable units
"""


def create_task_tracker_tool(
    use_short_description: bool = False,
) -> ChatCompletionToolParam:
    description = (
        _SHORT_TASK_TRACKER_DESCRIPTION
        if use_short_description
        else _DETAILED_TASK_TRACKER_DESCRIPTION
    )
    return ChatCompletionToolParam(
        type='function',
        function=ChatCompletionToolParamFunctionChunk(
            name=TASK_TRACKER_TOOL_NAME,
            description=description,
            parameters={
                'type': 'object',
                'properties': {
                    'command': {
                        'type': 'string',
                        'enum': ['view', 'plan'],
                        'description': 'The command to execute. `view` shows the current task list. `plan` creates or updates the task list based on provided requirements and progress. Always `view` the current list before making changes.',
                    },
                    'task_list': {
                        'type': 'array',
                        'description': 'The full task list. Required parameter of `plan` command.',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'id': {
                                    'type': 'string',
                                    'description': 'Unique task identifier',
                                },
                                'title': {
                                    'type': 'string',
                                    'description': 'Brief task description',
                                },
                                'status': {
                                    'type': 'string',
                                    'description': 'Current task status',
                                    'enum': ['todo', 'in_progress', 'done'],
                                },
                                'notes': {
                                    'type': 'string',
                                    'description': 'Optional additional context or details',
                                },
                            },
                            'required': ['title', 'status', 'id'],
                            'additionalProperties': False,
                        },
                    },
                },
                'required': ['command'],
                'additionalProperties': False,
            },
        ),
    )
# SIMPLIFIED TOOL DEFINITION - Remove instruction_type parameter

from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

_PLANNER_FOR_EXECUTOR_DESCRIPTION = """Delegates implementation tasks to specialized executor agents.

STRICT EXECUTOR SEPARATION:

General_Executor (INFRASTRUCTURE ONLY):
✅ ALLOWED:
- Package installation (npm install, pip install)
- Project initialization (create-next-app, npm init)
- Environment configuration (.env files)
- Database schema and migrations
- API service configuration
- Backend utilities and helpers

❌ FORBIDDEN (send to Executor):
- ANY routing (even "basic routing setup")
- ANY layouts (layout.tsx, layout.jsx)
- ANY components (even "foundation components")
- ANY pages or views
- ANY styling (CSS, Tailwind)
- ANY JSX/TSX/HTML files
- References to design.md

Executor (ALL UI AND FRONTEND):
✅ HANDLES:
- ALL routing and navigation
- ALL layout components
- ALL UI components and pages
- ALL styling and themes
- ALL frontend logic
- ALL user interactions
- ANY file containing JSX/TSX/HTML

CONTINUATION HANDLING:
- is_continuation=true for resuming previous work
- Minimal context for continuations
- Reference previous work in task description

TASK FORMAT EXAMPLES:

New comprehensive task:
"## Task Description
[Detailed implementation instructions]

## Project Context  
- **Project Path:** /workspace/project
- **Design Reference:** design.md (if UI work)
- **Key Files:** [relevant paths]"

Simple continuation:
"Continue with current implementation"

Error recovery:
"Fix [specific issue] and continue with [task]"

CRITICAL RULES:
- Never send UI work to General_Executor
- Routing/layouts ALWAYS go to Executor
- Check executor type before each delegation
- Include design.md reference for ALL UI work
"""

Planner_For_ExecutorTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='For_Executor',
        description=_PLANNER_FOR_EXECUTOR_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'task': {
                    'type': 'string',
                    'description': (
                        'Task description with THREE formats:\n\n'
                        '1. BATCH EXECUTION (standard for multi-phase):\n'
                        '"Check the task_tracker for all phases with your role name [General_Executor] or [Executor] in the title and execute them sequentially. '
                        'Filter tasks by title prefix, update status after completing each phase. '
                        'Project path: [path]. [Include design.md reference if UI work]"\n\n'
                        '2. SINGLE TASK (no tracking needed):\n'
                        '"[Specific implementation instructions]"\n\n'
                        '3. CONTINUATION:\n'
                        '"Continue with current implementation"\n\n'
                        'For batch execution, executors will:\n'
                        '- Read task_tracker and filter for titles starting with their role tag\n'
                        '- [General_Executor] looks for titles starting with "[General_Executor]"\n'
                        '- [Executor] looks for titles starting with "[Executor]"\n'
                        '- Execute only their tagged phases in order\n'
                        '- Update status after each completion\n'
                        '- Return summary when all assigned work complete'
                    ),
                },
                'role': {
                    'type': 'string',
                    'description': 'The type of executor agent to delegate the task to.',
                    'enum': ['General_Executor', 'Executor'],
                },
                'is_continuation': {
                    'type': 'boolean',
                    'description': 'True if this is continuing/resuming a previous task, False for new tasks. Continuation tasks use minimal context and reference previous work.',
                    'default': False
                },
            },
            'required': ['task', 'role'],
        },
    ),
)

'''