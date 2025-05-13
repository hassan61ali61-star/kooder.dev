from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


# ------------------------------------------------------------------
# 3️⃣  Executor_General_Agent Tool
# ------------------------------------------------------------------
_EXECUTOR_GENERAL_AGENT_DESCRIPTION = """
Executes simple, well-bounded tasks that do not require complex planning or long-term context.
"""

ExecutorGeneralAgentTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="Executor_General_Agent",
        description=_EXECUTOR_GENERAL_AGENT_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["task"],
            "properties": {
                "task": {
                    "type": "string",
                    "description": "Clear description of the task to execute",
                }
            },
        },
    ),
)


