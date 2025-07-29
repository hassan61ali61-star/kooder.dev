from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

ReportToDelegator = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='report_to_delegator',
        description="""Reports task execution status to the delegating agent. Use when: (1) COMPLETE: ALL task requirements fully implemented, (2) BLOCKED: Cannot proceed due to missing files/information/external dependencies - NOT due to task complexity, (3) FAILED: Technical errors or impossible requirements. Continue working systematically through complex multi-component tasks.""",
        parameters={
            'type': 'object',
            'required': ['outcome'],
            'properties': {
                'outcome': {
                    'type': 'string',
                    'description': (
                        "Structured task report. Start with status: [COMPLETE|BLOCKED|FAILED]\n"
                        "COMPLETE: ALL original task requirements fully implemented\n"
                        "BLOCKED: Cannot proceed due to missing files/information/external dependencies (NOT task complexity)\n"
                        "FAILED: Technical errors or impossible requirements\n"
                        "Work systematically through multi-component tasks - task complexity is not a blocker."
                    ),
                }
            },
        },
    ),
)