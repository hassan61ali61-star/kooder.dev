/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/query/use-app-installations.ts
 * Action: UPDATE
 * Changes: [Updated useAuth import path][Changed isAuthenticated check to user check]
 */

import { useQuery } from "@tanstack/react-query";
import { useConfig } from "./use-config";
import OpenHands from "#/api/open-hands";
import { useAuth } from "#/context/auth-context";

export const useAppInstallations = () => {
  const { data: config } = useConfig();
  const { user } = useAuth();
  
  // Authentication check
  const isAuthenticated = !!user;

  return useQuery({
    queryKey: ["installations", isAuthenticated, config?.GITHUB_CLIENT_ID],
    queryFn: OpenHands.getGitHubUserInstallationIds,
    enabled:
      isAuthenticated &&
      !!config?.GITHUB_CLIENT_ID &&
      config?.APP_MODE === "saas",
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
  });
};