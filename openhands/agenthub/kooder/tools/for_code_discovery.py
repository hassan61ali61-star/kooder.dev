from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_CODEBASE_DISCOVERY_DESCRIPTION = """
Intelligently explores and analyzes existing codebases to discover relevant files and patterns.

WHEN TO USE:
- ALWAYS first for existing project modifications
- Before any manual file exploration
- When understanding code structure and dependencies
- For impact analysis of proposed changes

REPLACES:
- Manual 'find' commands
- Recursive file exploration
- Pattern searching with grep
- Manual dependency tracing

RETURNS:
- Relevant file paths with code snippets
- Dependency relationships
- Implementation patterns in use
- Affected components and modules
- Code structure insights

USAGE WORKFLOW:
1. Call with task description and project path
2. Receive discovered files and patterns
3. Use results for planning phases
4. Include discovered files in executor instructions
5. Only manually retrieve files NOT found by this tool

TASK FORMAT:
"Task: [detailed description] | Project Path: [/workspace/project]"

BENEFITS:
- Saves time vs manual exploration
- Finds hidden dependencies
- Identifies patterns to follow
- Reduces missing file errors
- Provides context for modifications

TRUST THE RESULTS:
Tool uses intelligent analysis - if files aren't returned, they likely aren't relevant to the task.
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