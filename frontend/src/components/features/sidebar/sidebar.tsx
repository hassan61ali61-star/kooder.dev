/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/sidebar/sidebar.tsx
 * Action: UPDATE
 * Lines: Updated imports, removed useGitHubUser, adapted user data access
 * Changes: [Use Supabase AuthContext for user data][Removed useGitHubUser]
 */
import React from "react";
import { FaListUl } from "react-icons/fa";
import { useDispatch } from "react-redux";
import posthog from "posthog-js";
import { NavLink, useLocation, useNavigate } from "react-router"; // Use react-router-dom
// diff --git a/frontend/src/components/features/sidebar/sidebar.tsx b/frontend/src/components/features/sidebar/sidebar.tsx
// --- a/frontend/src/components/features/sidebar/sidebar.tsx
// +++ b/frontend/src/components/features/sidebar/sidebar.tsx
// Removed: import { useGitHubUser } from "#/hooks/query/use-github-user";
import { useAuth } from "#/context/auth-context"; // Import new auth context
import { UserActions } from "./user-actions";
import { KooderLogoButton } from "#/components/shared/buttons/kooder-logo-button";
import { DocsButton } from "#/components/shared/buttons/docs-button";
import { ExitProjectButton } from "#/components/shared/buttons/exit-project-button";
import { SettingsButton } from "#/components/shared/buttons/settings-button";
import { SettingsModal } from "#/components/shared/modals/settings/settings-modal";
import { useSettings } from "#/hooks/query/use-settings";
import { ConversationPanel } from "../conversation-panel/conversation-panel";
import { useEndSession } from "#/hooks/use-end-session";
import { setCurrentAgentState } from "#/state/agent-slice";
import { AgentState } from "#/types/agent-state";
import { TooltipButton } from "#/components/shared/buttons/tooltip-button";
import { ConversationPanelWrapper } from "../conversation-panel/conversation-panel-wrapper";
// Removed: import { useLogout } from "#/hooks/mutation/use-logout"; // Use useAppLogout or direct context call
import { useAppLogout } from "#/hooks/use-app-logout"; // Keep using this abstraction
import { useConfig } from "#/hooks/query/use-config";
import { cn } from "#/utils/utils";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
// Removed: import { useSaveSettings } from "#/hooks/mutation/use-save-settings"; // Handled by useAppLogout

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate(); // For navigation after logout if needed
  const dispatch = useDispatch();
  const endSession = useEndSession();
  // Get user data from Supabase context
  const { user, isLoading: isAuthLoading } = useAuth();
  const { handleLogout } = useAppLogout(); // Use the existing logout handler which now uses Supabase context

  const { data: config } = useConfig();
  const {
    data: settings,
    error: settingsError,
    isError: settingsIsError,
    isFetching: isFetchingSettings,
  } = useSettings();

  // Removed: mutateAsync: logout, mutate: saveUserSettings (now handled within useAppLogout)

  const [settingsModalIsOpen, setSettingsModalIsOpen] = React.useState(false);
  const [conversationPanelIsOpen, setConversationPanelIsOpen] =
    React.useState(false);

  // TODO: Remove HIDE_LLM_SETTINGS check once released
  const shouldHideLlmSettings =
    config?.FEATURE_FLAGS.HIDE_LLM_SETTINGS && config?.APP_MODE === "saas";

  React.useEffect(() => {
    if (shouldHideLlmSettings) return;

    if (location.pathname === "/settings") {
      setSettingsModalIsOpen(false);
    } else if (
      !isFetchingSettings &&
      settingsIsError &&
      settingsError?.status !== 404
    ) {
      displayErrorToast(
        "Something went wrong while fetching settings. Please reload the page.",
      );
    } else if (config?.APP_MODE === "oss" && settingsError?.status === 404) {
      // Keep settings modal logic for OSS if needed
       if (!location.pathname.startsWith('/settings')) { // Avoid opening modal if already in settings
         setSettingsModalIsOpen(true);
       }
    }
  }, [
    settingsError?.status,
    settingsError,
    settingsIsError, // Added dependency
    isFetchingSettings,
    location.pathname,
    shouldHideLlmSettings, // Added dependency
    config?.APP_MODE // Added dependency
  ]);

  const handleEndSessionClick = () => {
    dispatch(setCurrentAgentState(AgentState.LOADING));
    endSession();
  };

  const handleLogoutClick = async () => {
    await handleLogout();
    // Optional: Redirect after logout if needed, though AuthProvider handles state changes
    // navigate('/');
    posthog.reset(); // Keep posthog reset
  };


  // Extract user display data from Supabase user object
  // IMPORTANT: Adjust 'avatar_url' based on the actual key in user.user_metadata
  const userAvatarUrl = user?.user_metadata?.avatar_url;

  return (
    <>
      {/* Fixed height and flex properties for sidebar */}
      <aside data-testid="sidebar" className="bg-base-secondary h-[calc(100vh-1.5rem)] md:h-auto md:w-16 flex flex-col p-1 md:py-3 md:px-1 gap-1 md:gap-0 border-r border-tertiary flex-shrink-0">
        <nav className="flex flex-row md:flex-col items-center justify-between w-full h-auto md:h-full">
          {/* Top section */}
          <div className="flex flex-row md:flex-col items-center gap-4 md:gap-[26px]">
             {/* Logo always visible */}
            <div className="flex items-center justify-center">
               {/* Ensure AllHandsLogoButton works without specific auth props if possible */}
              <KooderLogoButton onClick={handleEndSessionClick} />
            </div>
             {/* Buttons shown when authenticated */}
            <ExitProjectButton onClick={handleEndSessionClick} />
            <TooltipButton
              testId="toggle-conversation-panel"
              tooltip="Conversations"
              ariaLabel="Conversations"
              onClick={() => setConversationPanelIsOpen((prev) => !prev)}
            >
              <FaListUl
                size={22}
                className={cn(
                  conversationPanelIsOpen ? "text-white" : "text-[#9099AC]",
                )}
              />
            </TooltipButton>
          </div>

           {/* Bottom section */}
          <div className="flex flex-row md:flex-col md:items-center gap-4 md:gap-[26px] md:mb-4">
            <DocsButton />
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `${isActive ? "text-white" : "text-[#9099AC]"} mt-0.5 md:mt-0`
              }
              aria-label="Settings" // Added aria-label
            >
              <SettingsButton />
            </NavLink>
            {/* Pass Supabase user data */}
            <UserActions
              user={userAvatarUrl ? { avatar_url: userAvatarUrl } : undefined}
              onLogout={handleLogoutClick}
              isLoading={isAuthLoading} // Use auth loading state
            />
          </div>
        </nav>

        {/* Conversation Panel - Render outside the main nav structure if needed */}
         {/* Ensure this doesn't cause layout issues */}
      </aside>

      {/* Modals remain outside the main layout flow */}
       {conversationPanelIsOpen && (
          <ConversationPanelWrapper isOpen={conversationPanelIsOpen}>
            <ConversationPanel
              onClose={() => setConversationPanelIsOpen(false)}
            />
          </ConversationPanelWrapper>
        )}
      {settingsModalIsOpen && settings && ( // Ensure settings exist before rendering modal
        <SettingsModal
          settings={settings}
          onClose={() => setSettingsModalIsOpen(false)}
        />
      )}
    </>
  );
}