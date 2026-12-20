
export interface OpenSCADResult {
  success: boolean;
  output?: ArrayBuffer;
  error?: string;
}

export interface OpenSCADFile {
  path: string;
  content: string;
}

export type ExportFormat = "stl" | "3mf";

export class OpenSCADClient {
  private worker: Worker;

  constructor() {
    this.worker = new Worker("/openscad/worker.js", {
      type: "module",
    });
  }

  render(
    code: string,
    format: ExportFormat = "3mf",
    files: OpenSCADFile[] = [],
  ): Promise<OpenSCADResult> {
    return new Promise((resolve) => {
      const handleMessage = (event: MessageEvent<OpenSCADResult>) => {
        this.worker.removeEventListener("message", handleMessage);
        resolve(event.data);
      };

      this.worker.addEventListener("message", handleMessage);

      this.worker.postMessage({ code, format, files });
    });
  }

  terminate() {
    this.worker.terminate();
  }
}
  