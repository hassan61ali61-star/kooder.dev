"""This file contains the function calling implementation for different actions.

This is similar to the functionality of `KooderResponseParser`.
"""

import json

from litellm import ( # type: ignore
    ChatCompletionToolParam,
    ModelResponse,
)
from openhands.core.logger import openhands_logger as logger

from openhands.agenthub.kooder.tools import (
    ForClarificationsTool,
    ForPlannerTool,
    ForMediaDescriberTool,
    ForCodeRetrivalTool,
    ExecutorGeneralAgentTool,
)
from openhands.core.exceptions import (
    FunctionCallNotExistsError,
    FunctionCallValidationError,
)
from openhands.events.action import (
    Action,
    MessageAction,
    AgentOneTask,
)
from openhands.events.action.agent import AgentDelegateAction
from openhands.events.event import FileEditSource, FileReadSource
from openhands.events.tool import ToolCallMetadata
from openhands.core.schema import OT_Agent

def combine_thought(action: Action, thought: str) -> Action:
    if not hasattr(action, 'thought'):
        return action
    if thought and action.thought:
        action.thought = f'{thought}\n{action.thought}'
    elif thought:
        action.thought = thought
    return action


def response_to_actions(response: ModelResponse) -> list[Action]:
    actions: list[Action] = []
    assert len(response.choices) == 1, 'Only one choice is supported for now'
    choice = response.choices[0]
    assistant_msg = choice.message
    if hasattr(assistant_msg, 'tool_calls') and assistant_msg.tool_calls:
        # Check if there's assistant_msg.content. If so, add it to the thought
        thought = ''
        if isinstance(assistant_msg.content, str):
            thought = assistant_msg.content
        elif isinstance(assistant_msg.content, list):
            for msg in assistant_msg.content:
                if msg['type'] == 'text':
                    thought += msg['text']

        # Process each tool call to OpenHands action
        for i, tool_call in enumerate(assistant_msg.tool_calls):
            action: Action
            try:
                arguments = json.loads(tool_call.function.arguments)
            except json.decoder.JSONDecodeError as e:
                raise RuntimeError(
                    f'Failed to parse tool call arguments: {tool_call.function.arguments}'
                ) from e

            # # ================================================
            # # ForClarificationsTool (User)
            # # ================================================
            # elif tool_call.function.name == ForClarificationsTool['function']['name']:
            #     if 'code' not in arguments:
            #         raise FunctionCallValidationError(
            #             f'Missing required argument "code" in tool call {tool_call.function.name}'
            #         )
            #     action = IPythonRunCellAction(code=arguments['code'])
            # elif tool_call.function.name == 'delegate_to_browsing_agent':
            #     action = AgentDelegateAction(
            #         agent='BrowsingAgent',
            #         inputs=arguments,
            #     )

            # # ================================================
            # # AgentFinishAction
            # # ================================================
            # elif tool_call.function.name == FinishTool['function']['name']:
            #     action = AgentFinishAction(
            #         final_thought=arguments.get('message', ''),
            #         task_completed=arguments.get('task_completed', None),
            #     )

            # ================================================
            # AgentThinkAction
            # ================================================
            if tool_call.function.name == ForMediaDescriberTool['function']['name']:
                logger.info('inside One Taskkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk')
                if 'media_type' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "code" in tool call {tool_call.function.name}'
                    )
                action = AgentOneTask(
                    agent=OT_Agent.MEDIA_AGENT,
                    inputs=arguments,
                )

            # ================================================
            # CodeRetrivalTool
            # ================================================
            elif tool_call.function.name == ForCodeRetrivalTool['function']['name']:
                logger.info('inside the tooooooooooooooooooooooooooooooooooooooooollllllll')
                action = AgentDelegateAction(
                    agent='CodeSeekerAgent',
                    inputs=arguments,
                )

            # ================================================
            # ForPlannerTool
            # ================================================
            elif tool_call.function.name == ForPlannerTool['function']['name']:
                logger.info('inside the ExecutorAgent')
                action = AgentDelegateAction(
                    agent='PlannerAgent',
                    inputs=arguments,
                )

            # ================================================
            # CodeRetrivalTool
            # ================================================
            elif tool_call.function.name == ExecutorGeneralAgentTool['function']['name']:
                logger.info('inside the ExecutorAgent')
                action = AgentDelegateAction(
                    agent='ExecutorAgent',
                    inputs=arguments,
                    role='General_Executor'
                )
            
            else:
                raise FunctionCallNotExistsError(
                    f'Tool {tool_call.function.name} is not registered. (arguments: {arguments}). Please check the tool name and retry with an existing tool.'
                )

            # We only add thought to the first action
            if i == 0:
                action = combine_thought(action, thought)
            # Add metadata for tool calling
            action.tool_call_metadata = ToolCallMetadata(
                tool_call_id=tool_call.id,
                function_name=tool_call.function.name,
                model_response=response,
                total_calls_in_response=len(assistant_msg.tool_calls),
            )
            actions.append(action)
    else:
        actions.append(
            MessageAction(
                content=str(assistant_msg.content) if assistant_msg.content else '',
                wait_for_response=True,
            )
        )
    # Add response id to actions
    # This will ensure we can match both actions without tool calls (e.g. MessageAction)
    # and actions with tool calls (e.g. CmdRunAction, IPythonRunCellAction, etc.)
    # with the token usage data
    for action in actions:
        action.response_id = response.id
        
    assert len(actions) >= 1
    return actions


def get_tools(
) -> list[ChatCompletionToolParam]:

    tools = [
        ForMediaDescriberTool,
        # ForClarificationsTool,
        ForPlannerTool,
        ForCodeRetrivalTool,
        ExecutorGeneralAgentTool,
    ]
    return tools
