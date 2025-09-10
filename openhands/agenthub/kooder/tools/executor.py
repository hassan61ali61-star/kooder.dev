# SIMPLIFIED TOOL DEFINITION - Single Executor

from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_EXECUTOR_DESCRIPTION = """Delegates implementation tasks to the Executor agent.

The Executor handles ALL implementation work including:
- Project initialization (create-next-app, npm init)
- Package installation and configuration
- Environment setup
- Database and backend setup
- API services and routing
- Frontend components and styling
- All file operations

TASK FORMATS:
1. BATCH: "Check task_tracker and execute all phases sequentially"
2. SINGLE: "[Specific task instructions]"  
3. CONTINUATION: "Continue with current implementation" """

ExecutorTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='Executor',
        description=_EXECUTOR_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'task': {
                    'type': 'string',
                    'description': (
                        'Task description with THREE formats:\n\n'
                        '1. BATCH EXECUTION (for multi-phase):\n'
                        '"Check the task_tracker and execute all phases sequentially. '
                        'Project path: [path]. [Include design.md reference if UI work]"\n\n'
                        '2. SINGLE TASK:\n'
                        '"[Specific implementation instructions]"\n\n'
                        '3. CONTINUATION:\n'
                        '"Continue with current implementation"'
                    ),
                },
                'is_continuation': {
                    'type': 'boolean',
                    'description': 'True if continuing previous task, False for new tasks.',
                    'default': False
                },
            },
            'required': ['task'],
        },
    ),
)