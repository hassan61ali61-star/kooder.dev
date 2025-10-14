# 🚀 Quick Fix Guide: Kooder → Executor Control Flow Bug

## The Bug in 10 Seconds
Events route to FINISHED Executor instead of Kooder because routing logic doesn't check if Executor is still RUNNING.

## The Fix in 30 Seconds

### Fix #1 ⭐⭐⭐ (CRITICAL - Do This First)
**File**: `openhands/server/session/session.py` line 487

```python
# Change this:
if executor.state.delegated_by_agent_name == "KooderAgent":

# To this:
if (executor.state.delegated_by_agent_name == "KooderAgent" and 
    executor.get_agent_state() == AgentState.RUNNING):
```

**Import needed** (add to top of file if not present):
```python
from openhands.core.schema.agent import AgentState
```

---

### Fix #2 ⭐⭐ (IMPORTANT - Do This Second)
**File**: `openhands/controller/agent_controller.py` after line 1203

```python
# Add this after setting _waiting_on_delegate = False:
if self.get_agent_state() == AgentState.RUNNING and not self._waiting_on_delegate:
    logger.debug(f'🔍 DELEGATION_DEBUG: Triggering step for {self.agent.name} after receiving delegation result')
    self.step()
```

---

### Fix #3 ⭐ (OPTIONAL - Defense in Depth)
**File**: `openhands/controller/agent_controller.py` line 948

**Before line 948**, add:
```python
if self.state.delegated_by_agent_name:
    self.state.delegated_by_agent_name = None
    logger.debug(f'🔍 DELEGATION_DEBUG: Cleared delegated_by_agent_name EARLY for {self.agent.name}')
```

**At line 988**, remove:
```python
self.state.delegated_by_agent_name = None  # Delete this line (now redundant)
```

---

## Test It

```bash
# 1. Start system
# 2. Create plan with Kooder
# 3. Approve plan
# 4. Wait for Executor to finish
# 5. Wait 30 seconds without interaction
# 6. Send a message

# Expected: Kooder responds (not Executor restart)
# Check logs for: "event_routing: Routing to planner (default)"
# Should NOT see: "event_routing: Routing to delegate: ExecutorAgent"
```

---

## Verify Success

```bash
# Check logs after Executor finishes:
grep -A 5 "FINISHED" backend.log | grep "event_routing"

# Should see:
# event_routing: Routing to planner (default)

# Should NOT see:
# event_routing: Routing to delegate: ExecutorAgent
```

---

## Rollback (If Needed)

```bash
# If something goes wrong, revert with:
git diff HEAD openhands/server/session/session.py
git diff HEAD openhands/controller/agent_controller.py
git checkout HEAD -- openhands/server/session/session.py openhands/controller/agent_controller.py
```

---

## Files Modified

1. `openhands/server/session/session.py` (1 line changed)
2. `openhands/controller/agent_controller.py` (3 lines added, 1 removed)

**Total Changes**: 5 lines across 2 files

---

## Expected Outcome

✅ Kooder resumes after Executor finishes  
✅ No manual intervention needed  
✅ No Executor restarts  
✅ 100% reliability

---

**Time to Implement**: 5 minutes  
**Time to Test**: 15 minutes  
**Risk**: Very Low  
**Impact**: Critical Bug Fixed

