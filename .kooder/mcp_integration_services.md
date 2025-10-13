# 🔌 MCP Integration Services - Implementation Plan

## 📋 Services to Include

Based on the Builder.io component, here are the 15 services to integrate:

### ✅ Active Services (with Connect button):
1. **Supabase** - Add and manage data and authentication with Supabase
2. **Neon** - Add and manage data and authentication with Neon
3. **Netlify** - Host, manage, and scale your projects
4. **Zapier** - Connect to nearly 8,000 apps through Zapier
5. **Linear** - Read and write from Linear tickets
6. **Notion** - Read and write Notion pages
7. **Sentry** - Access Sentry issues, errors, and debugging data
8. **Context7** - Up to date docs for any library or framework
9. **Semgrep** - Scan code for security vulnerabilities for more secure vibe coding
10. **Prisma Postgres** - Interact with your Prisma Postgres database
11. **Builder CMS** - Manage your Builder.io CMS content, models, and assets (BETA badge)

### 🔜 Coming Soon Services:
12. **Stripe** - Manage payments, subscriptions, and customers with Stripe
13. **Vercel** - Deploy and manage projects on Vercel
14. **Convex** - Interact with your Convex database and backend services

### 🔗 Special Action:
15. **Figma** - Convert Figma designs to code with Builder.io plugin (External Link button)

---

## 🎨 Component Structure

Each service card should have:
- **Logo** (from CDN URLs in the component)
- **Service Name**
- **Badge** (if applicable: "BETA" or "Coming soon")
- **Description**
- **Connect Button** (or "Get Plugin" for Figma)
- **Help Icon** (optional - links to docs)

---

## 📁 Files to Modify

### 1️⃣ `/frontend/src/routes/mcp-settings.tsx`

**Current State**: Only has MCP servers section

**Changes Needed**:
- Add new section at the top: "Built-in Integrations"
- Import service data and logos
- Add integration cards grid
- Keep existing MCP servers section below

### 2️⃣ `/frontend/src/routes/settings.tsx`

**Changes Needed**:
- Update tab label from "MCP" → "MCP & Integrations"
- Remove "Deployment" tab from navigation

### 3️⃣ `/frontend/src/routes.ts`

**Changes Needed**:
- Remove deployment route entry

---

## 🎨 Design Specifications

### Card Design (Adapted to Kooder Dark Theme):

```tsx
// Card container
background: #0f0f0f
border: 1px solid #1a1a1a
borderRadius: 12px
padding: 20px
hover: {
  background: #111111
  transform: translateY(-2px)
  boxShadow: 0 8px 24px rgba(0,0,0,0.3)
}

// Logo
width: 48px
height: 48px
borderRadius: 8px
background: #000000
border: 1px solid #1a1a1a

// Service name
fontSize: 16px
fontWeight: 600
color: #ffffff

// Description
fontSize: 13px
color: #9ca3af
marginTop: 8px

// Connect button
background: rgba(99, 102, 241, 0.1)
color: #818cf8
border: 1px solid rgba(99, 102, 241, 0.2)
padding: 8px 16px
borderRadius: 8px
fontSize: 13px
hover: {
  background: rgba(99, 102, 241, 0.15)
}

// Coming Soon badge
background: rgba(156, 163, 175, 0.1)
color: #9ca3af
padding: 4px 8px
borderRadius: 6px
fontSize: 11px

// BETA badge
background: rgba(99, 102, 241, 0.1)
color: #818cf8
padding: 4px 8px
borderRadius: 6px
fontSize: 11px
```

---

## 📊 Service Data Structure

```typescript
interface Integration {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  status: 'active' | 'coming-soon' | 'beta';
  action: 'connect' | 'external-link';
  actionText: string;
  externalUrl?: string;
  docsUrl?: string;
}

const integrations: Integration[] = [
  {
    id: 'supabase',
    name: 'Supabase',
    description: 'Add and manage data and authentication with Supabase.',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2F6053a50b693545b4843fb279bc6b7431',
    status: 'active',
    action: 'connect',
    actionText: 'Connect',
    docsUrl: 'https://www.builder.io/c/docs/projects-mcp-server-integrations'
  },
  // ... more services
]
```

---

## 🔨 Implementation Steps

### Step 1: Create Service Data File
**File**: `/frontend/src/data/integrations.ts`
- Create array with all 15 services
- Include logos, descriptions, status, action types

### Step 2: Modify MCP Settings Page
**File**: `/frontend/src/routes/mcp-settings.tsx`

**Add at top** (before MCP Servers section):
```tsx
{/* Built-in Integrations Section */}
<div className="mb-12">
  <div className="mb-6">
    <h2 className="text-xl font-semibold text-white mb-2">
      Built-in Integrations
    </h2>
    <p className="text-sm text-neutral-400">
      Connect to external services through MCP servers
    </p>
  </div>
  
  {/* Integration Cards Grid */}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {integrations.map(integration => (
      <IntegrationCard key={integration.id} {...integration} />
    ))}
  </div>
</div>

{/* Divider */}
<div className="border-t border-neutral-800 my-12" />
```

### Step 3: Create Integration Card Component
**File**: `/frontend/src/components/features/settings/mcp-settings/integration-card.tsx`

Key features:
- Display logo, name, description
- Show badge if BETA or Coming Soon
- Connect button (disabled for coming soon)
- External link button for Figma
- Optional help icon with docs link

### Step 4: Update Settings Navigation
**File**: `/frontend/src/routes/settings.tsx`

Change line 33:
```tsx
// FROM:
{ to: "/settings/mcp", text: t("SETTINGS$NAV_MCP") },

// TO:
{ to: "/settings/mcp", text: "MCP & Integrations" },
```

Remove line 34:
```tsx
// DELETE THIS LINE:
{ to: "/settings/deployment", text: "Deployment", end: false },
```

### Step 5: Remove Deployment Route
**File**: `/frontend/src/routes.ts`

Remove deployment route entry (find and delete)

### Step 6: Delete Deployment Files
**Files to delete**:
- `/frontend/src/routes/deployment-settings.tsx`
- `/frontend/src/components/features/deployment/` (entire folder)

---

## 🎯 Visual Result

```
┌─────────────────────────────────────────────────────────┐
│  MCP & Integrations Settings                            │
└─────────────────────────────────────────────────────────┘

Built-in Integrations
Connect to external services through MCP servers

┌──────────────┬──────────────┬──────────────┐
│ [Logo] Supa  │ [Logo] Neon  │ [Logo] Net   │
│ Add and man  │ Add and man  │ Host, manage │
│ [Connect]    │ [Connect]    │ [Connect]    │
├──────────────┼──────────────┼──────────────┤
│ [Logo] Zap   │ [Logo] Lin   │ [Logo] Not   │
│ Connect to   │ Read and wr  │ Read and wr  │
│ [Connect]    │ [Connect]    │ [Connect]    │
└──────────────┴──────────────┴──────────────┘

... (9 more cards in grid)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MCP Servers                        [+ Add Server]
Manage Model Context Protocol server connections

[Existing MCP server list...]
```

---

## ✅ Checklist

- [ ] Create `/frontend/src/data/integrations.ts` with service data
- [ ] Create `/frontend/src/components/features/settings/mcp-settings/integration-card.tsx`
- [ ] Modify `/frontend/src/routes/mcp-settings.tsx` - add integrations section
- [ ] Modify `/frontend/src/routes/settings.tsx` - update nav tabs
- [ ] Modify `/frontend/src/routes.ts` - remove deployment route
- [ ] Delete `/frontend/src/routes/deployment-settings.tsx`
- [ ] Delete `/frontend/src/components/features/deployment/` folder

---

## 🎨 Logo URLs (from Builder.io):

```javascript
const logoUrls = {
  supabase: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2F6053a50b693545b4843fb279bc6b7431',
  neon: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2F327daf0449224ad6aa34e2a5294c6ad5',
  netlify: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2Fb72f288ea00b425f94846bc37172084b',
  zapier: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2Fdaaa205c35f34ae59b2089b3e72222a0',
  figma: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2F396ea623c5934693b1e86efa8fd80c9c',
  builderCms: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2Ff281fff3bb394d90a3b1e4e4eba14c59',
  linear: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2Fcb9d798d7075402691b26aa7c9c967cc',
  notion: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2F795248bfe4e3489fbaf3f7d638f0d39d',
  sentry: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2F7bbef801abd34847b157999f8a2b90ad',
  context7: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2Ffc0782469cd94820a863eaffd0ec0e2b',
  semgrep: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2F439e36e149134f3081102924291c97aa',
  stripe: 'https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2Fbb94aaa24e35453b8d1fcc3e0a7723cd',
  prismaPostgres: 'https://cdn.builder.io/api/v1/image/assets%2Fa039a82274f1491cb1fa3881c73266a8%2Fb543470ca9fe4638bcfbc123086555d3',
  vercel: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2Fca074a7b2f7f4afc9df7285338a3d2dc',
  convex: 'https://cdn.builder.io/api/v1/image/assets%2Fc5b47d20f6a943e485717e5895739988%2Fdd6767954d42450cb4ec55c556bcb039'
}
```

---

**Ready to implement?** I'll show you the exact code changes for each file following your instructions:
1. Identify sections related to the task
2. Show current vs. new code (targeted changes only)
3. Be concise and avoid over-engineering

Let me know if you want me to proceed! 🚀
