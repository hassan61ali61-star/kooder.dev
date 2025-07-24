"""This file contains the function calling implementation for different actions.

This is similar to the functionality of `ExecutorResponseParser`.
"""

import json

from litellm import ( # type: ignore
    ChatCompletionToolParam,
    ModelResponse,
)

from openhands.core.logger import openhands_logger as logger

from openhands.agenthub.specilized_agents.executor.tools import (
    FinishTool,
    For_ExecutorTool,
    LLMBasedFileEditTool,
    ThinkTool,
    CmdRunTool,
    create_str_replace_editor_tool,
    ReportToDelegator
)
from openhands.core.exceptions import (
    FunctionCallNotExistsError,
    FunctionCallValidationError,
)
from openhands.events.action import (
    Action,
    AgentDelegateAction,
    AgentFinishAction,
    AgentThinkAction,
    CmdRunAction,
    FileEditAction,
    FileReadAction,
    IPythonRunCellAction,
    MessageAction,
)
from openhands.events.event import FileEditSource, FileReadSource
from openhands.events.tool import ToolCallMetadata


task_context="""
## Verification Requirements

### Auto-Fix Rules
**FIX AUTOMATICALLY:**
- Missing packages (`npm install <package>`)
- Basic syntax errors (semicolons, imports)
- Simple TypeScript type errors
- Missing CSS files with basic content

**DO NOT FIX:**
- Logic errors, business logic bugs
- Complex TypeScript/architecture issues
- Database/API integration problems

### Verification Steps
1. **Start app** - auto-fix startup issues
2. **Test each specified route** - verify loads without errors
3. **Test navigation flows** - ensure routing works
4. **Collect console errors** - document unfixable issues
5. **KEEP APP RUNNING** - never shutdown, especially with Turbopack/Vite

### End Goal
- User can access fully functional running app
- Live updates enabled for instant changes
- All routes verified and working
- Simple issues auto-resolved

### Success Criteria
```
## Verification Complete ✅
- **ROUTES TESTED**: ✅ [List all tested routes]
- **AUTO-FIXES**: [List any fixes applied]
- **UNRESOLVED ERRORS**: [Complex errors needing attention]
- **APP STATUS**: 🟢 RUNNING on port 3000
- **USER ACCESS**: ✅ Ready for interaction
```

### Critical Rules
- **NEVER shutdown the app** after verification
- **AUTO-FIX simple errors** before reporting
- **REPORT complex errors** with details for developer
- **ENSURE user can see and interact** with the running app
"""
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
            if tool_call.function.name == CmdRunTool['function']['name']:
                if 'command' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "command" in tool call {tool_call.function.name}'
                    )
                # convert is_input to boolean
                is_input = arguments.get('is_input', 'false') == 'true'
                action = CmdRunAction(command=arguments['command'], is_input=is_input)

            # ================================================
            # For_ExecutorTool
            # ================================================
            elif tool_call.function.name == For_ExecutorTool['function']['name']:
                # Check if task_type is 'run_app' and concatenate verification requirements
                if arguments.get('task_type') == 'run_app' and 'task' in arguments:
                    # Concatenate the task with verification requirements
                    arguments['task'] = arguments['task'] + '\n\n' + task_context
                
                action = AgentDelegateAction(
                        agent='ExecutorAgent',
                        inputs=arguments,
                        role='General_Executor'
                    )
            
            # ================================================
            # AgentFinishAction
            # ================================================
            elif tool_call.function.name == ReportToDelegator['function']['name']:
                # logger.info(f'End of the agent task, task status:- {arguments.get('outcome')}')
                action = AgentFinishAction(outputs={'content': arguments.get('outcome')}, for_agent=True)

            # ================================================
            # AgentFinishAction
            # ================================================
            elif tool_call.function.name == FinishTool['function']['name']:
                # logger.info(f'End of the agent task, task status:- {arguments.get('outcome')}')
                action = AgentFinishAction(outputs={'content': arguments.get('outcome')}, for_agent=True)
                
            # ================================================
            # LLMBasedFileEditTool (LLM-based file editor, deprecated)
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
            elif (
                tool_call.function.name
                == create_str_replace_editor_tool()['function']['name']
            ):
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
                        # Remove view_range from other_kwargs since it is not needed for FileEditAction
                        other_kwargs.pop('view_range')
                    action = FileEditAction(
                        path=path,
                        command=command,
                        impl_source=FileEditSource.OH_ACI,
                        **other_kwargs,
                    )
                    
            # ================================================
            # AgentThinkAction
            # ================================================
            elif tool_call.function.name == ThinkTool['function']['name']:
                action = AgentThinkAction(thought=arguments.get('thought', ''))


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



def get_tools(role: str) -> list[ChatCompletionToolParam]:
    tools = [
        CmdRunTool,
        LLMBasedFileEditTool,
    ]
    if role != 'General_Executor':
        tools.append(For_ExecutorTool)
        tools.append(FinishTool)
    else:
        tools.append(ReportToDelegator)
    return tools


