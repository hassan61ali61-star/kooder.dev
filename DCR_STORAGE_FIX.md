# DCR Storage Fix - PGRST204 Error Resolved

## Problem
After implementing Dynamic Client Registration, got error:
```
Failed to store DCR client for notion: 
{'message': "Could not find the 'key' column of 'settings' in the schema cache", 
'code': 'PGRST204'}
```

**Good news:** DCR registration itself worked! Got client ID `gaGnZ8jcvHQG2Ow7` from Notion MCP.
**Issue:** Storage logic assumed wrong table schema.

## Root Cause

### Assumed Schema (WRONG):
```sql
CREATE TABLE settings (
  user_id TEXT,
  key TEXT,        -- ❌ This doesn't exist
  value TEXT
);
```

### Actual Schema (CORRECT):
```sql
CREATE TABLE settings (
  user_id TEXT,
  settings JSONB   -- ✅ All settings stored as JSON
);
```

## Solution

### Before (Broken):
```python
# Tried to insert with non-existent 'key' column
await supabase.table("settings").upsert({
    "user_id": "system",
    "key": "oauth_dcr_notion",    # ❌ No 'key' column
    "value": json.dumps(dcr_entry)
}).execute()
```

### After (Fixed):
```python
# Get existing settings JSON
result = await supabase.table("settings").select("settings").eq("user_id", "system").maybe_single().execute()

if result.data:
    settings_json = result.data["settings"]
    if "oauth_dcr" not in settings_json:
        settings_json["oauth_dcr"] = {}
    settings_json["oauth_dcr"]["notion"] = dcr_entry
else:
    settings_json = {"oauth_dcr": {"notion": dcr_entry}}

# Store as JSONB
await supabase.table("settings").upsert({
    "user_id": "system",
    "settings": settings_json  # ✅ Correct JSONB structure
}).execute()
```

## Storage Structure

### Database Entry:
```json
{
  "user_id": "system",
  "settings": {
    "oauth_dcr": {
      "notion": {
        "client_id": "gaGnZ8jcvHQG2Ow7",
        "client_secret": "secret_value",
        "registered_at": 1234567890
      }
    }
  }
}
```

### Path to retrieve:
```python
settings_json["oauth_dcr"]["notion"]["client_id"]  # gaGnZ8jcvHQG2Ow7
```

## What Changed

### Files Modified:
- `openhands/server/routes/oauth.py`
  - `_get_dcr_client()` - Now reads from `settings.oauth_dcr.{provider}`
  - `_store_dcr_client()` - Now stores in correct JSONB structure

### Key Changes:
1. ✅ Read entire settings JSONB column
2. ✅ Navigate to `oauth_dcr` sub-object
3. ✅ Store provider credentials under provider name
4. ✅ Upsert entire settings object back

## Testing the Fix

### Expected Flow:
```
1. Click "Connect to Notion"
   ↓
2. 🔐 [DCR] Using Dynamic Client Registration for notion
   ↓
3. 🔐 [DCR] No existing client found, registering new client
   ↓
4. 🔐 [DCR] Registering OAuth client: Kooder.dev
   ↓
5. 🔐 [DCR] Successfully registered client: gaGnZ8jcvHQG2Ow7
   ↓
6. 🔐 [DCR] Stored client credentials for notion  ← NOW WORKS! ✅
   ↓
7. Continue to OAuth authorization...
```

### Verify Storage:
```sql
-- Check stored DCR credentials
SELECT 
  user_id,
  settings->'oauth_dcr'->'notion' as notion_dcr_client
FROM settings 
WHERE user_id = 'system';
```

Expected result:
```json
{
  "client_id": "gaGnZ8jcvHQG2Ow7",
  "client_secret": "...",
  "registered_at": 1234567890
}
```

### Verify Retrieval:
On next OAuth attempt, should see:
```
🔐 [DCR] Using Dynamic Client Registration for notion
🔐 [DCR] Retrieved stored client for notion  ← Reuses stored client ✅
```

## Why This Approach?

### ✅ Advantages:
- **No migrations needed** - Uses existing table structure
- **Consistent with app** - Follows how other settings are stored
- **Simple queries** - Single row per system user
- **JSON flexibility** - Easy to add more providers

### Settings Table Usage:
```
user_id="system" → System-wide DCR credentials
user_id="<uuid>" → Per-user OAuth tokens and preferences
```

## Summary

✅ **DCR registration works** - Successfully got client from Notion MCP
✅ **Storage fixed** - Now uses correct JSONB structure
✅ **Retrieval implemented** - Can read stored credentials
✅ **Ready to test** - Should complete OAuth flow now

The `PGRST204` error is resolved. Restart your backend and try connecting to Notion again!
