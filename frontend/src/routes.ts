/* FILE STATUS: PARTIAL
 * Path: frontend/src/routes.ts
 * Action: UPDATE
 * Lines: Added login and waitlist routes
 * Changes: [Added /login and /waitlist routes]
 */
import {
  type RouteConfig,
  layout,
  index,
  route,
} from "@react-router/dev/routes"; // Assuming this setup tool is used

export default [
  // Main authenticated layout
  layout("routes/_oh/route.tsx", [
    index("routes/_oh._index/route.tsx"), // Authenticated home/dashboard
    route("settings", "routes/settings.tsx", [
      index("routes/account-settings.tsx"),
      route("billing", "routes/billing.tsx"),
    ]),
    route("conversations/:conversationId", "routes/_oh.app/route.tsx", [
      index("routes/_oh.app._index/route.tsx"),
      route("browser", "routes/_oh.app.browser.tsx"),
      route("jupyter", "routes/_oh.app.jupyter.tsx"),
      route("served", "routes/app.tsx"), // Check if this path is correct
    ]),
  ]),

  // Standalone routes (outside the main authenticated layout)
  route("login", "routes/login.tsx"),
  route("waitlist", "routes/waitlist.tsx"),

  // Add other potential top-level routes here (e.g., public landing page, callback handlers if needed)
  // Example OAuth callback route (if Supabase doesn't handle it purely client-side via redirect)
  // route("oauth/callback", "routes/oauth-callback.tsx"),

] satisfies RouteConfig;