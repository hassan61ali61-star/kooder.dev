from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_DETAILED_BASH_DESCRIPTION = """Execute a bash command in a persistent shell session.
* One command at a time: Use `&&` or `;` to chain multiple commands together.
* Persistent session: Environment variables and working directory persist between commands.
* Long running commands: Run in background with output redirection, e.g. `python3 app.py > server.log 2>&1 &`.
* Interactive processes: If exit code is `-1`, process is still running. Set `is_input` to `true` to send empty `command` for logs, text to STDIN, or control commands (`C-c`, `C-d`, `C-z`) to interrupt.
* Commands timeout after 120 seconds with option to continue or interrupt.
"""

CmdRunTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='execute_bash',
        description=_DETAILED_BASH_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'command': {
                    'type': 'string',
                    'description': 'The bash command to execute. Can be empty string to view logs when exit code is `-1`. Can be control commands like `C-c` to interrupt processes.',
                },
                'is_input': {
                    'type': 'string',
                    'description': 'If True, the command is input to the running process. If False, it\'s a bash command to execute. Default is False.',
                    'enum': ['true', 'false'],
                },
            },
            'required': ['command'],
        },
    ),
)