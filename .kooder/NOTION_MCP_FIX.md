# Notion MCP 401 Unauthorized - Fixed

## Problem

Notion MCP connection returns **401 Unauthorized** even with valid OAuth token:
```
api_key length: 50 ✅ (Real token)
Authorization header: Bearer ntn_390532480713BxOS4GaZGYu0eZKlvewGx6ZrFte... ✅
Error: 401 Unauthorized ❌
```

## Root Cause

**You were using the WRONG OAuth endpoints!**

### What You Had (Notion API OAuth):
```python
authorize_url="https://api.notion.com/v1/oauth/authorize"  # ❌ Notion API
token_url="https://api.notion.com/v1/oauth/token"           # ❌ Notion API
user_info_url="https://api.notion.com/v1/users/me"          # ❌ Notion API
```

This gives you a token for **Notion's REST API**, NOT for Notion MCP!

### What You Need (Notion MCP OAuth):
```python
authorize_url="https://mcp.notion.com/authorize"  # ✅ Notion MCP
token_url="https://mcp.notion.com/token"           # ✅ Notion MCP
user_info_url=None                                  # ✅ MCP doesn't have this
```

This gives you a token for **Notion MCP Server** (`https://mcp.notion.com/mcp`).

## Why This Happened

Notion has **TWO separate OAuth systems:**

1. **Notion API OAuth** (`api.notion.com/v1/oauth/*`):
   - For integrations using Notion REST API
   - Tokens start with `ntn_`
   - Used to access databases, pages, comments via API

2. **Notion MCP OAuth** (`mcp.notion.com/*`):
   - For MCP clients connecting to Notion MCP server
   - Tokens also start with `ntn_` (same format!)
   - But issued by DIFFERENT OAuth system
   - Used to access Notion MCP tools

**They look the same but come from different OAuth flows!**

## The Fix

**File:** `openhands/server/config/oauth_providers.py`

**Lines 130-146:** Changed OAuth endpoints from `api.notion.com` to `mcp.notion.com`

```python
# BEFORE (Wrong):
authorize_url="https://api.notion.com/v1/oauth/authorize",
token_url="https://api.notion.com/v1/oauth/token",

# AFTER (Correct):
authorize_url="https://mcp.notion.com/authorize",
token_url="https://mcp.notion.com/token",
```

## Evidence

### From GitHub Issue #106:
> "401 using mcp.notion.com/mcp"
> Users found they need to use `https://mcp.notion.com/authorize` for OAuth

### From Official Docs:
> "Connect manually using Notion MCP's public URL (https://mcp.notion.com/mcp)"
> OAuth flow must go through MCP endpoints, not API endpoints

## Testing

### Step 1: Restart Backend
```bash
docker compose restart backend
# OR
systemctl restart kooder-backend
```

### Step 2: Disconnect Notion
1. Go to Settings → MCP
2. Click "Disconnect" on Notion card
3. Check Supabase - notion token should be removed

### Step 3: Reconnect Notion
1. Click "Connect" on Notion card
2. Will redirect to `https://mcp.notion.com/authorize` (NEW!)
3. Authorize access
4. Should redirect back with success

### Step 4: Verify Token
Check backend logs:
```
✅ Added Notion MCP server with OAuth token (length: 50)
🔍 Notion MCP Connection Debug:
   URL: https://mcp.notion.com/mcp
   api_key length: 50
   Authorization header: Bearer ntn_...
```

**No more 401 errors!** ✅

### Step 5: Test MCP Tools
Ask Kooder:
- "Do I have Notion tools available?"
- "Search my Notion workspace"
- "Create a page in Notion"

Should work now!

## Why Vercel Works But Notion Didn't

**Vercel:**
- Uses ONE OAuth system: `https://api.vercel.com/v9/oauth/access_token`
- Vercel MCP uses the SAME token as Vercel API
- No conflict! ✅

**Notion:**
- Has TWO separate OAuth systems:
  - Notion API OAuth (what you had)
  - Notion MCP OAuth (what you need)
- MCP server won't accept API OAuth tokens ❌
- Need MCP-specific token ✅

## Additional Notes

### About `user_info_url`
Set to `None` because Notion MCP doesn't have a `/users/me` equivalent.

The OAuth handler will skip user info fetch if this is `None`:
```python
# openhands/integrations/oauth/oauth_handler.py
if self.config.user_info_url:
    # Fetch user info
else:
    # Skip (for Notion MCP)
```

### About Basic Auth
Notion still uses Basic Auth for token exchange (client_id:client_secret in header).
This remains the same between API and MCP OAuth.

