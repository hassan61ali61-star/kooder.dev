/* FILE STATUS: COMPLETE
 * Path: frontend/src/components/features/github/github-repositories-suggestion-box.tsx
 * Action: UPDATE
 * Changes: [Updated user prop type to accept Supabase User][Removed gitHubAuthUrl prop][Added navigation to login page]
 */

import React from "react";
import { useTranslation } from "react-i18next";
import { User } from "@supabase/supabase-js";
import { useNavigate } from "react-router";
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
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // TODO: Use `useQueries` to fetch all repositories in parallel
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
    // Navigate to login page instead of using GitHub auth URL
    navigate("/login");
  };

  // Check if user is authenticated with a GitHub connection
  const isLoggedIn = !!user;
  const hasGitHubConnection =
    !!user?.app_metadata?.providers?.github ||
    !!user?.user_metadata?.avatar_url;

  return (
    <SuggestionBox
      title={t(I18nKey.LANDING$OPEN_REPO)}
      content={
        isLoggedIn && hasGitHubConnection ? (
          <GitHubRepositorySelector
            onInputChange={setSearchQuery}
            onSelect={handleSubmit}
            publicRepositories={searchedRepos || []}
            userRepositories={repositories}
          />
        ) : (
          <div className="flex items-center h-full">
            <BrandButton
              testId="connect-to-github"
              type="button"
              variant="secondary"
              className="w-full"
              onClick={handleConnectToGitHub}
              startContent={<GitHubLogo width={20} height={20} />}
            >
              {isLoggedIn
                ? t(I18nKey.GITHUB$CONNECT)
                : t(I18nKey.CONNECT_TO_GITHUB_MODAL$CONNECT)}
            </BrandButton>
          </div>
        )
      }
    />
  );
}