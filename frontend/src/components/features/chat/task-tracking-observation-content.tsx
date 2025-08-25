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
      return "bg-green-800 text-green-200";
    }
    if (status === "in_progress") {
      return "bg-yellow-800 text-yellow-200";
    }
    return "bg-gray-700 text-gray-300";
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Task List section - only show for 'plan' command */}
      {shouldShowTaskList && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-200">
              {t("TASK_TRACKING_OBSERVATION$TASK_LIST")} ({taskList.length}{" "}
              {taskList.length === 1 ? "item" : "items"})
            </h3>
          </div>
          <div className="p-3 bg-background rounded-md overflow-auto text-gray-200 max-h-[400px] shadow-inner border border-border">
            <div className="space-y-3">
              {taskList.map((task, index) => (
                <div key={task.id} className="border-l-2 border-gray-600 pl-3">
                  <div className="flex items-start gap-2">
                    <span className="text-lg">
                      {getStatusIcon(task.status)}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm text-gray-400">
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
                      <h4 className="font-medium text-gray-100 mb-1">
                        {task.title}
                      </h4>
                      <p className="text-xs text-gray-400 mb-1">
                        {t("TASK_TRACKING_OBSERVATION$TASK_ID")}: {task.id}
                      </p>
                      {task.notes && (
                        <p className="text-sm text-gray-300 italic">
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
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-200">
              {t("TASK_TRACKING_OBSERVATION$RESULT")}
            </h3>
          </div>
          <div className="p-3 bg-background rounded-md overflow-auto text-gray-200 shadow-inner border border-border">
            <pre className="whitespace-pre-wrap text-sm">
              {event.content.trim()}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}