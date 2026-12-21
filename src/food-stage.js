import * as THREE from "three";
import { createStage, canvasTexture, reduced, isDark } from "./stage.js";
import { dishes } from "./food.js";

const bounceOut = (t) => { const c = 1.4; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

export function startFood() {
  const canvas = document.getElementById("food-canvas");
  const built = [], puffs = [];
  let current = -1, leaving = -1, wanted = 0, waited = 0, clock = 0, exit = 1, px = 0, py = 0, spin = 0;
  const table = new THREE.Group();

  function get(i) {
    if (!built[i]) {
      const d = dishes[i]();
      d.children.forEach((c) => (c.userData.y = c.position.y));
      d.visible = false; table.add(d); built[i] = d;
    }
    return built[i];
  }
  function assemble(dish, t) {
    dish.children.forEach((c, n) => {
      const k = THREE.MathUtils.clamp((t - c.userData.order * 0.17) / 0.6, 0, 1);
      c.visible = k > 0;
      c.position.y = c.userData.y + (1 - (k < 1 ? bounceOut(k) : 1)) * 4.5;
      c.rotation.y = c.userData.turn === undefined ? ((c.userData.turn = c.rotation.y), c.rotation.y) : c.userData.turn + (1 - k) * (n % 2 ? 1.6 : -1.6);
    });
  }

  const stage = createStage({
    canvas, host: canvas.parentElement, cell: document.getElementById("food-cell"),
    distance: 9, height: 5.2, lookY: 0.85, frameWidth: 4.7, frameHeight: 4.3,
    onFrame(dt, time) {
      // Wait a beat, so scrolling straight past a dish doesn't start it
      waited += dt;
      if (wanted !== current && (waited > 0.12 || current < 0)) {
        if (leaving >= 0) built[leaving].visible = false;
        leaving = current; exit = 0; current = wanted; clock = 0;
        get(current).visible = true;
      }
      if (current < 0) return;
      clock += dt; exit = Math.min(1, exit + dt * 3.2);
      if (leaving >= 0) {
        const d = built[leaving], e = exit * exit;
        d.position.x = e * 7; d.rotation.z = -e * 0.5;
        if (exit >= 1 || reduced.matches) { d.visible = false; d.position.x = d.rotation.z = 0; leaving = -1; }
      }
      const d = built[current];
      assemble(d, reduced.matches ? 99 : clock - 0.12);
      if (!reduced.matches) {
        spin += dt * 0.16;
        table.rotation.y += (Math.sin(spin) * 0.55 + px * 0.5 - table.rotation.y) * Math.min(1, dt * 3);
        table.rotation.x += (py * 0.08 - table.rotation.x) * Math.min(1, dt * 3);
        puffs.forEach((p, i) => {
          const life = (time * 0.22 + i / puffs.length) % 1;
          p.position.set(Math.sin(i * 9 + time * 0.5) * 0.5 + Math.sin(i * 5) * 0.6, 1.2 + life * 2.3, Math.cos(i * 7) * 0.5);
          p.scale.setScalar(0.7 + life * 1.5);
          p.material.opacity = Math.sin(life * Math.PI) * 0.2 * THREE.MathUtils.clamp(clock - 1.4, 0, 1);
        });
      }
    },
  });
  stage.scene.add(table);
  const soft = canvasTexture(128, 128, (g) => {
    const c = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    c.addColorStop(0, "rgba(255,255,255,1)"); c.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = c; g.fillRect(0, 0, 128, 128);
  });
  for (let i = 0; i < 7; i++) {
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, transparent: true, opacity: 0, depthWrite: false }));
    puffs.push(p); stage.scene.add(p);
  }

  function theme() {
    const d = isDark();
    stage.scene.environmentIntensity = d ? 0.4 : 0.7;
    stage.key.color.set(d ? 0xffc98a : 0xfff4e0);
    stage.key.intensity = d ? 2.6 : 2.3;
    stage.ground.material.opacity = d ? 0.5 : 0.25;
    stage.resize();
  }
  addEventListener("themechange", theme);
  addEventListener("pointermove", (e) => { px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  theme();
  // Build the rest while the browser is idle
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 300));
  const next = (i) => i < dishes.length && idle(() => { get(i); next(i + 1); });
  get(0); next(1);
  return (i) => { wanted = i; waited = 0; };
}
