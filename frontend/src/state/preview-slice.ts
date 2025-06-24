// frontend/src/state/preview-slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PreviewInfo } from '#/api/open-hands.types';

interface PreviewState {
  previews: PreviewInfo[];
  activePreviewIndex: number | null;
  loading: boolean;
  error: string | null;
}

const initialState: PreviewState = {
  previews: [],
  activePreviewIndex: null,
  loading: false,
  error: null,
};

const previewSlice = createSlice({
  name: 'preview',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setPreviews: (state, action: PayloadAction<PreviewInfo[]>) => {
      state.previews = action.payload;
      // Auto-select first app if none selected and apps are available
      if (action.payload.length > 0 && state.activePreviewIndex === null) {
        state.activePreviewIndex = 0;
      } else if (action.payload.length === 0) {
        state.activePreviewIndex = null;
      }
    },
    setActivePreviewIndex: (state, action: PayloadAction<number | null>) => {
      state.activePreviewIndex = action.payload;
    },
    addPreview: (state, action: PayloadAction<PreviewInfo>) => {
      const existingIndex = state.previews.findIndex(
        (app) => app.port === action.payload.port
      );
      if (existingIndex === -1) {
        state.previews.push(action.payload);
        // Auto-select if it's the first app
        if (state.previews.length === 1) {
          state.activePreviewIndex = 0;
        }
      } else {
        // Update existing app
        state.previews[existingIndex] = action.payload;
      }
    },
    removePreview: (state, action: PayloadAction<number>) => {
      const portToRemove = action.payload;
      const indexToRemove = state.previews.findIndex(
        (app) => app.port === portToRemove
      );
      
      if (indexToRemove !== -1) {
        state.previews.splice(indexToRemove, 1);
        
        // Adjust active index if needed
        if (state.activePreviewIndex === indexToRemove) {
          // If we removed the active preview, select the first available or null
          state.activePreviewIndex = state.previews.length > 0 ? 0 : null;
        } else if (state.activePreviewIndex !== null && state.activePreviewIndex > indexToRemove) {
          // Shift active index down if we removed an app before the active one
          state.activePreviewIndex -= 1;
        }
      }
    },
    clearPreviews: (state) => {
      state.previews = [];
      state.activePreviewIndex = null;
    },
  },
});

export const {
  setLoading,
  setError,
  setPreviews,
  setActivePreviewIndex,
  addPreview,
  removePreview,
  clearPreviews,
} = previewSlice.actions;

export default previewSlice.reducer;