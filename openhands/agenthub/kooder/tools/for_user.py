from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


For_UserTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='For_User',
        description='Tool for presenting plan phases to the user.',
        parameters={
            'type': 'object',
            'properties': {
                'phases': {
                    'type': 'array',
                    'description': 'Array of phase objects, each containing phase_title and phase_details.',
                    'items': {
                        'type': 'object',
                        'properties': {
                            'phase_title': {
                                'type': 'string',
                                'description': 'Clear, concise title for the specific phase (e.g., \"Phase 1: Project Setup\").',
                            },
                            'phase_details': {
                                'type': 'string',
                                'description': 'Detailed description of this specific phase, including objectives, tasks, and expected outcomes. Format in markdown for readability.',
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