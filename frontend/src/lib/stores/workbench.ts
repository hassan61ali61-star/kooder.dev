// src/lib/stores/editor.ts

import { atom, map, type MapStore, type WritableAtom } from "nanostores";
import { PreviewsStore } from "./previews";

export interface ArtifactState {
  id: string;
  title: string;
  closed: boolean;
}

type Artifacts = MapStore<Record<string, ArtifactState>>;

export type WorkbenchViewType =
  | "code"
  | "preview"
  | "browser"
  | "jupyter"
  | "system_design";

export class WorkbenchStore {
  #previewsStore = new PreviewsStore();

  artifacts: Artifacts = import.meta.hot?.data.artifacts ?? map({});

  showWorkbench: WritableAtom<boolean> =
    import.meta.hot?.data.showWorkbench ?? atom(true);
  currentView: WritableAtom<WorkbenchViewType> =
    import.meta.hot?.data.currentView ?? atom("code");
  unsavedFiles: WritableAtom<Set<string>> =
    import.meta.hot?.data.unsavedFiles ?? atom(new Set<string>());
  modifiedFiles = new Set<string>();
  artifactIdList: string[] = [];

  constructor() {
    if (import.meta.hot) {
      import.meta.hot.data.artifacts = this.artifacts;
      import.meta.hot.data.unsavedFiles = this.unsavedFiles;
      import.meta.hot.data.showWorkbench = this.showWorkbench;
      import.meta.hot.data.currentView = this.currentView;
    }
  }

  get previews() {
    return this.#previewsStore.previews;
  }
}

export const workbenchStore = new WorkbenchStore();
