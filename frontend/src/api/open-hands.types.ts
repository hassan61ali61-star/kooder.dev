/* FILE STATUS: SIMPLIFIED
 * Path: frontend/src/api/open-hands.types.ts
 * Action: SIMPLIFY PREVIEW TYPES
 * Changes: [Simplified preview types for agent-driven app management]
 */
import { ProjectStatus } from "#/components/features/conversation-panel/conversation-state-indicator";

export interface ErrorResponse {
  error: string;
}

export interface SaveFileSuccessResponse {
  message: string;
}

export interface FileUploadSuccessResponse {
  uploaded_files: string[];
  skipped_files: { name: string; reason: string }[];
}

export interface FeedbackBodyResponse {
  message: string;
  feedback_id: string;
  password: string;
}

export interface FeedbackResponse {
  statusCode: number;
  body: FeedbackBodyResponse;
}

export interface Feedback {
  version: string;
  email: string;
  token: string;
  polarity: "positive" | "negative";
  permissions: "public" | "private";
  trajectory: unknown[];
}

export interface GetConfigResponse {
  APP_MODE: "saas" | "oss";
  APP_SLUG?: string;
  GITHUB_CLIENT_ID: string;
  POSTHOG_CLIENT_KEY: string;
  STRIPE_PUBLISHABLE_KEY?: string;
  FEATURE_FLAGS: {
    ENABLE_BILLING: boolean;
    HIDE_LLM_SETTINGS: boolean;
  };
}

export interface GetVSCodeUrlResponse {
  vscode_url: string | null;
  error?: string;
}

export interface GetTrajectoryResponse {
  trajectory: unknown[] | null;
  error?: string;
}

export type ConversationTrigger = "resolver" | "gui";


export interface Conversation {
  conversation_id: string;
  title: string;
  selected_repository: string | null;
  last_updated_at: string;
  created_at: string;
  status: ProjectStatus;
  trigger?: ConversationTrigger;
}

export interface ResultSet<T> {
  results: T[];
  next_page_id: string | null;
}

// === Preview / Running Apps Types (Simplified) ===
export interface AppIsRunningEvent {
  app_is_running: boolean;
  port?: number;
}

// === GitHub Types ===
export interface GitHubRepository {
  id: number;
  full_name: string;
  stargazers_count?: number | null;
  html_url?: string;
  description?: string | null;
  link_header?: string | null;
  default_branch?: string | null;
}

export interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  company?: string | null;
  name?: string | null;
  email?: string | null;
}

// Corresponds to TaskType enum in Python
export enum TaskType {
  MERGE_CONFLICTS = "MERGE_CONFLICTS",
  FAILING_CHECKS = "FAILING_CHECKS",
  UNRESOLVED_COMMENTS = "UNRESOLVED_COMMENTS",
  OPEN_ISSUE = "OPEN_ISSUE",
  OPEN_PR = "OPEN_PR",
}

// Corresponds to SuggestedTask model in Python
export interface SuggestedTask {
  task_type: TaskType;
  repo: string;
  issue_number: number;
  title: string;
}

export interface GitHubBranch {
  name: string;
  protected: boolean;
  commit: {
    sha: string;
    url: string;
  };
}

export type GitChangeStatus = "M" | "A" | "D" | "R" | "U";

export interface GitChange {
  status: GitChangeStatus;
  path: string;
}

export interface GitChangeDiff {
  modified: string;
  original: string;
}