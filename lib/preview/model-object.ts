import * as THREE from "three";
import { ThreeMFLoader } from "three/addons/loaders/3MFLoader.js";
import type { ModelSize } from "@/lib/printers";
import { disposeMaterials, disposeObject } from "./dispose";
import type { PreviewView } from "./types";

export interface CachedModel {
  buffer: ArrayBuffer;
  object: THREE.Object3D;
}

export function loadCachedModel(
  cacheRef: { current: CachedModel | null },
  buffer: ArrayBuffer,
) {
  const cached = cacheRef.current;
  if (cached?.buffer === buffer) {
    clearDecor(cached.object);
    cached.object.position.set(0, 0, 0);
    return cached.object;
  }

  if (cached) disposeObject(cached.object);

  const object = new ThreeMFLoader().parse(buffer);
  // OpenSCAD usa Z como eixo vertical. Depois da rotação, Y é a altura.
  object.rotation.x = -Math.PI / 2;
  rememberMaterials(object);
  cacheRef.current = { buffer, object };
  return object;
}

export function clearDecor(root: THREE.Object3D) {
  const wires: THREE.Object3D[] = [];

  root.traverse((child) => {
    if (child.name === "mesh-wire") wires.push(child);

    if (child instanceof THREE.Mesh && child.userData.originalMaterial) {
      const original = child.userData.originalMaterial as THREE.Material | THREE.Material[];
      if (child.material !== original) {
        disposeMaterials(child.material);
        child.material = original;
      }
    }
  });

  for (const wire of wires) {
    wire.removeFromParent();
    disposeObject(wire, false);
  }
}

export function positionModel(object: THREE.Object3D, view: PreviewView) {
  object.position.set(0, 0, 0);
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());

  if (view === "plate") {
    object.position.set(-center.x, -box.min.y, -center.z);
    return;
  }

  object.position.set(-center.x, -center.y, -center.z);
}

export function measureModel(object: THREE.Object3D) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  const boxSize = box.getSize(new THREE.Vector3());

  // X permanece a largura; a rotação leva a profundidade (Y do OpenSCAD) para Z e a altura para Y.
  const size: ModelSize = {
    width: boxSize.x,
    depth: boxSize.z,
    height: boxSize.y,
  };

  return { box, size };
}

export function addWireframe(root: THREE.Object3D) {
  const meshes: THREE.Mesh[] = [];
  root.traverse((child) => {
    if (child instanceof THREE.Mesh && child.name !== "mesh-wire") meshes.push(child);
  });

  for (const mesh of meshes) {
    mesh.material = new THREE.MeshStandardMaterial({
      color: "#8b93a3",
      roughness: 0.72,
      metalness: 0.04,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });

    const wire = new THREE.Mesh(
      mesh.geometry,
      new THREE.MeshBasicMaterial({ color: "#f4f4f5", wireframe: true }),
    );
    wire.name = "mesh-wire";
    mesh.add(wire);
  }
}

function rememberMaterials(root: THREE.Object3D) {
  root.traverse((child) => {
    if (child instanceof THREE.Mesh && child.userData.originalMaterial === undefined) {
      child.userData.originalMaterial = child.material;
    }
  });
}
