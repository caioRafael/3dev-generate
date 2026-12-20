import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { ModelSize, Printer } from "@/lib/printers";
import { frameCamera } from "./camera";
import { addDimensions } from "./dimensions";
import { disposeObject } from "./dispose";
import {
  addWireframe,
  clearDecor,
  loadCachedModel,
  measureModel,
  positionModel,
  type CachedModel,
} from "./model-object";
import { addPlate } from "./plate";
import type { PreviewView } from "./types";

export interface PreviewFrameState {
  camera: THREE.PerspectiveCamera;
  model: ArrayBuffer | null;
  view: PreviewView;
  printerId: string;
}

export function createPreviewContent(scene: THREE.Scene) {
  const content = new THREE.Group();
  content.name = "preview-content";
  scene.add(content);
  return content;
}

export function presentPreviewModel(
  content: THREE.Object3D,
  cache: { current: CachedModel | null },
  buffer: ArrayBuffer | null,
  view: PreviewView,
) {
  const object = buffer ? loadCachedModel(cache, buffer) : null;
  if (!object) return { object: null, metrics: null };

  positionModel(object, view);
  content.add(object);
  const measured = measureModel(object);

  if (view === "mesh") {
    addWireframe(object);
    addDimensions(content, measured.box, measured.size);
  }

  return { object, metrics: measured.size };
}

export function shouldReframePreview(previous: PreviewFrameState | null, next: PreviewFrameState) {
  return (
    !previous ||
    previous.camera !== next.camera ||
    previous.model !== next.model ||
    previous.view !== next.view ||
    (next.view === "plate" && previous.printerId !== next.printerId)
  );
}

export function releasePreviewContent(
  scene: THREE.Scene,
  content: THREE.Object3D,
  object: THREE.Object3D | null,
) {
  object?.removeFromParent();
  if (object) clearDecor(object);
  scene.remove(content);
  disposeObject(content);
}

export function syncPreviewContent({
  scene,
  camera,
  controls,
  cache,
  model,
  view,
  printer,
  previousFrame,
}: {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  cache: { current: CachedModel | null };
  model: ArrayBuffer | null;
  view: PreviewView;
  printer: Printer;
  previousFrame: PreviewFrameState | null;
}) {
  const content = createPreviewContent(scene);
  const presented = presentPreviewModel(content, cache, model, view);
  const metrics: ModelSize | null = presented.metrics;

  if (view === "plate") {
    addPlate(content, printer, metrics);
  }

  const frame: PreviewFrameState = {
    camera,
    model,
    view,
    printerId: printer.id,
  };

  if (shouldReframePreview(previousFrame, frame)) {
    frameCamera(camera, controls, view, printer, metrics);
  }

  return {
    metrics,
    frame,
    release() {
      releasePreviewContent(scene, content, presented.object);
    },
  };
}
