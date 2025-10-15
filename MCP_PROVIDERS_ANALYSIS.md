# MCP Providers Analysis & Integration Plan

## Research Summary (January 2025)

### ✅ Providers with Official MCP Support

| Provider | MCP Status | Auth Type | Documentation | Priority |
|----------|-----------|-----------|---------------|----------|
| **Stripe** | ✅ Official | API Key | [docs.stripe.com/mcp](https://docs.stripe.com/mcp) | HIGH |
| **Notion** | ✅ Official | OAuth | [developers.notion.com/docs/mcp](https://developers.notion.com/docs/mcp) | HIGH |
| **Supabase** | ✅ Official | Personal Access Token | [supabase.com/docs/guides/getting-started/mcp](https://supabase.com/docs/guides/getting-started/mcp) | HIGH |
| **Linear** | ✅ Community | API Key | GitHub community servers | MEDIUM |
| **Sentry** | ✅ Official | API Token | Winbuzzer MCP list | MEDIUM |
| **Semgrep** | ✅ Community | API Token | Top 10 MCP servers 2025 | MEDIUM |
| **Prisma Postgres** | ✅ Official | Database Connection | [prisma.io/docs/postgres/integrations/mcp-server](https://www.prisma.io/docs/postgres/integrations/mcp-server) | MEDIUM |

### ⚠️ Providers Requiring Custom Integration

| Provider | Status | Reasoning | Alternative |
|----------|--------|-----------|-------------|
| **Netlify** | ❌ No MCP | No official server found | Use Netlify API + Build custom |
| **Neon** | ⚠️ Partial | Postgres MCP works, no dedicated | Use generic Postgres MCP |
| **Zapier** | ❌ No MCP | No official server found | Use Zapier API + Build custom |
| **Convex** | ❌ No MCP | No official server found | Use Convex API + Build custom |
| **Context7** | ❌ No MCP | No official server found | Research needed |

---

## Integration Priority & Approach

### 🎯 Phase 1: Quick Wins (Official MCP Servers)
**Goal:** Add providers with official MCP support (like Vercel)

#### 1.1 Stripe MCP Integration
**Why First:** 
- ✅ Official MCP server at `https://mcp.stripe.com`
- ✅ Well-documented
- ✅ OAuth/API key auth
- ✅ High user demand (payments)

**Implementation:**
- Auth: API Key (like Vercel token)
- OAuth Provider: Add to `oauth_providers.py`
- MCP Server: SHTTP remote server
- Microagent: Create `stripe.md` (billing, payments, customers)

**Tools Available:**
- `create_charge`, `create_customer`, `create_webhook`
- `list_products`, `list_prices`, `list_subscriptions`
- Search Stripe knowledge base

---

#### 1.2 Notion MCP Integration
**Why Second:**
- ✅ Official remote MCP at Notion
- ✅ OAuth authentication
- ✅ High user demand (note-taking, project management)

**Implementation:**
- Auth: OAuth (similar to Vercel/Figma)
- OAuth Provider: Notion OAuth flow
- MCP Server: Remote SHTTP
- Microagent: Create `notion.md` (pages, databases, blocks)

**Tools Available:**
- `create_page`, `update_page`, `query_database`
- `create_database`, `search_workspace`
- Manage blocks and content

---

#### 1.3 Supabase MCP Integration
**Why Third:**
- ✅ Official MCP server
- ✅ Personal Access Token auth (simpler than OAuth)
- ✅ Database operations popular

**Implementation:**
- Auth: Personal Access Token
- Token Storage: Like Vercel (deployment_tokens)
- MCP Server: NPM package `@supabase/mcp-server-supabase`
- Microagent: Create `supabase.md` (database, auth, storage)

**Tools Available:**
- `execute_sql`, `apply_migration`
- `list_projects`, `create_project`, `create_branch`
- Read-only mode available

---

### 🔨 Phase 2: Community MCP Servers

#### 2.1 Linear MCP
**Implementation:**
- Auth: API Key
- MCP Server: Community-maintained GitHub
- Microagent: Create `linear.md` (issues, projects)

#### 2.2 Sentry MCP
**Implementation:**
- Auth: API Token
- MCP Server: Official/Community
- Microagent: Create `sentry.md` (error tracking)

#### 2.3 Semgrep MCP
**Implementation:**
- Auth: API Token
- MCP Server: Community GitHub
- Microagent: Create `semgrep.md` (code security)

#### 2.4 Prisma Postgres MCP
**Implementation:**
- Auth: Database connection string
- MCP Server: Built-in Prisma CLI v6.6.0+
- Microagent: Create `prisma.md` (database operations)

---

### 🛠️ Phase 3: Custom API Wrappers (No Official MCP)

#### 3.1 Netlify (Custom Implementation)
**Approach:**
- No official MCP → Build custom MCP server
- Use Netlify API directly
- OAuth for authentication
- Tools: Deploy site, list sites, check build status

**Effort:** MEDIUM (1-2 days)

#### 3.2 Neon (Use Generic Postgres MCP)
**Approach:**
- Use existing Postgres MCP server
- Neon provides Postgres connection string
- No custom MCP needed

**Effort:** LOW (configuration only)

#### 3.3 Zapier (Research + Custom)
**Approach:**
- No official MCP → Research feasibility
- Zapier API has webhook triggers, zap management
- Custom MCP server needed

**Effort:** HIGH (3-4 days)

#### 3.4 Convex (Research + Custom)
**Approach:**
- No official MCP → Research API capabilities
- Convex has database + functions API
- Custom MCP server needed

**Effort:** HIGH (3-4 days)

#### 3.5 Context7 (Research Required)
**Approach:**
- No information found
- Need to research: What is Context7?
- Check if API exists

**Effort:** UNKNOWN

---

## Implementation Pattern (Learn from Vercel)

### Standard Integration Checklist:

#### Frontend:
- [ ] Add to `frontend/src/data/integrations.ts`
- [ ] Add logo/icon to assets
- [ ] Add OAuth provider to `use-mcp-connection-status.ts`

#### Backend:
- [ ] Add OAuth config to `openhands/server/config/oauth_providers.py`
- [ ] Add MCP server config to `session.py` (auto-add when token exists)
- [ ] Handle token extraction from OAuth response
- [ ] Store token in `deployment_tokens` (SecretStr)

#### Microagent:
- [ ] Create `microagents/knowledge/{provider}.md`
- [ ] Add focused triggers (provider name + key actions)
- [ ] Document critical requirements (auth, teamId pattern, etc.)
- [ ] Add troubleshooting guidance (search docs when stuck)

---

## Recommended Order:

### Week 1: High-Value Official MCPs
1. **Stripe** - Payment operations (high demand)
2. **Notion** - Note-taking/project management (high demand)
3. **Supabase** - Database operations (high demand)

### Week 2: Community & Specialized
4. **Linear** - Issue tracking (developer tool)
5. **Sentry** - Error monitoring (developer tool)
6. **Prisma Postgres** - Database ORM (developer tool)

### Week 3: Custom Implementations
7. **Netlify** - Deployment alternative to Vercel
8. **Neon** - Postgres provider (use generic MCP)
9. **Semgrep** - Code security scanning

### Week 4: Research & Custom Build
10. **Zapier** - Research + custom MCP
11. **Convex** - Research + custom MCP
12. **Context7** - Research what it is

---

## Next Steps:

1. **User Input:** Which provider do you want FIRST?
   - Recommendation: **Stripe** (official MCP, high demand, easy integration)

2. **Gather Requirements:**
   - OAuth credentials (Client ID/Secret)
   - Test account for verification
   - Specific tools/features needed

3. **Follow Vercel Pattern:**
   - Add OAuth provider
   - Auto-add MCP server when connected
   - Create microagent guidance
   - Test end-to-end

4. **Document & Test:**
   - Update integration guide
   - Test OAuth flow
   - Verify MCP tools work
   - Create example workflows

---

## Key Learnings from Vercel Integration:

✅ **What Worked:**
- OAuth token storage in `deployment_tokens`
- Auto-adding MCP server in `session.py`
- Debug logging for troubleshooting
- Microagent with automatic workarounds (teamId from user info)

⚠️ **Common Issues:**
- OAuth scopes may limit API access
- MCP tools may need additional context (teamId, projectId)
- Token format varies (Bearer, API Key, etc.)
- Need fallback patterns for permission issues

💡 **Best Practices:**
- Always get user/account info first (like `get_user()` for Vercel)
- Store minimal, focused microagent guidance
- Add self-healing troubleshooting section
- Test with real OAuth tokens (not just API keys)

---

## Questions to Answer for Each Provider:

1. ✅ **Does official MCP exist?** (saves weeks of work)
2. ✅ **What auth method?** (OAuth, API Key, Token)
3. ✅ **Remote or Local MCP?** (prefer remote/SHTTP)
4. ✅ **What permissions needed?** (learn from Vercel teamId issue)
5. ✅ **Common error patterns?** (document in microagent)
