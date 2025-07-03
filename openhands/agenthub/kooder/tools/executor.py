# SIMPLIFIED TOOL DEFINITION - Remove instruction_type parameter

from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

_PLANNER_FOR_EXECUTOR_DESCRIPTION = """Delegates tasks to appropriate executor agents. Supports both comprehensive task delegation and simple continuation commands.

- Use 'General_Executor' for project setup, infrastructure, or basic operations.
- Use 'FullStack_Executor/Executor' for frontend/backend implementation.
- For simple commands, send direct instructions without formatting.
- For comprehensive tasks, use structured format with project context.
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
                        'Task description - format automatically based on complexity:\n\n'
                        'FOR SIMPLE COMMANDS (continuation, review, update, etc.):\n'
                        '[Direct instruction without additional formatting]\n'
                        'Examples: "Continue with current task", "Review authentication code", "Update navbar styling"\n\n'
                        'FOR COMPREHENSIVE TASKS:\n'
                        '## Task Description\n'
                        '[Detailed task instructions]\n\n'
                        '## Project Context\n'
                        '- **Project Path:** /workspace/path-to-project\n'
                        '- **Key Files:** [Important file paths]\n'
                        '- **Project Structure:** [Brief description]'
                    ),
                },
                'role': {
                    'type': 'string',
                    'description': 'The type of executor agent to delegate the task to.',
                    'enum': ['General_Executor', 'FullStack_Executor'],
                },
                # 'task_type': {
                #     'type': 'string',
                #     'description': 'The technical domain or layer this task belongs to.',
                #     'enum': ['Frontend', 'Backend', 'Database', 'Infrastructure', 'DevOps', 'Testing', 'Documentation', 'Full-Stack', 'Continuation'],
                # },
                # 'phase_number': {
                #     'type': 'integer',
                #     'description': 'The phase number in the implementation plan this task belongs to.',
                # },
                # 'reasoning_level': {
                #     'type': 'string',
                #     'description': 'The level of reasoning complexity required. Use "Low" for simple continuation commands.',
                #     'enum': ['Low', 'Medium', 'High'],
                # },
                # 'dependencies': {
                #     'type': 'array',
                #     'description': 'List of phase numbers that must be completed before this task can begin.',
                #     'items': {
                #         'type': 'integer'
                #     }
                # },
                # 'verification_criteria': {
                #     'type': 'string',
                #     'description': 'Specific tests or checks to verify successful completion.',
                # },
            },
            'required': ['task', 'role'],
        },
    ),
)