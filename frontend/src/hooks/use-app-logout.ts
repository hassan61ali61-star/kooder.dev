/* FILE STATUS: PARTIAL
 * Path: frontend/src/hooks/use-app-logout.ts
 * Action: UPDATE
 * Lines: Updated imports, changed handleLogout logic
 * Changes: [Use Supabase signOut][Removed old mutation/settings logic]
 */
// diff --git a/frontend/src/hooks/use-app-logout.ts b/frontend/src/hooks/use-app-logout.ts
// --- a/frontend/src/hooks/use-app-logout.ts
// +++ b/frontend/src/hooks/use-app-logout.ts
// Removed: import { useLogout } from "./mutation/use-logout";
// Removed: import { useSaveSettings } from "./mutation/use-save-settings";
// Removed: import { useConfig } from "./query/use-config";
import { useAuth } from '#/context/auth-context'; // Import the new auth context
import posthog from 'posthog-js'; // Keep posthog if needed

export const useAppLogout = () => {
  // Removed: useConfig, useLogout, useSaveSettings
  const { signOut } = useAuth(); // Get signOut from Supabase context

  const handleLogout = async () => {
    try {
      await signOut(); // Call Supabase signOut
      posthog.reset(); // Reset analytics on logout
      // Optional: Add any other client-side cleanup needed after logout
    } catch (error) {
       console.error("Logout failed:", error);
       // Handle logout error (e.g., show a notification)
    }
    // Removed old logic for SAAS vs OSS logout and unset_github_token
  };

  return { handleLogout };
};