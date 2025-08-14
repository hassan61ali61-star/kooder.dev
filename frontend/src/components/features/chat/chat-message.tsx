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
  <div className="flex-shrink-0 size-8 rounded-lg bg-orange-500 flex items-center justify-center font-mono text-lg text-white font-bold">
    K
  </div>
);

const CopyIcon = () => (
  <svg
    className="copy-icon overflow-visible"
    fill="currentColor"
    height="14"
    viewBox="0 0 16 16"
    width="14"
    xmlns="http://www.w3.org/2000/svg"
  >
    <style>
      {`
          .copy-icon * {
            transition: transform 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95), d 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95);
          }
          .copy-button:hover .copy-icon .left, .copy-button:focus-visible .copy-icon .left {
            d: path("M 2.75 0.5 C 1.7835 0.5 1 1.2835 1 2.25 V 9.75 C 1 10.7165 1.7835 11.5 2.75 11.5 H 3.75 H 6.5 V 10 H 3.75 H 2.75 C 2.6119 10 2.5 9.8881 2.5 9.75 V 2.25 C 2.5 2.1119 2.6119 2 2.75 2 H 8.25 C 8.3881 2 8.5 2.1119 8.5 2.25 V 5 H 10 V 2.25 C 10 1.2835 9.2165 0.5 8.25 0.5 H 2.75 Z");
            transform: translate(-1px, -1px);
          }
          .copy-button:hover .copy-icon .right, .copy-button:focus-visible .copy-icon .right {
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
    height="14"
    viewBox="0 0 16 16"
    width="14"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M13.78,4.22a.75.75,0,0,1,0,1.06l-7.5,7.5a.75.75,0,0,1-1.06,0l-3.5-3.5a.75.75,0,0,1,1.06-1.06L5.5,10.94l7-7a.75.75,0,0,1,1.06,0Z" />
  </svg>
);

export function ChatMessage({
  type,
  message,
  children,
}: React.PropsWithChildren<ChatMessageProps>) {
  const [isHovering, setIsHovering] = React.useState(false);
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
    <article
      data-testid={`${type}-message`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={cn(
        "rounded-xl relative",
        "flex flex-col gap-2",
        type === "user" && "max-w-[305px] p-4 bg-secondary self-end",
        type === "assistant" && "mt-6 max-w-full bg-transparent",
      )}
    >
      {type === "assistant" && (
        <div className="flex items-start gap-3">
          <AssistantAvatar />
          <div className="flex-1 min-w-0">
            <div className="text-orange-500 font-semibold text-sm mb-1">
              Here's
            </div>
            <div className="text-sm overflow-auto break-words">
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
            </div>
            {children}
          </div>
        </div>
      )}
      
      {type === "user" && (
        <>
          <div className="text-sm overflow-auto break-words">
            {message}
          </div>
          {children}
        </>
      )}

      <button
        onClick={handleCopyToClipboard}
        className={cn(
          "copy-button absolute -bottom-7 right-0 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all",
          "opacity-0",
          isHovering && "opacity-100",
          isCopy && "!opacity-100 text-green-500",
        )}
        aria-label="Copy message"
      >
        {isCopy ? <CheckIcon /> : <CopyIcon />}
      </button>
    </article>
  );
}