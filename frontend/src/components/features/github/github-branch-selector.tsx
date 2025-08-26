import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import OpenHands from "#/api/open-hands";
import { setSelectedBranch } from "#/state/initial-query-slice";

interface GitHubBranchSelectorProps {
  repository: string | null;
  installationId: number | null;
  disabled?: boolean;
}

export function GitHubBranchSelector({
  repository,
  installationId,
  disabled = false,
}: GitHubBranchSelectorProps) {
  const dispatch = useDispatch();
  const selectedBranch = useSelector(
    (state: any) => state.initialQuery.selectedBranch,
  );

  // Parse owner and repo from repository string (format: "owner/repo")
  const [owner, repo] = repository?.split("/") || [];

  // Fetch branches when repository and installation are available
  const {
    data: branches,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["branches", owner, repo, installationId],
    queryFn: () => OpenHands.getGitHubBranches(owner, repo, installationId!),
    enabled: !!owner && !!repo && !!installationId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Auto-select default branch when branches are loaded
  React.useEffect(() => {
    if (branches && branches.length > 0 && !selectedBranch) {
      // Try to find main or master as default
      const defaultBranch = branches.find(
        (b) => b.name === "main" || b.name === "master",
      );
      if (defaultBranch) {
        dispatch(setSelectedBranch(defaultBranch.name));
      } else {
        // Select first branch if no main/master
        dispatch(setSelectedBranch(branches[0].name));
      }
    }
  }, [branches, selectedBranch, dispatch]);

  const handleBranchChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(setSelectedBranch(event.target.value));
  };

  if (!repository || !installationId) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor="branch-selector"
        className="text-xs font-medium text-gray-400"
      >
        Branch
      </label>
      <select
        id="branch-selector"
        disabled={disabled || isLoading}
        value={selectedBranch || ""}
        onChange={handleBranchChange}
        className="w-full rounded-md border border-gray-700 bg-neutral-900 px-3 py-2 text-sm text-white disabled:opacity-50"
      >
        {isLoading && <option value="">Loading branches...</option>}
        {error && <option value="">Error loading branches</option>}
        {!isLoading && !error && branches && branches.length === 0 && (
          <option value="">No branches found</option>
        )}
        {branches &&
          branches.map((branch) => (
            <option key={branch.name} value={branch.name}>
              {branch.name}
              {branch.protected && " 🔒"}
            </option>
          ))}
      </select>
    </div>
  );
}
