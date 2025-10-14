# OAuth Flow Debugging Guide

## 🔍 Enhanced Logging Added

All OAuth flow logs now have `🔐 [OAUTH_FLOW]` prefix for easy filtering.

## 📊 What to Look For in Logs

### Successful Flow Should Show:

```
🔐 [OAUTH_FLOW] Initiating OAuth for provider=vercel, user_id=xxx
🔐 [OAUTH_FLOW] Generated auth URL for vercel, state=xxx..., redirect_uri=https://kooder.dev/api/oauth/callback/vercel
🔐 [OAUTH_FLOW] Callback received: provider=vercel, has_code=True, has_state=True, query_params={...}
🔐 [OAUTH_FLOW] Validating state: xxx...
🔐 [OAUTH_FLOW] ✅ State validated: user_id=xxx, provider=vercel
🔐 [OAUTH_FLOW] Exchanging code for token: provider=vercel
🔐 [OAUTH_FLOW] ✅ Token received: has_access_token=True, has_refresh_token=False
🔐 [OAUTH_FLOW] User info retrieved: ['id', 'email', 'name']
🔐 [OAUTH_FLOW] Storing tokens for user_id=xxx
🔐 [OAUTH_FLOW] ✅ Successfully connected vercel for user xxx
```

### Failed Flow Indicators:

```
❌ Authorization header IS MISSING - User not logged in
⚠️ OAuth callback without state - Clicked from Vercel Marketplace instead of app
❌ Invalid or expired state token - State validation failed
❌ Failed to complete OAuth flow - Token exchange failed
```

## 🐛 Common Issues

### Issue 1: "Authorization header IS MISSING"
**Symptom:** User not authenticated when clicking Connect
**Cause:** User not logged into Kooder.dev
**Solution:** Make sure user is logged in before clicking Connect

### Issue 2: "OAuth callback without state"
**Symptom:** Redirect shows "Please connect from Kooder settings page"
**Cause:** User clicked "Connect Account" from Vercel Marketplace
**Solution:** Use the Connect button from Kooder.dev settings page, not from Vercel

### Issue 3: "The app ID is invalid" (Vercel error) - FIXED ✅
**Symptom:** Vercel shows error page before callback
**Root Cause:** Was using standard OAuth URL (`https://api.vercel.com/oauth/authorize`) instead of marketplace integration URL
**Solution:** Now using correct marketplace URL: `https://vercel.com/integrations/kooder-mcp-server/new`
**Status:** Fixed in commit 3eefaee0

## 🔧 How to Filter Logs

### View all OAuth logs:
```bash
tail -f backend.log | grep "🔐 \[OAUTH_FLOW\]"
```

### View only errors:
```bash
tail -f backend.log | grep -E "❌|⚠️"
```

### View specific provider:
```bash
tail -f backend.log | grep "🔐 \[OAUTH_FLOW\]" | grep "vercel"
```

## ✅ Correct User Flow

1. **User logs into Kooder.dev** ✅
2. **Navigate to Settings → MCP & Integrations** ✅
3. **Find Vercel card**
4. **Click "Connect" button** (from Kooder.dev, not Vercel marketplace)
5. **Redirected to Vercel authorization page**
6. **Select team and permissions**
7. **Click "Connect Account" on Vercel**
8. **Redirected back to Kooder.dev** ✅
9. **Token stored, connection successful** 🎉

## ⚠️ Wrong Flow (Don't Do This)

1. Go to Vercel Marketplace
2. Find Kooder AI integration
3. Click "Connect Account" ❌
   - This bypasses authentication
   - No user_id available to store token
   - Will show error

## 🎯 Next Steps for Testing

1. Deploy the latest code with logging
2. Log into Kooder.dev
3. Go to Settings → MCP & Integrations
4. Click Connect on Vercel
5. Check backend logs for `🔐 [OAUTH_FLOW]` messages
6. Report any errors with the full log output
