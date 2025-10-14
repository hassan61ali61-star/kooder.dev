# Vercel Integration Fix - "The app ID is invalid" Error

## 🔴 Problem

When clicking "Connect" for Vercel integration, users were getting:
```
App configuration error
The app ID is invalid
```

## 🔍 Root Cause

Vercel has TWO types of OAuth integrations:

### 1. Standard OAuth (What we were using ❌)
```
Authorization URL: https://api.vercel.com/oauth/authorize
```

### 2. Marketplace Integration (What we needed ✅)
```
Authorization URL: https://vercel.com/integrations/{slug}/new
```

**The Kooder integration is a Marketplace Integration** (slug: `kooder-mcp-server`), so it MUST use the marketplace URL format, not the standard OAuth format.

## ✅ Solution

Changed the authorization URL in `openhands/server/config/oauth_providers.py`:

**Before:**
```python
authorize_url="https://api.vercel.com/oauth/authorize"
```

**After:**
```python
authorize_url="https://vercel.com/integrations/kooder-mcp-server/new"
```

Also removed `scopes` parameter (marketplace integrations don't use explicit scopes in the URL).

## 📝 Changes Made

### Commit 1: 3eefaee0
**File:** `openhands/server/config/oauth_providers.py`
**Changes:**
- Updated `authorize_url` to use marketplace format
- Changed `scopes` from `["projects", "deployments"]` to `None`
- Added explanatory comments

### Commit 2: 42806147
**File:** `OAUTH_DEBUGGING_GUIDE.md`
**Changes:**
- Updated Issue 3 status to "FIXED ✅"
- Documented root cause and solution

## 🧪 How to Test

1. **Deploy the fix:**
   ```bash
   git pull origin my-new-branch
   # Restart backend
   ```

2. **Test the flow:**
   - Log into Kooder.dev
   - Go to Settings → MCP & Integrations
   - Find Vercel card
   - Click "Connect" button
   - Should now redirect to Vercel marketplace installation page
   - Select team and permissions
   - Click "Connect Account"
   - Should redirect back to Kooder.dev with success

3. **Check logs:**
   ```bash
   tail -f backend.log | grep "🔐 \[OAUTH_FLOW\]"
   ```

   **Expected output:**
   ```
   🔐 [OAUTH_FLOW] Initiating OAuth for provider=vercel, user_id=xxx
   🔐 [OAUTH_FLOW] Generated auth URL for vercel, state=xxx..., redirect_uri=https://kooder.dev/api/oauth/callback/vercel
   🔐 [OAUTH_FLOW] Callback received: provider=vercel, has_code=True, has_state=True
   🔐 [OAUTH_FLOW] ✅ State validated: user_id=xxx, provider=vercel
   🔐 [OAUTH_FLOW] Exchanging code for token: provider=vercel
   🔐 [OAUTH_FLOW] ✅ Token received: has_access_token=True
   🔐 [OAUTH_FLOW] Storing tokens for user_id=xxx
   🔐 [OAUTH_FLOW] ✅ Successfully connected vercel for user xxx
   ```

## 📚 References

- [Guide to using OAuth 2.0 to access Vercel API](https://medium.com/@tony.infisical/guide-to-using-oauth-2-0-to-access-vercel-api-f2f101d33341)
- [Vercel Integration Console](https://vercel.com/dashboard/integrations/console)

## 🎯 Key Takeaways

1. **Marketplace integrations use different OAuth flow** than standard OAuth
2. **Integration slug is critical** - must be used in authorization URL
3. **Scopes are handled differently** - not passed as URL parameters
4. **Always check integration type** before implementing OAuth

## ✅ Status

**FIXED** - Ready for testing and deployment
**Branch:** `my-new-branch`
**Commits:** 3eefaee0, 42806147
