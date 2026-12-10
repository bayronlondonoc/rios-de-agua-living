// Escena 3D: edificio Ríos de Agua Living + calle.
// Dos modos:
//   'intro'    → llega el taxi, se baja la persona y la cámara la sigue desde arriba hasta que entra.
//   'edificio' → solo el edificio, para explorar con el mouse.
// Uso: const escena = crearEscena(canvas, { modo: 'intro', alEntrar: () => {...} });
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function crearEscena(canvas, { modo = 'edificio', alEntrar } = {}) {
  const INTRO = modo === 'intro';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const FOG_DAY = new THREE.Color(0xe9e0d3), FOG_NIGHT = new THREE.Color(0x1d1a1f);
  scene.fog = new THREE.Fog(FOG_DAY.clone(), 85, 230);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 600);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enableZoom = false;              // la rueda hace scroll en la página
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.autoRotateSpeed = 0.5;
  if (INTRO || matchMedia('(pointer: coarse)').matches) controls.enabled = false;

  // ---------- Luz ----------
  const hemi = new THREE.HemisphereLight(0xfff3e2, 0x9a8670, 0.95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe6c4, 2.3);
  sun.position.set(-40, 70, 45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 70, bottom: -25, near: 1, far: 200 });
  scene.add(sun);

  // ---------- Materiales ----------
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const M = {
    white: std(0xf3ede3), white2: std(0xe6ddd0, { roughness: 0.9 }),
    band: std(0x4d4640, { roughness: 0.6 }),
    glass: std(0x6f8796, { roughness: 0.15, metalness: 0.35 }),
    rail: std(0xb9d0d4, { transparent: true, opacity: 0.35, roughness: 0.05 }),
    frame: std(0x2e2924, { roughness: 0.5 }),
    brick: std(0x9a6a4c, { roughness: 0.95 }),
    grille: std(0xf5f2ec, { roughness: 0.6 }),
    ground: std(0xcdbfab, { roughness: 1 }),
    walk: std(0xddd2c2, { roughness: 1 }),
    trunk: std(0x7d6a55, { roughness: 1 }),
    leaf: std(0x5f7d4f, { roughness: 0.8, side: THREE.DoubleSide }),
    tree: std(0x6d8a5a, { roughness: 0.9 }),
  };
  const windowMats = [];
  const lampMats = [];

  function box(w, h, d, mat, x, y, z, parent = scene) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const litGlass = () => { const m = M.glass.clone(); windowMats.push(m); return m; };

  // ---------- Edificio ----------
  const W = 10, D = 16, GF = 4.2, FH = 2.85, N = 15, H = GF + N * FH;
  box(W, H, D, M.white, 0, H / 2, 0);
  box(1.1, H + 0.6, 1.4, M.white, W / 2 - 0.55, (H + 0.6) / 2, D / 2 + 0.7);
  box(0.5, H - GF, 1.2, M.white, 0.6, GF + (H - GF) / 2, D / 2 + 0.6);
  box(W + 0.3, 1.1, D + 0.3, M.white, 0, H + 0.55, 0);
  box(4, 2.4, 4, M.white2, -1.5, H + 1.2, -3);
  box(0.12, 5, 0.12, M.frame, 2.5, H + 2.5, 2);
  box(W + 0.05, GF, 0.3, M.brick, 0, GF / 2, D / 2 + 0.05);
  box(W - 3, GF - 1, 0.1, litGlass(), -1, GF / 2 + 0.1, D / 2 + 0.25);
  box(2.2, 3, 0.12, std(0x9a6a45, { emissive: 0x7a4a2a, emissiveIntensity: 0.55 }), 3.2, 1.5, D / 2 + 0.25); // lobby cálido

  for (let i = 0; i < N; i++) {
    const y0 = GF + i * FH, left = i % 2 === 0;
    box(4.0, FH - 0.7, 0.1, litGlass(), -2.6, y0 + FH / 2 + 0.1, D / 2 + 0.06);
    box(3.4, FH - 0.7, 0.1, litGlass(), 2.9, y0 + FH / 2 + 0.1, D / 2 + 0.06);
    for (const x of [-4.4, -2.6, -0.8, 1.6, 4.2]) box(0.08, FH - 0.7, 0.14, M.frame, x, y0 + FH / 2 + 0.1, D / 2 + 0.08);
    const bw = left ? 6.2 : 5.2;
    const bx = left ? -W / 2 + bw / 2 - 0.4 : W / 2 - bw / 2 - 0.9;
    const proj = 1.7;
    box(bw, 0.55, proj, M.band, bx, y0 + 0.27, D / 2 + proj / 2);
    box(bw, 1.05, 0.04, M.rail, bx, y0 + 1.07, D / 2 + proj - 0.05);
    box(bw, 0.05, 0.08, M.frame, bx, y0 + 1.62, D / 2 + proj - 0.05);
    box(4.2, 0.18, 0.5, M.white, left ? 2.6 : -2.3, y0 + 0.09, D / 2 + 0.25);
  }
  for (let i = 0; i < N; i++) {
    const y = GF + i * FH + FH / 2;
    for (const z of [-5, 0.5, 5.5]) box(0.1, 1.2, 1.4, litGlass(), -W / 2 - 0.04, y + 0.2, z);
    for (const x of [-3, 0, 3]) box(1.8, 1.4, 0.1, litGlass(), x, y + 0.1, -D / 2 - 0.04);
  }

  // Vecino
  const NW = 14, NH = 19, NX = W / 2 + NW / 2 + 0.1;
  box(NW, NH, D, M.white2, NX, NH / 2, -0.5);
  box(NW + 0.3, 0.6, D + 0.3, M.white, NX, NH + 0.3, -0.5);
  for (let f = 0; f < 6; f++) {
    const y = 2.6 + f * 3;
    for (let k = 0; k < 3; k++) {
      const x = NX - NW / 2 + 2.6 + k * 4.4;
      box(2.4, 1.6, 0.1, litGlass(), x, y, D / 2 - 0.45);
      box(3.0, 0.3, 0.6, M.white, x, y + 1.05, D / 2 - 0.2);
      for (let r = 0; r < 6; r++) box(0.05, 1.6, 0.05, M.grille, x - 1.1 + r * 0.44, y, D / 2 - 0.36);
    }
  }

  // ---------- Suelo, calle y vegetación ----------
  const ground = new THREE.Mesh(new THREE.CircleGeometry(220, 64), M.ground);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  box(80, 0.2, 5, M.walk, 0, 0.1, D / 2 + 3.2);
  box(80, 0.2, 30, M.walk, 0, 0.1, -6);

  const ROAD_N = D / 2 + 5.7, ROAD_W = 9.6, ROAD_S = ROAD_N + ROAD_W, ROAD_C = (ROAD_N + ROAD_S) / 2;
  const asphalt = std(0x45423f, { roughness: 0.95 });
  const paintW = std(0xf2efe8, { roughness: 0.7 }), paintY = std(0xe9b949, { roughness: 0.7 });
  const curbM = std(0xd8d0c3, { roughness: 0.9 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(260, ROAD_W), asphalt);
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, ROAD_C); road.receiveShadow = true; scene.add(road);
  for (let x = -120; x <= 120; x += 6) box(3, 0.02, 0.16, paintY, x, 0.025, ROAD_C);
  box(260, 0.02, 0.12, paintW, 0, 0.025, ROAD_N + 0.35);
  box(260, 0.02, 0.12, paintW, 0, 0.025, ROAD_S - 0.35);
  for (let i = 0; i < 9; i++) box(3.2, 0.02, 0.5, paintW, -17, 0.026, ROAD_N + 0.8 + i);
  box(80, 0.25, 0.3, curbM, 0, 0.125, ROAD_N - 0.15);
  box(80, 0.25, 0.3, curbM, 0, 0.125, ROAD_S + 0.15);
  box(80, 0.2, 4.5, M.walk, 0, 0.1, ROAD_S + 2.4);

  function palm(x, z, h) {
    const g = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, h, 8), M.trunk);
    t.position.y = h / 2; t.castShadow = true; g.add(t);
    for (let i = 0; i < 9; i++) {
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.2), M.leaf);
      leaf.geometry.translate(0, 2.1, 0);
      leaf.position.y = h; leaf.rotation.order = 'YXZ';
      leaf.rotation.y = (i / 9) * Math.PI * 2; leaf.rotation.x = 1.05 + (i % 3) * 0.1;
      leaf.castShadow = true; g.add(leaf);
    }
    g.position.set(x, 0, z); scene.add(g);
  }
  function tree(x, z, h) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, h * 0.5, 8), M.trunk);
    t.position.set(x, h * 0.25, z); t.castShadow = true; scene.add(t);
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(h * 0.33, 1), M.tree);
    c.position.set(x, h * 0.72, z); c.castShadow = true; scene.add(c);
  }
  palm(-8.5, D / 2 + 3.5, 11); palm(-11, D / 2 + 2.6, 8.5); palm(-6.5, D / 2 + 4, 7);
  tree(-14, D / 2 + 4, 9); tree(16, D / 2 + 4.2, 7); tree(26, D / 2 + 4, 8);
  tree(-24, ROAD_S + 2.6, 8); tree(-6, ROAD_S + 2.6, 7); tree(34, ROAD_S + 2.6, 8.5);

  function streetLamp(x, z, dir) {
    const pole = std(0x5c5650, { roughness: 0.6 });
    box(0.16, 7, 0.16, pole, x, 3.5, z);
    box(0.1, 0.1, 1.8, pole, x, 7, z + dir * 0.9);
    const lm = new THREE.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffd98a, emissiveIntensity: 0 });
    lampMats.push(lm);
    box(0.4, 0.15, 0.7, lm, x, 6.9, z + dir * 1.7);
  }
  streetLamp(14, ROAD_N - 0.6, 1); streetLamp(-26, ROAD_N - 0.6, 1);
  streetLamp(-6, ROAD_S + 0.6, -1); streetLamp(30, ROAD_S + 0.6, -1);

  const doorGlass = new THREE.MeshStandardMaterial({ color: 0x9fc0cc, transparent: true, opacity: 0.45, roughness: 0.05 });
  const doorL = box(1.05, 2.7, 0.06, doorGlass, 2.67, 1.4, D / 2 + 0.36);
  const doorR = box(1.05, 2.7, 0.06, doorGlass, 3.73, 1.4, D / 2 + 0.36);
  box(2.4, 0.15, 0.2, M.frame, 3.2, 2.8, D / 2 + 0.36);

  // ---------- Taxi ----------
  function makeTaxi() {
    const g = new THREE.Group();
    const yellow = std(0xffc300, { roughness: 0.35, metalness: 0.15 });
    const glass = std(0x1c262e, { roughness: 0.08, metalness: 0.6 });
    const black = std(0x141414, { roughness: 0.8 });
    const rim = std(0xb9bcbf, { metalness: 0.7, roughness: 0.3 });
    const head = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3c4, emissiveIntensity: 0.6 });
    const tail = new THREE.MeshStandardMaterial({ color: 0xb3171c, emissive: 0x880000, emissiveIntensity: 0.5 });
    box(4.2, 0.72, 1.74, yellow, 0, 0.66, 0, g);
    box(2.25, 0.58, 1.56, glass, 0.2, 1.31, 0, g);
    box(2.0, 0.08, 1.5, yellow, 0.25, 1.62, 0, g);
    box(0.12, 0.58, 1.58, yellow, 0.2, 1.31, 0, g);
    box(3.4, 0.1, 1.76, black, 0.1, 0.78, 0, g);
    box(0.12, 0.28, 1.76, black, -2.12, 0.42, 0, g);
    box(0.12, 0.28, 1.76, black, 2.12, 0.42, 0, g);
    for (const z of [-0.6, 0.6]) { box(0.06, 0.16, 0.36, head, -2.11, 0.8, z, g); box(0.06, 0.16, 0.3, tail, 2.11, 0.8, z, g); }
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    const cx = cv.getContext('2d');
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, 256, 96);
    cx.fillStyle = '#111'; cx.font = 'bold 70px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText('TAXI', 128, 52);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const tm = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 });
    const wm = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.24, 0.3), [wm, wm, wm, wm, tm, tm]);
    sign.position.set(0.2, 1.78, 0); g.add(sign);
    const wheels = [];
    for (const x of [-1.35, 1.35]) for (const z of [-0.8, 0.8]) {
      const w = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 18), black);
      tire.rotation.x = Math.PI / 2; w.add(tire);
      w.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.27), rim));
      w.position.set(x, 0.34, z); g.add(w); wheels.push(w);
    }
    const door = new THREE.Group();
    door.position.set(0.2, 0.66, -0.88);
    box(1.0, 0.72, 0.06, yellow, 0.5, 0, 0, door);
    box(0.95, 0.5, 0.04, glass, 0.5, 0.62, 0, door);
    g.add(door);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, wheels, door };
  }

  // ---------- Personaje ----------
  function makePerson() {
    const g = new THREE.Group();
    const skin = std(0xc68e65), shirt = std(0xe8e1d4), jacket = std(0x5f7a6a), pants = std(0x2e2a28), shoe = std(0x161616), hair = std(0x2a1b12);
    const limb = (x, y, w, h, d, m) => { const p = new THREE.Group(); p.position.set(x, y, 0); box(w, h, d, m, 0, -h / 2, 0, p); g.add(p); return p; };
    const legL = limb(-0.1, 0.95, 0.15, 0.9, 0.17, pants), legR = limb(0.1, 0.95, 0.15, 0.9, 0.17, pants);
    box(0.15, 0.08, 0.27, shoe, 0, -0.9, 0.05, legL); box(0.15, 0.08, 0.27, shoe, 0, -0.9, 0.05, legR);
    box(0.44, 0.62, 0.25, jacket, 0, 1.27, 0, g);
    box(0.2, 0.5, 0.02, shirt, 0, 1.3, 0.13, g);
    const armL = limb(-0.28, 1.54, 0.11, 0.62, 0.13, jacket), armR = limb(0.28, 1.54, 0.11, 0.62, 0.13, jacket);
    box(0.09, 0.1, 0.1, skin, 0, -0.66, 0, armL); box(0.09, 0.1, 0.1, skin, 0, -0.66, 0, armR);
    box(0.12, 0.3, 0.38, std(0x7a5536), 0.06, -0.82, 0, armR);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), skin); neck.position.y = 1.62; g.add(neck);
    const headM = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), skin); headM.position.y = 1.75; g.add(headM);
    const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), hair); hairM.position.y = 1.77; g.add(hairM);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, legL, legR, armL, armR };
  }

  const taxi = makeTaxi();
  const person = makePerson();
  if (INTRO) { scene.add(taxi.g); scene.add(person.g); }

  // ---------- Animación de llegada ----------
  const TZ = ROAD_N + 2.4, STOP_X = 2.4, START_X = 75, END_X = -110, px0 = STOP_X + 0.9;
  const PATH = [[px0, TZ - 1.35], [px0, ROAD_N - 0.7], [3.2, D / 2 + 1.6], [3.2, D / 2 - 1.4]];
  const SEG = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]));
  const PLEN = SEG.reduce((a, b) => a + b, 0);
  const SPEED = 1.25, T_ARRIVE = 7, T_DOOR = 7.2, T_OUT = 7.9, T_WALK = 8.6;
  const T_INSIDE = T_WALK + PLEN / SPEED, T_CLOSE = 10.6, T_LEAVE = 12;
  const arr = { t: 0, playing: false, phase: 0, doorK: 0, dx: 0, dz: -1, y: 0, entro: false };
  const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
  const easeOut = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);

  function pointAt(d) {
    for (let i = 0; i < SEG.length; i++) {
      if (d <= SEG[i] || i === SEG.length - 1) {
        const k = Math.min(1, d / SEG[i]), a = PATH[i], b = PATH[i + 1];
        return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, dx: b[0] - a[0], dz: b[1] - a[1] };
      }
      d -= SEG[i];
    }
  }
  function setTaxiX(x) {
    taxi.g.position.set(x, 0, TZ);
    taxi.wheels.forEach(w => w.rotation.z = (START_X - x) / 0.34);
  }
  function updateArrival(dt) {
    if (!arr.playing) return;
    const t = (arr.t += dt);
    let tx;
    if (t < T_ARRIVE) tx = STOP_X + (START_X - STOP_X) * (1 - easeOut(t / T_ARRIVE));
    else if (t < T_LEAVE) tx = STOP_X;
    else tx = STOP_X - 1.6 * Math.pow(t - T_LEAVE, 2);
    taxi.g.visible = tx > END_X;
    setTaxiX(Math.max(tx, END_X));
    taxi.door.rotation.y = 1.1 * ease((t - T_DOOR) / 0.8) * (1 - ease((t - T_CLOSE) / 0.8));

    const P = person;
    let walking = false;
    if (t < T_OUT) P.g.visible = false;
    else if (t < T_WALK) {
      const k = ease((t - T_OUT) / (T_WALK - T_OUT));
      P.g.visible = true;
      P.g.position.set(px0, 0, TZ - 0.75 - 0.6 * k);
      P.g.rotation.y = Math.PI;
      walking = k > 0.1;
    } else {
      const d = (t - T_WALK) * SPEED, p = pointAt(Math.min(d, PLEN));
      P.g.visible = d < PLEN - 0.2;
      const y = p.z < ROAD_N - 0.1 ? 0.2 : 0;
      P.g.position.set(p.x, P.g.position.y + (y - P.g.position.y) * Math.min(1, dt * 12), p.z);
      const len = Math.hypot(p.dx, p.dz) || 1;
      arr.dx = p.dx / len; arr.dz = p.dz / len;
      let da = Math.atan2(p.dx, p.dz) - P.g.rotation.y;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      P.g.rotation.y += da * Math.min(1, dt * 8);
      walking = d < PLEN;
    }
    if (walking) arr.phase += dt * SPEED * 5.2;
    const s = walking ? Math.sin(arr.phase) : 0;
    const to = (o, v) => o.rotation.x += (v - o.rotation.x) * Math.min(1, dt * 10);
    to(P.legL, s * 0.55); to(P.legR, -s * 0.55); to(P.armL, -s * 0.45); to(P.armR, s * 0.2);

    const activo = t > T_OUT && t < T_INSIDE;
    const near = activo && Math.hypot(P.g.position.x - 3.2, P.g.position.z - (D / 2 + 0.4)) < 3.2;
    arr.doorK += ((near ? 1 : 0) - arr.doorK) * Math.min(1, dt * 4);
    doorL.position.x = 2.67 - arr.doorK;
    doorR.position.x = 3.73 + arr.doorK;

    camaraIntro(t, dt);

    // Al cruzar la puerta: avisar para pasar a la web
    if (!arr.entro && t > T_WALK && P.g.position.z < D / 2 + 0.4) {
      arr.entro = true;
      alEntrar && alEntrar();
    }
    if (t > T_INSIDE + 3) arr.playing = false;
  }
  setTaxiX(START_X); person.g.visible = false;

  // ---------- Cámara de la intro: plano de cine → sigue a la persona desde arriba ----------
  const cineIni = new THREE.Vector3(30, 6.5, 42), cineFin = new THREE.Vector3(9, 5.6, 25);
  const cineMira = new THREE.Vector3(40, 1.2, TZ);
  const tmpPos = new THREE.Vector3(), tmpMira = new THREE.Vector3();
  const sigue = new THREE.Vector3(), sigueMira = new THREE.Vector3(), deseoPos = new THREE.Vector3(), deseoMira = new THREE.Vector3();
  const OFF_CAM = new THREE.Vector3(1.2, 6.8, 7.2);  // arriba y detrás (lado de la calle)
  const OFF_MIRA = new THREE.Vector3(0, 0.6, -1.8);  // un poco delante de la persona
  const T_SIG = T_OUT, T_SIG_DUR = 2.2;              // cuándo y cuánto tarda en pasar a seguirla
  let sigueIni = false;
  function camaraIntro(t, dt) {
    // 1) plano de cine que acompaña al taxi
    tmpPos.lerpVectors(cineIni, cineFin, ease(t / 8));
    const deseo = t < T_ARRIVE
      ? tmpMira.set(taxi.g.position.x - 1, 1.1, TZ - 0.4)
      : tmpMira.set(px0, 1.2, TZ - 1.0);
    cineMira.lerp(deseo, Math.min(1, dt * 2.5));

    // 2) cámara que sigue a la persona desde arriba, con suavidad
    const P = person.g.position;
    deseoPos.copy(P).add(OFF_CAM);
    deseoMira.copy(P).add(OFF_MIRA);
    if (t >= T_SIG && !sigueIni) { sigue.copy(deseoPos); sigueMira.copy(deseoMira); sigueIni = true; }
    if (sigueIni) {
      sigue.lerp(deseoPos, Math.min(1, dt * 2.2));
      sigueMira.lerp(deseoMira, Math.min(1, dt * 3));
    }

    const k = sigueIni ? ease((t - T_SIG) / T_SIG_DUR) : 0;
    camera.position.lerpVectors(tmpPos, sigue, k);
    controls.target.lerpVectors(cineMira, sigueMira, k);
    camera.fov = 40 + 6 * k;
    camera.updateProjectionMatrix();
    camera.lookAt(controls.target);
  }

  // ---------- Vistas de cámara ----------
  const VISTAS = {
    inicio: { p: [-34, 20, 52], t: [0, 19, 0] },
    fachada: { p: [0, 24, 66], t: [0, 24, 0] },
    calle: { p: [-12, 1.7, 30], t: [0, 30, 0] },
    aerea: { p: [-58, 78, 64], t: [0, 18, 0] },
  };
  let tween = null;
  function vista(nombre, instant = false) {
    const v = VISTAS[nombre]; if (!v) return;
    const e = { p: new THREE.Vector3(...v.p), t: new THREE.Vector3(...v.t) };
    controls.autoRotate = false;
    if (instant) { camera.position.copy(e.p); controls.target.copy(e.t); tween = null; return; }
    tween = { s: { p: camera.position.clone(), t: controls.target.clone() }, e, k: 0 };
  }
  if (INTRO) {
    camera.position.copy(cineIni); controls.target.copy(cineMira); camera.lookAt(cineMira);
  } else {
    vista('inicio', true);
    controls.autoRotate = true;                 // gira despacio hasta que la persona lo toque
  }

  // ---------- Día / noche ----------
  function noche(on) {
    scene.fog.color.copy(on ? FOG_NIGHT : FOG_DAY);
    sun.intensity = on ? 0.15 : 2.3;
    hemi.intensity = on ? 0.25 : 0.95;
    lampMats.forEach(m => m.emissiveIntensity = on ? 2.2 : 0);
    windowMats.forEach((m, i) => {
      const lit = on && ((i * 7919) % 100) < 55;
      m.emissive.set(lit ? 0xffc77a : 0x000000);
      m.emissiveIntensity = lit ? 0.9 : 0;
    });
  }

  // ---------- Render (solo cuando el lienzo está en pantalla) ----------
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(canvas);
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    if (!INTRO) camera.fov = camera.aspect < 0.8 ? 52 : 40;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
  resize();

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible) return;
    if (INTRO) {
      updateArrival(dt);
      if (camera.aspect < 0.8) { camera.fov += 14; camera.updateProjectionMatrix(); camera.fov -= 14; }
    } else {
      if (tween) {
        tween.k = Math.min(1, tween.k + dt * 1.4);
        const e = 1 - Math.pow(1 - tween.k, 3);
        camera.position.lerpVectors(tween.s.p, tween.e.p, e);
        controls.target.lerpVectors(tween.s.t, tween.e.t, e);
        if (tween.k >= 1) tween = null;
      }
      controls.update();
    }
    renderer.render(scene, camera);
  });
  canvas.addEventListener('pointerdown', () => { controls.autoRotate = false; tween = null; });

  return {
    // intro
    iniciar() { arr.t = 0; arr.playing = true; arr.entro = false; arr.doorK = 0; setTaxiX(START_X); person.g.visible = false; },
    // edificio
    vista,
    noche,
    girar(on) { controls.autoRotate = on; if (on) tween = null; },
    destruir() {
      renderer.setAnimationLoop(null);
      io.disconnect(); ro.disconnect(); controls.dispose();
      scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => { m.map && m.map.dispose(); m.dispose(); }); } });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
