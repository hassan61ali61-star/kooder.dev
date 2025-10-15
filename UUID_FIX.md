# UUID Type Fix - System User ID

## Problem
Getting PostgreSQL type error when storing DCR credentials:
```
Failed to register OAuth client with notion: 500: 
Failed to store OAuth client: 
{'message': 'invalid input syntax for type uuid: "system"', 'code': '22P02'}
```

**Root Cause:** The `settings` table `user_id` column is type `UUID`, but the code was trying to insert the string `"system"`.

## Solution

### Before (Broken):
```python
system_user_id = "system"  # ❌ Invalid for UUID column

await supabase.table("settings").upsert({
    "user_id": system_user_id,  # PostgreSQL rejects: not a valid UUID
    "settings": settings_json,
}).execute()
```

**Error:** PostgreSQL error `22P02` - invalid input syntax for type UUID

### After (Fixed):
```python
# Use reserved all-zeros UUID for system-wide settings
system_user_id = "00000000-0000-0000-0000-000000000000"  # ✅ Valid UUID

await supabase.table("settings").upsert({
    "user_id": system_user_id,  # PostgreSQL accepts: valid UUID format
    "settings": settings_json,
}).execute()
```

**Success:** Valid UUID format, PostgreSQL accepts the insert

## Settings Table Schema

From user settings example:
```json
{
  "id": "1de25ff8-322d-44fc-aeff-d8f11faad92e",
  "user_id": "aa756de0-2da6-410c-88bb-b8df870b26c5",  ← UUID format
  "settings": { ... },
  "created_at": "2025-10-03 01:50:48.421397+00",
  "updated_at": "2025-10-15 04:53:55.637851+00"
}
```

**Column Types:**
- `user_id`: `UUID` type (not TEXT)
- `settings`: `JSONB` type

## Reserved System UUID

**Why all zeros?**
- `00000000-0000-0000-0000-000000000000` is the **nil UUID** (RFC 4122)
- Reserved for system/special purposes
- Will never conflict with user UUIDs (generated with randomness)
- Easy to identify in database queries

**Usage Pattern:**
```
Regular users: Random UUIDs (aa756de0-2da6-410c-88bb-b8df870b26c5)
System settings: Nil UUID (00000000-0000-0000-0000-000000000000)
```

## Storage Structure

### Database Entry:
```json
{
  "user_id": "00000000-0000-0000-0000-000000000000",
  "settings": {
    "oauth_dcr": {
      "notion": {
        "client_id": "AREg9igmjgQLSgMK",
        "client_secret": "secret_...",
        "registered_at": 1234567890
      }
    }
  }
}
```

### Query to verify:
```sql
SELECT 
  user_id,
  settings->'oauth_dcr'->'notion' as notion_dcr
FROM settings 
WHERE user_id = '00000000-0000-0000-0000-000000000000';
```

## What Changed

### Files Modified:
- `openhands/server/routes/oauth.py`

### Functions Updated:
1. **`_get_dcr_client()`** (Line 169)
   ```python
   # Before
   system_user_id = "system"
   
   # After  
   system_user_id = "00000000-0000-0000-0000-000000000000"
   ```

2. **`_store_dcr_client()`** (Line 205)
   ```python
   # Before
   system_user_id = "system"
   
   # After
   system_user_id = "00000000-0000-0000-0000-000000000000"
   ```

## Expected Flow Now

### First Connection:
```
1. Click "Connect to Notion"
   ↓
2. 🔐 [DCR] Using Dynamic Client Registration for notion
   ↓
3. 🔐 [DCR] No stored client found for notion
   ↓
4. 🔐 [DCR] Registering OAuth client: Kooder.dev
   ↓
5. 🔐 [DCR] Successfully registered client: AREg9igmjgQLSgMK
   ↓
6. 🔐 [DCR] Stored client credentials for notion ✅ (UUID accepted!)
   ↓
7. Redirect to Notion OAuth authorization...
   ↓
8. User authorizes in Notion
   ↓
9. ✅ Successfully connected to Notion MCP
```

### Subsequent Connections:
```
1. Click "Connect to Notion"
   ↓
2. 🔐 [DCR] Using Dynamic Client Registration for notion
   ↓
3. 🔐 [DCR] Retrieved stored client for notion ✅ (reuses stored)
   ↓
4. Continue OAuth flow...
```

## Testing the Fix

### 1. Restart Backend
Pull latest from `my-new-branch` and restart your backend server.

### 2. Connect to Notion
Click the "Connect" button for Notion in your app.

### Expected Success:
- ✅ No `22P02` error
- ✅ DCR credentials stored successfully
- ✅ Redirected to Notion authorization page
- ✅ After authorization, token received

### 3. Verify Database
Check that the system settings were created:

```sql
-- Should return one row with DCR credentials
SELECT * FROM settings 
WHERE user_id = '00000000-0000-0000-0000-000000000000';
```

### 4. Test Reuse
Disconnect and reconnect - should see "Retrieved stored client" instead of registering again.

## Why This Approach

### ✅ Advantages:
1. **Proper typing** - UUID column gets UUID value
2. **RFC standard** - Nil UUID is recognized standard
3. **No collisions** - Will never conflict with user UUIDs
4. **Easy queries** - Can easily filter system vs user settings
5. **No migration** - Works with existing table structure

### Alternative Approaches Considered:
- ❌ Change column to TEXT - Would require database migration
- ❌ Random UUID per deployment - Would lose DCR credentials on redeploy
- ❌ Use first user's UUID - Coupling system data to user data
- ✅ **Nil UUID** - Clean, standard, no migration needed

## Error Code Reference

**PostgreSQL Error 22P02:**
- Category: Data exception
- Message: `invalid_text_representation`
- Cause: String value doesn't match expected column type
- Fix: Provide value matching the column's data type (UUID in this case)

## Summary

✅ **Fixed UUID type mismatch** - Using proper UUID format
✅ **System identifier** - Nil UUID (all zeros) for system-wide settings
✅ **No migration needed** - Works with existing table structure
✅ **Ready to test** - OAuth flow should complete successfully now

The `22P02` error is resolved. Notion MCP OAuth should work end-to-end! 🎉
