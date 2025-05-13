from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


# ------------------------------------------------------------------
# 2️⃣  For_code_retrival Tool
#      (typo kept to match the literal tool-name you supplied)
# ------------------------------------------------------------------
_FOR_CODE_RETRIVAL_DESCRIPTION = """
Retrieves and analyzes existing code from the project repository based on the specified development task.
The tool adapts its analysis based on the technology stack and review scope, providing relevant code context
for effective task execution. Use 'auto' review_scope for smart focus on relevant components or 'all' for
comprehensive project review when dealing with complex multi-layered tasks.
"""

ForCodeRetrivalTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="For_code_retrival",
        description=_FOR_CODE_RETRIVAL_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["task", "project_path"],
            "properties": {
                "task": {
                    "type": "string",
                    "description": "Specific development task to guide code retrieval and analysis",
                },
                "project_path": {
                    "type": "string",
                    "description": "Root path of the project or repository",
                },
                "technology": {
                    "type": "string",
                    "description": "Optional. Specific technology or framework to focus on (e.g., 'React', 'Django', 'Vue'). Will be derived from project_context if available.",
                },
                "review_scope": {
                    "type": "string",
                    "description": "Scope of code review: 'auto' for smart behavior where agent determines backend/frontend scope, 'all' for full comprehensive review and only for complex tasks requiring comprehensive codebase understanding",
                    "enum": ["auto", "all"],
                    "default": "auto",
                }
            },
        },
    ),
)


# ForCodeRetrivalTool = ChatCompletionToolParam(
#     type="function",
#     function=ChatCompletionToolParamFunctionChunk(
#         name="For_code_retrival",
#         description=_FOR_CODE_RETRIVAL_DESCRIPTION,
#         parameters={
#             "type": "object",
#             "required": ["user_query", "repo_path"],
#             "properties": {
#                 "user_query": {
#                     "type": "string",
#                     "description": "User's request or query to guide code retrieval",
#                 },
#                 "file_paths": {
#                     "type": "array",
#                     "description": "Specific file paths to retrieve, if known",
#                     "items": {"type": "string"},
#                 },
#                 "search_patterns": {
#                     "type": "array",
#                     "description": "Patterns (globs / regex) to search for",
#                     "items": {"type": "string"},
#                 },
#                 "repo_path": {
#                     "type": "string",
#                     "description": "Root path of the repository",
#                 },
#                 "max_files": {
#                     "type": "integer",
#                     "description": "Maximum number of files to retrieve",
#                 },
#                 "include_file_content": {
#                     "type": "boolean",
#                     "description": "Return full file contents instead of just paths",
#                     "default": True,
#                 },
#             },
#         },
#     ),
# )

