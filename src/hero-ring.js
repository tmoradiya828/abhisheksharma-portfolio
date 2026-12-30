import * as THREE from 'three';
import { gsap, isMobile } from './lib/util.js';
import { films } from './data.js';

/**
 * Hero ring — 8 muted, looping work films on a large horizontal cylinder.
 * The camera sits inside the cylinder, so far screens pass behind the portrait
 * and the near ones curve out to the edges.  Runs only while the hero is visible.
 */
export function initHeroRing() {
  const canvas = document.getElementById('ringCanvas');
  const hero = document.getElementById('hero');
  if (!canvas || !hero) return () => {};

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    // No WebGL — the CSS gradient behind the portrait stays as the static hero.
    return () => {};
  }

  const small = isMobile();
  const reduced = document.documentElement.classList.contains('reduced');
  const count = small ? 5 : 8;
  const R = small ? 5.0 : 5.3; // cylinder radius
  const screenW = small ? 4.6 : 4.3; // arc width of one screen
  const screenH = screenW * 9 / 16;
  const yLevel = 0.52;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.setClearColor(0x07080c, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07080c, 5.0, 11.5);

  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 60);
  camera.position.set(0, 0.34, 0);

  const group = new THREE.Group();
  scene.add(group);

  // Build one bent plane that follows the cylinder's curvature.
  function makeCurvedGeometry(w, h, radius, segs = 28) {
    const geo = new THREE.PlaneGeometry(w, h, segs, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const a = x / radius;
      pos.setX(i, Math.sin(a) * radius);
      pos.setZ(i, radius * (1 - Math.cos(a)));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }

  const geometry = makeCurvedGeometry(screenW, screenH, R);
  const bezelGeo = makeCurvedGeometry(screenW * 1.035, screenH * 1.06, R);
  const bezelMat = new THREE.MeshBasicMaterial({ color: 0x0d1018, fog: true, transparent: true, opacity: 0.92 });

  const videos = [];
  const textures = [];

  for (let i = 0; i < count; i++) {
    const n = String((i % films.length) + 1).padStart(2, '0');
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.preload = 'auto';
    video.src = `/media/film-${n}${small ? '-m' : ''}.mp4`;
    video.playbackRate = 1.35;
    video.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;';
    video.setAttribute('aria-hidden', 'true');
    video.tabIndex = -1;
    document.body.appendChild(video);
    videos.push(video);

    const texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    textures.push(texture);

    const theta = (i / count) * Math.PI * 2;

    const holder = new THREE.Group();
    holder.position.set(Math.sin(theta) * R, yLevel, -Math.cos(theta) * R);
    holder.rotation.y = -theta;

    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.z = -0.015;
    holder.add(bezel);

    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xb4b4b4, // softly dimmed
      fog: true,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geometry, mat);
    holder.add(mesh);

    group.add(holder);
  }

  let running = false;
  let visible = false;
  let rafId = 0;
  let last = 0;
  let started = false;

  function resize() {
    const w = hero.clientWidth || window.innerWidth;
    const h = hero.clientHeight || window.innerHeight;
    const aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    // On tall/narrow screens widen the lens so the far screens remain readable.
    camera.fov = aspect < 1.05 ? 68 : aspect < 1.45 ? 58 : 50;
    camera.updateProjectionMatrix();
  }

  function render(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    group.rotation.y += dt * 0.052;
    renderer.render(scene, camera);
  }

  function tick(time) {
    // gsap.ticker passes seconds
    render(time * 1000);
  }

  function start() {
    if (started) return;
    started = true;
    videos.forEach((v) => {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    });
    gsap.ticker.add(tick);
  }

  function stop() {
    if (!started) return;
    gsap.ticker.remove(tick);
    videos.forEach((v) => v.pause());
    started = false;
  }

  function setRunning(on) {
    running = on;
    if (on) {
      if (!visible) return;
      last = performance.now();
      start();
      canvas.classList.add('is-live');
    } else {
      stop();
    }
  }

  resize();
  group.rotation.y = 0.5;
  renderer.render(scene, camera);

  if (reduced) {
    // static version: a single frame, no video playback, no rotation
    canvas.classList.add('is-live');
    videos.forEach((v) => {
      v.preload = 'none';
    });
    return () => {};
  }

  const ro = new ResizeObserver(resize);
  ro.observe(hero);
  window.addEventListener('resize', resize);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        visible = entry.isIntersecting;
        setRunning(visible);
        if (!visible) canvas.classList.add('is-paused');
        else canvas.classList.remove('is-paused');
      });
    },
    { threshold: 0.02 }
  );
  io.observe(hero);

  // Pause when the tab is hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (visible) start();
  });

  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('resize', resize);
    videos.forEach((v) => v.remove());
    textures.forEach((t) => t.dispose());
    geometry.dispose();
    bezelGeo.dispose();
    renderer.dispose();
  };
}
