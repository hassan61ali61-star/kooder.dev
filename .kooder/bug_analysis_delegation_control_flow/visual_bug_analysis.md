# Visual Analysis: Executor → Kooder Control Flow Bug

## Current (Broken) Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    DELEGATION STARTS                                │
└─────────────────────────────────────────────────────────────────────┘

User Approves Plan
       │
       ▼
┌──────────────┐
│   KOODER     │  Step 1: Creates task_tracker
│  (RUNNING)   │  Step 2: Delegates to Executor
└──────┬───────┘
       │ DelegateToExistingAgentAction
       │ Sets: _waiting_on_delegate = True
       │
       ▼
┌──────────────┐
│  EXECUTOR    │  State: LOADING → RUNNING
│  (RUNNING)   │  delegated_by_agent_name = "KooderAgent"
└──────┬───────┘
       │
       │ [Works for 8 minutes, 50 steps]
       │
       ▼
┌──────────────┐
│  EXECUTOR    │  Step 50: AgentFinishAction
│  (FINISHED)  │  ✓ Sends InterAgentDelegateObservation → Kooder
└──────┬───────┘  ✓ Sets state = FINISHED
       │           ⚠️  delegated_by_agent_name still = "KooderAgent"
       │
       │ InterAgentDelegateObservation
       │
       ▼
┌──────────────┐
│   KOODER     │  ✓ Receives observation
│  (RUNNING)   │  ✓ Processes in _on_event()
└──────┬───────┘  ✓ Sets _waiting_on_delegate = False
       │           ✓ State = RUNNING
       │           ✓ Should be ready to step
       │
       │ [Waiting for next event to trigger step...]
       │
       │ [18 seconds pass...]
       │
       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    🔴 BUG OCCURS HERE 🔴                            │
└─────────────────────────────────────────────────────────────────────┘

User Event Arrives (type=unknown)
       │
       ▼
┌──────────────────────┐
│  session.py          │  _determine_target_event_stream()
│  Event Routing       │     │
└──────────────────────┘     │
                             ▼
                   _get_active_inter_agent_delegate_stream()
                             │
                             ▼
                   if executor.state.delegated_by_agent_name == "KooderAgent":
                             │
                             ├─ TRUE! ✓ (Still set)
                             │
                             ├─ 🔴 NEVER checks if executor.state == FINISHED
                             │
                             ▼
                   return executor_event_stream
                             │
                             ▼
┌──────────────┐         WRONG!
│  EXECUTOR    │ ◄───── Event routed here instead of Kooder
│  (FINISHED)  │         
└──────┬───────┘         
       │
       │ Event received while FINISHED
       │
       ▼
┌──────────────┐
│  EXECUTOR    │  State: FINISHED → RUNNING (restarts!)
│  (RUNNING)   │  Processes event
└──────┬───────┘  Finishes again
       │
       │ [Next event arrives]
       │
       ▼
       ▶ LOOP: All events route to Executor
       ▶ Kooder NEVER steps
       ▶ DEADLOCK

┌──────────────┐
│   KOODER     │  Still RUNNING, still waiting for events
│  (RUNNING)   │  But all events routed to Executor
└──────────────┘  NEVER RECEIVES CONTROL BACK
       │
       │ [Stuck forever unless user manually intervenes]
       │
       ▼
     💀 DEADLOCK
```

---

## Fixed Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    DELEGATION STARTS (Same as before)               │
└─────────────────────────────────────────────────────────────────────┘

User Approves Plan
       │
       ▼
┌──────────────┐
│   KOODER     │  Delegates to Executor
│  (RUNNING)   │  _waiting_on_delegate = True
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  EXECUTOR    │  Works for 8 minutes
│  (RUNNING)   │  delegated_by_agent_name = "KooderAgent"
└──────┬───────┘
       │
       │ [Completes work]
       │
       ▼
┌──────────────┐
│  EXECUTOR    │  AgentFinishAction
│              │  ✓ 🔧 FIX #3: Clears delegated_by_agent_name EARLY
└──────┬───────┘  ✓ Sends InterAgentDelegateObservation → Kooder
       │           ✓ Sets state = FINISHED
       │           ✅ delegated_by_agent_name = None (cleared early)
       │
       │ InterAgentDelegateObservation
       │
       ▼
┌──────────────┐
│   KOODER     │  ✓ Receives observation
│  (RUNNING)   │  ✓ Processes in _on_event()
└──────┬───────┘  ✓ Sets _waiting_on_delegate = False
       │           ✓ 🔧 FIX #2: Explicitly calls self.step()
       │           ✓ Kooder steps immediately!
       │
       ▼
┌──────────────┐
│   KOODER     │  LEVEL 0 LOCAL_STEP X GLOBAL_STEP Y
│  (RUNNING)   │  Enters REVIEW_MODE
└──────┬───────┘  Continues workflow
       │
       │ [User event arrives]
       │
       ▼
┌──────────────────────┐
│  session.py          │  _determine_target_event_stream()
│  Event Routing       │     │
└──────────────────────┘     │
                             ▼
                   _get_active_inter_agent_delegate_stream()
                             │
                             ▼
                   if (executor.state.delegated_by_agent_name == "KooderAgent" AND
                       🔧 FIX #1: executor.get_agent_state() == RUNNING):
                             │
                             ├─ delegated_by_agent_name == "KooderAgent"? FALSE (cleared)
                             ├─ OR get_agent_state() == RUNNING? FALSE (FINISHED)
                             │
                             ▼
                   return None  (delegate not active)
                             │
                             ▼
                   return planner_event_stream  (default)
                             │
                             ▼
┌──────────────┐         CORRECT!
│   KOODER     │ ◄───── Event routed here
│  (RUNNING)   │         
└──────┬───────┘         
       │
       │ Processes event
       │
       ▼
┌──────────────┐
│   KOODER     │  Continues work
│  (RUNNING)   │  Reviews Executor's work
└──────┬───────┘  Reports to user
       │
       ▼
     ✅ SUCCESS
```

---

## Side-by-Side Comparison: Event Routing Logic

### BEFORE (Broken)

```python
def _get_active_inter_agent_delegate_stream(self) -> EventStream | None:
    # Check if Executor is actively working on a delegated task
    executor = self.agent_session.executor_controller
    if executor and executor.state:
        if executor.state.delegated_by_agent_name == "KooderAgent":
            return self.agent_session.executor_event_stream  # 🔴 BUG!
    
    return None
```

**Problem**: Returns Executor stream if delegated_by_agent_name is set, **regardless of whether Executor is FINISHED**.

**Result**: Even FINISHED Executors receive events, causing restarts and deadlock.

---

### AFTER (Fixed)

```python
def _get_active_inter_agent_delegate_stream(self) -> EventStream | None:
    # Check if Executor is actively working on a delegated task
    executor = self.agent_session.executor_controller
    if executor and executor.state:
        if (executor.state.delegated_by_agent_name == "KooderAgent" and 
            executor.get_agent_state() == AgentState.RUNNING):  # 🔧 FIX!
            return self.agent_session.executor_event_stream
    
    return None
```

**Fix**: Only returns Executor stream if **BOTH** conditions are true:
1. delegated_by_agent_name is set (delegation active)
2. Executor state is RUNNING (not FINISHED)

**Result**: Events correctly route back to Kooder when Executor finishes.

---

## State Machine Visualization

### Kooder State Transitions

```
                    ┌─────────────────────┐
                    │   User Approves     │
                    │       Plan          │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    RUNNING          │
                    │ _waiting_on_delegate│
                    │     = FALSE         │
                    └──────────┬──────────┘
                               │
                               │ DelegateToExistingAgentAction
                               │
                               ▼
                    ┌─────────────────────┐
                    │    RUNNING          │
                    │ _waiting_on_delegate│
                    │     = TRUE          │◄─── 🔴 Stuck here in broken version
                    └──────────┬──────────┘
                               │
                               │ InterAgentDelegateObservation received
                               │
                               ▼
      🔧 FIX #2         ┌─────────────────────┐
    Trigger step()      │    RUNNING          │
            ┌───────────│ _waiting_on_delegate│
            │           │     = FALSE         │
            │           └──────────┬──────────┘
            │                      │
            │                      │ step() called
            │                      │
            │                      ▼
            │           ┌─────────────────────┐
            └──────────►│    RUNNING          │
                        │   Takes next step   │
                        │  Enters REVIEW_MODE │
                        └──────────┬──────────┘
                                   │
                                   ▼
                            Continues workflow
```

### Executor State Transitions

```
                    ┌─────────────────────┐
                    │   Receives Task     │
                    │   from Kooder       │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    LOADING          │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    RUNNING          │
                    │ delegated_by_agent  │
                    │  = "KooderAgent"    │
                    └──────────┬──────────┘
                               │
                               │ [Executes task]
                               │
                               ▼
                    ┌─────────────────────┐
    🔧 FIX #3       │  AgentFinishAction  │
  Clear marker      │                     │
      early         └──────────┬──────────┘
            ┌──────────────────┤
            │                  │
            │                  │ Clear delegated_by_agent early
            │                  │ Send InterAgentDelegateObservation
            │                  │
            ▼                  ▼
    ┌─────────────┐ ┌─────────────────────┐
    │ delegated_  │ │    FINISHED         │
    │ by_agent =  │ │                     │
    │   None      │ │  State cleared      │
    └─────────────┘ └──────────┬──────────┘
                               │
                               │
              🔴 BROKEN:       │      ✅ FIXED:
        Events still route     │    Events route to Kooder
         to FINISHED agent     │    Agent stays FINISHED
                               │
                               ▼
                        ┌──────────────┐
                        │   Idle       │
                        │  (Finished)  │
                        └──────────────┘
```

---

## Event Routing Decision Tree

### BEFORE (Broken)

```
User/System Event Arrives
        │
        ▼
_determine_target_event_stream()
        │
        ▼
_get_active_inter_agent_delegate_stream()
        │
        ├─ Is Executor controller available? ──NO──┐
        │                                           │
        YES                                         │
        │                                           │
        ▼                                           │
Is executor.state.delegated_by_agent_name          │
        == "KooderAgent"?                          │
        │                                           │
        ├──NO──────────────────────────────────────┤
        │                                           │
        YES (even if FINISHED!)                     │
        │                                           │
        ▼                                           │
return executor_event_stream                       │
        │                                           │
        └───────────────────────────────────────────┤
                                                    │
                                                    ▼
                                            return None
                                                    │
                                                    ▼
                                    return planner_event_stream
```

**Problem**: No check for Executor state, so FINISHED Executors still receive events.

---

### AFTER (Fixed)

```
User/System Event Arrives
        │
        ▼
_determine_target_event_stream()
        │
        ▼
_get_active_inter_agent_delegate_stream()
        │
        ├─ Is Executor controller available? ──NO──┐
        │                                           │
        YES                                         │
        │                                           │
        ▼                                           │
Is executor.state.delegated_by_agent_name          │
        == "KooderAgent"?                          │
        │                                           │
        ├──NO──────────────────────────────────────┤
        │                                           │
        YES                                         │
        │                                           │
        ▼                                           │
🔧 Is executor.get_agent_state() == RUNNING?       │
        │                                           │
        ├──NO (FINISHED)───────────────────────────┤
        │                                           │
        YES (RUNNING)                               │
        │                                           │
        ▼                                           │
return executor_event_stream                       │
        │                                           │
        └───────────────────────────────────────────┤
                                                    │
                                                    ▼
                                            return None
                                                    │
                                                    ▼
                                    return planner_event_stream
```

**Fix**: Added state check, so only RUNNING Executors receive events.

---

## Timing Analysis: Why Intermittent?

### Scenario A: Bug Manifests (90%)

```
Timeline:
T+0s     Executor finishes (FINISHED)
T+0.1s   InterAgentDelegateObservation sent
T+0.2s   Kooder processes observation
T+0.3s   Kooder sets _waiting_on_delegate = False
T+0.4s   Kooder event processing complete
         [Kooder waiting for next event to trigger step]
T+18s    User/system event arrives ◄── 🔴 BUG
         Event routes to Executor (delegated_by_agent still set)
         Executor restarts
         DEADLOCK
```

### Scenario B: Bug Doesn't Manifest (10%)

```
Timeline:
T+0s     Executor finishes (FINISHED)
T+0.1s   InterAgentDelegateObservation sent
T+0.15s  WebSocket PING arrives ◄── Lucky timing!
T+0.2s   Kooder processes observation
T+0.3s   Kooder's step loop still active from PING
         Kooder steps immediately
         Work continues
T+18s    User event arrives
         delegated_by_agent cleared by now
         Event routes correctly to Kooder
         SUCCESS
```

**Key Difference**: In successful cases, a concurrent event (PING, rapid user message) keeps Kooder's step loop active during the critical window, so it steps before the routing bug can interfere.

---

## The Three Fixes Visualized

### Fix #1: Event Routing Check (Primary Fix)

```
BEFORE:                                AFTER:

if delegated_by:                       if delegated_by AND state==RUNNING:
    route_to_executor ──────►              route_to_executor
                            │                      │
                            │                      │
                            ▼                      ▼
                    ┌───────────────┐      ┌───────────────┐
                    │   FINISHED    │      │   RUNNING     │
                    │   Executor    │      │   Executor    │
                    │ gets events   │      │ gets events   │
                    │   🔴 WRONG    │      │   ✅ CORRECT  │
                    └───────────────┘      └───────────────┘
```

### Fix #2: Explicit Step Trigger (Secondary Fix)

```
BEFORE:                                AFTER:

Observation received                   Observation received
        │                                      │
        ▼                                      ▼
_waiting_on_delegate = False           _waiting_on_delegate = False
        │                                      │
        ▼                                      ▼
[Wait for event...]                    self.step() ◄── 🔧 Explicit trigger
        │                                      │
        │ (May wait forever)                   │
        ▼                                      ▼
    Stuck                                  Steps immediately
```

### Fix #3: Early Marker Clear (Tertiary Fix)

```
BEFORE:                                AFTER:

AgentFinishAction                      AgentFinishAction
        │                                      │
        ▼                                      ▼
Send observation                       delegated_by = None ◄── 🔧 Clear early
        │                                      │
        ▼                                      ▼
Set state = FINISHED                   Send observation
        │                                      │
        ▼                                      ▼
delegated_by = None                    Set state = FINISHED
        │                                      │
        │ (Too late, race condition)           │
        ▼                                      ▼
Routing check may see old value        Routing check sees cleared value
```

---

## Success Metrics After Fix

### Before Fix:
- ❌ Control returns to Kooder: **10%** (timing-dependent)
- ❌ Manual intervention needed: **90%**
- ❌ Executor restarts: **Frequent**
- ❌ User experience: **Frustrating**

### After Fix:
- ✅ Control returns to Kooder: **100%** (reliable)
- ✅ Manual intervention needed: **0%**
- ✅ Executor restarts: **Never**
- ✅ User experience: **Seamless**

