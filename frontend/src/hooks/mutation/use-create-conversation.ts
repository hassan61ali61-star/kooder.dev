import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import posthog from "posthog-js";
import { useDispatch, useSelector } from "react-redux";
import OpenHands from "#/api/open-hands";
import { setInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";

export const useCreateConversation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // Extract selectedBranch along with other values from Redux
  const { selectedRepository, selectedBranch, files, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );

  return useMutation({
    mutationFn: async (variables: { q?: string }) => {
      if (variables.q) dispatch(setInitialPrompt(variables.q));

      // Debug log to verify branch is being passed
      console.log('Creating conversation with branch:', selectedBranch);
      
      // Call with branch as second parameter, files as imageUrls
      return OpenHands.createConversation(
        selectedRepository || undefined,
        selectedBranch || undefined,     // Pass selected branch as 2nd parameter
        variables.q,                      // Initial message as 3rd
        files,                           // Files (imageUrls) as 4th
        undefined,                       // No replay JSON
      );
    },
    onSuccess: async ({ conversation_id: conversationId }, { q }) => {
      posthog.capture("initial_query_submitted", {
        entry_point: "task_form",
        query_character_length: q?.length,
        has_repository: !!selectedRepository,
        has_branch: !!selectedBranch,  // Track branch selection in analytics
        has_files: files.length > 0,
      });
      await queryClient.invalidateQueries({
        queryKey: ["user", "conversations"],
      });
      navigate(`/conversations/${conversationId}`);
    },
  });
};