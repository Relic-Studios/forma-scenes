import './style.css';
import { initScene, startRenderLoop, getSplatMesh, getCamera } from './scene.js';
import {
  initSmoothScroll,
  initScrollProgress,
  initHeroAnimation,
  initScrollReveal,
  initSplatScrollTransforms,
  initVideoAutoplay,
  initOverlayFade,
} from './scroll.js';
import { initSpotlights } from './spotlight.js';

function init() {
  const container = document.getElementById('splat-container');
  const loader = document.getElementById('loader');

  initSmoothScroll();

  const isMobile = window.innerWidth < 1024;

  if (!isMobile && container) {
    const { splatMesh, camera } = initScene(container);
    startRenderLoop();
    initSplatScrollTransforms(splatMesh, camera);

    splatMesh.initialized.then(() => {
      setTimeout(() => {
        if (loader) loader.classList.add('hidden');
      }, 300);
    });
  } else {
    if (container) {
      container.style.background = 'radial-gradient(ellipse at center, #1a1a2e 0%, #050505 70%)';
    }
  }

  setTimeout(() => {
    if (loader) loader.classList.add('hidden');
  }, 6000);

  initScrollProgress();
  initHeroAnimation();
  initScrollReveal();
  initVideoAutoplay();
  initOverlayFade();
  initSpotlights();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
