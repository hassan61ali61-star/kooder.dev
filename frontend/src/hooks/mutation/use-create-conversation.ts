import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import posthog from "posthog-js";
import { useDispatch, useSelector } from "react-redux";
import { AxiosError } from "axios";
import OpenHands from "#/api/open-hands";
import { setInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";
import { displayErrorToast } from "#/utils/custom-toast-handlers";

export const useCreateConversation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // Extract selectedBranch along with other values
  const { selectedRepository, selectedBranch, files, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );

  return useMutation({
    meta: {
      disableToast: true, // Disable global toast handler since we have custom error handling
    },
    mutationFn: async (variables: { q?: string }) => {
      if (variables.q) dispatch(setInitialPrompt(variables.q));

      console.log('Selected branch:', selectedBranch);
      // Pass selectedBranch as the second parameter
      return OpenHands.createConversation(
        selectedRepository || undefined,
        selectedBranch || undefined,  // Pass selected branch here
        variables.q,
        files,
        undefined, // No replay JSON
      );
    },
    onSuccess: async ({ conversation_id: conversationId }, { q }) => {
      posthog.capture("initial_query_submitted", {
        entry_point: "task_form",
        query_character_length: q?.length,
        has_repository: !!selectedRepository,
        has_branch: !!selectedBranch,  // Track branch selection
        has_files: files.length > 0,
      });
      await queryClient.invalidateQueries({
        queryKey: ["user", "conversations"],
      });
      navigate(`/conversations/${conversationId}`);
    },
    onError: (error: unknown) => {
      // Handle API key validation errors and other errors
      if (error instanceof AxiosError && error.response?.data) {
        const errorData = error.response.data;
        const errorMessage = errorData.message || "Failed to create conversation";
        const errorMsgId = errorData.msg_id;

        // Display the error message from backend
        // If it's an API key error, the backend will provide detailed information
        displayErrorToast(errorMessage);

        console.error("Failed to create conversation:", {
          message: errorMessage,
          msg_id: errorMsgId,
          status: error.response.status,
        });
      } else {
        // Generic error
        displayErrorToast("Failed to create conversation. Please try again.");
        console.error("Failed to create conversation:", error);
      }
    },
  });
};