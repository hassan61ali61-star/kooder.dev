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
      {/* Task List section - only show for 'plan' command */}
      {shouldShowTaskList && (
        <div className="max-w-2xl bg-card border border-border rounded-md overflow-hidden my-2">
          <div className="flex items-center justify-between px-3 py-2 bg-muted/30 border-b border-border">
            <h3 className="text-sm font-semibold text-card-foreground">
              {t("TASK_TRACKING_OBSERVATION$TASK_LIST")} ({taskList.length}{" "}
              {taskList.length === 1 ? "item" : "items"})
            </h3>
          </div>
          <div className="p-3 max-h-[400px] overflow-auto">
            <div className="space-y-3">
              {taskList.map((task, index) => (
                <div key={task.id} className="border-l-2 border-border pl-3">
                  <div className="flex items-start gap-2">
                    <span className="text-lg">
                      {getStatusIcon(task.status)}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm text-muted-foreground">
                          {index + 1}.
                        </span>
                        <span
                          className={`text-xs px-2 py-1 rounded uppercase font-semibold ${getStatusClassName(
                            task.status,
                          )}`}
                        >
                          {task.status.replace("_", " ")}
                        </span>
                      </div>
                      <h4 className="font-medium text-card-foreground mb-1">
                        {task.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mb-1">
                        {t("TASK_TRACKING_OBSERVATION$TASK_ID")}: {task.id}
                      </p>
                      {task.notes && (
                        <p className="text-sm text-muted-foreground italic">
                          {t("TASK_TRACKING_OBSERVATION$TASK_NOTES")}:{" "}
                          {task.notes}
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
          <div className="flex items-center justify-between px-3 py-2 bg-muted/30 border-b border-border">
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