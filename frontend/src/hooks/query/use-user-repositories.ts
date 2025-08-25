import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import { retrieveGitHubUserRepositories } from "#/api/github";

export const useUserRepositories = (installationId: number | null) => {
  const repos = useInfiniteQuery({
    queryKey: ["repositories", "user", installationId],
    queryFn: async ({ pageParam }) =>
      retrieveGitHubUserRepositories(installationId as number, pageParam ?? 1, 100),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: typeof installationId === "number",
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  const { isSuccess, isFetchingNextPage, hasNextPage, fetchNextPage } = repos;
  React.useEffect(() => {
    if (!isFetchingNextPage && isSuccess && hasNextPage) fetchNextPage();
  }, [isFetchingNextPage, isSuccess, hasNextPage, fetchNextPage]);

  return repos;
};
