from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


# ------------------------------------------------------------------
# 4️⃣  For_planner Tool
# ------------------------------------------------------------------
_FOR_PLANNER_DESCRIPTION = """
Delegates complex multi-step tasks to a planning agent that will create sub-tasks and execution plans.
"""

ForPlannerTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="For_planner",
        description=_FOR_PLANNER_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["task", "project_context"],
            "properties": {
                # ------ Task detail ------
                "task": {
                    "type": "object",
                    "required": ["title", "description", "type"],
                    "description": "Details of the task to be planned",
                    "properties": {
                        "title": {
                            "type": "string",
                            "description": "Short title",
                        },
                        "description": {
                            "type": "string",
                            "description": "Full task description",
                        },
                        "type": {
                            "type": "string",
                            "enum": ["create", "update", "debug", "refactor", "optimize", "integrate", "other"],
                        },
                        "priority": {
                            "type": "string",
                            "enum": ["high", "medium", "low"],
                        },
                    },
                },
                # ------ Project context ------
                "project_context": {
                    "type": "object",
                    "required": ["repo_path"],
                    "description": "Information about the current project",
                    "properties": {
                        "project_id": {"type": "string"},
                        "project_name": {"type": "string"},
                        "repo_path": {"type": "string"},
                        "tech_stack": {
                            "type": "object",
                            "properties": {
                                "frontend": {"type": "string"},
                                "backend": {"type": "string"},
                                "database": {"type": "string"},
                            },
                        },
                    },
                },
                # Optional contextual goodies -----------------
                "code_context": {
                    "type": "array",
                    "description": "Files already retrieved for context",
                    "items": {
                        "type": "object",
                        "required": ["file_path", "content"],
                        "properties": {
                            "file_path": {"type": "string"},
                            "content": {"type": "string"},
                        },
                    },
                },
                "media_descriptions": {
                    "type": "array",
                    "description": "Structured descriptions of user-supplied media",
                    "items": {
                        "type": "object",
                        "required": ["media_type", "description"],
                        "properties": {
                            "media_type": {"type": "string", "enum": ["image", "video"]},
                            "description": {"type": "string"},
                        },
                    },
                },
                "requires_files": {
                    "type": "boolean",
                    "description": "If true, planner should invoke For_code_retrival first",
                    "default": False,
                },
            },
        },
    ),
)
