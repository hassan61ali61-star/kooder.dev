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
1. DesignAssistant receives task with any user-provided designs
2. Evaluates completeness and enhances/completes as needed
3. Saves comprehensive design to /workspace/design.md
4. BLOCK all implementation until user approves design
5. Include "📋 Check /workspace/design.md" in all UI delegations

SKIP ONLY IF:
- Valid design.md already exists OR
- Pure backend/API project OR  
- Simple single-purpose tool with minimal UI

DESIGN EVALUATION:
- User provides complete design (all layouts, components, flows, responsive specs) → Review and save directly as design.md
- User provides partial design → Pass to DesignAssistant to preserve intent and complete missing elements
- No user design → DesignAssistant creates from scratch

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
                    User-Provided Design: [If user provided Figma/mockups/wireframes, include MediaDescriber output here. Specify what's complete and what needs enhancement]
                    Preferences: [Any style/brand preferences mentioned]
                    Target Users: [Who will use this interface]
                    
                    Note: If user provided partial designs, DesignAssistant will preserve their intent while completing missing specifications (responsive breakpoints, component states, user flows, etc.)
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