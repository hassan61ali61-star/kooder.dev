from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

from openhands.llm.tool_names import TASK_TRACKER_TOOL_NAME

_GENERAL_EXECUTOR_TASK_TRACKER_DESCRIPTION = """Task tracking tool for managing delegated infrastructure and setup phases.

This tool allows you to view and update task status as you work through phases assigned to you.
When delegated work with "Check task_tracker for phases with your role tag", use this tool to:
1. View all tasks and filter for your assigned phases (titles starting with "[General_Executor]")
2. Update status by sending the complete updated task list
3. Track your progress through multi-phase implementations

## Usage Pattern:
1. **Initial Check**: Use 'view' to see all tasks and identify your assigned phases
2. **Filter Your Work**: Look for phase titles starting with "[General_Executor]"
3. **Execute Phases**: Work through your assigned infrastructure/setup phases in order
4. **Update Progress**: Use 'plan' with the ENTIRE task list, updating status for completed phases
5. **Complete All**: Continue until all your assigned phases are done

## Important Implementation Details:
- The 'plan' command requires the COMPLETE task list, not just updates
- To update a single task's status, you must send the entire list with that task's status changed
- Always 'view' first before making updates to get the current state

## Typical General_Executor Phases:
- Package installation and dependency management
- Project initialization and scaffolding
- Environment configuration (.env files)
- Database schema setup and migrations
- API service configuration
- Backend utilities and helpers

## Status Values:
- todo: Phase not yet started
- in_progress: Currently working on this phase
- done: Phase successfully completed

## Example Workflow:
```
1. task_tracker view → Get current list
2. Identify your phases (e.g., tasks 1, 3, 6 with "[General_Executor]" prefix)
3. Complete phase 1 (e.g., initialize project)
4. task_tracker plan → Send entire list with task 1 status changed to "done"
5. Continue with remaining phases
```

## Important Notes:
- Only update status for phases assigned to you (title starts with "[General_Executor]")
- Always send the complete task list when using 'plan'
- Infrastructure phases often have dependencies - complete in order
- Use finish tool when all assigned phases complete
"""

GeneralExecutorTaskTrackerTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name=TASK_TRACKER_TOOL_NAME,
        description=_GENERAL_EXECUTOR_TASK_TRACKER_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'command': {
                    'type': 'string',
                    'enum': ['view', 'plan'],
                    'description': 'The command to execute. `view` shows the current task list. `plan` updates the entire task list with any status changes.',
                },
                'task_list': {
                    'type': 'array',
                    'description': 'The COMPLETE task list with all tasks. Required for `plan` command. Include all tasks even if only updating one status.',
                    'items': {
                        'type': 'object',
                        'properties': {
                            'id': {
                                'type': 'string',
                                'description': 'Unique task identifier',
                            },
                            'title': {
                                'type': 'string',
                                'description': 'Task description (includes role prefix like "[General_Executor]")',
                            },
                            'status': {
                                'type': 'string',
                                'description': 'Current task status',
                                'enum': ['todo', 'in_progress', 'done'],
                            },
                            'notes': {
                                'type': 'string',
                                'description': 'Optional additional context or progress notes',
                            },
                        },
                        'required': ['id', 'title', 'status'],
                        'additionalProperties': False,
                    },
                },
            },
            'required': ['command'],
            'additionalProperties': False,
        },
    ),
)