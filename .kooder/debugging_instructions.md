# Debugging Instructions - Plan Status Persistence Issue

## Changes Made

I've added comprehensive debug logging to help identify why plan confirmations aren't persisting after reload.

### Frontend Logging Added

**File: `frontend/src/services/actions.ts` (lines 99-110)**
- Logs when PLAN action is received
- Shows the full args structure including planStatus and planFeedback
- Helps us see what data is coming from the backend

**File: `frontend/src/state/chat-slice.ts` (lines 381-387)**
- Logs when plan message is added to Redux state
- Shows what status is being received vs what's being set
- Helps identify if the issue is in data flow or state management

## Testing Steps

### Step 1: Create a New Plan
1. Start the application (frontend + backend)
2. Create a conversation that triggers a plan
3. **Check browser console** for log: `🔍 PLAN ACTION RECEIVED:`
4. Note the `planStatus` value (should be "pending")

### Step 2: Confirm the Plan
1. Click "Approve Plan" button
2. **Check browser console** for:
   - Log showing PlanResponseAction being sent
   - Any updates to the plan status
3. **Check backend logs** for:
   - `🔍plan_debugging: ===== PLANRESPONSE RECEIVED =====`
   - `🔍plan_debugging: Updated PlanAction ... with status=confirmed`

### Step 3: Reload the Conversation
1. Refresh the browser or navigate away and back
2. **Check browser console** for log: `🔍 PLAN ACTION RECEIVED:`
3. **CRITICAL CHECK**: What is the `planStatus` value now?
   - ✅ Expected: "confirmed"
   - ❌ Bug: "pending" or undefined

### Step 4: Verify File Storage
After confirming a plan, directly check the stored event file:

```bash
# Find the conversation events directory
cd workspace/cache/conversation-events/

# Find the most recent conversation
ls -lt | head -5

# Look for the PlanAction event file
# Event files are named with the conversation ID and event ID
# Example: conv_abc123_event_42.json

# Check if planStatus is in the file
cat <event_file>.json | grep -i planStatus
```

## Expected Log Output

### When Plan is Created
```
🔍 PLAN ACTION RECEIVED: {
  id: 42,
  hasPhases: true,
  phasesIsArray: true,
  planStatus: "pending",
  planFeedback: "",
  fullArgs: { phases: [...], planStatus: "pending", planFeedback: "" }
}
🔍 REDUX addPlanMessage: {
  eventID: 42,
  receivedStatus: "pending",
  finalStatus: "pending"
}
```

### When Plan is Confirmed (Backend)
```
🔍plan_debugging: ===== PLANRESPONSE RECEIVED =====
  Controller Instance: ...
  Response: confirmed
  Message ID: 42
🔍plan_debugging: Updated PlanAction 42 with status=confirmed
🔍plan_debugging: Successfully updated PlanAction in storage
```

### When Conversation is Reloaded (Expected)
```
🔍 PLAN ACTION RECEIVED: {
  id: 42,
  hasPhases: true,
  phasesIsArray: true,
  planStatus: "confirmed",  ← Should be "confirmed"!
  planFeedback: "",
  fullArgs: { phases: [...], planStatus: "confirmed", planFeedback: "" }
}
🔍 REDUX addPlanMessage: {
  eventID: 42,
  receivedStatus: "confirmed",  ← Should be "confirmed"!
  finalStatus: "confirmed"
}
```

### If Bug Still Exists (Actual)
```
🔍 PLAN ACTION RECEIVED: {
  id: 42,
  hasPhases: true,
  phasesIsArray: true,
  planStatus: undefined,  ← BUG: Missing or wrong!
  planFeedback: undefined,
  fullArgs: { phases: [...] }  ← BUG: planStatus not in args!
}
🔍 REDUX addPlanMessage: {
  eventID: 42,
  receivedStatus: undefined,  ← BUG: Not receiving status!
  finalStatus: "pending"  ← Defaults to pending
}
```

## Diagnostic Questions

Based on the logs, we'll know:

1. **Is the backend writing the status correctly?**
   - Check backend log: `Updated PlanAction ... with status=confirmed`
   - Check file storage directly

2. **Is the backend loading the status correctly?**
   - Compare file content with what frontend receives

3. **Is the frontend receiving the status correctly?**
   - Check: `🔍 PLAN ACTION RECEIVED:` log shows planStatus

4. **Is the frontend storing the status correctly?**
   - Check: `🔍 REDUX addPlanMessage:` log shows receivedStatus

## Next Steps Based on Findings

### If Backend Logs Show Update Success
→ Issue is in loading/sending events back to frontend
→ Check event stream loading logic
→ Check WebSocket message sending

### If File Storage Has planStatus
→ Issue is in serialization when sending to frontend
→ Check event_to_dict in serialization/event.py

### If Frontend Receives planStatus=undefined
→ Issue is in how args are structured in the message
→ Check ActionMessage interface type definition
→ Check if planStatus is being filtered out somewhere

### If Frontend Receives planStatus Correctly
→ Issue is in Redux state management
→ Check if something is overwriting the status

## Files to Review

1. **Backend Storage**: `openhands/events/stream.py` (update_event method)
2. **Backend Loading**: How events are loaded and sent to frontend
3. **Backend Serialization**: `openhands/events/serialization/event.py`
4. **Frontend Message Type**: `frontend/src/types/message.tsx` (ActionMessage args type)
5. **WebSocket Communication**: How messages are sent from backend to frontend
