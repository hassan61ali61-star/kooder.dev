from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_REVIEWER_DESCRIPTION = """Analyzes strategies and implementations for quality, correctness, and potential issues.

**USAGE:**
- SIMPLE tasks (clear bugs, syntax errors): Skip review
- MODERATE/COMPLEX tasks: Review implementation PLAN before showing to user, then review again after implementation

**Review PLAN (before user sees it) to validate:**

**Review BEFORE implementation to validate:**
- Plans don't miss critical code context or dependencies
- Architecture decisions affecting multiple components
- Security features (auth, payments, data privacy)
- Performance-critical algorithms or multi-service integrations
- Uncertain approaches or technology choices

**Review AFTER implementation to validate:**
- Implementation correctness and completeness
- Complex business logic/state management
- Refactoring affecting many files
- Error-prone integrations or first-time patterns

**Review when Executor reports issues:**
- Partial completion or blockers
- Implementation concerns or uncertainties

**Evaluation Criteria:**
The reviewer validates: correctness, security, performance, maintainability, edge cases, missing context, completeness

**Input Format:**
Provide structured review request with:
- Task: Original requirement (1-2 sentences)
- Solution: Your approach/implementation plan
- Discovered Context: Key findings from codebase analysis if relevant
- Decisions: Technical choices and rationale
- Files: MODIFY: [list] | CREATE: [list]
- Focus: Specific validation concerns (be specific, e.g., "Validate error handling in payment flow" not "Check if okay")

**Example:**
Task: Add real-time notifications to chat
Solution: WebSocket server with Redis pub/sub for scaling
Discovered Context: Existing REST API uses Express, no real-time infrastructure
Decisions: WebSockets over SSE for bidirectional. Redis for multi-server scaling.
Files: MODIFY: server/app.js | CREATE: server/websocket.js, server/redis-client.js
Focus: Reconnection handling and message ordering guarantees"""

ReviewerTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='Reviewer',
        description=_REVIEWER_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'task': {
                    'type': 'string',
                    'description': 'Complete review request with task description, solution approach, discovered context, technical decisions, affected files, and specific validation focus. Follow the format shown in the tool description.',
                },
            },
            'required': ['task'],
        },
    ),
)