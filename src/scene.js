import * as THREE from 'three';
import { SplatMesh, SparkRenderer } from '@sparkjsdev/spark';

let renderer, sparkRenderer, scene, camera, splatMesh;

export function initScene(container) {
  renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  container.appendChild(renderer.domElement);
  renderer.setSize(window.innerWidth, window.innerHeight);

  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 0, 1.5);
  camera.lookAt(0, 0, 0);

  sparkRenderer = new SparkRenderer({ renderer });
  scene.add(sparkRenderer);

  splatMesh = new SplatMesh({
    url: import.meta.env.BASE_URL + 'splats/wisteria.spz',
    onLoad: (mesh) => {
      console.log('Splat loaded:', mesh.numSplats, 'splats');
    },
  });
  scene.add(splatMesh);

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  // Re-render on scroll (camera moves)
  window.addEventListener('scroll', () => { needsRender = true; }, { passive: true });

  return { renderer, scene, camera, splatMesh };
}

let needsRender = true;
let renderTimeout = null;

export function markDirty() {
  needsRender = true;
}

export function startRenderLoop() {
  // Initial burst — render first few seconds continuously for splat sort to settle
  let startTime = performance.now();

  function animate() {
    requestAnimationFrame(animate);

    const elapsed = performance.now() - startTime;

    // Render continuously for first 5s (splat loading/sorting), then only on demand
    if (elapsed < 5000 || needsRender) {
      sparkRenderer.render(scene, camera);
      needsRender = false;

      // Auto-stop after a few frames of no changes
      clearTimeout(renderTimeout);
      renderTimeout = setTimeout(() => { needsRender = false; }, 100);
    }
  }
  animate();
}

export function getSplatMesh() { return splatMesh; }
export function getCamera() { return camera; }
export function getRenderer() { return renderer; }
