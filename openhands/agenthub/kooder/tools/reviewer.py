from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_REVIEWER_DESCRIPTION = """Analyzes strategies and implementations for quality, correctness, and potential issues.

## WHEN TO USE:

**Review BEFORE implementation:**
- Architecture affecting multiple components
- Security features (auth, payments, data privacy)  
- Performance-critical algorithms
- Multi-service integrations
- Uncertain about approach correctness

**Review AFTER implementation:**
- Complex business logic/state management
- Refactoring affecting many files
- First-time patterns in codebase
- Completed error-prone integrations

**SKIP FOR:** Simple CRUD, single file changes, existing patterns, UI-only updates

## HOW TO REQUEST:

Provide concise, structured context including:
1. Original task requirements (1-2 sentences)
2. Your solution approach/plan
3. Key technical decisions and rationale
4. Relevant files (existing and new)
5. Specific concerns needing validation

The reviewer evaluates: correctness, security, performance, maintainability, edge cases

## HANDLING FEEDBACK:
- APPROVED: Proceed with confidence
- CONCERNS: Address critical issues immediately, note minor ones
- ALTERNATIVE: Consider pivoting if significantly better approach suggested"""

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
                        'Structured review request:\n\n'
                        'Task: [Original requirement - brief]\n'
                        'Solution: [Your approach/implementation plan]\n'
                        'Decisions: [Key technical choices and why]\n'
                        'Files: [MODIFY: path/file.js | CREATE: new/file.py]\n'
                        'Focus: [Specific concerns or validation needed]\n\n'
                        'Example:\n'
                        'Task: Add real-time notifications to chat\n'
                        'Solution: WebSocket server with Redis pub/sub for scaling\n'
                        'Decisions: WebSockets over SSE for bidirectional. Redis for multi-server.\n'
                        'Files: MODIFY: server/app.js | CREATE: server/websocket.js\n'
                        'Focus: Reconnection handling and message ordering concerns'
                    ),
                },
            },
            'required': ['task'],
        },
    ),
)