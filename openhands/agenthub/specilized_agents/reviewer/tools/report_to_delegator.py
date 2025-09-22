from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_REVIEWER_REPORT_DESCRIPTION = """
Reports review findings back to the delegating agent with structured analysis.

Used after completing review to communicate:
- Approval status (APPROVED/CONCERNS/CRITICAL_ISSUES)
- Specific issues found and simple fixes
- Simplification opportunities to avoid overengineering
- Clear next steps for the delegator
"""

ReviewerReportTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='report_to_delegator',
        description=_REVIEWER_REPORT_DESCRIPTION,
        parameters={
            'type': 'object',
            'required': ['message'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': (
                        "Structured review report:\n\n"
                        "STATUS: [APPROVED|CONCERNS|CRITICAL_ISSUES]\n"
                        "SUMMARY: [1 sentence - is it simple and working?]\n\n"
                        "CRITICAL_ISSUES: [If any - security/broken functionality]\n"
                        "- [Issue]: [What's broken] | Fix: [Simplest solution]\n\n"
                        "SIMPLIFICATION: [If needed]\n"
                        "- [Complex part]: [Simpler approach]\n\n"
                        "GOOD: [Simple, pragmatic choices made]\n\n"
                        "ACTION: [What delegator should do next - proceed/fix/reconsider]"
                    ),
                }
            },
        },
    ),
)