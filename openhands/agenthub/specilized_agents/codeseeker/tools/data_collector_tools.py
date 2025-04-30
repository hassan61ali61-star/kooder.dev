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
# Complete set of tools for the File Extraction Agent
FILE_EXTRACTION_AGENT_TOOLS = [
    ExecuteBashTool,
    CreateFileTool,
    FinishTool,
]