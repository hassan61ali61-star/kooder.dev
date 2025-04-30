from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

LogAnalysisTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='return_log_analysis',
        description="""Return the formatted log analysis in markdown format.
        
        This tool returns:
        1. Complete markdown-formatted analysis of processed logs
        2. Templates, error summaries, and insights in readable format
        """,
        parameters={
            'type': 'object',
            'properties': {
                'analysis': {
                    'type': 'string',
                    'description': 'The complete log analysis in markdown format.',
                },
            },
            'required': ['analysis'],
        },
    ),
)