"use client";

import { ModelViewer } from "./model-viewer";
import { ParameterPanel } from "./parameter-panel";
import { PreviewToolbar } from "./preview-toolbar";

export function ScadEditor() {
  return (
    <main className="absolute inset-0">
      <div className="absolute inset-0">
        <ModelViewer />
      </div>

      <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-10 flex justify-center md:left-[22rem]">
        <PreviewToolbar />
      </div>

      <ParameterPanel />
    </main>
  );
}
