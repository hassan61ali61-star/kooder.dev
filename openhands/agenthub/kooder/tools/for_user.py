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

def create_planning_presentation_tool() -> ChatCompletionToolParam:
    return ChatCompletionToolParam(
        type='function',
        function=ChatCompletionToolParamFunctionChunk(
            name='present_plan',
            description="Present the software development task plan to the user for confirmation. This includes a high-level overview of all phases and detailed implementation for the current phase only.",
            parameters={
                'type': 'object',
                'properties': {
                    'overall_strategy': {
                        'type': 'string',
                        'description': 'A human-readable summary of the overall strategy and approach.',
                    },
                    'all_phases_overview': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'phase_number': {'type': 'integer'},
                                'phase_name': {'type': 'string'},
                                'brief_description': {'type': 'string'},
                                'priority': {'type': 'string', 'enum': ['HIGH', 'MEDIUM', 'LOW']},
                                'complexity': {'type': 'string', 'enum': ['HIGH', 'MEDIUM', 'LOW']},
                                'reasoning_required': {'type': 'string', 'enum': ['HIGH', 'MEDIUM', 'LOW']},
                                'expected_outcomes': {'type': 'string'}
                            },
                            'required': ['phase_number', 'phase_name', 'brief_description', 'priority', 'complexity', 'reasoning_required']
                        },
                        'description': 'A high-level overview of all identified phases in the plan.',
                    },
                    'retrieved_files': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'file_path': {'type': 'string'},
                                'impact_on_planning': {'type': 'string'}
                            },
                            'required': ['file_path', 'impact_on_planning']
                        },
                        'description': 'Files that were programmatically retrieved for planning purposes and how they informed the plan.',
                    },
                    'missing_critical_files': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'file_path': {'type': 'string'},
                                'reason_needed': {'type': 'string'},
                                'retrieval_attempted': {'type': 'boolean'},
                                'retrieval_error': {'type': 'string'}
                            },
                            'required': ['file_path', 'reason_needed', 'retrieval_attempted']
                        },
                        'description': 'Files that could not be retrieved programmatically but are critical for planning accuracy.',
                    },
                    'external_dependencies_queries': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'dependency': {'type': 'string'},
                                'query': {'type': 'string'},
                                'impact_if_missing': {'type': 'string'}
                            },
                            'required': ['dependency', 'query']
                        },
                        'description': 'Queries about dependencies pointing outside the provided project structure.',
                    },
                    'feature_to_phase_mapping': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'feature': {'type': 'string'},
                                'phases': {
                                    'type': 'array',
                                    'items': {'type': 'integer'}
                                }
                            },
                            'required': ['feature', 'phases']
                        },
                        'description': 'Mapping of user requirements to implementation phases.',
                    },
                    'technical_decision_log': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'decision': {'type': 'string'},
                                'component': {'type': 'string'},
                                'reasoning': {'type': 'string'},
                                'alternatives': {'type': 'array', 'items': {'type': 'string'}}
                            },
                            'required': ['decision', 'component', 'reasoning']
                        },
                        'description': 'Documentation of key technical decisions made during planning.',
                    },
                    'current_phase_request_xml': {
                        'type': 'string',
                        'description': 'The detailed task request XML for the current phase only, following the enhanced XML format.',
                    },
                    'current_phase_number': {
                        'type': 'integer',
                        'description': 'The number of the current phase being presented (usually starts with 1).',
                    },
                    'planning_limited_by_missing_info': {
                        'type': 'boolean',
                        'description': 'Indicates if the planning was significantly limited or contains major assumptions due to missing critical information.',
                    }
                },
                'required': ['overall_strategy', 'all_phases_overview', 'current_phase_request_xml', 'current_phase_number', 'feature_to_phase_mapping', 'technical_decision_log', 'retrieved_files'],
            },
        ),
    )

def create_executor_delegation_tool() -> ChatCompletionToolParam:
    return ChatCompletionToolParam(
        type='function',
        function=ChatCompletionToolParamFunctionChunk(
            name='delegate_to_executor',
            description="Delegate the confirmed task to the Executor Agent by providing the task XML and a list of required file paths. The system will automatically collect the file contents.",
            parameters={
                'type': 'object',
                'properties': {
                    'task_request_xml': {
                        'type': 'string',
                        'description': 'The complete task request XML for the current phase that was previously generated.',
                    },
                    'required_file_paths': {
                        'type': 'array',
                        'items': {'type': 'string'},
                        'description': 'List of file paths needed for execution. The system will automatically collect these files - DO NOT include file contents.',
                    },
                    'phase_number': {
                        'type': 'integer',
                        'description': 'The number of the phase being executed.',
                    },
                    'phase_metadata': {
                        'type': 'object',
                        'properties': {
                            'priority': {'type': 'string', 'enum': ['HIGH', 'MEDIUM', 'LOW']},
                            'complexity': {'type': 'string', 'enum': ['HIGH', 'MEDIUM', 'LOW']},
                            'reasoning_required': {'type': 'string', 'enum': ['HIGH', 'MEDIUM', 'LOW']}
                        },
                        'description': 'Additional metadata about the phase to help the executor understand its context.',
                    },
                    'required_environment_variables': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'service': {'type': 'string', 'description': 'The service or component requiring these environment variables (e.g., "Supabase", "GitHub", "API")'},
                                'variables': {
                                    'type': 'array',
                                    'items': {
                                        'type': 'object',
                                        'properties': {
                                            'name': {'type': 'string', 'description': 'The name of the environment variable'},
                                            'description': {'type': 'string', 'description': 'Why this variable is needed and how it will be used'},
                                        },
                                        'required': ['name']
                                    }
                                }
                            },
                            'required': ['service', 'variables']
                        },
                        'description': 'List of environment variables needed for execution, grouped by service. These will be presented to the user for input.',
                    },
                    'testing_considerations': {
                        'type': 'array',
                        'items': {'type': 'string'},
                        'description': 'Key aspects that should be tested for this phase implementation.',
                    }
                },
                'required': ['task_request_xml', 'required_file_paths', 'phase_number'],
            },
        ),
    )

def create_execution_feedback_tool() -> ChatCompletionToolParam:
    return ChatCompletionToolParam(
        type='function',
        function=ChatCompletionToolParamFunctionChunk(
            name='process_execution_feedback',
            description="Process feedback from the Executor Agent after a phase has been completed. The Planner will use this to adjust subsequent phases if needed.",
            parameters={
                'type': 'object',
                'properties': {
                    'phase_number': {
                        'type': 'integer',
                        'description': 'The phase number that was just executed.',
                    },
                    'execution_status': {
                        'type': 'string',
                        'enum': ['success', 'partial_success', 'failure'],
                        'description': 'The overall status of the phase execution.',
                    },
                    'execution_results': {
                        'type': 'string',
                        'description': 'Detailed report of the execution results, including any generated files, encountered issues, or deviations from the plan.',
                    },
                    'modified_files': {
                        'type': 'array',
                        'items': {'type': 'string'},
                        'description': 'List of file paths that were modified during execution.',
                    },
                    'created_files': {
                        'type': 'array',
                        'items': {'type': 'string'},
                        'description': 'List of file paths that were created during execution.',
                    },
                    'deleted_files': {
                        'type': 'array',
                        'items': {'type': 'string'},
                        'description': 'List of file paths that were deleted during execution.',
                    },
                    'unexpected_issues': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'issue_type': {'type': 'string'},
                                'description': {'type': 'string'},
                                'impact': {'type': 'string'},
                                'affected_phases': {'type': 'array', 'items': {'type': 'integer'}}
                            }
                        },
                        'description': 'Any unexpected issues or complications encountered during execution.',
                    },
                    'technical_decisions_made': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'decision': {'type': 'string'},
                                'rationale': {'type': 'string'},
                                'impact_on_plan': {'type': 'string'}
                            }
                        },
                        'description': 'Any technical decisions the executor made that might affect the overall plan.',
                    },
                    'test_results': {
                        'type': 'object',
                        'properties': {
                            'tests_executed': {'type': 'array', 'items': {'type': 'string'}},
                            'passed': {'type': 'array', 'items': {'type': 'string'}},
                            'failed': {'type': 'array', 'items': {'type': 'string'}},
                            'issues_found': {'type': 'array', 'items': {'type': 'string'}}
                        },
                        'description': 'Results of any tests that were executed during implementation.',
                    }
                },
                'required': ['phase_number', 'execution_status', 'execution_results'],
            },
        ),
    )