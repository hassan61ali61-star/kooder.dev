/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/query/use-user-repositories.ts
 * Action: UPDATE
 * Changes: [Updated useAuth import path][Changed githubTokenIsSet check to user check]
 */

import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import { retrieveGitHubUserRepositories } from "#/api/github";
import { useConfig } from "./use-config";
import { useAuth } from "#/context/auth-context";

export const useUserRepositories = () => {
  const { user } = useAuth();
  const { data: config } = useConfig();

  // GitHub connection check - similar to previous githubTokenIsSet
  const isGitHubConnected =
    !!user &&
    (!!user.app_metadata?.providers?.github ||
      !!user.user_metadata?.avatar_url);

  const repos = useInfiniteQuery({
    queryKey: ["repositories", isGitHubConnected],
    queryFn: async ({ pageParam }) =>
      retrieveGitHubUserRepositories(pageParam, 100),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: isGitHubConnected && config?.APP_MODE === "oss",
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
  });

  // TODO: Once we create our custom dropdown component, we should fetch data onEndReached
  // (nextui autocomplete doesn't support onEndReached nor is it compatible for extending)
  const { isSuccess, isFetchingNextPage, hasNextPage, fetchNextPage } = repos;
  React.useEffect(() => {
    if (!isFetchingNextPage && isSuccess && hasNextPage) {
      fetchNextPage();
    }
  }, [isFetchingNextPage, isSuccess, hasNextPage, fetchNextPage]);

  return repos;
};
