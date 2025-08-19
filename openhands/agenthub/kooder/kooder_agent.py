# openhands/agenthub/kooder/kooder_agent.py
import copy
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
from openhands.events.action import Action, AgentFinishAction, MessageAction, AgentOneTask
from openhands.events.action.message import MessageAction
from openhands.events.action.plan import PlanAction
from openhands.events.event import Event
from openhands.llm.llm import LLM
from openhands.memory.condenser import Condenser
from openhands.memory.condenser.condenser import Condensation, View  # minimal types for condenser
from openhands.memory.conversation_memory import ConversationMemory

from openhands.utils.prompt import PromptManager
from openhands.agenthub.specilized_agents.one_task_agents.onetask_agent import OneTaskAgent
from openhands.runtime.plugins import (
    AgentSkillsRequirement,
    PluginRequirement,
)
# Import the model utility functions
from openhands.core.config.model_utils import (
    get_system_prompt_filename_for_llm,
    get_model_name_from_llm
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
        - config (AgentConfig): The configuration for this agent
        """
        super().__init__(llm, config)
        self.pending_actions: deque[Action] = deque()
        self.reset()

        built_in_tools = kooder_function_calling.get_tools( llm=self.llm)

        system_prompt_filename = get_system_prompt_filename_for_llm(
            self.llm,
            self.config.resolved_system_prompt_filename
        )
        
        # Log the selection for debugging
        model_name = get_model_name_from_llm(self.llm) or 'unknown'
        logger.info(f"Model '{model_name}' using system prompt: {system_prompt_filename}")
        
        self.prompt_manager = PromptManager(
            prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'),
            use_microagent_info=True,
            system_prompt_filename=system_prompt_filename,
        )

        self.tools = built_in_tools

        # Create a ConversationMemory instance
        self.conversation_memory = ConversationMemory(self.config, self.prompt_manager)

        self.condenser = Condenser.from_config(self.config.condenser)
        logger.debug(f'Using condenser: {type(self.condenser)}')

        self.response_to_actions_fn = kooder_function_calling.response_to_actions
        
    def reset(self) -> None:
        """Resets the Kooder Agent."""
        super().reset()
        self.pending_actions.clear()

    def step(self, state: State) -> Action:
        """Performs one step using the Kooder Agent.
        This includes gathering info on previous steps and prompting the model to make a command to execute.

        Returns various action types depending on the agent's decision.
        """
        logger.info(f"🔍plan_debugging: KooderAgent.step() called. Pending actions: {len(self.pending_actions)}")
        
        # Continue with pending actions if any
        if self.pending_actions:
            action_to_return = self.pending_actions.popleft()
            logger.info(f"🔍plan_debugging: Returning pending action: {type(action_to_return).__name__}. Remaining pending: {len(self.pending_actions)}")
            if isinstance(action_to_return, PlanAction):
                logger.info(f"🔍plan_debugging: Returning PlanAction with {len(action_to_return.phases)} phases")
                logger.info(f"🔍plan_debugging: PlanAction phases: {action_to_return.phases}")
            return action_to_return

        # if we're done, go back
        latest_user_message = state.get_last_user_message()
        if latest_user_message and latest_user_message.content.strip() == '/exit':
            logger.info(f"🔍plan_debugging: User exited, returning AgentFinishAction")
            return AgentFinishAction()

        # Set up for microagent loop
        current_state = state
        micro_agent_result = None
        max_micro_agent_calls = 5  # Safety limit to prevent infinite loops
        micro_agent_count = 0

        # NEW (per commit): derive initial user message from FULL history once
        initial_user_message = self._get_initial_user_message(state.history)

        while micro_agent_count < max_micro_agent_calls:
            # --- Minimal condenser handling (conservative) ---
            # Condense the events from the state. If we get a view we'll pass those
            # to the conversation manager for processing, but if we get a condensation
            # event we'll just return that instead of an action. The controller will
            # immediately ask the agent to step again with the new view.
            events_for_llm: list[Event] = []
            try:
                condensed = self.condenser.condensed_history(current_state)
                match condensed:
                    case View(events=events):
                        events_for_llm = events
                    case Condensation(action=condensation_action):
                        return condensation_action
                    case _:
                        events_for_llm = current_state.history
            except Exception as e:
                logger.warning(f"[KooderAgent] condenser.condensed_history failed; falling back to full history. Error: {e}")
                events_for_llm = current_state.history
            # -------------------------------------------------

            # prepare what we want to send to the LLM
            # IMPORTANT: pass initial_user_message (from full history) with possibly-condensed events
            messages = self._get_messages(events_for_llm, initial_user_message)
            logger.info(
                f"🔍plan_debugging: KooderAgent.step about to call LLM. "
                f"Number of messages: {len(messages)}. Last message role: {messages[-1].role if messages else 'None'}"
            )
            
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
            
            # Special handling for Gemini model which doesn't support default fields
            if self.llm.config.model == 'gemini-2.5-pro-preview-03-25':
                logger.info(
                    f'Removing the default fields from tools for {self.llm.config.model} '
                    "since it doesn't support them and the request would crash."
                )
                # prevent mutation of input tools
                params['tools'] = copy.deepcopy(params['tools'])
                # Strip off default fields that cause errors with gemini-preview
                for tool in params['tools']:
                    if 'function' in tool and 'parameters' in tool['function']:
                        if 'properties' in tool['function']['parameters']:
                            for prop_name, prop in tool['function']['parameters'][
                                'properties'
                            ].items():
                                if 'default' in prop:
                                    del prop['default']
            
            params['extra_body'] = {'metadata': current_state.to_llm_metadata(agent_name=self.name)}
            
            logger.info(f"🔍plan_debugging: Calling LLM with tools: {[t['function']['name'] for t in self.tools]}")
            response = self.llm.completion(**params)
            
            logger.info(f"🔍plan_debugging: LLM response received. Response ID: {response.id}")
            actions = self.response_to_actions_fn(
                response, mcp_tool_names=list(self.mcp_tools.keys())
            )
            logger.info(f"🔍plan_debugging: LLM response parsed into {len(actions)} actions: {[type(a).__name__ for a in actions]}")
            
            # Log details of each action
            for i, action in enumerate(actions):
                logger.info(f"🔍plan_debugging: Action {i}: {type(action).__name__}")
                if isinstance(action, PlanAction):
                    logger.info(f"🔍plan_debugging: PlanAction details - phases: {len(action.phases)}, wait_for_response: {action.wait_for_response}")
                    logger.info(f"🔍plan_debugging: PlanAction phases content: {action.phases}")

            # If the LLM returns a plan, we only take the FIRST plan and stop processing further actions from this response.
            # This is a safeguard against the LLM returning multiple plans and causing a loop.
            plan_actions = [action for action in actions if isinstance(action, PlanAction)]
            if plan_actions:
                logger.info(f"🔍plan_debugging: Found {len(plan_actions)} PlanAction(s) in response")
                if len(plan_actions) > 1:
                    logger.warning(f"🔍plan_debugging: LLM returned {len(plan_actions)} plans. Using the first and discarding the rest.")
                
                # We only queue the first plan action
                first_plan = plan_actions[0]
                logger.info(f"🔍plan_debugging: Appending PlanAction to pending_actions: {type(first_plan).__name__}")
                logger.info(f"🔍plan_debugging: PlanAction object ID before append: {id(first_plan)}")
                self.pending_actions.append(first_plan)
                logger.info(f"🔍plan_debugging: Pending actions after append: {len(self.pending_actions)}")
                
                # Since we have a plan, we break out of the micro-agent loop.
                # The plan will be returned in the next call to step().
                logger.info(f"🔍plan_debugging: Breaking out of micro-agent loop due to PlanAction")
                break

            # Check if there's an AgentOneTask action
            agent_one_task = None
            for action in actions:
                if isinstance(action, AgentOneTask):
                    agent_one_task = action
                    logger.info(f"🔍plan_debugging: Found AgentOneTask action")
                    break
                else:
                    logger.info(f"🔍plan_debugging: Appending non-AgentOneTask action to pending_actions: {type(action).__name__}")
                    self.pending_actions.append(action)
            
            # If no AgentOneTask found, exit the loop
            if not agent_one_task:
                logger.info(f"🔍plan_debugging: No AgentOneTask found, exiting micro-agent loop")
                break
                
            # Execute the microagent and get its result
            logger.info(f"🔍plan_debugging: Executing microagent {agent_one_task.agent} for task: {agent_one_task.inputs}")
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
        
        # Final return logic
        if self.pending_actions:
            action_to_return = self.pending_actions.popleft()
            logger.info(f"🔍plan_debugging: End of step, returning pending action: {type(action_to_return).__name__}")
            if isinstance(action_to_return, PlanAction):
                logger.info(f"🔍plan_debugging: Final return is PlanAction with {len(action_to_return.phases)} phases")
        else:
            logger.info(f"🔍plan_debugging: No pending actions, returning AgentFinishAction")
            action_to_return = AgentFinishAction()
        
        return action_to_return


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

    def _get_initial_user_message(self, history: list[Event]) -> MessageAction:
        """Finds the initial user message action from the full history."""
        initial_user_message: MessageAction | None = None
        for event in history:
            if isinstance(event, MessageAction) and event.source == 'user':
                initial_user_message = event
                break

        if initial_user_message is None:
            # This should not happen in a valid conversation
            logger.error(
                f'CRITICAL: Could not find the initial user MessageAction in the full {len(history)} events history.'
            )
            # Depending on desired robustness, could raise error or create a dummy action
            # and log the error
            raise ValueError(
                'Initial user message not found in history. Please report this issue.'
            )
        return initial_user_message

    def _get_messages(
        self, events: list[Event], initial_user_message: MessageAction
    ) -> list[Message]:
        """Constructs the message history for the LLM conversation.

        This method builds a structured conversation history by processing events from the state
        and formatting them into messages that the LLM can understand. It handles both regular
        message flow and function-calling scenarios.

        The method performs the following steps:
        1. Checks for SystemMessageAction in events, adds one if missing (legacy support)
        2. Processes events (Actions and Observations) into messages, including SystemMessageAction
        3. Handles tool calls and their responses in function-calling mode
        4. Manages message role alternation (user/assistant/tool)
        5. Applies caching for specific LLM providers (e.g., Anthropic)
        6. Adds environment reminders for non-function-calling mode

        Args:
            events: The list of events to convert to messages

        Returns:
            list[Message]: A list of formatted messages ready for LLM consumption, including:
                - System message with prompt (from SystemMessageAction)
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

        # Use ConversationMemory to process events (including SystemMessageAction)
        messages = self.conversation_memory.process_events(
            condensed_history=events,
            initial_user_action=initial_user_message,            
            max_message_chars=200000,
            vision_is_active=self.llm.vision_is_active(),
        )

        if self.llm.is_caching_prompt_active():
            self.conversation_memory.apply_prompt_caching(messages)

        return messages

