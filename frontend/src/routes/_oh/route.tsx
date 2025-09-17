/* eslint-disable prettier/prettier */
/* eslint-disable react/button-has-type */
/* FILE STATUS: PARTIAL
 * Path: frontend/src/routes/_oh/route.tsx
 * Action: UPDATE
 * Changes: [Use new AuthContext, conditional Header/Sidebar, remove old WaitlistModal, add useGithubToken hook, add access verification]
 */
import React from "react";
import {
  useRouteError,
  isRouteErrorResponse,
  Outlet,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom"; // Use react-router-dom
import { useTranslation } from "react-i18next";
import i18n from "#/i18n";
// REMOVE: import { useGitHubAuthUrl } from "#/hooks/use-github-auth-url";
// REMOVE: import { useIsAuthed } from "#/hooks/query/use-is-authed";
import { useConfig } from "#/hooks/query/use-config";
import { Sidebar } from "#/components/features/sidebar/sidebar";
// REMOVE: import { WaitlistModal } from "#/components/features/waitlist/waitlist-modal"; // Remove old modal
import { Header } from "#/components/layout/header"; // ADD Header for unauth state
import { useSettings } from "#/hooks/query/use-settings";
import { useAuth } from "#/context/auth-context"; // Use NEW AuthContext
import { useMigrateUserConsent } from "#/hooks/use-migrate-user-consent";
import { useBalance } from "#/hooks/query/use-balance"; // Keep if billing related
import { displaySuccessToast } from "#/utils/custom-toast-handlers";
import { LoadingSpinner } from "#/components/shared/loading-spinner"; // For loading state


export function ErrorBoundary() {
  const error = useRouteError();
  // console.error("Routing Error Boundary:", error); // Log the error

  // Simple error display
  let status = "Error";
  let message = "An unexpected error occurred.";

  if (isRouteErrorResponse(error)) {
    status = `${error.status} ${error.statusText}`;
    try {
      // Try to parse data if it's JSON
      message =
        typeof error.data === "string"
          ? error.data
          : JSON.stringify(error.data);
    } catch {
      // Fallback if data is not stringifiable
      message = "Could not display error details.";
    }
  } else if (error instanceof Error) {
    status = "Application Error";
    message = error.message;
    // Optionally log stack trace in development
    if (process.env.NODE_ENV === "development") {
      // console.error(error.stack);
      message += `\n\nStack Trace:\n${error.stack}`;
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4">
      <h1 className="text-2xl font-bold text-red-500 mb-4">{status}</h1>
      <p className="text-lg mb-4">Oops! Something went wrong.</p>
      <pre className="bg-neutral-800 p-4 rounded-md text-sm text-left overflow-auto max-w-full">
        {message}
      </pre>
      <button
        onClick={() => window.location.replace("/")} // Hard refresh to home
        className="mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white"
      >
        Go Home
      </button>
    </div>
  );
}

export default function MainAppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { user, isLoading: isAuthLoading, session } = useAuth(); // Use new auth context state
  const { data: settings } = useSettings();
  const { error: balanceError, isFetching: isFetchingBalance } = useBalance(); // Keep if needed
  const { migrateUserConsent } = useMigrateUserConsent();
  const { t } = useTranslation();
  const { isLoading: isConfigLoading } = useConfig();

  React.useEffect(() => {
    if (settings?.LANGUAGE) {
      i18n.changeLanguage(settings.LANGUAGE);
    }
  }, [settings?.LANGUAGE]);

  // Consent Modal Logic - commented out since modal usage is commented
  // React.useEffect(() => {
  //   // Only show consent modal if settings are loaded and consent is null
  //   if (settings && settings.USER_CONSENTS_TO_ANALYTICS === null) {
  //     // Also ensure user is authenticated before showing
  //     if (user) {
  //       setConsentFormIsOpen(true);
  //     }
  //   } else {
  //     setConsentFormIsOpen(false);
  //   }
  // }, [settings, user]);

  React.useEffect(() => {
    migrateUserConsent({
      handleAnalyticsWasPresentInLocalStorage: () => {
        // setConsentFormIsOpen(false);
      },
    });
  }, [migrateUserConsent]);

  // Billing-related logic
  React.useEffect(() => {
    if (balanceError?.status === 402 && pathname !== "/") {
      // console.warn("Balance error 402, redirecting to /");
      navigate("/");
    } else if (
      !isFetchingBalance &&
      searchParams.get("free_credits") === "success"
    ) {
      displaySuccessToast(t("BILLING$YOURE_IN"));
      searchParams.delete("free_credits");
      navigate(pathname, { replace: true });
    }
  }, [balanceError, pathname, isFetchingBalance, navigate, searchParams, t]);

  // Access verification for authenticated users
  React.useEffect(() => {
    const verifyAccess = async () => {
      // Only check if user is authenticated and we have a session
      if (user && session && !isAuthLoading) {
        try {
          const response = await fetch('/api/conversations', {
            headers: { 
              'Authorization': `Bearer ${session.access_token}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (response.status === 403) {
            // User is authenticated but not approved
            console.warn('User authenticated but not approved, redirecting to pending page');
            
            // Get the error details
            const errorData = await response.json();
            console.log('Access denied details:', errorData);
            
            // Redirect to waitlist-pending page
            navigate('/waitlist-pending', { replace: true });
          } else if (!response.ok && response.status !== 404) {
            console.error('Access check failed with status:', response.status);
          }
        } catch (error) {
          console.error('Failed to verify access:', error);
          // Don't redirect on network errors - let user continue
        }
      }
    };
    
    // Only run verification if we're not on public pages
    const publicPaths = ['/login', '/waitlist', '/waitlist-pending', '/auth/callback'];
    const isPublicPath = publicPaths.some(path => pathname.startsWith(path));
    
    if (!isPublicPath) {
      verifyAccess();
    }
  }, [user, session, isAuthLoading, navigate, pathname]);

  const isAuthenticated = !!user && !!session;

  // Show loading indicator
  if (isAuthLoading || isConfigLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-muted">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // Check if current route needs styling (only home page should have styling)
  const needsStyling = pathname === "/";
  const isAppRoute = pathname.startsWith("/app");

  return (
    <div
      data-testid="root-layout"
      className={`${isAppRoute ? "bg-black" : "bg-background sm:bg-muted"} h-screen flex flex-col md:flex-row md:min-w-[1024px] overflow-hidden`}
    >
      {isAuthenticated ? (
        <div className="flex flex-row w-full h-full p-2 gap-2">
          <Sidebar />
          <main
            id="root-outlet"
            className={`flex-1 h-full relative overflow-auto ${
              needsStyling
                ? "bg-background rounded-lg border border-border"
                : ""
            }`}
          >
            <Outlet />
          </main>
        </div>
      ) : (
        <div className="flex flex-col w-full h-full">
          <Header />
          <div className="p-2 pt-0 flex-grow h-full overflow-hidden">
            <main
              id="root-outlet"
              className="h-full relative overflow-auto bg-background rounded-lg border border-border"
            >
              <Outlet />
            </main>
          </div>
        </div>
      )}
      {/* 
      {isAuthenticated && config?.APP_MODE === "oss" && consentFormIsOpen && (
        <AnalyticsConsentFormModal
          onClose={() => {
            setConsentFormIsOpen(false);
          }}
        />
      )} */}

      {/* {isAuthenticated &&
        config?.FEATURE_FLAGS.ENABLE_BILLING &&
        config?.APP_MODE === "saas" &&
        settings?.IS_NEW_USER && <SetupPaymentModal />} */}
    </div>
  );
}