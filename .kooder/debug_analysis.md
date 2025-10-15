# Debug Analysis: 401 Errors on Vercel & Notion MCP

## Problem Statement
- Vercel MCP WAS working before
- Now BOTH Vercel AND Notion MCP returning 401 Unauthorized
- This suggests SYSTEM-LEVEL issue, not provider-specific

## Evidence from Logs

### ✅ OAuth Succeeded
```
INFO: Successfully exchanged code for token: notion
INFO: 🔐 [OAUTH_FLOW] ✅ Stored deployment token for notion
INFO: Extracted deployment token for service: notion
INFO: Added Notion MCP server (https://mcp.notion.com/mcp) with OAuth authentication
```

### ✅ Tokens Extracted
```
INFO: 🔍 Vercel MCP Connection Debug:
  URL: https://mcp.vercel.com
  Has api_key: True
  api_key starts with: **********...
  Headers: ['Authorization', 's', 'X-Session-API-Key', 'X-OpenHands-Conversation-ID', 'X-Deployment-Tokens']
```

### ❌ MCP Connection Failed
```
ERROR: Error connecting to https://mcp.vercel.com: Client error '401 Unauthorized'
ERROR: Error connecting to https://mcp.notion.com/mcp: Client error '401 Unauthorized'
```

## Hypothesis Tree

### 1. Token Retrieval Issue
- **Check**: Are tokens being loaded from database correctly?
- **Evidence**: Logs show "Has api_key: True" and "api_key starts with: **********"
- **Status**: Tokens ARE being loaded ✅

### 2. Token Format Issue
- **Check**: Are OAuth tokens being corrupted or truncated?
- **Evidence**: Need to verify if full token is being sent
- **Status**: NEEDS VALIDATION ⚠️

### 3. Header Construction Issue
- **Check**: Is Authorization header being set correctly?
- **Evidence**: client.py line 69 shows `Authorization: f'Bearer {api_key}'`
- **Code Location**: `/workspace/kooder.dev/openhands/mcp/client.py:69`
- **Status**: Code looks correct ✅

### 4. Token Passing Through System
- **Check**: Are deployment_tokens being passed through the call chain?
- **Flow**:
  1. `session.py` extracts tokens → `self.deployment_tokens`
  2. Runtime creates action with tokens
  3. `action_execution_client.py` calls `create_mcp_clients(deployment_tokens=action.deployment_tokens)`
  4. `client.py` uses `server.api_key` for Authorization header
- **Status**: NEEDS VALIDATION ⚠️

### 5. Recent Code Changes Broke Flow
- **Check**: Did recent commits (Notion integration) break existing Vercel?
- **Commits**:
  - `911cd63d`: Fix OAuth routes
  - `daa9110f`: Fix Basic Auth for Notion
  - `11fbe3da`: Documentation
- **Concern**: Basic Auth changes might have affected token passing
- **Status**: NEEDS REVIEW ⚠️

### 6. Duplicate MCP Server Addition
- **Check**: Are Vercel/Notion servers being added twice?
- **Evidence**:
  - `session.py:193-211` adds servers with tokens
  - `utils.py:60-74` ALSO adds Vercel dynamically
- **Concern**: Duplicate logic, potential conflict
- **Status**: NEEDS VALIDATION ⚠️

### 7. API Key vs OAuth Token Confusion
- **Check**: Are we mixing up different auth methods?
- **Evidence**: 
  - Vercel MCP expects OAuth token
  - Notion remote MCP expects OAuth token
  - Code sends `Authorization: Bearer {token}`
- **Status**: Seems correct ✅

### 8. Session Reuse Issue
- **Check**: Is old session with old tokens still active?
- **Evidence**: User may not have restarted session after Notion OAuth
- **Action**: Need to verify session was created AFTER Notion token was stored
- **Status**: NEEDS VALIDATION ⚠️

## Most Likely Issues (Priority Order)

### 🔴 Priority 1: Session Not Restarted
**Hypothesis**: User completed Notion OAuth but is still using OLD session that doesn't have Notion token

**Validation**:
1. Check session creation timestamp vs OAuth completion timestamp
2. Check if Notion token exists in session's deployment_tokens dict
3. User needs to start NEW chat after OAuth completes

### 🟡 Priority 2: Token Not Fully Retrieved
**Hypothesis**: Token being truncated or not fully extracted from SecretStr

**Validation**:
1. Add debug logging to show full token length
2. Check if `get_secret_value()` is working correctly
3. Compare stored token with what's being sent

### 🟡 Priority 3: Duplicate Server Logic Conflict
**Hypothesis**: session.py adds server with token, utils.py adds again, causing confusion

**Validation**:
1. Check if servers are being added multiple times
2. Review utils.py lines 60-74 (dynamic Vercel addition)
3. May need to remove duplicate logic

### 🟢 Priority 4: Basic Auth Change Side Effect
**Hypothesis**: oauth_handler.py changes for Notion affected Vercel

**Validation**:
1. Review oauth_handler.py changes
2. Check if `use_basic_auth` logic affects other providers
3. Verify Vercel token exchange still works

## Action Items

1. **Add Debug Logging**
   - Log full token length in client.py
   - Log whether token is from server.api_key or deployment_tokens
   - Log exact Authorization header being sent

2. **Check Session State**
   - Verify session creation time
   - Check self.deployment_tokens contents
   - Confirm tokens match what's in database

3. **Test Token Retrieval**
   - Query Supabase directly for stored tokens
   - Verify tokens are complete and valid
   - Test if tokens work with API directly (bypass MCP)

4. **Review Recent Changes**
   - Audit oauth_handler.py changes
   - Check if Basic Auth logic affects Vercel
   - Review utils.py duplicate server logic

## Files to Review
- `/workspace/kooder.dev/openhands/mcp/client.py` (line 69, Authorization header)
- `/workspace/kooder.dev/openhands/server/session/session.py` (lines 182-211, token extraction & server addition)
- `/workspace/kooder.dev/openhands/mcp/utils.py` (lines 60-74, duplicate Vercel server logic)
- `/workspace/kooder.dev/openhands/integrations/oauth/oauth_handler.py` (recent Basic Auth changes)
- `/workspace/kooder.dev/openhands/runtime/impl/action_execution/action_execution_client.py` (line 549, deployment_tokens passing)
