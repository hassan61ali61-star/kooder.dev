import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { Autocomplete, AutocompleteItem } from "@heroui/react";
import OpenHands from "#/api/open-hands";
import { setSelectedBranch } from "#/state/initial-query-slice";

interface GitHubBranchSelectorProps {
  repository: string | null;
  installationId: number | null;
  disabled?: boolean;
  onSelect?: () => void;  // ADDED: Callback for when branch is selected
}

export function GitHubBranchSelector({
  repository,
  installationId,
  disabled = false,
  onSelect  // ADDED: Accept onSelect prop
}: GitHubBranchSelectorProps) {
  const dispatch = useDispatch();
  const selectedBranch = useSelector((state: any) => state.initialQuery.selectedBranch);
  const [selectedKey, setSelectedKey] = React.useState<string | null>(null);
  
  // Parse owner and repo from repository string (format: "owner/repo")
  const [owner, repo] = repository?.split("/") || [];
  
  // Fetch branches when repository and installation are available
  const { data: branches, isLoading, error } = useQuery({
    queryKey: ["branches", owner, repo, installationId],
    queryFn: () => OpenHands.getGitHubBranches(owner, repo, installationId!),
    enabled: !!owner && !!repo && !!installationId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
  
  // CHANGED: Don't auto-submit when default branch is auto-selected
  // Only submit when user explicitly selects a branch
  React.useEffect(() => {
    if (branches && branches.length > 0 && !selectedBranch) {
      // Try to find main or master as default
      const defaultBranch = branches.find(b => b.name === "main" || b.name === "master");
      if (defaultBranch) {
        dispatch(setSelectedBranch(defaultBranch.name));
        setSelectedKey(defaultBranch.name);
      } else {
        // Select first branch if no main/master
        dispatch(setSelectedBranch(branches[0].name));
        setSelectedKey(branches[0].name);
      }
      // DON'T call onSelect here - wait for explicit user selection
    }
  }, [branches, selectedBranch, dispatch]);
  
  const handleBranchChange = (key: string | null) => {
    if (key) {
      dispatch(setSelectedBranch(key));
      setSelectedKey(key);
      onSelect?.();  // ADDED: Trigger submission after branch is explicitly selected
    }
  };
  
  if (!repository || !installationId) {
    return null;
  }
  
  // Determine placeholder text
  let placeholder = "Select branch";
  if (isLoading) placeholder = "Loading branches...";
  if (error) placeholder = "Error loading branches";
  if (!isLoading && !error && branches?.length === 0) placeholder = "No branches found";
  
  return (
    <Autocomplete
      data-testid="github-branch-selector"
      name="branch"
      aria-label="GitHub Branch"
      placeholder={placeholder}
      className="max-w-md"
      isVirtualized={false}
      isDisabled={disabled || isLoading || !!error || !branches || branches.length === 0}
      selectedKey={selectedKey}
      inputProps={{
        classNames: {
          inputWrapper: "bg-secondary border-0 !h-8 text-sm rounded-full min-h-0 max-w-md",
          input: "text-foreground placeholder:text-muted-foreground h-full",
        },
      }}
      onSelectionChange={(key) => handleBranchChange(key?.toString() ?? null)}
    >
      {branches?.map((branch) => (
        <AutocompleteItem
          key={branch.name}
          className="data-[selected=true]:bg-accent"
          textValue={branch.name}
        >
          <div className="flex items-center justify-between w-full">
            <span>{branch.name}</span>
            {branch.protected && <span className="text-xs">🔒</span>}
          </div>
        </AutocompleteItem>
      )) || []}
    </Autocomplete>
  );
}