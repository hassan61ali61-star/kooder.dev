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
      {/* Task Plan Box - only show for 'plan' command */}
      {shouldShowTaskList && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          {/* Header with Task Plan title and checkmark icon */}
          <div className="flex items-center gap-2 px-4 py-3 bg-muted/40 border-b border-border">
            <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
            </svg>
            <h3 className="text-sm font-semibold text-card-foreground">
              Task Plan
            </h3>
            <span className="text-xs text-muted-foreground">
              ({taskList.length} {taskList.length === 1 ? "item" : "items"})
            </span>
          </div>
          {/* Task List Content */}
          <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
            {taskList.map((task, index) => (
              <div 
                key={task.id} 
                className="flex items-start gap-3 p-3 bg-background/50 rounded-lg hover:bg-muted/20 transition-colors"
              >
                <span className="text-lg mt-0.5">
                  {getStatusIcon(task.status)}
                </span>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {index + 1}.
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded uppercase font-semibold ${getStatusClassName(
                        task.status,
                      )}`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                  <h4 className="text-sm font-medium text-card-foreground">
                    {task.title}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    ID: {task.id}
                  </p>
                  {task.notes && (
                    <p className="text-xs text-muted-foreground italic">
                      Note: {task.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Result Box - only show if there's meaningful content */}
      {event.content && event.content.trim() && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 bg-muted/40 border-b border-border">
            <h3 className="text-sm font-semibold text-card-foreground">
              Result
            </h3>
          </div>
          <div className="p-4">
            <pre className="whitespace-pre-wrap text-sm text-muted-foreground">
              {event.content.trim()}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}