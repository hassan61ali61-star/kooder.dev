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


# Ask_User Tool
_PLANNER_ASK_USER_DESCRIPTION = """Asks the user a specific question or for input on a decision point in the plan.

- Typically used when clarification, decision, or user preference is needed.
"""

Planner_Ask_UserTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='Ask_User',
        description=_PLANNER_ASK_USER_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'question': {
                    'type': 'string',
                    'description': 'A clear, specific question for the user regarding a decision point, clarification, or preference.',
                }
            },
            'required': ['question'],
        },
    ),
)

# Update_Plan Tool
_PLANNER_UPDATE_PLAN_DESCRIPTION = """Updates the implementation plan based on user feedback or new information.

- Includes changes summary and updated plan details.
"""

Planner_Update_PlanTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='Update_Plan',
        description=_PLANNER_UPDATE_PLAN_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'updated_plan': {
                    'type': 'string',
                    'description': 'The full updated implementation plan in markdown format. Include all phases, even those that remain unchanged.',
                },
                'changes_summary': {
                    'type': 'string',
                    'description': 'A concise summary of the changes made to the original plan.',
                },
            },
            'required': ['updated_plan', 'changes_summary'],
        },
    ),
)

# Execution_Status Tool
_PLANNER_EXECUTION_STATUS_DESCRIPTION = """Provides a status update on the current execution progress of the implementation plan.

- Includes phase statuses and overall progress.
"""

Planner_Execution_StatusTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='Execution_Status',
        description=_PLANNER_EXECUTION_STATUS_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'status_summary': {
                    'type': 'string',
                    'description': 'A concise summary of the overall execution status, including progress percentage and key highlights.',
                },
                'phase_statuses': {
                    'type': 'array',
                    'description': 'Status updates for each phase in the implementation plan.',
                    'items': {
                        'type': 'object',
                        'properties': {
                            'phase_number': {
                                'type': 'integer',
                                'description': 'The phase number in the implementation plan.',
                            },
                            'phase_title': {
                                'type': 'string',
                                'description': 'The title of the phase.',
                            },
                            'status': {
                                'type': 'string',
                                'description': 'The current status of the phase.',
                                'enum': ['Pending', 'In Progress', 'Complete', 'Blocked', 'Canceled'],
                            },
                            'details': {
                                'type': 'string',
                                'description': 'Additional details about the phase status, including any issues, dependencies, or notes.',
                            },
                        },
                        'required': ['phase_number', 'phase_title', 'status', 'details'],
                    },
                },
            },
            'required': ['status_summary', 'phase_statuses'],
        },
    ),
)