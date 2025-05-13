from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# ──────────────────────────────────────────────────────────────────────────────
# 1. Code‑to‑Documentation transfer tool  (renamed & simplified)
# ──────────────────────────────────────────────────────────────────────────────
ForDoucsTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='for_doucs',
        description="""
Return a bash command that the Docus‑Agent must execute to obtain (and, if
needed, clean up) a batch file.

Usage pattern
-------------
• First batch → "cat project_paths_code/batch_1.txt"
• Subsequent  → "rm project_paths_code/batch_<n‑1>.txt && cat project_paths_code/batch_<n>.txt"

This tool now carries **only** the command; no batch counters are included.
""",
        parameters={
            'type': 'object',
            'properties': {
                'command': {
                    'type': 'string',
                    'description': 'Exact bash command for Docus‑Agent to run.',
                },
            },
            'required': ['command'],
        },
    ),
)

# ──────────────────────────────────────────────────────────────────────────────
# 2. ExecuteBashTool  (unchanged)
# ──────────────────────────────────────────────────────────────────────────────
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

# Create the str_replace_editor tool with simplified description
StrReplaceEditorTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='str_replace_editor',
        description="""Custom editing tool for viewing, creating and editing files in plain-text format
* State is persistent across command calls and discussions with the user
* If `path` is a file, `view` displays the result of applying `cat -n`. If `path` is a directory, `view` lists non-hidden files and directories up to 2 levels deep
* The `create` command cannot be used if the specified `path` already exists as a file
* If a `command` generates a long output, it will be truncated and marked with `<response clipped>`
* The `undo_edit` command will revert the last edit made to the file at `path`
Notes for using the `str_replace` command:
* The `old_str` parameter should match EXACTLY one or more consecutive lines from the original file. Be mindful of whitespaces!
* If the `old_str` parameter is not unique in the file, the replacement will not be performed. Make sure to include enough context in `old_str` to make it unique
* The `new_str` parameter should contain the edited lines that should replace the `old_str`""",
        parameters={
            'type': 'object',
            'properties': {
                'command': {
                    'description': 'The commands to run. Allowed options are: `view`, `create`, `str_replace`, `insert`, `undo_edit`.',
                    'enum': [
                        'view',
                        'create',
                        'str_replace',
                        'insert',
                        'undo_edit',
                    ],
                    'type': 'string',
                },
                'path': {
                    'description': 'Absolute path to file or directory, e.g. `/workspace/file.py` or `/workspace`.',
                    'type': 'string',
                },
                'file_text': {
                    'description': 'Required parameter of `create` command, with the content of the file to be created.',
                    'type': 'string',
                },
                'old_str': {
                    'description': 'Required parameter of `str_replace` command containing the string in `path` to replace.',
                    'type': 'string',
                },
                'new_str': {
                    'description': 'Optional parameter of `str_replace` command containing the new string (if not given, no string will be added). Required parameter of `insert` command containing the string to insert.',
                    'type': 'string',
                },
                'insert_line': {
                    'description': 'Required parameter of `insert` command. The `new_str` will be inserted AFTER the line `insert_line` of `path`.',
                    'type': 'integer',
                },
                'view_range': {
                    'description': 'Optional parameter of `view` command when `path` points to a file. If none is given, the full file is shown. If provided, the file will be shown in the indicated line number range, e.g. [11, 12] will show lines 11 and 12. Indexing at 1 to start. Setting `[start_line, -1]` shows all lines from `start_line` to the end of the file.',
                    'items': {'type': 'integer'},
                    'type': 'array',
                },
            },
            'required': ['command', 'path'],
        },
    ),
)

# ──────────────────────────────────────────────────────────────────────────────
# 4. FinishTool  (unchanged)
# ──────────────────────────────────────────────────────────────────────────────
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

# ──────────────────────────────────────────────────────────────────────────────
# 5. CodeSeekerTool  (unchanged)
# ──────────────────────────────────────────────────────────────────────────────
CodeSeekerTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='for_code_seeker',
        description="""Send a list of relevant code files to the code seeking agent.

Use this tool to:
1. Provide a filtered list of files relevant to a specific development task
2. Help narrow down the scope of code analysis based on task requirements
""",
        parameters={
            'type': 'object',
            'properties': {
                'file_list_path': {
                    'type': 'string',
                    'description': 'Path to the file containing the filtered list of relevant code files.',
                },
                'task_type': {
                    'type': 'string',
                    'description': 'Type of task being performed (e.g., "frontend", "backend", "full stack").',
                },
                'focus_area': {
                    'type': 'string',
                    'description': 'Specific area of the codebase to focus on based on task requirements.',
                },
            },
            'required': ['file_list_path'],
        },
    ),
)
