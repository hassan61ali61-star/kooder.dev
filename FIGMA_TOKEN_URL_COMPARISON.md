# Figma OAuth Token URL - Before and After

## Quick Fix Summary

### ❌ BEFORE (404 Error)
```python
token_url="https://www.figma.com/api/oauth/token"
```
**Result**: 404 Not Found

---

### ✅ AFTER (Working)
```python
token_url="https://api.figma.com/v1/oauth/token"
```
**Result**: 200 OK - Token exchange successful

---

## Visual Comparison

```
BEFORE (Broken):
┌──────────────────────────────────────────────────────┐
│ https://www.figma.com/api/oauth/token               │
│        ↑↑↑           ↑↑↑                            │
│     WRONG DOMAIN   WRONG PATH                        │
│                                                      │
│ • www.figma.com = Website UI                        │
│ • /api/ path doesn't exist on www domain            │
│ • Returns 404 Not Found                             │
└──────────────────────────────────────────────────────┘

AFTER (Fixed):
┌──────────────────────────────────────────────────────┐
│ https://api.figma.com/v1/oauth/token                │
│        ↑↑↑          ↑↑↑                             │
│     CORRECT     CORRECT PATH                         │
│     DOMAIN      WITH VERSION                         │
│                                                      │
│ • api.figma.com = REST API endpoints                │
│ • /v1/ = API version                                │
│ • /oauth/token = Token exchange endpoint            │
│ • Returns 200 OK with access token                  │
└──────────────────────────────────────────────────────┘
```

---

## All Figma OAuth Endpoints

| Endpoint | URL | Domain | Purpose |
|----------|-----|--------|---------|
| **Authorize** | `https://www.figma.com/oauth` | `www` | User-facing auth page ✅ |
| **Token Exchange** | `https://api.figma.com/v1/oauth/token` | `api` | Get access token ✅ FIXED |
| **User Info** | `https://api.figma.com/v1/me` | `api` | Get user data ✅ |

---

## Key Insight

**Rule**: User-facing pages use `www.figma.com`, API calls use `api.figma.com`

```
www.figma.com     →  Web UI (authorization pages)
api.figma.com     →  REST API (token exchange, data)
```

---

## Documentation Reference

From: https://developers.figma.com/docs/rest-api/authentication/

> "You must exchange the code for an access token by calling 
> **`https://api.figma.com/v1/oauth/token`** within 30 seconds 
> of the user completing the OAuth grant."

---

## Change Details

**File**: `openhands/server/config/oauth_providers.py`  
**Line**: 78  
**Type**: URL correction  
**Risk**: None (old URL never worked)  
**Impact**: Enables Figma OAuth token exchange  

---

**Status**: ✅ Fixed and Documented
