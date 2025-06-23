import React from "react";
import { useRouteError } from "react-router";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { FileExplorer } from "#/components/features/file-explorer/file-explorer";
import { useFiles } from "#/context/files";

export function ErrorBoundary() {
  const error = useRouteError();

  return (
    <div className="w-full h-full border border-red-500 rounded-b-xl flex flex-col items-center justify-center gap-2 bg-red-500/5">
      <h1 className="text-3xl font-bold">Oops! An error occurred!</h1>
      {error instanceof Error && <pre>{error.message}</pre>}
    </div>
  );
}

function getLanguageFromPath(path: string): string {
  const extension = path.split(".").pop()?.toLowerCase();
  switch (extension) {
    case "js":
    case "jsx":
      return "javascript";
    case "ts":
    case "tsx":
      return "typescript";
    case "py":
      return "python";
    case "html":
      return "html";
    case "css":
      return "css";
    case "json":
      return "json";
    case "md":
      return "markdown";
    case "yml":
    case "yaml":
      return "yaml";
    case "sh":
    case "bash":
      return "bash";
    case "dockerfile":
      return "dockerfile";
    case "rs":
      return "rust";
    case "go":
      return "go";
    case "java":
      return "java";
    case "cpp":
    case "cc":
    case "cxx":
      return "cpp";
    case "c":
      return "c";
    case "rb":
      return "ruby";
    case "php":
      return "php";
    case "sql":
      return "sql";
    default:
      return "text";
  }
}

function FileViewer() {
  const [fileExplorerIsOpen, setFileExplorerIsOpen] = React.useState(true);
  const { selectedPath, files } = useFiles();

  const toggleFileExplorer = () => {
    setFileExplorerIsOpen((prev) => !prev);
  };

  return (
    <div className="flex h-full bg-background relative">
      <FileExplorer isOpen={fileExplorerIsOpen} onToggle={toggleFileExplorer} />
      
      <div className="w-full h-full flex flex-col flex-1 min-w-0">
        {selectedPath && files[selectedPath] ? (
          <div className="h-full w-full flex flex-col">
            {/* File header matching v0 design */}
            <div className="flex w-full shrink-0 items-center pl-3 pr-2 text-[12px] font-medium text-gray-500 h-8 justify-between gap-2 border-b border-border bg-background">
              <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
                <div className="whitespace-nowrap font-medium text-gray-900 text-xs">app</div>
                <div>
                  <svg data-testid="geist-icon" height="12" strokeLinejoin="round" viewBox="0 0 16 16" width="12" style={{color: "currentcolor"}}>
                    <path fillRule="evenodd" clipRule="evenodd" d="M6.74999 3.93933L7.28032 4.46966L10.1035 7.29288C10.4941 7.68341 10.4941 8.31657 10.1035 8.7071L7.28032 11.5303L6.74999 12.0607L5.68933 11L6.21966 10.4697L8.68933 7.99999L6.21966 5.53032L5.68933 4.99999L6.74999 3.93933Z" fill="currentColor"></path>
                  </svg>
                </div>
                <div className="whitespace-nowrap font-medium text-gray-900 text-xs">
                  {selectedPath.split('/').pop()}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {/* Copy button */}
                <button className="v0-button v0-button-ghost size-5 rounded-md px-1 text-gray-500" aria-label="Copy">
                  <svg className="copy-icon overflow-visible" fill="currentColor" height="12" viewBox="0 0 16 16" width="12" xmlns="http://www.w3.org/2000/svg">
                    <path className="left" clipRule="evenodd" d="M2.75 0.5C1.7835 0.5 1 1.2835 1 2.25V9.75C1 10.7165 1.7835 11.5 2.75 11.5H3.75H4.5V10H3.75H2.75C2.61193 10 2.5 9.88807 2.5 9.75V2.25C2.5 2.11193 2.61193 2 2.75 2H8.25C8.38807 2 8.5 2.11193 8.5 2.25V3H10V2.25C10 1.2835 9.2165 0.5 8.25 0.5H2.75Z" fill="currentColor" fillRule="evenodd"></path>
                    <path className="right" clipRule="evenodd" d="M7.75 4.5C6.7835 4.5 6 5.2835 6 6.25V13.75C6 14.7165 6.7835 15.5 7.75 15.5H13.25C14.2165 15.5 15 14.7165 15 13.75V6.25C15 5.2835 14.2165 4.5 13.25 4.5H7.75ZM7.5 6.25C7.5 6.11193 7.61193 6 7.75 6H13.25C13.3881 6 13.5 6.11193 13.5 6.25V13.75C13.5 13.8881 13.3881 14 13.25 14H7.75C7.61193 14 7.5 13.8881 7.5 13.75V6.25Z" fill="currentColor" fillRule="evenodd"></path>
                  </svg>
                </button>
                
                {/* Download button */}
                <button className="v0-button v0-button-ghost size-5 rounded-md px-1 text-gray-500" aria-label="Download">
                  <svg className="download-icon overflow-visible" fill="none" height="12" viewBox="0 0 16 16" width="12" xmlns="http://www.w3.org/2000/svg">
                    <g className="arrow-part">
                      <path clipRule="evenodd" d="M8.75 1V1.75V8.68934L10.7197 6.71967L11.25 6.18934L12.3107 7.25L11.7803 7.78033L8.70711 10.8536C8.31658 11.2441 7.68342 11.2441 7.29289 10.8536L4.21967 7.78033L3.68934 7.25L4.75 6.18934L5.28033 6.71967L7.25 8.68934V1.75V1H8.75Z" fill="currentColor" fillRule="evenodd"></path>
                    </g>
                    <g className="rectangle-part">
                      <path clipRule="evenodd" d="M13.5 9.25V13.5H2.5V9.25V8.5H1V9.25V14C1 14.5523 1.44771 15 2 15H14C14.5523 15 15 14.5523 15 14V9.25V8.5H13.5V9.25Z" fill="currentColor" fillRule="evenodd"></path>
                    </g>
                  </svg>
                </button>
              </div>
            </div>
            
            {/* Code content */}
            <div className="h-full w-full overflow-auto bg-background custom-scrollbar">
              <SyntaxHighlighter
                language={getLanguageFromPath(selectedPath)}
                style={{}} // Use empty style to rely on CSS classes
                className="v0-syntax-theme"
                customStyle={{
                  margin: 0,
                  padding: "16px",
                  height: "100%",
                  background: "#0a0a0a",
                  fontSize: "13px",
                  lineHeight: "18px",
                  borderRadius: 0,
                  fontFamily: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Roboto Mono, Menlo, Monaco, Liberation Mono, DejaVu Sans Mono, Courier New, monospace"
                }}
                showLineNumbers={true}
                lineNumberStyle={{
                  color: "#4a5568",
                  paddingRight: "16px",
                  userSelect: "none",
                  minWidth: "3em",
                  textAlign: "right"
                }}
              >
                {files[selectedPath]}
              </SyntaxHighlighter>
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center text-xs text-gray-500">
              Select a file to view its contents
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileViewer;