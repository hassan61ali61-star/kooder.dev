import React from "react";
import { useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { setImportedProjectZip } from "#/state/initial-query-slice";
import { RootState } from "#/store";
import { base64ToBlob } from "#/utils/base64-to-blob";
import { useUploadFiles } from "../../../hooks/mutation/use-upload-files";

import { RUNTIME_INACTIVE_STATES } from "#/types/agent-state";
import { displayErrorToast } from "#/utils/custom-toast-handlers";

export const useHandleRuntimeActive = () => {
  const dispatch = useDispatch();
  const params = useParams();

  const { mutate: uploadFiles } = useUploadFiles();
  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const runtimeActive = !RUNTIME_INACTIVE_STATES.includes(curAgentState);

  const { importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );

  const handleUploadFiles = (zip: string) => {
    // Check if conversationId exists
    if (!params.conversationId) {
      displayErrorToast("No active conversation. Please start a conversation first.");
      return;
    }

    const blob = base64ToBlob(zip);
    const file = new File([blob], "imported-project.zip", {
      type: blob.type,
    });

    uploadFiles(
      {
        conversationId: params.conversationId, // Added conversationId
        files: [file],
      },
      {
        onError: () => {
          displayErrorToast("Failed to upload project files.");
        },
      },
    );
    dispatch(setImportedProjectZip(null));
  };

  React.useEffect(() => {
    if (runtimeActive && importedProjectZip && params.conversationId) {
      handleUploadFiles(importedProjectZip);
    }
  }, [runtimeActive, importedProjectZip, params.conversationId]);
};