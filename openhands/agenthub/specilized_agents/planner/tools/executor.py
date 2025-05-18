from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# For_Executor Tool
_PLANNER_FOR_EXECUTOR_DESCRIPTION = """Delegates a specific task to the appropriate executor agent for implementation.

- Use 'General_Executor' for project setup, infrastructure, or basic operations.
- Use 'FullStack_Executor' for frontend/backend implementation.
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
                    'description': 'Comprehensive task information including: detailed description, expected outcomes, and any relevant context or background information. Format this as a single well-structured string with clear sections.',
                },
                'role': {
                    'type': 'string',
                    'description': 'The type of executor agent to delegate the task to.',
                    'enum': ['General_Executor', 'FullStack_Executor'],
                },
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
