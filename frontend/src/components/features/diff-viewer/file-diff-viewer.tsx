import { DiffEditor } from "@monaco-editor/react";
import React from "react";
import { editor as editor_t } from "monaco-editor";
import { LuFileDiff, LuFileMinus, LuFilePlus } from "react-icons/lu";
import { IconType } from "react-icons/lib";
import { GitChangeStatus } from "#/api/open-hands.types";
import { getLanguageFromPath } from "#/utils/get-language-from-path";
import { cn } from "#/utils/utils";
import { useGitDiff } from "#/hooks/query/use-get-diff";

interface LoadingSpinnerProps {
  className?: string;
}

// Custom spinner matching your v0 design system
function LoadingSpinner({ className }: LoadingSpinnerProps) {
  return (
    <div className="flex items-center justify-center">
      <div
        className={cn(
          "animate-spin rounded-full border-2 border-muted border-t-primary",
          className,
        )}
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}

const STATUS_MAP: Record<GitChangeStatus, string | IconType> = {
  A: LuFilePlus,
  D: LuFileMinus,
  M: LuFileDiff,
  R: "Renamed",
  U: "Untracked",
};

export interface FileDiffViewerProps {
  path: string;
  type: GitChangeStatus;
}

export function FileDiffViewer({ path, type }: FileDiffViewerProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(true);
  const [editorHeight, setEditorHeight] = React.useState(400);
  const diffEditorRef = React.useRef<editor_t.IStandaloneDiffEditor>(null);

  const isAdded = type === "A" || type === "U";
  const isDeleted = type === "D";

  const filePath = React.useMemo(() => {
    if (type === "R") {
      const parts = path.split(/\s+/).slice(1);
      return parts[parts.length - 1];
    }
    return path;
  }, [path, type]);

  const {
    data: diff,
    isLoading,
    isSuccess,
    isRefetching,
  } = useGitDiff({
    filePath,
    type,
    enabled: !isCollapsed,
  });

  // Function to update editor height based on content
  const updateEditorHeight = React.useCallback(() => {
    if (diffEditorRef.current) {
      const originalEditor = diffEditorRef.current.getOriginalEditor();
      const modifiedEditor = diffEditorRef.current.getModifiedEditor();

      if (originalEditor && modifiedEditor) {
        const originalHeight = originalEditor.getContentHeight();
        const modifiedHeight = modifiedEditor.getContentHeight();
        const contentHeight = Math.max(originalHeight, modifiedHeight);
        setEditorHeight(contentHeight + 20);
      }
    }
  }, []);

  const handleEditorDidMount = (editor: editor_t.IStandaloneDiffEditor) => {
    diffEditorRef.current = editor;
    updateEditorHeight();

    const originalEditor = editor.getOriginalEditor();
    const modifiedEditor = editor.getModifiedEditor();

    originalEditor.onDidContentSizeChange(updateEditorHeight);
    modifiedEditor.onDidContentSizeChange(updateEditorHeight);
  };

  const status = type === "U" ? STATUS_MAP.A : STATUS_MAP[type];

  let statusIcon: React.ReactNode;
  if (typeof status === "string") {
    statusIcon = <span className="text-xs font-medium">{status}</span>;
  } else {
    const StatusIcon = status;
    statusIcon = <StatusIcon className="w-4 h-4" />;
  }

  const isFetchingData = isLoading || isRefetching;

  // Get status color based on type
  const getStatusColor = () => {
    switch (type) {
      case "A":
      case "U":
        return "text-green-500";
      case "D":
        return "text-red-500";
      case "M":
        return "text-yellow-500";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <div data-testid="file-diff-viewer-outer" className="w-full flex flex-col">
      {/* Header styled to match your design system */}
      <div
        className={cn(
          "flex justify-between items-center px-3 py-2.5 bg-background border border-border rounded-lg transition-all hover:bg-muted/50 cursor-pointer",
          !isCollapsed && !isLoading && "rounded-b-none border-b-0",
        )}
        onClick={() => setIsCollapsed((prev) => !prev)}
      >
        <span className="text-sm w-full flex items-center gap-2">
          {isFetchingData && <LoadingSpinner className="w-4 h-4" />}
          {!isFetchingData && (
            <span className={cn("transition-colors", getStatusColor())}>
              {statusIcon}
            </span>
          )}
          <strong className="w-full truncate text-foreground font-medium">
            {filePath}
          </strong>
          
          {/* Chevron icon matching your style */}
          <button 
            data-testid="collapse" 
            type="button"
            className="v0-button v0-button-ghost h-6 w-6 p-0 rounded-md"
            onClick={(e) => {
              e.stopPropagation();
              setIsCollapsed((prev) => !prev);
            }}
          >
            <svg 
              data-testid="geist-icon" 
              height="16" 
              strokeLinejoin="round" 
              viewBox="0 0 16 16" 
              width="16"
              className={cn(
                "transition-transform text-muted-foreground",
                !isCollapsed && "rotate-180"
              )}
              style={{color: "currentcolor"}}
            >
              <path 
                fillRule="evenodd" 
                clipRule="evenodd" 
                d="M8.7071 12.8536C8.31657 13.2441 7.68341 13.2441 7.29288 12.8536L3.46966 9.03033L2.93933 8.5L3.99999 7.43934L4.53032 7.96967L7.99999 11.4393L11.4697 7.96967L12 7.43934L13.0607 8.5L12.5303 9.03033L8.7071 12.8536Z" 
                fill="currentColor"
              />
            </svg>
          </button>
        </span>
      </div>

      {/* Diff content area */}
      {isSuccess && !isCollapsed && (
        <div
          className="w-full border border-border border-t-0 rounded-b-lg overflow-hidden bg-background"
          style={{ height: `${editorHeight}px` }}
        >
          <DiffEditor
            data-testid="file-diff-viewer"
            className="w-full h-full"
            language={getLanguageFromPath(filePath)}
            original={isAdded ? "" : diff.original}
            modified={isDeleted ? "" : diff.modified}
            theme="vs-dark"
            onMount={handleEditorDidMount}
            options={{
              renderValidationDecorations: "off",
              readOnly: true,
              renderSideBySide: !isAdded && !isDeleted,
              scrollBeyondLastLine: false,
              minimap: {
                enabled: false,
              },
              hideUnchangedRegions: {
                enabled: true,
              },
              automaticLayout: true,
              scrollbar: {
                alwaysConsumeMouseWheel: false,
                vertical: 'auto',
                horizontal: 'auto',
                useShadows: false,
                verticalScrollbarSize: 8,
                horizontalScrollbarSize: 8,
              },
              fontSize: 13,
              fontFamily: "'Monaco', 'Menlo', 'Ubuntu Mono', monospace",
              lineHeight: 20,
              renderWhitespace: "selection",
              guides: {
                indentation: false,
              },
            }}
          />
        </div>
      )}
    </div>
  );
}