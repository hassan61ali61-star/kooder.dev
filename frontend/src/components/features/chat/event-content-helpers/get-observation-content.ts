import { TaskTrackingObservation } from "#/types/core/observations";

export const getTaskTrackingObservationContent = (
  event: TaskTrackingObservation,
): string => {
  const { command, task_list: taskList } = event.extras;
  
  // Create a clear headline that will be extracted by ExpandableMessage
  let content = "";
  
  if (command === "plan") {
    content = `📋 Task Plan Created (${taskList.length} ${taskList.length === 1 ? "task" : "tasks"})\n`;
  } else if (command === "list") {
    content = `📋 Task List Updated\n`;
  } else {
    content = `Task Tracking: ${command}\n`;
  }
  
  // Add the details after a newline (this will become the expandable part)
  if (taskList.length > 0) {
    content += `\n`;
    
    taskList.forEach((task, index) => {
      const statusIcon = {
        todo: "⏳",
        in_progress: "🔄",
        done: "✅",
      }[task.status] || "❓";
      
      const statusText = task.status.toUpperCase().replace("_", " ");
      
      content += `**${index + 1}.** ${statusIcon} **[${statusText}]** ${task.title}\n`;
      content += `   *ID: ${task.id}*\n`;
      if (task.notes) {
        content += `   *Notes: ${task.notes}*\n`;
      }
      content += `\n`;
    });
  } else if (command === "plan") {
    content += "\n*No tasks in the plan*\n";
  }
  
  if (event.content && event.content.trim()) {
    content += `\n**Result:** ${event.content.trim()}\n`;
  }
  
  return content;
};