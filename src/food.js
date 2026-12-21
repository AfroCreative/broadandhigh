import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mesh, mat, canvasTexture, random } from "./stage.js";

// Each dish is a group whose children drop in one after another.
// userData.order sets when a part lands.
const part = (group, object, order) => { object.userData.order = order; group.add(object); return object; };

const toasted = (base, spots, seed, count = 90) => canvasTexture(512, 512, (g, w, h) => {
  const r = random(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, s = 6 + r() * r() * 50;
    const c = g.createRadialGradient(x, y, 0, x, y, s);
    c.addColorStop(0, spots); c.addColorStop(1, spots.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = c; g.fillRect(x - s, y - s, s * 2, s * 2);
  }
});

function lumpy(size, seed, amount = 0.25, detail = 2) {
  const g = new THREE.IcosahedronGeometry(size, detail), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const n = Math.sin(v.x * 5 + seed) * Math.sin(v.y * 6 + seed * 2) * Math.sin(v.z * 5 + seed * 3);
    v.multiplyScalar(size * (1 + n * amount * 2)); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// A ruffled leaf
function leaf(size, seed) {
  const g = new THREE.CircleGeometry(size, 40, 0, Math.PI * 2);
  const rings = new THREE.RingGeometry(0.01, size, 40, 6), p = rings.attributes.position;
  g.dispose();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), r = Math.hypot(x, y) / size;
    p.setZ(i, Math.sin(a * 7 + seed) * 0.13 * r * r * (size / 0.5) + r * r * 0.12);
  }
  rings.computeVertexNormals();
  return rings;
}

const board = () => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(2.05, 1.98, 0.16, 72), mat(0x8a4f26, 0.6), 0, 0.08, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.02, 72), mat(0xa9673a, 0.7), 0, 0.165, 0));
  return g;
};

function quesadilla() {
  const dish = new THREE.Group();
  part(dish, board(), 0);
  const tex = toasted("#eebf74", "rgba(140,72,20,0.55)", 4);
  tex.repeat.set(0.31, 0.31); tex.offset.set(0.5, 0.5);
  const tortilla = [mat(0xffffff, 0.75, { map: tex }), mat(0xe2a957, 0.8)];
  const cheese = mat(0xffb51f, 0.32), beef = mat(0x6d3217, 0.75), herb = mat(0x2f8f3f, 0.7);
  const sector = (r, depth, wave = 0) => {
    const s = new THREE.Shape(); s.moveTo(0, 0);
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * (Math.PI / 2), q = r + Math.sin(i * 1.7) * wave;
      s.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.03, bevelSegments: 3 });
    g.rotateX(-Math.PI / 2);
    return g;
  };
  const crust = sector(1.5, 0.05), melt = sector(1.5, 0.07, 0.06), r = random(9);
  const layers = [0, 1, 2, 3].map(() => new THREE.Group());
  for (let q = 0; q < 4; q++) {
    const spin = (q * Math.PI) / 2, mid = spin + Math.PI / 4, out = q === 3 ? 0.42 : 0.09;
    const place = (o, layer, y) => {
      const w = new THREE.Group();
      w.add(o); w.rotation.y = spin; w.position.set(Math.cos(mid) * out, y, -Math.sin(mid) * out);
      layers[layer].add(w);
    };
    place(mesh(crust, tortilla), 0, 0.22);
    place(mesh(melt, cheese), 1, 0.33);
    const bits = new THREE.Group();
    for (let i = 0; i < 30; i++) {
      const a = 0.08 + r() * 1.42, edge = i < 17 ? 1.4 + r() * 0.14 : r() * 1.3;
      const flat = i >= 17 && i < 24; // along the cut faces
      const bx = flat ? (i % 2 ? r() * 1.4 : 0.02) : Math.cos(a) * edge, bz = flat ? (i % 2 ? -0.02 : -r() * 1.4) : -Math.sin(a) * edge;
      const m = mesh(lumpy(i % 6 === 0 ? 0.05 : 0.09, i, 0.25, 1), i % 6 === 0 ? herb : beef, bx, r() * 0.06, bz);
      m.scale.y = 0.75; bits.add(m);
    }
    place(bits, 2, 0.47);
    place(mesh(crust, tortilla), 3, 0.56);
  }
  layers.forEach((l, i) => part(dish, l, i + 1));
  const lift = 0.62;
  [[0.15, 0.1], [-0.12, 0.2], [0.05, -0.2]].forEach(([x, z], i) => {
    const l = mesh(leaf(0.17, i * 2), mat(0x3aa04a, 0.6, { side: THREE.DoubleSide }), x, lift + 0.06, z);
    l.rotation.set(-1.2 + i * 0.2, 0, i * 2); part(dish, l, 5);
  });
  return dish;
}

function wrap() {
  const dish = new THREE.Group();
  part(dish, board(), 0);
  const tex = toasted("#f0cd92", "rgba(150,86,30,0.5)", 21, 50);
  const skin = mat(0xffffff, 0.8, { map: tex, side: THREE.DoubleSide });
  const paper = mat(0xffffff, 0.85, {
    side: THREE.DoubleSide,
    map: canvasTexture(512, 256, (g, w, h) => {
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(214,64,43,.75)";
      for (let i = 0; i < 16; i += 2) { g.fillRect(i * 32, 0, 32, h); g.fillRect(0, i * 32, w, 32); }
    }),
  });
  const chicken = mat(0xe0722b, 0.5), crumb = mat(0xf2e3bf, 0.8), green = mat(0x55ad45, 0.6, { side: THREE.DoubleSide }), romaine = mat(0x9ccf62, 0.6, { side: THREE.DoubleSide }), tomato = mat(0xd6402b, 0.35);

  [[-0.72, 0.15, 0.2, 0.5], [0.72, -0.05, -0.24, -0.4]].forEach(([x, z, lean, yaw], n) => {
    const pose = (o, order) => {
      const g = new THREE.Group(); g.add(o); g.position.set(x, 0.18, z); g.rotation.set(0.3, yaw, lean, "ZYX");
      const holder = new THREE.Group(); holder.add(g); part(dish, holder, order);
    };
    const tube = new THREE.Group();
    // Rolled tortilla: a spiral wall, so the cut end shows the roll
    const pts = [];
    for (let i = 0; i <= 70; i++) { const a = (i / 70) * Math.PI * 3.3, q = 0.44 + (i / 70) * 0.2; pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
    const s = new THREE.Shape();
    pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
    [...pts].reverse().forEach(([a, b]) => { const l = Math.hypot(a, b), k = (l - 0.05) / l; s.lineTo(a * k, b * k); });
    const roll = new THREE.ExtrudeGeometry(s, { depth: 1.95, bevelEnabled: false });
    roll.rotateX(-Math.PI / 2);
    tube.add(mesh(roll, skin));
    tube.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.8, 32), mat(0xd9b06f), 0, 0.92, 0));
    pose(tube, 1 + n * 0.4);

    const fill = new THREE.Group(), r = random(30 + n);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + n, l = mesh(leaf(0.24, i), n ? romaine : green, Math.cos(a) * 0.26, 2.0 + r() * 0.1, Math.sin(a) * 0.26);
      l.rotation.set(-1.1 + r() * 0.8, a, r() * 2); fill.add(l);
    }
    pose(fill, 2.2 + n * 0.4);
    const meat = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, q = Math.sqrt(i / 9) * 0.36;
      const m = mesh(lumpy(0.13 + r() * 0.04, i + n * 7, 0.22, 2), n ? mat(0xd39a55, 0.6) : chicken, Math.cos(a) * q, 2.06 + r() * 0.13, Math.sin(a) * q);
      m.scale.set(1.15, 0.85, 1); meat.add(m);
    }
    for (let i = 0; i < 7; i++) {
      const a = r() * 6.3, q = 0.12 + r() * 0.28;
      const m = mesh(n ? new RoundedBoxGeometry(0.11, 0.09, 0.11, 2, 0.02) : new THREE.SphereGeometry(0.07, 14, 10), n ? crumb : tomato, Math.cos(a) * q, 2.18 + r() * 0.08, Math.sin(a) * q);
      m.rotation.set(r() * 3, r() * 3, 0); meat.add(m);
    }
    pose(meat, 3 + n * 0.4);
    pose(mesh(new THREE.CylinderGeometry(0.675, 0.655, 1.1, 40, 1, true), paper, 0, 0.55, 0), 4 + n * 0.3);
  });
  return dish;
}

function bowl() {
  const dish = new THREE.Group();
  const profile = [[0.01, 0.06], [0.7, 0.06], [0.72, 0], [0.85, 0], [0.88, 0.1], [1.4, 0.45], [1.78, 0.95], [1.88, 1.28], [1.82, 1.31], [1.76, 1.26], [1.62, 0.92], [1.2, 0.5], [0.01, 0.3]].map(([a, b]) => new THREE.Vector2(a, b));
  part(dish, mesh(new THREE.LatheGeometry(profile, 80), mat(0x1c3f8f, 0.25, { side: THREE.DoubleSide })), 0);

  const r = random(77), rice = new THREE.Group();
  const top = (x, z) => 1.08 + 0.38 * Math.max(0, 1 - (x * x + z * z) / 2.9);
  const mound = mesh(new THREE.SphereGeometry(1.7, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf6e6bd, 0.9), 0, 1.02, 0); mound.scale.y = 0.24;
  rice.add(mound);
  const grains = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.026, 0.075, 3, 6), mat(0xfff3d2, 0.7), 1500);
  const o = new THREE.Object3D();
  for (let i = 0; i < 1500; i++) {
    const a = r() * 6.283, q = Math.sqrt(r()) * 1.66, x = Math.cos(a) * q, z = Math.sin(a) * q;
    o.position.set(x, 1.02 + 0.41 * Math.sqrt(Math.max(0, 1 - (q / 1.7) ** 2)) + r() * 0.03, z);
    o.rotation.set(r() * 3, r() * 3, 1.57 + r() * 0.6); o.updateMatrix(); grains.setMatrixAt(i, o.matrix);
  }
  grains.castShadow = grains.receiveShadow = true;
  rice.add(grains); part(dish, rice, 1);

  const arc = (from, to, n, fn) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const a = from + (to - from) * r(), q = 0.45 + Math.sqrt(r()) * 1.05; g.add(fn(Math.cos(a) * q, Math.sin(a) * q, i)); } return g; };
  part(dish, arc(2.3, 3.9, 20, (x, z, i) => { const l = mesh(leaf(0.3 + r() * 0.12, i), mat(i % 3 ? 0x3d9a44 : 0x7cc256, 0.6, { side: THREE.DoubleSide }), x, top(x, z) + 0.12 + r() * 0.12, z); l.rotation.set(-1.4 + r(), r() * 2, r() * 6); return l; }), 2);
  part(dish, arc(-0.75, 0.35, 40, (x, z) => mesh(new THREE.SphereGeometry(0.085, 12, 10), mat(0xffc928, 0.35), x, top(x, z) + 0.05 + r() * 0.08, z)), 3);
  part(dish, arc(-2.2, -0.9, 13, (x, z) => { const m = mesh(new THREE.SphereGeometry(0.17, 24, 16), mat(0xe03a26, 0.2), x, top(x, z) + 0.12, z); return m; }), 3.6);
  // Sliced chicken, fanned across the front
  const grilled = toasted("#d98d45", "rgba(92,38,10,0.7)", 55, 50), slices = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const a = 0.5 + i * 0.25, x = Math.cos(a) * 0.95, z = Math.sin(a) * 0.95;
    const m = mesh(new RoundedBoxGeometry(0.21, 0.2, 0.95, 4, 0.09), mat(0xffffff, 0.55, { map: grilled }), x, top(x, z) + 0.17, z);
    m.rotation.set(0.12, Math.PI / 2 - a, 0.35); slices.add(m);
  }
  part(dish, slices, 4.4);
  const path = []; for (let i = 0; i <= 60; i++) { const u = i / 60, x = -0.95 + u * 1.9, z = 0.55 + Math.sin(u * 26) * 0.42; path.push(new THREE.Vector3(x, top(x, z) + 0.34, z)); }
  part(dish, mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 240, 0.032, 8), mat(0xfffaf0, 0.3)), 5.4);
  return dish;
}

function sambusa() {
  const dish = new THREE.Group();
  part(dish, board(), 0);
  const tex = toasted("#dd9438", "rgba(122,58,12,0.55)", 12, 120);
  tex.repeat.set(0.5, 0.5); tex.offset.set(0.5, 0.5); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const crust = mat(0xffffff, 0.5, { map: tex, bumpMap: tex, bumpScale: 2 });
  const s = new THREE.Shape(), R = 0.74, c = 0.16;
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 3, x = Math.cos(a) * R, y = Math.sin(a) * R;
    const at = (d) => [x + Math.cos(a + Math.PI + d) * c, y + Math.sin(a + Math.PI + d) * c];
    const [p, q] = [at(-0.52), at(0.52)];
    i ? s.lineTo(...q) : s.moveTo(...q);
    s.quadraticCurveTo(x, y, ...p);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.24, bevelSegments: 10, bevelOffset: -0.06, curveSegments: 10 });
  g.translate(0, 0, -0.02); g.rotateX(-Math.PI / 2);
  [[-0.95, 0.44, -0.35, 0.3, 0, 0], [0.45, 0.44, -0.95, 1.5, 0, 0], [-0.25, 0.44, 0.85, 2.3, 0, 0], [-0.25, 0.93, -0.2, 0.9, 0.12, 0.1]].forEach(([x, y, z, ry, rx, rz], i) => {
    const m = mesh(g, crust, x, y, z); m.rotation.set(rx, ry, rz); part(dish, m, 1 + i * 0.75);
  });
  const cup = new THREE.Group();
  const p = [[0.01, 0], [0.32, 0], [0.42, 0.4], [0.37, 0.4], [0.3, 0.1], [0.01, 0.1]].map(([a, b]) => new THREE.Vector2(a, b));
  cup.add(mesh(new THREE.LatheGeometry(p, 40), mat(0xffffff, 0.3, { side: THREE.DoubleSide })));
  cup.add(mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.05, 40), mat(0x4fa03a, 0.25), 0, 0.31, 0));
  cup.position.set(1.18, 0.18, 0.55);
  part(dish, cup, 4.2);
  return dish;
}

export const dishes = [quesadilla, wrap, bowl, sambusa];
