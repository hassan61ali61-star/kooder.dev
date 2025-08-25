import { useQuery } from "@tanstack/react-query";
import OpenHands from "#/api/open-hands";

export function useSearchRepositories(query: string, installationId: number | null) {
  return useQuery({
    queryKey: ["repositories", "search", query, installationId],
    queryFn: () => OpenHands.searchGitHubRepositories(query, 3, installationId as number),
    enabled: !!query && typeof installationId === "number",
    select: (data) => data.map((repo) => ({ ...repo, is_public: true })),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}
