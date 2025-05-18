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
            "required": ["task"],
            "properties": {
                # ------ Task detail ------
                "task": {
                    "type": "string",
                    "description": (
                        "Full task description **including** any project context, media "
                        "descriptions, code context, and relevant metadata. "
                        "Use markdown headings (e.g., '### User Request', '### Media Context') "
                        "to keep sections clear. If there is no media context, simply omit "
                        "that section."
                    ),
                },
                # ------ Project context ------
                # "project_context": {
                #     "type": "object",
                #     "required": ["repo_path"],
                #     "description": "Information about the current project",
                #     "properties": {
                #         "project_id": {"type": "string"},
                #         "project_name": {"type": "string"},
                #         "repo_path": {"type": "string"},
                #         "tech_stack": {
                #             "type": "object",
                #             "properties": {
                #                 "frontend": {"type": "string"},
                #                 "backend": {"type": "string"},
                #                 "database": {"type": "string"},
                #             },
                #         },
                #     },
                # },
                # Optional contextual goodies -----------------
                # "code_context": {
                #     "type": "array",
                #     "description": "Files already retrieved for context",
                #     "items": {
                #         "type": "object",
                #         "required": ["file_path", "content"],
                #         "properties": {
                #             "file_path": {"type": "string"},
                #             "content": {"type": "string"},
                #         },
                #     },
                # },

                # "requires_files": {
                #     "type": "boolean",
                #     "description": "If true, planner should invoke For_code_retrival first",
                #     "default": False,
                # },
            },
        },
    ),
)
