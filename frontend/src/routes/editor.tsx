import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { FileDiffViewer } from "#/components/features/diff-viewer/file-diff-viewer";
import { retrieveAxiosErrorMessage } from "#/utils/retrieve-axios-error-message";
import { useGetGitChanges } from "#/hooks/query/use-get-git-changes";
import { I18nKey } from "#/i18n/declaration";
import { RootState } from "#/store";
import { RUNTIME_INACTIVE_STATES } from "#/types/agent-state";

// Error message patterns
const GIT_REPO_ERROR_PATTERN = /not a git repository/i;

function StatusMessage({ children }: React.PropsWithChildren) {
  return (
    <div className="w-full h-full flex items-center text-center justify-center">
      <div className="text-lg text-muted-foreground">
        {children}
      </div>
    </div>
  );
}

function EditorScreen() {
  const { t } = useTranslation();
  const { data: gitChanges, isSuccess, isError, error } = useGetGitChanges();

  const { curAgentState } = useSelector((state: RootState) => state.agent);
  const runtimeIsActive = !RUNTIME_INACTIVE_STATES.includes(curAgentState);

  const isNotGitRepoError =
    error && GIT_REPO_ERROR_PATTERN.test(retrieveAxiosErrorMessage(error));

  return (
    <main className="h-full overflow-y-auto bg-background">
      {/* Content wrapper with proper padding */}
      <div className="px-4 py-3 space-y-3">
        {/* Header section */}
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-medium text-foreground flex items-center gap-2">
            <svg 
              data-testid="geist-icon" 
              height="16" 
              strokeLinejoin="round" 
              viewBox="0 0 16 16" 
              width="16"
              className="text-muted-foreground"
            >
              <path 
                fillRule="evenodd" 
                clipRule="evenodd" 
                d="M3 2.5C3 1.94772 3.44772 1.5 4 1.5H12.5C13.0523 1.5 13.5 1.94772 13.5 2.5V6.5V7V13.5C13.5 14.0523 13.0523 14.5 12.5 14.5H4C3.44772 14.5 3 14.0523 3 13.5V2.5ZM4.5 3V6H12V3H4.5ZM12 7.5H4.5V13H12V7.5Z" 
                fill="currentColor"
              />
            </svg>
            Git Changes
            {isSuccess && gitChanges && gitChanges.length > 0 && (
              <span className="text-xs px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">
                {gitChanges.length}
              </span>
            )}
          </h2>
        </div>
        
        {!runtimeIsActive && (
          <StatusMessage>
            {t(I18nKey.DIFF_VIEWER$WAITING_FOR_RUNTIME)}
          </StatusMessage>
        )}

        {/* Error states */}
        {!isNotGitRepoError && error && (
          <StatusMessage>{retrieveAxiosErrorMessage(error)}</StatusMessage>
        )}
        
        {isNotGitRepoError && (
          <StatusMessage>
            <div className="flex flex-col gap-2">
              <svg 
                className="w-12 h-12 mx-auto text-muted-foreground mb-2"
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={1.5} 
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
                />
              </svg>
              <div>{t(I18nKey.DIFF_VIEWER$NOT_A_GIT_REPO)}</div>
              <div className="text-sm">{t(I18nKey.DIFF_VIEWER$ASK_OH)}</div>
            </div>
          </StatusMessage>
        )}

        {/* No changes state */}
        {runtimeIsActive && !isError && gitChanges?.length === 0 && (
          <StatusMessage>
            <div className="flex flex-col gap-2">
              <svg 
                className="w-12 h-12 mx-auto text-muted-foreground mb-2"
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={1.5} 
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
                />
              </svg>
              <div>{t(I18nKey.DIFF_VIEWER$NO_CHANGES)}</div>
              <div className="text-sm text-muted-foreground">All files are up to date</div>
            </div>
          </StatusMessage>
        )}

        {/* Diff viewer list */}
        {isSuccess && gitChanges && gitChanges.length > 0 && (
          <div className="space-y-3">
            {gitChanges.map((change) => (
              <FileDiffViewer
                key={change.path}
                path={change.path}
                type={change.status}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default EditorScreen;