from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_FINISH_DESCRIPTION = """Returns the complete analysis results from the Image Analysis Agent.

This tool provides structured information extracted from the analyzed image, including:
- Visual summary of the image contents
- Detailed breakdown of all UI elements, code, diagrams, or error messages
- Technical specifications and measurements
- Development implications and implementation guidance

Use this tool to deliver the final analysis after processing an image.
"""


FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description=_FINISH_DESCRIPTION,
        parameters={
            'type': 'object',
            'required': ['analysis_result'],
            'properties': {
                'analysis_result': {
                    'type': 'string',
                    'description': 'Complete structured analysis of the image with all extracted information',
                },
            },
        },
    ),
)

