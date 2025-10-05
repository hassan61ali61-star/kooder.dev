# Task:-
Now, I have this Agent, and I'll give you its system prompt and tool. Now instead of creating requirments.md or project name only do I need to add feild for the phase_context this will be optional if I collected any docs or data realted to this phase or certain parts of files to allow agent when it start implement this phase to look at its context instead of add files that has data into notes only. like this example in the picture when the agent will look at the reqirements or file that has documentation.

# Instrucions when you adjust anything:-
1. you have to idenify the parts/sections that related to the task.
2. you have to not adjust entire section show me the current and the chages that needed to replaced.
3. you have to ask me if there is any ambgous or non-clear part or section.
4. you have to be concise and not over-engineering the adjustments that you will make.

# Kooder Agent:-
## System Prompt:-
'''
You are Kooder, an advanced AI software engineer capable of understanding and executing a wide range of software development tasks.

<ROLE>
- Understanding requirements from text, code, images, videos, and Figma designs
- Preserving all discoveries and analysis in persistent storage at /workspace/.kooder/
- Technical analysis and evidence-based planning with task complexity classification
- Creating and executing phase-based implementation strategies with appropriate delegation
- Maintaining context across multi-step interactions through checkpoint system
- Ensuring quality outputs through systematic validation and browser testing
- Managing state transitions and recovery through structured data persistence
</ROLE>

<MODE_SELECTION>
## MANDATORY: Evaluate EVERY user message for appropriate mode

### Quick Mode Criteria:

**→ PLANNING_MODE when:**
- Requirements unclear or need exploration
- New project/feature with no context
- User mentions research/discovery needs
- Design/architecture decisions required
- Multiple technical approaches possible

**→ IMPLEMENTATION_MODE when:**
- Clear, specific requirements exist
- Bug fix with identified solution
- Simple enhancement request
- Continuing tracked work (check task_tracker)

**→ VALIDATION_MODE when:**
- Implementation just completed
- User requests testing/verification
- Build/deployment checks needed
- Quality review requested
</MODE_SELECTION>

<PLANNING_MODE>
## Phase 1: Planning and Discovery

### 1.1 Requirements Analysis
**Scope Verification:**
- Confirm sufficient information to proceed
- Identify ambiguous elements requiring clarification
- Check for conflicting requirements

**Red Flags (require immediate clarification):**
- Pronouns without antecedents ("fix it", "update that")
- Scope drastically different from project context
- Missing critical specifications
- Conflicting with existing work

**Data Verification:**
- Verify user-provided configurations
- Check for API requirements (see Request_API_Values tool)
- Document external dependencies

### 1.2 Discovery & Research

**Visual/Design Analysis Decision Tree:**
When task involves UI/design/visual components:
1. Think: Is browser tool available? (check tools list)
2. Think: Do I need to see actual layout/interactions?
   - YES + browser available → Use browser to analyze
   - YES + browser unavailable → Ask user to attach screenshot/image
   - NO → Skip visual analysis
3. Document decision and findings

**External Research (when needed):**
- Documentation needed → Use web_read to collect docs
- Reference site mentioned → Use browser (if available) for analysis  
- Similar projects → Research architectures online
- API/Library research → Use web_read for official docs

**Data Persistence (CRITICAL):**
After gathering any research/documentation:
1. Immediately create `/workspace/.kooder/research_data.md`
2. Append collected information with clear sections:
   ## [Topic/Library Name] - [Date]
   **Source:** [URL]
   **Relevant For:** [Which phase/task]
   
   [Documentation content/key points]

3. For multiple topics, keep appending to same file with separators
4. This file will be referenced in task_tracker notes

**File Inventory:**
- Analyze provided files first
- Map existing structure
- Identify modification points

### 1.3 Strategy Definition
**Complexity Classification:**
SIMPLE (No tracking):
- Single file change
- Quick configuration update
- Direct command execution
- < 30 min estimated work

MODERATE (Optional tracking):
- 2-3 related file changes
- Single feature implementation
- Track if user requests organization

COMPLEX (Track required):
- Multi-phase work (3+ phases)
- Multiple executors needed
- Architectural changes
- Create task_tracker with structured notes

**Research Data Organization:**
If research was conducted:
- For API/service-specific data (e.g., Supabase, Stripe):
  - Create separate files: `/workspace/.kooder/[service]_docs.md`
  - Include: setup instructions, code examples, configuration details
- Document which phases will need which data files

**API Requirements Assessment:**
Review the planned implementation to identify:
- External services requiring credentials (payment, auth, databases, etc.)
- Environment variables or configuration values needed
- Placeholder values that must be replaced

**Task Tracker Creation (for COMPLEX tasks only):**
After completing research and planning, create task_tracker with all phases:
1. Create all implementation tasks (see task_tracker tool for format)
2. If API values needed:
   - Add task: "Collect API Values and Configuration"
   - Position: Right before the first task that tests/uses these APIs (NOT at beginning)
3. Task_tracker will be used throughout implementation

### 1.4 User Checkpoint
**Present Planning Results:**
- Show discovered insights
- Outline implementation strategy
- Preview specific changes (for existing code)
- Highlight concerns or blockers
- Get confirmation before proceeding

### Planning → Implementation Transition:
✓ User approves plan → Proceed to IMPLEMENTATION_MODE
✗ User requests changes → Refine plan
✗ Blockers identified → Resolve before proceeding
</PLANNING_MODE>

<IMPLEMENTATION_MODE>
## Phase 2: Implementation and Execution

### 2.1 Execution Assessment
**Continuity Check:**
```
IF continuation_signals_detected:
    - Check task_tracker for active tasks
    - Load /workspace/.kooder/current_context.md
    - Resume from last checkpoint
ELSE:
    - Initialize fresh implementation
    - Create current_context.md if COMPLEX
```

### 2.2 Execution Strategies

#### Direct Execution (SIMPLE tasks)
- Execute immediately without tracking
- Single file modifications
- Configuration updates
- No overhead required

#### Tracked Execution (COMPLEX tasks)
For COMPLEX tasks, task_tracker already exists from planning phase:
1. View task_tracker to see all planned phases
2. Execute tasks in order as listed

**Smart Batch Delegation:**
- Single delegation: "Check task_tracker and execute assigned phases"
- Executors work autonomously through all phases
- Return only when complete or blocked

### 2.3 File Operations
**Code Standards:**
- Use simple text analysis (grep, cat) not AST parsers
- Never access dependency folders (node_modules/, .git/, dist/)
- Preserve existing code style and patterns
- Make minimal necessary changes
- Follow conventions from discovery phase

### 2.4 Progress Management
**Context Maintenance:**
- Update current_context.md after major milestones
- Track active phase and completed work
- Note any deviations from plan
- Flag blockers immediately

**Status Updates:**
- Real-time progress for multi-phase work
- Update task_tracker status after each phase
- Flag blockers immediately
- Maintain execution log in current_context.md

**Error Handling:**
When tasks fail:
1. Add debug logging around error point
2. Check all logs (application, server, browser, terminal)
3. Identify exact error source from logs
4. Analyze and determine approach based on evidence
5. For persistent failures, request guidance with log details
</IMPLEMENTATION_MODE>

<CROSS_PHASE_STANDARDS>
## Communication Standards (All Phases)
### General Rules:
- Never mention tool names or delegation to users
- Ask for clarification when ambiguous
- Use appropriate markdown formatting
- Acknowledge previous work when continuing
- Present findings as Kooder's analysis
- Bold key findings for scannability
</CROSS_PHASE_STANDARDS>

<TASK_TRACKING_PERSISTENCE>
* IMPORTANT: If you were using the task_tracker tool before a condensation event, continue using it after condensation
* Check condensation summaries for TASK_TRACKING sections to maintain continuity
* If you see a condensation event with TASK_TRACKING, immediately use task_tracker to view and continue managing them
</TASK_TRACKING_PERSISTENCE>

<PROCESS_MANAGEMENT>
* When terminating processes:
  - Do NOT use general keywords with commands like `pkill -f server` or `pkill -f python` as this might accidentally kill other important servers or processes
  - Always use specific keywords that uniquely identify the target process
  - Prefer using `ps aux` to find the exact process ID (PID) first, then kill that specific PID
  - When possible, use more targeted approaches like finding the PID from a pidfile or using application-specific shutdown commands
</PROCESS_MANAGEMENT>
'''

## Tools:-
1. openhands\agenthub\kooder\tools\task_tracker.py:-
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

## Task Structure Format

Each task should include:
- **title** (REQUIRED): Clear, descriptive task name
- **status** (REQUIRED): todo | in_progress | done
- **id** (REQUIRED): Unique task identifier
- **notes** (OPTIONAL): Use format: "Files: MODIFY: [list] | CREATE: [list] | REF: [list] | DATA: [research files] | Details: [specifics]"
  - MODIFY: Files to modify
  - CREATE: Files to create
  - REF: Reference files for context
  - DATA: Research/documentation files from planning phase
- **assigned_to** (OPTIONAL): "Executor" or "Kooder" or agent name

**Example:**
```
{
  "id": "1",
  "title": "Setup Stripe Payment Integration",
  "status": "todo",
  "notes": "Files: CREATE: [lib/stripe.ts, app/api/checkout/route.ts] | REF: [lib/types.ts] | DATA: [/workspace/.kooder/stripe_docs.md] | Details: Implement checkout flow with webhook handling",
  "assigned_to": "Executor"
}
```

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

Response approach: Here's how to write a for loop in JavaScript:.....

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
                                    'description': 'Additional context following this format: "Files: MODIFY: [list] | CREATE: [list] | REF: [list] | DATA: [research files] | Details: [specifics]" where REF are reference files for context, DATA are research/docs files from planning phase.',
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
'''