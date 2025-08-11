import os
from collections import deque

import openhands.agenthub.specilized_agents.codeseeker.function_calling as codeseeker_function_calling
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig
from openhands.core.logger import openhands_logger as logger
from openhands.core.message import Message, TextContent
from openhands.events.action import (
    Action,
    AgentFinishAction,
)
from openhands.events.event import Event

from openhands.events.observation.commands import CmdOutputObservation
from openhands.events.observation.delegate import AgentDelegateObservation
from openhands.events.observation.error import ErrorObservation
from openhands.events.observation.files import FileEditObservation, FileReadObservation
from openhands.events.serialization.event import truncate_content
from openhands.llm.llm import LLM
from openhands.memory.condenser import Condenser
from openhands.memory.condenser.condenser import Condensation, View
from openhands.memory.conversation_memory import ConversationMemory
from openhands.runtime.plugins import (
    AgentSkillsRequirement,
    JupyterRequirement,
    PluginRequirement,
)
from openhands.utils.prompt import PromptManager
from jinja2 import Template


class CodeSeekerAgent(Agent):
    VERSION = '1.0'
    """
    The Code Seeker Agent is a minimalist agent.
    """

    def __init__(
        self,
        llm: LLM,
        config: AgentConfig,
    ) -> None:
        """Initializes a new instance of the CodeSeekderAgent class.

        Parameters:
        - llm (LLM): The llm to be used by this agent
        """
        super().__init__(llm, config)
        self.pending_actions: deque[Action] = deque()
        self.reset()

        # Retrieve the enabled tools
        self.tools = codeseeker_function_calling.get_tools(
            llm=self.llm,
        )
        logger.info(
            f"TOOLS loaded for CodeSeekderAgent: {', '.join([tool.get('function').get('name') for tool in self.tools])}"
        )
        self.prompt_manager = PromptManager(
            prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'),
        )

        # Create a ConversationMemory instance
        self.conversation_memory = ConversationMemory(self.config, self.prompt_manager)

        self.condenser = Condenser.from_config(self.config.condenser)
        logger.debug(f'Using condenser: {type(self.condenser)}')

    def reset(self) -> None:
        """Resets the CodeSeeker Agent."""
        super().reset()
        self.pending_actions.clear()

    def step(self, state: State) -> Action:
        """Performs one step using the CodeSeeker Agent.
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
        logger.info('inside the agenttttttttttttttttttttttttttttttttttttttttttttttt')
        prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts')
        # First load the template
        template = self._load_template('system_prompt', prompt_dir)
        # Then render it to get a string
        system_prompt_text = template.render() 
        logger.info('system prompt uploaded successfully')

        messages: list[Message] = []
        messages.append(Message(role='system', content=[TextContent(text=system_prompt_text)]))
        task = state.inputs.get("task", "")
        project_path = state.inputs.get("project_path", "")
        technology = state.inputs.get("technology", "")
        review_scope = state.inputs.get("review_scope", "auto")
        prompt = f"""\
        task: {task}
        project_path: {project_path}
        technology: {technology}
        review_scope: {review_scope}
        """
        if task == '':
            prompt= state.get_last_user_message()
            if prompt and prompt.content.strip() == '/exit':
                return AgentFinishAction()
            logger.info(f'prompt content {prompt.content}')
            logger.info('Task is recived successfully')
            messages.append(Message(role='user', content=[TextContent(text=prompt.content)]))
        else:
            messages.append(Message(role='user', content=[TextContent(text=prompt)]))
            

        # if we're done, go back
        # latest_user_message = state.get_last_user_message()
        # if latest_user_message and latest_user_message.content.strip() == '/exit':
        #     return AgentFinishAction()
        max_message_chars = self.llm.config.max_message_chars
        text = ''  # Initialize text with an empty string
        for event in state.history:
            if isinstance(event, CmdOutputObservation):
                logger.info('insideeeee CmdOutputObservation')
                if event.tool_call_metadata is None:
                    text = f'\nObserved result of command executed by user:\n{event.to_agent_observation()}'
                else:
                    text = event.to_agent_observation()
                if text:  # Only append if text is not empty
                    messages.append(Message(role='user', content=[TextContent(text=text)]))
            elif isinstance(event, AgentDelegateObservation):
                logger.info('insideeeee AgentDelegateObservation')
                text = event.outputs.get('content', None)
                if text:  # Only append if text is not empty
                    messages.append(Message(role='user', content=[TextContent(text=text)]))
            elif isinstance(event, FileEditObservation):
                
                text = truncate_content(str(event), max_message_chars)
                if text:
                    messages.append(Message(role='user', content=[TextContent(text=text)]))
            elif isinstance(event, FileReadObservation):
                messages.append(Message(role='user', content=[TextContent(text=event.content)]))
            elif isinstance(event, ErrorObservation):
                text = truncate_content(event.content, max_message_chars)
                text += '\n[Error occurred in processing last action]'
                messages.append(Message(role='user', content=[TextContent(text=text)]))


        
        # prepare what we want to send to the LLM
        # messages = self._get_messages(state)
        params: dict = {
            'messages': self.llm.format_messages_for_llm(messages),
        }
        params['tools'] = self.tools
        # log to litellm proxy if possible
        params['extra_body'] = {'metadata': state.to_llm_metadata(agent_name=self.name)}
        response = self.llm.completion(**params)
        actions = codeseeker_function_calling.response_to_actions(response)
        for action in actions:
            self.pending_actions.append(action)
        return self.pending_actions.popleft()

    def _load_template(self, template_name: str, prompt_dir:str) -> Template:
        if prompt_dir is None:
            raise ValueError('Prompt directory is not set')
        template_path = os.path.join(prompt_dir, f'{template_name}.j2')
        if not os.path.exists(template_path):
            raise FileNotFoundError(f'Prompt file {template_path} not found')
        with open(template_path, 'r') as file:
            return Template(file.read())

    # def _get_messages(self, state: State) -> list[Message]:
    #     """Constructs the message history for the LLM conversation.

    #     This method builds a structured conversation history by processing events from the state
    #     and formatting them into messages that the LLM can understand. It handles both regular
    #     message flow and function-calling scenarios.

    #     The method performs the following steps:
    #     1. Initializes with system prompt and optional initial user message
    #     2. Processes events (Actions and Observations) into messages
    #     3. Handles tool calls and their responses in function-calling mode
    #     4. Manages message role alternation (user/assistant/tool)
    #     5. Applies caching for specific LLM providers (e.g., Anthropic)
    #     6. Adds environment reminders for non-function-calling mode

    #     Args:
    #         state (State): The current state object containing conversation history and other metadata

    #     Returns:
    #         list[Message]: A list of formatted messages ready for LLM consumption, including:
    #             - System message with prompt
    #             - Initial user message (if configured)
    #             - Action messages (from both user and assistant)
    #             - Observation messages (including tool responses)
    #             - Environment reminders (in non-function-calling mode)

    #     Note:
    #         - In function-calling mode, tool calls and their responses are carefully tracked
    #           to maintain proper conversation flow
    #         - Messages from the same role are combined to prevent consecutive same-role messages
    #         - For Anthropic models, specific messages are cached according to their documentation
    #     """
    #     if not self.prompt_manager:
    #         raise Exception('Prompt Manager not instantiated.')

    #     # Use ConversationMemory to process initial messages
    #     messages = self.conversation_memory.process_initial_messages(
    #         with_caching=self.llm.is_caching_prompt_active()
    #     )

    #     # Condense the events from the state.
    #     events = self.condenser.condensed_history(state)

    #     logger.debug(
    #         f'Processing {len(events)} events from a total of {len(state.history)} events'
    #     )

    #     # Use ConversationMemory to process events
    #     messages = self.conversation_memory.process_events(
    #         condensed_history=events,
    #         initial_messages=messages,
    #         max_message_chars=self.llm.config.max_message_chars,
    #         vision_is_active=self.llm.vision_is_active(),
    #     )


    #     if self.llm.is_caching_prompt_active():
    #         self.conversation_memory.apply_prompt_caching(messages)

    #     return messages


