// Updated version that doesn't break existing flow
// frontend/src/components/features/github/github-repositories-suggestion-box.tsx

import React from "react";
import { useTranslation } from "react-i18next";
import { User } from "@supabase/supabase-js";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useConfig } from "#/hooks/query/use-config";
import OpenHands from "#/api/open-hands";
import { I18nKey } from "#/i18n/declaration";
import { SuggestionBox } from "#/components/features/suggestions/suggestion-box";
import { GitHubRepositorySelector } from "./github-repo-selector";
import { GitHubBranchSelector } from "./github-branch-selector";
import { useSearchRepositories } from "#/hooks/query/use-search-repositories";
import { useUserRepositories } from "#/hooks/query/use-user-repositories";
import { sanitizeQuery } from "#/utils/sanitize-query";
import { useDebounce } from "#/hooks/use-debounce";
import { BrandButton } from "../settings/brand-button";
import { setSelectedBranch } from "#/state/initial-query-slice";

interface GitHubRepositoriesSuggestionBoxProps {
  handleSubmit: () => void;
  user: User | null;
}

export function GitHubRepositoriesSuggestionBox({
  handleSubmit,
  user,
}: GitHubRepositoriesSuggestionBoxProps) {
  const { data: config } = useConfig();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Get selected repository from Redux
  const selectedRepository = useSelector((state: any) => state.initialQuery.selectedRepository);
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const isLoggedIn = !!user;

  // Track installations and a selected installation id
  const [installationIds, setInstallationIds] = React.useState<number[]>([]);
  const [selectedInstallationId, setSelectedInstallationId] =
    React.useState<number | null>(null);
  const hasInstallations = installationIds.length > 0;

  // Fetch installation IDs for the signed-in user
  React.useEffect(() => {
    if (!isLoggedIn) {
      setInstallationIds([]);
      setSelectedInstallationId(null);
      return;
    }
    (async () => {
      try {
        const ids = await OpenHands.getGitHubUserInstallationIds();
        const list = Array.isArray(ids) ? ids : [];
        setInstallationIds(list);
        // auto-select if there is exactly one installation
        if (list.length === 1) setSelectedInstallationId(list[0]);
      } catch {
        setInstallationIds([]);
        setSelectedInstallationId(null);
      }
    })();
  }, [isLoggedIn]);

  // Load repos for the chosen installation (P1 requires installation_id)
  const { data: userRepositoriesPages } = useUserRepositories(
    selectedInstallationId
  );
  const userRepositories =
    userRepositoriesPages?.pages?.flatMap((page: any) => page.data) || [];

  // Search within the chosen installation
  const { data: searchedRepos } = useSearchRepositories(
    sanitizeQuery(debouncedSearchQuery),
    selectedInstallationId
  );

  const handleConnectToGitHub = () => {
    navigate("/login");
  };
  
  // Handle repository selection - maintains existing immediate submit behavior
  const handleRepoSelect = () => {
    // If no branch selected, it will use default (main/master) on backend
    handleSubmit();
  };

  const renderInstallationSelector = () => {
    if (!hasInstallations || installationIds.length <= 1) return null;

    return (
      <div className="mb-3">
        <label
          htmlFor="gh-installation-select"
          className="block text-xs font-medium text-gray-400"
        >
          {t(I18nKey.GITHUB$YOUR_REPOS)} – Select installation
        </label>
        <select
          id="gh-installation-select"
          className="mt-1 w-full rounded-md border border-gray-700 bg-neutral-900 px-3 py-2 text-sm text-white"
          value={selectedInstallationId ?? ""}
          onChange={(e) =>
            setSelectedInstallationId(
              e.target.value ? Number(e.target.value) : null
            )
          }
        >
          <option value="">{t(I18nKey.LANDING$SELECT_REPO)}</option>
          {installationIds.map((id) => (
            <option key={id} value={id}>
              Installation #{id}
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <SuggestionBox
      title={t(I18nKey.LANDING$OPEN_REPO)}
      content={
        isLoggedIn && hasInstallations ? (
          <div className="w-full">
            {renderInstallationSelector()}
            {selectedInstallationId ? (
              <>
                <GitHubRepositorySelector
                  onInputChange={setSearchQuery}
                  onSelect={handleRepoSelect}  // Maintains existing behavior
                  publicRepositories={searchedRepos || []}
                  userRepositories={userRepositories}
                />
                
                {/* Optional: Show branch selector after repo is selected */}
                {selectedRepository && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className="text-xs text-gray-400 hover:text-gray-300 flex items-center gap-1"
                    >
                      <span>{showAdvanced ? "▼" : "▶"}</span>
                      Advanced options
                    </button>
                    
                    {showAdvanced && (
                      <div className="mt-2 p-2 border border-gray-700 rounded">
                        <GitHubBranchSelector
                          repository={selectedRepository}
                          installationId={selectedInstallationId}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Optional: Select a specific branch (defaults to main/master)
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-sm text-gray-500">
                Please select an installation to view repositories.
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center">
            {/* If logged in but no installation -> send to GitHub App install */}
            {isLoggedIn ? (
              <a
                className="w-full"
                href={`https://github.com/apps/${config?.APP_SLUG}/installations/new`}
                target="_blank"
                rel="noreferrer noopener"
              >
                <BrandButton
                  type="button"
                  variant="secondary"
                  className="h-8 w-full"
                >
                  Install GitHub App (select repos)
                </BrandButton>
              </a>
            ) : (
              <BrandButton
                type="button"
                variant="secondary"
                onClick={handleConnectToGitHub}
                className="h-8 w-full"
              >
                {t(I18nKey.CONNECT_TO_GITHUB_MODAL$CONNECT)}
              </BrandButton>
            )}
          </div>
        )
      }
    />
  );
}