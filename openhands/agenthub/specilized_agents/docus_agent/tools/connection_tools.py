from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# Tool for Connection_Agent to create integrated documentation
ConnectionAgentTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='create_file',
        description="""Create or update consolidated documentation files that integrate information across batches.
        
        Use this tool to:
        1. Read batch-specific documentation
        2. Create consolidated master documentation
        3. Update integration status
        """,
        parameters={
            'type': 'object',
            'properties': {
                'path': {
                    'type': 'string',
                    'description': 'The absolute path to the documentation file. For master files, use naming pattern `/documentation/master_{type}.json`.',
                },
                'content': {
                    'type': 'string',
                    'description': 'The content to write to the file. For master documentation, should remain ultra-compact even with many batches.',
                },
                'mode': {
                    'type': 'string',
                    'description': 'File operation mode: "w" to write/overwrite, "r" to read.',
                    'enum': ['w', 'r'],
                    'default': 'w'
                }
            },
            'required': ['path', 'mode'],
        },
    ),
)

# Tool for Connection_Agent to check batch availability
BatchQueryTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='query_batches',
        description="""Query which batch documentation is available for integration.
        
        Use this tool to:
        1. List all available batch documentation files
        2. Check what's already been integrated
        3. Get information about specific batches
        """,
        parameters={
            'type': 'object',
            'properties': {
                'query_type': {
                    'type': 'string',
                    'description': 'The type of query to perform.',
                    'enum': ['list_available', 'list_integrated', 'batch_info'],
                    'default': 'list_available'
                },
                'batch_number': {
                    'type': 'integer',
                    'description': 'Specific batch number to query (for batch_info query type).',
                }
            },
            'required': ['query_type'],
        },
    ),
)

# Tool collections for each agent
ConnectionAgentTools = [ConnectionAgentTool, BatchQueryTool]