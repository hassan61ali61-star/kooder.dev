# Diagnostic Checklist - Why Vercel/Notion Still Not Working

## Critical Questions

### 1. Did You Restart Backend After Fix?
**Status:** [ ] YES  [ ] NO

The code fix won't take effect until backend restarts.

**How to restart:**
```bash
# Find your backend process
ps aux | grep uvicorn

# Or if using Docker:
docker compose restart backend

# Or systemctl if using system service:
sudo systemctl restart kooder-backend
```

---

### 2. What Does Supabase Show RIGHT NOW?

**Check your database:**
```sql
SELECT deployment_tokens FROM settings WHERE user_id = 'YOUR_USER_ID';
```

**Expected (GOOD):**
```json
{
  "vercel": "vci_7f93qMV204B1i86v0YcNPkL3IRckosfdAEyw9iz4zfQEKOeR5V282S4r",
  "notion": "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"
}
```

**Problem (BAD):**
```json
{
  "vercel": "**********",
  "notion": "**********"
}
```

**Status:** Database shows: _____________

---

### 3. Are Tokens Actually Invalid?

Your logs show:
- Vercel: `403 Forbidden` on list_teams
- Vercel: `401 Unauthorized` on MCP connection
- Notion: `400 Bad Request` on users/me

**Possible causes:**

#### A. Tokens Are Still `"**********"` in Database
- **Fix:** Disconnect and reconnect both integrations
- Backend must be restarted first for fix to work

#### B. Tokens Are Real But Invalid/Expired
- **Fix:** Disconnect and reconnect to get fresh tokens

#### C. Tokens Are Real But Have Wrong Permissions
- **Vercel:** Token needs project/team access
- **Notion:** Token needs workspace access
- **Fix:** Check OAuth scopes configuration

---

### 4. Backend Logs After Restart

After restarting backend, check logs when loading session:

**Look for:**
```
✅ Token type: <class 'str'>, Length: 60  (GOOD - real token)
❌ Token type: <class 'str'>, Length: 10  (BAD - still masked)
```

---

## Immediate Action Plan

### Step 1: Confirm Backend Restarted
```bash
# Check when backend process started
ps aux | grep uvicorn | grep -v grep

# Should show recent timestamp
```

### Step 2: Check Database State
Go to Supabase → Settings table → Check deployment_tokens

- If showing `"**********"` → Need to reconnect
- If showing real tokens → Tokens might be expired

### Step 3: Reconnect Integrations
1. Disconnect Vercel
2. Disconnect Notion  
3. Restart backend (to load fixed code)
4. Connect Vercel
5. Connect Notion
6. **Check database immediately** - should have real tokens

### Step 4: Test Settings Update (CRITICAL!)
1. Change language setting
2. Save
3. **Check database immediately**
4. Tokens should STILL be real (this proves fix works)

### Step 5: Test MCP Tools
Only after Steps 1-4 are successful:
- Ask: "What projects do I have in Vercel?"
- Should work now

---

## Common Issues

### Issue 1: Backend Not Restarted
**Symptom:** Tokens still become `"**********"` after settings update
**Fix:** Restart backend with new code

### Issue 2: Old Tokens Still in Database
**Symptom:** Database has `"**********"` values
**Fix:** Disconnect and reconnect after backend restart

### Issue 3: Token Permissions Issue
**Symptom:** 
- Vercel: 403 on list_teams (EXPECTED - use get_user() instead)
- Vercel: 401 on MCP (NOT EXPECTED - bad token)
**Fix:** 
- 403 on list_teams is normal (microagent should use get_user())
- 401 on MCP means token is invalid - reconnect

---

## What To Share

Please provide:

1. **Backend restart status:** Did you restart? How?
2. **Current database state:** What's in deployment_tokens field?
3. **Backend logs after restart:** Full session init logs
4. **Test result:** After reconnecting, do settings updates preserve tokens?

This will tell me exactly where the problem is!

