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
        name="designer",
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


_DESIGNER_NEW_PROJECT_DESCRIPTION = """
Creates comprehensive UI/UX designs for NEW projects from scratch.

USE WHEN:
- Building new application with no existing design
- User has no design.md or existing design system
- Starting fresh with complete creative freedom
- Creating initial design system and component library

CAPABILITIES:
- Design complete application architecture from scratch
- Establish design system (colors, typography, spacing, components)
- Create comprehensive component library
- Define user flows and interactions
- Establish responsive breakpoints and behavior
- Define animation and transition patterns

WORKFLOW:
1. Receives design requirements and any user-provided materials
2. Evaluates user input (if provided) for completeness
3. Creates comprehensive design from scratch or enhances partial user designs
4. Establishes consistent design system and patterns
5. Saves to /workspace/design.md
6. Blocks implementation until user approves

USER INPUT HANDLING:
- No user design → Create everything from scratch
- Partial user design (sketches/ideas) → Preserve intent, complete all details
- Complete user design (Figma) → Process, formalize, ensure completeness

OUTPUT INCLUDES:
- Complete design system (colors, typography, spacing)
- Wireframes and layouts for all pages
- Component specifications with states
- User flow diagrams
- Interaction and animation details
- Responsive design strategy
- Accessibility considerations

TASK FORMAT:
Must include: user request, project type, target users, preferences, any user-provided designs
"""

Designer_NewProject_Tool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="designer",
        description=_DESIGNER_NEW_PROJECT_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["task"],
            "properties": {
                "task": {
                    "type": "string",
                    "description": """
                    Complete design request for NEW project in structured format:
                    
                    User Request: [Original user request/task]
                    Project Type: [E-commerce, social platform, dashboard, etc.]
                    Target Users: [Who will use this application]
                    Design Scope: [What pages/features need design]
                    User-Provided Design: [None / Partial / Complete - include MediaDescriber output if provided]
                    Style Preferences: [Modern, minimal, bold, professional, etc.]
                    Brand Guidelines: [If any - colors, fonts, logo requirements]
                    Technical Constraints: [Platform, device targets, performance needs]
                    
                    Note: This is a NEW project with no existing design. Create comprehensive design system and patterns.
                    """,
                }
            },
        },
    ),
)

_DESIGNER_EXISTING_PROJECT_DESCRIPTION = """
Extends or redesigns UI/UX for EXISTING projects with established design systems.

USE WHEN:
- Existing design.md already exists
- Adding new features to existing application
- Redesigning specific sections while maintaining consistency
- Extending established design system with new components

CAPABILITIES:
- Extend existing design system with new components
- Design new features consistent with existing patterns
- Redesign specific sections while maintaining overall consistency
- Add new pages following established layout patterns
- Enhance existing components with new interactions
- Update design while respecting technical constraints

WORKFLOW:
1. Receives existing design.md content and new requirements
2. Analyzes existing design system and patterns
3. Creates new design consistent with existing OR redesigns as specified
4. Extends design.md with new sections (preserves existing)
5. Blocks implementation until user approves

EXISTING DESIGN HANDLING:
- Maintains consistency with established design system
- Reuses existing components where appropriate
- Extends component library when new patterns needed
- Preserves existing color schemes, typography, spacing unless redesign
- Documents which sections are new vs updated

REDESIGN CAPABILITY:
When redesigning existing sections:
- Clearly marks what's being replaced
- Explains rationale for changes
- Ensures new design integrates with unchanged sections
- Considers implementation impact (what code must change)

OUTPUT INCLUDES:
- New/updated design sections (integrated with existing)
- Consistency notes (how new design uses existing patterns)
- Component reuse map (existing components used)
- New component specifications (if needed)
- Migration notes (if redesigning existing sections)
- Updated design.md with changelog

TASK FORMAT:
Must include: existing design.md content, new scope, consistency requirements, redesign or extend
"""

Designer_ExistingProject_Tool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="designer",
        description=_DESIGNER_EXISTING_PROJECT_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["task"],
            "properties": {
                "task": {
                    "type": "string",
                    "description": """
                    Design request for EXISTING project in structured format:
                    
                    Existing Design: [Summary of design.md - design system, patterns, components]
                    New Scope: [What needs to be designed - new feature or redesign]
                    Intent: [EXTEND existing design / REDESIGN specific sections]
                    New Requirements: [Specific pages/components/features needed]
                    User-Provided Design: [If user provided mockups for new sections - include MediaDescriber output]
                    Consistency Requirements: [Must match existing / Can update existing / Complete overhaul]
                    Technical Constraints: [Existing codebase patterns that must be respected]
                    
                    CRITICAL: Review existing design.md to ensure consistency. Extend the design system, don't replace it unless explicitly redesigning.
                    
                    If REDESIGN: Clearly document what sections are being replaced and why.
                    If EXTEND: Show how new design uses/extends existing patterns.
                    """,
                }
            },
        },
    ),
)