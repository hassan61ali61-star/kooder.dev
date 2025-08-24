// frontend/src/components/features/chat/generic-event-message.tsx
import React from "react";
import { cn } from "#/utils/utils";
import ArrowUp from "#/icons/angle-up-solid.svg?react";
import ArrowDown from "#/icons/angle-down-solid.svg?react";
import CheckCircle from "#/icons/check-circle-solid.svg?react";
import XCircle from "#/icons/x-circle-solid.svg?react";

interface GenericEventMessageProps {
  title: React.ReactNode;
  details: string | React.ReactNode;
  success?: boolean;
  initiallyExpanded?: boolean;
  isError?: boolean;
}

export function GenericEventMessage({
  title,
  details,
  success,
  initiallyExpanded = false,
  isError = false,
}: GenericEventMessageProps) {
  const [showDetails, setShowDetails] = React.useState(initiallyExpanded);

  return (
    <div className="ml-10 max-w-lg bg-card border border-border rounded-md overflow-hidden my-2">
      <div className={cn(
        "flex items-center justify-between px-2 py-1.5 border-b border-border",
        isError ? "bg-destructive/10" : "bg-muted/30"
      )}>
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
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
          <h3 className={cn(
            "text-xs font-medium truncate",
            isError ? "text-destructive" : "text-card-foreground"
          )}>
            {title}
          </h3>
        </div>
        
        <div className="flex items-center gap-1 flex-shrink-0">
          {success !== undefined && (
            <>
              {success ? (
                <CheckCircle
                  data-testid="status-icon"
                  className={cn("h-3 w-3 flex-shrink-0", "fill-green-500")}
                />
              ) : (
                <XCircle
                  data-testid="status-icon"
                  className={cn("h-3 w-3 flex-shrink-0", "fill-destructive")}
                />
              )}
            </>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="px-2 py-2">
          <div className="text-xs text-muted-foreground overflow-auto">
            {typeof details === 'string' ? (
              <div className="whitespace-pre-wrap">{details}</div>
            ) : (
              details
            )}
          </div>
        </div>
      )}
    </div>
  );
}