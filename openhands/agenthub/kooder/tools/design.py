from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


_DESIGN_ASSISTANT_DESCRIPTION = """
Creates comprehensive UI/UX designs through SuperDesigner delegation.

MANDATORY FOR:
- E-commerce platforms (products, cart, checkout)
- Social platforms (feeds, profiles, messaging)  
- Marketplaces (listings, transactions)
- Multi-dashboard applications
- Apps with complex user flows (5+ page types)
- Any "build something like [Amazon/Facebook/etc]"
- Projects combining payments + auth + content

WORKFLOW:
1. DesignAssistant creates complete design specifications
2. Saves to /workspace/design.md
3. Returns "DESIGN_SAVED: /workspace/design.md"
4. BLOCK all implementation until user approves design
5. Include "📋 Check /workspace/design.md" in all UI delegations

SKIP ONLY IF:
- Valid design.md already exists OR
- Pure backend/API project OR  
- Simple single-purpose tool with minimal UI

OUTPUT INCLUDES:
- Complete wireframes and layouts
- Component specifications
- User flow diagrams
- Animation and interaction details
- Responsive design breakpoints
- Authentication/authorization strategy
- Data models for UI state

TASK FORMAT:
Include: user request, project context, design scope, preferences, target users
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
                    "description": """
                    Complete design request in structured format:
                    
                    User Request: [Original user request/task]
                    Project Context: [Project type, existing constraints, technical requirements]
                    Design Scope: [Full app, component, dashboard, etc.]
                    Preferences: [Any style/brand preferences mentioned]
                    Target Users: [Who will use this interface]
                    """,
                },
                # "include_reference_example": {
                #     "type": "boolean",
                #     "description": """
                #     Whether to include the comprehensive design reference example in the task context.
                #     Set to True for first call to SuperDesigner to establish quality standards.
                #     Set to False for subsequent calls to avoid redundant context and save tokens.
                #     """,
                #     "default": False
                # }
            },
        },
    ),
)