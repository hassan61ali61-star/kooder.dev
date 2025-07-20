from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description="""Complete design task and return design details to the main agent.""",
        parameters={
            'type': 'object',
            'required': ['outcome'],
            'properties': {
                'outcome': {
                    'type': 'string',
                    'description': 'Design result in format: "FILE_PATH: /workspace/design.md\n\nCONTENT:\n[design specifications]"'
                }
            },
        },
    ),
)