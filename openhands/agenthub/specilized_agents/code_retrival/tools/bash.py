from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

ExecuteBashTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="execute_bash",
        description=(
            "Run a shell command inside a **persistent Bash session**.\n\n"
            "ProjectPackAgent uses this to:\n"
            "• list project files (e.g. with `find`)\n"
            "• chmod / run the `pack_code.sh` helper that builds Markdown snapshots\n"
            "• verify script execution and print completion status\n\n"
            "`is_input` should be \"true\" only when sending stdin to a process "
            "already running from a previous call."
        ),
        parameters={
            "type": "object",
            "properties": {
                "command": {
                    "type": "string",
                    "description": "The Bash command to execute (may include '&&', ';', pipes, etc.).",
                },
                "is_input": {
                    "type": "string",
                    "enum": ["true", "false"],
                    "description": '"true" if this string is stdin for an existing process; otherwise "false".',
                },
            },
            "required": ["command"],
        },
    ),
)

CreateFileTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="create_file",
        description=(
            "Create or modify a file on disk.\n\n"
            "ProjectPackAgent uses this to:\n"
            "• write `pack_code.sh`, the script that populates `files_for_task/`\n"
            "• write any additional helper scripts or config files needed."
        ),
        parameters={
            "type": "object",
            "properties": {
                "path": {
                    "type": "string",
                    "description": "Absolute filesystem path to create or edit.",
                },
                "content": {
                    "type": "string",
                    "description": "File contents to write.",
                },
                "mode": {
                    "type": "string",
                    "enum": ["w", "a"],
                    "description": '"w" = overwrite, "a" = append.',
                },
            },
            "required": ["path", "content", "mode"],
        },
    ),
)

FILE_EXTRACTION_AGENT_TOOLS = [ExecuteBashTool, CreateFileTool]
