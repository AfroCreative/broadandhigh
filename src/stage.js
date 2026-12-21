import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export const isDark = () => document.documentElement.dataset.theme === "dark";

export const mat = (color, roughness = 0.65, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Repeatable random numbers, so the food looks the same on every visit
export function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A transparent canvas that fills `host`, framed so the subject sits inside `cell`.
 * Objects can travel beyond the cell without being cut off.
 */
export function createStage({ canvas, host, cell, fov = 26, distance, height, lookY, frameWidth, frameHeight, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(4, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 });
  scene.add(key);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.28 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  function resize() {
    const h = host.getBoundingClientRect();
    const c = cell.getBoundingClientRect();
    if (!h.width || !c.width || !c.height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(h.width, h.height, false);
    // Back off until the whole subject fits the cell in both directions
    const aspect = c.width / c.height;
    const tan = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const d = Math.max(frameHeight / 2 / tan, frameWidth / 2 / tan / aspect, distance);
    camera.aspect = aspect;
    camera.position.set(0, lookY + height * (d / distance), d);
    camera.lookAt(0, lookY, 0);
    camera.setViewOffset(c.width, c.height, h.left - c.left, h.top - c.top, h.width, h.height);
    draw();
  }

  let visible = false, raf = 0, last = 0;
  function draw() { renderer.render(scene, camera); }
  function loop(now) {
    raf = visible ? requestAnimationFrame(loop) : 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    onFrame(dt, now / 1000);
    draw();
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }).observe(host);
  const ro = new ResizeObserver(resize);
  ro.observe(host); ro.observe(cell);

  return { scene, camera, key, ground, renderer, resize };
}
