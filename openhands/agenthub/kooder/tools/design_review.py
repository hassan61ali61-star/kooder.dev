from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

ForDesignReviewer = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="DesignReviewer",
        description="""
        Automatically validates all implemented UI/UX code against design.md specifications.
        Finds files, analyzes design compliance, and fixes violations autonomously.
        """,
        parameters={
            "type": "object", 
            "required": ["task"],
            "properties": {
                "task": {
                    "type": "string",
                    "description": "Simple instruction: 'Review and validate design compliance' or 'Fix design violations found in implementation'"
                }
            }
        }
    )
)