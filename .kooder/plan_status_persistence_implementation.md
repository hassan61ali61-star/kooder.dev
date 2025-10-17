# Plan Status Persistence - Implementation Plan

## Objective
Add persistent `planStatus` field to backend `PlanAction` to track confirmation state across conversation reloads.

## Implementation Strategy

### Phase 1: Backend Schema Changes
1. **Update PlanAction Model**
   - Add `planStatus` field with proper typing
   - Add `planFeedback` field for rejection feedback
   - Set default to 'pending'
   - Ensure backward compatibility

2. **Update Event Serialization**
   - Ensure new fields are serialized/deserialized correctly
   - Handle legacy PlanActions without status field

3. **Handle PlanResponseAction**
   - When PlanResponseAction received, find and update corresponding PlanAction
   - Update status to 'confirmed' or 'rejected'
   - Store feedback if provided

### Phase 2: Frontend Adaptation
1. **Update Action Handlers**
   - Read planStatus from PlanAction args
   - Remove reliance on PlanResponseAction for status updates (backend handles it)

2. **Handle Legacy Messages**
   - Support old conversations without planStatus
   - Default to 'pending' for backward compatibility

### Phase 3: Testing & Validation
1. **Test New Plans**
   - Create plan → status 'pending'
   - Confirm plan → status 'confirmed'
   - Reject plan → status 'rejected'
   - Reload conversation → status persists

2. **Test Legacy Plans**
   - Old conversations load without errors
   - Graceful degradation

## Technical Details

### Backend Changes

**File: `openhands/events/action/plan.py`**
- Add fields to PlanAction dataclass
- Update serialization

**File: Event Stream / Controller**
- Handle PlanResponseAction by updating PlanAction
- Need to find the right place in controller logic

### Frontend Changes

**File: `frontend/src/services/actions.ts`**
- Update PLAN handler to read planStatus from args
- Potentially simplify PlanResponseAction handler

### Backward Compatibility
- Plans without planStatus default to 'pending'
- Frontend handles both old and new format
- No migration needed for old data

## Implementation Order
1. Backend PlanAction schema
2. Backend response handling
3. Frontend action handlers
4. Testing across scenarios

## Risk Assessment
- **Low Risk**: Additive changes only
- **Backward Compatible**: Old conversations still work
- **No Data Loss**: Existing data unaffected

## Success Criteria
✅ New plans persist status across reload
✅ Old conversations load without errors
✅ UI correctly blocks/unblocks based on status
✅ User confirmations never lost
