import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { splitChars } from './text.js';

gsap.registerPlugin(ScrollTrigger);

let lenis;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function initSmoothScroll() {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    touchMultiplier: 2,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      bar.style.width = `${self.progress * 100}%`;
    },
  });
}

export function initHeroAnimation() {
  const title = document.querySelector('.hero-title[data-split]');
  if (!title) return;

  const chars = splitChars(title);

  gsap.fromTo(
    chars,
    { opacity: 0, y: 40 },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.04,
      ease: 'expo.out',
      delay: 0.5,
    }
  );

  gsap.fromTo(
    '.hero-subtitle',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', delay: 0.9 }
  );

  gsap.fromTo(
    '.hero-description',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', delay: 1.1 }
  );

  gsap.fromTo(
    '.scroll-indicator',
    { opacity: 0 },
    { opacity: 0.3, duration: 1, ease: 'power2.out', delay: 1.5 }
  );
}

export function initScrollReveal() {
  const reveals = document.querySelectorAll('[data-reveal]');

  reveals.forEach((el) => {
    gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'expo.out',
    });
  });
}

export function initSplatScrollTransforms(splatMesh, camera) {
  if (!splatMesh || !camera) return;

  const initialZ = camera.position.z;
  const initialY = camera.position.y;

  // Full-page camera dolly — push forward into the scene as user scrolls
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      const p = self.progress;
      // Dolly forward: move camera along its look direction (negative Z in camera space)
      camera.position.z = lerp(initialZ, initialZ - 2.5, p);
      // Slight vertical rise as we push in
      camera.position.y = lerp(initialY, initialY + 0.3, p);
    },
  });

  // Hide scroll indicator on scroll
  ScrollTrigger.create({
    trigger: '#statement',
    start: 'top 90%',
    onEnter: () => {
      gsap.to('.scroll-indicator', { opacity: 0, duration: 0.4 });
    },
  });
}

/**
 * Fade the background overlay as the user scrolls past the hero,
 * gradually darkening the splat background behind content sections.
 */
export function initOverlayFade() {
  const content = document.querySelector('.content');
  if (!content) return;

  ScrollTrigger.create({
    trigger: '#vision',
    start: 'top bottom',
    end: 'top 20%',
    onUpdate: (self) => {
      content.style.setProperty('--overlay-opacity', self.progress * 0.85);
    },
  });
}

export function initVideoAutoplay() {
  const video = document.getElementById('hero-video');
  const playBtn = document.getElementById('video-play-btn');
  if (!video) return;

  ScrollTrigger.create({
    trigger: '#video-section',
    start: 'top 60%',
    onEnter: () => {
      video.play().catch(() => {});
      if (playBtn) playBtn.classList.add('hidden');
    },
    onLeaveBack: () => {
      video.pause();
      if (playBtn) playBtn.classList.remove('hidden');
    },
  });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      video.play().catch(() => {});
      playBtn.classList.add('hidden');
    });
  }
}
