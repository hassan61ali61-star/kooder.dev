# Vercel MCP Integration Analysis

## 🎯 Current State vs Vercel's Official MCP

### What Vercel Offers (Official MCP Server)

**Vercel MCP Server URL:** `https://mcp.vercel.com`

**Purpose:** A remote MCP server hosted by Vercel that provides:
1. **Public Tools** (no auth required):
   - `search_documentation` - Search Vercel docs

2. **Authenticated Tools** (require OAuth):
   - `list_teams` - List user's teams
   - `list_projects` - List projects in a team
   - `get_project` - Get project details
   - `list_deployments` - List deployments for a project
   - `get_deployment` - Get deployment details
   - `get_deployment_build_logs` - Get build logs
   - `check_domain_availability_and_price` - Check domain availability
   - `buy_domain` - Purchase domains
   - `get_access_to_vercel_url` - Create shareable links
   - `web_fetch_vercel_url` - Fetch deployment URLs with auth
   - `use_vercel_cli` - Instruct LLM to use Vercel CLI
   - **`deploy_to_vercel`** - **DEPLOY PROJECTS** ✅

**Key Features:**
- OAuth-based authentication (users connect once)
- Read-only access (mostly) + deployment capability
- Secure, official, maintained by Vercel
- Works with AI clients: Claude, ChatGPT, Cursor, VS Code, etc.
- Project-specific URLs: `https://mcp.vercel.com/<teamSlug>/<projectSlug>`

---

### What Kooder.dev Currently Has

**Your MCP Server:** Custom FastMCP server at `/mcp` route

**Current Implementation:**
1. **Custom MCP Tools:**
   - `create_pr` - Create GitHub PRs
   - `create_mr` - Create GitLab MRs
   - **`deploy_to_vercel`** - **YOUR CUSTOM DEPLOYMENT TOOL** ✅

2. **Authentication:**
   - Uses Vercel API tokens (manual input or stored in user settings)
   - OAuth integration in progress (marketplace integration)

3. **Deployment Service:**
   - `VercelServiceImpl` - Direct API calls to Vercel
   - Uses REST API endpoints:
     - `POST /v11/projects` - Create/ensure project
     - `POST /v10/projects/{name}/env` - Set environment variables
     - `POST /v13/deployments` - Create deployment
   - Supports: branches, targets (preview/production), env vars, frameworks

---

## 🔍 Comparison: Your Implementation vs Vercel's Official MCP

| Feature | Your Custom MCP | Vercel Official MCP |
|---------|----------------|---------------------|
| **Deployment** | ✅ Full deployment via API | ✅ Via `deploy_to_vercel` tool |
| **Authentication** | Manual API token OR OAuth (in progress) | OAuth only |
| **Hosting** | Self-hosted (Kooder.dev backend) | Hosted by Vercel |
| **Project Management** | ❌ No | ✅ List/get projects |
| **Deployment Logs** | ❌ No | ✅ Get build logs |
| **Domain Management** | ❌ No | ✅ Check availability, purchase |
| **Documentation Search** | ❌ No | ✅ Search Vercel docs |
| **Team Management** | ❌ No | ✅ List teams |
| **Environment Variables** | ✅ Set during deployment | ❌ Not directly exposed |
| **Custom Integration** | ✅ Integrated with Kooder's auth system | ❌ Standalone |
| **Maintenance** | 👤 Your responsibility | ✅ Vercel maintains |

---

## 💡 Strategic Options

### Option 1: Keep Your Custom Implementation (Current Approach)
**Pros:**
- Full control over deployment flow
- Integrated with Kooder's authentication
- Can customize for specific use cases
- Direct API access (no middleman)

**Cons:**
- More maintenance burden
- Need to update when Vercel API changes
- Limited to deployment only (no project management, logs, etc.)
- Users must provide API tokens manually OR complete OAuth

**Best For:** If you need deep integration with Kooder's workflow and want full control

---

### Option 2: Use Vercel's Official MCP (Recommended for Most Users)
**Pros:**
- Zero maintenance (Vercel maintains it)
- Full feature set (deployment, logs, projects, domains)
- OAuth built-in and tested
- Always up-to-date with Vercel API
- Secure and officially supported

**Cons:**
- Less control over the flow
- Users must connect through Vercel's OAuth
- Can't customize behavior
- Relies on Vercel's uptime

**Best For:** If you want a robust, maintained solution with minimal effort

**How to Integrate:**
Users would:
1. Connect to Vercel MCP via your UI (OAuth)
2. Kooder would use Vercel MCP tools through MCP protocol
3. Vercel MCP handles all API communication

---

### Option 3: Hybrid Approach (Best of Both Worlds) ⭐ RECOMMENDED
**What to do:**
1. **Keep your OAuth integration** - Users connect Vercel accounts via your UI
2. **Remove custom `deploy_to_vercel` MCP tool** - Let Vercel MCP handle it
3. **Add Vercel MCP as a remote MCP server** - Connect to `https://mcp.vercel.com`
4. **Use both:**
   - Vercel MCP tools for deployment, logs, project management
   - Your OAuth tokens for direct API access when needed

**Pros:**
- Best of both worlds
- Minimal maintenance (Vercel handles MCP)
- Full feature set
- Still have direct API access for custom needs
- OAuth already built

**Cons:**
- Slightly more complex architecture
- Need to manage two authentication paths

**Implementation:**
```typescript
// Frontend: User connects via OAuth (already implemented)
// Backend: Use Vercel MCP for tools
// Your VercelServiceImpl: Keep for direct API needs (if any)
```

---

## 🚀 Recommendation: Hybrid Approach

### Why?
1. **OAuth is already built** - You've done the hard work
2. **Vercel MCP is superior** - More features, maintained by Vercel
3. **Keep flexibility** - Still have direct API access via VercelServiceImpl
4. **Less maintenance** - Let Vercel handle MCP tools

### What to Change:

#### 1. Keep OAuth Integration ✅
- Your marketplace integration is correct
- Users connect once via OAuth
- Tokens stored in your system

#### 2. Connect to Vercel MCP
**Add Vercel MCP as a remote server in your MCP config:**

```python
# In openhands/core/config/mcp_config.py or similar
VERCEL_MCP_CONFIG = {
    "name": "vercel-official",
    "url": "https://mcp.vercel.com",
    "transport": "streamable-http",
    "requires_auth": True,
    "auth_type": "oauth",
    "provider": "vercel"
}
```

#### 3. Update Frontend
**In `frontend/src/data/integrations.ts`:**
```typescript
{
  id: 'vercel',
  name: 'Vercel',
  description: 'Deploy and manage projects on Vercel (via Vercel MCP)',
  logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2Fca074a7b2f7f4afc9df7285338a3d2dc',
  status: 'active',
  action: 'connect',
  actionText: 'Connect',
}
```

Users connect via OAuth, then Kooder connects to Vercel MCP on their behalf.

#### 4. Optional: Remove Custom deploy_to_vercel
**If Vercel MCP's `deploy_to_vercel` tool is sufficient:**
- Remove your custom tool from `openhands/server/routes/mcp.py`
- Let Vercel MCP handle all deployment operations
- Keep `VercelServiceImpl` for any custom API needs

**If you need custom deployment logic:**
- Keep both
- Use your tool for custom workflows
- Use Vercel MCP for standard operations

---

## 📊 Feature Comparison: What Users Get

### Current (Your Custom MCP):
- ✅ Deploy projects
- ✅ Set environment variables
- ✅ Choose branch/target
- ❌ View deployment logs
- ❌ List projects
- ❌ Manage domains
- ❌ Search Vercel docs

### With Vercel MCP (Recommended):
- ✅ Deploy projects
- ✅ Set environment variables (via API before deploy)
- ✅ Choose branch/target
- ✅ View deployment logs
- ✅ List projects
- ✅ Manage domains
- ✅ Search Vercel docs
- ✅ Get project details
- ✅ Create shareable links
- ✅ Fetch deployment URLs

---

## 🔧 Implementation Steps (If Going Hybrid)

### Step 1: Verify OAuth Works ✅
Test your OAuth integration after the marketplace URL fix.

### Step 2: Add Vercel MCP Connection
Add configuration to connect to `https://mcp.vercel.com` as a remote MCP server.

### Step 3: Pass OAuth Tokens to Vercel MCP
When users connect via your OAuth, pass those credentials to Vercel MCP for authenticated tool access.

### Step 4: Update UI
Show users they're connected to "Vercel MCP" with full capabilities.

### Step 5: Test All Features
Test deployment, logs, project listing through Vercel MCP tools.

### Step 6: (Optional) Deprecate Custom Tool
If Vercel MCP's deployment tool works perfectly, remove your custom one.

---

## 🎯 Final Verdict

**KEEP YOUR OAUTH ✅** - It's the right way to authenticate

**USE VERCEL MCP FOR TOOLS ✅** - Let Vercel maintain the MCP server

**KEEP VercelServiceImpl FOR CUSTOM NEEDS ✅** - Direct API access when needed

**RESULT:** Best of both worlds - robust, maintained tools + flexibility

---

## 📚 Resources

- [Vercel MCP Documentation](https://vercel.com/docs/mcp/vercel-mcp)
- [Vercel MCP Tools Reference](https://vercel.com/docs/mcp/vercel-mcp/tools)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/)
- [Vercel API Documentation](https://vercel.com/docs/rest-api)

---

## ✅ Action Items

1. **Test OAuth fix** (marketplace URL - already done)
2. **Decide:** Keep custom tool OR use Vercel MCP?
3. **If using Vercel MCP:** Add remote MCP server configuration
4. **Update frontend** to reflect chosen approach
5. **Document** for users how Vercel integration works
6. **Test** end-to-end flow

---

**Current Status:** OAuth fix deployed, ready to test and decide on architecture
