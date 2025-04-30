from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


# ------------------------------------------------------------------
# 3️⃣  Executor_General_Agent Tool
# ------------------------------------------------------------------
_EXECUTOR_GENERAL_AGENT_DESCRIPTION = """
Executes simple, well-bounded tasks that do not require complex planning or long-term context.
"""

ExecutorGeneralAgentTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="Executor_General_Agent",
        description=_EXECUTOR_GENERAL_AGENT_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["task_description", "repo_path"],
            "properties": {
                "task_description": {
                    "type": "string",
                    "description": "Human-readable description of the task to execute",
                },
                "command_type": {
                    "type": "string",
                    "description": "Category of command to generate / run",
                    "enum": ["run", "file_operation", "install", "git", "display", "other"],
                },
                "command": {
                    "type": "string",
                    "description": "Concrete shell / git command to execute, if already known",
                },
                "repo_path": {
                    "type": "string",
                    "description": "Path to project root or working directory",
                },
                "file_paths": {
                    "type": "array",
                    "description": "Files affected by this operation",
                    "items": {"type": "string"},
                },
                "tech_stack": {
                    "type": "object",
                    "description": "Relevant stack info for generating the right commands",
                    "properties": {
                        "frontend": {"type": "string"},
                        "backend": {"type": "string"},
                        "database": {"type": "string"},
                    },
                },
            },
        },
    ),
)


