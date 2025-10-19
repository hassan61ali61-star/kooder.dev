from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description="""Signal task completion and hand off to other agents.

Use this tool when:
- Demo has been created and approved by user
- Design documentation is complete (if needed)
- All files are saved to /workspace/

IMPORTANT: The demo server MUST remain running. Do not stop or kill the server process as other agents will access the demo URL to implement the design.

Provide a concise summary with file paths and demo URL.""",
        parameters={
            'type': 'object',
            'required': ['message'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': 'Concise summary with file paths and status. Include: DEMO path, DEMO URL (with port), DESIGN path (if created), STATUS, and brief SUMMARY (2-3 sentences max).'
                }
            },
        },
    ),
)