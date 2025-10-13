# openhands/utils/prompt.py

import os
from dataclasses import dataclass, field
from itertools import islice

from jinja2 import Environment, FileSystemLoader, Template, TemplateNotFound

from openhands.controller.state.state import State
from openhands.core.message import Message, TextContent
from openhands.events.observation.agent import MicroagentKnowledge
from openhands.core.logger import openhands_logger as logger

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
        agent_config: AgentConfig | None = None,
        llm: LLM | None = None,
    ):
        if prompt_dir is None:
            raise ValueError('Prompt directory is not set')
        
        self.prompt_dir: str = prompt_dir
        self.use_additional_info: bool = use_additional_info
        self.use_microagent_info: bool = use_microagent_info
        self.agent_config = agent_config
        self.llm = llm
        self.base_system_prompt_filename = system_prompt_filename
        
        # Extract mode and task_complexity from agent config
        self.mode = agent_config.mode if agent_config and hasattr(agent_config, 'mode') else None
        self.task_complexity = agent_config.task_complexity if agent_config and hasattr(agent_config, 'task_complexity') else None
  
        logger.info(f"PromptManager initialized: mode={self.mode}, task_complexity={self.task_complexity}")
        
        # Determine provider folder
        self.provider_folder = self._get_provider_folder()
        logger.info(f"Provider folder: {self.provider_folder if self.provider_folder else 'root (fallback)'}")
        
        # Build loader paths
        loader_paths = [prompt_dir]
        if self.provider_folder:
            provider_path = os.path.join(prompt_dir, self.provider_folder)
            loader_paths.extend([
                provider_path,
                os.path.join(provider_path, 'system_prompts'),
                os.path.join(provider_path, 'system_prompts', 'EP'),
                os.path.join(provider_path, 'dynamic_sections'),
            ])
            # Add complexity-specific dynamic sections if task_complexity exists
            if self.task_complexity:
                loader_paths.append(
                    os.path.join(provider_path, 'dynamic_sections', self.task_complexity)
                )
        
        # Load environment
        self.env = Environment(loader=FileSystemLoader(loader_paths))
        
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
    
    def _get_provider_folder(self) -> str:
        """
        Determine the provider folder name based on the LLM.
        Returns 'anthropic', 'openai', or empty string for fallback to root.
        """
        if self.llm:
            from openhands.core.config.model_utils import is_anthropic_model, is_gpt_model
            if is_anthropic_model(self.llm):
                return 'anthropic'
            elif is_gpt_model(self.llm):
                return 'openai'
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
    
    def _load_mode_aware_template(
        self, 
        base_filename: str = 'system_prompt.j2',
        optional: bool = False
    ) -> Template | None:
        """
        Load a system prompt template with provider, mode, and task_complexity awareness.
        
        Loading hierarchy:
        For EP mode with task_complexity:
        1. {provider}/system_prompts/EP/{task_complexity}_system_prompt.j2
        2. {provider}/system_prompts/EP_system_prompt.j2
        3. {provider}/system_prompts/system_prompt.j2
        4. system_prompt.j2 (root fallback)
        
        For NP/GP modes:
        1. {provider}/system_prompts/{mode}_system_prompt.j2
        2. {provider}/system_prompts/system_prompt.j2
        3. system_prompt.j2 (root fallback)
        
        Args:
            base_filename: Base template filename (default: 'system_prompt.j2')
            optional: If True, return None instead of raising error when not found
        
        Returns:
            Template or None if optional and not found
        """
        attempts = []
        
        # Build attempts based on mode and provider
        if self.provider_folder:
            # For EP mode with task_complexity
            if self.mode == 'EP' and self.task_complexity:
                attempts.append(f"{self.provider_folder}/system_prompts/EP/{self.task_complexity}_system_prompt.j2")
                logger.debug(f"EP mode with task_complexity {self.task_complexity}")
            
            # For any mode (EP, NP, GP)
            if self.mode:
                attempts.append(f"{self.provider_folder}/system_prompts/{self.mode}_system_prompt.j2")
            
            # Provider-specific base
            attempts.append(f"{self.provider_folder}/system_prompts/system_prompt.j2")
        
        # Root fallback
        attempts.append(base_filename)
        
        # Try each option in order
        for template_name in attempts:
            template = self._try_load_template(template_name)
            if template:
                logger.info(f"✓ Loaded system prompt: {template_name}")
                return template
        
        # If we get here, nothing was found
        if optional:
            return None
        
        # Raise error with all attempted filenames
        raise FileNotFoundError(
            f"Could not find system prompt template. Tried: {', '.join(attempts)}"
        )
    
    def _load_dynamic_section(
        self,
        section_name: str,
        optional: bool = True
    ) -> Template | None:
        """
        Load a dynamic section template from dynamic_sections folder.
        
        Loading hierarchy:
        For EP mode with task_complexity:
        1. {provider}/dynamic_sections/{task_complexity}/{section_name}_section.j2
        2. {provider}/dynamic_sections/{section_name}_section.j2
        
        For NP/GP modes or no task_complexity:
        1. {provider}/dynamic_sections/{section_name}_section.j2
        
        Args:
            section_name: Name of the section (e.g., 'app_testing', 'designer')
            optional: If True, return None instead of raising error when not found
        
        Returns:
            Template or None if optional and not found
        """
        attempts = []
        
        if self.provider_folder:
            # For EP mode with task_complexity, try complexity-specific folder first
            if self.mode == 'EP' and self.task_complexity:
                attempts.append(
                    f"{self.provider_folder}/dynamic_sections/{self.task_complexity}/{section_name}_section.j2"
                )
            
            # General dynamic section for this provider
            attempts.append(f"{self.provider_folder}/dynamic_sections/{section_name}_section.j2")
        
        # Try each option in order
        for template_name in attempts:
            template = self._try_load_template(template_name)
            if template:
                logger.info(f"✓ Loaded dynamic section: {template_name}")
                return template
        
        # If we get here, nothing was found
        if optional:
            logger.debug(f"Dynamic section not found: {section_name}. Tried: {', '.join(attempts)}")
            return None
        
        raise FileNotFoundError(
            f"Could not find dynamic section '{section_name}'. Tried: {', '.join(attempts)}"
        )
    
    def _build_system_prompt(self):
        """
        Build the composite system prompt by combining base and conditional sections.
        """
        sections = []
        
        # 1. Load base system prompt with mode and provider awareness
        base_template = self._load_mode_aware_template('system_prompt.j2', optional=False)
        sections.append(base_template.render().strip())
        
        logger.info(f"Base system prompt loaded")
        
        # 2. Conditionally add dynamic sections based on config
        if self.agent_config:
            conditional_sections = {
                'enable_app_testing': 'app_testing',
                'enable_designer': 'designer',
                'enable_reviewer': 'reviewer',
            }
            
            for setting_name, section_name in conditional_sections.items():
                # Skip if setting is not enabled
                if not getattr(self.agent_config, setting_name, False):
                    continue
                
                # Try to load the dynamic section
                section_template = self._load_dynamic_section(section_name, optional=True)
                
                # Add the section if found
                if section_template:
                    sections.append(section_template.render().strip())
                    feature_name = setting_name.replace('enable_', '').replace('_', ' ')
                    logger.info(f"Added {feature_name} section")
                else:
                    logger.warning(f"Dynamic section '{section_name}' not found, skipping")
        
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