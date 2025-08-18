import os
from dataclasses import dataclass, field
from itertools import islice

from jinja2 import Environment, FileSystemLoader, Template

from openhands.controller.state.state import State
from openhands.core.message import Message, TextContent
from openhands.events.observation.agent import MicroagentKnowledge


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
    Manages prompt templates and includes information from the user's workspace micro-agents and global micro-agents.

    This class is dedicated to loading and rendering prompts (system prompt, user prompt).

    Attributes:
        prompt_dir: Directory containing prompt templates.
        use_additional_info: Flag to include or exclude additional workspace info.
        use_microagent_info: Flag to include or exclude microagent info.
    """

    def __init__(
        self,
        prompt_dir: str,
        agent_name: str | None = None,
        use_additional_info: bool = True,
        use_microagent_info: bool = True,
        system_prompt_filename: str = 'system_prompt.j2',
    ):
        if prompt_dir is None:
            raise ValueError('Prompt directory is not set')
        
        self.prompt_dir: str = prompt_dir
        self.use_additional_info: bool = use_additional_info  # Option to include workspace context
        self.use_microagent_info: bool = use_microagent_info  # Option to include microagent context

        # Determine the system prompt name
        system_prompt_name = f"{agent_name}_SP.j2" if agent_name else system_prompt_filename

        # Load required templates
        self.env = Environment(loader=FileSystemLoader(prompt_dir))
        self.system_template: Template = self._load_template(system_prompt_name)
        self.user_template: Template = self._load_template('user_prompt.j2')

        # Load optional templates based on flags
        if self.use_additional_info:
            self.additional_info_template: Template = self._load_template(
            'additional_info.j2'
        )
        else:
            self.additional_info_template = None

        if self.use_microagent_info:
            self.microagent_info_template: Template = self._load_template(
            'microagent_info.j2'
        )
        else:
            self.microagent_info_template = None
    
    def _load_template(self, template_name: str) -> Template:
        """
        Load a template from the prompt directory.
        
        Args:
            template_name: Full filename of the template to load, including the .j2 extension.
            
        Returns:
            The loaded Jinja2 template.

        Raises:
            FileNotFoundError: If the template file is not found.
        """
        try:
            return self.env.get_template(template_name)
        except Exception:
            template_path = os.path.join(self.prompt_dir, template_name)
            raise FileNotFoundError(f'Prompt file {template_path} not found')

    def get_system_message(self) -> str:
        return self.system_template.render().strip()

    def get_example_user_message(self) -> str:
        """This is an initial user message that can be provided to the agent
        before *actual* user instructions are provided.

        It can be used to provide a demonstration of how the agent
        should behave in order to solve the user's task. And it may
        optionally contain some additional context about the user's task.
        These additional context will convert the current generic agent
        into a more specialized agent that is tailored to the user's task.
        """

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
        """Renders the microagent info template with the triggered agents.

        Args:
            triggered_agents: A list of MicroagentKnowledge objects containing information
                              about triggered microagents.
        """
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
