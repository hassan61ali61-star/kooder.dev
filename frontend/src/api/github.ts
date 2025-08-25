import { extractNextPageFromLink } from "#/utils/extract-next-page-from-link";
import { openHands } from "./open-hands-axios";
import type { GitHubRepository } from "./open-hands.types"; // ✅ add this import

// App installation scoped repos (already OK)
export const retrieveGitHubAppRepositories = async (
  installationIndex: number,
  installations: number[],
  page = 1,
  per_page = 30,
) => {
  const installationId = installations[installationIndex];
  const response = await openHands.get<GitHubRepository[]>(
    "/api/github/repositories",
    {
      params: {
        sort: "pushed",
        page,
        per_page,
        installation_id: installationId,
      },
    },
  );

  const link =
    response.data.length > 0 && response.data[0].link_header
      ? response.data[0].link_header
      : "";
  const nextPage = extractNextPageFromLink(link);

  let nextInstallation: number | null;
  if (nextPage) nextInstallation = installationIndex;
  else if (installationIndex + 1 < installations.length)
    nextInstallation = installationIndex + 1;
  else nextInstallation = null;

  return { data: response.data, nextPage, installationIndex: nextInstallation };
};

// ❌ Old (no installation_id) -> ✅ New (requires installationId)
export const retrieveGitHubUserRepositories = async (
  installationId: number,
  page = 1,
  per_page = 30,
) => {
  const response = await openHands.get<GitHubRepository[]>(
    "/api/github/repositories",
    {
      params: {
        sort: "pushed",
        page,
        per_page,
        installation_id: installationId,
      },
    },
  );

  const link =
    response.data.length > 0 && response.data[0].link_header
      ? response.data[0].link_header
      : "";
  const nextPage = extractNextPageFromLink(link);
  return { data: response.data, nextPage };
};
