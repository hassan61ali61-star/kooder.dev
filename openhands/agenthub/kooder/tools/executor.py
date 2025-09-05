# SIMPLIFIED TOOL DEFINITION - Remove instruction_type parameter

from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

_PLANNER_FOR_EXECUTOR_DESCRIPTION = """Delegates tasks to specialized executor agents.

SIMPLIFIED EXECUTOR ROLES:

General_Executor (INITIALIZATION ONLY):
✅ ONLY: Project initialization (create-next-app, npm init, initial scaffolding)
❌ EVERYTHING ELSE goes to Executor

Executor (ALL OTHER WORK):
✅ HANDLES:
- Package installation and configuration
- Environment setup (.env files)  
- Database schema and backend setup
- API services and routing
- All frontend components and styling
- All file operations after project init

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

TASK FORMATS:
1. BATCH: "Check task_tracker for phases with [role] tag and execute sequentially"
2. SINGLE: "[Specific task instructions]"  
3. CONTINUATION: "Continue with current implementation"

Most tasks use Executor. General_Executor only for new project creation."""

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
