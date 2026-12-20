import * as THREE from "three";
import { fitIssues, usableFootprint, type ModelSize, type Printer } from "@/lib/printers";

export function addPlate(parent: THREE.Object3D, printer: Printer, size: ModelSize | null) {
  const group = new THREE.Group();
  group.name = "plate";

  const width = printer.plate.x;
  const depth = printer.plate.y;
  const overflows = size ? fitIssues(printer, size).length > 0 : false;
  const thickness = Math.min(4, Math.max(width, depth) * 0.012);

  const slabMaterial = new THREE.MeshStandardMaterial({
    color: overflows ? "#4a3034" : "#2c313a",
    roughness: 0.92,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(width, thickness, depth), slabMaterial);
  slab.position.y = -thickness / 2;
  group.add(slab);
  group.add(buildGrid(width, depth));
  group.add(buildBorder(width, depth, overflows ? "#ef4444" : "#d4d4d8", 0.08));

  const usable = usableFootprint(printer);
  if (usable.x < width - 0.5 || usable.y < depth - 0.5) {
    group.add(buildBorder(usable.x, usable.y, "#71717a", 0.12));
  }

  parent.add(group);
}

function buildGrid(width: number, depth: number) {
  const step = 10;
  const y = 0.05;
  const positions: number[] = [];
  const halfW = width / 2;
  const halfD = depth / 2;

  for (const x of gridCoords(halfW, step)) {
    positions.push(x, y, -halfD, x, y, halfD);
  }

  for (const z of gridCoords(halfD, step)) {
    positions.push(-halfW, y, z, halfW, y, z);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: "#525866" }));
}

function gridCoords(half: number, step: number) {
  const coords = [-half];
  const start = Math.ceil((-half + 0.01) / step) * step;

  for (let value = start; value < half - 0.01; value += step) {
    coords.push(value);
  }

  coords.push(half);
  return coords;
}

function buildBorder(width: number, depth: number, color: string, y: number) {
  const halfW = width / 2;
  const halfD = depth / 2;
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-halfW, y, -halfD),
      new THREE.Vector3(halfW, y, -halfD),
      new THREE.Vector3(halfW, y, halfD),
      new THREE.Vector3(-halfW, y, halfD),
    ]),
    new THREE.LineBasicMaterial({ color }),
  );
}
