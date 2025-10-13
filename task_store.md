Now, I have prompts folder that isn't organized and I can't expand it as I want and for this reason i updated it and I'll give you the current format and the updated to tell me what needed to be adjusted for the PromptManager and ask me any questions to help you to not make any mistakes about anything you want.

What I expect:-
if the provider is anthropic it will go to anthropic folder and then to the system_propmts for the base system prompt and it will choose based on the mode if it NP or GP it will select the system prompt if it EP it will go to EP folder and choose the system propmt based on the task complixity.
then if there is any  conditional sections(dynamic sections) you will go to dynamic_sections to got the section if the EP and task_complixity is complex you will got to complex folder, I hope it everything is clear.

Instructions:-
1. Ask me for anything missing(files you need to review,etc)

This is my current format:-
'''
prompt/
  ▼ prompt_type/
      📄 EP_complex_anthropic_system_prompt.j2
      📄 EP_medium_anthropic_system_prompt.j2
      📄 EP_simple_anthropic_system_prompt.j2
  ▼ task_complexity/
      📄 complex_anthropic_system_prompt_app_testing.j2
      📄 complex_anthropic_system_prompt_designer.j2
  📄 additional_info.j2
  📄 anthropic_system_prompt_app_testing.j2
  📄 anthropic_system_prompt_designer.j2
  📄 anthropic_system_prompt_reviewer.j2
  📄 anthropic_system_prompt.j2
  📄 EP_anthropic_system_prompt.j2
  📄 GP_anthropic_system_prompt.j2
  📄 gpt_system_prompt_app_testing.j2
  📄 gpt_system_prompt_designer.j2
  📄 gpt_system_prompt_reviewer.j2
  📄 gpt_system_prompt.j2
  📄 microagent_info.j2
  📄 NP_anthropic_system_prompt.j2
  📄 system_prompt.j2
  📄 user_prompt.j2
'''

New format that I updated the files is:-
'''
▼ prompts
  ▼ anthropic
    ▼ dynamic_sections
      > complex
        📄 app_testing_section.j2
        📄 designer_section.j2
        📄 reviewer_section.j2
    ▼ system_prompts
      ▼ EP
        📄 complex_system_prompt.j2
        📄 medium_system_prompt.j2
        📄 simple_system_prompt.j2
        📄 EP_system_prompt.j2
        📄 GP_system_prompt.j2
        📄 NP_system_prompt.j2
      📄 system_prompt.j2
  ▼ openai
    ▼ dynamic_sections
      ▼ complex
        📄 app_testing_section.j2
        📄 designer_section.j2
        📄 app_testing_section.j2
        📄 designer_section.j2
        📄 reviewer_section.j2
    ▼ system_prompts
      ▼ EP
        📄 complex_system_prompt.j2
        📄 medium_system_prompt.j2
        📄 simple_system_prompt.j2
        📄 EP_system_prompt.j2
        📄 GP_system_prompt.j2
        📄 NP_system_prompt.j2
    📄 system_prompt.j2
  📄 additional_info.j2
  📄 microagent_info.j2
  📄 system_prompt.j2
  📄 user_prompt.j2
'''

openhands\utils\prompt.py:-
'''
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
  
        
        # Load environment - include prompt_type subdirectory for complexity-based prompts
        self.env = Environment(loader=FileSystemLoader([prompt_dir, os.path.join(prompt_dir, 'prompt_type')]))
        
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
        Determine the base system prompt filename (without model prefix).
        Returns just 'system_prompt.j2' so that the model prefix can be added in _load_mode_aware_template.
        """
        # Check if agent config has a resolved system prompt filename
        if self.agent_config and hasattr(self.agent_config, 'resolved_system_prompt_filename'):
            return self.agent_config.resolved_system_prompt_filename
        
        # Return the base filename without model prefix
        # The model prefix will be added by _load_mode_aware_template
        return 'system_prompt.j2'
    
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
    
    def _load_mode_aware_template(
        self, 
        base_filename: str, 
        model_prefix: str = '', 
        optional: bool = False
    ) -> Template | None:
        """
        Load a template with mode and task_complexity awareness, trying in this order:
        For EP mode with task_complexity:
        1. prompt_type/{mode}_{complexity}_{model_prefix}{base_filename} (e.g., prompt_type/EP_S_anthropic_system_prompt.j2)
        2. {mode}_{model_prefix}{base_filename} (e.g., EP_anthropic_system_prompt.j2)
        
        For other modes or EP without complexity:
        1. {mode}_{model_prefix}{base_filename} (e.g., NP_anthropic_system_prompt.j2)
        2. {mode}_{base_filename} (e.g., NP_system_prompt.j2)
        3. {model_prefix}{base_filename} (e.g., anthropic_system_prompt.j2)
        4. {base_filename} (e.g., system_prompt.j2)
        
        Args:
            base_filename: Base template filename
            model_prefix: Model-specific prefix (e.g., 'anthropic_', 'gpt_')
            optional: If True, return None instead of raising error when not found
        
        Returns:
            Template or None if optional and not found
        """
        attempts = []
        
        # Priority 1: For EP mode with task_complexity, try complexity-specific prompts from prompt_type folder
        logger.debug(f"_load_mode_aware_template: mode={self.mode}, task_complexity={self.task_complexity}, model_prefix={model_prefix}")
        if self.mode == 'EP' and self.task_complexity and model_prefix:
            complexity_template = f"prompt_type/{self.mode}_{self.task_complexity}_{model_prefix}{base_filename}"
            attempts.append(complexity_template)
            logger.info(f"EP mode with task_complexity {self.task_complexity}, will try: {complexity_template}")
        else:
            logger.info(f"Skipping complexity template: mode={self.mode}, task_complexity={self.task_complexity}, model_prefix={model_prefix}")
        
        # Priority 2: Mode + Model specific (EP_anthropic_system_prompt.j2, NP_anthropic_system_prompt.j2)
        if self.mode and model_prefix:
            attempts.append(f"{self.mode}_{model_prefix}{base_filename}")
        
        # Priority 3: Mode specific (EP_system_prompt.j2, NP_system_prompt.j2)
        if self.mode:
            attempts.append(f"{self.mode}_{base_filename}")
        
        # Priority 4: Model specific (anthropic_system_prompt.j2)
        if model_prefix:
            attempts.append(f"{model_prefix}{base_filename}")
        
        # Priority 5: Base filename (system_prompt.j2)
        attempts.append(base_filename)
        
        # Try each option in order
        for template_name in attempts:
            template = self._try_load_template(template_name)
            if template:
                logger.info(f"✓ Loaded template: {template_name}")
                return template
        
        # If we get here, nothing was found
        if optional:
            return None
        
        # Raise error with all attempted filenames
        raise FileNotFoundError(
            f"Could not find template. Tried: {', '.join(attempts)}"
        )
    
    def _build_system_prompt(self):
        """
        Build the composite system prompt by combining base and conditional sections.
        Tries mode-specific prompts first, then falls back to generic prompts.
        """
        sections = []
        model_prefix = self._get_model_prefix()
        
        # 1. Determine and load base system prompt with mode priority
        base_prompt_filename = self._determine_base_system_prompt()
        base_template = self._load_mode_aware_template(base_prompt_filename, model_prefix, optional=True)
        
        # If the resolved filename doesn't exist, fall back to default system_prompt.j2
        if not base_template:
            logger.warning(f"Could not find {base_prompt_filename}, falling back to system_prompt.j2")
            base_template = self._load_mode_aware_template('system_prompt.j2', model_prefix)
        
        sections.append(base_template.render().strip())
        
        logger.info(f"Base system prompt loaded")
        
        # 2. Conditionally add sections based on config
        if self.agent_config:
            conditional_sections = {
                'enable_plan_mode': 'system_prompt_long_horizon',
                'enable_app_testing': 'system_prompt_app_testing',
                'enable_reviewer': 'system_prompt_reviewer',
                'enable_browsing': 'system_prompt_browsing',
                'enable_web_search': 'system_prompt_web_search',
                'enable_designer': 'system_prompt_designer',
            }
            
            for setting_name, section_base_name in conditional_sections.items():
                # Skip if setting is not enabled
                if not getattr(self.agent_config, setting_name, False):
                    continue
                
                # Derive human-readable name from setting name
                feature_name = setting_name.replace('enable_', '').replace('_', ' ')
                
                # Try to load mode-aware version of this section
                section_template = self._load_mode_aware_template(
                    f"{section_base_name}.j2", 
                    model_prefix, 
                    optional=True
                )
                
                # Add the section if found
                if section_template:
                    sections.append(section_template.render().strip())
                    logger.info(f"Added {feature_name} section")
        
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
'''
