import os

from jinja2 import Template

import openhands.agenthub.specilized_agents.one_task_agents.function_calling as onetask_function_calling
from openhands.controller.agent import Agent
from openhands.core.logger import openhands_logger as logger
from openhands.core.message import Message, TextContent
from openhands.core.schema.agent import OT_Agent
from openhands.llm.llm import LLM
from openhands.utils.prompt import PromptManager


class OneTaskAgent(Agent):
    VERSION = '1.0'
    """
    The One Task Agent is a minimalist agent.
    """

    def __init__(
        self,
        llm: LLM,
        agent_name: OT_Agent,
    ) -> None:
        super().__init__(llm)
        # Retrieve the enabled tools
        self.tools = onetask_function_calling.get_tools()


    def step(self, message: Message) -> str:
        # Log entry to step
        logger.info(f"[OneTaskAgent] Starting step with message: {message}")

        # Build messages list for LLM
        messages = self._get_messages(message)
        logger.info(f"[OneTaskAgent] Messages prepared for LLM: {messages}")

        # Prepare parameters and call LLM
        params: dict = {
            'messages': self.llm.format_messages_for_llm(messages),
        }
        params['tools'] = self.tools
        logger.info(f"[OneTaskAgent] Calling LLM.completion with tools: {list(self.tools)}")
        response = self.llm.completion(**params)
        logger.info(f"[OneTaskAgent] LLM response received: {response}")

        # Convert response to actions
        actions = onetask_function_calling.response_to_actions(response)
        logger.info(f"[OneTaskAgent] Parsed actions: {actions}")

        # Extract the 'message' field from the first action (expected to be a dict from the 'finish' tool)
        extracted_result = ""
        if isinstance(actions, (tuple, list)) and actions:
            first_action = actions[0]
            if isinstance(first_action, dict) and 'message' in first_action:
                extracted_result = first_action['message']
            else:
                logger.warning(f"[OneTaskAgent] Unexpected action format, defaulting to str(): {first_action}")
                extracted_result = str(first_action)
        else:
            logger.warning("[OneTaskAgent] No actions returned, extracted_result will be empty string")

        logger.info(f"[OneTaskAgent] Extracted result to return: {extracted_result}")
        return extracted_result

    def _get_messages(self, message: Message) -> list[Message]:
        """Builds the message list for the OneTaskAgent."""
        # System prompt first
        prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts')
        # First load the template
        template = self._load_template('image_analysis_SP', prompt_dir)
        # Then render it to get a string
        system_prompt_text = template.render() 
        logger.info('system prompt uploaded successfully')
        
        system_msg = Message(
            role='system',
            content=[
                TextContent(
                    text=system_prompt_text,
                )
            ],
        )
        logger.info(f"[OneTaskAgent]  System message: {system_msg}")
        # Return a proper list of messages (system then user)
        combined = [system_msg, message]
        logger.info(f"[OneTaskAgent] Combined message list: {combined}")
        return combined
    
    
    def _load_template(self, template_name: str, prompt_dir:str) -> Template:
        if prompt_dir is None:
            raise ValueError('Prompt directory is not set')
        template_path = os.path.join(prompt_dir, f'{template_name}.j2')
        if not os.path.exists(template_path):
            raise FileNotFoundError(f'Prompt file {template_path} not found')
        with open(template_path, 'r') as file:
            return Template(file.read())