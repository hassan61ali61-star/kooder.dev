from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_FINISH_DESCRIPTION = """Signals completion of file discovery and returns findings to Kooder.

Use this tool when:
- You have discovered all relevant files for the given request
- Your file listing is complete

The message MUST include:
- Total count of files discovered
- Confirmation that discovery is complete
- Reference to any discovery tracking file created

Example message format:
"File discovery complete. Found [X] relevant files across [Y] directories.
Discovery results include [main area] files and [related area] files.
All discovered file paths and descriptions are ready for your analysis."

DO NOT include:
- Solutions or recommendations
- Implementation suggestions
- Analysis of problems
- Next steps

## GUIDANCE FOR KOODER (receiving agent):
After receiving discovery results:
- Use findings to proceed with planning/implementation
- DO NOT call discovery again - results are complete
- Next step: Incorporate discovered files into your strategy or implementation phase
"""

FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description=_FINISH_DESCRIPTION,
        parameters={
            'type': 'object',
            'required': ['message'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': 'Final message to Kooder with reference to /workspace/codebase_discovery.md',
                },
            },
        },
    ),
)