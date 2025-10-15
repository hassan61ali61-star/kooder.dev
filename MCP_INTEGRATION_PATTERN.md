# MCP Integration Pattern Reference
**Learn from Vercel integration - Single source of truth for all MCP provider integrations**

---

## 🎯 Overview: What We're Building

### Goal:
Enable users to click "Connect [Provider]" → OAuth flow → Automatic MCP server connection → AI can use provider's tools

### User Experience:
1. User clicks "Connect Notion" in Settings → MCP
2. OAuth popup opens → User authorizes
3. Token stored in database
4. Backend automatically adds Notion MCP server
5. AI can now: "Create a page in Notion about this project"

---

## 📋 Complete Integration Checklist

### Phase 1: OAuth Provider Configuration (Backend)
- [ ] Add OAuth config to `openhands/server/config/oauth_providers.py`
- [ ] Define: provider name, client_id, client_secret, authorize_url, token_url, scopes
- [ ] Handle special cases (marketplace integrations, custom headers, etc.)

### Phase 2: Token Storage & Extraction (Backend)
- [ ] Token received in `openhands/server/routes/oauth.py` callback
- [ ] Extract `access_token` from OAuth response
- [ ] Store in `settings.deployment_tokens[provider_name] = SecretStr(token)`
- [ ] Handle refresh tokens if provided

### Phase 3: Auto-Add MCP Server (Backend)
- [ ] Extract token in `openhands/server/session/session.py` (lines ~180-200)
- [ ] Check if provider token exists: `if 'provider' in deployment_tokens`
- [ ] Create `MCPSHTTPServerConfig(url=mcp_url, api_key=token)`
- [ ] Append to `self.config.mcp.shttp_servers`

### Phase 4: Frontend Integration
- [ ] Add provider to `frontend/src/data/integrations.ts`
- [ ] Define: id, name, description, logo, status
- [ ] Add to `OAUTH_PROVIDERS` in `frontend/src/hooks/use-mcp-connection-status.ts`

### Phase 5: Microagent Guidance (Optional but Recommended)
- [ ] Create `microagents/knowledge/{provider}.md`
- [ ] Define triggers (provider name + key actions)
- [ ] Document critical requirements (auth patterns, common pitfalls)
- [ ] Add troubleshooting section

---

## 🔧 Implementation Details

### 1. OAuth Provider Configuration
**File:** `openhands/server/config/oauth_providers.py`

```python
elif provider_name == OAuthProvider.NOTION.value:
    # Notion uses standard OAuth 2.0
    return OAuthProviderConfig(
        provider_name=provider_name,
        client_id=client_id,
        client_secret=client_secret,
        authorize_url="https://api.notion.com/v1/oauth/authorize",
        token_url="https://api.notion.com/v1/oauth/token",
        scopes=None,  # Notion uses fixed scopes per integration
        redirect_uri=redirect_uri,
        user_info_url="https://api.notion.com/v1/users/me",
    )
```

**Key Decisions:**
- `authorize_url`: Where to redirect user for authorization
- `token_url`: Where to exchange code for token
- `scopes`: Space-separated string or None (some providers use fixed scopes)
- `user_info_url`: Optional - where to get user details (for display in UI)

**Special Cases:**
- **Vercel**: Uses marketplace integration URL (`/integrations/{slug}/new`)
- **Figma**: Custom token exchange (POST with specific headers)
- **Standard OAuth**: Most providers follow RFC 6749

---

### 2. Token Storage
**File:** `openhands/server/routes/oauth.py` (callback handler)

**What happens:**
```python
# Lines ~215-235
token_data = await oauth_handler.exchange_code_for_token(code, code_verifier)
access_token = token_data.get("access_token")

# Store in settings
settings = await settings_store.load() or Settings(user_id=user_id)
if not settings.deployment_tokens:
    settings.deployment_tokens = {}
settings.deployment_tokens[provider] = SecretStr(access_token)

# Store refresh token if available
refresh_token = token_data.get("refresh_token")
if refresh_token:
    if not settings.deployment_refresh_tokens:
        settings.deployment_refresh_tokens = {}
    settings.deployment_refresh_tokens[provider] = SecretStr(refresh_token)

await settings_store.store(settings)
```

**Key Points:**
- Token stored as `SecretStr` (Pydantic type - never logged)
- Stored in `deployment_tokens` dict with provider name as key
- Refresh tokens stored separately (optional)
- Settings persisted to Supabase

---

### 3. Auto-Add MCP Server
**File:** `openhands/server/session/session.py`

**Pattern:**
```python
# Lines ~180-200 in Session.__init__

# Extract deployment tokens from user settings
deployment_tokens = {}
if hasattr(settings, 'deployment_tokens') and settings.deployment_tokens:
    for service, token_secret in settings.deployment_tokens.items():
        if token_secret:
            deployment_tokens[service] = token_secret.get_secret_value()
            logger.info(f"Extracted deployment token for service: {service}")

# Store in session for runtime access
self.deployment_tokens = deployment_tokens

# Auto-add provider MCP server if token exists
if 'notion' in deployment_tokens and deployment_tokens['notion']:
    from openhands.core.config.mcp_config import MCPSHTTPServerConfig
    
    notion_mcp_server = MCPSHTTPServerConfig(
        url='https://api.notion.com/v1/mcp',  # Example - check actual MCP URL
        api_key=deployment_tokens['notion']
    )
    self.config.mcp.shttp_servers.append(notion_mcp_server)
    logger.info("Added Notion MCP server with OAuth authentication")
```

**Critical Details:**
- Extract ALL tokens from settings (loop through `deployment_tokens`)
- Convert `SecretStr` to plain string: `token_secret.get_secret_value()`
- Store in `self.deployment_tokens` for runtime access
- Create `MCPSHTTPServerConfig` with provider's MCP URL and token
- Append to `self.config.mcp.shttp_servers` (SHTTP = remote MCP over HTTP)
- Log success for debugging

**MCP Server URL Patterns:**
- **Vercel**: `https://mcp.vercel.com`
- **Stripe**: `https://mcp.stripe.com`
- **Notion**: Check official docs (might be `https://api.notion.com/v1/mcp` or custom)
- **Supabase**: NPM package (different pattern - stdio)

---

### 4. Frontend Integration
**File:** `frontend/src/data/integrations.ts`

```typescript
{
  id: "notion",
  name: "Notion",
  description: "Connect to Notion to manage pages, databases, and workspace content. Create docs, query databases, and organize your knowledge base through AI.",
  logo: "/integrations/notion.svg",
  status: "available",
  category: "productivity",
  oauthProvider: "notion",
},
```

**File:** `frontend/src/hooks/use-mcp-connection-status.ts`

```typescript
const OAUTH_PROVIDERS = [
  "github",
  "figma", 
  "vercel",
  "notion",  // ADD HERE
];
```

**Why Both Files?**
- `integrations.ts`: Defines what shows in UI, description, logo
- `use-mcp-connection-status.ts`: Tells UI this provider uses OAuth (shows "Connected" status)

---

### 5. Microagent (Optional)
**File:** `microagents/knowledge/notion.md`

```markdown
---
name: notion-guide
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers: [notion, notes, page, database]
---

<CRITICAL_REQUIREMENT>
**Notion OAuth tokens require workspace access.**

## Get Workspace Info:
Before creating pages/databases:
1. Call `search_workspace()` to list available pages/databases
2. Get parent page/database ID
3. Use in create operations

Example:
```
workspaces = search_workspace(query="")
parent_id = workspaces[0].id
create_page(parent_id=parent_id, title="New Page")
```
</CRITICAL_REQUIREMENT>

<TROUBLESHOOTING>
If you get "unauthorized" errors:
1. Search Notion documentation for permission requirements
2. Check if integration has access to parent page
3. Report: "Tried X, got error Y, need user to grant access to Z"
</TROUBLESHOOTING>
```

**Purpose:**
- Auto-triggered when user mentions provider name
- Provides context about common patterns
- Documents workarounds for API limitations
- Self-healing guidance (search docs when stuck)

---

## 🎓 Lessons Learned from Vercel

### ✅ What Worked Well:

1. **Auto-extraction in session.py**
   - Tokens extracted once during session init
   - No async Supabase calls from runtime (avoids event loop errors)
   - Stored in `self.deployment_tokens` for easy access

2. **Debug logging**
   - Added logging in `mcp/client.py` to see exact headers sent
   - Helped identify token format issues
   - Shows `api_key starts with: vci_5OcSpe...`

3. **Microagent workarounds**
   - Documented that `list_teams` returns 403
   - Agent automatically calls `get_user()` first to get `defaultTeamId`
   - Self-healing pattern: search docs when stuck

### ⚠️ Common Pitfalls:

1. **OAuth scopes too limited**
   - **Problem**: Vercel token couldn't access `list_teams`
   - **Solution**: Use alternative approach (get `defaultTeamId` from user info)
   - **Lesson**: Always document permission workarounds in microagent

2. **Async event loop errors**
   - **Problem**: Tried to load settings from Supabase in runtime context
   - **Solution**: Extract tokens in session.py, pass to runtime
   - **Lesson**: Never call async Supabase from runtime

3. **Token format confusion**
   - **Problem**: Unclear if token is `Bearer {token}` or just `{token}`
   - **Solution**: Check MCP server docs, add debug logging
   - **Lesson**: Test with real tokens, not just docs

4. **MCP server URL unknown**
   - **Problem**: Not all providers document their MCP endpoint
   - **Solution**: Search provider docs, check GitHub, test endpoints
   - **Lesson**: Verify MCP URL before implementing

5. **❗ CRITICAL: Forgot to add to OAuth routes supported list**
   - **Problem**: Added NOTION to `oauth_providers.py` but not `oauth.py` supported_providers list
   - **Error**: `GET /api/oauth/authorize/notion` → 400 "Unsupported provider: notion"
   - **Solution**: Add `OAuthProviders.NOTION` to supported_providers array in `oauth.py:107`
   - **Lesson**: **ALWAYS update both files** - oauth_providers.py AND oauth.py routes
   - **Checklist Item**: After adding to OAuthProviders enum, immediately search for "supported_providers" in oauth.py and add there too

6. **❗ CRITICAL: Notion requires HTTP Basic Auth for token exchange**
   - **Problem**: Token exchange failed with 401 "invalid_client"
   - **Error**: `{"error":"invalid_client","request_id":"..."}`
   - **Root Cause**: Sent client_id/client_secret in body (standard OAuth), but Notion requires them in Authorization header
   - **Solution**: Modified `oauth_handler.py` to detect Notion and use Basic auth
   - **Code Pattern**:
     ```python
     # For Notion only:
     credentials = f"{client_id}:{client_secret}"
     encoded = base64.b64encode(credentials.encode('utf-8')).decode('utf-8')
     headers["Authorization"] = f"Basic {encoded}"
     # Remove client_id and client_secret from body
     ```
   - **Lesson**: **Check provider's token exchange requirements** - not all use standard body-based auth
   - **Reference**: Notion docs specify "HTTP Basic Authentication" for token endpoint

---

## 🔍 Research Checklist (Before Starting)

Before implementing ANY new provider, answer these:

### 1. MCP Server Details
- [ ] **MCP URL**: What's the remote server endpoint? (e.g., `https://mcp.notion.com`)
- [ ] **Server Type**: SHTTP (remote) or stdio (local/npm)?
- [ ] **Official or Community**: Is it maintained by the provider?
- [ ] **Documentation**: Link to MCP setup guide

### 2. Authentication
- [ ] **Auth Method**: OAuth, API Key, Personal Access Token?
- [ ] **OAuth URLs**: authorize_url, token_url, scopes
- [ ] **Token Format**: Bearer token, API key, custom header?
- [ ] **Refresh Tokens**: Does it provide refresh tokens?

### 3. Required Permissions
- [ ] **Minimum Scopes**: What OAuth scopes are needed?
- [ ] **Known Limitations**: Any endpoints that require extra permissions?
- [ ] **Workarounds**: How to handle permission errors?

### 4. Testing Plan
- [ ] **Test Account**: Create test account/workspace
- [ ] **OAuth Credentials**: Get Client ID/Secret from provider
- [ ] **Tool Testing**: Which MCP tools to test first?

---

## 📝 Implementation Template

### Step 1: Research (Use tavily_search)
```python
# Search for:
1. "{Provider} MCP server documentation"
2. "{Provider} OAuth setup guide"
3. "site:github.com {provider} MCP"
```

### Step 2: Add OAuth Config
```python
# File: openhands/server/config/oauth_providers.py
# Add to OAuthProvider enum:
PROVIDER_NAME = "provider_name"

# Add to get_provider_config:
elif provider_name == OAuthProvider.PROVIDER_NAME.value:
    return OAuthProviderConfig(
        provider_name=provider_name,
        client_id=client_id,
        client_secret=client_secret,
        authorize_url="https://...",
        token_url="https://...",
        scopes="scope1 scope2",  # or None
        redirect_uri=redirect_uri,
        user_info_url="https://...",  # optional
    )
```

**❗ CRITICAL: Also add to OAuth routes file:**
```python
# File: openhands/server/routes/oauth.py (line ~107)
# Find supported_providers list and add your provider:

supported_providers = [
    OAuthProviders.NETLIFY,
    OAuthProviders.FIGMA,
    OAuthProviders.NOTION,
    OAuthProviders.PROVIDER_NAME,  # <-- ADD HERE
    OAuthProviders.STRIPE,
    OAuthProviders.SUPABASE,
    OAuthProviders.VERCEL,
]
```

### Step 3: Auto-Add MCP Server
```python
# File: openhands/server/session/session.py
# Add after deployment_tokens extraction (~line 190):

if 'provider_name' in deployment_tokens and deployment_tokens['provider_name']:
    from openhands.core.config.mcp_config import MCPSHTTPServerConfig
    
    provider_mcp_server = MCPSHTTPServerConfig(
        url='https://mcp.provider.com',  # Research this!
        api_key=deployment_tokens['provider_name']
    )
    self.config.mcp.shttp_servers.append(provider_mcp_server)
    logger.info("Added Provider MCP server with OAuth authentication")
```

### Step 4: Frontend Integration
```typescript
// File: frontend/src/data/integrations.ts
{
  id: "provider_name",
  name: "Provider Name",
  description: "Connect to Provider to... [what it does]",
  logo: "/integrations/provider.svg",
  status: "available",
  category: "productivity", // or "developer-tools", "infrastructure"
  oauthProvider: "provider_name",
},

// File: frontend/src/hooks/use-mcp-connection-status.ts
const OAUTH_PROVIDERS = [
  // ... existing
  "provider_name",  // ADD
];
```

### Step 5: Create Microagent
```markdown
---
name: provider-guide
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers: [provider, key_action1, key_action2]
---

<CRITICAL_REQUIREMENT>
**Document any auth patterns or permission issues here**
</CRITICAL_REQUIREMENT>

<TROUBLESHOOTING>
If errors occur:
1. Search docs for specific error code
2. Try alternative approach
3. Report clearly to user
</TROUBLESHOOTING>
```

### Step 6: Test
1. Add OAuth credentials to environment
2. Restart backend
3. Click "Connect Provider"
4. Check logs for "Added Provider MCP server"
5. Ask AI: "List my [Provider] [items]"
6. Verify MCP tools work

---

## 🚀 Quick Reference: File Locations

| Task | File | Line Range |
|------|------|-----------|
| OAuth config | `openhands/server/config/oauth_providers.py` | Add to enum + get_provider_config |
| Token storage | `openhands/server/routes/oauth.py` | ~215-250 (callback handler) |
| Auto-add MCP | `openhands/server/session/session.py` | ~180-200 (after token extraction) |
| Frontend integration | `frontend/src/data/integrations.ts` | Add to integrations array |
| OAuth status check | `frontend/src/hooks/use-mcp-connection-status.ts` | Add to OAUTH_PROVIDERS |
| Microagent | `microagents/knowledge/{provider}.md` | Create new file |

---

## 🎯 Success Criteria

Integration is complete when:
- ✅ User can click "Connect [Provider]" and complete OAuth
- ✅ Token stored in database (check Supabase `user_settings.deployment_tokens`)
- ✅ Backend logs "Added [Provider] MCP server"
- ✅ Frontend shows "Connected" status with green checkmark
- ✅ AI can successfully call MCP tools (test with simple command)
- ✅ Errors are handled gracefully with helpful messages

---

## 📚 Additional Resources

- **Vercel Integration**: Reference implementation (commit `69a99a98` to `180e33a6`)
- **MCP Spec**: https://modelcontextprotocol.io/
- **OAuth RFC**: https://datatracker.ietf.org/doc/html/rfc6749
- **Provider Analysis**: `MCP_PROVIDERS_ANALYSIS.md`
