# Debug Plan - Plan Status Not Persisting After Reload

## What We Know
1. ✅ Backend schema updated - `PlanAction` has `planStatus` and `planFeedback` fields
2. ✅ Backend update logic implemented - `PlanResponseAction` updates the `PlanAction`
3. ✅ Frontend reads `planStatus` from `message.args.planStatus`
4. ❌ **Still doesn't work** - Plans show as pending after reload

## Possible Root Causes

### Issue 1: Field Names Don't Match
**Problem**: Backend uses `planStatus` (camelCase) but serialization might convert to `plan_status` (snake_case)

**Check**: Does Python dataclass serialization preserve camelCase or convert to snake_case?

### Issue 2: Event Stream Caching
**Problem**: Frontend might be loading cached events from memory, not from updated storage

**Check**: When conversation reloads, does it read from file storage or from in-memory cache?

### Issue 3: Message ID Mismatch  
**Problem**: `PlanResponseAction.message_id` might not match the actual `PlanAction.id`

**Check**: Verify the message_id being sent matches the event ID

### Issue 4: Timing Issue
**Problem**: Frontend loads all events before the update completes

**Check**: Is the update happening asynchronously after frontend already loaded messages?

### Issue 5: Frontend Not Reading Correctly
**Problem**: The frontend expects a different field name or structure

**Check**: Console logs when plan message is received

## Debug Steps

1. **Add Backend Logging**
   - Log when PlanAction is created with its initial status
   - Log when PlanAction is updated with new status
   - Log what data is written to storage

2. **Add Frontend Logging**
   - Log what data frontend receives in ActionType.PLAN handler
   - Log the exact structure of message.args
   - Check if planStatus exists in the data

3. **Verify Storage**
   - After confirming a plan, directly read the file from storage
   - Check if planStatus field is present in the JSON

4. **Check Serialization**
   - Verify dataclass fields are serialized correctly
   - Check if camelCase is preserved or converted to snake_case

## Testing Approach

1. Create a new plan
2. Log the serialized data when it's written
3. Confirm the plan
4. Log the update operation
5. Directly read the file from storage
6. Reload the conversation
7. Log what the frontend receives
8. Compare all the data structures
