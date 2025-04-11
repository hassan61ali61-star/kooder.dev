from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# Tool to execute bash commands
ExecuteBashTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='execute_bash',
        description="""Execute a bash command in the terminal within a persistent shell session.
        
        Use this tool to:
        1. Create and execute the shell script for file extraction
        2. Check file contents using commands like 'cat'
        3. Verify the script execution status
        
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

# Tool to create or edit files
CreateFileTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='create_file',
        description="""Create or edit a file with the specified content.
        
        Use this tool to:
        1. Create the shell script file with extraction logic
        2. Create or update any necessary output files
        """,
        parameters={
            'type': 'object',
            'properties': {
                'path': {
                    'type': 'string',
                    'description': 'The absolute path to the file to be created or edited.',
                },
                'content': {
                    'type': 'string',
                    'description': 'The content to write to the file.',
                },
                'mode': {
                    'type': 'string',
                    'description': 'File operation mode: "w" to overwrite, "a" to append.',
                    'enum': ['w', 'a'],
                },
            },
            'required': ['path', 'content'],
        },
    ),
)



# Complete set of tools for the File Extraction Agent
FILE_EXTRACTION_AGENT_TOOLS = [
    ExecuteBashTool,
    CreateFileTool,
]