from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# Finish tool - to signal task completion
FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description="""Signals the completion of the current task to the delegating agent.

Use this tool when:
- You have successfully completed the file extraction task
- You cannot proceed further due to errors or missing files

The message parameter should contain a command that:
1. Displays the output file content using 'cat'
2. Removes the temporary script and output files
Example: "cat for_agent_name.md && rm extract_files.sh for_agent_name.md"

The task_completed field should be set to:
- "true" if all files were successfully found and extracted
- "false" if any files were not found
""",
        parameters={
            'type': 'object',
            'required': ['message', 'task_completed'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': 'Command that displays the output file and cleans up temporary files',
                },
                'task_completed': {
                    'type': 'string',
                    'enum': ['true', 'false'],
                    'description': 'Whether the file extraction task was completed successfully',
                },
            },
        },
    ),
)