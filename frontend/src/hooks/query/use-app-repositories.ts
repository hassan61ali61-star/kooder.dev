import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import { retrieveGitHubAppRepositories } from "#/api/github";
import { useAuth } from "#/context/auth-context";
import OpenHands from "#/api/open-hands";

export const useAppRepositories = () => {
  const { user } = useAuth();
  const [installations, setInstallations] = React.useState<number[]>([]);
  
  // Fetch installations directly
  React.useEffect(() => {
    if (user) {
      OpenHands.getGitHubUserInstallationIds()
        .then(ids => setInstallations(ids || []))
        .catch(() => setInstallations([]));
    }
  }, [user]);

  const repos = useInfiniteQuery({
    queryKey: ["repositories", "app", installations],
    queryFn: async ({ pageParam }) => {
      const { repoPage, installationIndex } = pageParam;
      
      if (!installations.length || installationIndex === null) {
        return { data: [], nextPage: null, installationIndex: null };
      }

      return retrieveGitHubAppRepositories(
        installationIndex,  // Now guaranteed to be a number
        installations,
        repoPage || 1,
        30,
      );
    },
    initialPageParam: { installationIndex: 0 as number | null, repoPage: 1 as number | null },
    getNextPageParam: (lastPage) => {
      if (lastPage.nextPage) {
        return {
          installationIndex: lastPage.installationIndex,
          repoPage: lastPage.nextPage,
        };
      }
      if (lastPage.installationIndex !== null && installations.length > 0) {
        return { installationIndex: lastPage.installationIndex, repoPage: 1 };
      }
      return undefined; // Changed from null to undefined for react-query
    },
    enabled: !!user && installations.length > 0,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  // Auto-fetch next page
  const { isSuccess, isFetchingNextPage, hasNextPage, fetchNextPage } = repos;
  React.useEffect(() => {
    if (!isFetchingNextPage && isSuccess && hasNextPage) {
      fetchNextPage();
    }
  }, [isFetchingNextPage, isSuccess, hasNextPage, fetchNextPage]);

  return repos;
};