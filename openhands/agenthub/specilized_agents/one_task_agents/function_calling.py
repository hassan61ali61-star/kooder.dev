"""This file contains the function calling implementation for OneTaskAgent.

Handles different specialized agents and their response patterns.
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


def response_to_actions(response: ModelResponse) -> str:
    """Parse the LLM ModelResponse and extract the response content.
    
    This function handles both tool calls (finish tool) and direct text responses.
    """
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
                    # logger.info(f"[OneTaskAgent] Parsed finish tool args: {args}")
                except json.JSONDecodeError as e:
                    logger.error(f"[OneTaskAgent] Failed to parse finish tool arguments: {tool_call.function.arguments}")
                    return ''
                # Return the 'message' field, defaulting to empty string
                return args.get('message', '')
            else:
                logger.warning(f"[OneTaskAgent] Unexpected tool call: {tool_call.function.name}")
    
    # Fallback: Check if there's direct content in the message
    if assistant_msg.content:
        if isinstance(assistant_msg.content, str):
            # logger.info("[OneTaskAgent] Returning direct text content")
            return assistant_msg.content
        elif isinstance(assistant_msg.content, list):
            # Extract text from content list
            text_parts = []
            for content_item in assistant_msg.content:
                if isinstance(content_item, dict) and content_item.get('type') == 'text':
                    text_parts.append(content_item.get('text', ''))
                elif hasattr(content_item, 'text'):
                    text_parts.append(content_item.text)
            result = '\n'.join(text_parts)
            # logger.info(f"[OneTaskAgent] Returning combined text content: {len(result)} chars")
            return result
    
    # Last resort fallback
    logger.warning("[OneTaskAgent] No usable content found in response")
    return ''


def get_tools() -> list[ChatCompletionToolParam]:
    """Return the list of tools available for the OneTaskAgent."""
    return [FinishTool]