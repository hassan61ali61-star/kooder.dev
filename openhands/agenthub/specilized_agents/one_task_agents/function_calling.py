"""This file contains the function calling implementation for different actions.

This is similar to the functionality of `CodeActResponseParser`.
"""
import json

from litellm import (
    ChatCompletionToolParam,
    ModelResponse,
)
from openhands.core.logger import openhands_logger as logger

from openhands.agenthub.codeact_agent.tools import (
    FinishTool,
)

# The response_to_actions function now extracts the 'message' field from the finish tool call
# and returns it as a plain string.
def response_to_actions(response: ModelResponse) -> str:
    """Parse the LLM ModelResponse and extract the 'message' from the 'finish' tool call."""
    # Ensure single choice
    assert len(response.choices) == 1, 'Only one choice supported.'
    assistant_msg = response.choices[0].message

    # If the LLM called a tool, process the tool call
    if getattr(assistant_msg, 'tool_calls', None):
        for tool_call in assistant_msg.tool_calls:
            # Check for the 'finish' tool
            if tool_call.function.name == FinishTool['function']['name']:
                try:
                    args = json.loads(tool_call.function.arguments)
                except json.JSONDecodeError as e:
                    logger.error(f"Failed to parse finish tool arguments: {tool_call.function.arguments}")
                    return ''
                # Return the 'message' field, defaulting to empty string
                return args.get('message', '')
    # Fallback: no tool call or unexpected format
    return ''


def get_tools() -> list[ChatCompletionToolParam]:
    """Return the list of tools available for the OneTaskAgent."""
    return [FinishTool]
