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
    return "bg-muted/50 text-muted-foreground";
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Task Plan Box - matching the file editor style */}
      {shouldShowTaskList && (
        <div className="border border-border rounded-md overflow-hidden bg-background">
          {/* Header Bar - matching the editor header style */}
          <div className="flex items-center justify-between px-3 py-2 bg-background border-b border-border">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">▼</span>
              <span className="text-sm font-medium text-foreground">
                📋 Task Plan
              </span>
              <span className="text-xs text-muted-foreground">
                ✓
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {taskList.length} items
              </span>
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
            </div>
          </div>
          
          {/* Task List Content */}
          <div className="px-3 py-2 bg-background">
            <div className="text-sm text-muted-foreground mb-2"># Task List</div>
            <div className="space-y-1 max-h-[400px] overflow-y-auto font-mono text-sm">
              {taskList.map((task, index) => (
                <div 
                  key={task.id} 
                  className="flex items-start gap-3 text-foreground"
                >
                  <span className="text-muted-foreground">
                    {index + 1}.
                  </span>
                  <span>
                    {getStatusIcon(task.status)}
                  </span>
                  <div className="flex-1">
                    <span>{task.title}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Result Box - same style as Task Plan box */}
      {event.content && event.content.trim() && (
        <div className="border border-border rounded-md overflow-hidden bg-background">
          <div className="flex items-center justify-between px-3 py-2 bg-background border-b border-border">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground">
                Result
              </span>
            </div>
          </div>
          <div className="px-3 py-2 bg-background">
            <pre className="whitespace-pre-wrap text-sm text-foreground font-mono">
              {event.content.trim()}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}