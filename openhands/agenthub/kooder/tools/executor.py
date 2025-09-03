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
