# OAuth Token Overwrite Bug - Fixed

## Problem Summary

**User Report:** "I had real Vercel tokens in Supabase database, but later they became `**********` (10 characters)"

## Root Cause Analysis

### The Bug Flow

1. **User connects Vercel via OAuth** 
   - OAuth callback stores real token: `"vci_7f93qMV204B1i86v0YcNPkL3IRckosfdAEyw9iz4zfQEKOeR5V282S4r"` (60 chars)
   - Token correctly stored in database with `expose_secrets=True`

2. **User changes ANY other setting** (language, agent config, theme, etc.)
   - Frontend sends POST request to `/api/settings`
   - Backend receives update WITHOUT deployment_tokens field

3. **Bug triggers in `_from_post_model()` function:**
   ```python
   # Line 68 (BEFORE FIX):
   base_data = existing_settings.model_dump()  # ❌ NO expose_secrets!
   ```
   
4. **Serializer runs without context:**
   - `context = None`
   - `expose_secrets = False`
   - Returns `"**********"` for all SecretStr tokens

5. **Merge happens:**
   ```python
   # Line 78:
   merged_data = {**base_data, **update_data}
   # base_data['deployment_tokens'] = {"vercel": "**********"}  ❌ MASKED!
   # update_data has NO 'deployment_tokens' key (user didn't update tokens)
   # Result: merged_data has MASKED tokens!
   ```

6. **Database gets overwritten:**
   ```python
   # Line 240:
   await settings_store.store(updated_settings)
   # Stores settings with "**********" instead of real token!
   ```

## Evidence from User's Logs

### Before Reconnection (Token was MASKED)
```
Database: "deployment_tokens": {"vercel": "**********"}
Session Init: Token type: <class 'str'>, Length: 10
MCP Debug: api_key length: 10, starts with: **********...
```

### After Reconnection (Token is REAL)
```
OAuth callback: access_token length: 60
Serializer: vercel: EXPOSED (length: 60)
Database: "vci_7f93qMV204B1i86v0YcNPkL3IRckosfdAEyw9iz4zfQEKOeR5V282S4r"
```

### Proof of Bug
User confirmed: **"I saw real token in Supabase, then later it became ***"**

This proves:
- OAuth initially worked (real token stored)
- Something later overwrote it with masked value
- That "something" was the settings UPDATE endpoint

## The Fix

### File: `openhands/server/routes/settings.py`

**Line 68 (FIXED):**
```python
# BEFORE:
base_data = existing_settings.model_dump()

# AFTER:
base_data = existing_settings.model_dump(context={'expose_secrets': True})
```

**Line 74 (FIXED for consistency):**
```python
# BEFORE:
base_data = default_settings_obj.model_dump()

# AFTER:
base_data = default_settings_obj.model_dump(context={'expose_secrets': True})
```

## Why This Fixes It

When merging settings updates:
1. ✅ `existing_settings.model_dump(context={'expose_secrets': True})` extracts REAL tokens
2. ✅ Merge with update_data preserves real tokens if not being updated
3. ✅ Storage saves real tokens back to database
4. ✅ Tokens persist across settings updates!

## Testing the Fix

### Scenario 1: Update language after OAuth connection
1. Connect Vercel via OAuth (token stored)
2. Change language from English to Spanish
3. Check database → token should still be real (NOT `**********`)

### Scenario 2: Update multiple settings
1. Connect Vercel + Notion via OAuth
2. Change agent config, theme, runtime settings
3. Check database → both tokens should still be real

### Scenario 3: Explicit token update
1. Connect Vercel via OAuth
2. User explicitly updates deployment_tokens via API
3. Should work as expected (override with new values)

## Impact

**Before Fix:**
- ANY settings update would corrupt OAuth tokens
- Users would see "401 Unauthorized" from MCP servers
- Users had to disconnect and reconnect after every settings change

**After Fix:**
- OAuth tokens persist across settings updates
- MCP integrations remain connected
- Seamless user experience

## Related Code

### Other places that call `settings_store.store()`:
✅ `openhands/server/routes/oauth.py:280` - Uses `expose_secrets=True` via store() 
✅ `openhands/server/routes/oauth.py:392` - Disconnect path (clears tokens)
✅ `openhands/integrations/oauth/token_manager.py` - Token refresh (uses expose_secrets)
✅ `openhands/core/cli_settings.py` - CLI settings (no OAuth tokens involved)

All other paths are safe!

## Verification

User's logs after fix applied:
- Reconnected Vercel: ✅ Real token stored
- Reconnected Notion: ✅ Real token stored
- Both tokens in database: ✅ Real values (not masked)
- Next test: Update a setting and verify tokens persist

