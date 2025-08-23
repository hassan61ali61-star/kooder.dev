from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_FOR_USER_DESCRIPTION = """Present structured implementation plans to users for review and approval.

WHEN TO USE:
- After creating a multi-phase implementation strategy
- When user requests to see the plan before execution
- For complex projects requiring user approval
- When breaking down ambiguous requests into concrete phases
- Before starting major architectural changes

WHEN NOT TO USE:
- Simple single-step tasks (just execute directly)
- Continuation of already-approved work
- Minor bug fixes or small changes
- Information queries or explanations

PHASE STRUCTURE GUIDELINES:
- Each phase should be self-contained and achievable
- Group related tasks that use the same executor
- Order phases by dependencies (setup → implementation → testing)
- Include clear success criteria for each phase
- Estimate complexity but avoid specific timeframes

PHASE TITLE FORMAT:
- "Phase 1: Project Foundation & Setup"
- "Phase 2: Core Authentication System"
- "Phase 3: UI Components & Styling"
- Keep titles action-oriented and specific

PHASE DETAILS SHOULD INCLUDE:
1. **Objectives**: What this phase accomplishes
2. **Key Tasks**: Specific implementation items
3. **Dependencies**: What must exist before this phase
4. **Deliverables**: What will be created/modified
5. **Testing**: How to verify completion

FORMATTING BEST PRACTICES:
- Use markdown formatting in phase_details
- Include bullet points for task lists
- Bold key terms and file names
- Use code blocks for technical specifications
- Keep descriptions concrete, not abstract

EXAMPLE PHASE:
{
  "phase_title": "Phase 2: User Authentication Implementation",
  "phase_details": "## Objectives\\n- Implement secure user authentication\\n- Create login/signup flows\\n\\n## Key Tasks\\n- Set up **NextAuth.js** with JWT strategy\\n- Create `/api/auth/*` endpoints\\n- Build login/signup components\\n- Add session management\\n\\n## Dependencies\\n- Database schema (Phase 1)\\n- Environment variables configured\\n\\n## Deliverables\\n- `app/api/auth/[...nextauth]/route.ts`\\n- `components/auth/LoginForm.tsx`\\n- `components/auth/SignupForm.tsx`\\n- `lib/auth.ts` utilities\\n\\n## Testing\\n- User can create account\\n- Login persists across refreshes\\n- Protected routes redirect properly"
}

OPTIMIZATION TIPS:
- Combine setup tasks into single "Foundation" phase
- Group UI components by feature area
- Separate backend/frontend when using different executors
- Consider parallel execution opportunities
- Include migration/deployment as final phase when relevant

USER APPROVAL:
After presenting phases, wait for explicit approval signals:
- "approved", "confirmed", "proceed", "looks good", "start", "yes"
- If user requests changes, revise and re-present
- Don't begin implementation without clear approval
"""

For_UserTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='For_User',
        description=_FOR_USER_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'phases': {
                    'type': 'array',
                    'description': 'Array of phase objects representing the implementation plan. Order phases by execution sequence with dependencies considered.',
                    'items': {
                        'type': 'object',
                        'properties': {
                            'phase_title': {
                                'type': 'string',
                                'description': 'Clear, action-oriented title. Format: "Phase N: [Specific Outcome]". Keep under 60 characters.',
                            },
                            'phase_details': {
                                'type': 'string',
                                'description': 'Comprehensive phase description in markdown. Include: objectives, key tasks (bulleted), dependencies, deliverables (specific files/components), and testing criteria. Use **bold** for emphasis, `code` for technical terms.',
                            },
                        },
                        'required': ['phase_title', 'phase_details']
                    }
                }
            },
            'required': ['phases']
        },
    ),
)