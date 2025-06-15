from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# Finish Tool
_KOODER_FINISH_DESCRIPTION = """Signals the completion of the current task to the delegating agent or user.

- Provides a summary of the task's outcome.

The task_completed field should be set to True if you believed you have completed the task, and False otherwise.
"""

FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='Finish',
        description=_KOODER_FINISH_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'message': {
                    'type': 'string',
                    'description': 'A concise summary of the task’s outcome, including confirmation of success or explanation of any errors.',
                },
                'task_completed': {
                    'type': 'string',
                    'enum': ['true', 'false', 'partial'],
                    'description': 'Whether you have completed the task.',
                },
            },
            'required': ['message', 'task_completed'],
        },
    ),
)

