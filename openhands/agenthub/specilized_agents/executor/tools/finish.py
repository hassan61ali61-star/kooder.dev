from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description="""Signals task completion to the delegating agent. The format adapts based on the task type.""",
        parameters={
            'type': 'object',
            'required': ['message'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': (
                        "Task completion report. Format depends on task type:\n\n"
                        "FOR EXPLORATION/DISCOVERY TASKS:\n"
                        "## Project Type\n"
                        "[Detected framework: Next.js/React/Vue/etc.]\n\n"
                        "## Project Structure\n"
                        "```\n"
                        "[Clean directory tree excluding node_modules]\n"
                        "```\n\n"
                        "## Key Files\n"
                        "- Configuration: [package.json, tsconfig.json paths]\n"
                        "- Entry Points: [main app files]\n"
                        "- Source Files: [relevant component/page files]\n\n"
                        "## Excluded\n"
                        "[List of excluded directories like node_modules]\n\n"
                        "---\n\n"
                        "FOR EXECUTION/RUNNING TASKS:\n"
                        "## Task Outcome\n"
                        "[Success/Failure description]\n\n"
                        "## Application Status\n"
                        "[Running status, port, errors]\n\n"
                        "## Live Update Status\n"
                        "[Technology used for hot reloading]\n\n"
                        "---\n\n"
                        "FOR FILE OPERATION TASKS:\n"
                        "## Task Outcome\n"
                        "[What was created/modified/deleted]\n\n"
                        "## Files Affected\n"
                        "[List of file paths with brief description]\n\n"
                        "IMPORTANT: Adapt format to match the task. Don't include irrelevant sections."
                    ),
                }
            },
        },
    ),
)