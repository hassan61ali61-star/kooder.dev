import { createSlice } from "@reduxjs/toolkit";

export const initialState = {
  // URL of browser window - default to your domain
  url: "https://kooder.dev",
  // Base64-encoded screenshot of browser window (will be replaced with actual screenshot when agent navigates)
  screenshotSrc: "",
};

export const browserSlice = createSlice({
  name: "browser",
  initialState,
  reducers: {
    setUrl: (state, action) => {
      state.url = action.payload;
    },
    setScreenshotSrc: (state, action) => {
      state.screenshotSrc = action.payload;
    },
  },
});

export const { setUrl, setScreenshotSrc } = browserSlice.actions;

export default browserSlice.reducer;