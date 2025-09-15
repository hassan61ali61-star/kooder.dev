from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


# Request_API_Values Tool
_REQUEST_API_VALUES_DESCRIPTION = """Requests API values or configuration data from the user.

WHEN TO USE:
- Implementation requires API keys, credentials, or configuration values
- Detecting placeholders like 'YOUR_API_KEY_HERE' or environment variables
- External services needed (Stripe, OpenAI, Firebase, AWS, database URLs)

TIMING STRATEGY:
- Use IMMEDIATELY if: Core functionality blocked (payments, auth, main features)
- Use AT COMPLETION if: Optional features (analytics, emails, enhancements)
- For non-critical APIs: Note in pending_user_actions.md and batch request later

USAGE:
- Provide clear instructions on what values are for and how to obtain them
- Include documentation links when helpful
- List specific required value names
- Never proceed with dummy/placeholder values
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