/* FILE STATUS: PARTIAL
 * Path: frontend/src/routes/_oh/route.tsx
 * Action: UPDATE
 * Lines: Updated imports, added useAuth, conditional rendering, removed old auth logic/modal
 * Changes: [Use Supabase AuthContext][Conditional Header/Sidebar rendering][Removed useIsAuthed, useGitHubAuthUrl, old WaitlistModal trigger]
 */
import React from "react";
import {
  useRouteError,
  isRouteErrorResponse,
  Outlet,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom"; // Use react-router-dom imports
import { useTranslation } from "react-i18next";
import i18n from "#/i18n";
// diff --git a/frontend/src/routes/_oh/route.tsx b/frontend/src/routes/_oh/route.tsx
// --- a/frontend/src/routes/_oh/route.tsx
// +++ b/frontend/src/routes/_oh/route.tsx
// Removed: import { useGitHubAuthUrl } from "#/hooks/use-github-auth-url";
// Removed: import { useIsAuthed } from "#/hooks/query/use-is-authed";
// Removed: import { WaitlistModal } from "#/components/features/waitlist/waitlist-modal";
import { useConfig } from "#/hooks/query/use-config";
import { Sidebar } from "#/components/features/sidebar/sidebar";
import { AnalyticsConsentFormModal } from "#/components/features/analytics/analytics-consent-form-modal";
import { useSettings } from "#/hooks/query/use-settings";
import { useAuth } from "#/context/auth-context"; // Use new AuthContext
import { Header } from "#/components/features/header/header"; // Import the new Header
import { useMigrateUserConsent } from "#/hooks/use-migrate-user-consent";
import { useBalance } from "#/hooks/query/use-balance";
import { SetupPaymentModal } from "#/components/features/payment/setup-payment-modal";
import { displaySuccessToast } from "#/utils/custom-toast-handlers";
import { LoadingSpinner } from '#/components/shared/loading-spinner'; // Import LoadingSpinner


export function ErrorBoundary() {
  const error = useRouteError();
  // ... (error boundary logic remains the same)
   if (isRouteErrorResponse(error)) {
    return (
      <div>
        <h1>{error.status}</h1>
        <p>{error.statusText}</p>
        <pre>
          {error.data instanceof Object
            ? JSON.stringify(error.data)
            : error.data}
        </pre>
      </div>
    );
  }
  if (error instanceof Error) {
    return (
      <div>
        <h1>Uh oh, an error occurred!</h1>
        <pre>{error.message}</pre>
      </div>
    );
  }

  return (
    <div>
      <h1>Uh oh, an unknown error occurred!</h1>
    </div>
  );
}

export default function MainApp() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  // Use the new Supabase auth context
  const { user, session, isLoading: isAuthLoading } = useAuth();
  const { data: settings, isFetching: isFetchingSettings } = useSettings(); // Keep using settings for other config
  const { error: balanceError, isFetching: isFetchingBalance } = useBalance();
  const { migrateUserConsent } = useMigrateUserConsent();
  const { t } = useTranslation();
  const { data: config, isFetching: isFetchingConfig } = useConfig(); // Use config hook

  // Removed: useIsAuthed, gitHubAuthUrl

  const [consentFormIsOpen, setConsentFormIsOpen] = React.useState(false);

  React.useEffect(() => {
    if (settings?.LANGUAGE) {
      i18n.changeLanguage(settings.LANGUAGE);
    }
  }, [settings?.LANGUAGE]);

  React.useEffect(() => {
    // Consent form logic relies on settings fetch completing
    if (!isFetchingSettings) {
       const consentFormModalIsOpen = settings?.USER_CONSENTS_TO_ANALYTICS === null;
       setConsentFormIsOpen(consentFormModalIsOpen);
    }
  }, [settings, isFetchingSettings]);


  React.useEffect(() => {
    // Migrate user consent to the server if it was previously stored in localStorage
    migrateUserConsent({
      handleAnalyticsWasPresentInLocalStorage: () => {
        setConsentFormIsOpen(false);
      },
    });
  }, [migrateUserConsent]); // Added dependency


  React.useEffect(() => {
    // Billing / 402 logic
    if (balanceError?.status === 402 && pathname !== "/") {
      navigate("/");
    } else if (!isFetchingBalance && searchParams.get("free_credits") === "success") {
      displaySuccessToast(t("BILLING$YOURE_IN"));
      // Modify search params without page reload using navigate
      const currentSearchParams = new URLSearchParams(searchParams);
      currentSearchParams.delete("free_credits");
      navigate(`${pathname}?${currentSearchParams.toString()}`, { replace: true });
      // Old way:
      // searchParams.delete("free_credits");
      // navigate(`${pathname}?${searchParams.toString()}`, { replace: true }); // Update URL state
    }
  }, [balanceError?.status, pathname, isFetchingBalance, searchParams, navigate, t]); // Added dependencies


  // Determine overall loading state
  const isLoading = isAuthLoading || isFetchingSettings || isFetchingConfig || (!!user && isFetchingBalance);


  if (isLoading) {
    // Optional: Render a full-page loader
     return (
      <div className="bg-base flex h-screen w-screen items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // Use Supabase user object to determine auth status
  const isAuthenticated = !!user;

  // Removed: renderWaitlistModal logic (now triggered by interaction)

  return (
    <div
      data-testid="root-layout"
      className="bg-base h-screen flex flex-col md:flex-row md:gap-3 overflow-hidden" // Prevent outer scroll
    >
      {/* Conditionally render Header or Sidebar */}
      {!isAuthenticated && <Header />}
      {isAuthenticated && <Sidebar />}

      {/* Main content area takes remaining space */}
      <div
        id="root-outlet"
        className={`w-full relative ${isAuthenticated ? 'p-3 md:p-0 md:pl-0 h-full' : 'flex-grow h-[calc(100%-65px)] p-3'}`} // Adjust padding/height based on auth
      >
         {/* Render Outlet only when not loading initial auth/config */}
         {!isAuthLoading && !isFetchingConfig ? <Outlet /> : <div className="flex h-full items-center justify-center"><LoadingSpinner size={"small"}/></div>}
      </div>

      {/* Removed old WaitlistModal rendering */}

      {/* Analytics consent modal (conditionally rendered based on settings) */}
      {/* Ensure config is loaded before checking APP_MODE */}
      {!isFetchingConfig && config?.APP_MODE === "oss" && consentFormIsOpen && (
        <AnalyticsConsentFormModal
          onClose={() => {
            setConsentFormIsOpen(false);
          }}
        />
      )}

      {/* Billing setup modal (conditionally rendered based on settings and config) */}
      {/* Ensure config/settings are loaded */}
      {!isFetchingConfig && !isFetchingSettings && config?.FEATURE_FLAGS.ENABLE_BILLING &&
        config?.APP_MODE === "saas" &&
        settings?.IS_NEW_USER && <SetupPaymentModal />}
    </div>
  );
}