import os
from collections import deque

import openhands.agenthub.kooder.function_calling as kooder_function_calling
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig
from openhands.core.config.llm_config import LLMConfig
from openhands.core.logger import openhands_logger as logger
from openhands.core.message import ImageContent, Message, TextContent
from openhands.core.schema.agent import OT_Agent
from openhands.events.action import (
    Action,
    AgentFinishAction,
    AgentOneTask,
)
from openhands.events.action.message import MessageAction
from openhands.events.action.plan import PlanAction
from openhands.events.event import EventSource
from openhands.llm.llm import LLM
from openhands.memory.condenser import Condenser
from openhands.memory.conversation_memory import ConversationMemory

from openhands.utils.prompt import PromptManager
from openhands.agenthub.specilized_agents.one_task_agents.onetask_agent import OneTaskAgent
from openhands.runtime.plugins import (
    AgentSkillsRequirement,
    PluginRequirement,
)


class KooderAgent(Agent):
    VERSION = '1.0'
    """
    The Kooder Agent is a minimalist agent.
    The agent works by passing the model a list of action-observation pairs and prompting the model to take the next step.
    """

    sandbox_plugins: list[PluginRequirement] = [
        # NOTE: AgentSkillsRequirement need to go before JupyterRequirement, since
        # AgentSkillsRequirement provides a lot of Python functions,
        # and it needs to be initialized before Jupyter for Jupyter to use those functions.
        AgentSkillsRequirement(),
        # JupyterRequirement(),
    ]

    def __init__(
        self,
        llm: LLM,
        config: AgentConfig,
    ) -> None:
        """Initializes a new instance of the KooderAgent class.

        Parameters:
        - llm (LLM): The llm to be used by this agent
        """
        super().__init__(llm, config)
        self.pending_actions: deque[Action] = deque()
        self.reset()

        # Retrieve the enabled tools
        self.tools = kooder_function_calling.get_tools()
        logger.debug(
            f"TOOLS loaded for KooderAgent: {', '.join([tool.get('function').get('name') for tool in self.tools])}"
        )
        self.prompt_manager = PromptManager(
            prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'), use_microagent_info=False,
            
        )

        # Create a ConversationMemory instance
        self.conversation_memory = ConversationMemory(self.config, self.prompt_manager)

        self.condenser = Condenser.from_config(self.config.condenser)
        logger.debug(f'Using condenser: {type(self.condenser)}')

    def reset(self) -> None:
        """Resets the Kooder Agent."""
        super().reset()
        self.pending_actions.clear()

    def step(self, state: State) -> Action:
        """Performs one step using the Kooder Agent.
        This includes gathering info on previous steps and prompting the model to make a command to execute.

        Returns various action types depending on the agent's decision.
        """
        # Continue with pending actions if any
        if self.pending_actions:
            action_to_return = self.pending_actions.popleft()
            # logger.info(f"🔍plan_debugging: Returning pending action: {type(action_to_return).__name__}. Remaining pending: {len(self.pending_actions)}")
            return action_to_return

        # if we're done, go back
        latest_user_message = state.get_last_user_message()
        if latest_user_message and latest_user_message.content.strip() == '/exit':
            return AgentFinishAction()

        # Set up for microagent loop
        current_state = state
        micro_agent_result = None
        max_micro_agent_calls = 5  # Safety limit to prevent infinite loops
        micro_agent_count = 0

        while micro_agent_count < max_micro_agent_calls:
            # prepare what we want to send to the LLM
            messages = self._get_messages(current_state)
            # logger.info(f"🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: {len(messages)}. Last message: {messages[-1] if messages else 'None'}")
            
            # If we have a result from a microagent, append it to messages
            if micro_agent_result:
                messages.append(
                    Message(
                        role="assistant",
                        content=[TextContent(text=f"[Result from delegated_agent]: {micro_agent_result}")],
                    )
                )
                # Reset for next iteration
                micro_agent_result = None
            
            params: dict = {
                'messages': self.llm.format_messages_for_llm(messages),
            }
            params['tools'] = self.tools
            params['extra_body'] = {'metadata': current_state.to_llm_metadata(agent_name=self.name)}
            
            response = self.llm.completion(**params)
            actions = kooder_function_calling.response_to_actions(response)
            # logger.info(f"🔍plan_debugging: LLM response parsed into {len(actions)} actions: {[type(a).__name__ for a in actions]}")

            # If the LLM returns a plan, we only take the FIRST plan and stop processing further actions from this response.
            # This is a safeguard against the LLM returning multiple plans and causing a loop.
            plan_actions = [action for action in actions if isinstance(action, PlanAction)]
            if plan_actions:
                if len(plan_actions) > 1:
                    logger.warning(f"🔍plan_debugging: LLM returned {len(plan_actions)} plans. Using the first and discarding the rest.")
                
                # We only queue the first plan action
                first_plan = plan_actions[0]
                # logger.info(f"🔍plan_debugging: Appending to pending_actions: {type(first_plan).__name__}")
                self.pending_actions.append(first_plan)
                
                # Since we have a plan, we break out of the micro-agent loop.
                # The plan will be returned in the next call to step().
                break

            # Check if there's an AgentOneTask action
            agent_one_task = None
            for action in actions:
                if isinstance(action, AgentOneTask):
                    agent_one_task = action
                    break
                else:
                    # logger.info(f"🔍plan_debugging: Appending to pending_actions: {type(action).__name__}")
                    self.pending_actions.append(action)
            
            # If no AgentOneTask found, exit the loop
            if not agent_one_task:
                break
                
            # Execute the microagent and get its result
            # logger.info(f"Executing microagent {agent_one_task.agent} for task: {agent_one_task.inputs}")
            micro_agent_result = self._execute_micro_agent(agent_one_task, current_state)
            # Add microagent interaction to state history
            micro_task_message = MessageAction(
                content=f"[Delegated to microagent {agent_one_task.agent}]: {agent_one_task.inputs}",
            )
            micro_result_message = MessageAction(
                content=f"[Microagent result]: {micro_agent_result}",
            )
            current_state.history.append(micro_task_message)
            current_state.history.append(micro_result_message)
            
            micro_agent_count += 1
        
        return self.pending_actions.popleft() if self.pending_actions else AgentFinishAction()

    def _execute_micro_agent(self, action: AgentOneTask, state: State) -> str:
        """Executes a microagent and returns its result.
        
        Parameters:
        - action (AgentOneTask): The action containing the agent name and task
        - state (State): The current state
        
        Returns:
        - str: The result from the microagent
        """
        try:
            # Define mapping for agent-specific LLM configs (empty by default)
            agent_to_llm_config: dict[str, LLMConfig] = {}
            
            # Select LLM config: default to this agent's config if no override
            llm_config = agent_to_llm_config.get(action.agent, self.llm.config)
            llm = LLM(config=llm_config)
            
            # Create the OneTaskAgent with the specific agent type
            micro_agent = OneTaskAgent(agent_name=action.agent, llm=llm)
            # logger.info(f"[KooderAgent] Created OneTaskAgent for {action.agent}")

            # Prepare inputs safely whether it's a dict or object
            inputs = action.inputs
            if isinstance(inputs, dict):
                # Handle different input structures based on agent type
                if action.agent == OT_Agent.MEDIA_AGENT:
                    task_context = inputs.get('task_context', '')
                    analysis_focus = inputs.get('analysis_focus', '')
                    media_type = inputs.get('media_type', '')
                    text = (
                        f"Media Type: {media_type}\n"
                        f"Task Context: {task_context}\n"
                        f"Analysis Focus: {analysis_focus}"
                    )
                elif action.agent == OT_Agent.DESIGNER_AGENT:
                    task = inputs.get('task', '')
                    text = f"Design Task: {task}"
                else:
                    # Generic fallback for future agent types
                    text = f"Task: {inputs}"
            else:
                # Handle object inputs
                if hasattr(inputs, 'task_context'):
                    task_context = inputs.task_context
                    analysis_focus = getattr(inputs, 'analysis_focus', '')
                    text = (
                        f"Task: {task_context}\n"
                        f"Analysis Focus: {analysis_focus}"
                    )
                elif hasattr(inputs, 'task'):
                    text = f"Design Task: {inputs.task}"
                else:
                    text = str(inputs)

            # Get image URLs from the last user message if available
            image_urls = []
            last_user_message = state.get_last_user_message()
            if last_user_message and hasattr(last_user_message, 'image_urls'):
                image_urls = last_user_message.image_urls

            # Create the message for the micro agent
            message = Message(
                role='user',
                content=[
                    TextContent(text=text),
                    ImageContent(image_urls=image_urls),
                ],
            )
            
            # logger.info(f"[KooderAgent] Calling micro_agent.step() for {action.agent}")
            result = micro_agent.step(message)
            # logger.info(f"[KooderAgent] Result from {action.agent}: {result[:100]}..." if len(result) > 100 else f"[KooderAgent] Result from {action.agent}: {result}")
            return result

        except Exception as e:
            logger.error(f"[KooderAgent] Error executing microagent {action.agent}: {str(e)}")
            return f"Error in microagent {action.agent} execution: {str(e)}"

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

        logger.debug(
            f'Processing {len(events)} events from a total of {len(state.history)} events'
        )

        # Use ConversationMemory to process events
        messages = self.conversation_memory.process_events(
            condensed_history=events,
            initial_messages=messages,
            max_message_chars=self.llm.config.max_message_chars,
            vision_is_active=self.llm.vision_is_active(),
        )

        # messages = self._enhance_messages(messages)

        if self.llm.is_caching_prompt_active():
            self.conversation_memory.apply_prompt_caching(messages)

        return messages

    def _enhance_messages(self, messages: list[Message]) -> list[Message]:
        """Enhances the user message with additional context based on keywords matched.

        Args:
            messages (list[Message]): The list of messages to enhance

        Returns:
            list[Message]: The enhanced list of messages
        """
        assert self.prompt_manager, 'Prompt Manager not instantiated.'

        results: list[Message] = []
        is_first_message_handled = False
        prev_role = None

        for msg in messages:
            if msg.role == 'user' and not is_first_message_handled:
                is_first_message_handled = True
                # compose the first user message with examples
                self.prompt_manager.add_examples_to_initial_message(msg)

            elif msg.role == 'user':
                # Add double newline between consecutive user messages
                if prev_role == 'user' and len(msg.content) > 0:
                    # Find the first TextContent in the message to add newlines
                    for content_item in msg.content:
                        if isinstance(content_item, TextContent):
                            # If the previous message was also from a user, prepend two newlines to ensure separation
                            content_item.text = '\n\n' + content_item.text
                            break

            results.append(msg)
            prev_role = msg.role

        return results