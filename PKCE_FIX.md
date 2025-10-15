# PKCE Code Verifier Mismatch Fix

## Problem
OAuth callback failing after successful authorization:
```
Token exchange failed: 400 - 
{"error":"invalid_grant","error_description":"Invalid PKCE code_verifier"}
```

**Root Cause:** The authorization endpoint was generating the OAuth URL **twice**, creating two different `code_verifier` values but only storing the first one.

## DCR Storage Verification

Your database shows DCR credentials were stored correctly:
```json
{
  "user_id": "00000000-0000-0000-0000-000000000000",  ← System UUID
  "settings": {
    "oauth_dcr": {
      "notion": {
        "client_id": "kYDXsX7eAkv3jXrR",
        "client_secret": "8hW0KEns5Pr5rWmlZFAnFQNC6hBfHaRc",
        "registered_at": 1760510368
      }
    }
  }
}
```

✅ **DCR registration worked**
✅ **Credentials stored correctly**  
✅ **System UUID approach working**

The issue was in the **PKCE flow**, not the DCR storage.

## What is PKCE?

**PKCE (Proof Key for Code Exchange)** - OAuth 2.0 security extension that prevents code interception.

### PKCE Flow:
1. Generate random `code_verifier`
2. Create `code_challenge = SHA256(code_verifier)`
3. Send `code_challenge` to authorization server
4. User authorizes, get authorization `code`
5. Exchange `code` + original `code_verifier` for token
6. Server validates: `SHA256(code_verifier) == stored code_challenge`

## The Bug

### Before (Broken):
```python
# Generate URL #1 → creates code_verifier_1
auth_url, code_verifier = oauth_handler.get_authorization_url(state="", use_pkce=True)

# Store code_verifier_1
state = state_manager.create_state(user_id, provider, code_verifier)

# ❌ Generate URL #2 → creates code_verifier_2 (NEW!)
auth_url, _ = oauth_handler.get_authorization_url(state, use_pkce=True)
```

**What Happened:**
- Stored `code_verifier_1` ✅
- Sent `code_challenge_2` to Notion ❌
- On callback: Retrieved `code_verifier_1` from state
- Token exchange: Sent `code_verifier_1`
- Notion: `SHA256(code_verifier_1) != code_challenge_2` ❌
- **Error:** "Invalid PKCE code_verifier"

### After (Fixed):
```python
# Generate URL once → code_verifier + code_challenge
auth_url, code_verifier = oauth_handler.get_authorization_url(state="", use_pkce=True)

# Store code_verifier
state = state_manager.create_state(user_id, provider, code_verifier)

# ✅ Only replace state parameter (keep same code_challenge)
parsed_url = urllib.parse.urlparse(auth_url)
query_params = urllib.parse.parse_qs(parsed_url.query)
query_params['state'] = [state]
new_query = urllib.parse.urlencode(query_params, doseq=True)
auth_url = urllib.parse.urlunparse((
    parsed_url.scheme,
    parsed_url.netloc,
    parsed_url.path,
    parsed_url.params,
    new_query,
    parsed_url.fragment
))
```

**What Happens Now:**
- Generate once: `code_verifier` + `code_challenge` ✅
- Store `code_verifier` ✅
- Send matching `code_challenge` to Notion ✅
- On callback: Retrieve same `code_verifier`
- Token exchange: Send `code_verifier`
- Notion: `SHA256(code_verifier) == code_challenge` ✅
- **Success:** Token issued!

## Expected Flow

### Complete OAuth Flow:
```
1. User clicks "Connect to Notion"
   ↓
2. 🔐 [DCR] Retrieved stored client: kYDXsX7eAkv3jXrR
   ↓
3. Generate PKCE code_verifier + code_challenge
   ↓
4. Store code_verifier in state token
   ↓
5. Create auth URL with code_challenge
   ↓
6. Update only state param (keep code_challenge) ✅
   ↓
7. User redirected to Notion
   ↓
8. User authorizes
   ↓
9. Callback received with code + state
   ↓
10. Validate state, retrieve code_verifier
    ↓
11. Exchange code + code_verifier for token
    ↓
12. Notion validates: SHA256(code_verifier) == code_challenge ✅
    ↓
13. ✅ Token issued - Successfully connected!
```

## Testing the Fix

### 1. Restart Backend
```bash
# Pull latest from my-new-branch
git pull origin my-new-branch

# Restart server
```

### 2. Connect to Notion
Click "Connect" button for Notion

### Expected Success:
```
✅ DCR client retrieved
✅ Auth URL generated with PKCE
✅ User authorizes
✅ Token exchange successful
✅ Successfully connected to Notion MCP
```

### Database After Connection:
You'll have **two** settings rows:

**System settings (DCR):**
```json
{
  "user_id": "00000000-0000-0000-0000-000000000000",
  "settings": {
    "oauth_dcr": {
      "notion": {
        "client_id": "kYDXsX7eAkv3jXrR",
        "client_secret": "...",
        "registered_at": 1760510368
      }
    }
  }
}
```

**Your user settings (token):**
```json
{
  "user_id": "aa756de0-2da6-410c-88bb-b8df870b26c5",
  "settings": {
    "provider_metadata": {
      "notion": {
        "access_token": "secret_...",
        "bot_id": "...",
        "workspace_id": "..."
      }
    },
    // ... rest of your settings
  }
}
```

## Summary

✅ **All 4 issues fixed:**
1. ✅ PGRST204 - Fixed JSONB storage structure
2. ✅ Code 204 - Fixed empty result handling  
3. ✅ 22P02 - Fixed UUID type (system user)
4. ✅ Invalid PKCE - Fixed code_verifier mismatch

✅ **DCR working** - Client registered and stored
✅ **PKCE fixed** - Code verifier/challenge matching
✅ **Ready to test** - Full OAuth flow should work

**Restart your backend and try connecting to Notion!** 🚀
