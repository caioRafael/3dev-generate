import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { ModelSize, Printer } from "@/lib/printers";
import type { PreviewView } from "./types";

export function frameCamera(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  view: PreviewView,
  printer: Printer,
  size: ModelSize | null,
) {
  if (view === "plate") {
    const span = Math.max(printer.plate.x, printer.plate.y, size?.height ?? 0, 1);
    const distance = span * 1.28;
    // Desloca o enquadramento para a área livre, à direita do painel.
    const shift = span * 0.16;
    camera.position.set(distance * 0.72 - shift, distance * 0.92, distance * 0.95 + shift);
    controls.target.set(-shift, Math.min(size?.height ?? 0, printer.height) * 0.12, shift);
  } else {
    const span = size ? Math.max(size.width, size.depth, size.height, 1) : 40;
    const distance = span * (view === "mesh" ? 2.6 : 1.8);
    const shift = view === "mesh" ? span * 0.55 : 0;
    camera.position.set(distance - shift, distance, distance + shift);
    controls.target.set(-shift, 0, shift);
  }

  camera.updateProjectionMatrix();
  controls.update();
}
