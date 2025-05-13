from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description="""Signals the completion of the current task to the delegating agent.

Use this tool when:
- You have successfully completed the task.
- You cannot proceed further due to errors or missing files.
- You need to provide a clear summary of task completion.
- You need to explain why you’re unable to complete the task.
""",
        parameters={
            'type': 'object',
            'required': ['task'],
            'properties': {
                'task': {
                    'type': 'string',
                    'description': (
                        "A concise summary of the task’s outcome. "
                        "Include confirmation of success or a clear explanation "
                        "of any errors or missing files that prevented completion."
                    ),
                }
            },
        },
    ),
)