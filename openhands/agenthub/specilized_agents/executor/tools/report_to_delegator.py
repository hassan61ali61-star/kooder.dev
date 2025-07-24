from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

ReportToDelegator = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='report_to_delegator',
        description="""Reports task execution status to the delegating agent. Required for ALL task completions. This is the ONLY way to communicate results back to the delegator.""",
        parameters={
            'type': 'object',
            'required': ['outcome'],
            'properties': {
                'outcome': {
                    'type': 'string',
                    'description': (
                        "Structured task report. Start with status: [COMPLETE|PARTIAL|BLOCKED|FAILED]\n"
                        "Then include relevant details based on task type and status."
                    ),
                }
            },
        },
    ),
)