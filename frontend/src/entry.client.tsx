/* FILE STATUS: PARTIAL
 * Path: frontend/src/entry.client.tsx
 * Action: UPDATE
 * Changes: [Wrapped QueryClientProvider with AuthProvider]
 */
import { HydratedRouter } from "react-router/dom";
import React, { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { Provider } from "react-redux";
import posthog from "posthog-js";
import "./i18n";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import store from "./store";
import { useConfig } from "./hooks/query/use-config";
// REMOVE OLD: import { AuthProvider as OldAuthProvider } from "./context/auth-context";
import { AuthProvider } from "./context/auth-context"; // Import the NEW AuthProvider
import { queryClientConfig } from "./query-client-config";

function PosthogInit() {
  const { data: config } = useConfig();

  React.useEffect(() => {
    if (config?.POSTHOG_CLIENT_KEY) {
      posthog.init(config.POSTHOG_CLIENT_KEY, {
        api_host: "https://us.i.posthog.com",
        person_profiles: "identified_only",
      });
    }
  }, [config]);

  return null;
}

async function prepareApp() {
  // if (
  //   process.env.NODE_ENV === "development" &&
  //   import.meta.env.VITE_MOCK_API === "true"
  // ) {
  //   const { worker } = await import("./mocks/browser");
  //   await worker.start({
  //     onUnhandledRequest: "bypass",
  //   });
  // }
}

export const queryClient = new QueryClient(queryClientConfig);

prepareApp().then(() =>
  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <Provider store={store}>
          {/* Wrap QueryClientProvider with the new AuthProvider */}
          <AuthProvider>
            <QueryClientProvider client={queryClient}>
              <HydratedRouter />
              <PosthogInit />
            </QueryClientProvider>
          </AuthProvider>
        </Provider>
      </StrictMode>,
    );
  }),
);
