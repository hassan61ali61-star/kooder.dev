# Next Steps to Verify Fix

## What Was Fixed

**File:** `openhands/server/routes/settings.py`
**Lines Changed:** 68 and 74

**The Bug:** When updating any setting (language, theme, agent), the settings merge function called `model_dump()` without `expose_secrets=True`, causing OAuth tokens to be overwritten with `"**********"` in the database.

**The Fix:** Added `context={'expose_secrets': True}` to `model_dump()` calls in the merge logic.

---

## Testing Instructions

### Step 1: Restart Backend
Since you're running on your own system, restart your backend server:
```bash
# If using Docker:
docker compose restart backend

# If running directly:
# Stop the current process (Ctrl+C)
# Then restart with your usual command
```

### Step 2: Verify Tokens Are Still Real
1. Check your Supabase settings table
2. You should see BOTH real tokens:
   ```json
   {
     "deployment_tokens": {
       "vercel": "vci_7f93qMV204B1i86v0YcNPkL3IRckosfdAEyw9iz4zfQEKOeR5V282S4r",
       "notion": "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"
     }
   }
   ```

### Step 3: Test the Fix (Critical Test!)
1. Go to Kooder Settings page
2. Change your **language** or **theme** or **agent config**
3. Save the settings
4. **Immediately check Supabase database**
5. ✅ **EXPECTED**: Tokens should STILL be real values
6. ❌ **BEFORE FIX**: Tokens would become `"**********"`

### Step 4: Test MCP Tools
1. Go to chat
2. Try Vercel commands:
   ```
   What projects do I have in Vercel?
   ```
3. Try Notion commands:
   ```
   Do I have Notion tools available?
   ```

Both should work now!

---

## Expected Results

### ✅ Success Indicators
- Settings updates DON'T corrupt OAuth tokens
- Database always contains real token values
- Vercel MCP returns projects (not 401/403 errors)
- Notion MCP tools are available
- Tokens persist across multiple settings changes

### ❌ If Still Broken
Check backend logs for:
- `[SERIALIZER_DEBUG]` lines should show `expose_secrets: True` during settings merge
- No more `Length: 10` token logs (should be 50-60 chars)

---

## Why This Happened

### Timeline
1. **Sep 19**: Serializer fix added (`expose_secrets` support)
2. **Oct 11**: OAuth system added
3. **Oct 15**: Notion integration added
4. **Bug introduced**: Settings update endpoint never got the `expose_secrets=True` fix
5. **Result**: Every settings change overwrote OAuth tokens with `"**********"`

### The Smoking Gun
Your logs proved it:
- **Before**: Database had real tokens → You updated settings → Database had `"**********"`
- **OAuth callback logs**: Always stored tokens correctly with `expose_secrets: True`
- **Settings update logs**: Never used `expose_secrets`, so tokens got masked

---

## Additional Notes

### Why Vercel/Notion Show Errors Now
Both services return auth errors because the tokens in database are literally the string `"**********"` (10 characters), not valid OAuth tokens.

After reconnecting, you have real tokens. After restarting backend with the fix, settings updates won't corrupt them anymore!

### Frontend Changes Needed? NO!
The frontend OAuth flow is already perfect:
- Users click "Connect" button (no manual token input)
- OAuth flow redirects to provider
- Callback stores tokens correctly
- UI shows "Connected" badge

No frontend changes needed - the bug was purely backend!

