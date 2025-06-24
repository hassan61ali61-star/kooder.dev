/* FILE STATUS: UPDATED
 * Path: frontend/src/api/open-hands.ts
 * Action: ADD PREVIEW METHODS
 * Changes: [Added preview functionality methods to existing OpenHands class]
 */
import {
  SaveFileSuccessResponse,
  FileUploadSuccessResponse,
  Feedback,
  FeedbackResponse,
  ErrorResponse,
  GetConfigResponse,
  GetVSCodeUrlResponse,
  Conversation,
  ResultSet,
  GetTrajectoryResponse,
  GitHubRepository,
  SuggestedTask,
  // Add preview types
  PreviewInfo,
  RunningAppsResponse,
  AppStatusResponse,
} from "./open-hands.types";
import { openHands } from "./open-hands-axios";
import { ApiSettings, PostApiSettings } from "#/types/settings";

class OpenHands {
  // === Options ===
  static async getModels(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/models");
    return data;
  }

  static async getAgents(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/agents");
    return data;
  }

  static async getSecurityAnalyzers(): Promise<string[]> {
    const { data } = await openHands.get<string[]>(
      "/api/options/security-analyzers",
    );
    return data;
  }

  static async getConfig(): Promise<GetConfigResponse> {
    const { data } = await openHands.get<GetConfigResponse>(
      "/api/options/config",
    );
    return data;
  }

  // === Conversation Files ===
  static async getFiles(
    conversationId: string,
    path?: string,
  ): Promise<string[]> {
    const url = `/api/conversations/${conversationId}/list-files`;
    const { data } = await openHands.get<string[]>(url, { params: { path } });
    return data;
  }

  static async getFile(conversationId: string, path: string): Promise<string> {
    const url = `/api/conversations/${conversationId}/select-file`;
    const { data } = await openHands.get<{ code: string }>(url, {
      params: { file: path },
    });
    return data.code;
  }

  static async saveFile(
    conversationId: string,
    path: string,
    content: string,
  ): Promise<SaveFileSuccessResponse> {
    const url = `/api/conversations/${conversationId}/save-file`;
    const { data } = await openHands.post<
      SaveFileSuccessResponse | ErrorResponse
    >(url, { filePath: path, content });
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  static async uploadFiles(
    conversationId: string,
    files: File[],
  ): Promise<FileUploadSuccessResponse> {
    const url = `/api/conversations/${conversationId}/upload-files`;
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const { data } = await openHands.post<
      FileUploadSuccessResponse | ErrorResponse
    >(url, formData);
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  // === Preview / Running Apps ===
  static async getRunningApps(conversationId: string): Promise<PreviewInfo[]> {
    const url = `/api/conversations/${conversationId}/running-apps`;
    try {
      const { data } = await openHands.get<RunningAppsResponse>(url);
      return data.apps || [];
    } catch (error: any) {
      // Handle specific error cases
      if (error.response?.status === 404) {
        return []; // No running apps found
      }
      if (error.response?.status === 500) {
        throw new Error("Runtime not initialized or unavailable");
      }
      throw new Error(`Failed to fetch running apps: ${error.message}`);
    }
  }

  static async getAppStatus(
    conversationId: string,
    port: number,
  ): Promise<AppStatusResponse> {
    const url = `/api/conversations/${conversationId}/running-apps/${port}/status`;
    try {
      const { data } = await openHands.get<AppStatusResponse>(url);
      return data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return {
          port,
          ready: false,
          baseUrl: null,
          error: "App not found on this port",
        };
      }
      throw new Error(`Failed to get app status for port ${port}: ${error.message}`);
    }
  }

  // === Feedback ===
  static async submitFeedback(
    conversationId: string,
    feedback: Feedback,
  ): Promise<FeedbackResponse> {
    const url = `/api/conversations/${conversationId}/submit-feedback`;
    const { data } = await openHands.post<FeedbackResponse>(url, feedback);
    return data;
  }

  // === Workspace / Runtime ===
  static async getWorkspaceZip(conversationId: string): Promise<Blob> {
    const url = `/api/conversations/${conversationId}/zip-directory`;
    const response = await openHands.get(url, { responseType: "blob" });
    return response.data;
  }

  static async getVSCodeUrl(
    conversationId: string,
  ): Promise<GetVSCodeUrlResponse> {
    const { data } = await openHands.get<GetVSCodeUrlResponse>(
      `/api/conversations/${conversationId}/vscode-url`,
    );
    return data;
  }

  static async getRuntimeId(
    conversationId: string,
  ): Promise<{ runtime_id: string }> {
    const { data } = await openHands.get<{ runtime_id: string }>(
      `/api/conversations/${conversationId}/config`,
    );
    return data;
  }

  static async getTrajectory(
    conversationId: string,
  ): Promise<GetTrajectoryResponse> {
    const { data } = await openHands.get<GetTrajectoryResponse>(
      `/api/conversations/${conversationId}/trajectory`,
    );
    return data;
  }

  // === Conversation Management ===
  static async getUserConversations(): Promise<Conversation[]> {
    const { data } = await openHands.get<ResultSet<Conversation>>(
      "/api/conversations?limit=9",
    );
    return data.results;
  }

  static async deleteUserConversation(conversationId: string): Promise<void> {
    await openHands.delete(`/api/conversations/${conversationId}`);
  }

  static async updateUserConversation(
    conversationId: string,
    conversation: Partial<Omit<Conversation, "conversation_id">>,
  ): Promise<void> {
    await openHands.patch(`/api/conversations/${conversationId}`, conversation);
  }

  static async createConversation(
    selectedRepository?: string,
    initialUserMsg?: string,
    imageUrls?: string[],
    replayJson?: string,
  ): Promise<Conversation> {
    const body = {
      selected_repository: selectedRepository,
      selected_branch: undefined,
      initial_user_msg: initialUserMsg,
      image_urls: imageUrls,
      replay_json: replayJson,
    };
    const { data } = await openHands.post<Conversation>(
      "/api/conversations",
      body,
    );
    return data;
  }

  static async getConversation(
    conversationId: string,
  ): Promise<Conversation | null> {
    const { data } = await openHands.get<Conversation | null>(
      `/api/conversations/${conversationId}`,
    );
    return data;
  }

  // === Settings ===
  static async getSettings(): Promise<ApiSettings> {
    const { data } = await openHands.get<ApiSettings>("/api/settings");
    return data;
  }

  static async saveSettings(
    settings: Partial<PostApiSettings>,
  ): Promise<boolean> {
    const response = await openHands.post("/api/settings", settings);
    return response.status === 200;
  }

  // === Billing ===
  static async createCheckoutSession(amount: number): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-checkout-session",
      { amount },
    );
    return data.redirect_url;
  }

  static async createBillingSessionResponse(): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-customer-setup-session",
    );
    return data.redirect_url;
  }

  static async getBalance(): Promise<string> {
    const { data } = await openHands.get<{ credits: string }>(
      "/api/billing/credits",
    );
    return data.credits;
  }

  // === GitHub API ===
  static async getGitHubUserInstallationIds(): Promise<number[]> {
    const response = await openHands.get<number[]>("/api/github/installations");
    return response.data;
  }

  static async searchGitHubRepositories(
    query: string,
    per_page = 5,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/search/repositories",
      {
        params: { query, per_page },
      },
    );
    return response.data;
  }

  static async getGitHubRepositories(
    page = 1,
    per_page = 10,
    sort = "pushed",
    installation_id?: number,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/repositories",
      {
        params: { page, per_page, sort, installation_id },
      },
    );
    return response.data;
  }

  static async getSuggestedGitHubTasks(): Promise<SuggestedTask[]> {
    const response = await openHands.get<SuggestedTask[]>(
      "/api/github/suggested-tasks",
    );
    return response.data;
  }
}

export default OpenHands;