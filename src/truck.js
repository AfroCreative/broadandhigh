import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createStage, mesh, mat, canvasTexture, reduced, isDark } from "./stage.js";

const box = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, r);

function signTexture(open) {
  return canvasTexture(512, 144, (g, w, h) => {
    g.fillStyle = open ? "#d6402b" : "#33413a"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff";
    g.font = '900 96px "Anybody", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(open ? "OPEN" : "CLOSED", w / 2, h / 2 + 8, w - 50);
  });
}

function buildTruck() {
  const truck = new THREE.Group();
  const body = new THREE.Group();
  truck.add(body);
  const yellow = mat(0xffb00f, 0.38), white = mat(0xffffff, 0.5), dark = mat(0x12211c, 0.7), red = mat(0xd6402b, 0.6);

  // Side profile with a real opening for the serving window
  const s = new THREE.Shape();
  s.moveTo(-2.15, 0.45); s.lineTo(-2.15, 2.5); s.quadraticCurveTo(-2.15, 2.65, -2, 2.65);
  s.lineTo(1.05, 2.65); s.quadraticCurveTo(1.2, 2.65, 1.2, 2.5); s.lineTo(1.2, 2.12);
  s.lineTo(1.62, 2.12); s.quadraticCurveTo(1.78, 2.12, 1.85, 1.98);
  s.lineTo(2.2, 1.28); s.quadraticCurveTo(2.27, 1.16, 2.27, 1.0); s.lineTo(2.27, 0.45); s.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-1.75, 1.25); hole.lineTo(0.75, 1.25); hole.lineTo(0.75, 2.2); hole.lineTo(-1.75, 2.2); hole.closePath();
  s.holes.push(hole);
  const shell = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 10 });
  shell.translate(0, 0, -0.8);
  body.add(mesh(shell, yellow));

  // Kitchen
  const wall = mat(0xfff0c4, 0.8, { emissive: 0xffc966, emissiveIntensity: 0.25 });
  body.add(mesh(new THREE.BoxGeometry(2.6, 1.05, 0.05), wall, -0.5, 1.72, -0.6));
  body.add(mesh(new THREE.BoxGeometry(2.4, 0.04, 0.3), mat(0xa86c2c), -0.5, 1.93, -0.45));
  [[-1.4, 0xd6402b], [-1.18, 0x0a7a50], [-0.98, 0xffffff], [0.15, 0xd6402b], [0.36, 0xffb00f]].forEach(([x, c]) =>
    body.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.18, 16), mat(c, 0.4), x, 2.04, -0.42)));
  const cook = new THREE.Group();
  cook.add(mesh(new THREE.CapsuleGeometry(0.24, 0.3, 6, 16), red, 0, 1.25, 0));
  cook.add(mesh(new THREE.SphereGeometry(0.19, 24, 16), mat(0x7a4526), 0, 1.72, 0));
  cook.add(mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.15, 20), white, 0, 1.88, 0));
  cook.position.set(-0.35, -0.2, 0.25);
  body.add(cook);
  const kitchenLight = new THREE.PointLight(0xffc25c, 3, 5, 1.6);
  kitchenLight.position.set(-0.5, 2.05, 0.45);
  body.add(kitchenLight);

  const shutter = new THREE.Group();
  for (let i = 0; i < 7; i++) shutter.add(mesh(box(2.5, 0.13, 0.05, 0.02), mat(0xdfe6e2, 0.35, { metalness: 0.3 }), 0, -0.068 - i * 0.136, 0));
  shutter.position.set(-0.5, 2.2, 0.76);
  body.add(shutter);

  body.add(mesh(box(2.75, 0.08, 0.42), white, -0.5, 1.22, 0.98));
  const awning = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const strip = mesh(box(0.305, 0.045, 0.85, 0.02), i % 2 ? white : red, -1.22 + i * 0.305, 0, 0.42);
    const flap = mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.04, 20, 1, false, -Math.PI / 2, Math.PI), i % 2 ? white : red, -1.22 + i * 0.305, 0, 0.84);
    flap.rotation.x = Math.PI / 2; 
    awning.add(strip, flap);
  }
  awning.position.set(-0.5, 2.32, 0.84);
  body.add(awning);

  // Trim, glass, lights
  body.add(mesh(box(4.5, 0.26, 1.76), white, 0.06, 0.66, 0));
  body.add(mesh(box(4.7, 0.12, 1.8), dark, 0.08, 0.48, 0));
  const glass = mat(0xbfe6f5, 0.1, { metalness: 0.1 });
  const win = new THREE.Shape();
  win.moveTo(1.3, 1.3); win.lineTo(2.05, 1.3); win.lineTo(1.72, 1.96); win.lineTo(1.3, 1.96); win.closePath();
  const side = new THREE.ExtrudeGeometry(win, { depth: 1.74, bevelEnabled: false }); side.translate(0, 0, -0.87);
  body.add(mesh(side, glass));
  const shield = mesh(new THREE.BoxGeometry(0.03, 0.72, 1.35), glass, 2.085, 1.63, 0);
  shield.rotation.z = Math.atan2(0.35, 0.7);
  body.add(shield);
  const lamp = mat(0xfff7d6, 0.3, { emissive: 0xffe9a0, emissiveIntensity: 0 });
  [-0.55, 0.55].forEach((z) => {
    const l = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 24), lamp, 2.33, 0.95, z);
    l.rotation.z = Math.PI / 2; body.add(l);
  });
  const vent = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 20), mat(0x9aa8a1, 0.35, { metalness: 0.5 }), -1.6, 2.82, -0.3);
  const cap = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 20), mat(0x9aa8a1, 0.35, { metalness: 0.5 }), -1.6, 3.0, -0.3);
  body.add(vent, cap);

  const signMat = mat(0xffffff, 0.5, { emissive: 0xffffff, emissiveIntensity: 0.1 });
  const sign = mesh(new THREE.BoxGeometry(1.75, 0.49, 0.12), [red, red, red, red, signMat, red], -0.2, 3.02, 0.45);
  body.add(sign);

  // String lights along the roof
  const bulb = mat(0xfff0b8, 0.3, { emissive: 0xffd061, emissiveIntensity: 0.2 });
  for (let i = 0; i < 12; i++) body.add(mesh(new THREE.SphereGeometry(0.055, 12, 10), bulb, -2.05 + i * 0.28, 2.6 - Math.abs(Math.sin(i * 1.05)) * 0.07, 0.92));

  const wheels = [];
  [-1.35, 1.45].forEach((x) => [-0.78, 0.78].forEach((z) => {
    const w = new THREE.Group();
    const tire = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 40), dark); tire.rotation.x = Math.PI / 2;
    const hub = mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.33, 24), mat(0xe9eeea, 0.3, { metalness: 0.3 })); hub.rotation.x = Math.PI / 2;
    w.add(tire, hub);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const nut = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8), dark, Math.cos(a) * 0.14, Math.sin(a) * 0.14); nut.rotation.x = Math.PI / 2;
      w.add(nut);
    }
    w.position.set(x, 0.45, z);
    truck.add(w); wheels.push(w);
  }));
  return { truck, body, wheels, shutter, awning, cook, kitchenLight, wall, lamp, bulb, signMat };
}

export function startTruck() {
  const canvas = document.getElementById("truck-canvas");
  const cell = document.getElementById("truck-cell");
  const t = buildTruck();
  let x = reduced.matches ? 0 : -16, speed = 0, openness = 0, open = false, hop = 0, px = 0, turn = -0.42;

  const stage = createStage({
    canvas, host: canvas.parentElement, cell, distance: 9, height: 1.5, lookY: 1.42, frameWidth: 5.9, frameHeight: 3.6,
    onFrame(dt, time) {
      const before = x;
      x += (0 - x) * (1 - Math.exp(-dt * 2.1));
      if (Math.abs(x) < 0.004) x = 0;
      const v = dt ? (x - before) / dt : 0;
      const brake = THREE.MathUtils.clamp((speed - v) * 0.012, -0.05, 0.05);
      speed += (v - speed) * Math.min(1, dt * 8);
      t.truck.position.x = x;
      t.wheels.forEach((w) => (w.rotation.z -= (x - before) / 0.45));
      t.body.rotation.z = -brake;
      hop = Math.max(0, hop - dt * 1.8);
      t.truck.position.y = reduced.matches ? 0 : Math.abs(Math.sin(hop * Math.PI * 2)) * hop * 0.4;
      const parked = Math.abs(x) < 0.15;
      const target = open && parked ? 1 : 0;
      openness = reduced.matches ? target : openness + (target - openness) * (1 - Math.exp(-dt * 4));
      t.shutter.scale.y = Math.max(0.04, 1 - openness);
      t.awning.rotation.x = THREE.MathUtils.lerp(1.42, 0.42, openness);
      if (!reduced.matches) {
        t.cook.rotation.y = Math.sin(time * 1.3) * 0.35;
        t.cook.position.y = -0.2 + Math.sin(time * 2.6) * 0.02;
        turn += (-0.42 + px * 0.35 - turn) * Math.min(1, dt * 4);
      }
      t.truck.rotation.y = turn;
    },
  });
  stage.scene.add(t.truck);
  stage.key.position.set(3, 9, 7);

  function theme() {
    const d = isDark();
    stage.scene.environmentIntensity = d ? 0.28 : 0.75;
    stage.key.color.set(d ? 0x9aa6ff : 0xfff4dd);
    stage.key.intensity = d ? 0.7 : 2.2;
    stage.ground.material.opacity = d ? 0.45 : 0.3;
    t.lamp.emissiveIntensity = d ? 3 : 0;
    t.bulb.emissiveIntensity = d ? 3 : 0.25;
    t.wall.emissiveIntensity = d ? 0.85 : 0.25;
    t.kitchenLight.intensity = d ? 9 : 3;
    t.signMat.emissiveIntensity = d ? 0.75 : 0.15;
    stage.resize();
  }
  function setOpen(value) {
    open = value;
    document.fonts.load('900 96px "Anybody"').finally(() => {
      t.signMat.map?.dispose();
      t.signMat.map = t.signMat.emissiveMap = signTexture(open);
      t.signMat.needsUpdate = true;
    });
  }
  addEventListener("themechange", theme);
  addEventListener("pointermove", (e) => (px = (e.clientX / innerWidth) * 2 - 1), { passive: true });
  cell.addEventListener("click", () => (hop = 1));
  theme();
  return { setOpen };
}
