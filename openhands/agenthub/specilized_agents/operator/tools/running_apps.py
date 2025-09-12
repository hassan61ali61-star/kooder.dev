from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_RUN_APPS_ENHANCED = """Signal that a web application/demo is successfully running and ready for user preview.
Use this AFTER confirming the server started without errors and files are ready.\n\n
WHEN TO USE:\n
- After creating demo file(s) and starting the server\n
- When server starts successfully and reports it's running\n
- Before showing the preview URL to user\n\n
VERIFICATION CHECKLIST:
1. ✅ Server started without errors
2. ✅ Port is accessible
3. ✅ HTML file(s) exist at specified paths
4. ✅ Console shows server is running
"""

APP_Is_Running = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='run_apps',
        description=_RUN_APPS_ENHANCED,
        parameters={
            'type': 'object',
            'properties': {
                'app_is_running': {
                    'type': 'boolean',
                    'description': (
                        "Always set to True when calling this function. "
                        "Only call if server started successfully."
                    ),
                },
                'port': {
                    'type': 'integer',
                    'description': (
                        "The port number extracted from the provided URL "
                        "(e.g., 52010 from https://52010.kooder.dev)"
                    ),
                },
                'file_paths': {
                    'type': 'array',
                    'items': {'type': 'string'},
                    'description': (
                        "List of file paths to preview relative to workspace root "
                        "(e.g., ['demo.html'] or ['demo-v1.html', 'demo-v2.html']). "
                        "Frontend can show these as options or tabs."
                    ),
                },
            },
            'required': ['app_is_running', 'port', 'file_paths'],
        },
    ),
)