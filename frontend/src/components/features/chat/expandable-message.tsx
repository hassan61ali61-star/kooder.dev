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
  const [details] = useState(message);

  useEffect(() => {
    if (id && i18n.exists(id)) {
      setShowDetails(false);
    }
  }, [id, i18n]);

  const isError = type === "error";
  const isAction = type === "action";

  // Special handling for out of credits message
  if (
    config?.FEATURE_FLAGS.ENABLE_BILLING &&
    config?.APP_MODE === "saas" &&
    id === "STATUS$ERROR_LLM_OUT_OF_CREDITS"
  ) {
    return (
      <div
        data-testid="out-of-credits"
        className="max-w-2xl bg-card border border-destructive rounded-md overflow-hidden my-2"
      >
        <div className="flex items-center justify-between px-3 py-2 bg-destructive/10 border-b border-destructive/20">
          <div className="flex items-center gap-2">
            <XCircle className={cn("h-3 w-3 flex-shrink-0", "fill-destructive")} />
            <h3 className="text-xs font-medium text-destructive">
              {t("STATUS$ERROR_LLM_OUT_OF_CREDITS")}
            </h3>
          </div>
        </div>
        <div className="p-3">
          <Link
            className="w-full h-7 rounded flex items-center justify-center gap-2 bg-primary text-primary-foreground text-xs font-medium"
            to="/settings/billing"
          >
            {t("BILLING$CLICK_TO_TOP_UP")}
          </Link>
        </div>
      </div>
    );
  }

  const headline = id && i18n.exists(id) ? (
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
  ) : null;

  // Simple inline display for messages without translations
  if (!headline) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="flex-grow">{message}</span>
        {isAction && success !== undefined && (
          <>
            {success ? (
              <CheckCircle
                data-testid="status-icon"
                className="h-4 w-4 flex-shrink-0 fill-green-500"
              />
            ) : (
              <XCircle
                data-testid="status-icon"
                className="h-4 w-4 flex-shrink-0 fill-destructive"
              />
            )}
          </>
        )}
      </div>
    );
  }

  // Card-style display for messages with translations
  return (
    <div className={cn(
      "flex flex-col gap-2 p-3 rounded-lg border",
      isError ? "border-destructive/50 bg-destructive/5" : "border-border bg-muted/30"
    )}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="p-0.5 hover:bg-muted rounded transition-colors flex-shrink-0"
            aria-label={showDetails ? "Collapse" : "Expand"}
          >
            {showDetails ? (
              <ArrowUp
                className={cn(
                  "h-3 w-3",
                  isError ? "fill-destructive" : "fill-muted-foreground"
                )}
              />
            ) : (
              <ArrowDown
                className={cn(
                  "h-3 w-3",
                  isError ? "fill-destructive" : "fill-muted-foreground"
                )}
              />
            )}
          </button>
          <span
            className={cn(
              "text-sm font-medium",
              isError ? "text-destructive" : "text-foreground"
            )}
          >
            {headline}
          </span>
        </div>
        
        {isAction && success !== undefined && (
          <div className="flex-shrink-0">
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
          </div>
        )}
      </div>

      {showDetails && details && (
        <div className="pl-7">
          <div className="text-xs text-muted-foreground overflow-auto max-h-64">
            <Markdown
              components={{
                code: ({ children, className, ...props }) => {
                  const match = /language-(\w+)/.exec(className || "");
                  const isMultiline = String(children).includes("\n");
                  
                  if (!match && !isMultiline) {
                    return (
                      <code className="bg-secondary text-secondary-foreground px-1 py-0.5 rounded text-xs font-mono">
                        {children}
                      </code>
                    );
                  }
                  
                  return (
                    <pre className="bg-secondary/50 border border-border rounded p-2 my-1 overflow-x-auto">
                      <code className="text-xs font-mono">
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
        </div>
      )}
    </div>
  );
}