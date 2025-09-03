from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_CODEBASE_DISCOVERY_DESCRIPTION = """
Discovers files relevant to a specific functionality or component in existing codebases.

PURPOSE: File discovery ONLY - no analysis, no recommendations, no solutions.

WHEN TO USE:
- Need to find files related to specific functionality
- Before planning modifications to existing code
- To understand code structure without manual exploration

REQUEST FORMAT:
"DISCOVERY_REQUEST: Find files containing [specific elements] | Project Path: [path] | Context: [what you plan to do with these files]"

RETURNS:
- File paths with brief content descriptions
- No solutions or recommendations
- No implementation suggestions

IMPORTANT: This tool ONLY discovers files. Analysis and planning remain with Kooder.
"""

CodebaseDiscoveryTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="codebase_discovery",
        description=_CODEBASE_DISCOVERY_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["task"],
            "properties": {
                "task": {
                    "type": "string",
                    "description": "The complete request including both the task description and project path. Format: 'Task: [detailed task description] | Project Path: [/workspace/project_name or repository path]'",
                }
            },
        },
    ),
)