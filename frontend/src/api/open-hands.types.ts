/* FILE STATUS: COMPLETE
 * Path: frontend/src/api/open-hands.types.ts
 * Action: UPDATE
 * Changes: [Added GitHubRepository interface definition]
 */
import { ProjectStatus } from "#/components/features/conversation-panel/conversation-state-indicator"; // Adjust path if needed

export interface ErrorResponse {
  error: string;
}

export interface SaveFileSuccessResponse {
  message: string;
}

export interface FileUploadSuccessResponse {
  message: string;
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

// Removed: export interface GitHubAccessTokenResponse { access_token: string; } - Obsolete

// Removed: export interface AuthenticationResponse { ... } - Obsolete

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
  GITHUB_CLIENT_ID: string; // Still needed for GitHub App installation links? Review usage.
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

// Removed: export interface AuthenticateResponse { ... } - Obsolete

export interface Conversation {
  conversation_id: string;
  title: string;
  selected_repository: string | null;
  last_updated_at: string;
  created_at: string;
  status: ProjectStatus;
}

export interface ResultSet<T> {
  results: T[];
  next_page_id: string | null;
}

// Added GitHubRepository definition
export interface GitHubRepository {
    id: number;
    full_name: string; // e.g., "openai/gpt-3"
    stargazers_count?: number;
    html_url?: string; // URL to the repo on GitHub
    description?: string | null;
    // Add other fields returned by your backend's /api/github/search/repositories endpoint if needed
    // e.g., owner: { login: string; avatar_url: string; };
    // e.g., language: string | null;
    // e.g., updated_at: string;
    // The link_header field seems specific to the old /user/repos endpoint, might not be relevant for search
    // link_header?: string | null;
}

// Keep GitHubUser if needed elsewhere (e.g., for type safety if user metadata resembles this structure)
// But it's not fetched directly via API anymore.
export interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  company?: string | null;
  name?: string | null;
  email?: string | null;
}