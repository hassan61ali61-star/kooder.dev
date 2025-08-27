import React from "react";
import { useTranslation } from "react-i18next";
import { User } from "@supabase/supabase-js";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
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
import GitHubLogo from "#/assets/branding/github-logo.svg?react";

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
  
  // Get selected repository from Redux
  const selectedRepository = useSelector((state: any) => state.initialQuery.selectedRepository);

  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const isLoggedIn = !!user;

  // Track installations and a selected installation id
  const [installationIds, setInstallationIds] = React.useState<number[]>([]);
  const [selectedInstallationId, setSelectedInstallationId] =
    React.useState<number | null>(null);
  
  // ADD THIS: Loading state for installations
  const [isLoadingInstallations, setIsLoadingInstallations] = React.useState(isLoggedIn);
  
  const hasInstallations = installationIds.length > 0;

  // Fetch installation IDs for the signed-in user
  React.useEffect(() => {
    if (!isLoggedIn) {
      setInstallationIds([]);
      setSelectedInstallationId(null);
      setIsLoadingInstallations(false);
      return;
    }
    
    // Set loading to true when starting to fetch
    setIsLoadingInstallations(true);
    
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
      } finally {
        // Always set loading to false when done
        setIsLoadingInstallations(false);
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
  
  // CHANGED: Don't submit immediately when repository is selected
  const handleRepoSelect = () => {
    // Just let the branch selector appear - don't submit yet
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

  // ADD THIS: Show loading  state while checking installations
  const renderContent = () => {
    // If logged in and still loading installations, show a loading indicator
    if (isLoggedIn && isLoadingInstallations) {
      return (
        <div className="flex items-center justify-center py-2">
          {/* Spinner animation */}
          <div className="animate-spin h-5 w-5 border-2 border-gray-500 border-t-transparent rounded-full" />
        </div>
      );
    }

    // If logged in and has installations (after loading)
    if (isLoggedIn && hasInstallations) {
      return (
        <div className="w-full space-y-2">
          {renderInstallationSelector()}
          {selectedInstallationId ? (
            <>
              <GitHubRepositorySelector
                onInputChange={setSearchQuery}
                onSelect={handleRepoSelect}
                publicRepositories={searchedRepos || []}
                userRepositories={userRepositories}
              />
              
              {/* Branch selector - always visible when repo is selected */}
              {selectedRepository && (
                <GitHubBranchSelector
                  repository={selectedRepository}
                  installationId={selectedInstallationId}
                  onSelect={handleSubmit}
                />
              )}
            </>
          ) : (
            <div className="text-sm text-gray-500">
              Please select an installation to view repositories.
            </div>
          )}
        </div>
      );
    }

    // Show connect button (either not logged in, or logged in but no installations)
    return (
      <div className="flex items-center">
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
              startContent={<GitHubLogo width={20} height={20} />}
            >
              Connect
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
    );
  };

  return (
    <SuggestionBox
      title={t(I18nKey.LANDING$OPEN_REPO)}
      content={renderContent()}
    />
  );
}