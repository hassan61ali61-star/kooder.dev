# openhands/utils/prompt.py

import os
from dataclasses import dataclass, field
from itertools import islice
from typing import TYPE_CHECKING

from jinja2 import Environment, FileSystemLoader, Template, TemplateNotFound

from openhands.controller.state.state import State
from openhands.core.message import Message, TextContent
from openhands.events.observation.agent import MicroagentKnowledge
from openhands.core.logger import openhands_logger as logger

if TYPE_CHECKING:
    from openhands.core.config.agent_config import AgentConfig
    from openhands.llm.llm import LLM


@dataclass
class RuntimeInfo:
    date: str    
    available_hosts: dict[str, int] = field(default_factory=dict)
    additional_agent_instructions: str = ''


@dataclass
class RepositoryInfo:
    """Information about a GitHub repository that has been cloned."""
    repo_name: str | None = None
    repo_directory: str | None = None


class PromptManager:
    """
    Manages prompt templates with dynamic composition based on configuration.
    """

    def __init__(
        self,
        prompt_dir: str,
        agent_name: str | None = None,
        use_additional_info: bool = True,
        use_microagent_info: bool = True,
        system_prompt_filename: str = 'system_prompt.j2',
        agent_config: 'AgentConfig' | None = None,
        llm: 'LLM' | None = None,
    ):
        if prompt_dir is None:
            raise ValueError('Prompt directory is not set')
        
        self.prompt_dir: str = prompt_dir
        self.use_additional_info: bool = use_additional_info
        self.use_microagent_info: bool = use_microagent_info
        self.agent_config = agent_config
        self.llm = llm
        self.agent_name = agent_name
        
        # Determine the base system prompt name (agent-specific or default)
        self.base_system_prompt_filename = (
            f"{agent_name}_SP.j2" if agent_name else system_prompt_filename
        )
        
        # Load environment
        self.env = Environment(loader=FileSystemLoader(prompt_dir))
        
        # Build the composite system prompt
        self._build_system_prompt()
        
        # Load other required templates
        self.user_template: Template = self._load_template('user_prompt.j2')
        
        # Load optional templates based on flags
        if self.use_additional_info:
            self.additional_info_template: Template = self._load_template('additional_info.j2')
        else:
            self.additional_info_template = None
            
        if self.use_microagent_info:
            self.microagent_info_template: Template = self._load_template('microagent_info.j2')
        else:
            self.microagent_info_template = None
    
    def _determine_base_system_prompt(self) -> str:
        """
        Determine the base system prompt filename based on model type and agent name.
        Priority order:
        1. Agent-specific prompt (e.g., Designer_SP.j2)
        2. Model-specific prompt (e.g., anthropic_system_prompt.j2)
        3. Agent config resolved prompt
        4. Default system prompt
        """
        # First priority: Agent-specific prompt
        if self.agent_name:
            agent_prompt = f"{self.agent_name}_SP.j2"
            if self._template_exists(agent_prompt):
                return agent_prompt
        
        # Second priority: Model-specific prompt (only if no agent-specific prompt)
        if self.llm and not self.agent_name:
            from openhands.core.config.model_utils import is_anthropic_model, is_gpt_model
            
            if is_anthropic_model(self.llm):
                return 'anthropic_system_prompt.j2'
            elif is_gpt_model(self.llm):
                return 'gpt_system_prompt.j2'
        
        # Third priority: Agent config resolved prompt
        if self.agent_config and hasattr(self.agent_config, 'resolved_system_prompt_filename'):
            return self.agent_config.resolved_system_prompt_filename
        
        # Default: Use the filename passed in constructor
        return self.base_system_prompt_filename
    
    def _template_exists(self, template_name: str) -> bool:
        """Check if a template file exists."""
        try:
            self.env.get_template(template_name)
            return True
        except TemplateNotFound:
            return False
    
    def _get_model_prefix(self) -> str:
        """Get the model-specific prefix for prompt files."""
        if self.llm:
            from openhands.core.config.model_utils import is_anthropic_model, is_gpt_model
            if is_anthropic_model(self.llm):
                return 'anthropic_'
            elif is_gpt_model(self.llm):
                return 'gpt_'
        return ''
    
    def _try_load_template(self, template_name: str) -> Template | None:
        """Try to load a template, returning None if not found."""
        try:
            return self.env.get_template(template_name)
        except TemplateNotFound:
            logger.debug(f"Template not found: {template_name}")
            return None
    
    def _load_template(self, template_name: str) -> Template:
        """Load a template from the prompt directory."""
        try:
            return self.env.get_template(template_name)
        except Exception:
            template_path = os.path.join(self.prompt_dir, template_name)
            raise FileNotFoundError(f'Prompt file {template_path} not found')
    
    def _build_system_prompt(self):
        """
        Build the composite system prompt by combining base and conditional sections.
        """
        sections = []
        model_prefix = self._get_model_prefix()
        
        # 1. Determine and load base system prompt
        base_prompt_filename = self._determine_base_system_prompt()
        base_template = self._load_template(base_prompt_filename)
        sections.append(base_template.render().strip())
        
        logger.info(f"Base system prompt: {base_prompt_filename}")
        
        # 2. Conditionally add sections based on config
        if self.agent_config:
            conditional_sections = {
                'enable_plan_mode': 'system_prompt_long_horizon',
                'enable_app_testing': 'system_prompt_app_testing',
                'enable_reviwer': 'system_prompt_reviewer',
                'enable_browsing': 'system_prompt_browsing',
                'enable_web_search': 'system_prompt_web_search',
            }
            
            for setting_name, section_base_name in conditional_sections.items():
                # Skip if setting is not enabled
                if not getattr(self.agent_config, setting_name, False):
                    continue
                
                # Derive human-readable name from setting name
                feature_name = setting_name.replace('enable_', '').replace('_', ' ')
                
                section_template = None
                
                # Try model-specific version first if we have a model prefix
                if model_prefix:
                    model_specific_filename = f"{model_prefix}{section_base_name}.j2"
                    section_template = self._try_load_template(model_specific_filename)
                    if section_template:
                        logger.info(f"Adding model-specific {feature_name} section")
                
                # Fall back to generic version if model-specific not found
                if not section_template:
                    generic_filename = f"{section_base_name}.j2"
                    section_template = self._try_load_template(generic_filename)
                    if section_template:
                        logger.info(f"Adding {feature_name} section")
                
                # Add the section if found
                if section_template:
                    sections.append(section_template.render().strip())
        
        # Combine all sections with clear separation
        self.system_prompt = '\n\n'.join(sections)
        
        # Log total composition info
        logger.info(f"System prompt composed with {len(sections)} section(s)")
    
    def get_system_message(self) -> str:
        """Return the composed system prompt."""
        return self.system_prompt

    def get_example_user_message(self) -> str:
        """This is an initial user message that can be provided to the agent
        before *actual* user instructions are provided."""
        return self.user_template.render().strip()

    def build_workspace_context(
        self,
        repository_info: RepositoryInfo | None,
        runtime_info: RuntimeInfo | None,
        repo_instructions: str = '',
    ) -> str:
        """Renders the additional info template with the stored repository/runtime info."""
        # Return empty if additional info is disabled
        if not self.use_additional_info or self.additional_info_template is None:
            return ''
        return self.additional_info_template.render(
            repository_info=repository_info,
            repository_instructions=repo_instructions,
            runtime_info=runtime_info,
        ).strip()

    def build_microagent_info(
        self,
        triggered_agents: list[MicroagentKnowledge],
    ) -> str:
        """Renders the microagent info template with the triggered agents."""
        # Return empty if microagent info is disabled
        if not self.use_microagent_info or self.microagent_info_template is None:
            return ''
        return self.microagent_info_template.render(
            triggered_agents=triggered_agents
        ).strip()

    def add_turns_left_reminder(self, messages: list[Message], state: State) -> None:
        latest_user_message = next(
            islice(
                (
                    m
                    for m in reversed(messages)
                    if m.role == 'user'
                    and any(isinstance(c, TextContent) for c in m.content)
                ),
                1,
            ),
            None,
        )
        if latest_user_message:
            reminder_text = f'\n\nENVIRONMENT REMINDER: You have {state.max_iterations - state.iteration} turns left to complete the task. When finished reply with <finish></finish>.'
            latest_user_message.content.append(TextContent(text=reminder_text))