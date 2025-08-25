from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# Updated Report Tool for Executor
_EXECUTOR_REPORT_DESCRIPTION = """Reports task execution status back to the delegating agent.

## When to Use:
- **BATCH MODE**: After completing ALL phases assigned to you (titles with "[Executor]" prefix)
- **SINGLE TASK**: Immediately after completing a directly delegated task
- **BLOCKED**: When missing critical resources/files/access (NOT due to complexity)
- **FAILED**: When technical errors prevent completion

## Execution Modes:

### Batch Execution (task_tracker mode):
When delegated with "Check task_tracker for phases with your role tag":
1. Complete ALL phases where title starts with "[Executor]"
2. Update task_tracker status for each completed phase
3. ONLY report back after ALL assigned phases are done
4. Include summary of all completed work

### Single Task Execution:
When given a specific task without task_tracker reference:
1. Complete the specific task
2. Report immediately upon completion

## Status Types:
- **COMPLETE**: All assigned work successfully finished
  - Batch: "COMPLETE: Executed phases 2,4,5,7 - Implemented all UI components, routing, and styling"
  - Single: "COMPLETE: Updated login component with validation"
- **BLOCKED**: Cannot proceed due to missing external dependencies
  - "BLOCKED: Missing API credentials for payment gateway integration"
- **FAILED**: Technical errors or impossible requirements
  - "FAILED: Package incompatibility - React 19 not compatible with current setup"

## Important Rules:
- Task complexity is NEVER a blocker - work through complex tasks systematically
- For UI tasks, include browser test results in COMPLETE status
- In batch mode, do NOT report partial completion - finish everything first
- Be specific about what was accomplished or what's blocking progress
"""

ExecutorReportTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='report_to_delegator',
        description=_EXECUTOR_REPORT_DESCRIPTION,
        parameters={
            'type': 'object',
            'required': ['message'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': (
                        "Structured status report. Format:\n\n"
                        "FOR BATCH MODE:\n"
                        "[STATUS]: Executed phases [list] - [comprehensive summary]\n\n"
                        "FOR SINGLE TASK:\n"
                        "[STATUS]: [specific outcome]\n\n"
                        "STATUS must be: COMPLETE, BLOCKED, or FAILED\n"
                        "Include phase numbers for batch mode\n"
                        "Be specific about accomplishments or blockers"
                    ),
                }
            },
        },
    ),
)