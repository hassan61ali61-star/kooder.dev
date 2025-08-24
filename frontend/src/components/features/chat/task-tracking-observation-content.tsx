import React from "react";
import { useTranslation } from "react-i18next";
import { TaskTrackingObservation } from "#/types/core/observations";

interface TaskTrackingObservationContentProps {
  event: TaskTrackingObservation;
}

export function TaskTrackingObservationContent({
  event,
}: TaskTrackingObservationContentProps) {
  const { t } = useTranslation();

  const { command, task_list: taskList } = event.extras;
  const shouldShowTaskList = command === "plan" && taskList.length > 0;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "todo":
        return "⏳";
      case "in_progress":
        return "🔄";
      case "done":
        return "✅";
      default:
        return "❓";
    }
  };

  const getStatusClassName = (status: string) => {
    if (status === "done") {
      return "bg-green-500/20 text-green-500";
    }
    if (status === "in_progress") {
      return "bg-yellow-500/20 text-yellow-500";
    }
    return "bg-muted text-muted-foreground";
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Task Plan section - only show for 'plan' command */}
      {shouldShowTaskList && (
        <div className="max-w-2xl bg-card border border-border rounded-md overflow-hidden my-2">
          <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 border-b border-border">
            {/* Task Plan Icon */}
            <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
            </svg>
            <h3 className="text-sm font-semibold text-card-foreground">
              Task Plan
            </h3>
            <span className="ml-auto text-xs text-muted-foreground">
              ({taskList.length} {taskList.length === 1 ? "item" : "items"})
            </span>
          </div>
          <div className="p-3 max-h-[400px] overflow-auto">
            <div className="space-y-2">
              {taskList.map((task, index) => (
                <div key={task.id} className="p-2 rounded-md hover:bg-muted/20 transition-colors">
                  <div className="flex items-start gap-3">
                    <span className="text-lg mt-0.5">
                      {getStatusIcon(task.status)}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-muted-foreground">
                          {index + 1}.
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded uppercase font-medium ${getStatusClassName(
                            task.status,
                          )}`}
                        >
                          {task.status.replace("_", " ")}
                        </span>
                      </div>
                      <h4 className="text-sm font-medium text-card-foreground mb-1">
                        {task.title}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {t("TASK_TRACKING_OBSERVATION$TASK_ID")}: {task.id}
                      </p>
                      {task.notes && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {t("TASK_TRACKING_OBSERVATION$TASK_NOTES")}: {task.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Result message - only show if there's meaningful content */}
      {event.content && event.content.trim() && (
        <div className="max-w-2xl bg-card border border-border rounded-md overflow-hidden my-2">
          <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 border-b border-border">
            {/* Result Icon */}
            <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <h3 className="text-sm font-semibold text-card-foreground">
              {t("TASK_TRACKING_OBSERVATION$RESULT")}
            </h3>
          </div>
          <div className="p-3 overflow-auto">
            <pre className="whitespace-pre-wrap text-sm text-muted-foreground">
              {event.content.trim()}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}