from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_REVIEWER_DESCRIPTION = """Analyzes strategies and implementations for quality, correctness, and potential issues.

## WHEN TO USE:

**MANDATORY for COMPLEX tasks - Review TWICE:**
1. BEFORE implementation: Validate strategy/approach
2. AFTER implementation: Verify execution/correctness

**Review BEFORE implementation when:**
- Architecture affecting multiple components
- Security features (auth, payments, data privacy)  
- Performance-critical algorithms
- Multi-service integrations
- Uncertain about approach or technology choices
- Choosing between frameworks/libraries

**Review AFTER implementation when:**
- Complex business logic/state management
- Refactoring affecting many files
- First-time patterns in codebase
- Completed error-prone integrations

**SKIP FOR:** Simple CRUD, single file changes, existing patterns

The reviewer evaluates: correctness, security, performance, maintainability, edge cases"""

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
                    'description': (
                        'Structured review request (include current_context.md content if exists):\n\n'
                        'Task: [Original requirement - 1-2 sentences]\n'
                        'Solution: [Your approach/implementation plan]\n'
                        'Discovered Context: [Key findings from codebase_discovery if relevant]\n'
                        'Decisions: [Key technical choices and rationale]\n'
                        'Files: MODIFY: [list] | CREATE: [list]\n'
                        'Focus: [Specific concerns needing validation]\n\n'
                        'Example:\n'
                        'Task: Add real-time notifications to chat\n'
                        'Solution: WebSocket server with Redis pub/sub for scaling\n'
                        'Discovered Context: Existing REST API uses Express, no real-time infrastructure\n'
                        'Decisions: WebSockets over SSE for bidirectional. Redis for multi-server scaling.\n'
                        'Files: MODIFY: server/app.js | CREATE: server/websocket.js, server/redis-client.js\n'
                        'Focus: Reconnection handling and message ordering guarantees'
                    ),
                },
            },
            'required': ['task'],
        },
    ),
)