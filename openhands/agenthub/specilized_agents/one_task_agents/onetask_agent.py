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
    The One Task Agent is a minimalist agent that can specialize based on agent type.
    """

    # Map agent types to their template names
    AGENT_TEMPLATE_MAP = {
        OT_Agent.MEDIA_AGENT: 'image_analysis_SP',
        OT_Agent.DESIGNER_AGENT: 'designer_SP',
        # Add more mappings as you create new specialized agents
    }

    def __init__(
        self,
        llm: LLM,
        agent_name: OT_Agent,
    ) -> None:
        super().__init__(llm)
        self.agent_name = agent_name
        
        # Retrieve the enabled tools
        self.tools = onetask_function_calling.get_tools()
        
        # Validate that we have a template for this agent type
        if agent_name not in self.AGENT_TEMPLATE_MAP:
            raise ValueError(f"No template mapping found for agent type: {agent_name}")
        
        # logger.info(f"[OneTaskAgent] Initialized with agent type: {agent_name}")

    def step(self, message: Message) -> str:
        # Log entry to step
        # logger.info(f"[OneTaskAgent] Starting step with agent {self.agent_name} and message: {message}")

        # Build messages list for LLM
        messages = self._get_messages(message)
        # logger.info(f"[OneTaskAgent] Messages prepared for LLM: {len(messages)} messages")

        # Prepare parameters and call LLM
        params: dict = {
            'messages': self.llm.format_messages_for_llm(messages),
        }
        params['tools'] = self.tools
        # logger.info(f"[OneTaskAgent] Calling LLM.completion with {len(self.tools)} tools")
        response = self.llm.completion(**params)
        # logger.info(f"[OneTaskAgent] LLM response received")

        # Convert response to result string
        result = onetask_function_calling.response_to_actions(response)
        # logger.info(f"[OneTaskAgent] Extracted result: {result[:100]}..." if len(result) > 100 else f"[OneTaskAgent] Extracted result: {result}")
        
        return result

    def _get_messages(self, message: Message) -> list[Message]:
        """Builds the message list for the OneTaskAgent based on agent type."""
        prompt_dir = os.path.join(os.path.dirname(__file__), 'prompts')
        
        # Get the appropriate template for this agent type
        template_name = self.AGENT_TEMPLATE_MAP[self.agent_name]
        
        # Load and render the template
        template = self._load_template(template_name, prompt_dir)
        system_prompt_text = template.render() 
        # logger.info(f'[OneTaskAgent] System prompt loaded for {self.agent_name}: {template_name}')
        
        system_msg = Message(
            role='system',
            content=[
                TextContent(
                    text=system_prompt_text,
                )
            ],
        )
        
        # Return a proper list of messages (system then user)
        combined = [system_msg, message]
        # logger.info(f"[OneTaskAgent] Combined message list prepared with {len(combined)} messages")
        return combined
    
    def _load_template(self, template_name: str, prompt_dir: str) -> Template:
        """Load and return a Jinja2 template."""
        if prompt_dir is None:
            raise ValueError('Prompt directory is not set')
        
        template_path = os.path.join(prompt_dir, f'{template_name}.j2')
        if not os.path.exists(template_path):
            raise FileNotFoundError(f'Prompt file {template_path} not found')
        
        with open(template_path, 'r', encoding='utf-8') as file:
            return Template(file.read())