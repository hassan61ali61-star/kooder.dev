from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# For_Executor Tool
_PLANNER_FOR_EXECUTOR_DESCRIPTION = """Delegates infrastructure, execution, and verification tasks to 'General_Executor' specialized agent. Use for project creation, initialization, running applications, and testing specific routes/components after implementation."""

For_ExecutorTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='For_Executor',
        description=_PLANNER_FOR_EXECUTOR_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'task': {
                    'type': 'string',
                    'description': (
                        '## Task Description\n'
                        '[Specific task - e.g., "Create new React app", "Install dependencies", "Run application and test these routes: /login, /dashboard", "Run app and verify components work correctly"]\n\n'
                        '## Project Context\n'
                        '- **Project Path:** /workspace/path-to-project\n'
                        '- **Technology Stack:** [e.g., React, Python Flask, etc.]\n\n'
                        '## Verification Focus\n'
                        '[When requesting app testing - specify routes, components, or features to verify: e.g., "Test /api/users route", "Verify UserProfile component renders", "Check authentication flow"]'
                    ),
                }
            },
            'required': ['task'],
        },
    ),
)