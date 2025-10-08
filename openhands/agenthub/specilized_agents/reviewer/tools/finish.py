from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_REVIEWER_FINISH_DESCRIPTION = """Returns completed review analysis to the delegating agent.

## When to Use:
- **ALWAYS**: After completing any review request (Strategy, Implementation, or Architecture)
- Use immediately after finishing your structured analysis
- Required for all reviews - never output reports directly

## Review Types:
- **STRATEGY REVIEW**: Planned approach evaluation before implementation
- **IMPLEMENTATION REVIEW**: Completed code analysis
- **ARCHITECTURE REVIEW**: System design evaluation

## Review Statuses:
- **APPROVED**: Simple, working solution with no critical issues
  - Example: "APPROVED: Direct approach using built-in auth, appropriate for scale"
- **CONCERNS**: Unnecessary complexity or should-fix issues
  - Example: "CONCERNS: Overengineered state management - Redux unnecessary for 2 components"
- **CRITICAL_ISSUES**: Security, data loss, or broken functionality
  - Example: "CRITICAL_ISSUES: SQL injection vulnerability in user query handler"

## Message Format:
Your message parameter MUST contain the complete structured review following RESPONSE_FORMAT:
- Review Status section
- Summary (1 sentence)
- Critical Issues (if any)
- Suggestions for Simplification (if any)
- Good Decisions
- Evidence Gaps (if verification was incomplete)
- Action (clear next step)
- History Entry (for persistence)
- Exploration Map (if you inspected beyond provided files)
- Snapshot Index (if filesystem access succeeded)

## File Persistence:
If you successfully created review files:
- Include paths in your message under a "Files Created:" section
- Typical path: /workspace/.kooder/review.md
- Include snapshot JSON path if created

## Important Rules:
- Use this tool for EVERY review completion
- Include complete structured analysis in message parameter
- Never output review reports outside this tool
- If filesystem writes failed, your HISTORY_ENTRY in message enables delegator persistence

## GUIDANCE FOR KOODER (receiving agent):
After receiving review results:
- APPROVED → Proceed immediately to next workflow step (implementation or completion)
- CONCERNS → Address issues, document in current_context.md, then proceed
- CRITICAL_ISSUES → Fix immediately before proceeding
- ALTERNATIVE suggested → Evaluate and adopt if better, update plan
- DO NOT call Reviewer again on same task - apply feedback and move forward
- Next step: Continue your workflow (planning→implementation or implementation→completion)
"""

ReviewerFinishTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='Finish',
        description=_REVIEWER_FINISH_DESCRIPTION,
        parameters={
            'type': 'object',
            'required': ['message'],
            'properties': {
                'message': {
                    'type': 'string',
                    'description': (
                        "Complete structured review report. Format:\n\n"
                        "## REVIEW STATUS: [APPROVED | CONCERNS | CRITICAL_ISSUES]\n"
                        "## SUMMARY\n"
                        "[1 sentence evaluation]\n\n"
                        "## CRITICAL ISSUES\n"
                        "[Security/data loss/broken functionality only]\n\n"
                        "## SUGGESTIONS FOR SIMPLIFICATION\n"
                        "[Only if unnecessarily complex]\n\n"
                        "## GOOD DECISIONS\n"
                        "[Acknowledge pragmatic choices]\n\n"
                        "## EVIDENCE_GAPS\n"
                        "[Missing artifacts needed for verification]\n\n"
                        "## ACTION\n"
                        "[Clear next step]\n\n"
                        "## HISTORY_ENTRY\n"
                        "[For persistence tracking]\n\n"
                        "## EXPLORATION_MAP\n"
                        "[If explored beyond provided files]\n\n"
                        "## SNAPSHOT_INDEX\n"
                        "[File fingerprints if filesystem access worked]\n\n"
                        "FILES CREATED (if applicable):\n"
                        "- /workspace/.kooder/review.md\n"
                        "- /workspace/.kooder/reviews/<timestamp>_<type>.json"
                    ),
                }
            },
        },
    ),
)