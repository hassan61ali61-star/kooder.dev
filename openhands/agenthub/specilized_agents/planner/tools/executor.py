from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# For_Executor Tool
_PLANNER_FOR_EXECUTOR_DESCRIPTION = """Delegates a specific task to the appropriate executor agent for implementation.

- Use 'General_Executor' for project setup, infrastructure, or basic operations.
- Use 'FullStack_Executor' for frontend/backend implementation.
- Use 'Frontend_Executor' for specialized frontend component development and UI implementation.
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
                        'Comprehensive task description including: detailed instructions AND project context.\n\n'
                        'FORMAT:\n'
                        '## Task Description\n'
                        '[Detailed task instructions]\n\n'
                        '## Project Context\n'
                        '- **Project Path:** /workspace/path-to-project\n'
                        '- **Key Files:** [Important file paths]\n'
                        '- **Project Structure:** [Brief description]\n\n'
                        'Note: Include project context from previous executor when available. For first tasks, omit project context section.'
                    ),
                },
                'role': {
                    'type': 'string',
                    'description': 'The type of executor agent to delegate the task to.',
                    'enum': ['General_Executor', 'FullStack_Executor', 'Frontend_Executor'],
                },
                # Other parameters remain unchanged
                'task_type': {
                    'type': 'string',
                    'description': 'The technical domain or layer this task belongs to.',
                    'enum': ['Frontend', 'Backend', 'Database', 'Infrastructure', 'DevOps', 'Testing', 'Documentation', 'Full-Stack'],
                },
                'phase_number': {
                    'type': 'integer',
                    'description': 'The phase number in the implementation plan this task belongs to.',
                },
                'reasoning_level': {
                    'type': 'string',
                    'description': 'The level of reasoning complexity required for this task.',
                    'enum': ['Low', 'Medium', 'High'],
                },
                'dependencies': {
                    'type': 'array',
                    'description': 'List of phase numbers that must be completed before this task can begin.',
                    'items': {
                        'type': 'integer'
                    }
                },
                'verification_criteria': {
                    'type': 'string',
                    'description': 'Specific tests or checks to verify successful completion of the task.',
                },
            },
            'required': ['task', 'role', 'task_type', 'phase_number', 'reasoning_level'],
        },
    ),
)