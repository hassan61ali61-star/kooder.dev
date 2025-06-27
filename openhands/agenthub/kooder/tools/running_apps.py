from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk  # type: ignore

APP_Is_Running = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='run_apps',
        description=(
            "Use this function to indicate that the application is fully running "
            "without errors or immediate termination. If the dev server has started "
            "successfully and remains active, call this function with `app_is_running=True`. "
            "If errors are detected or the process stops quickly, do not return this function."
        ),
        parameters={
            'type': 'object',
            'properties': {
                'app_is_running': {
                    'type': 'boolean',
                    'description': (
                        "Set to True only after confirming the app or dev server "
                        "started successfully with no errors and is still running. "
                        "Otherwise, do not call or return this."
                    ),
                },
                'port': {
                    'type': 'integer',
                    'description': (
                        "Optional port number on which the application is running, "
                        "e.g., 3000."
                    ),
                },
            },
            'required': ['app_is_running'],
        },
    ),
)
