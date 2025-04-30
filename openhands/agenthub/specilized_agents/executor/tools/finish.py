from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

_FINISH_DESCRIPTION = """Signals the completion of the current subtask and communicates results to the Planner Agent.

Use this tool when:
- You have successfully completed the assigned subtask
- You have partially completed the subtask but need additional information
- You cannot proceed further due to technical limitations or missing information

The message should include:
- A clear summary of actions taken and their results
- Specific files created, modified, or that need attention
- Any architectural or design decisions made during implementation
- Any issues or challenges encountered
- Explanation if you're unable to complete the subtask
- Specific questions or information needed if the subtask is incomplete

The task_completed field should be set to:
- 'true' if you believe you have fully completed the subtask as requested
- 'partial' if you've made progress but need additional information or clarification
- 'false' if you were unable to make meaningful progress on the subtask

The next_action field should indicate what should happen next:
- 'continue' if the overall task needs further subtasks to be delegated
- 'clarify' if you need specific clarification before continuing
- 'refine' if the subtask needs to be refined or modified
- 'review' if you're requesting review of your implementation
- 'complete' if this was the final subtask and the overall task is complete
"""

FinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='finish',
        description=_FINISH_DESCRIPTION,
        parameters={
            'type': 'object',
            'required': ['message', 'task_completed', 'next_action'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': 'Final message to send to the Planner Agent with subtask results',
                },
                'task_completed': {
                    'type': 'string',
                    'enum': ['true', 'false', 'partial'],
                    'description': 'Whether you have completed the subtask',
                },
                'next_action': {
                    'type': 'string',
                    'enum': ['continue', 'clarify', 'refine', 'review', 'complete'],
                    'description': 'Recommended next action for the Planner Agent',
                },
                'additional_context': {
                    'type': 'string',
                    'description': 'Optional additional context or information that might help with subsequent subtasks',
                },
            },
        },
    ),
)