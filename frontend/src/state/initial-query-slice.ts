import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type SliceState = {
  files: string[]; // base64 encoded images
  initialPrompt: string | null;
  selectedRepository: string | null;
  selectedBranch: string | null;  // ADD THIS
  importedProjectZip: string | null; // base64 encoded zip
};

const initialState: SliceState = {
  files: [],
  initialPrompt: null,
  selectedRepository: null,
  selectedBranch: null,  // ADD THIS
  importedProjectZip: null,
};

export const selectedFilesSlice = createSlice({
  name: "initialQuery",
  initialState,
  reducers: {
    addFile(state, action: PayloadAction<string>) {
      state.files.push(action.payload);
    },
    removeFile(state, action: PayloadAction<number>) {
      state.files.splice(action.payload, 1);
    },
    clearFiles(state) {
      state.files = [];
    },
    setInitialPrompt(state, action: PayloadAction<string>) {
      state.initialPrompt = action.payload;
    },
    clearInitialPrompt(state) {
      state.initialPrompt = null;
    },
    setSelectedRepository(state, action: PayloadAction<string | null>) {
      state.selectedRepository = action.payload;
      // Clear branch when repository changes
      if (!action.payload) {
        state.selectedBranch = null;
      }
    },
    clearSelectedRepository(state) {
      state.selectedRepository = null;
      state.selectedBranch = null;  // Also clear branch
    },
    setSelectedBranch(state, action: PayloadAction<string | null>) {  // ADD THIS
      state.selectedBranch = action.payload;
    },
    clearSelectedBranch(state) {  // ADD THIS
      state.selectedBranch = null;
    },
    setImportedProjectZip(state, action: PayloadAction<string | null>) {
      state.importedProjectZip = action.payload;
    },
  },
});

export const {
  addFile,
  removeFile,
  clearFiles,
  setInitialPrompt,
  clearInitialPrompt,
  setSelectedRepository,
  clearSelectedRepository,
  setSelectedBranch,
  clearSelectedBranch,
  setImportedProjectZip,
} = selectedFilesSlice.actions;
export default selectedFilesSlice.reducer;