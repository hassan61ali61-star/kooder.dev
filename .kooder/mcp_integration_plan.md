# MCP Integrations Connection Plan

**Created:** Current Session  
**Status:** Planning Phase  
**Goal:** Connect MCP Settings page integrations to backend OAuth system

---

## 🎯 Executive Summary

Connect the new MCP Settings UI (carousel with integration cards) to the existing OAuth backend infrastructure. Based on review of existing implementation, we have:

**✅ Already Implemented (Backend):**
- Full OAuth flow with PKCE support
- Figma MCP endpoint integration
- State management with CSRF protection
- Token storage in Supabase
- Support for: Netlify, Figma, Stripe, Supabase

**🔨 Need to Implement (Frontend):**
- Connect integration cards to OAuth flow
- Update integration data with correct statuses
- Map frontend integrations to backend providers
- Handle OAuth success/error feedback
- Display connection status

---

## 📊 Integration Mapping

### Backend Providers Available:
1. ✅ **Figma** - Full MCP OAuth implementation (PKCE)
2. ✅ **Netlify** - OAuth ready
3. ✅ **Stripe** - OAuth ready (Stripe Connect)
4. ✅ **Supabase** - OAuth configuration exists

### Frontend Integrations (from integrations.ts):
| Integration | Backend Support | Action Required |
|------------|----------------|-----------------|
| **Figma** | ✅ Full OAuth (MCP) | Change to 'connect' action |
| **Netlify** | ✅ Full OAuth | Keep as 'connect' |
| **Supabase** | ✅ Full OAuth | Keep as 'connect' |
| **Stripe** | ✅ Full OAuth | Change to 'active' |
| **Neon** | ❌ Not implemented | Keep 'coming-soon' |
| **Zapier** | ❌ Not implemented | Keep 'coming-soon' |
| **Builder CMS** | ❌ Not implemented | Keep 'coming-soon' |
| **Linear** | ❌ Not implemented | Keep 'coming-soon' |
| **Notion** | ❌ Not implemented | Keep 'coming-soon' |
| **Sentry** | ❌ Not implemented | Keep 'coming-soon' |
| **Context7** | ❌ Not implemented | Keep 'coming-soon' |
| **Semgrep** | ❌ Not implemented | Keep 'coming-soon' |
| **Prisma Postgres** | ❌ Not implemented | Keep 'coming-soon' |
| **Vercel** | ❌ Not implemented | Keep 'coming-soon' |
| **Convex** | ❌ Not implemented | Keep 'coming-soon' |

---

## 🔧 Implementation Tasks

### Phase 1: Update Integration Data
**File:** `frontend/src/data/integrations.ts`

**Changes needed:**
1. Update Figma: Change action from 'external-link' to 'connect'
2. Update Stripe: Change status from 'coming-soon' to 'active'
3. Update descriptions for Kooder context (remove Builder.io references)
4. Set all non-backend integrations to 'coming-soon'

### Phase 2: Create OAuth Hook for MCP
**File:** `frontend/src/hooks/use-mcp-oauth.ts` (NEW)

**Purpose:** Handle OAuth connection for MCP integrations

**Features:**
- Connect to `/api/oauth/authorize/{provider}`
- Full-page redirect (like existing deployment OAuth)
- Handle OAuth callback parameters
- Query connection status
- Show toast notifications

**Reuse existing:** `use-oauth-connection.ts` as reference

### Phase 3: Update MCP Settings Page
**File:** `frontend/src/routes/mcp-settings.tsx`

**Changes:**
1. Add OAuth callback handling (like deployment-settings.tsx)
2. Use `useSearchParams` to detect `oauth_success` parameter
3. Show success/error toasts
4. Refresh connection status after OAuth
5. Clean up URL parameters

### Phase 4: Update Integration Card Component
**File:** `frontend/src/components/features/settings/mcp-settings/integration-card.tsx`

**Changes:**
1. Add connection status display (connected badge)
2. Update button text based on connection status
3. Handle 'connect' action by triggering OAuth
4. Handle 'coming-soon' state (disabled)
5. Handle external links (for future plugin-style integrations)

### Phase 5: Connection Status Query
**File:** `frontend/src/hooks/use-mcp-connection-status.ts` (NEW)

**Purpose:** Query connection status for all MCP integrations

**Features:**
- Fetch from `/api/oauth/status/{provider}` for each provider
- Cache results
- Update when OAuth completes
- Return map of provider → connected status

---

## 🎨 User Experience Flow

### Scenario 1: Connect Figma MCP
```
1. User clicks "Connect" on Figma card
   └─> Frontend: GET /api/oauth/authorize/figma
   
2. Backend: Returns authorization URL with PKCE
   └─> Frontend: window.location.href = authUrl
   
3. User redirected to Figma MCP OAuth page
   └─> URL: https://www.figma.com/oauth/mcp?...
   
4. User approves in Figma
   └─> Figma redirects back: /api/oauth/callback/figma?code=XXX&state=YYY
   
5. Backend: Exchanges code for token, stores in Supabase
   └─> Redirects to: /settings/mcp?oauth_success=true&provider=figma
   
6. Frontend: Detects oauth_success parameter
   └─> Shows toast: "Successfully connected Figma!"
   └─> Refreshes connection status
   └─> Figma card now shows "Connected" badge
   └─> Clean URL: /settings/mcp
```

### Scenario 2: Coming Soon Integration
```
1. User clicks "Connect" on Vercel card (coming-soon)
   └─> Button is disabled
   └─> Hover shows: "Coming Soon"
   └─> No action triggered
```

---

## 📁 Files to Modify

### Frontend Files:
1. ✅ **frontend/src/data/integrations.ts**
   - Update Figma action to 'connect'
   - Update Stripe status to 'active'
   - Set non-backend integrations to 'coming-soon'
   - Fix descriptions

2. ✅ **frontend/src/routes/mcp-settings.tsx**
   - Add OAuth callback handling
   - Add useSearchParams hook
   - Add useEffect for oauth_success detection
   - Add toast notifications
   - Refresh connection status on success

3. ✅ **frontend/src/components/features/settings/mcp-settings/integration-card.tsx**
   - Add connected prop
   - Add connection status badge
   - Update button behavior based on connection
   - Handle OAuth trigger

4. 🆕 **frontend/src/hooks/use-mcp-oauth.ts**
   - Create hook for MCP OAuth connection
   - Handle full-page redirect
   - Similar to use-oauth-connection.ts

5. 🆕 **frontend/src/hooks/use-mcp-connection-status.ts**
   - Query connection status for all providers
   - Return provider → connected map
   - Cache and refresh logic

### Backend Files:
✅ **No backend changes needed!** Everything is already implemented.

---

## 🔐 Security Considerations

**Already Implemented:**
- ✅ PKCE for Figma MCP (SHA256 code challenge)
- ✅ CSRF protection via state tokens
- ✅ Secure token storage in Supabase
- ✅ Environment-based OAuth credentials
- ✅ Token expiry tracking
- ✅ Refresh token support

---

## 🚀 Implementation Order

### Step 1: Update Integration Data (Simple)
Update `integrations.ts` to reflect backend capabilities

### Step 2: Create Connection Status Hook (Foundation)
Create `use-mcp-connection-status.ts` to query backend

### Step 3: Update Integration Card (UI)
Add connection status display and OAuth trigger

### Step 4: Create OAuth Hook (Logic)
Create `use-mcp-oauth.ts` for OAuth flow

### Step 5: Update MCP Settings Page (Integration)
Add OAuth callback handling and toast notifications

### Step 6: Test Each Provider (Validation)
Test OAuth flow for: Figma, Netlify, Stripe, Supabase

---

## ✅ Success Criteria

- [ ] Figma card shows "Connect" button
- [ ] Clicking "Connect" triggers OAuth flow
- [ ] Successful OAuth shows "Connected" badge
- [ ] Coming-soon integrations are disabled
- [ ] Toast notifications on success/error
- [ ] Connection status persists across page refresh
- [ ] Clean code organization
- [ ] Reuses existing OAuth infrastructure

---

## 📝 Code Organization Principles

1. **Reuse Existing Patterns:**
   - Follow `deployment-settings.tsx` OAuth pattern
   - Use similar hook structure to `use-oauth-connection.ts`
   - Match existing toast notification style

2. **Keep It Clean:**
   - Separate concerns (hooks, components, data)
   - Use TypeScript types for connection status
   - Comment complex OAuth flows
   - Follow existing naming conventions

3. **Make It Maintainable:**
   - Document provider mapping
   - Clear distinction between active/coming-soon
   - Easy to add new providers later
   - Consistent error handling

---

## 🎯 Next Steps

Ready to implement! Will proceed provider by provider:
1. Start with Figma (most important, MCP integration)
2. Then Netlify (simple OAuth)
3. Then Stripe (more complex with metadata)
4. Finally Supabase (verify OAuth endpoints)

All others marked as coming-soon until backend implementation exists.
