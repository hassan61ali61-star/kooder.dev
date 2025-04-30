from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


# ------------------------------------------------------------------
# 2️⃣  For_code_retrival Tool
#      (typo kept to match the literal tool-name you supplied)
# ------------------------------------------------------------------
_FOR_CODE_RETRIVAL_DESCRIPTION = """
Retrieves existing code from the project repository to provide context for the current task.
"""

ForCodeRetrivalTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="For_code_retrival",
        description=_FOR_CODE_RETRIVAL_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["user_query", "repo_path"],
            "properties": {
                "user_query": {
                    "type": "string",
                    "description": "User's request or query to guide code retrieval",
                },
                "file_paths": {
                    "type": "array",
                    "description": "Specific file paths to retrieve, if known",
                    "items": {"type": "string"},
                },
                "search_patterns": {
                    "type": "array",
                    "description": "Patterns (globs / regex) to search for",
                    "items": {"type": "string"},
                },
                "repo_path": {
                    "type": "string",
                    "description": "Root path of the repository",
                },
                "max_files": {
                    "type": "integer",
                    "description": "Maximum number of files to retrieve",
                },
                "include_file_content": {
                    "type": "boolean",
                    "description": "Return full file contents instead of just paths",
                    "default": True,
                },
            },
        },
    ),
)

