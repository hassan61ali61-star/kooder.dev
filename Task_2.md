# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc. And I have many agents like the main two agents Kooder and Executor and There is small agents avilable for kooder and Executor like General_Executor.


# My Problem:-
Now When I start new session and i send message to the system Kooder is responble to interact with user and when the task need another agent to do the task and when the kooder Delegat to interanl agent via AgentDelegateAction user can interact with the agent work for this agent or send message to it,etc but when kooder delegate task via DelegateToExistingAgentAction User doesn't have the same level of interaction.

# Task:-
Your task to find why this problem is happing and then find a solution for this problem.

# Insructions:-
1. You have to ensure you have all needed files to understand how my system work to not add anything and this cause problems you have to be carfull and smart.

# Files:-
## openhands\controller\agent_controller.py:-
'''
import asyncio
import copy
import os
import traceback
from typing import Callable, ClassVar, Type, TYPE_CHECKING, Dict
import json
import uuid

import litellm  # noqa
from litellm.exceptions import (  # noqa
    APIConnectionError,
    APIError,
    AuthenticationError,
    BadRequestError,
    ContextWindowExceededError,
    InternalServerError,
    NotFoundError,
    OpenAIError,
    RateLimitError,
    ServiceUnavailableError,
    Timeout,
)

from openhands.controller.agent import Agent
from openhands.controller.replay import ReplayManager
from openhands.controller.state.state import State, TrafficControlState
from openhands.controller.stuck import StuckDetector
from openhands.core.config import AgentConfig, LLMConfig
from openhands.core.exceptions import (
    AgentStuckInLoopError,
    FunctionCallNotExistsError,
    FunctionCallValidationError,
    LLMContextWindowExceedError,
    LLMMalformedActionError,
    LLMNoActionError,
    LLMResponseError,
)
from openhands.core.logger import LOG_ALL_EVENTS
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema import AgentState
from openhands.events import (
    EventSource,
    EventStreamSubscriber,
    RecallType,
)
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentDelegateAction,
    AgentFinishAction,
    AgentRejectAction,
    ChangeAgentStateAction,
    CmdRunAction,
    IPythonRunCellAction,
    MessageAction,
    NullAction,
    SystemMessageAction,
)
from openhands.events.action.agent import (
    CondensationAction,
    CondensationRequestAction,
    RecallAction,
)
from openhands.events.action.agent import AppIsRunning
from openhands.events.action.api_values import APIValuesRequestAction, APIValuesResponseAction
# New import for inter-agent delegation
from openhands.events.action.inter_agent import DelegateToExistingAgentAction
# NEW: Import plan actions
from openhands.events.action.plan import PlanAction, PlanResponseAction
from openhands.events.event import Event
from openhands.events.observation import (
    AgentDelegateObservation,
    AgentStateChangedObservation,
    ErrorObservation,
    NullObservation,
    Observation,
    AgentThinkObservation,
)
# New import for inter-agent delegation results
from openhands.events.observation.inter_agent import InterAgentDelegateObservation
from openhands.events.serialization.event import event_to_trajectory, truncate_content
from openhands.llm.llm import LLM
from openhands.llm.metrics import Metrics, TokenUsage

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType

# note: RESUME is only available on web GUI
TRAFFIC_CONTROL_REMINDER = (
    "Please click on resume button if you'd like to continue, or start a new task."
)

# Define a prefix for inter-agent task messages
INTER_AGENT_TASK_PREFIX = "INTER_AGENT_TASK::"


class AgentController:
    id: str  # Unique ID for this controller instance, e.g., session_id-AgentName
    agent: Agent
    max_iterations: int
    event_stream: "EventStreamType"  # The specific event stream this controller is bound to
    state: State
    confirmation_mode: bool
    agent_to_llm_config: dict[str, LLMConfig]
    agent_configs: dict[str, AgentConfig]
    parent_controller: 'AgentController | None' = None  # For original AgentDelegateAction
    delegate_controller: 'AgentController | None' = None  # For original AgentDelegateAction

    # For the new inter-agent delegation (Phase 2)
    # This AgentController might need a way to access other top-level AgentControllers
    # This could be passed in during __init__ from AgentSession, or retrieved via a shared registry.
    # For now, we'll assume AgentSession will inject this if needed, or AgentController will have a method
    # to request another controller's stream from a central place (AgentSession being the likely candidate).
    # Let's call this `other_agent_streams` for now, to be populated by AgentSession.
    other_agent_streams: Dict[str, "EventStreamType"]

    _pending_action: Action | None = None
    _pending_plan_action: PlanAction | None = None  # NEW: Track pending plan actions
    _pending_api_values_action: APIValuesRequestAction | None = None  # NEW
    _closed: bool = False
    filter_out: ClassVar[tuple[type[Event], ...]] = (
        NullAction,
        NullObservation,
        ChangeAgentStateAction,
        AgentStateChangedObservation,
    )
    _cached_first_user_message: MessageAction | None = None

    def __init__(
        self,
        agent: Agent,
        event_stream: "EventStreamType",  # Controller gets its own specific stream
        max_iterations: int,
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
        sid: str | None = None,  # This sid is now the unique controller ID
        confirmation_mode: bool = False,
        initial_state: State | None = None,
        is_delegate: bool = False,  # For original AgentDelegateAction sub-delegates
        headless_mode: bool = True,
        status_callback: Callable | None = None,
        replay_events: list[Event] | None = None,
        # For Phase 2: to allow this controller to send tasks to other top-level agents
        other_agent_streams: Dict[str, "EventStreamType"] | None = None,
    ):
        self.id = sid or event_stream.sid  # sid should be unique controller ID
        self._instance_id = str(uuid.uuid4())[:8]  # Short unique ID for this instance
        logger.info(
            f"🔍plan_debugging: CONTROLLER INSTANCE CREATED - "
            f"Instance ID: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Agent: {agent.name}"
        )
        logger.info(
            f"🔍plan_debugging: AgentController.__init__ called. "
            f"Controller ID: {self.id}, Agent: {agent.name}, "
            f"Is delegate: {is_delegate}, Session: {sid}, "
            f"Event stream SID: {event_stream.sid}"
        )
        self.agent = agent
        self.headless_mode = headless_mode
        self.is_delegate = is_delegate  # True if this is a sub-delegate of another controller

        self.event_stream = event_stream  # This controller's dedicated event stream
        self.other_agent_streams = (
            other_agent_streams if other_agent_streams is not None else {}
        )  # For sending tasks to other agents
        self._waiting_on_delegate = False  # ← new flag
        self.session = None  # Reference to AgentSession for lazy initialization

        # 🔍 DELEGATION_DEBUG: Log controller initialization with delegation context
        logger.info(
            f'🔍 DELEGATION_DEBUG: Initializing AgentController {self.id} for agent {self.agent.name}. '
            f'Is delegate: {self.is_delegate}, Other agent streams available: {list(self.other_agent_streams.keys())}'
        )

        # An AgentController only subscribes to its OWN event stream.
        # The is_delegate flag is for the *original* delegation mechanism where a sub-delegate
        # doesn't re-subscribe because its events are part of the parent's stream.
        # Top-level controllers (Planner, Executor) are NOT delegates in that sense.
        if not self.is_delegate:  # Only non-sub-delegates subscribe
            # Callback_id should be unique for this controller's subscription to its own stream
            # Using the controller's unique id (self.id) is appropriate here.
            self.event_stream.subscribe(
                EventStreamSubscriber.AGENT_CONTROLLER, self.on_event, self.id
            )
            logger.info(
                f'🔍 DELEGATION_DEBUG: AgentController {self.id} for agent {self.agent.name} subscribed to its event stream {self.event_stream.agent_name}'
            )

        # state from the previous session, state from a parent agent, or a fresh state
        self.set_initial_state(
            state=initial_state,
            max_iterations=max_iterations,
            confirmation_mode=confirmation_mode,
        )
        self.max_budget_per_task = max_budget_per_task
        self.agent_to_llm_config = agent_to_llm_config if agent_to_llm_config else {}
        self.agent_configs = agent_configs if agent_configs else {}
        self._initial_max_iterations = max_iterations
        self._initial_max_budget_per_task = max_budget_per_task

        # stuck helper
        self._stuck_detector = StuckDetector(self.state)
        self.status_callback = status_callback

        # replay-related
        self._replay_manager = ReplayManager(replay_events)
        
        # Add the system message to the event stream
        self._add_system_message()

    def _add_system_message(self):
        for event in self.event_stream.get_events(start_id=self.state.start_id):
            if isinstance(event, MessageAction) and event.source == EventSource.USER:
                # FIXME: Remove this after 6/1/2025
                # Do not try to add a system message if we first run into
                # a user message -- this means the eventstream exits before
                # SystemMessageAction is introduced.
                # We expect *agent* to handle this case gracefully.
                return

            if isinstance(event, SystemMessageAction):
                # Do not try to add the system message if it already exists
                return

        # Add the system message to the event stream
        # This should be done for all agents, including delegates
        system_message = self.agent.get_system_message()
        logger.debug(f'System message got from agent: {system_message}')
        if system_message:
            self.event_stream.add_event(system_message, EventSource.AGENT)
            logger.debug(f'System message added to event stream: {system_message}')
        

    async def close(self, set_stop_state=True) -> None:
        logger.info(
            f"🔍plan_debugging: CONTROLLER CLOSING - "
            f"Instance: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Had pending plan: {self._pending_plan_action is not None}, "
            f"Had pending API values: {self._pending_api_values_action is not None}"  # NEW
        )
        logger.info(
            f"🔍plan_debugging: close() called for controller {self.id}. "
            f"Agent: {self.agent.name}, _closed: {self._closed}, "
            f"Has pending plan: {self._pending_plan_action is not None}"
        )
        if self._closed:
            return  # Avoid double-closing

        logger.info(f'🔍 DELEGATION_DEBUG: Closing AgentController {self.id} for agent {self.agent.name}...')

        # Handle original delegate type closing
        if self.delegate_controller is not None:
            await self.delegate_controller.close(
                set_stop_state=set_stop_state
            )  # Pass down set_stop_state
            self.delegate_controller = None  # Clear reference
        elif (
            set_stop_state
            and self.get_agent_state()
            not in [
                AgentState.STOPPED,
                AgentState.ERROR,
                AgentState.FINISHED,
                AgentState.REJECTED,
            ]
        ):
            # Only set to stopped if not already in a terminal state by its own accord
            await self.set_agent_state_to(AgentState.STOPPED)

        # we made history, now is the time to rewrite it!
        # the final state.history will be used by external scripts like evals, tests, etc.
        # history will need to be complete WITH delegates events
        # like the regular agent history, it does not include:
        # - 'hidden' events, events with hidden=True
        # - backend events (the default 'filtered out' types, types in self.filter_out)
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        end_id = (
            self.state.end_id
            if self.state.end_id >= 0
            else self.event_stream.get_latest_event_id()
        )  # Use its own stream
        # Ensure history is loaded before trying to access it, especially if it wasn't fully initialized
        if (
            not self.state.history and end_id >= start_id
        ):  # Only load if history is empty and there are events
            self._init_history()  # This ensures state.history is populated

        self.state.history = list(
            self.event_stream.get_events(  # Get events from its own stream
                start_id=start_id,
                end_id=end_id,
                reverse=False,
                filter_out_type=self.filter_out,
                filter_hidden=True,
            )
        )

        # unsubscribe from the event stream
        # only the root parent controller subscribes to the event stream
        if not self.is_delegate:  # Only non-sub-delegates unsubscribe
            try:
                if not self.event_stream._closed:
                    self.event_stream.unsubscribe(
                        EventStreamSubscriber.AGENT_CONTROLLER, self.id
                    )
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: AgentController {self.id} for agent {self.agent.name} unsubscribed from its event stream.'
                    )
                else:
                    logger.warning(
                        f'🔍 DELEGATION_DEBUG: AgentController {self.id}: Did not unsubscribe because event stream was already closed.'
                    )
            except Exception as e:
                logger.error(
                    f'🔍 DELEGATION_DEBUG: Error unsubscribing controller {self.id} from stream {self.event_stream.agent_name}: {e}'
                )

        self._closed = True
        logger.info(f'🔍 DELEGATION_DEBUG: AgentController {self.id} for agent {self.agent.name} closed.')

    def log(self, level: str, message: str, extra: dict | None = None) -> None:
        message = f'[Agent Controller {self.id} ({self.agent.name})] {message}'
        if extra is None:
            extra = {}
        extra_merged = {'session_id': self.id, 'agent_name': self.agent.name, **extra}
        getattr(logger, level)(message, extra=extra_merged, stacklevel=2)

    def update_state_before_step(self):
        self.state.iteration += 1
        self.state.local_iteration += 1

    async def update_state_after_step(self):
        # update metrics especially for cost. Use deepcopy to avoid it being modified by agent._reset()
        self.state.local_metrics = copy.deepcopy(self.agent.llm.metrics)

    async def _react_to_exception(self, e: Exception):
        # Store the error reason before setting the agent state
        self.state.last_error = f'{type(e).__name__}: {str(e)}'
        logger.error(
            f'AgentController {self.id} ({self.agent.name}) reacting to exception: {self.state.last_error}',
            exc_info=True,
        )

        if self.status_callback is not None:
            err_id = ''
            if isinstance(e, AuthenticationError):
                err_id = 'STATUS$ERROR_LLM_AUTHENTICATION'
            elif isinstance(e, (ServiceUnavailableError, APIConnectionError, APIError)):
                err_id = 'STATUS$ERROR_LLM_SERVICE_UNAVAILABLE'
            elif isinstance(e, InternalServerError):
                err_id = 'STATUS$ERROR_LLM_INTERNAL_SERVER_ERROR'
            elif isinstance(e, BadRequestError) and 'ExceededBudget' in str(e):
                err_id = 'STATUS$ERROR_LLM_OUT_OF_CREDITS'
            elif isinstance(e, RateLimitError):
                await self.set_agent_state_to(AgentState.RATE_LIMITED)
                return
            if err_id:
                self.state.last_error = err_id  # Overwrite generic error with specific ID for status message
            self.status_callback(
                'error',
                err_id or f'AGENT_ERROR_{type(e).__name__.upper()[:20]}',
                self.state.last_error,
            )

        # Set the agent state to ERROR after storing the reason
        await self.set_agent_state_to(AgentState.ERROR)

    def step(self):
        asyncio.create_task(self._step_with_exception_handling())

    async def _step_with_exception_handling(self):
        try:
            await self._step()
        except Exception as e:
            self.log(
                'error',
                f'Error while running agent ({self.agent.name}): {e}. Traceback: {traceback.format_exc()}',
            )
            reported_error = e
            if not isinstance(
                e,
                (
                    Timeout,
                    APIError,
                    BadRequestError,
                    NotFoundError,
                    InternalServerError,
                    AuthenticationError,
                    RateLimitError,
                    LLMContextWindowExceedError,
                ),
            ):
                reported_error = RuntimeError(
                    f'There was an unexpected error in {self.agent.name}: {e.__class__.__name__}.'
                )
            await self._react_to_exception(reported_error)

    def should_step(
        self, event: Event, originating_stream: 'EventStreamType'
    ) -> bool:  # Added originating_stream
        # Add at the very beginning:
        logger.info(
            f'🔍 DELEGATION_DEBUG: should_step called for {self.agent.name}. '
            f'Event type: {type(event).__name__}, Event ID: {event.id}, '
            f'Agent state: {self.get_agent_state()}, '
            f'Waiting on delegate: {self._waiting_on_delegate}, '
            f'Has pending action: {self._pending_action is not None}'
        )

        # This controller should only care about events from ITS OWN stream for stepping.
        if originating_stream != self.event_stream:
            # This event is from another agent's stream, this controller instance should ignore it for stepping decision.
            # It might still process it if it's a direct message (e.g., InterAgentDelegateObservation in Phase 2).
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: event from different stream')
            return False

        # it might be the delegate's day in the sun
        if self.delegate_controller is not None:  # Original sub-delegate active
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: delegate controller active')
            return False

        if isinstance(event, Action):
            if isinstance(event, MessageAction) and event.source == EventSource.USER:
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: user MessageAction')
                return True
            if (
                isinstance(event, MessageAction)
                and self.get_agent_state() != AgentState.AWAITING_USER_INPUT
            ):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: MessageAction and not awaiting user input')
                return True
            if isinstance(event, AgentDelegateAction):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: AgentDelegateAction')
                return True  # Original delegate action
            if isinstance(event, CondensationAction):
                return True
            if isinstance(event, CondensationRequestAction):
                return True
            # NEW: Handle plan response actions
            if isinstance(event, PlanResponseAction):
                logger.info(
                    '🔍plan_debugging: should_step is True due to PlanResponseAction.'
                )
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: PlanResponseAction')
                return True
            # NEW: Handle API values response actions
            if isinstance(event, APIValuesResponseAction):
                logger.info(
                    '🔍api_values_debugging: should_step is True due to APIValuesResponseAction.'
                )
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: APIValuesResponseAction')
                return True
            
            # For Phase 2: If DelegateToExistingAgentAction is meant to trigger a step in *this* controller (e.g. to note it down)
            # if isinstance(event, DelegateToExistingAgentAction) and event.target_agent_name != self.agent.name: return True
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: Action but no matching conditions')
            return False
        if isinstance(event, Observation):
            if self.get_agent_state() == AgentState.AWAITING_USER_INPUT:
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: awaiting user input')
                return False

            if isinstance(event, AgentDelegateObservation):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: AgentDelegateObservation')
                return True  # Result from original sub-delegate
            # For Phase 2: InterAgentDelegateObservation would trigger a step in the original delegator
            if (
                isinstance(event, InterAgentDelegateObservation)
                and event.original_delegator_agent_name == self.agent.name
            ):
                logger.info(
                    f'🔍 DELEGATION_DEBUG: should_step TRUE for InterAgentDelegateObservation. '
                    f'Agent {self.agent.name} receiving result from {event.delegated_agent_name}'
                )
                return True
            if (
                isinstance(event, NullObservation)
                and event.cause is not None
                and event.cause > 0
            ):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: NullObservation with cause')
                return True
            if isinstance(event, (AgentStateChangedObservation, NullObservation)):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: AgentStateChangedObservation or NullObservation without cause')
                return False
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: other Observation type')
            return True
        logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: unknown event type')
        return False

    # Modified signature
    def on_event(self, event: Event, originating_stream: 'EventStreamType') -> None:
        # Add at the very beginning:
        logger.info(
            f'🔍 DELEGATION_DEBUG: Controller {self.id} on_event callback. '
            f'Event type: {type(event).__name__}, Event ID: {event.id}, '
            f'Has delegate controller: {self.delegate_controller is not None}'
        )

        # This is the callback for this controller's OWN event stream.
        # originating_stream will be self.event_stream here.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) received event (id={event.id}, type={type(event).__name__}) from its stream {originating_stream.agent_name}")

        # Handle original sub-delegation first
        if self.delegate_controller is not None:
            delegate_state = self.delegate_controller.get_agent_state()
            if delegate_state not in (
                AgentState.FINISHED,
                AgentState.ERROR,
                AgentState.REJECTED,
            ):
                # Pass this controller's stream as the originating_stream for the delegate, as its events are part of this flow
                asyncio.get_event_loop().run_until_complete(
                    self.delegate_controller._on_event(event, self.event_stream)
                )
                return
            else:
                asyncio.get_event_loop().run_until_complete(self.end_delegate())
                # After ending a delegate, the parent might need to react to the AgentDelegateObservation.
                # The _on_event call below will handle this if `event` was that observation.

        # Process event for this controller
        asyncio.get_event_loop().run_until_complete(
            self._on_event(event, originating_stream)
        )

    # Modified signature
    async def _on_event(
        self, event: Event, originating_stream: 'EventStreamType'
    ) -> None:
        self._verify_plan_action_state(f"_on_event start for event {type(event).__name__}")
        # Add after the hidden check:
        logger.info(
            f'🔍 DELEGATION_DEBUG: _on_event for {self.agent.name}. '
            f'Event type: {type(event).__name__}, Event ID: {event.id}, '
            f'Source: {getattr(event, "source", "unknown")}'
        )
        logger.info(f"🔍plan_debugging: _on_event received {type(event).__name__}, hidden={getattr(event, 'hidden', False)}")
        # Here, originating_stream is expected to be self.event_stream because this controller
        # is only subscribed to its own stream.
        if hasattr(event, 'hidden') and event.hidden:
            return
        await asyncio.sleep(0.01)

        # if the event is not filtered out, add it to the history
        if not any(isinstance(event, filter_type) for filter_type in self.filter_out):
            self.state.history.append(event)

        if isinstance(event, Action):
            await self._handle_action(
                event, originating_stream
            )  # Pass originating_stream
        elif isinstance(event, Observation):
            await self._handle_observation(
                event, originating_stream
            )  # Pass originating_stream

        # should_step also needs originating_stream for context
        if self.should_step(event, originating_stream):
            self.step()

    # Modified signature
    async def _handle_action(
        self, action: Action, originating_stream: "EventStreamType"
    ) -> None:
        logger.info(
            f"🔍plan_debugging: _handle_action called for {self.agent.name}. "
            f"Action type: {type(action).__name__}, Action ID: {action.id}"
        )
        # originating_stream is this controller's own stream.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) handling action: {type(action).__name__} from stream {originating_stream.agent_name}")

        if isinstance(action, ChangeAgentStateAction):
            await self.set_agent_state_to(action.agent_state)

        elif isinstance(action, MessageAction):
            await self._handle_message_action(action, originating_stream)

        elif isinstance(action, AgentDelegateAction):  # Original sub-delegation
            await self.start_delegate(action)  # This uses self.event_stream for the sub-delegate
            # If the sub-delegate needs to send a task, it should be to self.event_stream (parent's stream)
            if self.delegate_controller and "task" in action.inputs:
                self.event_stream.add_event(
                    MessageAction(content="TASK: " + action.inputs["task"]),
                    EventSource.USER,
                )
                await self.delegate_controller.set_agent_state_to(AgentState.RUNNING)
            # (Similar for 'command' input if needed)
            return  # Stop further processing by this controller for this tick

        # NEW: Handle PlanAction
        elif isinstance(action, PlanAction):
            logger.info(
                f"🔍plan_debugging: ===== PLANACTION RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Action ID: {action.id}"
                f"\n  Current _pending_plan_action: {self._pending_plan_action.id if self._pending_plan_action else 'None'}"
                f"\n  Setting _pending_plan_action NOW"
            )

            self.log("info", f"Plan action received with {len(action.phases)} phases")
            self._pending_plan_action = action

            # Verify it was set
            logger.info(
                f"🔍plan_debugging: PLANACTION SET VERIFICATION - "
                f"Instance: {self._instance_id}, "
                f"_pending_plan_action is now: {self._pending_plan_action.id if self._pending_plan_action else 'FAILED TO SET!'}"
            )

            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle PlanResponseAction
        elif isinstance(action, PlanResponseAction):
            logger.info(
                f"🔍plan_debugging: ===== PLANRESPONSE RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Response: {action.response_type}"
                f"\n  Current _pending_plan_action: {self._pending_plan_action.id if self._pending_plan_action else 'None'}"
            )

            if not self._pending_plan_action:
                logger.error(
                    f"🔍plan_debugging: !!!!! CRITICAL ERROR !!!!!"
                    f"\n  No pending plan action found!"
                    f"\n  Controller Instance: {self._instance_id}"
                    f"\n  Controller ID: {self.id}"
                    f"\n  This means the controller was reinitialized between PlanAction and PlanResponseAction!"
                )
            else:
                logger.info(
                    f"🔍plan_debugging: SUCCESS - Found pending plan action {self._pending_plan_action.id}"
                )

            self.log("info", f"Plan response received: {action.response_type}")
            self._pending_plan_action = None

            if action.response_type == "confirmed":
                self.log("info", "Plan confirmed by user, resuming execution")
                logger.info(
                    "🔍plan_debugging: Plan confirmed. Setting agent state to RUNNING."
                )
            elif action.response_type == "rejected":
                self.log(
                    "info", f"Plan rejected by user with feedback: {action.feedback}"
                )
                logger.info(
                    f"🔍plan_debugging: Plan rejected. Feedback: {action.feedback}. Setting agent state to RUNNING."
                )

            await self.set_agent_state_to(AgentState.RUNNING)
            # DON'T convert to MessageAction – let ConversationMemory handle it
            return

        elif isinstance(action, AppIsRunning):
            await self._handle_app_is_running_action(action)
            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle APIValuesRequestAction  
        elif isinstance(action, APIValuesRequestAction):
            logger.info(
                f"🔍api_values_debugging: ===== API VALUES REQUEST RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Action ID: {action.id}"
                f"\n  Required values: {action.required_values}"
                f"\n  Setting _pending_api_values_action NOW"
            )

            self.log("info", f"API values request received for {len(action.required_values)} values")
            self._pending_api_values_action = action

            # Verify it was set
            logger.info(
                f"🔍api_values_debugging: API VALUES REQUEST SET VERIFICATION - "
                f"Instance: {self._instance_id}, "
                f"_pending_api_values_action is now: {self._pending_api_values_action.id if self._pending_api_values_action else 'FAILED TO SET!'}"
            )

            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle APIValuesResponseAction
        elif isinstance(action, APIValuesResponseAction):
            logger.info(
                f"🔍api_values_debugging: ===== API VALUES RESPONSE RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Values provided: {list(action.values.keys())}"
                f"\n  Current _pending_api_values_action: {self._pending_api_values_action.id if self._pending_api_values_action else 'None'}"
            )

            if not self._pending_api_values_action:
                logger.error(
                    f"🔍api_values_debugging: !!!!! CRITICAL ERROR !!!!!"
                    f"\n  No pending API values action found!"
                    f"\n  Controller Instance: {self._instance_id}"
                    f"\n  Controller ID: {self.id}"
                    f"\n  This means the controller was reinitialized between APIValuesRequestAction and APIValuesResponseAction!"
                )
            else:
                logger.info(
                    f"🔍api_values_debugging: SUCCESS - Found pending API values action {self._pending_api_values_action.id}"
                )

            self.log("info", f"API values response received with {len(action.values)} values")
            self._pending_api_values_action = None

            self.log("info", "API values provided by user, resuming execution")
            logger.info(
                "🔍api_values_debugging: API values received. Setting agent state to RUNNING."
            )

            await self.set_agent_state_to(AgentState.RUNNING)
            # DON'T convert to MessageAction – let ConversationMemory handle it
            return
        
        # ──────────────────────────────────────────────
        # PHASE 2: Handle DelegateToExistingAgentAction
        # ──────────────────────────────────────────────
        elif isinstance(action, DelegateToExistingAgentAction):
            target_agent_name = action.target_agent_name
            task_input_for_target = action.task_input or {}  # Ensure dict

            logger.info(
                f"🔍 DELEGATION_DEBUG: Agent {self.agent.name} initiating delegation to {target_agent_name}. "
                f"Task input: {task_input_for_target}. Available streams: {list(self.other_agent_streams.keys())}"
            )

            self.log(
                "info",
                f"Attempting to delegate task to existing agent: {target_agent_name} with input: {task_input_for_target}",
            )
            self._waiting_on_delegate = True
            logger.info(
                f"🔍 DELEGATION_DEBUG: Set _waiting_on_delegate=True for agent {self.agent.name}"
            )

            # ───── lazy-init hook ─────
            target_stream = self.other_agent_streams.get(target_agent_name)
            logger.info(
                f"🔍 DELEGATION_DEBUG: Initial target stream lookup for {target_agent_name}: "
                f"{'Found' if target_stream else 'Not found'}. Has session: {hasattr(self, 'session')}, "
                f"Session is None: {getattr(self, 'session', None) is None}"
            )

            if target_stream is None:
                if hasattr(self, "session") and self.session is not None:
                    logger.info(f"🔍 DELEGATION_DEBUG: Attempting lazy initialization of {target_agent_name}")
                    try:
                        # Ensure the Executor (or other target) is spun up on demand
                        self.session.ensure_executor()
                        target_stream = self.other_agent_streams.get(target_agent_name)
                        logger.info(
                            f"🔍 DELEGATION_DEBUG: After lazy init, target stream for {target_agent_name}: "
                            f"{'Found' if target_stream else 'Still not found'}"
                        )
                    except Exception as e:
                        logger.error(f"🔍 DELEGATION_DEBUG: Failed to lazy-init Executor: {e}", exc_info=True)
                else:
                    logger.warning(
                        f"🔍 DELEGATION_DEBUG: Cannot lazy-init {target_agent_name} - "
                        f"session not available on controller"
                    )

            if target_stream:
                logger.info(
                    f"🔍 DELEGATION_DEBUG: Found target stream for {target_agent_name}: {target_stream.agent_name}"
                )

                # Construct a message for the target agent
                task_description = task_input_for_target.get(
                    "task", str(task_input_for_target)
                )

                # Serialize payload for inter-agent message
                inter_agent_task_payload = {
                    "original_delegator_agent_name": self.agent.name,
                    "task_details": task_input_for_target,
                }
                try:
                    content_for_target = (
                        f"{INTER_AGENT_TASK_PREFIX}{json.dumps(inter_agent_task_payload)}"
                    )
                    logger.info(
                        f"🔍 DELEGATION_DEBUG: Created delegation message content: {content_for_target[:200]}..."
                    )
                except TypeError as e:
                    logger.error(
                        f"🔍 DELEGATION_DEBUG: Failed to serialize task_input for delegation: {e}. "
                        f"Input: {task_input_for_target}"
                    )
                    self.log(
                        "error",
                        f"Failed to serialize task_input for delegation: {e}. Input: {task_input_for_target}",
                    )
                    self.event_stream.add_event(
                        ErrorObservation(
                            content=f"Failed to serialize task for {target_agent_name}: {e}"
                        ),
                        EventSource.AGENT,
                    )
                    return

                delegated_task_action = MessageAction(content=content_for_target)
                target_stream.add_event(
                    delegated_task_action, EventSource.USER
                )  # Source is USER to mimic a user prompt

                logger.info(
                    f"🔍 DELEGATION_DEBUG: Task message sent to {target_agent_name} stream ({target_stream.agent_name}). "
                    f"Event added with source: {EventSource.USER}"
                )
                self.log(
                    "info",
                    f"Task message sent to {target_agent_name}'s stream ({target_stream.agent_name}).",
                )

                # Log a thought/observation in the current agent's stream
                think_content = (
                    f"Delegated task to {target_agent_name}. Details: "
                    f"{task_description[:100]}{'...' if len(task_description) > 100 else ''}"
                )
                think_obs = AgentThinkObservation(content=think_content)
                think_obs._cause = action.id
                self.event_stream.add_event(think_obs, EventSource.AGENT)

            else:
                error_msg = (
                    f"Target agent '{target_agent_name}' not found or its event stream is not available for delegation."
                )
                logger.error(
                    f"🔍 DELEGATION_DEBUG: {error_msg}. "
                    f"Available streams: {list(self.other_agent_streams.keys())}"
                )
                self.log("error", error_msg)
                err_obs = ErrorObservation(content=error_msg)
                err_obs._cause = action.id
                self.event_stream.add_event(err_obs, EventSource.AGENT)
            return

        elif isinstance(action, AgentFinishAction):
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} executing AgentFinishAction. '
                f'Delegated by: {self.state.delegated_by_agent_name}, '
                f'Outputs: {action.outputs}'
            )

            # Check if this agent was working on a task delegated by another top-level agent
            if self.state.delegated_by_agent_name:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} finishing an inter-agent delegated task from {self.state.delegated_by_agent_name}.'
                )

                self.log(
                    'info',
                    f'Agent {self.agent.name} finishing an inter-agent delegated task from {self.state.delegated_by_agent_name}.',
                )
                original_delegator_stream = self.other_agent_streams.get(
                    self.state.delegated_by_agent_name
                )

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Looking for stream for delegator {self.state.delegated_by_agent_name}. '
                    f'Found: {original_delegator_stream is not None}. '
                    f'Available streams: {list(self.other_agent_streams.keys())}'
                )

                if original_delegator_stream:
                    inter_agent_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs or {},
                        content=f'Task completed by {self.agent.name}. {action.outputs.get("content", "")}',
                    )
                    inter_agent_obs._cause = action.id  # Link to the FinishAction

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Created InterAgentDelegateObservation from {self.agent.name} to {self.state.delegated_by_agent_name}. '
                        f'Content: {inter_agent_obs.content}'
                    )

                    original_delegator_stream.add_event(
                        inter_agent_obs, EventSource.AGENT
                    )

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Successfully sent InterAgentDelegateObservation to {self.state.delegated_by_agent_name} stream ({original_delegator_stream.agent_name})'
                    )

                    self.log(
                        'info',
                        f"Sent InterAgentDelegateObservation to {self.state.delegated_by_agent_name}'s stream.",
                    )
                else:
                    logger.error(
                        f'🔍 DELEGATION_DEBUG: Could not find stream for original delegator {self.state.delegated_by_agent_name} to send results. '
                        f'Available streams: {list(self.other_agent_streams.keys())}'
                    )
                    self.log(
                        'error',
                        f'Could not find stream for original delegator {self.state.delegated_by_agent_name} to send results.',
                    )

                # Reset the delegation marker for this agent's state
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Resetting delegated_by_agent_name for {self.agent.name} (was: {self.state.delegated_by_agent_name})'
                )
                self.state.delegated_by_agent_name = None

            # Proceed with normal finish for this agent's controller
            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.FINISHED)
        elif isinstance(action, AgentRejectAction):
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} executing AgentRejectAction. '
                f'Delegated by: {self.state.delegated_by_agent_name}, '
                f'Outputs: {action.outputs}'
            )

            # Similar logic for rejection if it was an inter-agent task
            if self.state.delegated_by_agent_name:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} rejecting an inter-agent delegated task from {self.state.delegated_by_agent_name}.'
                )

                self.log(
                    'info',
                    f'Agent {self.agent.name} rejecting an inter-agent delegated task from {self.state.delegated_by_agent_name}.',
                )
                original_delegator_stream = self.other_agent_streams.get(
                    self.state.delegated_by_agent_name
                )
                if original_delegator_stream:
                    # Create a specific observation or use ErrorObservation for rejection feedback
                    rejection_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs
                        or {'error': 'Task rejected by delegate'},
                        content=f"Task rejected by {self.agent.name}. Reason: {action.outputs.get('reason', 'No specific reason given.')}",
                    )
                    rejection_obs._cause = action.id
                    original_delegator_stream.add_event(
                        rejection_obs, EventSource.AGENT
                    )

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Sent rejection (as InterAgentDelegateObservation) to {self.state.delegated_by_agent_name} stream'
                    )

                    self.log(
                        'info',
                        f"Sent rejection (as InterAgentDelegateObservation) to {self.state.delegated_by_agent_name}'s stream.",
                    )
                self.state.delegated_by_agent_name = None

            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.REJECTED)

    # Modified signature
    async def _handle_observation(
        self, observation: Observation, originating_stream: 'EventStreamType'
    ) -> None:
        # Add at the beginning:
        logger.info(
            f'🔍 DELEGATION_DEBUG: _handle_observation for {self.agent.name}. '
            f'Observation type: {type(observation).__name__}, '
            f'Cause: {getattr(observation, "cause", None)}, '
            f'Has pending action: {self._pending_action is not None}'
        )

        # originating_stream is this controller's own stream.
        obs_to_print = copy.deepcopy(observation)
        # Ensure agent and llm config are available before trying to access max_message_chars
        if (
            self.agent
            and self.agent.llm
            and self.agent.llm.config
            and len(obs_to_print.content) > self.agent.llm.config.max_message_chars
        ):
            obs_to_print.content = truncate_content(
                obs_to_print.content, self.agent.llm.config.max_message_chars
            )
        # Use info level if LOG_ALL_EVENTS is set
        log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
        self.log(log_level, str(obs_to_print), extra={'msg_type': 'OBSERVATION'})

        if observation.llm_metrics:
            self.agent.llm.metrics.merge(observation.llm_metrics)

        # this happens for runnable actions and microagent actions
        if self._pending_action and self._pending_action.id == observation.cause:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Observation matches pending action for {self.agent.name}. '
                f'Pending action type: {type(self._pending_action).__name__}, '
                f'Agent state: {self.state.agent_state}'
            )
            if self.state.agent_state == AgentState.AWAITING_USER_CONFIRMATION:
                return
            self._pending_action = None
            logger.info(f'🔍 DELEGATION_DEBUG: Cleared pending action for {self.agent.name}')
            if self.state.agent_state == AgentState.USER_CONFIRMED:
                await self.set_agent_state_to(AgentState.RUNNING)
            if self.state.agent_state == AgentState.USER_REJECTED:
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return
        elif isinstance(observation, ErrorObservation):
            if self.state.agent_state == AgentState.ERROR:
                self.state.metrics.merge(self.state.local_metrics)

        # PHASE 2: Handle InterAgentDelegateObservation if this controller was the original delegator
        elif isinstance(observation, InterAgentDelegateObservation):
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} received InterAgentDelegateObservation. '
                f'Original delegator: {observation.original_delegator_agent_name}, '
                f'Delegated agent: {observation.delegated_agent_name}, '
                f'Is for this agent: {observation.original_delegator_agent_name == self.agent.name}, '
                f'Current waiting_on_delegate: {self._waiting_on_delegate}'
            )

            # This controller (e.g., Planner) is receiving a result from an agent it delegated to (e.g., Executor)
            if observation.original_delegator_agent_name == self.agent.name:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} processing delegation result from {observation.delegated_agent_name}. '
                    f'Outputs: {observation.outputs}, Current state: {self.get_agent_state()}'
                )

                self.log(
                    'info',
                    f'Received InterAgentDelegateObservation from {observation.delegated_agent_name}. Outputs: {observation.outputs}',
                )
                # The observation is already in history via _on_event.
                # The Planner agent will see this in its next step.
                # Ensure Planner is in a state to process this.
                self._waiting_on_delegate = False

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Set _waiting_on_delegate=False for agent {self.agent.name}'
                )

                if self.get_agent_state() != AgentState.RUNNING:
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Setting agent {self.agent.name} state to RUNNING after receiving delegation result'
                    )
                    await self.set_agent_state_to(AgentState.RUNNING)
                else:
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} already in RUNNING state after receiving delegation result'
                    )
            else:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: InterAgentDelegateObservation not for this agent ({self.agent.name}). '
                    f'It\'s for {observation.original_delegator_agent_name}'
                )
            # else: This observation is for some other delegator, this controller instance ignores it.
            # This should not happen if events are correctly routed only to the relevant controller's on_event.

    # Modified signature
    async def _handle_message_action(
        self, action: MessageAction, originating_stream: 'EventStreamType'
    ) -> None:
        # First, check if this is an inter-agent task, regardless of source
        is_delegated_task = (
            action.content and action.content.startswith(INTER_AGENT_TASK_PREFIX)
        )
        recall_query = action.content

        if is_delegated_task:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} received inter-agent task message: {action.content[:200]}...'
            )

            self.log('info', f'Received an inter-agent task: {action.content}')
            try:
                payload_str = action.content[len(INTER_AGENT_TASK_PREFIX) :]
                payload = json.loads(payload_str)
                original_delegator = payload.get('original_delegator_agent_name')
                task_details = payload.get('task_details')

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Parsed delegation payload. Delegator: {original_delegator}, '
                    f'Task details: {task_details}, Current delegated_by: {self.state.delegated_by_agent_name}'
                )

                if original_delegator and task_details:
                    self.state.delegated_by_agent_name = original_delegator

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Set delegated_by_agent_name={original_delegator} for agent {self.agent.name}'
                    )

                    # Extract a better query for the recall action
                    recall_query = task_details.get('task', action.content)
                    self.log(
                        'info',
                        f'Task delegated from {original_delegator}. Details: {task_details}. Setting agent to RUNNING.',
                    )
                    self.event_stream.add_event(
                        AgentThinkObservation(
                            content=f'Received delegated task from {original_delegator}. Task: {str(task_details)[:100]}...'
                        ),
                        EventSource.AGENT,
                    )
                    if self.get_agent_state() != AgentState.RUNNING:
                        logger.info(
                            f'🔍 DELEGATION_DEBUG: Setting delegated agent {self.agent.name} to RUNNING state'
                        )
                        await self.set_agent_state_to(AgentState.RUNNING)

                    else:
                        logger.info(
                            f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} already in RUNNING state after receiving delegation'
                        )
                else:
                    logger.error(
                        f'🔍 DELEGATION_DEBUG: Malformed inter-agent task payload: {payload_str}'
                    )
                    self.log('error', f'Malformed inter-agent task payload: {payload_str}')
                    self.event_stream.add_event(
                        ErrorObservation(content='Malformed inter-agent task received.'),
                        EventSource.AGENT,
                    )

            except (json.JSONDecodeError, TypeError) as e:
                logger.error(
                    f'🔍 DELEGATION_DEBUG: Failed to decode JSON from inter-agent task: {action.content}. Error: {e}'
                )
                self.log(
                    'error',
                    f'Failed to decode or process JSON from inter-agent task: {action.content}. Error: {e}',
                )
                self.event_stream.add_event(
                    ErrorObservation(
                        content='Failed to decode or process inter-agent task message.'
                    ),
                    EventSource.AGENT,
                )

        # Second, decide if a recall is needed based on the source
        if action.source == EventSource.USER:
            if action.wait_for_response:
                return  # we're explicitly waiting for the user, no recall

            log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
            self.log(
                log_level,
                str(action),
                extra={'msg_type': 'ACTION', 'event_source': EventSource.USER},
            )

            # Extend max iterations when the user sends a message (only in non-headless mode)
            if self._initial_max_iterations is not None and not self.headless_mode:
                self.state.max_iterations = (
                    self.state.iteration + self._initial_max_iterations
                )
                if self.state.traffic_control_state in (
                    TrafficControlState.THROTTLING,
                    TrafficControlState.PAUSED,
                ):
                    self.state.traffic_control_state = TrafficControlState.NORMAL
                self.log('debug', f'Extended max iterations to {self.state.max_iterations}')

            # Determine recall type
            first_user_msg = self._first_user_message(originating_stream)
            is_first = action.id == first_user_msg.id if first_user_msg else False
            recall_type = (
                RecallType.WORKSPACE_CONTEXT if is_first else RecallType.KNOWLEDGE
            )

            # Trigger recall
            recall_action = RecallAction(query=recall_query, recall_type=recall_type)
            self._pending_action = recall_action

            # Add logging after RecallAction creation:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Created RecallAction for {self.agent.name}. '
                f'Query: {recall_query[:100]}..., '
                f'Recall type: {recall_type}, '
                f'Setting as pending: {self._pending_action is not None}'
            )

            self.event_stream.add_event(recall_action, EventSource.USER)

            if self.get_agent_state() != AgentState.RUNNING:
                await self.set_agent_state_to(AgentState.RUNNING)

        elif action.source == EventSource.AGENT:
            # If it was a delegated task, we already handled it.
            # Now handle regular agent-to-self messages that are NOT delegated tasks.
            if self._waiting_on_delegate and action.wait_for_response:
                action.wait_for_response = False  # ← neutralise the flag

            if not is_delegated_task:
                recall_action = RecallAction(
                    query=action.content, recall_type=RecallType.KNOWLEDGE
                )
                self._pending_action = recall_action

                # Add logging after RecallAction creation:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Created RecallAction for {self.agent.name}. '
                    f'Query: {action.content[:100]}..., '
                    f'Recall type: {RecallType.KNOWLEDGE}, '
                    f'Setting as pending: {self._pending_action is not None}'
                )

                self.event_stream.add_event(recall_action, EventSource.AGENT)

            # Handle wait_for_response for all agent messages
            if action.wait_for_response:
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)

    async def _handle_app_is_running_action(self, action: AppIsRunning) -> None:
        """Handle AppIsRunning action from the agent."""

        if action.app_is_running:
            # App is starting
            if action.port:
                self.log('info', f'Application started on port {action.port}')
                # Note: No observation created to avoid agent loop
            else:
                self.log(
                    'warning', 'AppIsRunning action for start received without port number'
                )
                # Create error observation only for invalid actions
                error_obs = ErrorObservation(
                    content='Application start notification received but no port specified'
                )
                error_obs._cause = action.id
                self.event_stream.add_event(error_obs, EventSource.AGENT)
        else:
            # App is stopping
            port_msg = f'on port {action.port}' if action.port else ''
            self.log('info', f'Application stopped {port_msg}')
            # Note: No observation created to avoid agent loop

    def _reset(self) -> None:
        logger.info(
            f"🔍plan_debugging: CONTROLLER RESET - "
            f"Instance: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Had pending plan: {self._pending_plan_action is not None}"
        )
        # Runnable actions need an Observation
        # make sure there is an Observation with the tool call metadata to be recognized by the agent
        # otherwise the pending action is found in history, but it's incomplete without an obs with tool result
        if self._pending_action and hasattr(self._pending_action, 'tool_call_metadata'):
            # find out if there already is an observation with the same tool call metadata
            found_observation = False
            for event_item in self.state.history:
                if (
                    isinstance(event_item, Observation)
                    and event_item.tool_call_metadata
                    == self._pending_action.tool_call_metadata
                ):
                    found_observation = True
                    break
            # make a new ErrorObservation with the tool call metadata
            if not found_observation:
                obs = ErrorObservation(content='The action has not been executed.')
                obs.tool_call_metadata = self._pending_action.tool_call_metadata
                obs._cause = self._pending_action.id  # type: ignore[attr-defined]
                self.event_stream.add_event(
                    obs, EventSource.AGENT
                )  # Add to its own stream

        # NOTE: RecallActions don't need an ErrorObservation upon reset, as long as they have no tool calls

        # reset the pending action, this will be called when the agent is STOPPED or ERROR
        self._pending_action = None
        self._pending_plan_action = None  # NEW: Reset pending plan action
        self._pending_api_values_action = None  # NEW: Reset pending API values action

        logger.info(
            f"🔍plan_debugging: _reset called for controller {self.id}. "
            f"_pending_plan_action cleared"
        )
        self.agent.reset()
        # Reset inter-agent delegation state upon a full reset for this controller
        logger.info(
            f'🔍 DELEGATION_DEBUG: Resetting agent controller for {self.agent.name}. '
            f'Clearing delegated_by_agent_name (was: {self.state.delegated_by_agent_name}), '
            f'Clearing _waiting_on_delegate (was: {self._waiting_on_delegate})'
        )
        self.state.delegated_by_agent_name = None
        self._waiting_on_delegate = False

    async def set_agent_state_to(self, new_state: AgentState) -> None:
        logger.info(
            f"🔍plan_debugging: set_agent_state_to called for {self.agent.name}. "
            f"Controller ID: {self.id}, Current state: {self.state.agent_state}, "
            f"New state: {new_state}, Has pending plan: {self._pending_plan_action is not None}"
        )
        if new_state == self.state.agent_state:
            return

        logger.info(
            f'🔍 DELEGATION_DEBUG: Setting agent {self.agent.name} state from {self.state.agent_state} to {new_state}. '
            f'Delegated by: {self.state.delegated_by_agent_name}, '
            f'Waiting on delegate: {self._waiting_on_delegate}'
        )

        self.log(
            'info',
            f'Setting agent({self.agent.name}) state from {self.state.agent_state} to {new_state}',
        )

        if new_state in (AgentState.STOPPED, AgentState.ERROR):
            # sync existing metrics BEFORE resetting the agent
            await self.update_state_after_step()
            self.state.metrics.merge(self.state.local_metrics)
            self._reset()
        elif (
            new_state == AgentState.RUNNING
            and self.state.agent_state == AgentState.PAUSED
            and self.state.traffic_control_state == TrafficControlState.THROTTLING
        ):
            # user intends to interrupt traffic control and let the task resume temporarily
            self.state.traffic_control_state = TrafficControlState.PAUSED
            # User has chosen to deliberately continue - lets double the max iterations
            if (
                self.state.iteration is not None
                and self.state.max_iterations is not None
                and self._initial_max_iterations is not None
                and not self.headless_mode
            ):
                if self.state.iteration >= self.state.max_iterations:
                    self.state.max_iterations += self._initial_max_iterations

            if (
                self.state.metrics.accumulated_cost is not None
                and self.max_budget_per_task is not None
                and self._initial_max_budget_per_task is not None
            ):
                if self.state.metrics.accumulated_cost >= self.max_budget_per_task:
                    self.max_budget_per_task += self._initial_max_budget_per_task
        elif self._pending_action is not None and new_state in (
            AgentState.USER_CONFIRMED,
            AgentState.USER_REJECTED,
        ):
            if hasattr(self._pending_action, 'thought'):
                self._pending_action.thought = ''
            confirmation_status = (
                ActionConfirmationStatus.CONFIRMED
                if new_state == AgentState.USER_CONFIRMED
                else ActionConfirmationStatus.REJECTED
            )
            # Ensure confirmation_state attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, 'confirmation_state'):
                self._pending_action.confirmation_state = confirmation_status
            # Ensure _id attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, '_id'):
                self._pending_action._id = None
            self.event_stream.add_event(
                self._pending_action, EventSource.AGENT
            )  # Add to its own stream

        self.state.agent_state = new_state

        # Create observation with reason field if it's an error state
        reason = self.state.last_error if new_state == AgentState.ERROR else ''
        # Add AgentStateChangedObservation to its own stream
        self.event_stream.add_event(
            AgentStateChangedObservation('', self.state.agent_state, reason),
            EventSource.ENVIRONMENT,
        )

    def get_agent_state(self) -> AgentState:
        return self.state.agent_state

    # This is for the original AgentDelegateAction (sub-tasking within the same controller context conceptually)

    async def start_delegate(self, action: AgentDelegateAction) -> None:
        logger.info(
            f'Controller {self.id} ({self.agent.name}) starting SUB-delegate for agent type: {action.agent} with model: {action.model}'
        )
        try:
            agent_cls: Type[Agent] = Agent.get_cls(action.agent)
        except Exception as e:
            logger.error(f'Failed to get agent class for sub-delegate {action.agent}: {e}')
            self.event_stream.add_event(
                ErrorObservation(
                    content=f'Failed to sub-delegate to agent {action.agent}: {e}'
                ),
                EventSource.AGENT,
            )
            return

        try:
            # ========== MODIFIED SECTION: Dynamic LLM Selection ==========
            agent_config = self.agent_configs.get(action.agent, self.agent.config)
            
            # Determine which LLM to use based on the agent and role
            llm_config = None
            llm = None
            
            # Check if we have a specific LLM config for this agent in agent_to_llm_config
            if self.agent_to_llm_config and action.agent in self.agent_to_llm_config:
                llm_config = self.agent_to_llm_config[action.agent]
                logger.info(f"Using agent-specific LLM config for {action.agent}")
            
            # Special handling for Designer and General_Executor roles
            elif action.role == 'designer' and self.agent_to_llm_config:
                # Designer role - check for Designer agent config
                llm_config = self.agent_to_llm_config.get('Designer')
                if llm_config:
                    logger.info(f"Using Designer LLM config for role 'designer'")
            elif action.role == 'General_Executor' and self.agent_to_llm_config:
                # General_Executor role - check for General_Executor agent config
                llm_config = self.agent_to_llm_config.get('General_Executor')
                if llm_config:
                    logger.info(f"Using General_Executor LLM config for role 'General_Executor'")
            
            # If no specific config found or action.model is specified, use the model from action
            if not llm_config and action.model:
                # Try to get the model from shared config (for backward compatibility)
                try:
                    from openhands.server.shared import config as shared_config
                    llm_config = shared_config.get_llm_config(action.model)
                    logger.info(f"Using model '{action.model}' from action for sub-delegate")
                except Exception as e:
                    logger.warning(f"Could not load model '{action.model}' from shared config: {e}")
            
            # Final fallback to default LLM
            if not llm_config:
                if self.agent_to_llm_config:
                    # Use the parent agent's LLM config as fallback
                    parent_agent_name = self.agent.name.replace('Agent', '') + 'Agent'
                    llm_config = self.agent_to_llm_config.get(parent_agent_name)
                
                if not llm_config:
                    # Ultimate fallback
                    logger.warning(f"No LLM config found for sub-delegate {action.agent}, using agent's LLM")
                    llm_config = self.agent.llm.config
            
            # Create LLM instance
            llm = LLM(config=llm_config, retry_listener=self._notify_on_llm_retry)
            
            logger.info(
                f"Sub-delegate {action.agent} will use model: {llm_config.model} "
                f"(provider: {getattr(llm_config, 'custom_llm_provider', 'default')})"
            )
            # ========== END MODIFIED SECTION ==========
            
            # Create the delegate agent instance
            delegate_agent_instance_args = {'llm': llm, 'config': agent_config}
            if action.role:
                try:
                    delegate_agent_instance = agent_cls(
                        **delegate_agent_instance_args, role=action.role
                    )
                except TypeError:
                    logger.warning(
                        f"Agent class {agent_cls.__name__} does not accept 'role'. Creating without it for sub-delegation."
                    )
                    delegate_agent_instance = agent_cls(**delegate_agent_instance_args)
            else:
                delegate_agent_instance = agent_cls(**delegate_agent_instance_args)

            # Sub-delegate state
            delegate_state = State(
                session_id=self.id,  # Sub-delegate shares session_id concept for state file
                agent_name=delegate_agent_instance.name,  # Set agent name for sub-delegate's state
                inputs=action.inputs or {},
                local_iteration=0,
                iteration=self.state.iteration,  # Global iteration continues
                max_iterations=self.state.max_iterations,
                delegate_level=self.state.delegate_level + 1,
                metrics=self.state.metrics,  # Shared global metrics
                # Sub-delegate starts from the current tip of the PARENT'S stream
                start_id=self.event_stream.get_latest_event_id() + 1,
            )

            # Create the sub-delegate controller
            self.delegate_controller = AgentController(
                sid=f"{self.id}-subdelegate-{action.agent.replace('Agent','')}-{delegate_state.delegate_level}",
                agent=delegate_agent_instance,
                event_stream=self.event_stream,  # IMPORTANT: Sub-delegate uses parent's stream
                max_iterations=self.state.max_iterations,
                max_budget_per_task=self.max_budget_per_task,
                agent_to_llm_config=self.agent_to_llm_config,  # Pass along LLM configs
                agent_configs=self.agent_configs,
                initial_state=delegate_state,
                is_delegate=True,  # Mark as a sub-delegate
                headless_mode=self.headless_mode,
                status_callback=self.status_callback,
                other_agent_streams=self.other_agent_streams,
            )
            self.delegate_controller.parent_controller = self  # Link back to parent
            logger.info(
                f'Controller {self.id} successfully created sub-delegate controller: '
                f'{self.delegate_controller.id} for agent {delegate_agent_instance.name} '
                f'using model {llm.config.model}'
            )

        except Exception as e:
            logger.error(
                f'Failed to create sub-delegate agent controller for {action.agent}: {e}',
                exc_info=True,
            )
            self.event_stream.add_event(
                ErrorObservation(
                    content=f'Failed to create sub-delegate for {action.agent}: {e}'
                ),
                EventSource.AGENT,
            )
            self.delegate_controller = None  # Ensure it's None on failure
            
    # For original AgentDelegateAction (sub-tasking)
    async def end_delegate(self) -> None:
        if self.delegate_controller is None:
            logger.warning(
                f'Controller {self.id} ({self.agent.name}) attempted to end sub-delegate, but no sub-delegate exists.'
            )
            return

        delegate_agent_name = (
            self.delegate_controller.agent.name
            if self.delegate_controller.agent
            else 'UnknownSubDelegate'
        )
        delegate_final_state = self.delegate_controller.get_agent_state()
        logger.info(
            f'Controller {self.id} ({self.agent.name}) ending sub-delegate ({delegate_agent_name}) with state: {delegate_final_state}'
        )
        # sync iteration counter
        self.state.iteration = self.delegate_controller.state.iteration
        # graceful close of delegate controller
        try:
            await self.delegate_controller.close(
                set_stop_state=False
            )  # Don't let delegate set its own final STOPPED state, parent controls flow
        except Exception as e:
            logger.error(f'Error closing sub-delegate: {e}')

        obs_content = f'Sub-delegate {delegate_agent_name} finished.'
        delegate_outputs = {}
        if self.delegate_controller.state:  # Check if state exists
            delegate_outputs = self.delegate_controller.state.outputs or {}
            if delegate_outputs:
                obs_content += f' Outputs: {delegate_outputs}'

        # Observation goes to the parent's (this controller's) stream
        obs = AgentDelegateObservation(outputs=delegate_outputs, content=obs_content)
        obs._cause = (
            self.delegate_controller.state.history[-1].id
            if self.delegate_controller.state.history
            else None
        )  # Link to last action of delegate

        # Reset sub-delegate refs *before* processing the observation that might trigger a new step
        self.delegate_controller = None
        # Parent controller processes the observation from the sub-delegate
        await self._on_event(obs, self.event_stream)
        logger.info(
            f'Controller {self.id} ({self.agent.name}) processed sub-delegate completion. Parent can resume.'
        )

    async def _step(self) -> None:
        logger.info(
            f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} entering _step. '
            f'State: {self.get_agent_state()}, '
            f'waiting_on_delegate: {self._waiting_on_delegate}, '
            f'pending_action: {self._pending_action is not None}, '
            f'delegated_by: {self.state.delegated_by_agent_name}'
        )

        logger.info(
            f'🔍plan_debugging: Entering _step. Agent state: {self.get_agent_state()}, waiting_on_delegate: {self._waiting_on_delegate}, pending_action: {self._pending_action is not None}'
        )
        if self.get_agent_state() != AgentState.RUNNING or self._waiting_on_delegate:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} skipping step. '
                f'State: {self.get_agent_state()}, waiting_on_delegate: {self._waiting_on_delegate}'
            )
            return

        if self._pending_action:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} skipping step due to pending action: {type(self._pending_action).__name__}'
            )
            return

        self.log(
            'info',
            f'LEVEL {self.state.delegate_level} LOCAL_STEP {self.state.local_iteration} GLOBAL_STEP {self.state.iteration}',
            extra={'msg_type': 'STEP'},
        )

        stop_step = False
        if self.state.iteration >= self.state.max_iterations:
            stop_step = await self._handle_traffic_control(
                'iteration', self.state.iteration, self.state.max_iterations
            )
        if (
            self.max_budget_per_task is not None
            and self.state.metrics.accumulated_cost > self.max_budget_per_task
        ):
            stop_step = await self._handle_traffic_control(
                'budget',
                self.state.metrics.accumulated_cost,
                self.max_budget_per_task,
            )
        if stop_step:
            logger.warning(f'Agent {self.agent.name} stopping due to traffic control.')
            return

        if self._is_stuck():
            await self._react_to_exception(
                AgentStuckInLoopError(f'Agent {self.agent.name} got stuck in a loop')
            )
            return

        self.update_state_before_step()
        action_from_agent: Action = NullAction()

        if self._replay_manager.should_replay():
            # in replay mode, we don't let the agent to proceed
            # instead, we replay the action from the replay trajectory
            action_from_agent = self._replay_manager.step()
        else:
            try:
                action_from_agent = self.agent.step(self.state)
                if action_from_agent is None:
                    raise LLMNoActionError('No action was returned by agent.step')
                setattr(
                    action_from_agent, '_source', EventSource.AGENT
                )  # Ensure source is set

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} generated action: {type(action_from_agent).__name__}'
                )

            except (
                LLMMalformedActionError,
                LLMNoActionError,
                LLMResponseError,
                FunctionCallValidationError,
                FunctionCallNotExistsError,
            ) as e:
                self.event_stream.add_event(
                    ErrorObservation(content=str(e)),
                    EventSource.AGENT,
                )
                return
            except (ContextWindowExceededError, BadRequestError, OpenAIError) as e:
                # FIXME: this is a hack until a litellm fix is confirmed
                # Check if this is a nested context window error
                # We have to rely on string-matching because LiteLLM doesn't consistently
                # wrap the failure in a ContextWindowExceededError
                error_str = str(e).lower()
                if (
                    'contextwindowexceedederror' in error_str
                    or 'prompt is too long' in error_str
                    or 'input length and `max_tokens` exceed context limit' in error_str
                    or isinstance(e, ContextWindowExceededError)
                ):
                    if (
                        self.agent.config
                        and self.agent.config.enable_history_truncation
                    ):
                        self.event_stream.add_event(
                            CondensationRequestAction(), EventSource.AGENT
                        )
                        return
                    else:
                        raise LLMContextWindowExceedError(
                            message=str(e)
                        )  # Raise with original message
                else:
                    raise e

        if hasattr(action_from_agent, 'runnable') and action_from_agent.runnable:
            if self.state.confirmation_mode and type(action_from_agent) in (
                CmdRunAction,
                IPythonRunCellAction,
            ):
                if hasattr(action_from_agent, 'confirmation_state'):
                    action_from_agent.confirmation_state = (
                        ActionConfirmationStatus.AWAITING_CONFIRMATION
                    )
            self._pending_action = action_from_agent

        if not isinstance(action_from_agent, NullAction):
            if (
                hasattr(action_from_agent, 'confirmation_state')
                and action_from_agent.confirmation_state
                == ActionConfirmationStatus.AWAITING_CONFIRMATION
            ):
                await self.set_agent_state_to(AgentState.AWAITING_USER_CONFIRMATION)

            # Create and log metrics for frontend display
            self._prepare_metrics_for_frontend(action_from_agent)

            # Add detailed logging before adding to event stream
            logger.info(f"🔍plan_debugging: About to add {type(action_from_agent).__name__} to event stream")
            logger.info(f"🔍plan_debugging: Action details - id: {getattr(action_from_agent, 'id', 'None')}, source: {getattr(action_from_agent, '_source', 'None')}")
            if isinstance(action_from_agent, PlanAction):
                logger.info(f"🔍plan_debugging: PlanAction phases: {action_from_agent.phases}")

            self.event_stream.add_event(
                action_from_agent,
                getattr(action_from_agent, '_source', EventSource.AGENT),
            )
            logger.info(f"🔍plan_debugging: Successfully added {type(action_from_agent).__name__} to event stream")

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$LLM_RETRY', f'Retrying LLM request, {retries} / {max_retries}'
            )

    async def _handle_traffic_control(
        self, limit_type: str, current_value: float, max_value: float
    ) -> bool:
        """Handles agent state after hitting the traffic control limit.

        Args:
            limit_type (str): The type of limit that was hit.
            current_value (float): The current value of the limit.
            max_value (float): The maximum value of the limit.
        """
        stop_step = False
        if self.state.traffic_control_state == TrafficControlState.PAUSED:
            self.log('debug', 'Hitting traffic control, temporarily resume upon user request')
            self.state.traffic_control_state = TrafficControlState.NORMAL
        else:
            self.state.traffic_control_state = TrafficControlState.THROTTLING
            current_str, max_str = (
                (str(int(current_value)), str(int(max_value)))
                if limit_type == 'iteration'
                else (f'{current_value:.2f}', f'{max_value:.2f}')
            )
            error_message = f'Agent {self.agent.name} reached maximum {limit_type}. Current: {current_str}, Max: {max_str}.'
            if self.headless_mode:
                error_message += ' (headless mode)'
            await self._react_to_exception(RuntimeError(error_message))
            stop_step = True
        return stop_step

    def get_state(self) -> State:
        """Returns the current running state object.

        Returns:
            State: The current state object.
        """
        return self.state

    def set_initial_state(
        self, state: State | None, max_iterations: int, confirmation_mode: bool = False
    ) -> None:
        """Sets the initial state for the agent, either from the previous session, or from a parent agent, or by creating a new one.

        Args:
            state: The state to initialize with, or None to create a new state.
            max_iterations: The maximum number of iterations allowed for the task.
            confirmation_mode: Whether to enable confirmation mode.
        """
        # state can come from:
        # - the previous session, in which case it has history
        # - from a parent agent, in which case it has no history
        # - None / a new state

        # If state is None, we create a brand new state and still load the event stream so we can restore the history
        if state is None:
            self.state = State(
                session_id=self.id,  # Use controller's unique ID as session_id for its state
                agent_name=self.agent.name,  # Set agent_name here
                inputs={},
                max_iterations=max_iterations,
                confirmation_mode=confirmation_mode,
            )
            self.state.start_id = 0
            self.log(
                'debug',
                f'Created new state for {self.agent.name}. start_id: {self.state.start_id}',
            )
        else:
            self.state = state
            # Ensure agent_name is set, especially if restoring a state from an older version
            if not hasattr(self.state, 'agent_name') or not self.state.agent_name:
                self.state.agent_name = self.agent.name
            if self.state.start_id <= -1:
                self.state.start_id = 0
            self.log(
                'debug',
                f'Restored state for {self.agent.name}. Initializing history from event {self.state.start_id}',
            )

        # Ensure new fields from State are present if loading older pickled state
        if not hasattr(self.state, 'delegated_by_agent_name'):
            self.state.delegated_by_agent_name = None

        # Always load from the event stream to avoid losing history
        self._init_history()

    def get_trajectory(self, include_screenshots: bool = False) -> list[dict]:
        if not self._closed:
            logger.warning(
                f"Getting trajectory for controller {self.id} ({self.agent.name}) that isn't closed. History might be incomplete."
            )
        return [
            event_to_trajectory(event, include_screenshots)
            for event in self.state.history
        ]

    def _init_history(self) -> None:
        """Initializes the agent's history from the event stream.

        The history is a list of events that:
        - Excludes events of types listed in self.filter_out
        - Excludes events with hidden=True attribute
        - For delegate events (between AgentDelegateAction and AgentDelegateObservation):
            - Excludes all events between the action and observation
            - Includes the delegate action and observation themselves

        """
        # define range of events to fetch
        # delegates start with a start_id and initially won't find any events
        # otherwise we're restoring a previous session
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        # Use this controller's specific event_stream
        latest_event_id_on_stream = self.event_stream.get_latest_event_id()
        end_id = (
            self.state.end_id
            if self.state.end_id >= 0
            else latest_event_id_on_stream
        )

        # Additional check: if latest_event_id_on_stream is -1 (empty stream), end_id should reflect that.
        if latest_event_id_on_stream == -1:  # Event.INVALID_ID is -1
            end_id = -1  # Ensure end_id is also -1 for an empty stream

        # sanity check
        if (
            start_id > end_id + 1 and end_id != -1
        ):  # Allow start_id=0, end_id=-1 for empty stream
            self.log(
                'warning',
                f'start_id {start_id} > end_id+1 ({end_id+1}). History will be empty for {self.agent.name}.',
            )
            self.state.history = []
            return

        events: list[Event] = []



        # Only attempt to get events if there are any to get
        if end_id >= start_id:
            events.extend(
                list(
                    self.event_stream.get_events(
                        start_id=start_id,
                        end_id=end_id,
                        reverse=False,
                        filter_out_type=self.filter_out,
                        filter_hidden=True,
                    )
                )
            )

        # Filter out events between original AgentDelegateAction/Observation pairs
        # This logic applies to sub-delegation history within this controller's context.
        delegate_ranges: list[tuple[int, int]] = []
        delegate_action_ids: list[int] = []  # stack of unmatched delegate action IDs

        for evt in events:
            if isinstance(evt, AgentDelegateAction):
                delegate_action_ids.append(evt.id)
            elif isinstance(evt, AgentDelegateObservation) and delegate_action_ids:
                # Match with most recent unmatched delegate action
                delegate_ranges.append((delegate_action_ids.pop(), evt.id))

        if delegate_ranges:
            processed_events: list[Event] = []
            event_idx = 0
            for delegate_start_id, delegate_end_id in sorted(delegate_ranges):
                # Add events before delegate range
                while (
                    event_idx < len(events) and events[event_idx].id < delegate_start_id
                ):
                    processed_events.append(events[event_idx])
                    event_idx += 1
                # Add the delegate action itself
                if event_idx < len(events) and events[event_idx].id == delegate_start_id:
                    processed_events.append(events[event_idx])
                    event_idx += 1
                # Skip events within the delegate range until the observation
                while event_idx < len(events) and events[event_idx].id < delegate_end_id:
                    event_idx += 1
                # Add the delegate observation itself
                if event_idx < len(events) and events[event_idx].id == delegate_end_id:
                    processed_events.append(events[event_idx])
                    event_idx += 1
            # Add any remaining events after last delegate range
            processed_events.extend(events[event_idx:])
            self.state.history = processed_events
        else:
            self.state.history = events

        # If history is not empty, ensure start_id is consistent with the first event in history.
        # This is crucial if truncation or filtering changed the effective start.
        if self.state.history:
            self.state.start_id = self.state.history[0].id
        elif start_id == 0 and end_id == -1:  # Empty stream originally
            self.state.start_id = 0
        # else: start_id remains as is if history is empty due to filtering or non-zero start on empty section

        logger.debug(
            f'History initialized for {self.agent.name} with {len(self.state.history)} events. Effective start_id: {self.state.start_id}'
        )


    def _is_stuck(self) -> bool:
        """Checks if the agent or its delegate is stuck in a loop.

        Returns:
            bool: True if the agent is stuck, False otherwise.
        """
        # check if delegate stuck
        if (
            self.delegate_controller and self.delegate_controller._is_stuck()
        ):
            return True  # Original sub-delegate

        return self._stuck_detector.is_stuck(self.headless_mode)

    def _prepare_metrics_for_frontend(self, action: Action) -> None:
        """Create a minimal metrics object for frontend display and log it.

        To avoid performance issues with long conversations, we only keep:
        - accumulated_cost: The current total cost
        - latest token_usage: Token statistics from the most recent API call

        Args:
            action: The action to attach metrics to
        """
        metrics = Metrics(model_name=self.agent.llm.metrics.model_name)
        metrics.accumulated_cost = self.agent.llm.metrics.accumulated_cost
        if self.agent.llm.metrics.token_usages:
            latest_usage = self.agent.llm.metrics.token_usages[-1]
            metrics.add_token_usage(
                prompt_tokens=latest_usage.prompt_tokens,
                completion_tokens=latest_usage.completion_tokens,
                cache_read_tokens=latest_usage.cache_read_tokens,
                cache_write_tokens=latest_usage.cache_write_tokens,
                response_id=latest_usage.response_id,
            )
        action.llm_metrics = metrics

        # Log the metrics information for frontend display
        log_usage: TokenUsage | None = (
            metrics.token_usages[-1] if metrics.token_usages else None
        )
        self.log(
            'debug',
            f'Action metrics - cost: {metrics.accumulated_cost}, tokens (p/c/cr/cw): '
            f'{log_usage.prompt_tokens if log_usage else 0}/{log_usage.completion_tokens if log_usage else 0}/'
            f'{log_usage.cache_read_tokens if log_usage else 0}/{log_usage.cache_write_tokens if log_usage else 0}',
            extra={'msg_type': 'METRICS'},
        )

    def _log_controller_state(self, context: str = ""):
        """Periodic state logging for debugging"""
        logger.debug(
            f"🔍plan_debugging: STATE CHECK {context} - "
            f"Instance: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Has pending plan: {self._pending_plan_action is not None}, "
            f"Agent state: {self.state.agent_state}"
        )

    def _verify_plan_action_state(self, context: str):
        """Debug method to log current plan action state"""
        logger.info(
            f"🔍plan_debugging: VERIFY STATE at {context} - "
            f"Controller ID: {self.id}, Agent: {self.agent.name}, "
            f"Has pending plan: {self._pending_plan_action is not None}, "
            f"Pending plan ID: {self._pending_plan_action.id if self._pending_plan_action else 'None'}"
        )

    def __repr__(self):
        return f'AgentController(id={self.id}, agent={self.agent.name}, event_stream_agent={self.event_stream.agent_name})'

    def _is_awaiting_observation(self):
        # This logic might need refinement for multi-agent if it looks at global stream state
        # For now, assumes it checks its own stream context
        for event_item in self.event_stream.get_events(
            reverse=True, end_id=self.event_stream.get_latest_event_id()
        ):  # Check its own stream
            if isinstance(event_item, AgentStateChangedObservation):
                return event_item.agent_state == AgentState.RUNNING
        return False

    # Modified to accept stream for context
    def _first_user_message(
        self, stream_to_check: 'EventStreamType'
    ) -> MessageAction | None:
        """Get the first user message for this agent.

        For regular agents, this is the first user message from the beginning (start_id=0).
        For delegate agents, this is.
        ..
        Returns:
            MessageAction | None: The first user message, or None if no user message found
        """
        # This method should ideally check the specific stream associated with this controller
        # The cached message should also be invalidated if the stream context changes, though here it won't.
        # For simplicity, we don't cache here to always get fresh from the given stream.
        # Ensure state.start_id is valid before using it
        current_start_id = self.state.start_id if self.state.start_id >= 0 else 0
        return next(
            (
                e
                for e in stream_to_check.get_events(start_id=current_start_id)
                if isinstance(e, MessageAction) and e.source == EventSource.USER
            ),
            None,
        )
'''

## openhands\server\session\agent_session.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/session/agent_session.py
#  * Action: REPLACE
#  * Changes: [Updated _create_controller to accept and pass other_agent_streams.
#  *           Modified start method to provide other_agent_streams when creating controllers.
#  *           Added lazy initialization for executor controller.
#  *           Updated get_state to aggregate states from both controllers.]
#  */
import asyncio
import time
from logging import LoggerAdapter
from types import MappingProxyType
from typing import Callable, cast, List, Optional, Dict
from copy import deepcopy

from openhands.events.observation import AgentStateChangedObservation
from openhands.controller import AgentController
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig, AppConfig, LLMConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema.agent import AgentState
from openhands.events.action import ChangeAgentStateAction, MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream, EventStreamSubscriber
from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderHandler
from openhands.memory.memory import Memory
from openhands.microagent.microagent import BaseMicroAgent
from openhands.runtime import DockerRuntime
from openhands.runtime.base import Runtime
# from openhands.runtime.impl.remote.remote_runtime import RemoteRuntime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import EXECUTOR, call_sync_from_async
from openhands.utils.shutdown_listener import should_continue

WAIT_TIME_BEFORE_CLOSE = 90
WAIT_TIME_BEFORE_CLOSE_INTERVAL = 5


class AgentSession:
    sid: str
    user_id: str | None
    file_store: FileStore
    
    # Event Streams for different agents
    planner_event_stream: EventStream
    executor_event_stream: EventStream | None
    
    # Controllers for different agents
    planner_controller: Optional[AgentController] = None
    executor_controller: Optional[AgentController] = None
    
    # Shared components
    memory: Optional[Memory] = None
    runtime: Optional[Runtime] = None
    security_analyzer: Optional[SecurityAnalyzer] = None # TODO: How will this interact with multiple streams? For now, primary.

    # Primary stream/controller for some session-level ops (e.g. initial messages, overall state)
    # In this setup, Planner is considered the primary.
    event_stream: EventStream # Alias to planner_event_stream
    controller: Optional[AgentController] = None # Alias to planner_controller

    # Executor agent instance for lazy initialization
    _executor_agent_template: Optional[Agent] = None
    
    # Session configuration for lazy initialization
    max_iterations: int = 0
    agent_to_llm_config: Optional[dict[str, LLMConfig]] = None
    agent_configs: Optional[dict[str, AgentConfig]] = None
    headless_mode: bool = False

    _starting: bool = False
    _started_at: float = 0
    _closed: bool = False
    loop: Optional[asyncio.AbstractEventLoop] = None
    logger: LoggerAdapter
    _status_callback: Optional[Callable]

    def __init__(
        self,
        sid: str,
        user_id: str | None,
        file_store: FileStore,
        status_callback: Optional[Callable] = None,
    ):
        self.sid = sid
        self.user_id = user_id
        self.file_store = file_store
        self._status_callback = status_callback
        
        self.logger = OpenHandsLoggerAdapter(
            extra={'session_id': sid, 'user_id': user_id or 'global'}
        )
        self.logger.info(
            f'🔍plan_debugging: AgentSession.__init__ called. '
            f'SID: {sid}, User ID: {user_id}'
        )
        self._start_count = 0

        self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="KooderAgent")
        
        # 2️⃣ 𝗟𝗮𝘇𝘆 init — Executor is created only on first use
        self.executor_event_stream = None
        self.executor_controller = None
        self._executor_agent_template = None   # keep a template to clone

        # Alias primary stream/controller for convenience and minimal changes to some existing logic
        self.event_stream = self.planner_event_stream 
        # self.controller will be aliased after planner_controller is created in start()

        self.loop = asyncio.get_event_loop() # Get loop in init

    # ────────────────────────────────────────────────────────────────
    # ensure_executor() – safe to call any time, idempotent
    # ────────────────────────────────────────────────────────────────
    def ensure_executor(self) -> None:
        """
        Lazily spin-up the Executor controller and make sure its event stream is
        visible to both the Planner *and* the server-side Session.

        Calling this a second time is a no-op.
        """
        self.logger.info(
            f'🔍plan_debugging: ensure_executor called. '
            f'Executor controller exists: {self.executor_controller is not None}'
        )
        # 0️⃣ Executor already running? – bail out
        if self.executor_controller is not None:
            return

        # 1️⃣ Build a fresh event-stream for the Executor
        self.executor_event_stream = EventStream(
            self.sid, self.file_store, self.user_id, agent_name="ExecutorAgent"
        )

        # 🔥 FIX: Subscribe Memory and Runtime to the new executor stream
        agent_id_suffix = self.executor_event_stream.agent_name
        
        if self.memory:
            # Add to memory's list
            self.memory.event_streams.append(self.executor_event_stream)
            # Subscribe using the same pattern as in Memory.__init__
            callback_id = f"{EventStreamSubscriber.MEMORY.value}-{agent_id_suffix}"
            self.executor_event_stream.subscribe(
                EventStreamSubscriber.MEMORY,
                self.memory.on_event,
                callback_id,
            )
            
        if self.runtime:
            # Add to runtime's list  
            self.runtime.event_streams.append(self.executor_event_stream)
            # Subscribe using the same pattern as in Runtime.__init__
            callback_id = f"{EventStreamSubscriber.RUNTIME.value}-{agent_id_suffix}"
            self.executor_event_stream.subscribe(
                EventStreamSubscriber.RUNTIME,
                self.runtime.on_event,
                callback_id,
            )

        # 2️⃣ Clone the template agent so token counters start at 0
        executor_agent = self._executor_agent_template

        # 3️⃣ Instantiate the controller
        self.executor_controller = AgentController(
            sid=f"{self.sid}-Executor",
            agent=executor_agent,
            event_stream=self.executor_event_stream,
            max_iterations=self.max_iterations,
            agent_to_llm_config=self.agent_to_llm_config,
            agent_configs=self.agent_configs,
            other_agent_streams={"KooderAgent": self.planner_event_stream},  # 🔥 FIX: Add planner stream reference
            headless_mode=self.headless_mode,
            status_callback=self._status_callback,
        )

        # 4️⃣ Let the Planner know the Executor exists
        if self.planner_controller:
            self.planner_controller.other_agent_streams["ExecutorAgent"] = (
                self.executor_event_stream
            )

        # 5️⃣ Cross-references so either controller can call ensure_executor()
        self.executor_controller.session = self
        if self.planner_controller and not hasattr(self.planner_controller, 'session'):
            self.planner_controller.session = self
            self.logger.info(f"🔍 DELEGATION_DEBUG: Updated session reference on planner controller during executor init")

        # 6️⃣ Make *server-side* Session listen to Executor events  🔥
        server_sess = getattr(self, "server_session", None)  # set in session.py
        if server_sess is not None:
            # avoid ValueError if we re-register
            try:
                self.executor_event_stream.subscribe(
                    EventStreamSubscriber.SERVER,
                    server_sess.on_event,
                    f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent",
                )
            except ValueError:
                # already subscribed – ignore
                pass

        # 7️⃣ Immediately emit a LOADING/RUNNING state so idle-cleanup never
        #    mistakes the brand-new Executor for an idle one
        self.executor_event_stream.add_event(
            AgentStateChangedObservation(
                content="Executor initialising…",
                agent_state=AgentState.RUNNING,
                reason="",
            ),
            EventSource.ENVIRONMENT,
        )

    async def start(
        self,
        runtime_name: str,
        config: AppConfig,
        planner_agent: Agent, # Specific agent instance for the planner
        executor_agent: Agent, # Specific agent instance for the executor
        max_iterations: int,
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        max_budget_per_task: Optional[float] = None,
        agent_to_llm_config: Optional[dict[str, LLMConfig]] = None,
        agent_configs: Optional[dict[str, AgentConfig]] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
        initial_message: Optional[MessageAction] = None,
    ):
        self.logger.info(
            f"🔍plan_debugging: AgentSession.start() called. "
            f"SID: {self.sid}, User ID: {self.user_id}, "
            f"Controllers exist - Planner: {self.planner_controller is not None}, "
            f"Executor: {self.executor_controller is not None}, "
            f"Runtime: {self.runtime is not None}"
        )
        self._start_count += 1
        if self._start_count > 1:
            self.logger.error(
                f"🔍plan_debugging: CRITICAL! AgentSession.start() called {self._start_count} times "
                f"for SID {self.sid}. This will cause controller reinitialization!"
            )
        if self.planner_controller or self.executor_controller or self.runtime:
            self.logger.error(
                f"🔍plan_debugging: ERROR! AgentSession.start() called but session already started! "
                f"This could cause controller reinitialization. "
                f"Planner controller ID: {self.planner_controller.id if self.planner_controller else 'None'}"
            )
            raise RuntimeError(
                'Session already started. You need to close this session and start a new one.'
            )

        if self._closed:
            self.logger.warning('Session closed before starting')
            return
        
        self._starting = True
        started_at_wall = time.time()
        started_at_perf = time.perf_counter()
        self._started_at = started_at_wall
        
        # Store configuration for lazy initialization
        self.max_iterations = max_iterations
        self.agent_to_llm_config = agent_to_llm_config
        self.agent_configs = agent_configs
        self.headless_mode = False
        self._executor_agent_template = executor_agent   # keep a template to clone
        
        # self.logger.info(f"🔍kooder_debugging: AgentSession.start() initiated for sid={self.sid}")
        
        finished_planner_setup = False
        runtime_connected = False
        
        # List of event streams for shared components (only planner initially)
        all_event_streams = [self.planner_event_stream]
        # self.logger.info(f"🔍kooder_debugging: Created {len(all_event_streams)} event streams")

        try:
            # Security Analyzer might need to subscribe to multiple streams or a combined one.
            # For now, let's assume it's tied to the primary (planner) stream if it's used.
            # self._create_security_analyzer(config.security.security_analyzer, self.planner_event_stream)

            # Runtime creation timing
            t_runtime_start = time.perf_counter()
            # self.logger.info(f"🔍kooder_debugging: Starting runtime creation...")
            
            # Runtime needs to listen to events from all agents that can issue commands.
            # The `agent` parameter here is for sandbox plugin configuration. Planner's plugins are used.
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                agent=planner_agent, 
                event_streams=all_event_streams, # Pass initial streams
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
            )
            runtime_init_duration = time.perf_counter() - t_runtime_start
            # self.logger.info(f"🔍kooder_debugging: Runtime creation finished in {runtime_init_duration:.3f}s, connected={runtime_connected}")
            self.logger.info(
                '[Performance] Runtime initialization finished in %.3f seconds',
                runtime_init_duration,
            )

            if runtime_connected and self.runtime:
                # Memory creation timing
                t_memory_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Starting memory creation...")
                
                # Memory needs to listen to recall actions from all agents.
                memory_creation_task = self._create_memory(
                    event_streams=all_event_streams, # Pass initial streams
                    selected_repository=selected_repository,
                    repo_directory=selected_repository.split('/')[-1] if selected_repository else None,
                )
                
                # Controller creation timing - only planner initially
                t_controllers_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Starting controller creation...")
                
                # Create Planner Controller only
                # For Phase 1, state restoration is global and applies to Planner.
                planner_initial_state = self._maybe_restore_state()
                
                # Define other_agent_streams for Planner (empty initially, populated when executor is created)
                planner_other_streams = {}
                
                planner_controller_task = call_sync_from_async(
                    self._create_controller,
                    agent=planner_agent,
                    event_stream=self.planner_event_stream, # Planner's own stream
                    confirmation_mode=config.security.confirmation_mode,
                    max_iterations=max_iterations, # Max iterations is per-session for now
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                    initial_state=planner_initial_state, # Planner gets potentially restored state
                    controller_id_suffix="KooderAgent", # Use agent name for suffix
                    other_agent_streams=planner_other_streams # Pass other streams
                )
                                
                # Wait for memory and planner controller only
                t_gather_start = time.perf_counter()
                # self.logger.info(f"🔍kooder_debugging: Waiting for memory and planner controller to complete...")
                
                # Wait for memory and planner controller
                created_memory, created_planner_controller = await asyncio.gather(
                    memory_creation_task,
                    planner_controller_task,
                )
                
                controllers_duration = time.perf_counter() - t_controllers_start
                

                
                self.logger.info(
                    '[Performance] Controllers & Memory ready in %.3f seconds',
                    controllers_duration,
                )

                self.memory = created_memory
                self.planner_controller = created_planner_controller
                self.logger.info(
                    f"🔍plan_debugging: Planner controller assigned. "
                    f"Controller ID: {self.planner_controller.id if self.planner_controller else 'None'}"
                )
                
                # IMPORTANT FIX: Set session reference on planner controller for lazy executor initialization
                if self.planner_controller:
                    self.planner_controller.session = self
                    self.logger.info(f"🔍 DELEGATION_DEBUG: Set session reference on planner controller")
                
                # Alias primary controller
                self.controller = self.planner_controller 
                finished_planner_setup = True

            else: # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.logger.warning(
                    'Runtime did not connect. Controllers and Memory will not be initialized.'
                )

            if not self._closed: # If session not closed during setup
                # Initial message handling
                t_initial_msg_start = time.perf_counter()
                # Initial message and state change go to the primary agent (Planner)
                if initial_message:
                    self.planner_event_stream.add_event(initial_message, EventSource.USER)
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.RUNNING, ''),
                        EventSource.ENVIRONMENT,
                    )
                else:
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.AWAITING_USER_INPUT, ''),
                        EventSource.ENVIRONMENT,
                    )
                
        finally:
            self._starting = False
            total_start_duration = time.perf_counter() - started_at_perf
            success = (
                runtime_connected
                and finished_planner_setup
                and bool(self.memory)
            )
            self.logger.info(
                '[Performance] AgentSession start complete | success=%s | total=%.3f seconds',
                success,
                total_start_duration,
            )

    async def close(self):
        self.logger.info(
            f'🔍plan_debugging: AgentSession.close() called. '
            f'SID: {self.sid}, _closed: {self._closed}, '
            f'_starting: {self._starting}'
        )
        self.logger.warning(f"==> AgentSession.close() called for sid={self.sid}")
        if self._closed:
            return
        self._closed = True
        self.logger.info(f"Closing AgentSession {self.sid}...")

        while self._starting and should_continue():
            self.logger.debug(f'Waiting for AgentSession {self.sid} initialization to finish before closing...')
            await asyncio.sleep(WAIT_TIME_BEFORE_CLOSE_INTERVAL)
            if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE:
                self.logger.error(f'Waited too long for AgentSession {self.sid} initialization to finish.')
                break
        
        # Close event streams
        if self.planner_event_stream:
            self.planner_event_stream.close()
        if self.executor_event_stream:
            self.executor_event_stream.close()

        # Close controllers
        controllers_to_close = {
            "planner_controller": self.planner_controller,
            "executor_controller": self.executor_controller,
        }
        for name, controller_instance in controllers_to_close.items():
            if controller_instance:
                try:
                    end_state = controller_instance.get_state() # This is a State object
                    if end_state:
                         # State saving path needs to be controller-specific if states are separate
                         # For now, using session_id (self.sid) means they might overwrite or use the same file
                         # if not managed carefully. The `agent_name` in State helps differentiate if loaded.
                         # However, AgentSession._maybe_restore_state currently only loads one state file.
                         # This needs to be addressed if separate state persistence per agent is required.
                         # For Phase 2A, let's assume state saving is still primarily for the Planner via self.sid.
                         if name == "planner_controller": # Only save planner's state for now, or make it controller_id specific
                            end_state.save_to_session(self.sid, self.file_store, self.user_id) 
                    await controller_instance.close()
                    self.logger.debug(f"Closed {name} for session {self.sid}")
                except Exception as e:
                    self.logger.error(f"Error closing {name} for session {self.sid}: {e}", exc_info=True)

        if self.runtime:
            await call_sync_from_async(self.runtime.close) # Assuming runtime.close() can be sync
            self.logger.debug(f"Closed runtime for session {self.sid}")


        if self.security_analyzer:
            await self.security_analyzer.close()
            self.logger.debug(f"Closed security_analyzer for session {self.sid}")
        
        self.logger.info(f"AgentSession {self.sid} closed.")

    def _create_security_analyzer(self, security_analyzer_name: Optional[str], event_stream_for_analyzer: EventStream):
        # Associates security analyzer with a specific stream (e.g., primary/planner)
        if security_analyzer_name:
            self.logger.debug(f'Using security analyzer: {security_analyzer_name} on stream for {event_stream_for_analyzer.agent_name}')
            self.security_analyzer = options.SecurityAnalyzers.get(
                security_analyzer_name, SecurityAnalyzer
            )(event_stream_for_analyzer) # Pass the specific stream

    async def _create_runtime(
        self,
        runtime_name: str,
        config: AppConfig,
        agent: Agent, # Agent for plugin configuration
        event_streams: List[EventStream], # List of streams for runtime to subscribe to
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
    ) -> bool:
        if self.runtime:
            raise RuntimeError('Runtime already created')

        provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({}))
        )
        env_vars = await provider_handler.get_env_vars(expose_secrets=True)
        
        # Runtime is initialized with ALL event_streams it needs to listen to
        self.runtime = DockerRuntime( # Assuming DockerRuntime, adjust if other types
            config=config,
            event_streams=event_streams, 
            user_id=self.user_id,
            sid=self.sid,
            plugins=agent.sandbox_plugins, # Plugins from one representative agent (e.g., Planner)
            status_callback=self._status_callback,
            headless_mode=False, 
            attach_to_existing=False,
            env_vars=env_vars,
        )
        
        try:
            await self.runtime.connect()
        except AgentRuntimeUnavailableError as e:
            self.logger.error(f'Runtime initialization failed: {e}')
            if self._status_callback:
                self._status_callback('error', 'STATUS$ERROR_RUNTIME_DISCONNECTED', str(e))
            return False

        if selected_repository and git_provider_tokens:
            await call_sync_from_async(
                self.runtime.clone_repo, git_provider_tokens, selected_repository, selected_branch
            )
            await call_sync_from_async(self.runtime.maybe_run_setup_script)
        return True

    def _create_controller(
        self,
        agent: Agent, 
        event_stream: EventStream, # Specific event stream for this controller
        confirmation_mode: bool,
        max_iterations: int,
        max_budget_per_task: Optional[float],
        agent_to_llm_config: Optional[dict[str, LLMConfig]],
        agent_configs: Optional[dict[str, AgentConfig]],
        initial_state: Optional[State], # Can be None for fresh state
        controller_id_suffix: str = "", # To make controller SID unique if needed for logging/tracking
        other_agent_streams: Optional[Dict[str, EventStream]] = None # New parameter
    ) -> AgentController:
        self.logger.info(
            f"🔍plan_debugging: _create_controller called. "
            f"Agent: {agent.name}, Controller ID suffix: {controller_id_suffix}, "
            f"Event stream agent: {event_stream.agent_name}, "
            f"Initial state exists: {initial_state is not None}"
        )
        if not self.runtime: # Ensure runtime is up
            raise RuntimeError('Runtime must be initialized before agent controllers')

        # Construct a unique ID for this controller instance, e.g., "session123-KooderAgent"
        # This sid is passed to AgentController and can be used for its State's session_id if states are per-controller.
        controller_instance_id = f"{self.sid}-{controller_id_suffix}" 

        # Controller is initialized with ITS OWN agent-specific event_stream
        controller = AgentController(
            sid=controller_instance_id, # Pass unique ID for this controller 
            agent=agent,
            event_stream=event_stream, 
            max_iterations=max_iterations,
            max_budget_per_task=max_budget_per_task,
            agent_to_llm_config=agent_to_llm_config,
            agent_configs=agent_configs,
            confirmation_mode=confirmation_mode,
            headless_mode=False, 
            status_callback=self._status_callback,
            initial_state=initial_state, # Use provided initial state
            other_agent_streams=other_agent_streams or {} # Pass other streams here
        )
        
        self.logger.info(
            f"🔍plan_debugging: Created controller {controller.id} for agent {agent.name}. "
            f"Event stream: {event_stream.agent_name}"
        )
        self.logger.info(f"Created controller ({controller_instance_id}) for agent: {agent.name} using its event stream (agent: {event_stream.agent_name})")
        return controller

    async def _create_memory(
        self, 
        event_streams: List[EventStream], # List of streams for memory to subscribe to
        selected_repository: Optional[str], 
        repo_directory: Optional[str]
    ) -> Memory:
        # Memory is initialized with ALL event_streams it needs to listen to
        memory = Memory(
            event_streams=event_streams, 
            sid=self.sid, # Memory is session-global for now
            status_callback=self._status_callback,
        )

        if self.runtime:
            memory.set_runtime_info(self.runtime)
            microagents: list[BaseMicroAgent] = await call_sync_from_async(
                self.runtime.get_microagents_from_selected_repo, selected_repository
            )
            memory.load_user_workspace_microagents(microagents)
            if selected_repository and repo_directory:
                memory.set_repository_info(selected_repository, repo_directory)
        
        stream_names = [s.agent_name for s in event_streams if s.agent_name]
        self.logger.info(f"Created memory instance listening to event streams for agents: {stream_names}")
        return memory

    def _maybe_restore_state(self) -> Optional[State]:
        restored_state = None
        try:
            # For Phase 2A, this still loads a single session-global state file.
            # This state is intended for the Planner. Executor starts fresh.
            # If agent-specific state files are needed, this logic (and State.restore_from_session pathing)
            # would need to use a controller-specific ID.
            restored_state = State.restore_from_session(self.sid, self.file_store, self.user_id)
            if restored_state:
                self.logger.info(f'Restored global state from session: {self.sid}. This will be used for KooderAgent.')
        except FileNotFoundError:
             self.logger.info(f'No global state file found for session {self.sid}. KooderAgent will start with a fresh state.')
        except Exception as e:
            # It's normal for state to not be found on first run.
            # Check primary stream (Planner's) for existing events to decide if warning is needed.
            if self.planner_event_stream.get_latest_event_id() > -1:
                self.logger.warning(f'Global state could not be restored for session {self.sid}: {e}', exc_info=True)
            else:
                self.logger.debug(f'No prior events in Planner\'s stream, no global state to restore for session {self.sid}.')
        return restored_state

    def _verify_session_state(self, context: str):
        """Debug method to log current session state"""
        self.logger.info(
            f"🔍plan_debugging: VERIFY SESSION STATE at {context} - "
            f"SID: {self.sid}, Start count: {getattr(self, '_start_count', 0)}, "
            f"Planner controller: {self.planner_controller.id if self.planner_controller else 'None'}, "
            f"Executor controller: {self.executor_controller.id if self.executor_controller else 'None'}"
        )

    def get_state(self) -> Optional[AgentState]:
        # Aggregate Planner + Executor so the session is RUNNING if
        # *either* controller is still busy.
        states: list[AgentState] = []
        if self.planner_controller and self.planner_controller.state:
            states.append(self.planner_controller.state.agent_state)
        if self.executor_controller and self.executor_controller.state:
            states.append(self.executor_controller.state.agent_state)

        if not states:
            return AgentState.LOADING
        if AgentState.ERROR in states:
            return AgentState.ERROR
        if AgentState.RUNNING in states or AgentState.LOADING in states:
            return AgentState.RUNNING
        return states[0]          # both FINISHED / STOPPED

    def is_closed(self) -> bool:
        return self._closed
'''

## openhands\server\session\session.py:-
'''
import asyncio
import time
from copy import deepcopy
from logging import LoggerAdapter

import socketio

from openhands.controller.agent import Agent
from openhands.core.config import AppConfig, LLMConfig
from openhands.core.config.condenser_config import (
    BrowserOutputCondenserConfig,
    CondenserPipelineConfig,
    ConversationWindowCondenserConfig,
    LLMSummarizingCondenserConfig,
)
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema import AgentState
from openhands.events.action import MessageAction, NullAction
from openhands.events.event import Event, EventSource
from openhands.events.observation import (
    AgentStateChangedObservation,
    CmdOutputObservation,
    NullObservation,
)
from openhands.events.observation.error import ErrorObservation
from openhands.events.serialization import event_from_dict, event_to_dict
from openhands.events.stream import EventStreamSubscriber, EventStream
from openhands.llm.llm import LLM
from openhands.server.session.agent_session import AgentSession
from openhands.server.session.conversation_init_data import ConversationInitData
from openhands.server.settings import Settings
from openhands.storage.files import FileStore
from openhands.core.logger import openhands_logger as logger
from openhands.events.action.api_values import APIValuesResponseAction
from openhands.events.action.plan import PlanResponseAction
from openhands.server.llm_factory import LLMFactory

ROOM_KEY = 'room:{sid}'


class Session:
    sid: str
    sio: socketio.AsyncServer | None
    last_active_ts: int = 0
    is_alive: bool = True
    agent_session: AgentSession
    loop: asyncio.AbstractEventLoop
    config: AppConfig
    file_store: FileStore
    user_id: str | None
    logger: LoggerAdapter

    def __init__(
        self,
        sid: str,
        config: AppConfig,
        file_store: FileStore,
        sio: socketio.AsyncServer | None,
        user_id: str | None,
    ):
        logger.info(
            f"🔍plan_debugging: Session.__init__ called. "
            f"SID: {sid}, User ID: {user_id}"
        )
        self.sid = sid
        self.sio = sio
        self.last_active_ts = int(time.time())
        self.file_store = file_store
        self.logger = OpenHandsLoggerAdapter(extra={'session_id': sid, 'user_id': user_id or 'global'})
        self.agent_session = AgentSession(
            sid,
            user_id,
            file_store,
            status_callback=self.queue_status_message,
        )
        logger.info(
            f"🔍plan_debugging: Created AgentSession for SID {sid}"
        )
        self.agent_session.server_session = self      #  ← NEW line
        # Session subscribes to the primary agent's (Planner) event stream for UI updates
        # agent_session.event_stream is an alias for agent_session.planner_event_stream
        self.agent_session.event_stream.subscribe(
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-KooderAgent"
        )
        # Executor is created lazily – its stream is still None at this point.
        # We subscribe later, inside AgentSession.ensure_executor().
        if self.agent_session.executor_event_stream is not None:
            self.agent_session.executor_event_stream.subscribe(
                EventStreamSubscriber.SERVER,
                self.on_event,
                f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent",
            )

        # Copying this means that when we update variables they are not applied to the shared global configuration!
        self.config = deepcopy(config)
        self.loop = asyncio.get_event_loop()
        self.user_id = user_id

    async def close(self):
        logger.info(
            f"🔍plan_debugging: Session.close() called. "
            f"SID: {self.sid}, is_alive: {self.is_alive}"
        )
        self.logger.warning(f"==> Session.close() called for sid={self.sid}")
        self.logger.info(f"Closing server session {self.sid}")
        if self.sio:
            try:
                await self.sio.emit(
                    'oh_event',
                    event_to_dict(
                        AgentStateChangedObservation('', AgentState.STOPPED.value, '')
                    ),
                    to=ROOM_KEY.format(sid=self.sid),
                )
            except Exception as e:
                self.logger.error(
                    f"Error emitting STOPPED event during session close for {self.sid}: {e}",
                    exc_info=True,
                )

        self.is_alive = False
        await self.agent_session.close()
        self.logger.info(f"Server session {self.sid} closed successfully.")

    async def initialize_agent(
        self, settings: Settings, initial_message: MessageAction | None
    ):
        logger.info(
            f"🔍plan_debugging: Session.initialize_agent called. "
            f"SID: {self.sid}, Has initial message: {initial_message is not None}"
        )

        # Add tracking for multiple initializations
        if not hasattr(self, '_initialize_count'):
            self._initialize_count = 0
        self._initialize_count += 1

        if self._initialize_count > 1:
            logger.error(
                f"🔍plan_debugging: WARNING! initialize_agent called {self._initialize_count} times "
                f"for session {self.sid}. This could cause issues!"
            )
        
        # Add event to the primary (Planner) agent's stream
        self.agent_session.planner_event_stream.add_event(
            AgentStateChangedObservation('', AgentState.LOADING, ''),
            EventSource.ENVIRONMENT,
        )
        
        # Configure settings
        self.config.security.confirmation_mode = (
            self.config.security.confirmation_mode
            if settings.confirmation_mode is None
            else settings.confirmation_mode
        )
        self.config.security.security_analyzer = (
            settings.security_analyzer or self.config.security.security_analyzer
        )
        self.config.sandbox.base_container_image = (
            settings.sandbox_base_container_image
            or self.config.sandbox.base_container_image
        )
        self.config.sandbox.runtime_container_image = (
            settings.sandbox_runtime_container_image
            if settings.sandbox_base_container_image
            or settings.sandbox_runtime_container_image
            else self.config.sandbox.runtime_container_image
        )
        max_iterations = settings.max_iterations or self.config.max_iterations

        # ========== NEW SECTION: Dynamic LLM Configuration ==========
        # Get appropriate LLM configurations based on user type
        try:
            # Force user config can be controlled via environment variable for testing
            import os
            force_user_config = os.getenv('FORCE_USER_LLM_CONFIG', 'false').lower() == 'true'
            
            # Get LLM configurations from factory
            llm_configs = await LLMFactory.get_llm_configs_for_session(
                user_id=self.user_id,
                config=self.config,
                force_user_config=force_user_config
            )
            
            logger.info(
                f"Loaded LLM configurations for user {self.user_id}: "
                f"agents={list(llm_configs.keys())}"
            )
            
        except Exception as e:
            logger.error(f"Failed to load LLM configurations: {e}", exc_info=True)
            # Fallback to default configuration
            default_llm_config = self.config.get_llm_config()
            llm_configs = {
                "KooderAgent": default_llm_config,
                "ExecutorAgent": default_llm_config,
                "Designer": default_llm_config,
                "General_Executor": default_llm_config,
            }
        
        # Create LLM instances from configurations
        planner_llm = LLM(
            config=llm_configs.get("KooderAgent", self.config.get_llm_config()),
            retry_listener=self._notify_on_llm_retry,
        )
        
        executor_llm = LLM(
            config=llm_configs.get("ExecutorAgent", self.config.get_llm_config()),
            retry_listener=self._notify_on_llm_retry,
        )
        
        # Store additional LLM configs for other agents (Designer, General_Executor)
        # These will be used when delegating to these agents
        self.config.llms["Designer"] = llm_configs.get("Designer", self.config.get_llm_config())
        self.config.llms["General_Executor"] = llm_configs.get("General_Executor", self.config.get_llm_config())
        
        # ========== END NEW SECTION ==========
        
        # Agent configurations (rest remains the same)
        planner_agent_config = self.config.get_agent_config("KooderAgent")
        executor_agent_config = self.config.get_agent_config("ExecutorAgent")

        # Default condenser chains three condensers together:
            # 1. a conversation window condenser that handles explicit
            # condensation requests,
            # 2. a condenser that limits the total size of browser observations,
            # and
            # 3. a condenser that limits the size of the view given to the LLM.
            # The order matters: with the browser output first, the summarizer
            # will only see the most recent browser output, which should keep
            # the summarization cost down.
        planner_condenser_config = CondenserPipelineConfig(
                condensers=[
                    ConversationWindowCondenserConfig(),
                    # BrowserOutputCondenserConfig(attention_window=2),
                    LLMSummarizingCondenserConfig(            
            llm_config=planner_llm.config, keep_first=4, max_size=80
                    ),
                ]
            )
        executor_condenser_config = CondenserPipelineConfig(
                condensers=[
                    ConversationWindowCondenserConfig(),
                    # BrowserOutputCondenserConfig(attention_window=2),
                    LLMSummarizingCondenserConfig(            
            llm_config=executor_llm.config, keep_first=3, max_size=80
                    ),
                ]
            )
        self.logger.info(f'Enabled two condensers: {executor_condenser_config} and {planner_condenser_config}')
        planner_agent_config.condenser = planner_condenser_config
        executor_agent_config.condenser = executor_condenser_config

        # Instantiate Agents
        try:
            planner_agent_instance = Agent.get_cls("KooderAgent")(planner_llm, planner_agent_config)
            executor_agent_instance = Agent.get_cls("ExecutorAgent")(executor_llm, executor_agent_config)
        except Exception as e:
            self.logger.error(f"Failed to instantiate agents: {e}", exc_info=True)
            await self.send_error(f"Failed to create agents: {e.__class__.__name__}")
            return

        # Handle git provider tokens
        git_provider_tokens = None
        selected_repository = None
        selected_branch = None
        if isinstance(settings, ConversationInitData):
            git_provider_tokens = settings.git_provider_tokens
            selected_repository = settings.selected_repository
            selected_branch = settings.selected_branch

        logger.info(
            f"🔍plan_debugging: About to call agent_session.start for SID {self.sid}"
        )
        
        try:
            # ========== MODIFIED: Pass LLM configs to agent session ==========
            # Create agent_to_llm_config mapping for all agents
            agent_to_llm_config = {}
            for agent_name, llm_config in llm_configs.items():
                agent_to_llm_config[agent_name] = llm_config
            
            await self.agent_session.start(
                runtime_name=self.config.runtime,
                config=self.config,
                planner_agent=planner_agent_instance,
                executor_agent=executor_agent_instance,
                max_iterations=max_iterations,
                max_budget_per_task=self.config.max_budget_per_task,
                agent_to_llm_config=agent_to_llm_config,  # Pass the dynamic configs
                agent_configs=self.config.get_agent_configs(),
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
                initial_message=initial_message,
            )
            # ========== END MODIFIED ==========
            
            logger.info(
                f"🔍plan_debugging: agent_session.start completed successfully for SID {self.sid}"
            )
        except Exception as e:
            logger.error(
                f"🔍plan_debugging: agent_session.start failed for SID {self.sid}. "
                f"Error: {e.__class__.__name__}: {str(e)}"
            )
            self.logger.exception(f'Error creating agent_session: {e}')
            err_class = e.__class__.__name__
            await self.send_error(f'Failed to create agent session: {err_class}')
            return

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        msg_id = 'STATUS$LLM_RETRY'
        self.queue_status_message(
            'info', msg_id, f'Retrying LLM request, {retries} / {max_retries}'
        )

    # This on_event is tied to the stream it's subscribed to (Planner's by default)
    def on_event(self, event: Event, originating_stream: EventStream):
        logger.debug(
            f"🔍plan_debugging: Session.on_event called. "
            f"SID: {self.sid}, Event type: {type(event).__name__}, "
            f"Event ID: {event.id}"
        )
        # Log which stream this event came from if needed for debugging server-side logic
        # logger.debug(f"Server received event from agent: {originating_stream.agent_name}, event_id: {event.id}, type: {type(event).__name__}")

        # Ensure _on_event is called within the correct loop if Session has its own
        # or if the callback is from a different thread's loop.
        # Using create_task on self.loop which should be the main asyncio loop for the Session.
        if self.loop and not self.loop.is_closed():
            self.loop.create_task(self._on_event(event, originating_stream))
        else:
            logger.error("Session event loop is not available or closed. Cannot process event.")

    # Modified to accept originating_stream for context, though primarily forwards to client
    async def _on_event(self, event: Event, originating_stream: EventStream):
        if isinstance(event, NullAction) or isinstance(event, NullObservation):
            return

        # Standard event forwarding to client
        # UI might need enhancement to understand events from different agents if not already handled
        # For now, all AGENT/USER/ENV events are generically passed.
        event_dict_to_send = event_to_dict(event)
        if isinstance(event, NullAction):
            return
        if isinstance(event, NullObservation):
            return
        # If the event source is ENVIRONMENT and it's a CmdOutput or AgentStateChanged, UI expects AGENT source
        if event.source == EventSource.ENVIRONMENT and isinstance(event, (CmdOutputObservation, AgentStateChangedObservation)):
            event_dict_to_send['source'] = EventSource.AGENT.value # Ensure value for serialization
        # ErrorObservations are also presented as if from AGENT to UI
        elif isinstance(event, ErrorObservation):
            event_dict_to_send['source'] = EventSource.AGENT.value

        # If source isn't already a string value, convert it
        if 'source' in event_dict_to_send and isinstance(event_dict_to_send['source'], EventSource):
             event_dict_to_send['source'] = event_dict_to_send['source'].value

        await self.send(event_dict_to_send)

        if (
            isinstance(event, AgentStateChangedObservation)
            and event.agent_state == AgentState.ERROR
        ):
            self.logger.info(
                f'Agent status error on stream {originating_stream.agent_name or "unknown"}',
                extra={'signal': 'agent_status_error'}
            )

    def _verify_session_internals(self, context: str):
        """Debug method to verify session internal state"""
        logger.info(
            f"🔍plan_debugging: VERIFY SESSION INTERNALS at {context} - "
            f"SID: {self.sid}, is_alive: {self.is_alive}, "
            f"Initialize count: {getattr(self, '_initialize_count', 0)}, "
            f"Agent session exists: {self.agent_session is not None}"
        )

    async def dispatch(self, data: dict):
        logger.info(
            f"🔍plan_debugging: Session.dispatch called. "
            f"SID: {self.sid}, Data type: {data.get('type', 'unknown')}"
        )

        # Handle API values responses
        if data.get("type") == "api_values_response":
            api_values_resp = APIValuesResponseAction(
                message_id=str(data.get("messageId")),
                values=data.get("values", {})  # Dictionary of value_name: user_provided_value
            )

            # Forward to the planner stream
            self.agent_session.planner_event_stream.add_event(
                api_values_resp, EventSource.USER
            )
            return
        
        # ADD: Handle plan responses BEFORE trying event_from_dict
        if data.get("type") == "plan_response":
            plan_resp = PlanResponseAction(
                message_id   = str(data.get("messageId")),
                response_type= data.get("response"),   # "confirmed" or "rejected"
                feedback     = data.get("feedback", "")
            )

            # forward to the planner stream
            self.agent_session.planner_event_stream.add_event(
                plan_resp, EventSource.USER
            )

            return

        event = event_from_dict(data.copy())


        # User messages from dispatch go to the primary (Planner) agent's stream
        # And primary (Planner) controller for image validation.
        primary_controller = self.agent_session.planner_controller

        if isinstance(event, MessageAction) and event.image_urls:
            if primary_controller:
                if primary_controller.agent.llm.config.disable_vision:
                    await self.send_error(
                        'Support for images is disabled for this model, try without an image.'
                    )
                    return
                if not primary_controller.agent.llm.vision_is_active():
                    await self.send_error(
                        'Model does not support image upload, change to a different model or try without an image.'
                    )
                    return
            else:
                 await self.send_error('Agent controller not ready for image validation.')
                 return

        # Add user-dispatched events to the Planner's stream
        self.agent_session.planner_event_stream.add_event(event, EventSource.USER)

    async def send(self, data: dict[str, object]):
        if asyncio.get_running_loop() != self.loop:
            if self.loop and not self.loop.is_closed():
                 self.loop.create_task(self._send(data))
            return
        await self._send(data)

    async def _send(self, data: dict[str, object]) -> bool:
        try:
            if not self.is_alive: return False
            if self.sio:
                await self.sio.emit('oh_event', data, to=ROOM_KEY.format(sid=self.sid))
            await asyncio.sleep(0.001)
            self.last_active_ts = int(time.time())
            return True
        except RuntimeError as e:
            self.logger.error(f'Error sending data to websocket for {self.sid}: {str(e)}')
            self.is_alive = False
            return False

    async def send_error(self, message: str):
        await self.send({'error': True, 'message': message})

    async def _send_status_message(self, msg_type: str, id_str: str, message: str):
        if msg_type == 'error':
            # This status message might relate to a specific agent.
            # For now, it sets the primary (Planner) controller to ERROR state.
            # This might need refinement if Executor errors should be handled differently at session level.
            primary_controller = self.agent_session.planner_controller
            if primary_controller is not None and not self.agent_session.is_closed():
                # Check if controller itself is closed if it has such a method, or rely on agent_session.is_closed()
                await primary_controller.set_agent_state_to(AgentState.ERROR)
            self.logger.info(
                'Agent status error (primary controller)',
                extra={'signal': 'agent_status_error'},
            )
        await self.send(
            {'status_update': True, 'type': msg_type, 'id': id_str, 'message': message}
        )

    def queue_status_message(self, msg_type: str, id_str: str, message: str):
        if self.loop and not self.loop.is_closed():
            asyncio.run_coroutine_threadsafe(
                self._send_status_message(msg_type, id_str, message), self.loop
            )
        else:
            logger.error("Session event loop not available for queue_status_message.")
'''

## openhands\agenthub\kooder\kooder_agent.py:-
'''
# openhands/agenthub/kooder/kooder_agent.py

import os
from collections import deque

import openhands.agenthub.kooder.function_calling as kooder_function_calling
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig
from openhands.core.config.llm_config import LLMConfig
from openhands.core.logger import openhands_logger as logger
from openhands.core.message import ImageContent, Message, TextContent
from openhands.core.schema.agent import OT_Agent
from openhands.events.action import Action, AgentFinishAction, MessageAction, AgentOneTask
from openhands.events.action.message import MessageAction
from openhands.events.action.plan import PlanAction
from openhands.events.event import Event
from openhands.llm.llm import LLM
from openhands.memory.condenser import Condenser
from openhands.memory.condenser.condenser import Condensation, View  # minimal types for condenser
from openhands.memory.conversation_memory import ConversationMemory

from openhands.utils.prompt import PromptManager
from openhands.agenthub.specilized_agents.one_task_agents.onetask_agent import OneTaskAgent
from openhands.runtime.plugins import (
    AgentSkillsRequirement,
    PluginRequirement,
)


class KooderAgent(Agent):
    VERSION = '1.0'
    """
    The Kooder Agent is a minimalist agent.
    The agent works by passing the model a list of action-observation pairs and prompting the model to take the next step.
    """

    sandbox_plugins: list[PluginRequirement] = [
        # NOTE: AgentSkillsRequirement need to go before JupyterRequirement, since
        # AgentSkillsRequirement provides a lot of Python functions,
        # and it needs to be initialized before Jupyter for Jupyter to use those functions.
        AgentSkillsRequirement(),
        # JupyterRequirement(),
    ]

    def __init__(
        self,
        llm: LLM,
        config: AgentConfig,
    ) -> None:
        """Initializes a new instance of the KooderAgent class.

        Parameters:
        - llm (LLM): The llm to be used by this agent
        """
        super().__init__(llm, config)
        self.pending_actions: deque[Action] = deque()
        self.reset()

        # Retrieve the enabled tools
        self.tools = kooder_function_calling.get_tools()
        logger.debug(
            f"TOOLS loaded for KooderAgent: {', '.join([tool.get('function').get('name') for tool in self.tools])}"
        )
        self.prompt_manager = PromptManager(
            prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'), use_microagent_info=False,
        )

        # Create a ConversationMemory instance
        self.conversation_memory = ConversationMemory(self.config, self.prompt_manager)

        self.condenser = Condenser.from_config(self.config.condenser)
        logger.debug(f'Using condenser: {type(self.condenser)}')

    def reset(self) -> None:
        """Resets the Kooder Agent."""
        super().reset()
        self.pending_actions.clear()

    def step(self, state: State) -> Action:
        """Performs one step using the Kooder Agent.
        This includes gathering info on previous steps and prompting the model to make a command to execute.

        Returns various action types depending on the agent's decision.
        """
        logger.info(f"🔍plan_debugging: KooderAgent.step() called. Pending actions: {len(self.pending_actions)}")
        
        # Continue with pending actions if any
        if self.pending_actions:
            action_to_return = self.pending_actions.popleft()
            logger.info(f"🔍plan_debugging: Returning pending action: {type(action_to_return).__name__}. Remaining pending: {len(self.pending_actions)}")
            if isinstance(action_to_return, PlanAction):
                logger.info(f"🔍plan_debugging: Returning PlanAction with {len(action_to_return.phases)} phases")
                logger.info(f"🔍plan_debugging: PlanAction phases: {action_to_return.phases}")
            return action_to_return

        # if we're done, go back
        latest_user_message = state.get_last_user_message()
        if latest_user_message and latest_user_message.content.strip() == '/exit':
            logger.info(f"🔍plan_debugging: User exited, returning AgentFinishAction")
            return AgentFinishAction()

        # Set up for microagent loop
        current_state = state
        micro_agent_result = None
        max_micro_agent_calls = 5  # Safety limit to prevent infinite loops
        micro_agent_count = 0

        # NEW (per commit): derive initial user message from FULL history once
        initial_user_message = self._get_initial_user_message(state.history)

        while micro_agent_count < max_micro_agent_calls:
            # --- Minimal condenser handling (conservative) ---
            # Condense the events from the state. If we get a view we'll pass those
            # to the conversation manager for processing, but if we get a condensation
            # event we'll just return that instead of an action. The controller will
            # immediately ask the agent to step again with the new view.
            events_for_llm: list[Event] = []
            try:
                condensed = self.condenser.condensed_history(current_state)
                match condensed:
                    case View(events=events):
                        events_for_llm = events
                    case Condensation(action=condensation_action):
                        return condensation_action
                    case _:
                        events_for_llm = current_state.history
            except Exception as e:
                logger.warning(f"[KooderAgent] condenser.condensed_history failed; falling back to full history. Error: {e}")
                events_for_llm = current_state.history
            # -------------------------------------------------

            # prepare what we want to send to the LLM
            # IMPORTANT: pass initial_user_message (from full history) with possibly-condensed events
            messages = self._get_messages(events_for_llm, initial_user_message)
            logger.info(
                f"🔍plan_debugging: KooderAgent.step about to call LLM. "
                f"Number of messages: {len(messages)}. Last message role: {messages[-1].role if messages else 'None'}"
            )
            
            # If we have a result from a microagent, append it to messages
            if micro_agent_result:
                messages.append(
                    Message(
                        role="assistant",
                        content=[TextContent(text=f"[Result from delegated_agent]: {micro_agent_result}")],
                    )
                )
                # Reset for next iteration
                micro_agent_result = None
            
            params: dict = {
                'messages': self.llm.format_messages_for_llm(messages),
            }
            params['tools'] = self.tools
            params['extra_body'] = {'metadata': current_state.to_llm_metadata(agent_name=self.name)}
            
            logger.info(f"🔍plan_debugging: Calling LLM with tools: {[t['function']['name'] for t in self.tools]}")
            response = self.llm.completion(**params)
            
            logger.info(f"🔍plan_debugging: LLM response received. Response ID: {response.id}")
            actions = kooder_function_calling.response_to_actions(response)
            logger.info(f"🔍plan_debugging: LLM response parsed into {len(actions)} actions: {[type(a).__name__ for a in actions]}")
            
            # Log details of each action
            for i, action in enumerate(actions):
                logger.info(f"🔍plan_debugging: Action {i}: {type(action).__name__}")
                if isinstance(action, PlanAction):
                    logger.info(f"🔍plan_debugging: PlanAction details - phases: {len(action.phases)}, wait_for_response: {action.wait_for_response}")
                    logger.info(f"🔍plan_debugging: PlanAction phases content: {action.phases}")

            # If the LLM returns a plan, we only take the FIRST plan and stop processing further actions from this response.
            # This is a safeguard against the LLM returning multiple plans and causing a loop.
            plan_actions = [action for action in actions if isinstance(action, PlanAction)]
            if plan_actions:
                logger.info(f"🔍plan_debugging: Found {len(plan_actions)} PlanAction(s) in response")
                if len(plan_actions) > 1:
                    logger.warning(f"🔍plan_debugging: LLM returned {len(plan_actions)} plans. Using the first and discarding the rest.")
                
                # We only queue the first plan action
                first_plan = plan_actions[0]
                logger.info(f"🔍plan_debugging: Appending PlanAction to pending_actions: {type(first_plan).__name__}")
                logger.info(f"🔍plan_debugging: PlanAction object ID before append: {id(first_plan)}")
                self.pending_actions.append(first_plan)
                logger.info(f"🔍plan_debugging: Pending actions after append: {len(self.pending_actions)}")
                
                # Since we have a plan, we break out of the micro-agent loop.
                # The plan will be returned in the next call to step().
                logger.info(f"🔍plan_debugging: Breaking out of micro-agent loop due to PlanAction")
                break

            # Check if there's an AgentOneTask action
            agent_one_task = None
            for action in actions:
                if isinstance(action, AgentOneTask):
                    agent_one_task = action
                    logger.info(f"🔍plan_debugging: Found AgentOneTask action")
                    break
                else:
                    logger.info(f"🔍plan_debugging: Appending non-AgentOneTask action to pending_actions: {type(action).__name__}")
                    self.pending_actions.append(action)
            
            # If no AgentOneTask found, exit the loop
            if not agent_one_task:
                logger.info(f"🔍plan_debugging: No AgentOneTask found, exiting micro-agent loop")
                break
                
            # Execute the microagent and get its result
            logger.info(f"🔍plan_debugging: Executing microagent {agent_one_task.agent} for task: {agent_one_task.inputs}")
            micro_agent_result = self._execute_micro_agent(agent_one_task, current_state)
            # Add microagent interaction to state history
            micro_task_message = MessageAction(
                content=f"[Delegated to microagent {agent_one_task.agent}]: {agent_one_task.inputs}",
            )
            micro_result_message = MessageAction(
                content=f"[Microagent result]: {micro_agent_result}",
            )
            current_state.history.append(micro_task_message)
            current_state.history.append(micro_result_message)
            
            micro_agent_count += 1
        
        # Final return logic
        if self.pending_actions:
            action_to_return = self.pending_actions.popleft()
            logger.info(f"🔍plan_debugging: End of step, returning pending action: {type(action_to_return).__name__}")
            if isinstance(action_to_return, PlanAction):
                logger.info(f"🔍plan_debugging: Final return is PlanAction with {len(action_to_return.phases)} phases")
        else:
            logger.info(f"🔍plan_debugging: No pending actions, returning AgentFinishAction")
            action_to_return = AgentFinishAction()
        
        return action_to_return


    def _execute_micro_agent(self, action: AgentOneTask, state: State) -> str:
        """Executes a microagent and returns its result.
        
        Parameters:
        - action (AgentOneTask): The action containing the agent name and task
        - state (State): The current state
        
        Returns:
        - str: The result from the microagent
        """
        try:
            # Define mapping for agent-specific LLM configs (empty by default)
            agent_to_llm_config: dict[str, LLMConfig] = {}
            
            # Select LLM config: default to this agent's config if no override
            llm_config = agent_to_llm_config.get(action.agent, self.llm.config)
            llm = LLM(config=llm_config)
            
            # Create the OneTaskAgent with the specific agent type
            micro_agent = OneTaskAgent(agent_name=action.agent, llm=llm)
            # logger.info(f"[KooderAgent] Created OneTaskAgent for {action.agent}")

            # Prepare inputs safely whether it's a dict or object
            inputs = action.inputs
            if isinstance(inputs, dict):
                # Handle different input structures based on agent type
                if action.agent == OT_Agent.MEDIA_AGENT:
                    task_context = inputs.get('task_context', '')
                    analysis_focus = inputs.get('analysis_focus', '')
                    media_type = inputs.get('media_type', '')
                    text = (
                        f"Media Type: {media_type}\n"
                        f"Task Context: {task_context}\n"
                        f"Analysis Focus: {analysis_focus}"
                    )
                elif action.agent == OT_Agent.DESIGNER_AGENT:
                    task = inputs.get('task', '')
                    text = f"Design Task: {task}"
                else:
                    # Generic fallback for future agent types
                    text = f"Task: {inputs}"
            else:
                # Handle object inputs
                if hasattr(inputs, 'task_context'):
                    task_context = inputs.task_context
                    analysis_focus = getattr(inputs, 'analysis_focus', '')
                    text = (
                        f"Task: {task_context}\n"
                        f"Analysis Focus: {analysis_focus}"
                    )
                elif hasattr(inputs, 'task'):
                    text = f"Design Task: {inputs.task}"
                else:
                    text = str(inputs)

            # Get image URLs from the last user message if available
            image_urls = []
            last_user_message = state.get_last_user_message()
            if last_user_message and hasattr(last_user_message, 'image_urls'):
                image_urls = last_user_message.image_urls

            # Create the message for the micro agent
            message = Message(
                role='user',
                content=[
                    TextContent(text=text),
                    ImageContent(image_urls=image_urls),
                ],
            )
            
            # logger.info(f"[KooderAgent] Calling micro_agent.step() for {action.agent}")
            result = micro_agent.step(message)
            # logger.info(f"[KooderAgent] Result from {action.agent}: {result[:100]}..." if len(result) > 100 else f"[KooderAgent] Result from {action.agent}: {result}")
            return result

        except Exception as e:
            logger.error(f"[KooderAgent] Error executing microagent {action.agent}: {str(e)}")
            return f"Error in microagent {action.agent} execution: {str(e)}"

    def _get_initial_user_message(self, history: list[Event]) -> MessageAction:
        """Finds the initial user message action from the full history."""
        initial_user_message: MessageAction | None = None
        for event in history:
            if isinstance(event, MessageAction) and event.source == 'user':
                initial_user_message = event
                break

        if initial_user_message is None:
            # This should not happen in a valid conversation
            logger.error(
                f'CRITICAL: Could not find the initial user MessageAction in the full {len(history)} events history.'
            )
            # Depending on desired robustness, could raise error or create a dummy action
            # and log the error
            raise ValueError(
                'Initial user message not found in history. Please report this issue.'
            )
        return initial_user_message

    def _get_messages(
        self, events: list[Event], initial_user_message: MessageAction
    ) -> list[Message]:
        """Constructs the message history for the LLM conversation.

        This method builds a structured conversation history by processing events from the state
        and formatting them into messages that the LLM can understand. It handles both regular
        message flow and function-calling scenarios.

        The method performs the following steps:
        1. Checks for SystemMessageAction in events, adds one if missing (legacy support)
        2. Processes events (Actions and Observations) into messages, including SystemMessageAction
        3. Handles tool calls and their responses in function-calling mode
        4. Manages message role alternation (user/assistant/tool)
        5. Applies caching for specific LLM providers (e.g., Anthropic)
        6. Adds environment reminders for non-function-calling mode

        Args:
            events: The list of events to convert to messages

        Returns:
            list[Message]: A list of formatted messages ready for LLM consumption, including:
                - System message with prompt (from SystemMessageAction)
                - Action messages (from both user and assistant)
                - Observation messages (including tool responses)
                - Environment reminders (in non-function-calling mode)

        Note:
            - In function-calling mode, tool calls and their responses are carefully tracked
              to maintain proper conversation flow
            - Messages from the same role are combined to prevent consecutive same-role messages
            - For Anthropic models, specific messages are cached according to their documentation
        """
        if not self.prompt_manager:
            raise Exception('Prompt Manager not instantiated.')

        # Use ConversationMemory to process events (including SystemMessageAction)
        messages = self.conversation_memory.process_events(
            condensed_history=events,
            initial_user_action=initial_user_message,            
            max_message_chars=self.llm.config.max_message_chars,
            vision_is_active=self.llm.vision_is_active(),
        )

        if self.llm.is_caching_prompt_active():
            self.conversation_memory.apply_prompt_caching(messages)

        return messages


'''

## openhands\agenthub\specilized_agents\executor\executor_agent.py:-
'''
import os
from collections import deque

import openhands.agenthub.specilized_agents.executor.function_calling as executor_function_calling
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig
from openhands.core.logger import openhands_logger as logger
from openhands.core.message import Message
from openhands.events.action import Action, AgentFinishAction, MessageAction
from openhands.events.event import Event
from openhands.llm.llm import LLM
from openhands.memory.condenser import Condenser
from openhands.memory.condenser.condenser import Condensation, View
from openhands.memory.conversation_memory import ConversationMemory
from openhands.utils.prompt import PromptManager


class ExecutorAgent(Agent):
    VERSION = '1.0'
    """
    The Executor Agent is a minimalist agent.
    """

    def __init__(
        self,
        llm: LLM,
        config: AgentConfig,
        role: str = 'FullStack_Executor'
    ) -> None:
        """Initializes a new instance of the ExecutorAgent class.

        Parameters:
        - llm (LLM): The llm to be used by this agent
        """
        super().__init__(llm, config)
        self.pending_actions: deque[Action] = deque()
        self.reset()

        # Retrieve the enabled tools
        self.tools = executor_function_calling.get_tools(role=role)
        # logger.info(
        #     f"TOOLS loaded for ExecutorAgent: {', '.join([tool.get('function').get('name') for tool in self.tools])}"
        # )
        # logger.info(f'Rollllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllle of the agent is {role}.')
        self.prompt_manager = PromptManager(
            prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'),
            agent_name=role,
            use_additional_info=True,
            use_microagent_info=True,
        )

        # Create a ConversationMemory instance
        self.conversation_memory = ConversationMemory(self.config, self.prompt_manager)

        self.condenser = Condenser.from_config(self.config.condenser)
        logger.debug(f'Using condenser: {type(self.condenser)}')

    def reset(self) -> None:
        """Resets the Executor Agent."""
        super().reset()
        self.pending_actions.clear()

    def step(self, state: State) -> Action:
        """Performs one step using the Executor Agent.
        This includes gathering info on previous steps and prompting the model to make a command to execute.

        Parameters:
        - state (State): used to get updated info

        Returns:
        - CmdRunAction(command) - bash command to run
        - IPythonRunCellAction(code) - IPython code to run
        - AgentDelegateAction(agent, inputs) - delegate action for (sub)task
        - MessageAction(content) - Message action to run (e.g. ask for clarification)
        - AgentFinishAction() - end the interaction
        """
        import json
        # Continue with pending actions if any
        if self.pending_actions:
            # logger.info('Executor Agent: Returning a pending action.')
            return self.pending_actions.popleft()
        
        # logger.info('Executor Agent: Starting new step.')
        # if we're done, go back
        latest_user_message = state.get_last_user_message()
        if latest_user_message and latest_user_message.content.strip() == '/exit':
            return AgentFinishAction()

        # Condense the events from the state. If we get a view we'll pass those
        # to the conversation manager for processing, but if we get a condensation
        # event we'll just return that instead of an action. The controller will
        # immediately ask the agent to step again with the new view.
        condensed_history: list[Event] = []
        match self.condenser.condensed_history(state):
            case View(events=events):
                condensed_history = events

            case Condensation(action=condensation_action):
                return condensation_action

        logger.debug(
            f'Processing {len(condensed_history)} events from a total of {len(state.history)} events'
        )

        initial_user_message = self._get_initial_user_message(state.history)
        messages = self._get_messages(condensed_history, initial_user_message)
        params: dict = {
            'messages': self.llm.format_messages_for_llm(messages),
        }
        params['tools'] = self.tools
        # log to litellm proxy if possible
        params['extra_body'] = {'metadata': state.to_llm_metadata(agent_name=self.name)}
        
        response = self.llm.completion(**params)

        actions = executor_function_calling.response_to_actions(response)
        # logger.info(f"ExecutorAgent: PARSED ACTIONS from LLM response: {[type(a).__name__ for a in actions]}")

        if not actions:
            logger.error("ExecutorAgent: No actions were parsed from the LLM response. Returning AgentFinishAction.")
            return AgentFinishAction()

        for action in actions:
            self.pending_actions.append(action)
        return self.pending_actions.popleft()

    def _get_initial_user_message(self, history: list[Event]) -> MessageAction:
        """Finds the initial user message action from the full history."""
        initial_user_message: MessageAction | None = None
        for event in history:
            if isinstance(event, MessageAction) and event.source == 'user':
                initial_user_message = event
                break

        if initial_user_message is None:
            # This should not happen in a valid conversation
            logger.error(
                f'CRITICAL: Could not find the initial user MessageAction in the full {len(history)} events history.'
            )
            # Depending on desired robustness, could raise error or create a dummy action
            # and log the error
            raise ValueError(
                'Initial user message not found in history. Please report this issue.'
            )
        return initial_user_message

    def _get_messages(
        self, events: list[Event], initial_user_message: MessageAction
    ) -> list[Message]:
        """Constructs the message history for the LLM conversation.

        This method builds a structured conversation history by processing events from the state
        and formatting them into messages that the LLM can understand. It handles both regular
        message flow and function-calling scenarios.

        The method performs the following steps:
        1. Checks for SystemMessageAction in events, adds one if missing (legacy support)
        2. Processes events (Actions and Observations) into messages, including SystemMessageAction
        3. Handles tool calls and their responses in function-calling mode
        4. Manages message role alternation (user/assistant/tool)
        5. Applies caching for specific LLM providers (e.g., Anthropic)
        6. Adds environment reminders for non-function-calling mode

        Args:
            events: The list of events to convert to messages

        Returns:
            list[Message]: A list of formatted messages ready for LLM consumption, including:
                - System message with prompt (from SystemMessageAction)
                - Action messages (from both user and assistant)
                - Observation messages (including tool responses)
                - Environment reminders (in non-function-calling mode)

        Note:
            - In function-calling mode, tool calls and their responses are carefully tracked
              to maintain proper conversation flow
            - Messages from the same role are combined to prevent consecutive same-role messages
            - For Anthropic models, specific messages are cached according to their documentation
        """
        if not self.prompt_manager:
            raise Exception('Prompt Manager not instantiated.')


        # Use ConversationMemory to process events (including SystemMessageAction)
        messages = self.conversation_memory.process_events(
            condensed_history=events,
            initial_user_action=initial_user_message,
            max_message_chars=300000,
            vision_is_active=self.llm.vision_is_active(),
        )

        if self.llm.is_caching_prompt_active():
            self.conversation_memory.apply_prompt_caching(messages)

        return messages
'''

## openhands\controller\state\state.py:-
'''
import base64
import os
import pickle
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

import openhands
from openhands.controller.state.task import RootTask
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema import AgentState
from openhands.events.action import (
    MessageAction,
)
from openhands.events.action.agent import AgentFinishAction
from openhands.events.event import Event, EventSource
from openhands.llm.metrics import Metrics
from openhands.memory.view import View
from openhands.storage.files import FileStore
from openhands.storage.locations import get_conversation_agent_state_filename


class TrafficControlState(str, Enum):
    # default state, no rate limiting
    NORMAL = 'normal'

    # task paused due to traffic control
    THROTTLING = 'throttling'

    # traffic control is temporarily paused
    PAUSED = 'paused'


RESUMABLE_STATES = [
    AgentState.RUNNING,
    AgentState.PAUSED,
    AgentState.AWAITING_USER_INPUT,
    AgentState.FINISHED,
]


@dataclass
class State:
    """
    Represents the running state of an agent in the OpenHands system, saving data of its operation and memory.

    - Multi-agent/delegate state:
      - store the task (conversation between the agent and the user)
      - the subtask (conversation between an agent and the user or another agent)
      - global and local iterations
      - delegate levels for multi-agent interactions
      - almost stuck state

    - Running state of an agent:
      - current agent state (e.g., LOADING, RUNNING, PAUSED)
      - traffic control state for rate limiting
      - confirmation mode
      - the last error encountered

    - Data for saving and restoring the agent:
      - save to and restore from a session
      - serialize with pickle and base64

    - Save / restore data about message history
      - start and end IDs for events in agent's history
      - summaries and delegate summaries

    - Metrics:
      - global metrics for the current task
      - local metrics for the current subtask

    - Extra data:
      - additional task-specific data
    """

    root_task: RootTask = field(default_factory=RootTask)
    session_id: str = '' # This will be the unique controller_id (e.g. session_id-AgentName)
    agent_name: str = "" # Name of the agent this state belongs to
    # global iteration for the current task
    iteration: int = 0
    # local iteration for the current subtask
    local_iteration: int = 0
    # max number of iterations for the current task
    max_iterations: int = 100
    confirmation_mode: bool = False
    history: list[Event] = field(default_factory=list)
    inputs: dict = field(default_factory=dict)
    outputs: dict = field(default_factory=dict)
    agent_state: AgentState = AgentState.LOADING
    resume_state: AgentState | None = None
    traffic_control_state: TrafficControlState = TrafficControlState.NORMAL
    # global metrics for the current task
    metrics: Metrics = field(default_factory=Metrics)
    # local metrics for the current subtask
    local_metrics: Metrics = field(default_factory=Metrics)
    # root agent has level 0, and every delegate increases the level by one
    delegate_level: int = 0
    # start_id and end_id track the range of events in history
    start_id: int = -1
    end_id: int = -1


    delegates: dict[tuple[int, int], tuple[str, str]] = field(default_factory=dict) # For original sub-delegation
    delegated_by_agent_name: str | None = None # For new inter-agent delegation: stores name of agent who delegated TO this agent
    # NOTE: This will never be used by the controller, but it can be used by different
    # evaluation tasks to store extra data needed to track the progress/state of the task.
    extra_data: dict[str, Any] = field(default_factory=dict)
    last_error: str = ''

    def save_to_session(self, sid: str, file_store: FileStore, user_id: str | None):
        # For Phase 2, state is still saved per-session (sid), not per-agent-controller yet.
        # If agent-specific state files are needed, sid here would need to be the unique controller_id
        # or a new function like get_controller_specific_state_filename(controller_id, user_id)
        pickled = pickle.dumps(self)
        logger.debug(f'Saving state for agent {self.agent_name} in session {sid}, state: {self.agent_state}')
        encoded = base64.b64encode(pickled).decode('utf-8')
        try:
            # Currently uses session_id (original sid) for path. If state becomes controller-specific,
            # this pathing (and restore) needs to use the controller's unique ID.
            # For now, assumes one state file per session, primarily for the Planner.
            file_store.write(
                get_conversation_agent_state_filename(sid, user_id), encoded
            )
        except Exception as e:
            logger.error(f'Failed to save state for agent {self.agent_name} in session {sid}: {e}')
            raise e

    @staticmethod
    def restore_from_session(
        sid: str, file_store: FileStore, user_id: str | None
    ) -> 'State':
        """
        Restores the state from the previously saved session.
        """

        state: State
        try:
            # Pathing currently uses session_id. See note in save_to_session.
            encoded = file_store.read(
                get_conversation_agent_state_filename(sid, user_id)
            )
            pickled = base64.b64decode(encoded)
            state = pickle.loads(pickled)
            logger.info(f"State restored for session {sid}. Agent name in state: {state.agent_name if hasattr(state, 'agent_name') else 'N/A'}")
        except FileNotFoundError:
            logger.info(f'No state file found for session {sid}. A new state will be created.')
            # This should not re-raise FileNotFoundError if it's okay for state to be missing.
            # The caller (AgentSession._maybe_restore_state) handles this gracefully.
            raise # Re-raise so caller knows it wasn't found
        except Exception as e:
            logger.error(f'Could not restore state from session {sid}: {e}', exc_info=True)
            raise e

        # update state
        if state.agent_state in RESUMABLE_STATES:
            state.resume_state = state.agent_state
        else:
            state.resume_state = None

        # first state after restore
        state.agent_state = AgentState.LOADING
        return state

    def __getstate__(self):
        # don't pickle history, it will be restored from the event stream
        state = self.__dict__.copy()
        state['history'] = []
        
        # Remove any view caching attributes. They'll be rebuilt frmo the
        # history after that gets reloaded.
        state.pop('_history_checksum', None)

        state.pop('_view', None)

        return state

    def __setstate__(self, state):
        self.__dict__.update(state)

        # make sure we always have the attribute history
        if not hasattr(self, 'history'):
            self.history = []
        if not hasattr(self, 'agent_name'): self.agent_name = "" # ensure new field exists
        if not hasattr(self, 'delegated_by_agent_name'): self.delegated_by_agent_name = None # ensure new field exists


    def get_current_user_intent(self) -> tuple[str | None, list[str] | None]:
        """Returns the latest user message and image(if provided) that appears after a FinishAction, or the first (the task) if nothing was finished yet."""
        last_user_message = None
        last_user_message_image_urls: list[str] | None = []
        for event in reversed(self.view):
            if isinstance(event, MessageAction) and event.source == 'user':
                last_user_message = event.content
                last_user_message_image_urls = event.image_urls # May be None
            elif isinstance(event, AgentFinishAction):
                if last_user_message is not None:
                    return last_user_message, last_user_message_image_urls

        return last_user_message, last_user_message_image_urls

    def get_last_agent_message(self) -> MessageAction | None:
        for event in reversed(self.view):
            if isinstance(event, MessageAction) and event.source == EventSource.AGENT:
                return event
        return None

    def get_last_user_message(self) -> MessageAction | None:
        for event in reversed(self.view):
            if isinstance(event, MessageAction) and event.source == EventSource.USER:
                return event
        return None
    
    def to_llm_metadata(self, agent_name: str | None = None) -> dict[str, Any]:
        """Returns the LLM metadata for the current state."""
        return {
            'session_id': self.session_id,
            'agent_name': agent_name,
        }
        
    @property
    def view(self) -> View:
        # Compute a simple checksum from the history to see if we can re-use any
        # cached view.
        history_checksum = len(self.history)
        old_history_checksum = getattr(self, '_history_checksum', -1)

        # If the history has changed, we need to re-create the view and update
        # the caching.
        if history_checksum != old_history_checksum:
            self._history_checksum = history_checksum
            self._view = View.from_events(self.history)

        return self._view        
'''

## openhands\events\stream.py:-
'''
import asyncio
import os
import queue
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from enum import Enum
from functools import partial
from typing import Any, AsyncIterator, Callable, Iterable, TYPE_CHECKING
import traceback

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.plan import PlanAction
from openhands.events.event import Event, EventSource
from openhands.events.serialization.event import event_from_dict, event_to_dict
from openhands.io import json
from openhands.storage import FileStore
from openhands.storage.locations import (
    get_conversation_dir,
    get_conversation_event_filename,
    get_conversation_events_dir,
)
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.shutdown_listener import should_continue

if TYPE_CHECKING:
    # This is to avoid circular import, EventStream is used in type hints for callbacks
    _EventStreamSelf = Any
else:
    _EventStreamSelf = 'EventStream'


class EventStreamSubscriber(str, Enum):
    AGENT_CONTROLLER = 'agent_controller'
    SECURITY_ANALYZER = 'security_analyzer'
    RESOLVER = 'openhands_resolver'
    SERVER = 'server'
    RUNTIME = 'runtime'
    MEMORY = 'memory'
    MAIN = 'main'
    TEST = 'test'


async def session_exists(
    sid: str, file_store: FileStore, user_id: str | None # Allow user_id to be None
) -> bool:
    # Log session existence check start
    logger.debug(f"session_exists called with sid={sid}, user_id={user_id}")
    directory = get_conversation_dir(sid, user_id)
    logger.debug(f"Computed conversation directory: {directory}")
    try:
        logger.debug("Calling file_store.list to check session directory existence...")
        await call_sync_from_async(file_store.list, directory)
        logger.debug("file_store.list completed successfully, session exists")
        return True
    except FileNotFoundError as e:
        logger.debug(f"FileNotFoundError: session directory not found: {e}")
        return False
    except Exception as e:
        logger.debug(f"Unexpected error in session_exists: {e}")
        raise


class AsyncEventStreamWrapper:
    def __init__(self, event_stream: 'EventStream', *args: Any, **kwargs: Any) -> None:
        self.event_stream = event_stream
        self.args = args
        self.kwargs = kwargs

    async def __aiter__(self) -> AsyncIterator[Event]:
        loop = asyncio.get_running_loop()

        # Create an async generator that yields events
        for event in self.event_stream.get_events(*self.args, **self.kwargs):
            # Run the blocking get_events() in a thread pool
            def get_event(e: Event = event) -> Event:
                return e

            yield await loop.run_in_executor(None, get_event)

class EventStream:
    sid: str
    user_id: str | None
    agent_name: str | None
    file_store: FileStore
    secrets: dict[str, str]
    # For each subscriber ID, there is a map of callback functions - useful
    # when there are multiple listeners
    _subscribers: dict[str, dict[str, Callable[[Event, _EventStreamSelf], None]]] # Callback now takes Event and EventStream
    _cur_id: int = 0
    _lock: threading.Lock
    _queue: queue.Queue[Event]
    _queue_thread: threading.Thread
    _queue_loop: asyncio.AbstractEventLoop | None
    _thread_pools: dict[str, dict[str, ThreadPoolExecutor]]
    _thread_loops: dict[str, dict[str, asyncio.AbstractEventLoop]]

    def __init__(self, sid: str, file_store: FileStore, user_id: str | None, agent_name: str | None = None):
        # Log session initialization
        logger.debug(f"Initializing EventStream for sid={sid}, user_id={user_id}, agent_name={agent_name}")
        self.sid = sid
        self.file_store = file_store
        self.user_id = user_id
        self.agent_name = agent_name
        self._stop_flag = threading.Event()
        self._closed = False
        self._queue: queue.Queue[Event] = queue.Queue()
        self._thread_pools = {}
        self._thread_loops = {}
        self._queue_loop = None
        self._queue_thread = threading.Thread(target=self._run_queue_loop, name=f"EventStreamQueue-{sid}-{agent_name or 'shared'}")
        self._queue_thread.daemon = True
        self._queue_thread.start()
        self._subscribers = {}
        self._lock = threading.Lock()
        self._cur_id = 0
        self.secrets = {}

        # load the stream
        self.__post_init__()
        

    def __post_init__(self) -> None:
        # Log retrieval of stored events
        logger.debug(f"Retrieving events for session {self.sid}, user {self.user_id}, agent {self.agent_name}")
        
        all_event_filenames = []

        # Path 1: Current agent-specific path
        events_dir_agent_specific = get_conversation_events_dir(self.sid, self.user_id, self.agent_name)
        try:
            all_event_filenames.extend(self.file_store.list(events_dir_agent_specific))
            logger.debug(f"Found {len(all_event_filenames)} events in agent-specific path: {events_dir_agent_specific}")
        except FileNotFoundError:
            logger.debug(f'No events found for session {self.sid}, agent {self.agent_name} at {events_dir_agent_specific}')

        # Path 2: Fallback to shared path if agent_name is specified and agent-specific path yielded no events
        # This helps load history if transitioning from shared to agent-specific for an existing session
        if self.agent_name and not all_event_filenames:
            events_dir_shared = get_conversation_events_dir(self.sid, self.user_id, None)
            try:
                shared_events = self.file_store.list(events_dir_shared)
                all_event_filenames.extend(shared_events)
                logger.debug(f"Found {len(shared_events)} events in shared path (fallback): {events_dir_shared}")
            except FileNotFoundError:
                logger.debug(f'No events found at shared path {events_dir_shared} either.')
        
        # Path 3: Legacy fallback (user_id/sid swap, shared events)
        # This is typically for older sessions before user_id was consistently in the primary path slot.
        # This should ideally also check a shared path (agent_name=None).
        if not all_event_filenames and self.user_id: # Only if user_id was present
            # Assuming the legacy structure had sid where user_id is now, and user_id where sid is now.
            # And it was a shared event log.
            events_dir_legacy_shared = get_conversation_events_dir(sid=self.user_id, user_id=self.sid, agent_name=None)
            try:
                legacy_events = self.file_store.list(events_dir_legacy_shared)
                all_event_filenames.extend(legacy_events)
                logger.debug(f"Found {len(legacy_events)} events in legacy shared path (fallback): {events_dir_legacy_shared}")
            except FileNotFoundError:
                logger.debug(f'No events found for session {self.sid} at legacy shared path {events_dir_legacy_shared}')
        
        # Deduplicate filenames in case fallbacks listed the same directory (e.g., agent_name=None initially)
        # This is unlikely if paths are truly distinct but safe.
        unique_event_filenames = sorted(list(set(all_event_filenames)))

        if not unique_event_filenames:
            self._cur_id = 0
            return

        # if we have events, we need to find the highest id to prepare for new events
        for event_str in unique_event_filenames:
            id_val = self._get_id_from_filename(event_str)
            if id_val >= self._cur_id:
                self._cur_id = id_val + 1
        logger.debug(f"Event stream for agent '{self.agent_name}' initialized. Next event ID will be: {self._cur_id}")


    def _init_thread_loop(self, subscriber_id: str, callback_id: str) -> None:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        if subscriber_id not in self._thread_loops:
            self._thread_loops[subscriber_id] = {}
        self._thread_loops[subscriber_id][callback_id] = loop

    def close(self) -> None:
        """Close the event stream, ensuring all pending events are written first."""
        # === VERIFICATION LOGS FOR STREAM.PY ===
        # In EventStream.close method:
        if self._closed:
            logger.info(f"🐬verify_fixes: EventStream already closed for {self.sid}/{self.agent_name}")
            return
        
        queue_size = self._queue.qsize()
        logger.info(f"🐬verify_fixes: Closing EventStream for {self.sid}/{self.agent_name} with {queue_size} events in queue")
        
        # Set closed flag to prevent new events
        self._closed = True
        
        # Give queue thread time to process remaining events
        max_wait = 5.0  # Maximum seconds to wait for queue to empty
        start_time = time.time()
        
        while not self._queue.empty() and (time.time() - start_time) < max_wait:
            current_size = self._queue.qsize()
            logger.info(f"🐬verify_fixes: Waiting for queue to flush... {current_size} events remaining")
            time.sleep(0.1)
        
        final_size = self._queue.qsize()
        if final_size == 0:
            logger.info(f"🐬verify_fixes: ✅ Successfully flushed all events before closing {self.sid}/{self.agent_name}")
        else:
            logger.warning(f"🐬verify_fixes: ⚠️ Closing with {final_size} events still in queue for {self.sid}/{self.agent_name}")
        
        # Now stop the processing thread
        self._stop_flag.set()
        if self._queue_thread.is_alive():
            self._queue_thread.join(timeout=5.0)
            if self._queue_thread.is_alive():
                logger.warning(
                    f"EventStream queue thread for sid={self.sid}, agent={self.agent_name} "
                    f"did not terminate gracefully."
                )
        
        # Clean up subscribers
        subscriber_ids = list(self._subscribers.keys())
        for subscriber_id in subscriber_ids:
            callback_ids = list(self._subscribers[subscriber_id].keys())
            for callback_id in callback_ids:
                self._clean_up_subscriber(subscriber_id, callback_id)
        
        # Clear any remaining items in queue
        while not self._queue.empty():
            try:
                self._queue.get_nowait()
            except queue.Empty:
                break
        
        logger.info(f"EventStream closed for sid={self.sid}, agent={self.agent_name}")

    def _clean_up_subscriber(self, subscriber_id: str, callback_id: str) -> None:
        logger.debug(f"Cleaning up subscriber {subscriber_id}/{callback_id} for agent {self.agent_name}")
        if subscriber_id not in self._subscribers:
            logger.warning(f'Subscriber not found during cleanup: {subscriber_id}')
            return
        if callback_id not in self._subscribers[subscriber_id]:
            logger.warning(f'Callback not found during cleanup: {callback_id}')
            return
        
        # Stop and close the asyncio event loop for the subscriber thread
        if (
            subscriber_id in self._thread_loops
            and callback_id in self._thread_loops[subscriber_id]
        ):
            loop = self._thread_loops[subscriber_id][callback_id]
            if loop.is_running():
                loop.call_soon_threadsafe(loop.stop) # Request stop
            # Give some time for tasks to finish, then close
            # Note: Direct loop.close() can be problematic if tasks are pending.
            # Consider a more robust shutdown if issues arise.
            try:
                # Ensure all tasks are given a chance to complete or cancel
                # This is a simplified shutdown. For robust handling, might need to gather all tasks and await/cancel them.
                # loop.run_until_complete(loop.shutdown_asyncgens()) # If using async generators
                # loop.run_until_complete(loop.shutdown_default_executor()) # If using default executor
                if not loop.is_closed():
                    loop.close()
            except Exception as e:
                logger.warning(
                    f'Error closing loop for {subscriber_id}/{callback_id} on agent {self.agent_name}: {e}'
                )
            del self._thread_loops[subscriber_id][callback_id]

        # Shutdown the ThreadPoolExecutor
        if (
            subscriber_id in self._thread_pools
            and callback_id in self._thread_pools[subscriber_id]
        ):
            pool = self._thread_pools[subscriber_id][callback_id]
            pool.shutdown(wait=True) # Wait for tasks to complete
            del self._thread_pools[subscriber_id][callback_id]

        del self._subscribers[subscriber_id][callback_id]
        logger.debug(f"Finished cleaning up subscriber {subscriber_id}/{callback_id} for agent {self.agent_name}")

    @staticmethod
    def _get_id_from_filename(filename: str) -> int:
        try:
            # Ensure we only split the actual filename, not directory parts
            return int(os.path.basename(filename).split('.')[0])
        except ValueError:
            logger.warning(f'get id from filename ({filename}) failed.')
            return -1

    def get_events(
        self,
        start_id: int = 0,
        end_id: int | None = None,
        reverse: bool = False,
        filter_out_type: tuple[type[Event], ...] | None = None,
        filter_hidden: bool = False,
    ) -> Iterable[Event]:
        """
        Retrieve events from the event stream, optionally filtering out events of a given type
        and events marked as hidden.

        Args:
            start_id: The ID of the first event to retrieve. Defaults to 0.
            end_id: The ID of the last event to retrieve. Defaults to the last event in the stream.
            reverse: Whether to retrieve events in reverse order. Defaults to False.
            filter_out_type: A tuple of event types to filter out. Typically used to filter out backend events from the agent.
            filter_hidden: If True, filters out events with the 'hidden' attribute set to True.

        Yields:
            Events from the stream that match the criteria.
        """
        # Log event retrieval parameters
        logger.debug(f"Retrieving events for session {self.sid}, user {self.user_id}, agent {self.agent_name}, start_id={start_id}, end_id={end_id}, reverse={reverse}")

        def should_filter(event: Event) -> bool:
            if filter_hidden and hasattr(event, 'hidden') and event.hidden:
                return True
            if filter_out_type is not None and isinstance(event, filter_out_type):
                return True
            return False

        if reverse:
            current_event_id = (self._cur_id - 1) if end_id is None else end_id
            while current_event_id >= start_id and should_continue():
                try:
                    event = self.get_event(current_event_id)
                    # quick probe 2 – inside events/stream.py get_events(), just before `if filter_hidden …`
                    if isinstance(event, PlanAction):
                        logger.info("PLAN‑DEBUG on read : hidden attr present? %s", hasattr(event, 'hidden'))
                    if not should_filter(event):
                        yield event
                except FileNotFoundError:
                    logger.debug(f'No event found for ID {current_event_id} (reverse iteration) on agent {self.agent_name}')
                current_event_id -= 1
        else:
            current_event_id = start_id
            while should_continue():
                if end_id is not None and current_event_id > end_id:
                    break
                try:
                    event = self.get_event(current_event_id)
                    # quick probe 2 – inside events/stream.py get_events(), just before `if filter_hidden …`
                    if isinstance(event, PlanAction):
                        logger.info("PLAN‑DEBUG on read : hidden attr present? %s", hasattr(event, 'hidden'))
                    if not should_filter(event):
                        yield event
                except FileNotFoundError:
                    logger.debug(f"No event found for ID {current_event_id} (forward iteration) on agent {self.agent_name}, stopping.")
                    break # Stop if an event ID is missing in sequential order
                current_event_id += 1

    def get_event(self, id: int) -> Event:
        # Path 1: Try with current agent_name and user_id
        filename_agent_specific = get_conversation_event_filename(self.sid, id, self.user_id, self.agent_name)
        try:
            content = self.file_store.read(filename_agent_specific)
            data = json.loads(content)
            evt = event_from_dict(data)
            # LOG LOCATION 2: in EventStream.get_event, just after event_from_dict
            logger.debug("STREAM‑LOAD: id=%s type=%s hidden=%s",
                         id, type(evt).__name__, getattr(evt, 'hidden', None))
            return evt
        except FileNotFoundError:
            logger.debug(f"Event id={id} not found at agent-specific path for agent '{self.agent_name}': {filename_agent_specific}")

            # Path 2: Fallback to shared path (agent_name=None) if an agent_name was originally specified
            if self.agent_name is not None:
                filename_shared = get_conversation_event_filename(self.sid, id, self.user_id, None)
                try:
                    content = self.file_store.read(filename_shared)
                    data = json.loads(content)
                    evt = event_from_dict(data)
                    # LOG LOCATION 2: in EventStream.get_event, just after event_from_dict (fallback path 1)
                    logger.debug("STREAM‑LOAD: id=%s type=%s hidden=%s",
                                 id, type(evt).__name__, getattr(evt, 'hidden', None))
                    logger.debug(f"Found event id={id} in shared path (fallback 1) for agent '{self.agent_name}': {filename_shared}")
                    return evt
                except FileNotFoundError:
                    logger.debug(f"Event id={id} not found at shared path for agent '{self.agent_name}': {filename_shared}")
            
            # Path 3: Legacy fallback (user_id/sid swap, shared events)
            # This is tried if user_id was present, as the original fallback logic implied.
            if self.user_id:
                # Assuming sid was old user_id, and user_id was old sid, and events were shared.
                filename_legacy_shared = get_conversation_event_filename(sid=self.user_id, id=id, user_id=self.sid, agent_name=None)
                try:
                    content = self.file_store.read(filename_legacy_shared)
                    data = json.loads(content)
                    evt = event_from_dict(data)
                    # LOG LOCATION 2: in EventStream.get_event, just after event_from_dict (fallback path 2)
                    logger.debug("STREAM‑LOAD: id=%s type=%s hidden=%s",
                                 id, type(evt).__name__, getattr(evt, 'hidden', None))
                    logger.debug(f"Found event id={id} in legacy shared path (fallback 2) for agent '{self.agent_name}': {filename_legacy_shared}")
                    return evt
                except FileNotFoundError:
                    logger.debug(f"Event id={id} not found at legacy shared path for agent '{self.agent_name}': {filename_legacy_shared}")

            # If all fallbacks fail, raise the error for the primary (agent-specific) path
            raise FileNotFoundError(f"Event file not found for id {id} for agent '{self.agent_name}' at primary path {filename_agent_specific} or any fallback paths.")

    def get_latest_event(self) -> Event:
        if self._cur_id == 0:
            raise FileNotFoundError(f"No events in the stream for agent '{self.agent_name}' to get the latest event.")
        return self.get_event(self._cur_id - 1)

    def get_latest_event_id(self) -> int:
        return self._cur_id - 1

    def subscribe(
        self,
        subscriber_id: EventStreamSubscriber,
        callback: Callable[[Event, _EventStreamSelf], None], # Callback now takes Event and EventStream
        callback_id: str,
    ) -> None:
        sub_id_val = subscriber_id.value
        initializer = partial(self._init_thread_loop, sub_id_val, callback_id) # Use .value for Enum
        # Using a more descriptive thread name prefix
        thread_name = f"EventStream-{self.sid}-{self.agent_name or 'shared'}-{sub_id_val}-{callback_id}"
        pool = ThreadPoolExecutor(max_workers=1, thread_name_prefix=thread_name, initializer=initializer)
        
        if sub_id_val not in self._subscribers:
            self._subscribers[sub_id_val] = {}
            self._thread_pools[sub_id_val] = {}

        if callback_id in self._subscribers[sub_id_val]:
            # Clean up existing before re-subscribing to avoid resource leaks
            logger.warning(f'Callback ID {callback_id} on subscriber {sub_id_val} for agent {self.agent_name} already exists. Cleaning up old one first.')
            self._clean_up_subscriber(sub_id_val, callback_id)
            # raise ValueError(
            #     f'Callback ID on subscriber {subscriber_id.value} already exists: {callback_id}'
            # )

        self._subscribers[sub_id_val][callback_id] = callback
        self._thread_pools[sub_id_val][callback_id] = pool
        logger.info(f"Subscribed {sub_id_val}/{callback_id} to event stream for sid={self.sid}, agent={self.agent_name or 'shared'}")


    def unsubscribe(
        self, subscriber_id: EventStreamSubscriber, callback_id: str
    ) -> None:
        sub_id_val = subscriber_id.value
        if sub_id_val not in self._subscribers:
            logger.warning(f'Subscriber not found during unsubscribe: {sub_id_val} for agent {self.agent_name}')
            return

        if callback_id not in self._subscribers[sub_id_val]:
            logger.warning(f'Callback not found during unsubscribe for {sub_id_val}: {callback_id} for agent {self.agent_name}')
            return

        self._clean_up_subscriber(sub_id_val, callback_id)
        logger.info(f"Unsubscribed {sub_id_val}/{callback_id} from event stream for sid={self.sid}, agent={self.agent_name or 'shared'}")


    def add_event(self, event: Event, source: EventSource) -> None:
        if event.id != Event.INVALID_ID:
            raise ValueError(
                f'Event already has an ID:{event.id}. It was probably added back to the EventStream for agent {self.agent_name} from inside a handler, triggering a loop.'
            )
        
        with self._lock:
            while True:
                candidate = self._cur_id
                filename = get_conversation_event_filename(
                    self.sid, candidate, self.user_id, self.agent_name
                )
                try:
                    # Check if file already exists by trying to read it
                    self.file_store.read(filename)
                    # If we get here, file exists - advance to next ID
                    self._cur_id += 1
                except FileNotFoundError:
                    # File doesn't exist, we can use this ID
                    event._id = candidate
                    self._cur_id = candidate + 1
                    break
        
        event_type_name = type(event).__name__
        logger.info(f'🔍plan_debugging: Adding {event_type_name} id={event.id} from {source.name} to stream for agent {self.agent_name or "shared"}')
        
        event._timestamp = datetime.now().isoformat()
        event._source = source  # type: ignore [attr-defined]
        data = event_to_dict(event)
        
        # Add logging here to see the serialized data
        if isinstance(event, PlanAction):
            logger.info(f'🔍plan_debugging: PlanAction serialized data: {json.dumps(data, indent=2)}')
        
        # quick probe 1 – inside events/stream.py add_event()
        if isinstance(event, PlanAction):
            logger.info("PLAN‑DEBUG on write: wait_for_response=%s  hidden=%s",
                        getattr(event, 'wait_for_response', None),
                        getattr(event, 'hidden', None))
        
        data = self._replace_secrets(data)
        
        if event.id is not None:
            filename_to_write = get_conversation_event_filename(self.sid, event.id, self.user_id, self.agent_name)
            logger.info(f"🔍plan_debugging: Writing {event_type_name} with id={event.id} to {filename_to_write}")
            try:
                # LOG LOCATION 1: in EventStream.add_event, just before write
                logger.debug("STREAM‑ADD: id=%s type=%s hidden=%s",
                             event.id, type(event).__name__, getattr(event, 'hidden', None))
                self.file_store.write(filename_to_write, json.dumps(data))
                logger.info(f"🔍plan_debugging: Successfully wrote {event_type_name} to storage")
                
                # Immediately read it back to verify
                if isinstance(event, PlanAction):
                    read_back = self.file_store.read(filename_to_write)
                    logger.info(f"🔍plan_debugging: Read back PlanAction from storage: {read_back}")
            except Exception as e:
                logger.error(f"🔍plan_debugging: Failed to write {event_type_name}: {e}", exc_info=True)
        
        self._queue.put(event)

    def set_secrets(self, secrets: dict[str, str]) -> None:
        self.secrets = secrets.copy()

    def update_secrets(self, secrets: dict[str, str]) -> None:
        self.secrets.update(secrets)

    def _replace_secrets(self, data: dict[str, Any]) -> dict[str, Any]:
        # Protect against very large or deeply nested data structures if they are not expected
        # This is a basic check; more sophisticated checks might be needed for production systems.
        MAX_DEPTH = 20 
        
        def recursive_replace(current_data, depth):
            if depth > MAX_DEPTH:
                logger.warning("Max recursion depth reached in _replace_secrets. Skipping deeper levels.")
                return current_data

            if isinstance(current_data, dict):
                new_dict = {}
                for key, value in current_data.items():
                    new_dict[key] = recursive_replace(value, depth + 1)
                return new_dict
            elif isinstance(current_data, list):
                new_list = []
                for item in current_data:
                    new_list.append(recursive_replace(item, depth + 1))
                return new_list
            elif isinstance(current_data, str):
                temp_val = current_data
                for secret_val in self.secrets.values():
                    if secret_val and isinstance(secret_val, str) and secret_val in temp_val: # Ensure secret_val is not empty and is a string
                        temp_val = temp_val.replace(secret_val, '<secret_hidden>')
                return temp_val
            return current_data

        return recursive_replace(data, 0)


    def _run_queue_loop(self) -> None:
        self._queue_loop = asyncio.new_event_loop()
        asyncio.set_event_loop(self._queue_loop)
        try:
            logger.debug(f"Starting event processing queue loop for sid={self.sid}, agent={self.agent_name or 'shared'}")
            self._queue_loop.run_until_complete(self._process_queue())
        except Exception as e:
            logger.error(f"Exception in _run_queue_loop for sid={self.sid}, agent={self.agent_name or 'shared'}: {e}", exc_info=True)
        finally:
            if self._queue_loop and not self._queue_loop.is_closed():
                self._queue_loop.close()
            logger.debug(f"Event processing queue loop stopped for sid={self.sid}, agent={self.agent_name or 'shared'}")


    async def _process_queue(self) -> None:
        """Process events from the queue, respecting the closed state."""
        while should_continue() and not self._stop_flag.is_set():
            event_to_process: Event | None = None
            try:
                # Don't accept new events if we're closed
                if self._closed and self._queue.empty():
                    logger.debug(
                        f"EventStream closed and queue empty for sid={self.sid}, "
                        f"agent={self.agent_name}. Stopping queue processing."
                    )
                    break
                    
                event_to_process = self._queue.get(timeout=0.1)
            except queue.Empty:
                await asyncio.sleep(0.01)
                continue
            
            if event_to_process is None:
                continue
            # Process the event to all subscribers
            subscriber_keys = list(self._subscribers.keys())
            for key_sub_id_val in subscriber_keys:
                if key_sub_id_val not in self._subscribers:
                    continue
                    
                callbacks_for_sub = self._subscribers[key_sub_id_val]
                callback_ids = list(callbacks_for_sub.keys())
                
                for cb_id in callback_ids:
                    if cb_id not in callbacks_for_sub:
                        continue
                    actual_callback = callbacks_for_sub[cb_id]
                    thread_pool = self._thread_pools.get(key_sub_id_val, {}).get(cb_id)
                    if thread_pool and not getattr(thread_pool, '_shutdown', True):
                        try:
                            future = thread_pool.submit(
                                actual_callback, event_to_process, self
                            )
                            future.add_done_callback(
                                self._make_error_handler(cb_id, key_sub_id_val)
                            )
                        except RuntimeError as e:
                            logger.error(
                                f"RuntimeError submitting task to pool for "
                                f"{key_sub_id_val}/{cb_id} (agent {self.agent_name}): {e}"
                            )
                        except Exception as e:
                            logger.error(
                                f"Error submitting task to pool for "
                                f"{key_sub_id_val}/{cb_id} (agent {self.agent_name}): {e}",
                                exc_info=True
                            )
                    elif thread_pool and getattr(thread_pool, '_shutdown', False):
                        logger.warning(
                            f"ThreadPoolExecutor for {key_sub_id_val}/{cb_id} "
                            f"(agent {self.agent_name}) is shutdown. Cannot submit event."
                        )
                    else:
                        logger.warning(
                            f"ThreadPoolExecutor not found or already shutdown for "
                            f"{key_sub_id_val}/{cb_id} (agent {self.agent_name})."
                        )
        
        logger.debug(
            f"Queue processing loop exited for sid={self.sid}, agent={self.agent_name}"
        )


    def _make_error_handler(
        self, callback_id: str, subscriber_id: str 
    ) -> Callable[[Any], None]:
        def _handle_callback_error(fut: Any) -> None:
            try:
                # This will raise any exception that occurred during callback execution
                fut.result(timeout=10.0) # Increased timeout for callbacks
            except asyncio.TimeoutError:
                logger.error(f'Timeout in event callback {callback_id} for subscriber {subscriber_id} on agent {self.agent_name}')
            except Exception as e:
                logger.error(
                    f'Error in event callback {callback_id} for subscriber {subscriber_id} on agent {self.agent_name}: {str(e)}',
                    exc_info=True # Log full traceback
                )
                # Depending on severity, you might want to re-raise or handle differently
                # For now, just logging. Re-raising might stop the event processing loop.
        return _handle_callback_error

    def filtered_events_by_source(self, source: EventSource) -> Iterable[Event]:
        for event in self.get_events():
            if event.source == source:
                yield event

    def _should_filter_event(
        self,
        event: Event,
        query: str | None = None,
        event_types: tuple[type[Event], ...] | None = None,
        source: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
    ) -> bool:
        """Check if an event should be filtered out based on the given criteria.

        Args:
            event: The event to check
            query: Text to search for in event content
            event_type: Filter by event type classes (e.g., (FileReadAction, ) ).
            source: Filter by event source
            start_date: Filter events after this date (ISO format)
            end_date: Filter events before this date (ISO format)

        Returns:
            bool: True if the event should be filtered out, False if it matches all criteria
        """
        if event_types and not isinstance(event, event_types):
            return True

        if source:
            if event.source is None or event.source.value != source:
                return True

        if start_date and event.timestamp is not None and event.timestamp < start_date:
            return True

        if end_date and event.timestamp is not None and event.timestamp > end_date:
            return True

        # Text search in event content if query provided
        if query:
            event_dict = event_to_dict(event)
            event_str = json.dumps(event_dict).lower()
            if query.lower() not in event_str:
                return True

        return False

    def get_matching_events(
        self,
        query: str | None = None,
        event_types: tuple[type[Event], ...] | None = None,
        source: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        start_id: int = 0,
        limit: int = 100,
        reverse: bool = False,
    ) -> list[Event]:
        """Get matching events from the event stream based on filters.

        Args:
            query: Text to search for in event content
            event_types: Filter by event type classes (e.g., (FileReadAction, ) ).
            source: Filter by event source
            start_date: Filter events after this date (ISO format)
            end_date: Filter events before this date (ISO format)
            start_id: Starting ID in the event stream. Defaults to 0
            limit: Maximum number of events to return. Must be between 1 and 100. Defaults to 100
            reverse: Whether to retrieve events in reverse order. Defaults to False.

        Returns:
            list: List of matching events (as dicts)

        Raises:
            ValueError: If limit is less than 1 or greater than 100
        """
        if not 1 <= limit <= 100:
            raise ValueError('Limit must be between 1 and 100')

        matching_events: list = []

        for event in self.get_events(start_id=start_id, reverse=reverse):
            if self._should_filter_event(
                event, query, event_types, source, start_date, end_date
            ):
                continue

            matching_events.append(event)

            # Stop if we have enough events
            if len(matching_events) >= limit:
                break

        return matching_events
'''