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
            "required": ["task"],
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
                }
            },
        },
    ),
)

