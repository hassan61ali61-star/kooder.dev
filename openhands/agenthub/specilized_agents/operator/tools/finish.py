from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description="""Complete design task after demo approval and design documentation.""",
        parameters={
            'type': 'object',
            'required': ['message'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': 'Format: "DEMO: /workspace/demo.html\nDESIGN: /workspace/design.md\nSTATUS: Approved by user\nSUMMARY: [2-3 sentences]"'
                }
            },
        },
    ),
)