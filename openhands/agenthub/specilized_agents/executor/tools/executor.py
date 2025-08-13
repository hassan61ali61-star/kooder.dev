from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# For_Executor Tool
For_ExecutorTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='For_Executor',
        description='Delegates infrastructure and execution tasks to General_Executor agent.',
        parameters={
            'type': 'object',
            'properties': {
                'context_flags': {
                    'type': 'array',
                    'description': '''Multiple context types needed for this task. System will inject relevant context for each flag. Choose flags that match your task requirements:

TASK TYPES:
- run_apps: Use when task involves running, starting, or managing applications
''',
                    'items': {
                        'type': 'string',
                        'enum': [
                            'run_apps',
                        ]
                    },
                    'minItems': 0,
                    'maxItems': 10
                },
                'task': {
                    'type': 'string',
                    'description': 'Task description including project path and any specific requirements'
                }
            },
            'required': ['task'],
        },
    ),
)
