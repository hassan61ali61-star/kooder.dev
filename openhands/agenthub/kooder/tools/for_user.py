from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_FOR_USER_DESCRIPTION = """Present high-level implementation plans to users for review and approval.

WHEN TO USE:
- After completing planning and research for COMPLEX tasks
- Before creating task_tracker
- When user needs to understand the approach before work begins

WHEN NOT TO USE:
- Simple single-step tasks (just execute directly)
- Continuation of already-approved work
- Minor bug fixes or small changes

PURPOSE:
This tool provides a USER-FRIENDLY overview of the implementation strategy.
Keep it simple, clear, and focused on OUTCOMES rather than technical details.
After user approval, create detailed task_tracker for execution.

PHASE STRUCTURE:
Each phase should communicate:
1. What will be built/accomplished
2. Why it matters to the user
3. What the user will be able to do after this phase

Avoid technical jargon, file names, and implementation details.

EXAMPLE GOOD PHASE:
{
  "phase_title": "Phase 1: Authentication System",
  "phase_details": "Set up secure user login and registration so users can create accounts and access their personalized dashboard. This includes password security and session management."
}

EXAMPLE BAD PHASE (too technical):
{
  "phase_title": "Phase 1: Auth Implementation",
  "phase_details": "## Objectives\\n- JWT tokens\\n## Key Tasks\\n- Create /api/auth/route.ts\\n- Install NextAuth\\n## Deliverables\\n- lib/auth.ts\\n- components/LoginForm.tsx"
}

FORMATTING:
- Use simple markdown (headers, bullets, bold)
- Write for non-technical audience
- Focus on capabilities, not code
- Keep each phase under 100 words

RESPONSE HANDLING:
After presenting, user responds via interface:
- "Plan confirmed – proceed to execution." → Create task_tracker and proceed
- "Plan rejected – awaiting revised plan. Feedback: ..." → Revise based on feedback and re-present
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
                    'description': 'Array of high-level phases showing user what will be built. Keep simple and outcome-focused.',
                    'items': {
                        'type': 'object',
                        'properties': {
                            'phase_title': {
                                'type': 'string',
                                'description': 'Clear phase name. Format: "Phase N: [User-Friendly Name]". Example: "Phase 2: User Dashboard"',
                            },
                            'phase_details': {
                                'type': 'string',
                                'description': 'Simple description of what will be built and why it matters. Focus on user-facing outcomes, not technical implementation. Keep under 100 words. Avoid file names and code details.',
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