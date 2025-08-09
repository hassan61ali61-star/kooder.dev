from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

ForDesignAssistantTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="DesignAssistant",
        description="""
        Delegates to SuperDesigner for complete UI/UX design workflow.
        SuperDesigner handles wireframe creation, user approval, theme design, and returns implementation specifications.
        """,
        parameters={
            "type": "object",
            "required": ["task", "include_reference_example"],
            "properties": {
                "task": {
                    "type": "string",
                    "description": """
                    Complete design request in structured format:
                    
                    User Request: [Original user request/task]
                    Project Context: [Project type, existing constraints, technical requirements]
                    Design Scope: [Full app, component, dashboard, etc.]
                    Preferences: [Any style/brand preferences mentioned]
                    Target Users: [Who will use this interface]
                    """,
                },
                "include_reference_example": {
                    "type": "boolean",
                    "description": """
                    Whether to include the comprehensive design reference example in the task context.
                    Set to True for first call to SuperDesigner to establish quality standards.
                    Set to False for subsequent calls to avoid redundant context and save tokens.
                    """,
                    "default": False
                }
            },
        },
    ),
)