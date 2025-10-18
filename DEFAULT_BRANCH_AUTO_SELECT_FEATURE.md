# Default Branch Auto-Select Feature

## Overview
Implemented automatic selection of the default branch when a repository is selected in the GitHub repository selector. Previously, users had to manually select a branch after choosing a repository. Now, the default branch (e.g., "main" or "master") is automatically selected.

## Changes Made

### Backend Changes

#### 1. **openhands/integrations/service_types.py**
- Added `default_branch: str | None = None` field to the `Repository` model
- This field stores the default branch name from GitHub (e.g., "main", "master")

#### 2. **openhands/integrations/github/github_service.py**
- Updated `get_repositories()` method to extract and populate `default_branch` from GitHub API response
- Added line: `default_branch=repo.get("default_branch")`

### Frontend Changes

#### 3. **frontend/src/api/open-hands.types.ts**
- Added `default_branch?: string | null` field to `GitHubRepository` interface
- Ensures TypeScript type safety for the new field

#### 4. **frontend/src/components/features/github/github-repo-selector.tsx**
- Modified `handleRepoSelection()` to automatically set the default branch in Redux when a repository is selected
- Changed from: `dispatch(setSelectedBranch(null))`
- Changed to: `dispatch(setSelectedBranch(repo.default_branch || null))`

#### 5. **frontend/src/components/features/github/github-branch-selector.tsx**
- Updated the `useEffect` hook to auto-select the branch from Redux state when branches load
- When branches are fetched, if `selectedBranch` exists in Redux and is found in the branch list, it's automatically selected
- Sets both Redux state and local component state for proper UI synchronization

## User Experience Flow

### Before
1. User selects a repository
2. Branch selector shows "Select branch" placeholder
3. User must manually select a branch
4. Only then can user proceed

### After
1. User selects a repository
2. Default branch is **automatically selected** (e.g., "main")
3. Branch selector displays the selected default branch
4. User can immediately proceed or change to a different branch if needed

## Technical Flow

```
User selects repository
         ↓
Backend returns repository data with default_branch field
         ↓
Frontend stores repository in Redux
         ↓
Repository selector dispatches setSelectedBranch(repo.default_branch)
         ↓
Branch selector loads branches from API
         ↓
Branch selector useEffect detects selectedBranch in Redux
         ↓
Auto-selects the branch if found in the branch list
         ↓
UI updates to show the selected default branch
```

## Edge Cases Handled

1. **No default branch**: If `default_branch` is null/undefined, no auto-selection occurs
2. **Branch not in list**: If the default branch doesn't exist in the fetched branches, selection is cleared
3. **State synchronization**: Both Redux and local component state are properly synchronized
4. **Repository change**: When switching repositories, the new default branch is loaded

## Benefits

✅ **Improved UX**: Reduces friction by eliminating an extra selection step
✅ **Faster workflow**: Users can proceed immediately with the most common branch choice
✅ **Still flexible**: Users can easily change to a different branch if needed
✅ **Follows best practices**: Uses the repository's designated default branch

## Testing Recommendations

1. Select a repository with "main" as default → Verify "main" auto-selects
2. Select a repository with "master" as default → Verify "master" auto-selects
3. Switch between different repositories → Verify default branch updates correctly
4. Clear repository selection → Verify branch selection is also cleared
5. Select a repository without a default branch → Verify graceful handling

## Files Modified

- `openhands/integrations/service_types.py`
- `openhands/integrations/github/github_service.py`
- `frontend/src/api/open-hands.types.ts`
- `frontend/src/components/features/github/github-repo-selector.tsx`
- `frontend/src/components/features/github/github-branch-selector.tsx`

## Status
✅ **COMPLETE** - All changes implemented and verified
