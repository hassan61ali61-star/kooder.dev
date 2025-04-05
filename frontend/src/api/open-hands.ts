/* FILE STATUS: COMPLETE
 * Path: frontend/src/api/open-hands.ts
 * Action: REPLACE
 * Changes: [Removed authenticate, getGitHubAccessToken, getGitHubUser, logout methods]
 */

import {
  // Ensure these types are still relevant or update/remove them
  SaveFileSuccessResponse,
  FileUploadSuccessResponse,
  Feedback,
  FeedbackResponse,
  // GitHubAccessTokenResponse, // Removed - associated with old auth
  ErrorResponse,
  GetConfigResponse,
  GetVSCodeUrlResponse,
  // AuthenticateResponse, // Removed - associated with old auth
  Conversation,
  ResultSet,
  GetTrajectoryResponse,
  GitHubRepository, // Keep if used by search/list repos
} from "./open-hands.types"; // Adjust path if needed
import { openHands } from "./open-hands-axios"; // Axios instance now handles auth token injection

// IMPORTANT: Ensure this type reflects the backend expectation AFTER removing token fields
// Check frontend/src/types/settings.ts or similar
import { ApiSettings, PostApiSettings } from "#/types/settings";

class OpenHands {
  // =========================================================================
  // Configuration & Options Endpoints (Unaffected by Auth Change)
  // =========================================================================

  /**
   * Retrieve the list of models available
   */
  static async getModels(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/models");
    return data;
  }

  /**
   * Retrieve the list of agents available
   */
  static async getAgents(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/agents");
    return data;
  }

  /**
   * Retrieve the list of security analyzers available
   */
  static async getSecurityAnalyzers(): Promise<string[]> {
    const { data } = await openHands.get<string[]>(
      "/api/options/security-analyzers",
    );
    return data;
  }

  /**
   * Get application configuration (like app mode, feature flags, etc.)
   */
  static async getConfig(): Promise<GetConfigResponse> {
    const { data } = await openHands.get<GetConfigResponse>(
      "/api/options/config",
    );
    return data;
  }

  // =========================================================================
  // Conversation & File Management Endpoints (Auth handled by Axios Interceptor)
  // =========================================================================

  /**
   * Retrieve the list of files available in the workspace
   */
  static async getFiles(
    conversationId: string,
    path?: string,
  ): Promise<string[]> {
    const url = `/api/conversations/${conversationId}/list-files`;
    const { data } = await openHands.get<string[]>(url, {
      params: { path },
    });
    return data;
  }

  /**
   * Retrieve the content of a file
   */
  static async getFile(conversationId: string, path: string): Promise<string> {
    const url = `/api/conversations/${conversationId}/select-file`;
    const { data } = await openHands.get<{ code: string }>(url, {
      params: { file: path },
    });
    return data.code;
  }

  /**
   * Save the content of a file
   */
  static async saveFile(
    conversationId: string,
    path: string,
    content: string,
  ): Promise<SaveFileSuccessResponse> {
    const url = `/api/conversations/${conversationId}/save-file`;
    const { data } = await openHands.post<
      SaveFileSuccessResponse | ErrorResponse // Type check needed if ErrorResponse structure is specific
    >(url, {
      filePath: path,
      content,
    });

    // Basic error check (improve based on actual ErrorResponse structure)
    if (typeof data === 'object' && data !== null && 'error' in data) {
       throw new Error((data as ErrorResponse).error);
    }
    return data as SaveFileSuccessResponse;
  }

  /**
   * Upload a file to the workspace
   */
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

    if (typeof data === 'object' && data !== null && 'error' in data) {
       throw new Error((data as ErrorResponse).error);
     }
    return data as FileUploadSuccessResponse;
  }

  /**
   * Send feedback to the server
   */
  static async submitFeedback(
    conversationId: string,
    feedback: Feedback,
  ): Promise<FeedbackResponse> {
    const url = `/api/conversations/${conversationId}/submit-feedback`;
    const { data } = await openHands.post<FeedbackResponse>(url, feedback);
    return data;
  }

  /**
   * Get the blob of the workspace zip
   */
  static async getWorkspaceZip(conversationId: string): Promise<Blob> {
    const url = `/api/conversations/${conversationId}/zip-directory`;
    const response = await openHands.get(url, {
      responseType: "blob",
    });
    return response.data;
  }

  /**
   * Get the VSCode URL
   */
  static async getVSCodeUrl(
    conversationId: string,
  ): Promise<GetVSCodeUrlResponse> {
    const { data } = await openHands.get<GetVSCodeUrlResponse>(
      `/api/conversations/${conversationId}/vscode-url`,
    );
    return data;
  }

  /**
   * Get Runtime ID for a conversation
   */
  static async getRuntimeId(
    conversationId: string,
  ): Promise<{ runtime_id: string }> {
    const { data } = await openHands.get<{ runtime_id: string }>(
      `/api/conversations/${conversationId}/config`, // Assuming endpoint is correct
    );
    return data;
  }

  /**
   * Get user's conversations list
   */
  static async getUserConversations(): Promise<Conversation[]> {
    const { data } = await openHands.get<ResultSet<Conversation>>(
      "/api/conversations?limit=9", // Example limit
    );
    return data.results;
  }

  /**
   * Delete a specific conversation
   */
  static async deleteUserConversation(conversationId: string): Promise<void> {
    await openHands.delete(`/api/conversations/${conversationId}`);
  }

  /**
   * Update conversation metadata (e.g., title)
   */
  static async updateUserConversation(
    conversationId: string,
    conversation: Partial<Omit<Conversation, "conversation_id">>,
  ): Promise<void> {
    await openHands.patch(`/api/conversations/${conversationId}`, conversation);
  }

  /**
   * Create a new conversation
   */
  static async createConversation(
    selectedRepository?: string,
    initialUserMsg?: string,
    imageUrls?: string[],
  ): Promise<Conversation> {
    const body = {
      selected_repository: selectedRepository,
      selected_branch: undefined, // Ensure backend handles undefined if needed
      initial_user_msg: initialUserMsg,
      image_urls: imageUrls,
    };

    const { data } = await openHands.post<Conversation>(
      "/api/conversations",
      body,
    );
    return data;
  }

  /**
   * Get details of a specific conversation
   */
  static async getConversation(
    conversationId: string,
  ): Promise<Conversation | null> {
    try {
      const { data } = await openHands.get<Conversation | null>(
        `/api/conversations/${conversationId}`,
      );
      return data;
    } catch (error: any) {
       // Handle 404 specifically if needed, otherwise rethrow or return null
      if (error.response?.status === 404) {
        console.warn(`Conversation ${conversationId} not found.`);
        return null;
      }
      console.error(`Error fetching conversation ${conversationId}:`, error);
      throw error; // Rethrow other errors
    }
  }

  /**
   * Get the trajectory data for a conversation
   */
   static async getTrajectory(
    conversationId: string,
  ): Promise<GetTrajectoryResponse> {
    const { data } = await openHands.get<GetTrajectoryResponse>(
      `/api/conversations/${conversationId}/trajectory`,
    );
    return data;
  }


  // =========================================================================
  // Settings Endpoint (Auth handled by Axios Interceptor)
  // =========================================================================

  /**
   * Get the user settings from the server
   */
  static async getSettings(): Promise<ApiSettings> {
    // ApiSettings type should reflect the structure returned by GET /api/settings
    // Ensure it does NOT include github_token_is_set anymore
    const { data } = await openHands.get<ApiSettings>("/api/settings");
    return data;
  }

  /**
   * Save settings to the server.
   * @param settings - The settings to save (Partial<PostApiSettings>).
   *                   Ensure PostApiSettings type definition excludes token fields.
   */
  static async saveSettings(
    settings: Partial<PostApiSettings>,
  ): Promise<boolean> {
    const response = await openHands.post("/api/settings", settings);
    // Check status code for success (e.g., 200 OK)
    return response.status === 200;
  }

  // =========================================================================
  // Billing Endpoints (If applicable, Auth handled by Axios Interceptor)
  // =========================================================================

  static async createCheckoutSession(amount: number): Promise<string> {
    const { data } = await openHands.post<{ redirect_url: string }>( // Type the response
      "/api/billing/create-checkout-session",
      { amount },
    );
    return data.redirect_url;
  }

  static async createBillingSessionResponse(): Promise<string> {
    const { data } = await openHands.post<{ redirect_url: string }>( // Type the response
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

  // =========================================================================
  // GitHub Specific Endpoints (Auth handled by Axios Interceptor)
  // =========================================================================

  // Removed: static async getGitHubUser(): Promise<GitHubUser>

  static async getGitHubUserInstallationIds(): Promise<number[]> {
    // Backend uses Supabase token to get GitHub token internally
    const response = await openHands.get<number[]>("/api/github/installations");
    return response.data;
  }

  static async searchGitHubRepositories(
    query: string,
    per_page = 5,
  ): Promise<GitHubRepository[]> {
    // Backend uses Supabase token to get GitHub token internally if user connected GitHub
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/search/repositories",
      {
        params: { query, per_page },
      },
    );
    return response.data;
  }

  // =========================================================================
  // REMOVED Authentication Endpoints
  // =========================================================================

  // Removed: static async authenticate(...)
  // Removed: static async getGitHubAccessToken(...)
  // Removed: static async logout(...)
}

export default OpenHands;