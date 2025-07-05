from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# Design Assistant Tool
_DESIGN_ASSISTANT_DESCRIPTION = """
Consults the Design Assistant to get detailed UI/UX specifications for an application.
Use this BEFORE creating implementation tasks to ensure executors have specific design guidance.
"""

ForDesignAssistantTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="DesignAssistant",
        description=_DESIGN_ASSISTANT_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["task"],
            "properties": {
                "task": {
                    "type": "string",
                    "description": "Complete description including app type, requirements, features, and any style preferences for design specifications",
                }
            },
        },
    ),
)

