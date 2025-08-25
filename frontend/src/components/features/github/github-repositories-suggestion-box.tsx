import React from "react";
import { useTranslation } from "react-i18next";
import { User } from "@supabase/supabase-js";
import { useNavigate } from "react-router";
import { useConfig } from "#/hooks/query/use-config";
import OpenHands from "#/api/open-hands";
import { I18nKey } from "#/i18n/declaration";
import { SuggestionBox } from "#/components/features/suggestions/suggestion-box";
import { GitHubRepositorySelector } from "./github-repo-selector";
import { useAppRepositories } from "#/hooks/query/use-app-repositories";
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
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const { data: appRepositories } = useAppRepositories();
  const { data: userRepositories } = useUserRepositories();
  const { data: searchedRepos } = useSearchRepositories(
    sanitizeQuery(debouncedSearchQuery),
  );

  const repositories =
    userRepositories?.pages.flatMap((page) => page.data) ||
    appRepositories?.pages.flatMap((page) => page.data) ||
    [];

  const handleConnectToGitHub = () => {
    navigate("/login");
  };

  const isLoggedIn = !!user;
  // Ask backend whether this Supabase user has any GitHub App installations
  const [hasInstallations, setHasInstallations] = React.useState(false);
  React.useEffect(() => {
    if (!isLoggedIn) return;
    (async () => {
      try {
        const ids = await OpenHands.getGitHubUserInstallationIds();
        setHasInstallations(Array.isArray(ids) && ids.length > 0);
      } catch { setHasInstallations(false); }
    })();
  }, [isLoggedIn]);

  return (
    <SuggestionBox
      title={t(I18nKey.LANDING$OPEN_REPO)}
      content={
        isLoggedIn && hasInstallations ? (
          <GitHubRepositorySelector
            onInputChange={setSearchQuery}
            onSelect={handleSubmit}
            publicRepositories={searchedRepos || []}
            userRepositories={repositories}
          />
        ) : (
          <div className="flex items-center">
            {/* If logged in but no installation -> send to GitHub App install */}
            {isLoggedIn ? (
              <a
                className="w-full"
                href={`https://github.com/apps/${config?.APP_SLUG}/installations/new`}
                target="_blank" rel="noreferrer noopener"
              >
                <BrandButton
                  type="button"
                  variant="secondary"
                  className="w-full h-8"
                  onClick={handleConnectToGitHub}
                >
                  Install GitHub App (select repos)
                </BrandButton>
              </a>
            ) : (
              <BrandButton
                type="button"
                variant="secondary"
                onClick={handleConnectToGitHub}
                className="w-full h-8"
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