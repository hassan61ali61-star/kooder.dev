from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_CODEBASE_DISCOVERY_DESCRIPTION = """
Analyzes and discovers relevant code from an existing project repository based on the specified task.
Returns the discovered files, code structure, dependencies, and implementation patterns needed for the task.
This tool performs intelligent codebase exploration to provide Kooder with precise file paths and code context
without requiring manual discovery. Use this for any task involving existing code modifications or enhancements.
"""

CodebaseDiscoveryTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="codebase_discovery",
        description=_CODEBASE_DISCOVERY_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["request"],
            "properties": {
                "request": {
                    "type": "string",
                    "description": "The complete request including both the task description and project path. Format: 'Task: [detailed task description] | Project Path: [/workspace/project_name or repository path]'",
                }
            },
        },
    ),
)