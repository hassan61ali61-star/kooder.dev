from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# Tool for Docus_Agent to create batch-specific documentation
DocusAgentTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='create_file',
        description="""Create batch-specific documentation files with ultra-compact representations.
        
        Use this tool to:
        1. Save batch-specific documentation files
        2. Create minimal metadata about files
        """,
        parameters={
            'type': 'object',
            'properties': {
                'path': {
                    'type': 'string',
                    'description': 'The absolute path to the documentation file. Should follow naming pattern `/documentation/batch_{batch_number}_{type}.json`.',
                },
                'content': {
                    'type': 'string',
                    'description': 'The content to write to the file. For batch documentation, should be ultra-concise.',
                },
                'command': {
                        'description': 'The commands to run. Allowed options are:, `create`',
                        'type': 'string',
                    },
            },
            'required': ['path', 'content','command'],
        },
    ),
)


# Simple Finish Tool for Docus_Agent
FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description="""Signals the completion of the current batch documentation task.
        
        Use this tool when you have finished processing the current batch.
        """,
        parameters={
            'type': 'object',
            'required': ['message'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': 'Simple completion message (e.g., "Finished batch 5")',
                }
            },
        },
    ),
)


