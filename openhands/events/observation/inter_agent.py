from dataclasses import dataclass, field
from typing import Any
from openhands.core.schema.observation import ObservationType
from openhands.events.observation.observation import Observation

@dataclass
class InterAgentDelegateObservation(Observation):
    """
    An observation received from a top-level, existing agent after it has processed
    a delegated task. The 'content' field will hold a summary.
    """
    original_delegator_agent_name: str # The agent that initiated the delegation (e.g., "KooderAgent")
    delegated_agent_name: str          # The agent that performed the task (e.g., "ExecutorAgent")
    outputs: dict[str, Any] = field(default_factory=dict)
    # `content` (from Observation base class) will be a summary string of the result.
    observation: str = ObservationType.INTER_AGENT_DELEGATE_RESULT # Using existing ObservationType.DELEGATE for now.
                                                # Class type is the main differentiator.
                                                # A unique ObsType like 'INTER_AGENT_DELEGATE_RESULT' can be added later.

    @property
    def message(self) -> str:
        # The 'content' field from the base Observation class should be set to a summary
        # of the delegation result by the producing agent.
        return self.content if self.content else f"Received result from delegated agent {self.delegated_agent_name}"