from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

ExecuteBashTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='execute_bash',
        description="""Execute a bash command in the terminal within a persistent shell session.

Use this tool to:
1. Extract project structure with file paths, sizes, and line counts
2. Create and execute the shell script for batch processing
3. Verify script execution and batch creation
4. List and filter project files based on technology and task

Commands execute in a persistent shell session where environment variables and working directory persist between commands.
""",
        parameters={
            'type': 'object',
            'properties': {
                'command': {
                    'type': 'string',
                    'description': 'The bash command to execute. You can use bash operators like && or ; to chain commands.',
                },
                'is_input': {
                    'type': 'string',
                    'description': 'Set to "true" if this is input to a running process, "false" otherwise.',
                    'enum': ['true', 'false'],
                },
            },
            'required': ['command'],
        },
    ),
)