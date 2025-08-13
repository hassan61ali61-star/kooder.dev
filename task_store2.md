Looking at your code, I've identified the root cause of the problem and can provide a solution.

## Problem Analysis

The issue stems from how user messages are routed in your multi-agent system:

### Why AgentDelegateAction Works:
- Creates a sub-delegate that **shares the parent's event stream**
- User messages go to the parent's stream, which the sub-delegate also monitors
- Both parent and sub-delegate see the same events

### Why DelegateToExistingAgentAction Doesn't Work:
- Executor has its **own separate event stream**
- User messages always go to Planner's stream (in `session.py`: `self.agent_session.planner_event_stream.add_event()`)
- Executor never sees user messages while working on delegated tasks

## Solution

You need to implement **dynamic message routing** based on which agent is currently active. Here's the solution:

### 1. Track Active Agent in AgentSession

**File: `openhands/server/session/agent_session.py`**

Add active agent tracking:

```python
class AgentSession:
    # ... existing code ...
    
    # Add new attributes
    active_agent_name: str = "KooderAgent"  # Track which agent is currently active
    delegation_stack: list[str] = []  # Track delegation hierarchy
    
    def set_active_agent(self, agent_name: str):
        """Set the currently active agent that should receive user messages."""
        self.logger.info(f"Setting active agent from {self.active_agent_name} to {agent_name}")
        self.active_agent_name = agent_name
    
    def get_active_stream(self) -> EventStream:
        """Get the event stream for the currently active agent."""
        if self.active_agent_name == "ExecutorAgent":
            if self.executor_event_stream is None:
                self.ensure_executor()
            return self.executor_event_stream
        return self.planner_event_stream  # Default to planner
```

### 2. Update Session to Route Messages Dynamically

**File: `openhands/server/session/session.py`**

Modify the `dispatch` method to use the active agent's stream:

```python
async def dispatch(self, data: dict):
    logger.info(
        f"🔍plan_debugging: Session.dispatch called. "
        f"SID: {self.sid}, Data type: {data.get('type', 'unknown')}, "
        f"Active agent: {self.agent_session.active_agent_name}"
    )
    
    # ... existing API values and plan response handling ...
    
    event = event_from_dict(data.copy())
    
    # Get the active agent's stream
    active_stream = self.agent_session.get_active_stream()
    active_controller = (
        self.agent_session.executor_controller 
        if self.agent_session.active_agent_name == "ExecutorAgent" 
        else self.agent_session.planner_controller
    )
    
    # Image validation using active controller
    if isinstance(event, MessageAction) and event.image_urls:
        if active_controller:
            if active_controller.agent.llm.config.disable_vision:
                await self.send_error(
                    'Support for images is disabled for this model, try without an image.'
                )
                return
            if not active_controller.agent.llm.vision_is_active():
                await self.send_error(
                    'Model does not support image upload, change to a different model or try without an image.'
                )
                return
        else:
            await self.send_error('Agent controller not ready for image validation.')
            return
    
    # Add user-dispatched events to the ACTIVE agent's stream
    active_stream.add_event(event, EventSource.USER)
```

### 3. Update AgentController to Switch Active Agent

**File: `openhands/controller/agent_controller.py`**

Modify the `DelegateToExistingAgentAction` handler to switch active agent:

```python
elif isinstance(action, DelegateToExistingAgentAction):
    target_agent_name = action.target_agent_name
    task_input_for_target = action.task_input or {}
    
    logger.info(
        f"🔍 DELEGATION_DEBUG: Agent {self.agent.name} initiating delegation to {target_agent_name}. "
        f"Task input: {task_input_for_target}. Available streams: {list(self.other_agent_streams.keys())}"
    )
    
    self.log(
        "info",
        f"Attempting to delegate task to existing agent: {target_agent_name} with input: {task_input_for_target}",
    )
    self._waiting_on_delegate = True
    
    # Lazy-init executor if needed
    target_stream = self.other_agent_streams.get(target_agent_name)
    if target_stream is None:
        if hasattr(self, "session") and self.session is not None:
            logger.info(f"🔍 DELEGATION_DEBUG: Attempting lazy initialization of {target_agent_name}")
            try:
                self.session.ensure_executor()
                target_stream = self.other_agent_streams.get(target_agent_name)
            except Exception as e:
                logger.error(f"🔍 DELEGATION_DEBUG: Failed to lazy-init Executor: {e}", exc_info=True)
    
    if target_stream:
        # NEW: Switch active agent in session
        if hasattr(self, "session") and self.session is not None:
            self.session.set_active_agent(target_agent_name)
            logger.info(f"🔍 DELEGATION_DEBUG: Switched active agent to {target_agent_name}")
        
        # ... rest of existing delegation code ...
```

Also update the inter-agent observation handler to switch back:

```python
elif isinstance(observation, InterAgentDelegateObservation):
    if observation.original_delegator_agent_name == self.agent.name:
        logger.info(
            f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} processing delegation result from {observation.delegated_agent_name}. '
            f'Outputs: {observation.outputs}, Current state: {self.get_agent_state()}'
        )
        
        # NEW: Switch active agent back to the delegator
        if hasattr(self, "session") and self.session is not None:
            self.session.set_active_agent(self.agent.name)
            logger.info(f"🔍 DELEGATION_DEBUG: Switched active agent back to {self.agent.name}")
        
        self._waiting_on_delegate = False
        # ... rest of existing code ...
```


## Summary

The core issue is that `DelegateToExistingAgentAction` creates a completely separate agent with its own event stream, but user messages are hardcoded to go to the Planner's stream. The solution implements:

1. **Active agent tracking** - Know which agent should receive user input
2. **Dynamic message routing** - Route user messages to the active agent's stream
3. **Context switching** - Automatically switch active agent during delegation
4. **UI feedback** - Optionally inform users which agent they're talking to

This ensures users can interact with any agent that's currently handling their task, whether it's the main Planner or a delegated Executor.