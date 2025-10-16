from dataclasses import dataclass
from typing import List, Dict

from openhands.core.schema import ActionType
from openhands.events.action.action import Action


@dataclass
class PlanAction(Action):
    phases: List[Dict[str, str]]
    action: str = ActionType.PLAN
    wait_for_response: bool = True
    planStatus: str = "pending"  # "pending" | "confirmed" | "rejected"
    planFeedback: str = ""

    @property
    def message(self) -> str:
        return f"Plan proposed with {len(self.phases)} phases"

    def __str__(self) -> str:
        lines: list[str] = []
        for i, phase in enumerate(self.phases, 1):
            title = (
                phase.get("phase_title")
                or phase.get("title")
                or f"Phase {i}"
            )
            desc = (
                phase.get("phase_details")
                or phase.get("description", "")
            )
            lines.append(f"{i}. {title}")
            if desc:
                lines.append(f"   {desc}")
        return "\n".join(lines)


@dataclass
class PlanResponseAction(Action):
    message_id: str
    response_type: str            # "confirmed" | "rejected"
    feedback: str = ""
    action: str = ActionType.PLAN_RESPONSE

    @property
    def message(self) -> str:
        if self.response_type == "confirmed":
            return "Plan confirmed – proceed to execution."
        # rejected path
        extra = f" Feedback: {self.feedback}" if self.feedback else ""
        return f"Plan rejected – awaiting revised plan.{extra}"
