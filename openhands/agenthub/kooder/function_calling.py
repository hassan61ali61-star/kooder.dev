"""This file contains the function calling implementation for different actions.

This is similar to the functionality of KooderResponseParser.
"""

import json
import os
from pathlib import Path
from typing import List

from litellm import ( # type: ignore
    ChatCompletionToolParam,
    ModelResponse,
)
from openhands.core.logger import openhands_logger as logger

# Import the function-based context manager
from openhands.events.action.api_values import APIValuesRequestAction
from openhands.llm import LLM
from openhands.memory.context_manager import load_context_for_triggers

from openhands.agenthub.kooder.tools import (
    ForMediaDescriberTool,
    CodebaseDiscoveryTool,
    FinishTool,
    ExecutorTool,
    For_UserTool,
    CmdRunTool,
    LLMBasedFileEditTool,
    Create_str_replace_editor_tool,
    APP_Is_Running,
    ForDesignAssistantTool,
    Designer_ExistingProject_Tool,
    Designer_NewProject_Tool,
    ForDesignReviewer,
    CondensationRequestTool,
    create_task_tracker_tool,
    BrowserTool,
    Request_API_ValuesTool,
    ReviewerTool,
)
from openhands.core.exceptions import (
    FunctionCallNotExistsError,
    FunctionCallValidationError,
)
from openhands.events.action.agent import CondensationRequestAction

from openhands.events.action import (
    Action,
    MessageAction,
    AgentOneTask,
    AgentDelegateAction,
    AgentFinishAction,
    BrowseInteractiveAction,
    DelegateToExistingAgentAction,
    CmdRunAction,
    AppIsRunning,
    PlanAction,
    # APIValuesRequestAction,
    TaskTrackingAction,
)
from openhands.llm.tool_names import TASK_TRACKER_TOOL_NAME
from openhands.events.action.mcp import MCPAction
from openhands.events.action.files import FileEditAction, FileReadAction
from openhands.events.event import FileEditSource, FileReadSource
from openhands.events.tool import ToolCallMetadata
from openhands.core.schema import OT_Agent
from openhands.mcp import MCPClientTool


def combine_thought(action: Action, thought: str) -> Action:
    if not hasattr(action, 'thought'):
        return action
    if thought and action.thought:
        action.thought = f'{thought}\n{action.thought}'
    elif thought:
        action.thought = thought
    return action

def response_to_actions(
    response: ModelResponse, mcp_tool_names: list[str] | None = None
) -> list[Action]:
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
            logger.debug(f'Tool call in function_calling.py: {tool_call}')            
            try:
                arguments = json.loads(tool_call.function.arguments)
            except json.decoder.JSONDecodeError as e:
                raise RuntimeError(
                    f'Failed to parse tool call arguments: {tool_call.function.arguments}'
                ) from e

            # ================================================
            # For_UserTool (User Communication)
            # ================================================
            if tool_call.function.name == For_UserTool['function']['name']:
                action = PlanAction(
                    phases=arguments['phases'],
                    wait_for_response=True,
                )

            # ================================================
            # Request_API_ValuesTool (User Communication)
            # ================================================
            elif tool_call.function.name == Request_API_ValuesTool['function']['name']:
                action = APIValuesRequestAction(
                    instructions=arguments['instructions'],
                    required_values=arguments['required_values'],
                    wait_for_response=True,
                )

            # ================================================
            # ExecutorTool (Executor Delegation) - UPDATED
            # ================================================
            elif tool_call.function.name == ExecutorTool['function']['name']:
                # Extract context flags from arguments (works for ALL roles)
                context_flags = arguments.get('context_flags', [])

                # Load context based on flags if provided
                if context_flags:
                    context_content = load_context_for_triggers(context_flags)

                    # Append context to the task if found
                    if context_content:
                        original_task = arguments.get('task', '')
                        arguments['task'] = f"{original_task}\n\n{context_content}"
                        logger.debug(f"Added context for flags: {context_flags} for role: {arguments['role']}")

                # Route to appropriate action based on role
                # if arguments['role'] == 'General_Executor':
                #     # General Executor uses AgentDelegateAction
                #     action = AgentDelegateAction(
                #         agent='GeneralExecutorAgent',
                #         inputs=arguments,
                #         # role='General_Executor',
                #     )
                #     logger.debug(f"Delegating to ExecutorAgent as General_Executor with context flags: {context_flags}")
                # else:
                    # Other roles (including 'Executor') use DelegateToExistingAgentAction
                action = DelegateToExistingAgentAction(
                    target_agent_name='ExecutorAgent',
                    task_input=arguments,
                    thought=arguments.get('thought', '')
                )
                logger.debug(f"Delegating to ExecutorAgent with context flags: {context_flags}")
            
            # ================================================
            # ReviewerTool
            # ================================================
            elif tool_call.function.name == ReviewerTool['function']['name']:
                logger.info('Callingggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg, ReviewerTool')                
                action = AgentDelegateAction(
                    agent='ReviewerAgent',
                    inputs=arguments,
                )            

            # ================================================
            # CmdRunTool (Bash Commands)
            # ================================================
            elif tool_call.function.name == CmdRunTool['function']['name']:
                if 'command' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "command" in tool call {tool_call.function.name}'
                    )
                is_input = arguments.get('is_input', 'false') == 'true'
                action = CmdRunAction(command=arguments['command'], is_input=is_input)

            # ================================================
            # APP_Is_Running (App Status)
            # ================================================    
            elif tool_call.function.name == APP_Is_Running['function']['name']:
                action = AppIsRunning(
                    app_is_running=arguments['app_is_running'],
                    port=arguments.get('port', None)
                )

            # ================================================
            # LLMBasedFileEditTool (File Editing)
            # ================================================
            elif tool_call.function.name == LLMBasedFileEditTool['function']['name']:
                if 'path' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "path" in tool call {tool_call.function.name}'
                    )
                if 'content' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "content" in tool call {tool_call.function.name}'
                    )
                action = FileEditAction(
                    path=arguments['path'],
                    content=arguments['content'],
                    start=arguments.get('start', 1),
                    end=arguments.get('end', -1),
                    impl_source=FileEditSource.LLM_BASED_EDIT
                )

            # ================================================
            # Create_str_replace_editor_tool (Advanced File Operations)
            # ================================================
            elif tool_call.function.name == Create_str_replace_editor_tool['function']['name']:
                if 'command' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "command" in tool call {tool_call.function.name}'
                    )
                if 'path' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "path" in tool call {tool_call.function.name}'
                    )
                path = arguments['path']
                command = arguments['command']
                other_kwargs = {
                    k: v for k, v in arguments.items() if k not in ['command', 'path']
                }

                if command == 'view':
                    action = FileReadAction(
                        path=path,
                        impl_source=FileReadSource.OH_ACI,
                        view_range=other_kwargs.get('view_range', None),
                    )
                else:
                    if 'view_range' in other_kwargs:
                        other_kwargs.pop('view_range')
                    action = FileEditAction(
                        path=path,
                        command=command,
                        impl_source=FileEditSource.OH_ACI,
                        **other_kwargs,
                    )

            # ================================================
            # AgentFinishAction
            # ================================================
            elif tool_call.function.name == FinishTool['function']['name']:
                action = AgentFinishAction(
                    final_thought=arguments.get('message', ''),
                )

            # ================================================
            # BrowserTool
            # ================================================
            elif tool_call.function.name == BrowserTool['function']['name']:
                if 'code' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "code" in tool call {tool_call.function.name}'
                    )
                action = BrowseInteractiveAction(browser_actions=arguments['code'])

            
            # ================================================
            # MediaDescriber OneTask Agent
            # ================================================
            elif tool_call.function.name == ForMediaDescriberTool['function']['name']:
                if 'media_type' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "media_type" in tool call {tool_call.function.name}'
                    )
                action = AgentOneTask(
                    agent=OT_Agent.MEDIA_AGENT,
                    inputs=arguments,
                )

            # ================================================
            # DesignAssistant OneTask Agent
            # ================================================
            elif tool_call.function.name == ForDesignAssistantTool['function']['name']:
                if 'task' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "task" in tool call {tool_call.function.name}'
                    )
                action = AgentDelegateAction(
                        agent='Operator',
                        inputs=arguments,
                        role='designer',
                        model='qwen_model'
                    )

            # ================================================
            # DesignReviewer OneTask Agent
            # ================================================
            elif tool_call.function.name == ForDesignReviewer['function']['name']:
                if 'task' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "task" in tool call {tool_call.function.name}'
                    )
                action = AgentDelegateAction(
                        agent='Operator',
                        inputs=arguments,
                        role='design_reviewer',
                        model='anthropic_model'
                    )

            # ================================================
            # CodebaseDiscoveryTool
            # ================================================
            elif tool_call.function.name == CodebaseDiscoveryTool['function']['name']:
                logger.info('Callingggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg, CodebaseDiscoveryTool')
                action = AgentDelegateAction(
                    agent='CodeSeekerAgent',
                    inputs=arguments,
                )

            # ================================================
            # CondensationRequestAction
            # ================================================
            elif tool_call.function.name == CondensationRequestTool['function']['name']:
                action = CondensationRequestAction()
            
            # ================================================
            # TaskTrackingAction
            # ================================================
            elif tool_call.function.name == TASK_TRACKER_TOOL_NAME:
                if 'command' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "command" in tool call {tool_call.function.name}'
                    )
                if arguments['command'] == 'plan' and 'task_list' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "task_list" for "plan" command in tool call {tool_call.function.name}'
                    )

                raw_task_list = arguments.get('task_list', [])
                if not isinstance(raw_task_list, list):
                    raise FunctionCallValidationError(
                        f'Invalid format for "task_list". Expected a list but got {type(raw_task_list)}.'
                    )

                # Normalize task_list to ensure it's always a list of dictionaries
                normalized_task_list = []
                for i, task in enumerate(raw_task_list):
                    if isinstance(task, dict):
                        # Task is already in correct format, ensure required fields exist
                        normalized_task = {
                            'id': task.get('id', f'task-{i + 1}'),
                            'title': task.get('title', 'Untitled task'),
                            'status': task.get('status', 'todo'),
                            'notes': task.get('notes', ''),
                        }
                    else:
                        # Unexpected format, raise validation error
                        logger.warning(
                            f'Unexpected task format in task_list: {type(task)} - {task}'
                        )
                        raise FunctionCallValidationError(
                            f'Unexpected task format in task_list: {type(task)}. Each task shoud be a dictionary.'
                        )
                    normalized_task_list.append(normalized_task)

                action = TaskTrackingAction(
                    command=arguments['command'],
                    task_list=normalized_task_list,
                )
            
            # ================================================
            # MCPAction (MCP)
            # ================================================
            elif mcp_tool_names and tool_call.function.name in mcp_tool_names:
                action = MCPAction(
                    name=tool_call.function.name,
                    arguments=arguments,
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
    for action in actions:
        action.response_id = response.id

    assert len(actions) >= 1
    return actions

def get_tools(
    enable_browsing: bool = False,
    enable_app_testing: bool = False,
    enable_reviewer: bool = False,
    enable_designer: bool = False,
    mode: str = 'GP',
    task_complexity: str | None = None,
    llm: LLM | None = None,
) -> list[ChatCompletionToolParam]:
    """Return the list of tools available for the KooderAgent."""
    # SIMPLIFIED_TOOL_DESCRIPTION_LLM_SUBSTRS = ['gpt-', 'o3', 'o1']

    # use_simplified_tool_desc = False
    # if llm is not None:
    #     use_simplified_tool_desc = any(
    #         model_substr in llm.config.model
    #         for model_substr in SIMPLIFIED_TOOL_DESCRIPTION_LLM_SUBSTRS
    #     )
    tools = [
        # ForMediaDescriberTool,
        # FinishTool,
        For_UserTool,
        APP_Is_Running,
        # ForDesignReviewer,
        CondensationRequestTool,
        Request_API_ValuesTool,
        Create_str_replace_editor_tool,
        CmdRunTool,
        create_task_tracker_tool(use_short_description=False),
    ]
    if enable_app_testing:
        tools.append(BrowserTool)
    if enable_reviewer or (mode == 'EP' and task_complexity == 'complex'):
        tools.append(ReviewerTool)
    if mode == 'EP' and task_complexity in ['medium', 'complex']:
        tools.append(CodebaseDiscoveryTool)
    if mode == 'EP' and task_complexity == 'complex':
        tools.append(ExecutorTool)
        
    if enable_designer:
        if mode == 'EP':
            tools.append(Designer_ExistingProject_Tool)
        elif mode == 'NP':
            tools.append(Designer_NewProject_Tool)
        else:
            tools.append(ForDesignAssistantTool)

    return tools