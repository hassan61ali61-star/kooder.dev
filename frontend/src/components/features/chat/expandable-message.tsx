import { useState, useEffect } from "react";
import { useTranslation, Trans } from "react-i18next";
import { PayloadAction } from "@reduxjs/toolkit";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "react-router";
import { code } from "../markdown/code";
import { ol, ul } from "../markdown/list";
import ArrowUp from "#/icons/angle-up-solid.svg?react";
import ArrowDown from "#/icons/angle-down-solid.svg?react";
import CheckCircle from "#/icons/check-circle-solid.svg?react";
import XCircle from "#/icons/x-circle-solid.svg?react";
import { cn } from "#/utils/utils";
import { useConfig } from "#/hooks/query/use-config";
import { MonoComponent } from "./mono-component";
import { PathComponent } from "./path-component";
import { OpenHandsObservation } from "#/types/core/observations";
import { OpenHandsAction } from "#/types/core/actions";

interface ExpandableMessageProps {
  id?: string;
  message: string;
  type: string;
  success?: boolean;
  observation?: PayloadAction<OpenHandsObservation>;
  action?: PayloadAction<OpenHandsAction>;
}

export function ExpandableMessage({
  id,
  message,
  type,
  success,
  observation,
  action,
}: ExpandableMessageProps) {
  const { data: config } = useConfig();
  const { t, i18n } = useTranslation();
  const [showDetails, setShowDetails] = useState(true);
  const [headline, setHeadline] = useState("");
  const [details, setDetails] = useState(message);

  useEffect(() => {
    if (id && i18n.exists(id)) {
      setHeadline(t(id));
      setDetails(message);
      setShowDetails(false);
    }
  }, [id, message, i18n.language]);

  const isError = type === "error";
  const isAction = type === "action";
  
  // Check if this is a "read" observation to show "Here's" indicator
  const isReadObservation = observation?.payload?.observation === "read";

  // Special handling for out of credits message
  if (
    config?.FEATURE_FLAGS.ENABLE_BILLING &&
    config?.APP_MODE === "saas" &&
    id === "STATUS$ERROR_LLM_OUT_OF_CREDITS"
  ) {
    return (
      <div
        data-testid="out-of-credits"
        className="flex gap-2 items-center justify-start border-l-2 pl-2 my-2 py-2 border-destructive"
      >
        <div className="text-sm w-full">
          <div className="font-bold text-destructive">
            {t("STATUS$ERROR_LLM_OUT_OF_CREDITS")}
          </div>
          <Link
            className="mt-2 mb-2 w-full h-10 rounded flex items-center justify-center gap-2 bg-primary text-primary-foreground"
            to="/settings/billing"
          >
            {t("BILLING$CLICK_TO_TOP_UP")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex gap-2 items-center justify-start border-l-2 pl-2 my-2 py-2",
      isError ? "border-destructive" : "border-muted-foreground/30"
    )}>
      <div className="text-sm w-full">
        <div className="flex flex-row justify-between items-center w-full">
          <span className={cn(
            "font-bold flex items-center gap-1",
            isError ? "text-destructive" : "text-card-foreground"
          )}>
            {/* Add "Here's" indicator for read observations */}
            {isReadObservation && !isError && (
              <span className="bg-orange-500 text-white px-1.5 py-0.5 text-xs rounded mr-1">
                Here's
              </span>
            )}
            
            {headline ? (
              id && i18n.exists(id) ? (
                <Trans
                  i18nKey={id}
                  values={{
                    observation: observation,
                    action: action,
                  }}
                  components={{
                    bold: <strong />,
                    path: <PathComponent />,
                    cmd: <MonoComponent />,
                  }}
                />
              ) : (
                headline
              )
            ) : (
              details.split('\n')[0].substring(0, 80) + (details.length > 80 ? '...' : '')
            )}
            
            {headline && (
              <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="cursor-pointer ml-1"
              >
                {showDetails ? (
                  <ArrowUp
                    className={cn(
                      "h-4 w-4",
                      isError ? "fill-destructive" : "fill-muted-foreground"
                    )}
                  />
                ) : (
                  <ArrowDown
                    className={cn(
                      "h-4 w-4",
                      isError ? "fill-destructive" : "fill-muted-foreground"
                    )}
                  />
                )}
              </button>
            )}
          </span>
          
          <div className="flex items-center gap-2 flex-shrink-0">
            {isAction && !isError && (
              <span className="px-2 py-0.5 text-xs rounded font-medium bg-accent text-accent-foreground">
                Action
              </span>
            )}
            {isAction && success !== undefined && (
              <>
                {success ? (
                  <CheckCircle
                    data-testid="status-icon"
                    className="h-4 w-4 fill-green-500"
                  />
                ) : (
                  <XCircle
                    data-testid="status-icon"
                    className="h-4 w-4 fill-destructive"
                  />
                )}
              </>
            )}
          </div>
        </div>

        {(!headline || showDetails) && (
          <div className="mt-2 text-sm text-muted-foreground overflow-auto">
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
              }}
              remarkPlugins={[remarkGfm]}
            >
              {details}
            </Markdown>
          </div>
        )}
      </div>
    </div>
  );
}