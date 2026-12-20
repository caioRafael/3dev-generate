import * as THREE from "three";

export function disposeMaterials(material: THREE.Material | THREE.Material[]) {
  for (const item of Array.isArray(material) ? material : [material]) {
    if (item instanceof THREE.SpriteMaterial && item.map) item.map.dispose();
    item.dispose();
  }
}

export function disposeObject(object: THREE.Object3D, disposeGeometries = true) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  object.traverse((child) => {
    if (child instanceof THREE.Mesh && child.userData.originalMaterial) {
      const original = child.userData.originalMaterial as THREE.Material | THREE.Material[];
      for (const item of Array.isArray(original) ? original : [original]) {
        materials.add(item);
      }
    }

    if (
      child instanceof THREE.Mesh ||
      child instanceof THREE.Line ||
      child instanceof THREE.LineLoop ||
      child instanceof THREE.LineSegments
    ) {
      geometries.add(child.geometry);
      for (const item of Array.isArray(child.material) ? child.material : [child.material]) {
        materials.add(item);
      }
    }

    if (child instanceof THREE.Sprite) {
      materials.add(child.material);
    }
  });

  if (disposeGeometries) {
    for (const geometry of geometries) geometry.dispose();
  }

  for (const material of materials) {
    if (material instanceof THREE.SpriteMaterial && material.map) material.map.dispose();
    material.dispose();
  }
}
