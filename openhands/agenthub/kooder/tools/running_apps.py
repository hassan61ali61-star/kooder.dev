from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk



# Current description is already comprehensive - just add deployment context:
_RUN_APPS_ENHANCED = """Signal that a web application is successfully running and ready for user preview.
Use this AFTER confirming the app server started without errors and remains active.\n\n
WHEN TO USE:\n
- After ALL implementation phases are complete for web applications\n
- When server starts successfully and reports it's running\n
- When user asks to see/preview the running application\n
- Before showing results to user for web-based projects\n\n
FOLLOW-UP ACTIONS:\n
After calling this tool, you should:\n
1. Use browser tool to navigate to the app's URL (provided in server output or project config)\n
2. Visually verify the app matches requirements using browser interactions:\n
    - Test navigation with click() actions\n
    - Verify forms with fill() actions\n
    - Check responsive design with scroll()\n
3. Compare what you see against design.md or user requirements\n
4. Report to user with:\n
    - The live app URL\n
    - Confirmation of working features\n
    - Visual observations of the running app\n
    - Specific recommendations for improvements based on inspection\n\n
NOTE: The app URL will be provided in the deployment output or project configuration.

VERIFICATION CHECKLIST:
1. ✅ Server started without errors
2. ✅ No build failures
3. ✅ Port is accessible
4. ✅ Initial page loads
5. ✅ Console shows active connections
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
                        "Only call if app started successfully with no critical errors."
                    ),
                },
                'port': {
                    'type': 'integer',
                    'description': (
                        "Optional: The port number if explicitly shown in server output. "
                        "May not be needed for cloud deployments with automatic port assignment."
                    ),
                },
            },
            'required': ['app_is_running'],
        },
    ),
)