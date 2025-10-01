import { openHands } from "../open-hands-axios";
import { GetFilesResponse, GetFileResponse } from "./file-service.types";
import { getConversationUrl } from "./file-service.utils";
import { FileUploadSuccessResponse } from "../open-hands.types";

export class FileService {
  /**
   * Retrieve the list of files available in the workspace
   * @param conversationId ID of the conversation
   * @param path Path to list files from. If provided, it lists all the files in the given path
   * @returns List of files available in the given path. If path is not provided, it lists all the files in the workspace
   */
  static async getFiles(
    conversationId: string,
    path?: string,
  ): Promise<GetFilesResponse> {
    const url = `${getConversationUrl(conversationId)}/list-files`;
    console.log('🔍 FRONTEND_FILE_LIST_DEBUG: Requesting files from:', url, 'with path:', path);
    
    // Only include path in params if it's defined
    const params = path !== undefined ? { path } : {};
    
    const { data } = await openHands.get<GetFilesResponse>(url, {
      params,
    });
    
    console.log('🔍 FRONTEND_FILE_LIST_DEBUG: Received files data:', data);
    console.log('🔍 FRONTEND_FILE_LIST_DEBUG: Data type:', typeof data, 'Is Array:', Array.isArray(data));
    console.log('🔍 FRONTEND_FILE_LIST_DEBUG: Data length:', Array.isArray(data) ? data.length : 'N/A');

    return data;
  }

  /**
   * Retrieve the content of a file
   * @param conversationId ID of the conversation
   * @param path Full path of the file to retrieve
   * @returns Code content of the file
   */
  static async getFile(conversationId: string, path: string): Promise<string> {
    const url = `${getConversationUrl(conversationId)}/select-file`;
    const { data } = await openHands.get<GetFileResponse>(url, {
      params: { file: path },
    });

    return data.code;
  }

  /**
   * Upload multiple files to the workspace
   * @param conversationId ID of the conversation
   * @param files List of files.
   * @returns list of uploaded files, list of skipped files
   */
  static async uploadFiles(
    conversationId: string,
    files: File[],
  ): Promise<FileUploadSuccessResponse> {
    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file);
    }
    const url = `${getConversationUrl(conversationId)}/upload-files`;
    const response = await openHands.post<FileUploadSuccessResponse>(
      url,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  }
}