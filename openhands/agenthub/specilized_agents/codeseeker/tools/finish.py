from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_FINISH_DESCRIPTION = """Signals completion of codebase discovery and returns findings to Kooder.

Use this tool when:
- You have completed the codebase analysis for the given task
- All relevant files have been discovered and documented

The message MUST include:
- Reference to the discovery file: "Complete analysis saved in /workspace/codebase_discovery.md"
- Brief summary of key discoveries (2-3 main findings)
- Count of relevant files found
- Confirmation that Kooder can use the discovery file for planning

Example message format:
"Codebase analysis complete. Full discoveries saved in /workspace/codebase_discovery.md
Found [X] core files and [Y] related files for [task description].
Key findings: [1-2 main patterns or insights discovered].
The discovery file contains all file paths, patterns, and dependencies needed for implementation planning."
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