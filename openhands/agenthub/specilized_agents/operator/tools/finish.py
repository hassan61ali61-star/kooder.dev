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
                    'description': 'Design completion summary in format: "DESIGN_SAVED: [actual_file_path]\nSUMMARY: [brief 2-3 sentence summary of design approach]\nCOMPONENTS: [comma-separated list of main components]\nREADY_FOR: [implementation phase description]"'
                }
            },
        },
    ),
)