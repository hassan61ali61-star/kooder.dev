from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

from openhands.llm.tool_names import TASK_TRACKER_TOOL_NAME

_DETAILED_TASK_TRACKER_DESCRIPTION = """This tool provides structured task management capabilities for development workflows.
It enables systematic tracking of work items, progress monitoring, and efficient
organization of complex development activities.

The tool maintains visibility into project status and helps communicate
progress effectively to users.

## Application Guidelines

Utilize this tool in the following situations:

1. MODERATE tasks - Multi-component work requiring coordination across multiple files with some technical decisions
2. COMPLEX tasks - Work with multiple interdependent components, significant architectural decisions, external dependencies (APIs, services, credentials), high-risk changes, or extensive validation needs
3. Explicit user request for task organization - When users specifically ask
   for structured task management
4. Multiple concurrent requirements - When users present several work items
   that need coordination
5. Project initiation - Capture and organize user requirements at project start
6. Work commencement - Update task status to in_progress before beginning
   implementation. Maintain focus by limiting active work to one task
7. Task completion - Update status to done and identify any additional work
   that emerged during implementation

**Note:** Plans created with this tool for MODERATE/COMPLEX tasks will be reviewed by Reviewer before being shown to the user to ensure quality and completeness.

## Strategic Planning for Complex Tasks

Before creating task_tracker for COMPLEX tasks with significant dependencies:
- Think deeply about technical dependencies and integration points
- Map phase execution order (which must complete before what)
- Identify high-risk phases requiring extra validation
- Determine validation criteria for each checkpoint
- Consider external dependencies (APIs, credentials, services)

For highly COMPLEX tasks (significant architectural impact, many interdependencies, or high risk), use extended thinking to thoroughly analyze the approach before creating the task structure.

## Situations Where Tool Usage Is Unnecessary

Avoid using this tool when:

1. SIMPLE tasks - Clear bug fixes, syntax errors, typos, single file edits with obvious approach
2. Single atomic tasks that require no decomposition
3. Trivial operations where tracking adds no organizational value
4. Pure information exchange or discussion

Note: For SIMPLE straightforward tasks, proceed with direct implementation
rather than creating tracking overhead.

## Task Structure Format

Each task should include:
- **title** (REQUIRED): Clear, descriptive task name
- **status** (REQUIRED): todo | in_progress | done
- **id** (REQUIRED): Unique task identifier
- **notes** (OPTIONAL): Use format: "Files: MODIFY: [list] | CREATE: [list] | REF: [list] | Details: [specifics]"
  - MODIFY: Files to modify
  - CREATE: Files to create
  - REF: Reference files for context (existing source code files)
  - Details: Implementation specifics
- **phase_context** (OPTIONAL): Array of documentation/research file paths to review before implementing this phase
  - Requirements: /workspace/.kooder/project_requirements.md
  - API docs: /workspace/.kooder/[service]_docs.md
  - Design: /workspace/design.md (for UI tasks, if design workflow was used)
  - Research: /workspace/.kooder/research_data.md
- **assigned_to** (OPTIONAL): "Executor" or "Kooder" or agent name

**Example 1 (API Integration):**
```
{
  "id": "1",
  "title": "Setup Stripe Payment Integration",
  "status": "todo",
  "notes": "Files: CREATE: [lib/stripe.ts, app/api/checkout/route.ts] | REF: [lib/types.ts] | Details: Implement checkout flow with webhook handling",
  "phase_context": [
    "/workspace/.kooder/stripe_docs.md",
    "/workspace/.kooder/payment_requirements.md"
  ],
  "assigned_to": "Executor"
}
```

**Example 2 (UI Task with Design):**
```
{
  "id": "5",
  "title": "Implement Product Card Component with Animations",
  "status": "todo",
  "notes": "Files: CREATE: [components/ProductCard.tsx, components/ProductCard.css] | REF: [lib/types.ts] | Details: Hover effects, image lazy loading, responsive grid",
  "phase_context": [
    "/workspace/design.md",
    "/workspace/.kooder/project_requirements.md"
  ],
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

* Apply to MODERATE/COMPLEX tasks or when managing multiple user requirements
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
            description=_DETAILED_TASK_TRACKER_DESCRIPTION,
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
                                    'description': 'Additional context following this format: "Files: MODIFY: [list] | CREATE: [list] | REF: [list] | Details: [specifics]" where REF are existing source code reference files for context.',
                                },
                                'phase_context': {
                                    'type': 'array',
                                    'description': 'Optional array of documentation/research file paths to review before implementing this phase. Include requirements docs, API documentation, design specs, or research notes relevant to this specific task.',
                                    'items': {
                                        'type': 'string',
                                        'description': 'File path to documentation (e.g., /workspace/.kooder/stripe_docs.md, /workspace/design.md)',
                                    },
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