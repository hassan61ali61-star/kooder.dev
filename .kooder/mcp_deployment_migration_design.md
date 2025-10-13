# 🎨 MCP Settings - Deployment Integration Design

## 📋 Overview
Migrate deployment provider connections (Vercel, Netlify, Figma, Stripe, Supabase, Neon) from separate `/settings/deployment` page into the existing `/settings/mcp` page.

---

## 🎯 Current State

### Current Structure:
```
/settings
  ├── Account Settings
  ├── Agent Configuration
  ├── MCP                    ← Currently: Only MCP servers (SSE, STDIO, SHTTP)
  └── Deployment             ← TO BE REMOVED: OAuth providers
```

### Current MCP Page:
- **Header**: "MCP Settings"
- **Content**: List of MCP servers with Add/Edit/Delete functionality
- **Server Types**: SSE, STDIO, SHTTP servers

### Current Deployment Page:
- **Header**: "Deployment Settings"
- **Content**: Provider cards (Vercel, Netlify, Figma, Stripe, Supabase, Neon)
- **Features**: OAuth connect/disconnect, API token management

---

## 🎨 New Unified Design

### Page Structure:
```
/settings/mcp (Enhanced)
  ├── Page Header
  ├── Section 1: Third-Party Integrations (NEW)
  │   ├── OAuth Providers (Netlify, Figma, Stripe, Supabase)
  │   └── API Token Providers (Vercel)
  └── Section 2: MCP Servers (Existing)
      ├── SSE Servers
      ├── STDIO Servers
      └── SHTTP Servers
```

---

## 📐 Visual Design Mockup

### 🔹 Page Header
```
┌────────────────────────────────────────────────────────────┐
│  [🔌] MCP & Integration Settings                           │
│  Configure MCP servers and third-party service integrations│
└────────────────────────────────────────────────────────────┘
```

---

### 🔹 Section 1: Third-Party Integrations

```
┌─────────────────────────────────────────────────────────────┐
│  Third-Party Integrations                                   │
│  Connect external services for deployment, design, and more │
└─────────────────────────────────────────────────────────────┘

┌───────────────────────┬───────────────────────┐
│  [▲] Vercel          │  [N] Netlify          │
│  API token configured │  Connected            │
│  [Configured ✓]      │  [Connected ✓]        │
├───────────────────────┼───────────────────────┤
│  [F] Figma           │  [S] Stripe           │
│  Access design files  │  Payment processing   │
│  [Connect]           │  [Connect]            │
├───────────────────────┼───────────────────────┤
│  [S] Supabase        │  [N] Neon             │
│  Database & backend   │  Serverless Postgres  │
│  [Connect]           │  [Coming Soon]        │
└───────────────────────┴───────────────────────┘
```

**Visual Details:**
- **Card Style**: Dark background (`#0f0f0f`), rounded corners
- **Border**: 
  - Default: `#1a1a1a`
  - Connected: `blue-500/15` with glow effect
  - Hover: Slight lift animation + border highlight
- **Logo**: Monogram or icon in rounded square
- **Status Text**: 
  - Not connected: gray (`#9ca3af`)
  - Connected: blue (`#60a5fa`)
- **Button**:
  - Connect: Indigo gradient
  - Connected: Blue gradient with checkmark
  - Coming Soon: Gray, disabled

---

### 🔹 Section 2: MCP Servers (Existing - with spacing adjustment)

```
┌─────────────────────────────────────────────────────────────┐
│  MCP Servers                                                │
│  Manage Model Context Protocol server connections          │
│                                               [+ Add Server]│
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  SSE Servers                                                │
│  ┌──────────────────────────────────────────┐              │
│  │ https://api.example.com/mcp         [⋮] │              │
│  │ API Key: ●●●●●●●●                        │              │
│  └──────────────────────────────────────────┘              │
│                                                              │
│  STDIO Servers                                              │
│  ┌──────────────────────────────────────────┐              │
│  │ my-mcp-server                        [⋮] │              │
│  │ Command: npx mcp-server                  │              │
│  └──────────────────────────────────────────┘              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Detailed Component Specifications

### 1️⃣ Third-Party Integration Card

**Size**: 
- Width: Full in mobile, 50% in tablet/desktop (2-column grid)
- Height: Auto (min 120px)
- Padding: 20px
- Gap between cards: 12px

**States**:
```
┌─────────────────────────────────┐
│ Not Connected (Default)         │
├─────────────────────────────────┤
│ Background: #0f0f0f             │
│ Border: #1a1a1a                 │
│ Logo BG: #151515                │
│ Status: gray-400                │
│ Button: Indigo gradient         │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ Connected                        │
├─────────────────────────────────┤
│ Background: #0f0f0f +           │
│   blue gradient overlay (3%)    │
│ Border: blue-500/15 + glow      │
│ Status: blue-400                │
│ Button: Blue gradient + ✓       │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ Coming Soon                      │
├─────────────────────────────────┤
│ Background: #0a0a0a             │
│ Border: #151515                 │
│ Opacity: 70%                    │
│ Status: gray-700                │
│ Button: Gray + disabled         │
└─────────────────────────────────┘
```

**Hover Effect** (if not disabled):
```css
transform: translateY(-2px);
box-shadow: 0 8px 24px rgba(0,0,0,0.3);
border-color: (connected ? blue-500/25 : #333);
background: #111111;
```

---

### 2️⃣ Provider Logos

**Style**:
- Container: 40×40px rounded square
- Background: Black with `#1a1a1a` border
- Icon: 20×20px centered

**Colors**:
- Vercel: White triangle
- Netlify: `#00AD9F`
- Figma: `#F24E1E`
- Stripe: `#635BFF`
- Supabase: `#3ECF8E`
- Neon: `#00E599`

---

### 3️⃣ Connect Button

**Default (Not Connected)**:
```css
background: rgba(99, 102, 241, 0.1); /* Indigo */
color: #818cf8;
border: 1px solid rgba(99, 102, 241, 0.2);
padding: 6px 12px;
border-radius: 8px;
font-size: 12px;
font-weight: 500;
```

**Connected**:
```css
background: rgba(59, 130, 246, 0.1); /* Blue */
color: #60a5fa;
border: 1px solid rgba(59, 130, 246, 0.2);
```

**Hover (Not Connected)**:
```css
background: rgba(99, 102, 241, 0.15);
border: 1px solid rgba(99, 102, 241, 0.3);
```

**Hover (Connected)**:
```css
background: rgba(59, 130, 246, 0.15);
border: 1px solid rgba(59, 130, 246, 0.3);
```

---

### 4️⃣ OAuth Modal (Vercel Token)

**Trigger**: Click on Vercel card

**Modal Style**:
```
┌─────────────────────────────────────┐
│  Configure Vercel              [✕]  │
├─────────────────────────────────────┤
│  [✓] Token configured               │
│                                     │
│  API Token                          │
│  ┌─────────────────────────────┐   │
│  │ Enter your Vercel API token │ 👁│
│  └─────────────────────────────┘   │
│                                     │
│  Get your token at:                │
│  vercel.com/account/tokens         │
│                                     │
│  [Clear Token]      [Save Token]   │
└─────────────────────────────────────┘
```

**Modal Specs**:
- Width: 500px max
- Background: `#0f0f0f`
- Border: `#1a1a1a`
- Backdrop: Black 60% + blur
- Padding: 24px
- Border radius: 12px

---

### 5️⃣ Section Divider

**Between "Third-Party Integrations" and "MCP Servers"**:
```css
margin: 48px 0 32px 0;
border-top: 1px solid #1a1a1a;
padding-top: 32px;
```

---

## 📱 Responsive Behavior

### Desktop (≥768px):
- Third-party cards: 2 columns
- MCP servers: Full width list
- Modal: 500px centered

### Tablet (640-768px):
- Third-party cards: 2 columns (smaller)
- MCP servers: Full width
- Modal: 90% width

### Mobile (<640px):
- Third-party cards: 1 column (stacked)
- MCP servers: Full width
- Modal: 95% width, full viewport height scrollable

---

## 🎯 Interaction Flow

### Connect Flow (OAuth Providers):
```
1. User clicks "Connect" on provider card
2. Popup opens → OAuth provider login
3. User authorizes
4. Callback → Settings saved
5. Toast: "Successfully connected [Provider]!"
6. Card updates → "Connected" with blue styling
7. Button changes → "Connected ✓"
```

### Configure Flow (Vercel):
```
1. User clicks "Configure" on Vercel card
2. Modal opens
3. User enters API token
4. Click "Save Token"
5. Token validated
6. Toast: "Vercel token saved successfully"
7. Modal closes
8. Card updates → "Configured" state
```

### Disconnect Flow:
```
1. User clicks "Connected ✓" button
2. Confirmation: "Disconnect from [Provider]?"
3. User confirms
4. API call → Remove token
5. Toast: "Disconnected from [Provider]"
6. Card reverts → "Not configured" state
7. Button changes → "Connect"
```

---

## 🎨 Color Palette Summary

```css
/* Backgrounds */
--bg-primary: #0f0f0f;
--bg-secondary: #0a0a0a;
--bg-hover: #111111;
--bg-logo: #151515;

/* Borders */
--border-default: #1a1a1a;
--border-hover: #333333;
--border-connected: rgba(59, 130, 246, 0.15);

/* Text */
--text-primary: #ffffff;
--text-secondary: #9ca3af;
--text-connected: #60a5fa;
--text-disabled: #4b5563;

/* Buttons */
--btn-connect-bg: rgba(99, 102, 241, 0.1);
--btn-connect-text: #818cf8;
--btn-connect-border: rgba(99, 102, 241, 0.2);

--btn-connected-bg: rgba(59, 130, 246, 0.1);
--btn-connected-text: #60a5fa;
--btn-connected-border: rgba(59, 130, 246, 0.2);

/* Providers */
--vercel: #ffffff;
--netlify: #00AD9F;
--figma: #F24E1E;
--stripe: #635BFF;
--supabase: #3ECF8E;
--neon: #00E599;
```

---

## 📋 Migration Checklist

### ✅ Components to Move:
1. `ProviderCard` component
2. `ProviderConnectButton` component  
3. OAuth connect/disconnect logic
4. Vercel token modal
5. Provider status helpers

### ✅ Components to Keep in Place:
1. Existing MCP server list
2. MCP server form (Add/Edit)
3. MCP server delete confirmation

### ✅ Navigation Changes:
1. Remove "Deployment" tab from settings nav
2. Update "MCP" tab label → "MCP & Integrations"
3. Update route from `/settings/mcp` (keep same)

### ✅ File Changes:
1. **Modify**: `/routes/mcp-settings.tsx` - Add integration section
2. **Modify**: `/routes/settings.tsx` - Remove deployment tab, update MCP label
3. **Move**: Provider components from `/deployment/` to `/mcp-settings/`
4. **Delete**: `/routes/deployment-settings.tsx`
5. **Delete**: `/routes.ts` deployment route entry

---

## 🎯 Success Criteria

✅ All deployment providers visible in MCP settings  
✅ OAuth connect/disconnect works seamlessly  
✅ Vercel token configuration modal functional  
✅ Visual hierarchy clear (Integrations → MCP Servers)  
✅ Responsive on all screen sizes  
✅ No deployment tab in settings navigation  
✅ Existing MCP server functionality unchanged  
✅ Toast notifications work for all actions  

---

## 🖼️ Full Page Mockup

```
╔═══════════════════════════════════════════════════════════════╗
║  SETTINGS                                                      ║
╠═══════════════════════════════════════════════════════════════╣
║  [Account] [Agent Config] [MCP & Integrations*] [Billing]    ║
╠═══════════════════════════════════════════════════════════════╣
║                                                                ║
║  [🔌] MCP & Integration Settings                              ║
║  Configure MCP servers and third-party service integrations   ║
║                                                                ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ║
║                                                                ║
║  Third-Party Integrations                                     ║
║  Connect external services for deployment, design, and more   ║
║                                                                ║
║  ┌─────────────────────────┬─────────────────────────┐       ║
║  │ [▲] Vercel             │ [N] Netlify             │       ║
║  │ API token configured    │ Connected               │       ║
║  │ [Configured ✓]         │ [Connected ✓]           │       ║
║  ├─────────────────────────┼─────────────────────────┤       ║
║  │ [F] Figma              │ [S] Stripe              │       ║
║  │ Access design files     │ Payment processing      │       ║
║  │ [Connect]              │ [Connect]               │       ║
║  ├─────────────────────────┼─────────────────────────┤       ║
║  │ [S] Supabase           │ [N] Neon                │       ║
║  │ Database & backend      │ Serverless Postgres     │       ║
║  │ [Connect]              │ [Coming Soon]           │       ║
║  └─────────────────────────┴─────────────────────────┘       ║
║                                                                ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ║
║                                                                ║
║  MCP Servers                              [+ Add Server]      ║
║  Manage Model Context Protocol server connections            ║
║                                                                ║
║  SSE Servers                                                  ║
║  ┌──────────────────────────────────────────────────┐        ║
║  │ https://api.example.com/mcp              [Edit] │        ║
║  │ API Key: ●●●●●●●●                       [Delete]│        ║
║  └──────────────────────────────────────────────────┘        ║
║                                                                ║
║  STDIO Servers                                                ║
║  ┌──────────────────────────────────────────────────┐        ║
║  │ my-mcp-server                            [Edit] │        ║
║  │ Command: npx mcp-server                 [Delete]│        ║
║  └──────────────────────────────────────────────────┘        ║
║                                                                ║
╚═══════════════════════════════════════════════════════════════╝
```

---

## 🎯 User Benefits

1. **Unified Experience**: All integrations in one place
2. **Better Organization**: Clear separation between providers and MCP servers
3. **Reduced Navigation**: One less tab to navigate
4. **Consistent Design**: Both sections follow same design language
5. **Scalability**: Easy to add more providers in the future

---

**Document Version**: 1.0  
**Created**: 2025-10-13  
**Purpose**: Design specification for MCP-Deployment migration  
**Status**: ✅ Ready for Review
