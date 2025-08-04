import os
from collections import deque
from pathlib import Path

import openhands.agenthub.specilized_agents.operator.function_calling as Operator_function_calling
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig
from openhands.core.logger import openhands_logger as logger
from openhands.core.message import Message
from openhands.events.action import (
    Action,
    AgentFinishAction,
)
from openhands.llm.llm import LLM
from openhands.memory.condenser import Condenser
from openhands.memory.conversation_memory import ConversationMemory
from openhands.utils.prompt import PromptManager


class Operator(Agent):
    VERSION = '1.1'
    """
    The Operator is a minimalist agent.
    """

    def __init__(
        self,
        llm: LLM,
        config: AgentConfig,
        role: str = 'designer'
    ) -> None:
        """Initializes a new instance of the Operator class.

        Parameters:
        - llm (LLM): The llm to be used by this agent
        """
        super().__init__(llm, config)
        self.pending_actions: deque[Action] = deque()
        self.role = role  # Store the role
        self.reset()

        # Retrieve the enabled tools
        self.tools = Operator_function_calling.get_tools(role=role)
        # logger.info(
        #     f"TOOLS loaded for Operator: {', '.join([tool.get('function').get('name') for tool in self.tools])}"
        # )
        self.prompt_manager = PromptManager(
            prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'),
            agent_name=role,
            use_additional_info=False,
            use_microagent_info=False,
        )

        # Create a ConversationMemory instance
        self.conversation_memory = ConversationMemory(self.config, self.prompt_manager)

        self.condenser = Condenser.from_config(self.config.condenser)
        logger.debug(f'Using condenser: {type(self.condenser)}')

    def reset(self) -> None:
        """Resets the Operator."""
        super().reset()
        self.pending_actions.clear()

    def step(self, state: State) -> Action:
        """Performs one step using the Operator.
        This includes gathering info on previous steps and prompting the model to make a command to execute.

        Parameters:
        - state (State): used to get updated info

        Returns:
        - CmdRunAction(command) - bash command to run
        - IPythonRunCellAction(code) - IPython code to run
        - AgentDelegateAction(agent, inputs) - delegate action for (sub)task
        - MessageAction(content) - Message action to run (e.g. ask for clarification)
        - AgentFinishAction() - end the interaction
        """
        # Continue with pending actions if any
        if self.pending_actions:
            # logger.info('Operatort: Returning a pending action.')
            return self.pending_actions.popleft()
        
        # logger.info('Operator: Starting new step.')
        # if we're done, go back
        latest_user_message = state.get_last_user_message()
        if latest_user_message and latest_user_message.content.strip() == '/exit':
            return AgentFinishAction()

        # Check if we need to append the design example
        if self.role == 'designer' and hasattr(state, 'inputs') and state.inputs:
            include_reference = state.inputs.get('include_reference_example', False)
            if include_reference and 'task' in state.inputs:
                # Load the design example file
                design_example_path = Path(__file__).parent / 'prompts' / 'design_example.md'
                
                # Try .md first, then .j2 if .md doesn't exist
                if not design_example_path.exists():
                    design_example_path = Path(__file__).parent / 'prompts' / 'design_example.j2'
                
                if design_example_path.exists():
                    try:
                        with open(design_example_path, 'r', encoding='utf-8') as f:
                            design_example_content = f.read()
                        
                        # Append the design example to the task
                        original_task = state.inputs['task']
                        state.inputs['task'] = f"{original_task}\n\n## Design Reference Example\n\n{design_example_content}"
                        
                        logger.info(f"Appended design example to task for designer role")
                        
                        # Remove the flag to avoid re-appending in future steps
                        state.inputs['include_reference_example'] = False
                    except Exception as e:
                        logger.error(f"Failed to load design example file: {e}")
                else:
                    logger.warning(f"Design example file not found at {design_example_path}")

        # prepare what we want to send to the LLM
        messages = self._get_messages(state)

        params: dict = {
            'messages': self.llm.format_messages_for_llm(messages),
        }
        params['tools'] = self.tools
        # log to litellm proxy if possible
        params['extra_body'] = {'metadata': state.to_llm_metadata(agent_name=self.name)}
        
        response = self.llm.completion(**params)

        actions = Operator_function_calling.response_to_actions(response)
        # logger.info(f"Operator: PARSED ACTIONS from LLM response: {[type(a).__name__ for a in actions]}")

        if not actions:
            logger.error("Operator: No actions were parsed from the LLM response. Returning AgentFinishAction.")
            return AgentFinishAction()

        for action in actions:
            self.pending_actions.append(action)
        return self.pending_actions.popleft()

    def _get_messages(self, state: State) -> list[Message]:
        """Constructs the message history for the LLM conversation.

        This method builds a structured conversation history by processing events from the state
        and formatting them into messages that the LLM can understand. It handles both regular
        message flow and function-calling scenarios.

        The method performs the following steps:
        1. Initializes with system prompt and optional initial user message
        2. Processes events (Actions and Observations) into messages
        3. Handles tool calls and their responses in function-calling mode
        4. Manages message role alternation (user/assistant/tool)
        5. Applies caching for specific LLM providers (e.g., Anthropic)
        6. Adds environment reminders for non-function-calling mode

        Args:
            state (State): The current state object containing conversation history and other metadata

        Returns:
            list[Message]: A list of formatted messages ready for LLM consumption, including:
                - System message with prompt
                - Initial user message (if configured)
                - Action messages (from both user and assistant)
                - Observation messages (including tool responses)
                - Environment reminders (in non-function-calling mode)

        Note:
            - In function-calling mode, tool calls and their responses are carefully tracked
              to maintain proper conversation flow
            - Messages from the same role are combined to prevent consecutive same-role messages
            - For Anthropic models, specific messages are cached according to their documentation
        """
        if not self.prompt_manager:
            raise Exception('Prompt Manager not instantiated.')

        # Use ConversationMemory to process initial messages
        messages = self.conversation_memory.process_initial_messages(
            with_caching=self.llm.is_caching_prompt_active()
        )
        
        # Condense the events from the state.
        events = self.condenser.condensed_history(state)

        # logger.info(
        #     f'Processing {len(events)} events from a total of {len(state.history)} events'
        # )

        # Use ConversationMemory to process events
        messages = self.conversation_memory.process_events(
            # condensed_history=state.history,
            condensed_history=events,
            initial_messages=messages,
            max_message_chars=300000,
            vision_is_active=self.llm.vision_is_active(),
        )

        if self.llm.is_caching_prompt_active():
            self.conversation_memory.apply_prompt_caching(messages)

        return messages