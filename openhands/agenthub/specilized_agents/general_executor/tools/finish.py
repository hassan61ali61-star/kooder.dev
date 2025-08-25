from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# Updated Finish Tool for General_Executor
_GENERAL_EXECUTOR_FINISH_DESCRIPTION = """Signals task completion to the delegating agent.

## When to Use:
- **BATCH MODE**: After completing ALL infrastructure phases assigned to you
- **SINGLE TASK**: After completing a specific delegated task
- **ALWAYS**: This is the ONLY way to signal completion back to delegating agents

## Execution Modes:

### Batch Execution (task_tracker mode):
When delegated with "Check task_tracker for phases with your role tag":
1. Complete ALL phases where title starts with "[General_Executor]"
2. Update task_tracker status for each completed phase
3. Update project_context.md with final state
4. Use finish tool with comprehensive summary

Typical batch phases:
- Package installation and dependency setup
- Project initialization and scaffolding
- Environment configuration
- Database setup
- API service configuration

### Single Task Execution:
When given a specific task without task_tracker reference:
1. Complete the specific task
2. Update project_context.md if complex
3. Use finish tool immediately

## Message Format:

### For Batch Mode:
Include:
- Phase IDs completed
- Summary of infrastructure work
- Application status if relevant
- Key configurations established

Example:
"## Task Outcome
Completed phases 1,3,6 - Successfully initialized Next.js project with TypeScript and Tailwind

## Infrastructure Setup
- Initialized Next.js with App Router
- Installed required dependencies
- Configured environment variables
- Set up database connection

## Application Status
🚀 APP_RUNNING: True
🌐 PORT: 54841
⚡ LIVE_UPDATES: Turbopack enabled"

### For Single Task:
Standard format based on task type (file operations, running apps, etc.)

## Context File Requirement:
- Complex/Batch tasks: MUST update project_context.md before finish
- Simple tasks: Context file optional
"""

GeneralExecutorFinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description=_GENERAL_EXECUTOR_FINISH_DESCRIPTION,
        parameters={
            'type': 'object',
            'required': ['message'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': (
                        "Task completion report. Format depends on execution mode:\n\n"
                        "BATCH MODE (task_tracker):\n"
                        "## Task Outcome\n"
                        "Completed phases [IDs] - [summary]\n\n"
                        "## Infrastructure Setup\n"
                        "[What was configured/installed]\n\n"
                        "## Application Status\n"
                        "[If app running: port, live updates]\n\n"
                        "---\n\n"
                        "SINGLE TASK:\n"
                        "## Task Outcome\n"
                        "[What was accomplished]\n\n"
                        "[Relevant status sections]\n\n"
                        "Include phase IDs for batch mode. Adapt sections to match task type."
                    ),
                }
            },
        },
    ),
)