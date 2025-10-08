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

const CopyIcon = () => (
  <svg
    className="copy-icon overflow-visible"
    fill="currentColor"
    height="16"
    viewBox="0 0 16 16"
    width="16"
    xmlns="http://www.w3.org/2000/svg"
  >
    <style>
      {`
          .copy-icon * {
            transition: transform 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95), d 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95);
          }
          button:hover .copy-icon .left, button:focus-visible .copy-icon .left {
            d: path("M 2.75 0.5 C 1.7835 0.5 1 1.2835 1 2.25 V 9.75 C 1 10.7165 1.7835 11.5 2.75 11.5 H 3.75 H 6.5 V 10 H 3.75 H 2.75 C 2.6119 10 2.5 9.8881 2.5 9.75 V 2.25 C 2.5 2.1119 2.6119 2 2.75 2 H 8.25 C 8.3881 2 8.5 2.1119 8.5 2.25 V 5 H 10 V 2.25 C 10 1.2835 9.2165 0.5 8.25 0.5 H 2.75 Z");
            transform: translate(-1px, -1px);
          }
          button:hover .copy-icon .right, button:focus-visible .copy-icon .right {
            transform: translate(1px, 1px);
          }
        `}
    </style>
    <path
      className="left"
      clipRule="evenodd"
      d="M2.75 0.5C1.7835 0.5 1 1.2835 1 2.25V9.75C1 10.7165 1.7835 11.5 2.75 11.5H3.75H4.5V10H3.75H2.75C2.61193 10 2.5 9.88807 2.5 9.75V2.25C2.5 2.11193 2.61193 2 2.75 2H8.25C8.38807 2 8.5 2.11193 8.5 2.25V3H10V2.25C10 1.2835 9.2165 0.5 8.25 0.5H2.75Z"
      fill="currentColor"
      fillRule="evenodd"
    />
    <path
      className="right"
      clipRule="evenodd"
      d="M7.75 4.5C6.7835 4.5 6 5.2835 6 6.25V13.75C6 14.7165 6.7835 15.5 7.75 15.5H13.25C14.2165 15.5 15 14.7165 15 13.75V6.25C15 5.2835 14.2165 4.5 13.25 4.5H7.75ZM7.5 6.25C7.5 6.11193 7.61193 6 7.75 6H13.25C13.3881 6 13.5 6.11193 13.5 6.25V13.75C13.5 13.8881 13.3881 14 13.25 14H7.75C7.61193 14 7.5 13.8881 7.5 13.75V6.25Z"
      fill="currentColor"
      fillRule="evenodd"
    />
  </svg>
);

const CheckIcon = () => (
  <svg
    fill="currentColor"
    height="16"
    viewBox="0 0 16 16"
    width="16"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M13.78,4.22a.75.75,0,0,1,0,1.06l-7.5,7.5a.75.75,0,0,1-1.06,0l-3.5-3.5a.75.75,0,0,1,1.06-1.06L5.5,10.94l7-7a.75.75,0,0,1,1.06,0Z" />
  </svg>
);

export const ChatMessage = React.memo<React.PropsWithChildren<ChatMessageProps>>(
  function ChatMessage({ type, message, children }) {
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

    // Memoize markdown rendering to prevent re-parsing on every render
    const markdownContent = React.useMemo(
      () => (
        <Markdown
          components={{
            code,
            ul,
            ol,
            a: anchor,
          }}
          remarkPlugins={[remarkGfm]}
        >
          {message}
        </Markdown>
      ),
      [message] // Only re-parse when message content changes
    );

    return (
      <div
        className={cn(
          "group flex w-full items-start",
          type === "user" ? "justify-end" : "justify-start gap-2",
        )}
      >
        {type === "assistant" && <AssistantAvatar />}
        <div
          className={cn(
            "flex flex-col gap-1.5 max-w-[85%]",
            type === "user" ? "items-end" : "items-start",
          )}
        >
          <article
            data-testid={`${type}-message`}
            className={cn(
              "relative flex flex-col",
              type === "user"
                ? "rounded-xl gap-2 p-4 bg-secondary"
                : "pt-1",
            )}
          >
            <div
              className={cn(
                "text-sm overflow-auto break-words break-all prose prose-sm dark:prose-invert leading-normal prose-p:my-0 prose-headings:my-2 prose-ul:my-0 prose-ol:my-0 prose-pre:my-0",
                "[--tw-prose-body:hsl(var(--foreground))] [--tw-prose-invert-body:hsl(var(--foreground))]",
              )}
            >
              {markdownContent}
            </div>
            {children}
          </article>

          <button
            onClick={handleCopyToClipboard}
            className={cn(
              "w-6 h-6 flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground hover:bg-background-subtle",
              isCopy && "!opacity-100",
            )}
            aria-label="Copy message"
          >
            {isCopy ? <CheckIcon /> : <CopyIcon />}
          </button>
        </div>
      </div>
    );
  }
);