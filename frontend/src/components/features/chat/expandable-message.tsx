import { useState, useEffect } from "react";
import { Trans, useTranslation } from "react-i18next";
import { PayloadAction } from "@reduxjs/toolkit";
import { OpenHandsAction } from "#/types/core/actions";
import { OpenHandsObservation } from "#/types/core/observations";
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
import { PathComponent } from "./path-component";
import { MonoComponent } from "./mono-component";

const trimText = (text: string, maxLength: number): string => {
  if (!text) return "";
  return text.length > maxLength 
    ? `${text.substring(0, maxLength)}...`
    : text;
};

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
  const [headline, setHeadline] = useState<React.ReactNode>("");
  const [details, setDetails] = useState(message);
  const [translationId, setTranslationId] = useState<string | undefined>(id);
  const [translationParams, setTranslationParams] = useState<
    Record<string, unknown>
  >({
    observation: observation?.payload,
    action: action?.payload,
  });

  useEffect(() => {
    let processedObservation = observation;
    let processedAction = action;

    // Process action for trimming and ensuring required fields
    if (action && action.payload.action === "run") {
      const trimmedCommand = trimText(action.payload.args.command, 80);
      processedAction = {
        ...action,
        payload: {
          ...action.payload,
          args: {
            ...action.payload.args,
            command: trimmedCommand,
          },
        },
      };
    }

    // Process observation for trimming and ensuring required fields
    if (observation) {
      let updatedObservation = { ...observation };
      
      // For run observations, trim the command
      if (observation.payload.observation === "run") {
        const trimmedCommand = trimText(observation.payload.extras.command, 80);
        updatedObservation = {
          ...observation,
          payload: {
            ...observation.payload,
            extras: {
              ...observation.payload.extras,
              command: trimmedCommand,
            },
          },
        };
      }
      
      // For file operations, ensure path is in extras for translation
      const obsType = observation.payload.observation;
      if (obsType === "read" || obsType === "write" || obsType === "edit") {
        // Try to get path from the action if not in observation extras
        let path = (observation.payload.extras as any)?.path;
        if (!path && action?.payload?.args) {
          path = (action.payload.args as any).path;
        }
        
        if (path) {
          updatedObservation = {
            ...updatedObservation,
            payload: {
              ...updatedObservation.payload,
              extras: {
                ...(updatedObservation.payload.extras || {}),
                path,
              } as any,
            },
          };
        }
      }
      
      processedObservation = updatedObservation;
    }

    setTranslationId(id);
    setTranslationParams({
      observation: processedObservation?.payload,
      action: processedAction?.payload,
    });
  }, [id, observation, action, i18n.language]);

  useEffect(() => {
    if (translationId && i18n.exists(translationId)) {
      // Use Trans component for proper interpolation
      const translatedHeadline = (
        <Trans
          i18nKey={translationId}
          values={translationParams}
          components={{
            bold: <strong />,
            path: <PathComponent />,
            cmd: <MonoComponent />,
          }}
        />
      );
      setHeadline(translatedHeadline);
      setDetails(message);
      setShowDetails(false);
    } else {
      setHeadline("");
      setDetails(message);
      setShowDetails(true);
    }
  }, [translationId, translationParams, message, i18n.language]);

  const statusIconClasses = "h-3 w-3 flex-shrink-0";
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
            <XCircle className={cn(statusIconClasses, "fill-destructive")} />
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

  return (
    <div className="ml-10 max-w-lg bg-card border border-border rounded-md overflow-hidden my-2">
      <div className={cn(
        "flex items-center justify-between px-2 py-1.5 border-b border-border",
        isError ? "bg-destructive/10" : "bg-muted/30"
      )}>
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {headline && (
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              className={cn(
                "p-0.5 hover:bg-muted rounded transition-colors flex-shrink-0",
                isError && "hover:bg-destructive/20"
              )}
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
          )}
          <div className={cn(
            "text-xs font-medium truncate",
            isError ? "text-destructive" : "text-card-foreground"
          )}>
            {headline || trimText(details.split('\n')[0], 40)}
          </div>
        </div>
        
        <div className="flex items-center gap-1 flex-shrink-0">
          {isAction && (
            <span className={cn(
              "px-1.5 py-0.5 text-[10px] rounded font-medium",
              isError ? "bg-destructive/20 text-destructive" : "bg-accent text-accent-foreground"
            )}>
              Action
            </span>
          )}
          {isAction && success !== undefined && (
            <>
              {success ? (
                <CheckCircle
                  data-testid="status-icon"
                  className={cn(statusIconClasses, "fill-green-500")}
                />
              ) : (
                <XCircle
                  data-testid="status-icon"
                  className={cn(statusIconClasses, "fill-destructive")}
                />
              )}
            </>
          )}
        </div>
      </div>

      {(!headline || showDetails) && (
        <div className="px-2 py-2">
          <div className="text-xs text-muted-foreground overflow-auto">
            <Markdown
              components={{
                code: ({ children, className, ...props }) => {
                  const match = /language-(\w+)/.exec(className || "");
                  if (!match) {
                    const isMultiline = String(children).includes("\n");
                    if (isMultiline) {
                      return (
                        <div className="bg-background-subtle border border-border rounded p-2 my-1 font-mono text-[11px] text-foreground overflow-x-auto">
                          <code>{String(children).replace(/\n$/, "")}</code>
                        </div>
                      );
                    }
                    return (
                      <code className="bg-secondary text-secondary-foreground px-1 py-0.5 rounded text-[11px] font-mono">
                        {children}
                      </code>
                    );
                  }
                  return (
                    <div className="bg-background-subtle border border-border rounded p-2 my-1 font-mono text-[11px] text-foreground overflow-x-auto">
                      <code>{String(children).replace(/\n$/, "")}</code>
                    </div>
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