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
  const [showDetails, setShowDetails] = useState(false);
  const [headline, setHeadline] = useState("");
  const [details, setDetails] = useState(message);
  const [translationId, setTranslationId] = useState<string | undefined>(id);
  const [translationParams, setTranslationParams] = useState<Record<string, unknown>>({
    observation: observation,
    action: action,
  });

  useEffect(() => {
    if (id && i18n.exists(id)) {
      setTranslationId(id);
      setTranslationParams({
        observation: observation,
        action: action,
      });
      setDetails(message);
      setShowDetails(false);
    }
  }, [id, message, i18n.language, observation, action]);

  const statusIconClasses = "h-4 w-4 ml-2 inline";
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
    <div className="flex flex-row justify-between items-center">
      <div className="flex-shrink-0">
        <span
          className={cn(
            "text-sm overflow-auto",
            isError && "text-sm overflow-auto",
          )}
        >
          {(headline && (
            <>
              <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="cursor-pointer text-left"
              >
                {showDetails ? (
                  <ArrowUp
                    className={cn(
                      "h-4 w-4 ml-2 inline",
                      isError ? "fill-danger" : "fill-neutral-300",
                    )}
                  />
                ) : (
                  <ArrowDown
                    className={cn(
                      "h-4 w-4 ml-2 inline",
                      isError ? "fill-danger" : "fill-neutral-300",
                    )}
                  />
                )}
              </button>
            </>
          )) || (
            <>{headline && (<>&gt;</>
          )}</>
          )}
          {translationId && i18n.exists(translationId) ? (
            <Trans
              i18nKey={translationId}
              values={translationParams}
              components={{
                bold: <strong />,
                path: <PathComponent />,
                cmd: <MonoComponent />,
              }}
            />
          ) : (
            message
          )}
        </span>
        {type === "action" && success !== undefined && (
          <span className="flex-shrink-0">
            {success ? (
              <CheckCircle
                data-testid="status-icon"
                className={cn(
                  statusIconClasses,
                  "fill-neutral-300",
                )}
              />
            ) : (
              <XCircle
                data-testid="status-icon"
                className={cn(
                  statusIconClasses,
                  isError ? "fill-danger" : "fill-neutral-300",
                )}
              />
            )}
          </span>
        )}
      </div>
      {((!headline || showDetails) && (
        <div className="text-sm overflow-auto">
          <Markdown
            components={{
              code,
              ul,
              ol,
            }}
            remarkPlugins={[remarkGfm]}
          >
            {message}
          </Markdown>
        </div>
      )) || <button
        type="button"
        onClick={() => setShowDetails(!showDetails)}
        className="cursor-pointer text-left"
      >
        {showDetails ? (
          <ArrowUp
            className={cn(
              "h-4 w-4 ml-2 inline",
              type === "error" ? "fill-danger" : "fill-neutral-300",
            )}
          />
        ) : (
          <ArrowDown
            className={cn(
              "h-4 w-4 ml-2 inline",
              type === "error" ? "fill-danger" : "fill-neutral-300",
            )}
          />
        )}
      </button>}
    </div>
  );
}