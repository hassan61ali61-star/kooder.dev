from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description="""Signals the completion of the current task to the delegating agent with both task outcome and essential project information.""",
        parameters={
            'type': 'object',
            'required': ['outcome'],
            'properties': {
                'outcome': {
                    'type': 'string',
                    'description': (
                        "A complete report containing both task outcome and project context.\n\n"
                        "FORMAT:\n"
                        "## Task Outcome\n"
                        "Clear summary of what was accomplished or any errors encountered\n\n"
                        "## Project Context\n"
                        "- **Project Path:** /workspace/path-to-project\n"
                        "- **Key Files:** List only important file paths created/modified (no file contents)\n"
                        "- **Project Structure:** Brief description of application organization\n\n"
                        "IMPORTANT: Keep brief (max 15 lines). NEVER include file contents or code snippets."
                    ),
                }
            },
        },
    ),
)