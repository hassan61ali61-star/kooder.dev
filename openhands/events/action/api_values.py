# Add these to openhands\events\action\api_values.py (new file)

from dataclasses import dataclass
from typing import List, Dict

from openhands.core.schema import ActionType
from openhands.events.action.action import Action


@dataclass
class APIValuesRequestAction(Action):
    instructions: str
    required_values: List[str]
    action: str = ActionType.API_VALUES_REQUEST
    wait_for_response: bool = True

    @property
    def message(self) -> str:
        return f"API values requested: {len(self.required_values)} values needed"

    def __str__(self) -> str:
        return f"API values requested: {len(self.required_values)} values needed"


@dataclass
class APIValuesResponseAction(Action):
    message_id: str
    values: Dict[str, str]  # key = value name, value = provided value
    action: str = ActionType.API_VALUES_RESPONSE

    @property
    def message(self) -> str:
        return f"API values provided: {len(self.values)} values"

    def __str__(self) -> str:
        return f"API values submitted: {', '.join(self.values.keys())}"