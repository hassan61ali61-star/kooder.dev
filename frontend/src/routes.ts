// Path: frontend/src/routes.ts
// Updated routes configuration with model configuration route

import {
  type RouteConfig,
  layout,
  index,
  route,
} from "@react-router/dev/routes";

export default [
  // Add top-level routes for login outside the main authenticated layout
  route("login", "routes/login.tsx"),
  route("waitlist", "routes/waitlist.tsx"),
  route("waitlist-pending", "routes/waitlist-pending.tsx"),

  route("auth/callback", "routes/auth-callback.tsx"),
  route("github-app/callback", "routes/github-app-callback.tsx"),
  
  // OAuth callback success/error pages (for popup windows)
  route("oauth-success", "routes/oauth-success.tsx"),
  route("oauth-error", "routes/oauth-error.tsx"),

  // Existing authenticated layout
  layout("routes/_oh/route.tsx", [
    index("routes/_oh._index/route.tsx"),
    route("settings", "routes/settings.tsx", [
      index("routes/account-settings.tsx"),
      route("agent-config", "routes/agent-config.tsx"), // Multi-agent configuration
      route("mcp", "routes/mcp-settings.tsx"),
      route("deployment", "routes/deployment-settings.tsx"), // NEW: Deployment settings
      route("billing", "routes/billing.tsx"),
    ]),
    route("conversations/:conversationId", "routes/_oh.app/route.tsx", [
      route("changes", "routes/editor.tsx"),
      index("routes/_oh.app._index/route.tsx"),
      route("browser", "routes/_oh.app.browser.tsx"),
      route("jupyter", "routes/_oh.app.jupyter.tsx"),
      route("served", "routes/_oh.app.served/route.tsx"),
    ]),
  ]),
  // Add other top-level routes if necessary
] satisfies RouteConfig;