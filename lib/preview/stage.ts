import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const background = "#20242c";

export function createPreviewScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  return scene;
}

export function createPreviewCamera() {
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 10000);
  camera.position.set(80, 80, 80);
  return camera;
}

export function createPreviewRenderer(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);
  return renderer;
}

export function addPreviewLights(scene: THREE.Scene) {
  scene.add(new THREE.AmbientLight(0xffffff, 2));

  const light = new THREE.DirectionalLight(0xffffff, 3);
  light.position.set(50, 100, 50);
  scene.add(light);
}

export function createPreviewControls(camera: THREE.Camera, element: HTMLElement) {
  const controls = new OrbitControls(camera, element);
  controls.enableDamping = true;
  return controls;
}

export function observePreviewSize(
  container: HTMLElement,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
) {
  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  return () => observer.disconnect();
}

export function startPreviewLoop(
  scene: THREE.Scene,
  camera: THREE.Camera,
  renderer: THREE.WebGLRenderer,
  controls: OrbitControls,
) {
  let animationId = 0;

  function animate() {
    animationId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  return () => cancelAnimationFrame(animationId);
}

export function mountPreviewStage(container: HTMLElement) {
  const scene = createPreviewScene();
  const camera = createPreviewCamera();
  const renderer = createPreviewRenderer(container);
  addPreviewLights(scene);
  const controls = createPreviewControls(camera, renderer.domElement);
  const stopResize = observePreviewSize(container, camera, renderer);
  const stopLoop = startPreviewLoop(scene, camera, renderer, controls);

  return {
    scene,
    camera,
    controls,
    unmount() {
      stopResize();
      stopLoop();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
