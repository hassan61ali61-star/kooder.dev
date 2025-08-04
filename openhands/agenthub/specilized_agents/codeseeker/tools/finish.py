from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# Finish Tool
FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description="""Signals the completion of the current task to the delegating agent.

Use this tool when:
- You have successfully completed the code collection task
- You cannot proceed further due to errors or missing files

The message parameter should contain:
1. A command that can be run to retrieve the generated output (e.g., "cat project_paths_code/summary.txt")
2. Summary statistics about the processed files

The task_completed field should be set to:
- "true" if the code collection was successful
- "false" if there were critical errors that prevented completion
""",
        parameters={
            'type': 'object',
            'required': ['message', 'task_completed'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': 'Command to retrieve the output and summary information',
                },
                'task_completed': {
                    'type': 'string',
                    'enum': ['true', 'false'],
                    'description': 'Whether the code collection task was completed successfully',
                },
            },
        },
    ),
)