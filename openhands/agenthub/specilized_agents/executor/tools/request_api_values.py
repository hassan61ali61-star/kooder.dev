from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


# Request_API_Values Tool
_REQUEST_API_VALUES_DESCRIPTION = """Requests API values or configuration data from the user.

- Use when implementation requires API keys, credentials, or configuration values
- Presents input fields for each required value
"""

Request_API_ValuesTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='Request_API_Values',
        description=_REQUEST_API_VALUES_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'instructions': {
                    'type': 'string',
                    'description': 'Detailed instructions explaining what these API values are for, where to find them, how to generate them, and any setup steps required. Include specific guidance and links if helpful.',
                },
                'required_values': {
                    'type': 'array',
                    'description': 'List of API value names that need to be collected from the user.',
                    'items': {
                        'type': 'string',
                        'description': 'Name of the API value (e.g., "API Key", "Client ID", "Webhook URL").'
                    }
                }
            },
            'required': ['instructions', 'required_values']
        },
    ),
)