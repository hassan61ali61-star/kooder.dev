import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { code } from "../markdown/code";
import { cn } from "#/utils/utils";
import { ul, ol } from "../markdown/list";
import { anchor } from "../markdown/anchor";

interface ChatMessageProps {
  type: "user" | "assistant";
  message: string;
}

const AssistantAvatar = () => (
  <div className="flex-shrink-0 size-8 rounded-lg bg-black flex items-center justify-center font-mono text-lg text-white font-bold">
    K
  </div>
);

export function ChatMessage({
  type,
  message,
  children,
}: React.PropsWithChildren<ChatMessageProps>) {
  const [isCopy, setIsCopy] = React.useState(false);

  const handleCopyToClipboard = async () => {
    await navigator.clipboard.writeText(message);
    setIsCopy(true);
  };

  React.useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (isCopy) {
      timeout = setTimeout(() => {
        setIsCopy(false);
      }, 2000);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [isCopy]);

  return (
    <div
      className={cn(
        "group flex w-full",
        type === "user" ? "justify-end" : "justify-start gap-2 items-start",
      )}
    >
      {type === "assistant" && <AssistantAvatar />}
      <div
        className={cn(
          "relative",
          type === "user" ? "max-w-[70%]" : "flex-1 max-w-full",
        )}
      >
        <article
          data-testid={`${type}-message`}
          className={cn(
            "relative",
            type === "user"
              ? "rounded-xl p-4 bg-secondary"
              : "mt-1",
          )}
        >
          {/* Copy button for all messages */}
          <button
            onClick={handleCopyToClipboard}
            className={cn(
              "absolute -right-8 top-0 w-6 h-6 flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground hover:bg-background-subtle",
              isCopy && "!opacity-100",
              type === "user" && "right-2 top-2"
            )}
            aria-label="Copy message"
          >
            {isCopy ? (
              <svg
                fill="currentColor"
                height="16"
                viewBox="0 0 16 16"
                width="16"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M13.78,4.22a.75.75,0,0,1,0,1.06l-7.5,7.5a.75.75,0,0,1-1.06,0l-3.5-3.5a.75.75,0,0,1,1.06-1.06L5.5,10.94l7-7a.75.75,0,0,1,1.06,0Z" />
              </svg>
            ) : (
              <svg
                fill="currentColor"
                height="16"
                viewBox="0 0 16 16"
                width="16"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  clipRule="evenodd"
                  d="M2.75 0.5C1.7835 0.5 1 1.2835 1 2.25V9.75C1 10.7165 1.7835 11.5 2.75 11.5H3.75H4.5V10H3.75H2.75C2.61193 10 2.5 9.88807 2.5 9.75V2.25C2.5 2.11193 2.61193 2 2.75 2H8.25C8.38807 2 8.5 2.11193 8.5 2.25V3H10V2.25C10 1.2835 9.2165 0.5 8.25 0.5H2.75Z"
                  fill="currentColor"
                  fillRule="evenodd"
                />
                <path
                  clipRule="evenodd"
                  d="M7.75 4.5C6.7835 4.5 6 5.2835 6 6.25V13.75C6 14.7165 6.7835 15.5 7.75 15.5H13.25C14.2165 15.5 15 14.7165 15 13.75V6.25C15 5.2835 14.2165 4.5 13.25 4.5H7.75ZM7.5 6.25C7.5 6.11193 7.61193 6 7.75 6H13.25C13.3881 6 13.5 6.11193 13.5 6.25V13.75C13.5 13.8881 13.3881 14 13.25 14H7.75C7.61193 14 7.5 13.8881 7.5 13.75V6.25Z"
                  fill="currentColor"
                  fillRule="evenodd"
                />
              </svg>
            )}
          </button>

          <div className={cn(
            "text-sm overflow-auto break-words",
            type === "assistant" && "prose prose-sm dark:prose-invert max-w-none",
          )}>
            <Markdown
              components={{
                code: ({ children, className, ...props }) => {
                  const match = /language-(\w+)/.exec(className || "");
                  const isInline = !className && !String(children).includes("\n");
                  
                  if (isInline) {
                    return (
                      <code className="bg-muted px-1 py-0.5 rounded text-xs font-mono">
                        {children}
                      </code>
                    );
                  }
                  
                  return (
                    <pre className="bg-background border border-border rounded p-3 my-2 overflow-x-auto">
                      <code className="text-xs font-mono text-foreground">
                        {String(children).replace(/\n$/, "")}
                      </code>
                    </pre>
                  );
                },
                ul,
                ol,
                a: anchor,
              }}
              remarkPlugins={[remarkGfm]}
            >
              {message}
            </Markdown>
          </div>
          {children}
        </article>
      </div>
    </div>
  );
}