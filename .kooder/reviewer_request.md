# Reviewer Request: MCP 401 Authentication Debugging

## Context

### Problem Statement
- **Vercel MCP was working before**
- After adding Notion integration, **BOTH Vercel AND Notion MCP return 401 Unauthorized**
- OAuth flows complete successfully for both providers
- Tokens are stored in database
- But MCP servers reject connections with 401

### User's Insight
User correctly pointed out I was tunnel-visioning on one solution direction. The fact that Vercel WAS working and now BOTH fail suggests **system-level issue**, not provider-specific authentication architecture problems.

## What I've Done

### 1. Created Hypothesis Document
**File**: `/workspace/kooder.dev/.kooder/debug_analysis.md`

**Top Hypotheses**:
1. **Session Not Restarted** - User completed OAuth but old session doesn't have new tokens
2. **Token Extraction Issue** - Tokens corrupted/truncated during retrieval
3. **Duplicate Server Logic** - session.py AND utils.py both add Vercel MCP (conflict?)
4. **Recent Code Changes** - Basic Auth changes for Notion affected Vercel

### 2. Added Debug Logging

**Files Modified**:
- `openhands/server/session/session.py` (lines 181-195)
- `openhands/mcp/client.py` (lines 83-94)

**What I Added**:
- Log token type, length, preview during extraction
- Log Authorization header being constructed
- Track token through entire flow
- Apply to BOTH Vercel and Notion for comparison

### 3. Code Changes for Notion Integration

**Recent Commits**:
- `911cd63d`: Added NOTION to OAuth routes supported_providers
- `daa9110f`: Implemented Basic Auth for Notion token exchange
- `11fbe3da`: Documentation updates

## Review Requests

### Critical Questions

1. **Is my hypothesis priority correct?**
   - I ranked "Session Not Restarted" as #1 priority
   - Is this the most likely cause given Vercel WAS working?

2. **Did I miss any obvious possibilities?**
   - Token expiry?
   - Environment variable changes?
   - Middleware interference?
   - Database transaction issues?

3. **Is the debug logging sufficient?**
   - Will it reveal the root cause?
   - Am I logging at the right places?
   - Should I add more validation points?

4. **Could duplicate server logic cause this?**
   - `session.py:193-211` adds Vercel/Notion MCP servers
   - `utils.py:60-74` ALSO adds Vercel dynamically
   - Could this cause token conflicts or 401 errors?

5. **Did Basic Auth changes break Vercel?**
   - `oauth_handler.py` now detects `provider_name == "notion"` for Basic Auth
   - Could this logic interfere with Vercel token exchange?
   - Are there any side effects?

## Code to Review

### 1. Debug Logging - Session Token Extraction
**File**: `openhands/server/session/session.py:181-195`

```python
# ========== ADDED: Extract deployment tokens ==========
deployment_tokens = {}
if hasattr(settings, 'deployment_tokens') and settings.deployment_tokens:
    for service, token_secret in settings.deployment_tokens.items():
        if token_secret:
            # Get the actual token value from SecretStr
            token_value = token_secret.get_secret_value()
            deployment_tokens[service] = token_value
            logger.info(f"✅ Extracted deployment token for service: {service}")
            logger.info(f"   Token type: {type(token_value)}, Length: {len(token_value) if token_value else 0}")
            logger.info(f"   Token preview: {token_value[:15] if token_value else 'None'}...{token_value[-10:] if token_value else ''}")

# Store deployment tokens in session for runtime access
self.deployment_tokens = deployment_tokens
logger.info(f"📦 Total deployment tokens in session: {list(deployment_tokens.keys())}")
```

**Questions**:
- Is logging token preview secure enough?
- Should I log more context (user_id, session_id)?
- Are there other extraction points I should validate?

### 2. Debug Logging - MCP Connection
**File**: `openhands/mcp/client.py:83-94`

```python
# Debug logging for MCP connections
if 'mcp.vercel.com' in server_url or 'mcp.notion.com' in server_url:
    provider = 'Vercel' if 'vercel' in server_url else 'Notion'
    logger.info(f"🔍 {provider} MCP Connection Debug:")
    logger.info(f"  URL: {server_url}")
    logger.info(f"  Has api_key: {bool(api_key)}")
    logger.info(f"  api_key type: {type(api_key)}")
    logger.info(f"  api_key length: {len(api_key) if api_key else 0}")
    logger.info(f"  api_key starts with: {api_key[:15] if api_key else 'None'}...")
    logger.info(f"  api_key ends with: ...{api_key[-10:] if api_key else 'None'}")
    logger.info(f"  Headers keys: {list(headers.keys())}")
    logger.info(f"  Authorization header: {headers.get('Authorization', 'MISSING')[:50]}...")
```

**Questions**:
- Is this the right place to log (before transport creation)?
- Should I also log after response to see exact error?
- Are there other headers I should check?

### 3. Duplicate Server Logic - Potential Conflict?
**Location 1**: `openhands/server/session/session.py:197-201`
```python
# ========== Add Vercel MCP Server if user has Vercel OAuth token ==========
if 'vercel' in deployment_tokens and deployment_tokens['vercel']:
    from openhands.core.config.mcp_config import MCPSHTTPServerConfig
    vercel_mcp_server = MCPSHTTPServerConfig(
        url='https://mcp.vercel.com',
        api_key=deployment_tokens['vercel']
    )
    self.config.mcp.shttp_servers.append(vercel_mcp_server)
```

**Location 2**: `openhands/mcp/utils.py:60-74`
```python
# ADDED: Dynamically add Vercel MCP server if user has Vercel OAuth token
if deployment_tokens and 'vercel' in deployment_tokens:
    vercel_token = deployment_tokens.get('vercel')
    if vercel_token:
        # Check if Vercel MCP already exists
        vercel_exists = any(
            isinstance(s, MCPSHTTPServerConfig) and s.url == 'https://mcp.vercel.com'
            for s in servers
        )
        if not vercel_exists:
            logger.info("Adding Vercel MCP server dynamically with OAuth token")
            vercel_mcp_server = MCPSHTTPServerConfig(
                url='https://mcp.vercel.com',
                api_key=vercel_token
            )
            servers.append(vercel_mcp_server)
```

**Questions**:
- Why do we have BOTH locations adding Vercel?
- Could this cause the server to be added twice with different tokens?
- Should one of these be removed?
- Could this explain why BOTH providers fail (duplicate logic issue)?

### 4. Basic Auth Changes - Side Effects?
**File**: `openhands/integrations/oauth/oauth_handler.py:128-178`

**Key Logic**:
```python
# Notion requires HTTP Basic Auth (client_id:client_secret in header)
# Other providers expect credentials in body
use_basic_auth = self.config.provider_name == "notion"

if use_basic_auth:
    # Notion: credentials in Authorization header, not in body
    payload = {
        "code": code,
        "grant_type": "authorization_code",
        "redirect_uri": self.config.redirect_uri,
    }
else:
    # Standard OAuth: credentials in body
    payload = {
        "client_id": self.config.client_id,
        "client_secret": self.config.client_secret,
        "code": code,
        "grant_type": "authorization_code",
        "redirect_uri": self.config.redirect_uri,
    }
```

**Questions**:
- Could this change have affected Vercel token exchange?
- Is the condition `provider_name == "notion"` safe?
- Could timing of these changes coincide with Vercel breaking?
- Should I test Vercel token refresh/exchange again?

## Analysis Document Review

**File**: `/workspace/kooder.dev/.kooder/debug_analysis.md`

Please review:
1. Are the hypotheses comprehensive?
2. Is the priority order logical?
3. Did I miss any obvious system-level issues?
4. Are validation steps practical and sufficient?

## What I Need From Reviewer

### Validation
- [ ] Confirm hypothesis priority order is logical
- [ ] Identify any missed possibilities
- [ ] Validate debug logging approach
- [ ] Check for code issues in recent changes

### Concerns to Address
- [ ] Security: Am I logging too much token data?
- [ ] Duplicate logic: Should utils.py OR session.py add servers, not both?
- [ ] Basic Auth: Could this have broken Vercel?
- [ ] Missing validation: What else should I check?

### Recommendations
- What's the MOST likely root cause?
- Where should I focus next debugging effort?
- Should I add more validation before asking user to test?
- Are there quick fixes I should try immediately?

## Success Criteria

Reviewer should help me:
1. Confirm or adjust hypothesis priority
2. Identify root cause direction
3. Validate debug approach is sufficient
4. Point out any critical issues I missed
5. Recommend immediate next steps

## User's Next Action

User will:
1. Start NEW chat session (to get fresh token extraction)
2. Trigger MCP connection
3. Share logs with enhanced debug output

I need Reviewer's analysis BEFORE user tests, to ensure I'm looking in the right direction and logging the right things.
