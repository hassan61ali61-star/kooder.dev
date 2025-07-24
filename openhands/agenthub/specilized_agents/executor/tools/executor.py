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
                'task_type': {
                    'type': ['string', 'null'],
                    'enum': ['run_app', None],
                    'description': 'Set to "run_app" when app needs to be running, otherwise None'
                },
                'task': {
                    'type': 'string',
                    'description': 'Task description including project path and any specific requirements'
                }
            },
            'required': ['task_type', 'task'],
        },
    ),
)