# /* FILE STATUS: COMPLETE
#  * Path: openhands/controller/agent_controller.py
#  * Action: REPLACE
#  */
import asyncio
import copy
import os
import traceback
from typing import TYPE_CHECKING, Callable, ClassVar, Type

import litellm  # noqa F401, ensure litellm is available
from litellm.exceptions import (  # noqa F401
    APIConnectionError,
    APIError,
    AuthenticationError,
    BadRequestError,
    ContextWindowExceededError,
    InternalServerError,
    NotFoundError,
    OpenAIError, # Base for some litellm errors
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
from openhands.core.schema import AgentState # AgentState enum
from openhands.events import (
    EventSource,
    EventStream,
    EventStreamSubscriber,
    RecallType, # For RecallAction
)
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentDelegateAction,
    AgentEngageAction, # New action
    AgentFinishAction,
    AgentRejectAction,
    ChangeAgentStateAction,
    CmdRunAction,
    IPythonRunCellAction,
    MessageAction,
    NullAction,
)
from openhands.events.action.agent import RecallAction
from openhands.events.event import Event
from openhands.events.observation import (
    AgentCondensationObservation,
    AgentDelegateObservation,
    AgentEngageObservation, # New observation
    AgentStateChangedObservation,
    ErrorObservation,
    NullObservation,
    Observation,
)
from openhands.events.serialization.event import event_to_trajectory, truncate_content
from openhands.llm.llm import LLM
from openhands.llm.metrics import Metrics, TokenUsage

if TYPE_CHECKING:
    from openhands.server.session.agent_session import AgentSession


TRAFFIC_CONTROL_REMINDER = (
    "Please click on resume button if you'd like to continue, or start a new task."
)


class AgentController:
    id: str # Unique ID for this controller instance (e.g., sid-AgentName)
    agent: Agent
    event_stream: EventStream # The specific event stream this controller writes to and reads primary events from
    state: State
    
    # Configuration for this agent and its potential sub-delegates
    max_iterations: int
    confirmation_mode: bool
    agent_to_llm_config: dict[str, LLMConfig]
    agent_configs: dict[str, AgentConfig]
    max_budget_per_task: float | None = None
    
    # For delegation to other initialized agents (Phase 2)
    agent_session_ref: 'AgentSession | None' = None 
    active_engagement_action_id: int | None = None # ID of AgentEngageAction this controller initiated

    # For sub-task delegation (original mechanism)
    parent: 'AgentController | None' = None
    delegate: 'AgentController | None' = None # Controller for a dynamically spawned sub-agent
    
    _pending_action: Action | None = None # Action awaiting execution or confirmation
    _closed: bool = False
    filter_out: ClassVar[tuple[type[Event], ...]] = ( # Events not typically shown in main history logs
        NullAction,
        NullObservation,
        ChangeAgentStateAction, # Handled internally by set_agent_state_to
        AgentStateChangedObservation, # Result of set_agent_state_to
    )
    _cached_first_user_message: MessageAction | None = None # Cache for performance
    _initial_max_iterations: int # To restore max_iterations on user interaction
    _initial_max_budget_per_task: float | None # To restore budget on user interaction
    
    # Utilities
    _stuck_detector: StuckDetector
    status_callback: Callable | None # For UI status updates
    _replay_manager: ReplayManager
    headless_mode: bool # If true, certain UI-related behaviors are disabled
    is_delegate: bool # If this controller itself is for a sub-delegate

        
    def __init__(
        self,
        agent: Agent,
        event_stream: EventStream,
        max_iterations: int,
        sid: str | None = None, # Now represents the controller's unique ID
        agent_session_ref: 'AgentSession | None' = None, # Added for Phase 2
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
        confirmation_mode: bool = False,
        initial_state: State | None = None,
        is_delegate: bool = False, # Is THIS controller a sub-delegate?
        headless_mode: bool = True,
        status_callback: Callable | None = None,
        replay_events: list[Event] | None = None,
    ):
        self.id = sid or f"{event_stream.sid}-{agent.name}" # Ensure unique ID
        self.agent = agent
        self.event_stream = event_stream # This agent's dedicated stream
        self.headless_mode = headless_mode
        self.is_delegate = is_delegate
        self.agent_session_ref = agent_session_ref # For inter-agent communication

        # Subscribe to own event stream if not a sub-delegate
        # Sub-delegates are fed events by their parent controller directly or via AgentSession routing
        if not self.is_delegate:
            # The callback_id for subscription should be unique for this controller instance
            # Using self.id ensures this, as self.id is now sid-AgentName
            self.event_stream.subscribe(
                EventStreamSubscriber.AGENT_CONTROLLER, self.on_event, self.id 
            )

        self.set_initial_state(
            state=initial_state,
            max_iterations=max_iterations,
            confirmation_mode=confirmation_mode,
        )
        self.max_budget_per_task = max_budget_per_task
        self.agent_to_llm_config = agent_to_llm_config or {}
        self.agent_configs = agent_configs or {}
        self._initial_max_iterations = max_iterations
        self._initial_max_budget_per_task = max_budget_per_task

        self._stuck_detector = StuckDetector(self.state)
        self.status_callback = status_callback
        self._replay_manager = ReplayManager(replay_events)
        
        self.active_engagement_action_id = None # Initialize for Phase 2
        
        logger.info(f"[Controller {self.id}] Initialized for agent: {agent.name} (is_delegate: {is_delegate}) "
                    f"using event stream for agent: {event_stream.agent_name or 'unknown'}")

    async def close(self, set_stop_state=True) -> None:
        if self._closed:
            logger.info(f"[Controller {self.id}] Already closed.")
            return
        logger.info(f"[Controller {self.id}] Closing controller for agent: {self.agent.name}")

        if self.delegate is not None: # If this controller has a sub-delegate
            logger.info(f"[Controller {self.id}] Closing its active sub-delegate: {self.delegate.id}")
            await self.delegate.close(set_stop_state=set_stop_state) 
            # No, don't set self.delegate = None here, it's needed for history merging.
            # It will be cleared if end_delegate is called.
        elif set_stop_state and self.state.agent_state not in [AgentState.FINISHED, AgentState.REJECTED, AgentState.ERROR, AgentState.STOPPED]:
            # Only set to STOPPED if not already in a terminal state.
            await self.set_agent_state_to(AgentState.STOPPED)

        # Finalize history for this controller's perspective
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        # Use current latest event ID from this controller's stream
        end_id = self.state.end_id if self.state.end_id >=0 else self.event_stream.get_latest_event_id()

        # Get events from this controller's specific event stream
        self.state.history = list(
            self.event_stream.get_events(
                start_id=start_id,
                end_id=end_id,
                reverse=False,
                filter_out_type=self.filter_out,
                filter_hidden=True,
            )
        )
        logger.debug(f"[Controller {self.id}] Finalized history with {len(self.state.history)} events from stream {self.event_stream.agent_name or 'unknown'}.")


        # Unsubscribe from its own event stream if it was a primary subscriber
        if not self.is_delegate:
            try:
                self.event_stream.unsubscribe(EventStreamSubscriber.AGENT_CONTROLLER, self.id)
                logger.info(f"[Controller {self.id}] Unsubscribed from its event stream.")
            except Exception as e:
                logger.error(f"[Controller {self.id}] Error unsubscribing from event stream: {e}", exc_info=True)

        self._closed = True
        logger.info(f"[Controller {self.id}] Controller for {self.agent.name} closed.")


    def log(self, level: str, message: str, extra: dict | None = None) -> None:
        # Prepend controller ID and agent name for clarity
        log_message = f"[Controller {self.id} | Agent {self.agent.name}] {message}"
        merged_extra = {'session_id': self.state.session_id, 'controller_id': self.id, 'agent_name': self.agent.name}
        if extra:
            merged_extra.update(extra)
        getattr(logger, level)(log_message, extra=merged_extra, stacklevel=2)

    def update_state_before_step(self):
        self.state.iteration += 1 # Global iteration for the session/task
        self.state.local_iteration += 1 # Iteration for this specific agent/controller instance
        self.log('debug', f"Before step: Global iter {self.state.iteration}, Local iter {self.state.local_iteration}")


    async def update_state_after_step(self):
        # Metrics are per-LLM call, specific to self.agent.llm
        self.state.local_metrics = copy.deepcopy(self.agent.llm.metrics)
        # self.state.metrics is the global/session metric, updated when sub-tasks finish or agent finishes.
        # For now, local_metrics are copied. If self.state.metrics should accumulate per step, merge here.
        # self.state.metrics.merge(self.state.local_metrics) # Uncomment if session metrics should update each step


    async def _react_to_exception(self, e: Exception):
        self.state.last_error = f'{type(e).__name__}: {str(e)}'
        self.log('error', f"Reacting to exception: {self.state.last_error}", {'traceback': traceback.format_exc()})
        
        err_id_for_status = ''
        if isinstance(e, AuthenticationError): err_id_for_status = 'STATUS$ERROR_LLM_AUTHENTICATION'
        elif isinstance(e, (ServiceUnavailableError, APIConnectionError, APIError)): err_id_for_status = 'STATUS$ERROR_LLM_SERVICE_UNAVAILABLE'
        elif isinstance(e, InternalServerError): err_id_for_status = 'STATUS$ERROR_LLM_INTERNAL_SERVER_ERROR'
        elif isinstance(e, BadRequestError) and 'ExceededBudget' in str(e): err_id_for_status = 'STATUS$ERROR_LLM_OUT_OF_CREDITS'
        elif isinstance(e, RateLimitError):
            await self.set_agent_state_to(AgentState.RATE_LIMITED)
            # RateLimitError might have specific retry-after info; could be passed to UI
            if self.status_callback: self.status_callback('error', 'STATUS$ERROR_LLM_RATE_LIMIT', f"Rate limited: {str(e)}")
            return

        if self.status_callback and err_id_for_status:
            self.status_callback('error', err_id_for_status, self.state.last_error)
        elif self.status_callback: # Generic error for UI
             self.status_callback('error', 'STATUS$ERROR_AGENT_STEP', f"Agent error: {self.state.last_error}")


        await self.set_agent_state_to(AgentState.ERROR)
        
    def step(self): # Public method to initiate a step
        # This ensures _step_with_exception_handling runs in the controller's event loop
        # If AgentController is managed by AgentSession, AgentSession's loop should be used.
        # For now, assumes a suitable loop is available or created by create_task.
        loop = asyncio.get_event_loop()
        loop.create_task(self._step_with_exception_handling())


    async def _step_with_exception_handling(self):
        try:
            await self._step()
        except Exception as e:
            # Log detailed error including traceback
            self.log('error', f"Unhandled exception in _step: {e}", {'traceback': traceback.format_exc()})
            
            # Determine if it's a known, potentially user-facing error type
            reported_exception = e
            if not isinstance(e, (Timeout, APIError, BadRequestError, NotFoundError, InternalServerError, AuthenticationError, RateLimitError, LLMContextWindowExceedError)):
                # For unknown errors, wrap it to provide a generic message to user
                self.log('warning', f"Unknown exception type during agent step: {type(e).__name__}. Reporting generic error.")
                reported_exception = RuntimeError(f'An unexpected error occurred: {e.__class__.__name__}. Please check logs or try again.')
            
            await self._react_to_exception(reported_exception)


    def should_step(self, event: Event) -> bool:
        # This controller should step if:
        # 1. It's not currently managing an active sub-delegate (self.delegate is None or delegate is finished)
        # 2. It's not waiting for a response from an engaged agent (self.state.agent_state != AWAITING_ENGAGEMENT_RESPONSE)
        # 3. The event is a trigger for this agent (e.g., User Message, or relevant Observation for this agent)

        if self.delegate is not None:
            delegate_state = self.delegate.get_agent_state()
            if delegate_state not in (AgentState.FINISHED, AgentState.ERROR, AgentState.REJECTED, AgentState.STOPPED):
                self.log('debug', f"Delegate {self.delegate.id} is active ({delegate_state}). Parent {self.id} should not step.")
                return False # Active sub-delegate, parent should wait.

        if self.state.agent_state == AgentState.AWAITING_ENGAGEMENT_RESPONSE:
            self.log('debug', f"Agent {self.agent.name} is AWAITING_ENGAGEMENT_RESPONSE. Should not step based on this event type: {type(event).__name__}.")
            return False # Waiting for another initialized agent.

        # Standard event-based triggers
        if isinstance(event, MessageAction) and event.source == EventSource.USER:
            return True # User message always triggers a step if agent is able
        
        if isinstance(event, Observation):
            # Relevant observations for this agent (i.e., not internal state changes or nulls from other sources)
            if isinstance(event, (AgentStateChangedObservation, NullObservation)): # Already filtered by self.filter_out usually
                return False 
            if isinstance(event, AgentDelegateObservation) and event.cause == (self.delegate.state.start_id -1 if self.delegate else -100): # Kludgy check, means result of sub-delegate for THIS controller
                 return True
            if isinstance(event, AgentEngageObservation) and event.original_engage_action_id == self.active_engagement_action_id:
                 return True # This is the response we were waiting for (handled by _handle_observation, which then allows step)
            
            # For other observations, assume they are relevant if this controller is in a runnable state.
            # This relies on the event stream being specific to this agent or events being correctly routed.
            return True 
        
        # AgentDelegateAction is handled by _handle_action to spawn a delegate; parent then waits.
        # AgentEngageAction is handled by _handle_action to engage another agent; parent then waits.
        # So, these actions themselves don't mean the *current* agent should take another LLM step immediately.
        return False


    def on_event(self, event: Event, source_stream: EventStream | None = None) -> None:
        # This method is the entry point for events from this controller's *own* event stream.
        # source_stream here will be self.event_stream.
        # If this controller also needs to listen to other streams (e.g. a global one), that's a different pattern.
        
        # If this controller has an active sub-delegate, forward the event if it's relevant to the delegate.
        # This logic is complex because events on the *parent's stream* might be for the sub-delegate
        # if the sub-delegate's actions/observations are being mirrored or if it's a user message for the sub-delegate.
        # The current model: sub-delegate has its own controller and stream. Parent gets AgentDelegateObservation.
        # So, events on *this* stream are for *this* agent, unless it's an AgentDelegateObservation that concludes a sub-delegate task.

        if self.delegate is not None:
            delegate_controller_state = self.delegate.get_agent_state()
            if delegate_controller_state not in (AgentState.FINISHED, AgentState.ERROR, AgentState.REJECTED, AgentState.STOPPED):
                # If the event is specifically for the delegate (e.g. an observation caused by delegate's action on ITS stream,
                # but somehow also appearing on parent's stream - unlikely with current setup)
                # OR if it's a user message that should be routed to delegate.
                # This path is less likely with agent-specific streams.
                # The main interaction point is AgentDelegateObservation.
                self.log('debug', f"Event {type(event).__name__} (id={event.id}) received by parent {self.id} "
                                  f"while sub-delegate {self.delegate.id} is active ({delegate_controller_state}). "
                                  "Normally, parent waits for AgentDelegateObservation.")
                # For now, assume events on this stream are for this controller unless explicitly AgentDelegateObservation.
                # If sub-delegate needs external events, they should go to its stream.
                # So, no direct forwarding here. Parent waits for AgentDelegateObservation.
                pass # Pass, will be handled by _on_event logic below
            elif isinstance(event, AgentDelegateObservation): # Result from sub-delegate
                 pass # Will be handled by _on_event
            else: # Sub-delegate is finished/errored, but parent got some other event.
                 self.log('debug', f"Sub-delegate {self.delegate.id} is in terminal state {delegate_controller_state}. "
                                   f"Parent {self.id} processing event {type(event).__name__} (id={event.id}).")
                 # Fall through to normal processing for the parent.
                 # Parent should call self.end_delegate() if it hasn't already upon receiving AgentDelegateObservation.

        # Standard processing for events on this controller's stream
        # Run in the controller's designated event loop
        loop = asyncio.get_event_loop()
        loop.create_task(self._on_event(event))


    async def _on_event(self, event: Event) -> None:
        if hasattr(event, 'hidden') and event.hidden:
            return

        await asyncio.sleep(0.01) # Give other tasks a chance

        # Add to this controller's history if not filtered out
        # This history is specific to this agent's actions and observations on its stream.
        if not any(isinstance(event, ft) for ft in self.filter_out):
            self.state.history.append(event)
            self.log('debug', f"Appended event {type(event).__name__} (id={event.id}, src={event.source}) to history for {self.agent.name}. History len: {len(self.state.history)}.")

        if isinstance(event, Action):
            await self._handle_action(event)
        elif isinstance(event, Observation):
            await self._handle_observation(event)

        if self.should_step(event):
            self.log('info', f"Event {type(event).__name__} (id={event.id}) triggered step for agent {self.agent.name}.")
            await self._step_with_exception_handling() # Make it async if step can be long
        else:
            self.log('debug', f"Event {type(event).__name__} (id={event.id}) did not trigger step for agent {self.agent.name}. Current state: {self.state.agent_state}")


    async def _handle_action(self, action: Action) -> None:
        self.log('debug', f"Handling action: {type(action).__name__} (id={action.id}, src={action.source})")
        
        if isinstance(action, ChangeAgentStateAction):
            await self.set_agent_state_to(action.agent_state)
        elif isinstance(action, MessageAction):
            await self._handle_message_action(action) # Handles recall for user/agent messages
        
        elif isinstance(action, AgentDelegateAction): # Current agent wants to spawn a sub-delegate
            self.log('info', f"Received AgentDelegateAction to agent type '{action.agent}'. Spawning sub-delegate.")
            await self.start_delegate(action) # This will create self.delegate
            # Parent controller now waits for AgentDelegateObservation from this sub-delegate.
            # It does not step until sub-delegate finishes. AgentState remains RUNNING or similar.

        elif isinstance(action, AgentEngageAction): # Current agent wants to engage another initialized agent
            self.log('info', f"Received AgentEngageAction for target '{action.target_agent_name}'. Routing via AgentSession.")
            if not self.agent_session_ref:
                self.log('error', "AgentSession reference not available. Cannot route AgentEngageAction.")
                err_obs = ErrorObservation(content="Cannot engage other agents: session communication error.")
                err_obs._cause = action.id
                self.event_stream.add_event(err_obs, EventSource.AGENT)
                return

            self.active_engagement_action_id = action.id # Mark that we're waiting for this
            try:
                # AgentSession will find the target controller and send it the task message.
                # Originating controller (self) transitions to AWAITING_ENGAGEMENT_RESPONSE.
                await self.agent_session_ref.route_engagement(self, action) 
                await self.set_agent_state_to(AgentState.AWAITING_ENGAGEMENT_RESPONSE)
                self.log('info', f"Agent {self.agent.name} now AWAITING_ENGAGEMENT_RESPONSE for action {action.id}.")
            except Exception as e:
                self.log('error', f"Error routing engagement action {action.id}: {e}", {'traceback': traceback.format_exc()})
                err_obs = ErrorObservation(content=f"Failed to engage {action.target_agent_name}: {str(e)}")
                err_obs._cause = action.id
                self.event_stream.add_event(err_obs, EventSource.AGENT)
                self.active_engagement_action_id = None # Clear pending engagement on error
                await self.set_agent_state_to(AgentState.RUNNING) # Or ERROR, depending on policy
            return # Return after initiating engagement or handling error

        elif isinstance(action, AgentFinishAction):
            self.log('info', f"Agent {self.agent.name} produced AgentFinishAction.")
            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics) # Merge local LLM costs into session global
            await self.set_agent_state_to(AgentState.FINISHED)
        
        elif isinstance(action, AgentRejectAction):
            self.log('info', f"Agent {self.agent.name} produced AgentRejectAction.")
            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.REJECTED)
        
        # For other actions (CmdRun, FileWrite etc.), if they are runnable (self._pending_action is set in _step),
        # they are added to the event stream. The Runtime will pick them up from this stream, execute,
        # and put an Observation back onto this same stream. _handle_observation will then process it.


    async def _handle_observation(self, observation: Observation) -> None:
        obs_to_print = copy.deepcopy(observation)
        if hasattr(obs_to_print, 'content') and len(obs_to_print.content) > (self.agent.llm.config.max_message_chars or 500): # Fallback max_message_chars
            obs_to_print.content = truncate_content(obs_to_print.content, self.agent.llm.config.max_message_chars)
        
        log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
        self.log(log_level, f"Handling observation: {str(obs_to_print)} (cause: {observation.cause})", {'msg_type': 'OBSERVATION'})

        if observation.llm_metrics: # If observation carries LLM metrics (e.g. from a tool call via LLM)
            self.agent.llm.metrics.merge(observation.llm_metrics)

        # Standard runnable action completion (CmdOutputObservation, FileReadObservation etc.)
        if self._pending_action and self._pending_action.id == observation.cause:
            if self.state.agent_state == AgentState.AWAITING_USER_CONFIRMATION:
                self.log('debug', "Observation received while AWAITING_USER_CONFIRMATION. Action remains pending.")
                return # Don't clear pending action or change state yet
            
            self.log('debug', f"Observation {type(observation).__name__} matches pending action {type(self._pending_action).__name__} (id={self._pending_action.id}).")
            self._pending_action = None # Action has been executed and observed
            
            if self.state.agent_state == AgentState.USER_CONFIRMED: # Action was confirmed and now observed
                await self.set_agent_state_to(AgentState.RUNNING)
            elif self.state.agent_state == AgentState.USER_REJECTED: # Action was rejected
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT) # Or whatever state follows rejection
            # If RUNNING, it remains RUNNING, agent will process this observation in next step.
            return # End processing for this observation type

        elif isinstance(observation, AgentDelegateObservation): # Result from a sub-delegate
            self.log('info', f"Received AgentDelegateObservation from sub-delegate. Outputs: {observation.outputs}")
            # Parent agent (this controller) should now process this observation.
            # end_delegate() should have been called by the parent controller that spawned the delegate,
            # or it will be called now if this observation is the trigger.
            # For now, assume the observation itself is the data for the parent agent to continue.
            # The parent's state should already be RUNNING or ready to become RUNNING.
            # If self.delegate is still set, we might need to call end_delegate here.
            if self.delegate and self.delegate.id.endswith("-delegate"): # Check if it's the sub-delegate an instance of this controller is managing
                 # Check if delegate is truly finished based on the observation's content or status
                 # This observation comes from event_stream via _on_event, not directly from end_delegate.
                 # It means the *sub-delegate's controller* produced this.
                 # The parent (this controller) now gets to react to it.
                 self.log('debug', f"AgentDelegateObservation received. Current controller state: {self.state.agent_state}. Sub-delegate {self.delegate.id} state: {self.delegate.get_agent_state()}")
                 # No specific state change needed here by parent based *only* on receiving this,
                 # unless it implies the parent was waiting. Parent's next step() will use this observation.
                 # Parent calls end_delegate AFTER its agent processes this observation and decides what to do next, or if delegate errored.
                 # However, if the observation implies terminal state for delegate, can call end_delegate.
                 # For now, let delegate's controller handle its lifecycle via its own events.
                 # This AgentDelegateObservation is for the PARENT agent to consume.
                 pass


        elif isinstance(observation, AgentEngageObservation): # Result from an engaged pre-initialized agent
            self.log('info', f"Received AgentEngageObservation. Original action ID: {observation.original_engage_action_id}, Status: {observation.status}")
            if self.active_engagement_action_id == observation.original_engage_action_id:
                self.log('info', f"This AgentEngageObservation matches active engagement for agent {self.agent.name}.")
                # The agent was AWAITING_ENGAGEMENT_RESPONSE. Now it gets this observation.
                # Its next step() will process this observation.
                # State transition back to RUNNING will allow agent.step() to be called.
                await self.set_agent_state_to(AgentState.RUNNING)
                # active_engagement_action_id is cleared by set_agent_state_to
            else:
                self.log('warning', f"Received AgentEngageObservation for action ID {observation.original_engage_action_id}, "
                                   f"but agent {self.agent.name} was expecting {self.active_engagement_action_id} or none. Ignoring.")
            return

        elif isinstance(observation, ErrorObservation):
            self.log('warning', f"ErrorObservation received: {observation.content}")
            # If an ErrorObservation is not tied to a pending_action, it might be a general error.
            # Agent might need to react to this in its step().
            # Current state might transition to ERROR or RUNNING depending on agent logic.
            # For now, if not from a pending action, let agent's next step handle it.
            # If it *was* from a pending action, _pending_action would be cleared above.
            if self.state.agent_state != AgentState.ERROR: # Avoid error loop if already in error
                 # This ErrorObservation becomes input to the agent's next LLM call
                 pass 
            return
            
        # For other observations not tied to a pending action, they become input for the agent's next step.


    async def _handle_message_action(self, action: MessageAction) -> None:
        log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
        self.log(log_level, str(action), {'msg_type': 'ACTION', 'event_source': action.source.value})

        if action.source == EventSource.USER:
            # Extend max iterations for user interaction (if not headless)
            if self._initial_max_iterations is not None and not self.headless_mode:
                if self.state.iteration >= self.state.max_iterations: # Only extend if actually at limit
                    self.state.max_iterations = self.state.iteration + self._initial_max_iterations
                    self.log('debug', f'Extended max iterations to {self.state.max_iterations} after user message.')
                if self.state.traffic_control_state != TrafficControlState.NORMAL: # Resume if paused/throttling
                    self.state.traffic_control_state = TrafficControlState.NORMAL
                    self.log('info', "Traffic control reset to NORMAL due to user message.")
            
            # Trigger recall for workspace context or knowledge based on message
            first_user_msg_for_this_agent = self._first_user_message() # Specific to this agent's history segment
            is_first_for_agent = (action.id == first_user_msg_for_this_agent.id) if first_user_msg_for_this_agent else (self.state.local_iteration == 0)

            recall_type = RecallType.WORKSPACE_CONTEXT if is_first_for_agent else RecallType.KNOWLEDGE
            recall_action = RecallAction(query=action.content, recall_type=recall_type)
            self._pending_action = recall_action # Memory will respond to this
            # Add recall action to this agent's stream. Memory is listening.
            self.event_stream.add_event(recall_action, EventSource.USER) # USER initiated this recall chain
            
            if self.get_agent_state() != AgentState.RUNNING:
                await self.set_agent_state_to(AgentState.RUNNING)
        
        elif action.source == EventSource.AGENT: # An agent sending a message (e.g., to user or for logging)
            # Agent messages can also trigger knowledge recall
            recall_action = RecallAction(query=action.content, recall_type=RecallType.KNOWLEDGE)
            self._pending_action = recall_action
            self.event_stream.add_event(recall_action, EventSource.AGENT) # AGENT initiated this recall

            if action.wait_for_response: # If agent explicitly states it's waiting for user
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
        

    def _reset(self) -> None:
        self.log('info', f"Resetting controller state for agent {self.agent.name}.")
        # Handle pending runnable actions that were not observed (e.g., due to stop/error)
        if self._pending_action and hasattr(self._pending_action, 'tool_call_metadata'):
            found_obs = any(
                isinstance(e, Observation) and e.tool_call_metadata == self._pending_action.tool_call_metadata
                for e in self.state.history # Check this agent's history
            )
            if not found_obs:
                err_obs = ErrorObservation(content='The action was interrupted before execution completed.')
                err_obs.tool_call_metadata = self._pending_action.tool_call_metadata
                err_obs._cause = self._pending_action.id
                self.event_stream.add_event(err_obs, EventSource.AGENT) # Error on this agent's stream
        
        self._pending_action = None
        self.active_engagement_action_id = None # Clear pending engagement
        self.agent.reset() # Reset the underlying agent (e.g., LLM state)
        # Don't reset self.state.history here, it's managed by event stream loading.


    async def set_agent_state_to(self, new_state: AgentState) -> None:
        if new_state == self.state.agent_state:
            return
        
        old_state = self.state.agent_state
        self.log('info', f'Transitioning agent state from {old_state} to {new_state}')
        self.state.agent_state = new_state

        if new_state in (AgentState.STOPPED, AgentState.ERROR):
            await self.update_state_after_step() # Sync metrics
            self.state.metrics.merge(self.state.local_metrics) # Merge local into global/session metrics
            self._reset() # Full reset of agent and pending actions
        
        elif old_state == AgentState.AWAITING_ENGAGEMENT_RESPONSE and new_state == AgentState.RUNNING:
            # Coming out of waiting for an engaged agent
            self.active_engagement_action_id = None 
            self.log('debug', "Cleared active_engagement_action_id.")

        elif new_state == AgentState.RUNNING and old_state == AgentState.PAUSED:
            if self.state.traffic_control_state == TrafficControlState.THROTTLING:
                self.state.traffic_control_state = TrafficControlState.PAUSED # User override
                if not self.headless_mode: # Extend limits if user resumes
                    if self.state.iteration >= self.state.max_iterations and self._initial_max_iterations is not None:
                        self.state.max_iterations += self._initial_max_iterations
                    if self.max_budget_per_task is not None and self._initial_max_budget_per_task is not None and \
                       self.state.metrics.accumulated_cost >= self.max_budget_per_task:
                        self.max_budget_per_task += self._initial_max_budget_per_task
                self.log('info', "Resumed from throttling by user request. Limits potentially extended.")
        
        elif self._pending_action and new_state in (AgentState.USER_CONFIRMED, AgentState.USER_REJECTED):
            # Update and re-post pending action with confirmation status
            # This is for actions that require user confirmation (CmdRun, IPythonRunCell)
            current_pending_action = self._pending_action # Capture before it might be reset
            if hasattr(current_pending_action, 'thought'): current_pending_action.thought = ''
            current_pending_action.confirmation_state = ActionConfirmationStatus.CONFIRMED if new_state == AgentState.USER_CONFIRMED else ActionConfirmationStatus.REJECTED
            current_pending_action._id = None # Reset ID to make it a new event
            self.event_stream.add_event(current_pending_action, EventSource.AGENT)
            # self._pending_action may or may not be cleared here depending on whether an obs is expected immediately.
            # For confirmed actions, an observation is expected. For rejected, usually not.
            # It's cleared when the corresponding observation comes or if agent moves to AWAITING_USER_INPUT.

        # Emit AgentStateChangedObservation to this agent's stream
        reason = self.state.last_error if new_state == AgentState.ERROR else ''
        self.event_stream.add_event(
            AgentStateChangedObservation(content='', agent_state=new_state.value, reason=reason), # Ensure agent_state is string value
            EventSource.ENVIRONMENT, # State changes are from environment perspective
        )


    def get_agent_state(self) -> AgentState:
        return self.state.agent_state

    # start_delegate and end_delegate manage sub-delegates (original mechanism)
    async def start_delegate(self, action: AgentDelegateAction) -> None:
        self.log('info', f"Starting sub-delegate of type '{action.agent}' for task: {action.inputs.get('task', 'N/A')}")
        try:
            agent_cls: Type[Agent] = Agent.get_cls(action.agent)
        except Exception as e:
            self.log('error', f"Failed to get class for sub-delegate '{action.agent}': {e}")
            self.event_stream.add_event(ErrorObservation(content=f"Cannot create sub-delegate '{action.agent}': Not found."), EventSource.AGENT)
            return

        # Configs for the sub-delegate
        delegate_agent_config = self.agent_configs.get(action.agent, self.agent.config) # Fallback to parent's agent config type
        delegate_llm_config = self.agent_to_llm_config.get(action.agent, self.agent.llm.config) # Fallback to parent's LLM config
        
        delegate_llm = LLM(config=delegate_llm_config, retry_listener=self._notify_on_llm_retry)
        
        try:
            delegate_agent_instance = agent_cls(llm=delegate_llm, config=delegate_agent_config, role=action.role) if action.role else agent_cls(llm=delegate_llm, config=delegate_agent_config)
        except TypeError: # If role is not accepted
             delegate_agent_instance = agent_cls(llm=delegate_llm, config=delegate_agent_config)


        # State for the sub-delegate's controller
        delegate_state = State(
            session_id=self.state.session_id, # Same session
            inputs=action.inputs or {},
            iteration=self.state.iteration, # Inherits global iteration count
            max_iterations=self.state.max_iterations, # Inherits max iterations
            delegate_level=self.state.delegate_level + 1,
            metrics=self.state.metrics, # Shares session-global metrics object
            # Sub-delegate starts reading from the current end of PARENT's stream.
            # This is because AgentDelegateObservation will be posted on PARENT's stream.
            # If sub-delegates had their own streams, this would be different.
            start_id=self.event_stream.get_latest_event_id() + 1,
            confirmation_mode=self.confirmation_mode, # Inherit confirmation mode
        )

        # Create the sub-delegate controller. It's marked `is_delegate=True`.
        # It uses the PARENT's event stream. This is key to the original delegation model.
        self.delegate = AgentController(
            sid=f"{self.id}-delegate-{self.state.local_iteration}", # Unique ID for the sub-delegate controller
            agent=delegate_agent_instance,
            event_stream=self.event_stream, # Uses PARENT'S stream
            max_iterations=self.state.max_iterations,
            max_budget_per_task=self.max_budget_per_task,
            agent_to_llm_config=self.agent_to_llm_config, # Pass down for further nesting
            agent_configs=self.agent_configs, # Pass down
            initial_state=delegate_state,
            is_delegate=True, # Critical: this controller is a sub-delegate
            headless_mode=self.headless_mode,
            status_callback=self.status_callback, # Can share status callback
            agent_session_ref=self.agent_session_ref # Pass down session ref
        )
        self.delegate.parent = self # Link back to parent controller
        self.log('info', f"Sub-delegate controller {self.delegate.id} created for {action.agent}.")

        # Post the initial task to the sub-delegate by adding a MessageAction to the (parent's) stream.
        # The sub-delegate's controller (self.delegate) will pick this up via its on_event subscription.
        task_content_for_delegate = action.inputs.get('task') or action.inputs.get('command') or "No specific task content provided."
        initial_task_msg = MessageAction(content=f"TASK_FOR_DELEGATE: {task_content_for_delegate}", source=EventSource.USER) # Simulate user giving task
        
        # This event is added to the PARENT's stream. The sub-delegate's controller is listening to this same stream.
        self.event_stream.add_event(initial_task_msg, EventSource.USER) # USER source to trigger step in delegate
        await self.delegate.set_agent_state_to(AgentState.RUNNING) # Start the delegate
        self.log('info', f"Task posted to sub-delegate {self.delegate.id}. Parent {self.id} will now await AgentDelegateObservation.")


    async def end_delegate(self) -> None: # Called by parent when sub-delegate finishes/errors
        if self.delegate is None:
            self.log('warning', "Attempted to end sub-delegate, but no active sub-delegate found.")
            return

        self.log('info', f"Ending sub-delegate: {self.delegate.id}")
        delegate_final_state = self.delegate.get_agent_state()
        delegate_outputs = self.delegate.state.outputs if self.delegate.state else {}
        
        # Sync iteration counter from sub-delegate back to parent
        self.state.iteration = self.delegate.state.iteration 

        await self.delegate.close(set_stop_state=False) # Close sub-delegate controller (don't let it set its own final state on stream)

        # Create AgentDelegateObservation on the PARENT's stream
        obs_content = f"Sub-delegate {self.delegate.agent.name} finished with state {delegate_final_state}."
        if delegate_outputs: obs_content += f" Outputs: {delegate_outputs}"
        
        delegate_obs = AgentDelegateObservation(
            outputs=delegate_outputs, 
            content=obs_content,
            # Cause should be the AgentDelegateAction ID that spawned this sub-delegate.
            # This requires storing that action ID when delegate starts, or finding it in history.
            # For now, this might be tricky. Assuming AgentDelegateAction was `self._pending_action` before spawning.
            # This needs a robust way to link. For now, we'll assume the latest AgentDelegateAction in history.
        )
        # Find the original AgentDelegateAction from history to set the cause
        # This is imperfect; a direct link would be better.
        original_delegate_action = None
        for event_in_history in reversed(self.state.history):
            if isinstance(event_in_history, AgentDelegateAction) and event_in_history.agent == self.delegate.agent.name:
                 # A better check would be if this action directly led to this delegate instance.
                 # For now, using name and hoping it's the most recent.
                 original_delegate_action = event_in_history
                 break
        if original_delegate_action:
            delegate_obs._cause = original_delegate_action.id

        self.event_stream.add_event(delegate_obs, EventSource.AGENT) # Observation for the PARENT agent
        self.log('info', f"Posted AgentDelegateObservation to parent stream for sub-delegate {self.delegate.id} completion.")

        self.delegate = None # Clear the sub-delegate reference
        await self.set_agent_state_to(AgentState.RUNNING) # Parent agent can now continue


    async def _step(self) -> None:
        current_agent_state = self.get_agent_state()
        if current_agent_state != AgentState.RUNNING:
            self.log('debug', f"Not in RUNNING state (is {current_agent_state}). Skipping agent.step().")
            return

        if self._pending_action and self._pending_action.runnable and \
           getattr(self._pending_action, 'confirmation_state', None) != ActionConfirmationStatus.AWAITING_CONFIRMATION:
            # If a runnable action is pending (e.g. from recall) but not yet confirmed/executed, don't take another LLM step.
            # Exception: if it's awaiting confirmation, it's fine, UI will handle it.
            self.log('debug', f"Runnable action {type(self._pending_action).__name__} is pending. Skipping agent.step().")
            return
            
        if self.state.agent_state == AgentState.AWAITING_ENGAGEMENT_RESPONSE: # Double check
            self.log('debug', f"Still AWAITING_ENGAGEMENT_RESPONSE. Skipping agent.step().")
            return

        self.log('info', f"Executing LLM step. Delegate Lvl: {self.state.delegate_level}, Local Iter: {self.state.local_iteration}, Global Iter: {self.state.iteration}", 
                   extra={'msg_type': 'STEP'})

        # Traffic control checks
        stop_due_to_limit = False
        if self.state.iteration >= self.state.max_iterations:
            stop_due_to_limit = await self._handle_traffic_control('iteration', self.state.iteration, self.state.max_iterations)
        if not stop_due_to_limit and self.max_budget_per_task is not None:
            current_cost = self.state.metrics.accumulated_cost # Global session cost
            if current_cost >= self.max_budget_per_task: # Use >=
                stop_due_to_limit = await self._handle_traffic_control('budget', current_cost, self.max_budget_per_task)
        if stop_due_to_limit:
            self.log('warning', "Stopping agent step due to traffic control limit.")
            return

        if self._is_stuck():
            self.log('error', "Agent is stuck in a loop.")
            await self._react_to_exception(AgentStuckInLoopError('Agent got stuck in a loop'))
            return

        self.update_state_before_step() # Increment counters
        
        action_from_agent: Action = NullAction() # Default to NullAction

        if self._replay_manager.should_replay():
            action_from_agent = self._replay_manager.step()
            self.log('info', f"Replaying action: {type(action_from_agent).__name__}")
        else:
            try:
                self.log('debug', f"Calling agent.step() for {self.agent.name}")
                action_from_agent = self.agent.step(self.state) # LLM call happens here
                if action_from_agent is None: # Agent should always return an action
                    self.log('error', f"Agent {self.agent.name} returned None from step(). Defaulting to NullAction.")
                    action_from_agent = NullAction() # Ensure action is never None
                self.log('info', f"Agent {self.agent.name} proposed action: {type(action_from_agent).__name__}")
                action_from_agent._source = EventSource.AGENT # Mark source
            except (LLMMalformedActionError, LLMNoActionError, LLMResponseError,
                    FunctionCallValidationError, FunctionCallNotExistsError) as e:
                self.log('error', f"LLM or action validation error: {e}")
                self.event_stream.add_event(ErrorObservation(content=str(e)), EventSource.AGENT)
                return # Don't proceed with this malformed/missing action
            except (ContextWindowExceededError, BadRequestError, OpenAIError) as e: # LiteLLM errors
                error_str = str(e).lower()
                is_context_window_error = ('contextwindowexceedederror' in error_str or 
                                           'prompt is too long' in error_str or 
                                           'input length and `max_tokens` exceed context limit' in error_str or
                                           isinstance(e, ContextWindowExceededError))
                
                if is_context_window_error:
                    self.log('warning', "Context window exceeded.")
                    if self.agent.config.enable_history_truncation: # Check agent's config
                        self._handle_long_context_error() # Truncates history, adds obs, agent will retry
                        return
                    else: # History truncation disabled, raise specific error
                        await self._react_to_exception(LLMContextWindowExceedError(str(e)))
                        return 
                else: # Other LiteLLM/OpenAI error
                    await self._react_to_exception(e) # Let _react_to_exception handle it
                    return
            except Exception as e: # Catch-all for unexpected errors in agent.step()
                 self.log('error', f"Unexpected error in agent.step() for {self.agent.name}: {e}", {'traceback': traceback.format_exc()})
                 await self._react_to_exception(e)
                 return


        # Post-processing the action from agent
        if action_from_agent.runnable: # If action needs execution by Runtime (CmdRun, FileWrite, etc.)
            if self.state.confirmation_mode and type(action_from_agent) in [CmdRunAction, IPythonRunCellAction]:
                action_from_agent.confirmation_state = ActionConfirmationStatus.AWAITING_CONFIRMATION
                await self.set_agent_state_to(AgentState.AWAITING_USER_CONFIRMATION)
            
            # This action will be executed by Runtime. Store it as pending.
            # Runtime will pick it from this agent's event stream.
            self._pending_action = action_from_agent
            self.log('debug', f"Action {type(action_from_agent).__name__} is runnable and now pending execution.")

        elif isinstance(action_from_agent, AgentEngageAction):
            # This is handled by _handle_action, which will set state to AWAITING_ENGAGEMENT_RESPONSE.
            # No need to set _pending_action here as it's not "runnable" by Runtime in the same way.
            # _handle_action takes care of routing it.
            pass # _handle_action will be called when this action is added to stream.

        if not isinstance(action_from_agent, NullAction):
            self._prepare_metrics_for_frontend(action_from_agent) # Attach LLM cost metrics to action
            self.event_stream.add_event(action_from_agent, getattr(action_from_agent, '_source', EventSource.AGENT))
            # _handle_action or _handle_observation will be called due to this event on stream.
        
        await self.update_state_after_step() # Update local metrics after step

        if not isinstance(action_from_agent, NullAction): # Log non-null actions
            log_level_action = 'info' if LOG_ALL_EVENTS else 'debug'
            action_log_str = str(action_from_agent)
            if len(action_log_str) > 300 : action_log_str = action_log_str[:300] + "..." # Truncate long actions for logging
            self.log(log_level_action, f"Logged action: {action_log_str}", {'msg_type': 'ACTION'})


    def _notify_on_llm_retry(self, retries: int, max_retries_val: int) -> None: # max renamed
        if self.status_callback:
            self.status_callback('info', 'STATUS$LLM_RETRY', f'Retrying LLM request, {retries} / {max_retries_val}')

    async def _handle_traffic_control(self, limit_type: str, current_val: float, max_val: float) -> bool:
        stop_step = False
        if self.state.traffic_control_state == TrafficControlState.PAUSED: # Was paused by user, now allow one more cycle perhaps
            self.log('info', f"Traffic control limit ({limit_type}) hit, but was PAUSED by user. Resetting to NORMAL and continuing step.")
            self.state.traffic_control_state = TrafficControlState.NORMAL # Allow this step
        else: # Normal hit, transition to THROTTLING
            self.state.traffic_control_state = TrafficControlState.THROTTLING
            limit_msg = f"Agent reached maximum {limit_type}. Current: {current_val:.0f if limit_type == 'iteration' else current_val:.2f}, Max: {max_val:.0f if limit_type == 'iteration' else max_val:.2f}."
            
            if self.headless_mode:
                self.log('error', f"{limit_msg} Stopping in headless mode.")
                await self._react_to_exception(RuntimeError(limit_msg)) # This sets state to ERROR
            else: # In UI mode, set to PAUSED and inform user
                self.log('warning', f"{limit_msg} Pausing. User can resume via UI.")
                await self.set_agent_state_to(AgentState.PAUSED) # Agent is PAUSED, UI shows reminder
                if self.status_callback: self.status_callback('info', f'STATUS$LIMIT_REACHED_{limit_type.upper()}', f"{limit_msg} {TRAFFIC_CONTROL_REMINDER}")
            stop_step = True # Signal to stop current _step execution
        return stop_step

    def get_state(self) -> State: # Returns the entire State object for this controller
        return self.state

    def set_initial_state(self, state: State | None, max_iterations: int, confirmation_mode: bool = False) -> None:
        if state is None: # Create a new state if none provided (e.g. fresh session for this agent)
            self.state = State(
                session_id=self.id.split('-')[0], # Base session ID part
                max_iterations=max_iterations,
                confirmation_mode=confirmation_mode,
                # start_id for history will be 0 for a new state.
            )
            self.state.start_id = 0 # Explicitly set for new state
            self.log('debug', f"Created new state. start_id: {self.state.start_id}")
        else: # Use provided initial_state (e.g. from sub-delegate creation or session restoration)
            self.state = state
            if self.state.start_id < 0: self.state.start_id = 0 # Ensure start_id is non-negative
            self.log('debug', f"Using provided initial state. start_id: {self.state.start_id}")
        
        # Initialize history from this controller's event stream
        self._init_history()

    def get_trajectory(self, include_screenshots: bool = False) -> list[dict]:
        if not self._closed:
             self.log('warning', "get_trajectory called on an open controller. History might be incomplete.")
        # Uses self.state.history which should be finalized upon close or accurately reflect current loaded history.
        return [event_to_trajectory(event, include_screenshots) for event in self.state.history]

    def _init_history(self) -> None:
        # Initializes self.state.history from self.event_stream
        # This method should correctly handle loading events specific to this controller's context,
        # especially considering self.state.start_id and self.state.end_id if set from a restored session.

        # Define range of events to fetch for this specific agent controller
        # For a new controller, start_id is 0. For a restored one, it's from the saved state.
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        # end_id is -1 for "up to latest" unless specified (e.g. restored state from a finished session)
        latest_event_id_on_stream = self.event_stream.get_latest_event_id()
        end_id = self.state.end_id if self.state.end_id >= 0 else latest_event_id_on_stream

        self.log('debug', f"Initializing history from event stream '{self.event_stream.agent_name or 'unknown'}' events {start_id} to {end_id}. Current latest_id on stream: {latest_event_id_on_stream}")

        # Safety check for IDs
        if start_id > end_id +1 and end_id != -1 : # end_id can be -1 for "no events yet"
            self.log('warning', f"start_id {start_id} is greater than end_id {end_id}. History will be empty.")
            self.state.history = []
            return

        loaded_events: list[Event] = []
        
        # Handle truncation point if set (e.g., after context window exceeded)
        # This logic might need adjustment based on how truncation_id is used with agent-specific streams.
        # For now, assume it's relative to this controller's event history segment.
        first_msg_event = None
        effective_start_id = start_id

        if hasattr(self.state, 'truncation_id') and self.state.truncation_id > start_id:
            self.log('debug', f"History truncation active. truncation_id: {self.state.truncation_id}")
            # Get first user message for THIS agent's context
            first_msg_event = self._first_user_message(force_reload=True) # Reload from stream based on current start_id
            if first_msg_event:
                loaded_events.append(first_msg_event)
                self.log('debug', f"Added first user message (id={first_msg_event.id}) due to truncation.")
            effective_start_id = self.state.truncation_id # Start rest of history from truncation point

        # Get events from this controller's specific event stream
        events_from_stream = list(
            self.event_stream.get_events(
                start_id=effective_start_id, # Use effective_start_id
                end_id=end_id,
                reverse=False, # Load in chronological order
                filter_out_type=self.filter_out, # Standard backend event filtering
                filter_hidden=True, # Filter out hidden events
            )
        )
        loaded_events.extend(events_from_stream)
        
        # Deduplicate if first_user_msg was already in events_from_stream
        if first_msg_event and first_msg_event in events_from_stream:
            # This is complex. If first_user_msg is already in events_from_stream (because truncation_id < first_user_msg.id),
            # then it's duplicated. A simple set conversion won't preserve order.
            # For now, this might lead to a duplicate. A cleaner way is to ensure events_from_stream starts *after* first_user_msg if it was added.
            # Or, more simply, build a new list ensuring uniqueness by ID while trying to maintain order.
            final_event_list = []
            seen_ids = set()
            for e in loaded_events:
                if e.id not in seen_ids:
                    final_event_list.append(e)
                    seen_ids.add(e.id)
            loaded_events = sorted(final_event_list, key=lambda ev: ev.id) # Re-sort by ID to ensure order


        # Filter out events that occurred within a sub-delegate's lifecycle for *this* controller.
        # This assumes sub-delegate events (AgentDelegateAction to AgentDelegateObservation)
        # are on the *parent's* stream, which is the original model.
        # If sub-delegates write to their own streams, this filtering logic might change or be unnecessary here.
        # Current model: AgentDelegateAction and AgentDelegateObservation appear on parent's stream.
        
        delegate_lifecycle_events_to_exclude_ids: set[int] = set()
        active_delegate_action_id = None
        for event in loaded_events:
            if isinstance(event, AgentDelegateAction):
                active_delegate_action_id = event.id
            elif active_delegate_action_id is not None:
                if isinstance(event, AgentDelegateObservation) and event.cause == active_delegate_action_id:
                    active_delegate_action_id = None # Delegate lifecycle ended
                elif event.id != active_delegate_action_id : # Event is between start and end of delegate
                    delegate_lifecycle_events_to_exclude_ids.add(event.id)
        
        if delegate_lifecycle_events_to_exclude_ids:
            self.log('debug', f"Excluding {len(delegate_lifecycle_events_to_exclude_ids)} events from sub-delegate lifecycles.")
            self.state.history = [e for e in loaded_events if e.id not in delegate_lifecycle_events_to_exclude_ids]
        else:
            self.state.history = loaded_events
            
        self.log('info', f"Initialized history with {len(self.state.history)} events for agent {self.agent.name}.")
        if self.state.history:
            self.log('debug', f"History for {self.agent.name}: First event ID {self.state.history[0].id}, Last event ID {self.state.history[-1].id}")
        else:
            self.log('debug', f"History for {self.agent.name} is empty after initialization.")


    def _handle_long_context_error(self) -> None:
        self.log('warning', "Handling long context error by truncating history.")
        self.state.history = self._apply_conversation_window(self.state.history)

        if self.state.history: # Update start_id to where the new history begins
            self.state.start_id = self.state.history[0].id
            # truncation_id should also be set by _apply_conversation_window if it modifies history
            self.log('info', f"History truncated. New start_id: {self.state.start_id}, truncation_id: {getattr(self.state, 'truncation_id', 'N/A')}")
        else:
            self.log('warning', "History is empty after truncation attempt.")

        self.event_stream.add_event(
            AgentCondensationObservation(content='Chat history has been summarized to meet context window limitations.'),
            EventSource.AGENT # This observation is for the agent itself
        )


    def _apply_conversation_window(self, events: list[Event]) -> list[Event]:
        if not events: return []

        first_user_msg_for_agent = self._first_user_message() # Specific to this agent's segment
        
        # Heuristic: keep roughly the latter half, but ensure Action/Observation pairs are not split.
        # And always keep the first_user_msg_for_agent.
        # This is a simplified version. More sophisticated truncation might be needed.
        
        num_to_keep = max(1, len(events) // 2) # Keep at least one event if list is not empty
        truncated_history = events[-num_to_keep:]

        # Ensure the first event is not an Observation without its preceding Action
        if truncated_history and isinstance(truncated_history[0], Observation) and truncated_history[0].cause:
            # Try to find the causative action in the part that was cut off
            action_id_to_find = truncated_history[0].cause
            original_action = next((e for e in events[:-num_to_keep] if e.id == action_id_to_find), None)
            if original_action:
                truncated_history.insert(0, original_action)
                self.log('debug', f"Added causative action (id={action_id_to_find}) to start of truncated history.")

        # Ensure first_user_msg_for_agent is present
        if first_user_msg_for_agent:
            if not any(e.id == first_user_msg_for_agent.id for e in truncated_history):
                # If not present, add it to the beginning. This might make history longer than half.
                truncated_history.insert(0, first_user_msg_for_agent)
                self.log('debug', f"Re-added first user message (id={first_user_msg_for_agent.id}) to truncated history.")
                # Deduplicate if it somehow got added twice (e.g. if it was already in the latter half)
                final_list = []
                seen_ids = set()
                for e in truncated_history:
                    if e.id not in seen_ids:
                        final_list.append(e)
                        seen_ids.add(e.id)
                truncated_history = sorted(final_list, key=lambda ev: ev.id)


        if truncated_history:
            self.state.truncation_id = truncated_history[0].id # Mark where this truncated history begins
            self.log('info', f"Conversation window applied. New history starts at event ID {self.state.truncation_id}, length {len(truncated_history)}.")
        else:
            self.log('warning', "Conversation window resulted in empty history.")
            self.state.truncation_id = -1 # Reset if empty

        return truncated_history


    def _is_stuck(self) -> bool:
        # Check this controller's stuck detector
        if self._stuck_detector.is_stuck(self.headless_mode):
            self.log('warning', f"StuckDetector for {self.agent.name} indicates agent is stuck.")
            return True
        
        # If this controller has an active sub-delegate, check if IT is stuck
        if self.delegate and self.delegate._is_stuck(): # Recursively check sub-delegate
            self.log('warning', f"Sub-delegate {self.delegate.agent.name} is stuck.")
            return True
            
        return False

    def _prepare_metrics_for_frontend(self, action: Action) -> None:
        # Metrics for this specific action, based on the LLM call that produced it
        # self.agent.llm.metrics contains metrics from the *last* LLM call by this agent.
        action_metrics = Metrics(model_name=self.agent.llm.metrics.model_name)
        action_metrics.accumulated_cost = self.agent.llm.metrics.accumulated_cost # This is total cost by this LLM instance
        
        if self.agent.llm.metrics.token_usages: # Get the latest token usage
            latest_usage = self.agent.llm.metrics.token_usages[-1]
            action_metrics.add_token_usage(
                prompt_tokens=latest_usage.prompt_tokens,
                completion_tokens=latest_usage.completion_tokens,
                cache_read_tokens=latest_usage.cache_read_tokens,
                cache_write_tokens=latest_usage.cache_write_tokens,
                response_id=latest_usage.response_id,
            )
        action.llm_metrics = action_metrics # Attach to the action for UI

        # Log for debugging / frontend data stream
        log_usage = action_metrics.token_usages[-1] if action_metrics.token_usages else None
        self.log('debug', 
                   f"Action metrics for {type(action).__name__} (Agent: {self.agent.name}): "
                   f"Cost: {action_metrics.accumulated_cost:.4f}, "
                   f"Tokens (P/C/CR/CW): "
                   f"{log_usage.prompt_tokens if log_usage else 'N/A'}/"
                   f"{log_usage.completion_tokens if log_usage else 'N/A'}/"
                   f"{log_usage.cache_read_tokens if log_usage else 'N/A'}/"
                   f"{log_usage.cache_write_tokens if log_usage else 'N/A'}",
                   extra={'msg_type': 'METRICS'})


    def __repr__(self):
        return (f"AgentController(id='{self.id}', agent='{self.agent.name}', "
                f"state='{self.state.agent_state.value if self.state else 'N/A'}', "
                f"stream_agent='{self.event_stream.agent_name if self.event_stream else 'N/A'}', "
                f"sub_delegate='{self.delegate.id if self.delegate else 'None'}', "
                f"pending_engage_id={self.active_engagement_action_id}, "
                f"pending_action='{type(self._pending_action).__name__ if self._pending_action else 'None'}')")


    def _first_user_message(self, force_reload: bool = False) -> MessageAction | None:
        """Get the first user message relevant to this agent's context/history segment."""
        if not force_reload and self._cached_first_user_message is not None:
            return self._cached_first_user_message

        # Search from self.state.start_id on this controller's event_stream
        # This ensures we get the first user message *for this agent's part of the conversation*
        # especially important if state was restored or for sub-delegates.
        first_msg = next(
            (e for e in self.event_stream.get_events(start_id=self.state.start_id)
             if isinstance(e, MessageAction) and e.source == EventSource.USER),
            None,
        )
        if not force_reload: # Only cache if not forcing a reload
            self._cached_first_user_message = first_msg
        
        self.log('debug', f"First user message for agent {self.agent.name} (from start_id {self.state.start_id}) is: {'Found (id=' + str(first_msg.id) + ')' if first_msg else 'Not found'}")
        return first_msg