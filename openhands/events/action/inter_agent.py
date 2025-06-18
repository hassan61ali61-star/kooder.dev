from dataclasses import dataclass, field
from typing import Any, ClassVar
from openhands.core.schema.action import ActionType
from openhands.events.action.action import Action

@dataclass
class DelegateToExistingAgentAction(Action):
    """
    An action to delegate a task to another top-level, existing agent
    that has its own controller and event stream.
    """
    target_agent_name: str  # The name of the agent to delegate to (e.g., "ExecutorAgent")
    task_input: dict[str, Any] = field(default_factory=dict) # The input/details for the task
    thought: str = ''
    action: str = ActionType.DELEGATE_TO_EXISTING_AGENT # Using existing ActionType.DELEGATE for now.
                                       # The class type itself will be the primary differentiator in handlers.
                                       # A unique ActionType like 'DELEGATE_TO_EXISTING_AGENT' can be added later
                                       # if finer-grained type filtering is needed system-wide.
                                           
    @property
    def message(self) -> str:
        task_summary = self.task_input.get('task', self.task_input.get('command', 'details undisclosed'))
        # Truncate task_summary if it's too long for a message
        max_summary_len = 100
        if len(str(task_summary)) > max_summary_len:
            task_summary = str(task_summary)[:max_summary_len] + "..."
        return f"Delegating task to existing agent: {self.target_agent_name} with input: {task_summary}"