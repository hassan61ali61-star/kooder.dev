"""This file contains the function calling implementation for different actions.

This is similar to the functionality of `PlannerResponseParser`.
"""

import json

from litellm import ( # type: ignore
    ChatCompletionToolParam,
    ModelResponse,
)

from openhands.core.logger import openhands_logger as logger
from openhands.agenthub.specilized_agents.planner.tools import (
    FinishTool,
    Planner_For_ExecutorTool,
    For_UserTool,
)
from openhands.core.exceptions import (
    FunctionCallNotExistsError,
    FunctionCallValidationError,
)
from openhands.events.action import (
    Action,
    AgentFinishAction,
    AgentThinkAction,
    CmdRunAction,
    FileEditAction,
    FileReadAction,
    MessageAction,
)
from openhands.events.action.agent import AgentDelegateAction
from openhands.events.action.inter_agent import DelegateToExistingAgentAction
from openhands.events.event import FileEditSource, FileReadSource
from openhands.events.tool import ToolCallMetadata
from openhands.llm import LLM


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

            # ================================================
            # CmdRunTool (Bash)
            # ================================================

            if tool_call.function.name == Planner_For_ExecutorTool['function']['name']:
                # logger.info('inside Planner_For_ExecutorTool tooooooooooooooooooooooooooooooooooooooooollllllll')
                # action = AgentDelegateAction(
                #     agent='ExecutorAgent',
                #     inputs=arguments,
                #     role=arguments['role']
                # )
                logger.info('MATCHED Planner_For_ExecutorTool')
                action = DelegateToExistingAgentAction(
                    target_agent_name='ExecutorAgent', # Explicitly specify the target
                    task_input=arguments,  # The 'arguments' dict becomes the task_input
                    thought=arguments.get('thought', '') # Optional: if your tool provides a thought
                )
                logger.info(f"Creating DelegateToExistingAgentAction for ExecutorAgent with inputs: {arguments}")

            # ================================================
            # AgentFinishAction
            # ================================================
            elif tool_call.function.name == FinishTool['function']['name']:
                action = AgentFinishAction(
                    final_thought=arguments.get('message', ''),
                    task_completed=arguments.get('task_completed', None),
                )

            # ================================================
            # AgentThinkAction
            # ================================================
            elif tool_call.function.name == For_UserTool['function']['name']:
                # Combine all phases into one string
                phases = arguments['phases']
                content = "\n\n".join(
                    f"**{phase['phase_title']}**\n{phase['phase_details']}"
                    for phase in phases
                )
                action = MessageAction(
                    content=content,
                    wait_for_response=True,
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
    # llm: LLM | None = None,
) -> list[ChatCompletionToolParam]:


    tools = [
        Planner_For_ExecutorTool,
        For_UserTool,
        FinishTool,
    ]

    return tools
