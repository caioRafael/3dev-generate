import * as THREE from "three";
import { formatMillimeters, type ModelSize } from "@/lib/printers";

export function addDimensions(parent: THREE.Object3D, box: THREE.Box3, size: ModelSize) {
  const group = new THREE.Group();
  group.name = "dimensions";

  const span = Math.max(size.width, size.depth, size.height, 1);
  const gap = span * 0.14;
  const labelHeight = Math.max(gap * 0.85, 4);
  const { min, max } = box;

  addMeasure(
    group,
    new THREE.Vector3(min.x, max.y + gap * 0.35, max.z),
    new THREE.Vector3(max.x, max.y + gap * 0.35, max.z),
    `${formatMillimeters(size.width)} mm`,
    labelHeight,
    new THREE.Vector3(0, labelHeight * 0.55, 0),
  );
  addMeasure(
    group,
    new THREE.Vector3(max.x + gap, min.y, min.z),
    new THREE.Vector3(max.x + gap, min.y, max.z),
    `${formatMillimeters(size.depth)} mm`,
    labelHeight,
    new THREE.Vector3(labelHeight * 0.7, 0, 0),
  );
  addMeasure(
    group,
    new THREE.Vector3(max.x + gap, min.y, max.z + gap),
    new THREE.Vector3(max.x + gap, max.y, max.z + gap),
    `${formatMillimeters(size.height)} mm`,
    labelHeight,
    new THREE.Vector3(labelHeight * 0.75, 0, labelHeight * 0.35),
  );

  parent.add(group);
}

function addMeasure(
  group: THREE.Group,
  start: THREE.Vector3,
  end: THREE.Vector3,
  label: string,
  labelHeight: number,
  labelOffset: THREE.Vector3,
) {
  const material = new THREE.LineBasicMaterial({ color: "#e4e4e7" });
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([start, end]), material));

  const axis = end.clone().sub(start).normalize();
  const tickDirection =
    Math.abs(axis.y) > 0.5
      ? new THREE.Vector3(1, 0, 0)
      : Math.abs(axis.x) > 0.5
        ? new THREE.Vector3(0, 0, 1)
        : new THREE.Vector3(1, 0, 0);
  const tick = Math.max(labelHeight * 0.18, 1.5);

  for (const point of [start, end]) {
    group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          point.clone().addScaledVector(tickDirection, -tick),
          point.clone().addScaledVector(tickDirection, tick),
        ]),
        material,
      ),
    );
  }

  const sprite = makeLabel(label, labelHeight);
  sprite.position.copy(start).add(end).multiplyScalar(0.5).add(labelOffset);
  group.add(sprite);
}

function makeLabel(text: string, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");

  if (!context) {
    return new THREE.Sprite();
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.font = "600 64px sans-serif";
  const textWidth = context.measureText(text).width;
  const boxWidth = Math.min(canvas.width - 8, textWidth + 48);
  const boxHeight = 96;
  const boxX = (canvas.width - boxWidth) / 2;
  const boxY = (canvas.height - boxHeight) / 2;

  context.fillStyle = "rgba(24, 24, 27, 0.88)";
  context.beginPath();
  context.roundRect(boxX, boxY, boxWidth, boxHeight, 20);
  context.fill();
  context.fillStyle = "#fafafa";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }),
  );
  sprite.scale.set(height * (canvas.width / canvas.height), height, 1);
  return sprite;
}
