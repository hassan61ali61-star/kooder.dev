# Plan Confirmation Persistence Issue - Root Cause Analysis

## Problem Description
Users report that after reloading a conversation, previously confirmed plans show as "pending" again, blocking them from sending messages. The UI prevents all message sending when a pending plan exists, causing user frustration when confirmations aren't remembered.

## Root Cause

### The Issue
The plan confirmation status (`planStatus`: 'pending' | 'confirmed' | 'rejected') is **only stored in frontend Redux state**, NOT in the backend event storage.

### How it Currently Works

1. **Plan Creation (Backend)**:
   - `PlanAction` is created with phases only
   - No `planStatus` field exists in the backend `PlanAction` class
   - Event is serialized and stored in conversation history

2. **User Confirms Plan (Frontend)**:
   - User clicks "Approve" button
   - Frontend dispatches `updatePlanStatus` to Redux
   - `PlanResponseAction` is sent to backend
   - Backend processes confirmation but **doesn't update the original PlanAction**

3. **Conversation Reload**:
   - Backend loads all events including `PlanAction`
   - Frontend receives `PlanAction` without `planStatus` field
   - Redux adds plan message with `planStatus: 'pending'` (default)
   - UI blocks input because plan appears pending again

### Evidence from Code

**Backend (`openhands/events/action/plan.py`):**
```python
@dataclass
class PlanAction(Action):
    phases: List[Dict[str, str]]
    action: str = ActionType.PLAN
    wait_for_response: bool = True
    # ❌ NO planStatus field
```

**Frontend State (`frontend/src/state/chat-slice.ts`):**
```typescript
addPlanMessage: (state, action: PayloadAction<{
  phases: Array<{ phase_title: string; phase_details: string }>;
  timestamp: string;
  eventID?: number;
  planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';  // Only in Redux
  planFeedback?: string;
}>) => {
  const message: ChatMessage = {
    // ...
    planStatus: planStatus || "pending",  // ⚠️ Defaults to 'pending'
  };
  state.messages.push(message);
}
```

**UI Blocking Logic (`frontend/src/components/features/chat/messages.tsx`):**
```typescript
export const shouldDisableChatInput = (messages: ExtendedMessage[]): boolean => {
  return messages.some(msg => 
    msg.planData && isPlanUiPending(msg.planStatus)  // Blocks if ANY plan is pending
  );
};
```

## Solution Options

### Option 1: Store planStatus in Backend (Recommended)
**Approach**: Add `planStatus` field to `PlanAction` and update it when `PlanResponseAction` is received.

**Pros**:
- Permanent persistence across sessions
- Single source of truth
- Correct architectural pattern

**Cons**:
- Requires backend changes
- More complex implementation

**Implementation**:
1. Add `planStatus` field to `PlanAction` dataclass
2. Update serialization to include status
3. Handle `PlanResponseAction` by updating the corresponding `PlanAction` in event stream
4. Frontend receives status and displays correctly

### Option 2: Infer Status from PlanResponseAction (Quick Fix)
**Approach**: On conversation load, scan for `PlanResponseAction` events and match them to `PlanAction` events.

**Pros**:
- No backend schema changes
- Faster to implement
- Uses existing data

**Cons**:
- More complex frontend logic
- Potential matching issues with multiple plans
- Not ideal architecture

**Implementation**:
1. When loading conversation, collect all `PlanResponseAction` events
2. Match them to `PlanAction` events by `message_id`
3. Update Redux state with correct `planStatus`

### Option 3: Add Timeout to UI Blocking (Workaround)
**Approach**: Only block user input for 60 seconds after plan is shown, then auto-enable.

**Pros**:
- Simplest implementation
- Prevents permanent blocking

**Cons**:
- Doesn't fix root cause
- Confusing UX (why did it suddenly unlock?)
- Plans might get lost in chat history

**Implementation**:
```typescript
const shouldDisableChatInput = (messages: ExtendedMessage[]): boolean => {
  const now = Date.now();
  return messages.some(msg => {
    if (!msg.planData || !isPlanUiPending(msg.planStatus)) return false;
    
    // Auto-enable after 60 seconds
    const msgTime = new Date(msg.timestamp).getTime();
    return (now - msgTime) < 60000;
  });
};
```

## Recommended Solution

**Hybrid Approach: Option 2 (Quick Fix) + Option 1 (Long-term)**

### Phase 1: Immediate Fix (Option 2)
Implement `PlanResponseAction` matching on conversation load to restore confirmation status from existing data.

### Phase 2: Proper Architecture (Option 1)
Add `planStatus` to backend `PlanAction` class for new conversations going forward.

This gives users immediate relief while implementing the proper solution.

## Additional Observations

### Condensation Risk
The conversation condensation process might also remove `PlanResponseAction` events while keeping `PlanAction` events, causing status loss even within a session.

### Multiple Plans Issue
If multiple plans exist in a conversation, the UI blocks on ANY pending plan, even old ones. Should consider only blocking on the MOST RECENT pending plan.

## Files Involved

**Backend**:
- `openhands/events/action/plan.py` - PlanAction and PlanResponseAction classes
- `openhands/events/stream.py` - Event serialization and storage
- `openhands/controller/agent_controller.py` - Event handling

**Frontend**:
- `frontend/src/services/actions.ts` - Event processing
- `frontend/src/state/chat-slice.ts` - Redux state management
- `frontend/src/components/features/chat/plan-message.tsx` - Plan UI component
- `frontend/src/components/features/chat/messages.tsx` - Message blocking logic
- `frontend/src/components/features/chat/chat-interface.tsx` - Chat input handling
