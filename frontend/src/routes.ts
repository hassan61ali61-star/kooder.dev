import {
  type RouteConfig,
  layout,
  index,
  route,
} from "@react-router/dev/routes";

export default [
  // Add top-level routes for login and waitlist outside the main authenticated layout
  route("login", "routes/login.tsx"),
  route("waitlist", "routes/waitlist.tsx"),

  route("auth/callback", "routes/auth-callback.tsx"), // <-- NEW ROUTE

  // Existing authenticated layout
  layout("routes/_oh/route.tsx", [
    index("routes/_oh._index/route.tsx"),
    route("settings", "routes/settings.tsx", [
      index("routes/account-settings.tsx"),
      route("billing", "routes/billing.tsx"),
    ]),
    route("conversations/:conversationId", "routes/_oh.app/route.tsx", [
      index("routes/_oh.app._index/route.tsx"),
      route("browser", "routes/_oh.app.browser.tsx"),
      route("jupyter", "routes/_oh.app.jupyter.tsx"),
      route("served", "routes/_oh.app.served/route.tsx"), // ✅ NEW PREVIEW COMPONENT
    ]),
  ]),
  // Add other top-level routes if necessary
] satisfies RouteConfig;
