import { TaskTrackingAction } from "#/types/core/actions";

export const getTaskTrackingActionContent = (event: TaskTrackingAction): string => {
  let content = `**Command:** \`${event.args.command}\``;
  
  if (
    event.args.command === "plan" &&
    event.args.task_list &&
    event.args.task_list.length > 0
  ) {
    content += `\n\n**Task List (${event.args.task_list.length} ${event.args.task_list.length === 1 ? "item" : "items"}):**\n`;
    
    event.args.task_list.forEach((task, index) => {
      const statusIcon = {
        todo: "⏳",
        in_progress: "🔄",
        done: "✅",
      }[task.status] || "❓";
      
      content += `\n${index + 1}. ${statusIcon} **[${task.status.toUpperCase().replace("_", " ")}]** ${task.title}`;
      content += `\n   *ID: ${task.id}*`;
      if (task.notes) {
        content += `\n   *Notes: ${task.notes}*`;
      }
    });
  } else if (event.args.command === "plan") {
    content += "\n\n**Task List:** Empty";
  }
  
  return content;
};