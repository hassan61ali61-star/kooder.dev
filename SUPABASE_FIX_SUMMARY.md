# SupabaseSettingsStore Fix - Quick Summary

## Error
```
TypeError: SupabaseSettingsStore.__init__() missing 1 required positional argument: 'user_id'
```

## Root Cause
Helper function `_get_settings_store()` didn't pass `user_id` to constructor.

## Fix
**File**: `openhands/server/routes/oauth.py`

### Function Definition (Line 75)
```python
# Before:
async def _get_settings_store() -> SupabaseSettingsStore:
    return SupabaseSettingsStore(supabase)

# After:
async def _get_settings_store(user_id: str) -> SupabaseSettingsStore:
    return SupabaseSettingsStore(supabase, user_id)
```

### Call Sites Updated
```python
# Line 199 (OAuth callback):
settings_store = await _get_settings_store(user_id)

# Line 268 (Connection status):
settings_store = await _get_settings_store(user_id)

# Line 326 (Disconnect):
settings_store = await _get_settings_store(user_id)
```

## Impact
- ✅ OAuth token storage works
- ✅ Connection status check works
- ✅ Disconnect functionality works

## Changes
- 1 file modified
- 5 lines changed
- 3 call sites updated

---

**Status**: ✅ Fixed  
**Priority**: Critical  
**Risk**: None (fixes TypeError)
