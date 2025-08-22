from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# Finish Tool
_KOODER_FINISH_DESCRIPTION = """Signals the completion of the current task to the delegating agent or user.

- Provides a summary of the task's outcome.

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
            },
            'required': ['message'],
        },
    ),
)

