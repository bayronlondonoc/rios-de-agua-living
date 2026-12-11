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
  const W = 10, D = 16, GF = 5.6, FH = 2.85, N = 15, H = GF + N * FH;
  box(W, H, D, M.white, 0, H / 2, 0);
  box(1.1, H - GF + 0.6, 1.4, M.white, W / 2 - 0.55, GF + (H - GF + 0.6) / 2, D / 2 + 0.7);
  box(0.5, H - GF, 1.2, M.white, 0.6, GF + (H - GF) / 2, D / 2 + 0.6);
  box(W + 0.3, 1.1, D + 0.3, M.white, 0, H + 0.55, 0);
  box(4, 2.4, 4, M.white2, -1.5, H + 1.2, -3);
  box(0.12, 5, 0.12, M.frame, 2.5, H + 2.5, 2);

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
  // Árboles frondosos de copa irregular (como los de la Cra. 81), con varios tonos de verde
  const verdes = [0x4f6e3c, 0x5f7d45, 0x6e8c4f, 0x48663a].map(c => std(c, { roughness: 0.9, flatShading: true }));
  let semilla = 7;
  const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  function tree(x, z, h) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, h * 0.55, 8), M.trunk);
    t.position.set(x, h * 0.275, z); t.castShadow = true; scene.add(t);
    const r = h * 0.3, n = 5 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(), d = i ? r * (0.55 + rnd() * 0.35) : 0;
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.6 + rnd() * 0.35), 1), verdes[Math.floor(rnd() * 4)]);
      c.position.set(x + Math.cos(a) * d, h * 0.68 + (i ? rnd() * r * 0.6 - r * 0.2 : r * 0.35), z + Math.sin(a) * d);
      c.scale.y = 0.8; c.castShadow = true; c.receiveShadow = true; scene.add(c);
    }
  }
  function seto(x0, x1, z, alto = 0.9, fondo = 0.8) {
    box(x1 - x0, alto, fondo, verdes[1], (x0 + x1) / 2, 0.2 + alto / 2, z);
  }
  function arbusto(x, z, s = 1) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 * s, 1), verdes[Math.floor(rnd() * 4)]);
    b.position.set(x, 0.2 + 0.35 * s, z); b.scale.y = 0.75; b.castShadow = true; scene.add(b);
  }
  // palmas junto a la terraza
  palm(-8.5, D / 2 + 3.5, 11); palm(-11, D / 2 + 2.6, 8.5); palm(-6.5, D / 2 + 4, 7);
  palm(8.2, D / 2 + 2.4, 9.5); palm(-19, D / 2 + 2.8, 10);
  // andén del edificio: árboles grandes y setos al pie de las fachadas
  for (const [x, h] of [[-14, 10], [-23, 11], [-31, 9.5], [-40, 11], [14, 8.5], [21, 10.5], [29, 9], [38, 11], [47, 10]]) tree(x, D / 2 + 4.3 + rnd() * 0.6, h);
  seto(-42, -6.2, D / 2 + 0.6); seto(6.2, 48, D / 2 + 0.6);
  for (let x = -40; x < -6; x += 2.3) arbusto(x, D / 2 + 1.4, 0.9 + rnd() * 0.5);
  for (let x = 7.5; x < 46; x += 2.3) arbusto(x, D / 2 + 1.4, 0.9 + rnd() * 0.5);
  // andén de enfrente: árboles enormes que se asoman sobre la calle, seto y zona verde
  for (const [x, h] of [[-6, 9], [-15, 12], [-26, 13], [-37, 11], [-48, 12], [42, 12], [52, 13], [62, 11]]) tree(x, ROAD_S + 2.8, h);
  const grama = std(0x6f8f4a, { roughness: 1 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 18), grama);
  gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0.03, ROAD_S + 13.5); gr.receiveShadow = true; scene.add(gr);
  seto(-70, 70, ROAD_S + 5.1, 1.1, 0.9);
  // bosque de fondo (detrás del edificio y al otro lado de la calle)
  for (let i = 0; i < 22; i++) tree(-70 + i * 6.5 + rnd() * 3, -26 - rnd() * 14, 11 + rnd() * 6);
  for (let i = 0; i < 12; i++) { const x = -80 + i * 7 + rnd() * 3; tree(x, ROAD_S + 9 + rnd() * 8, 10 + rnd() * 6); }
  for (let i = 0; i < 6; i++) tree(58 + i * 7 + rnd() * 3, ROAD_S + 9 + rnd() * 8, 10 + rnd() * 6);

  // ---------- La cuadra: vecinos reales de la Cl. 48B ----------
  {
    // en la web, la cámara gira alrededor del edificio: no poner edificios altos en su recorrido
    const enAnillo = (x, z, h) => !INTRO && h > 8 && Math.hypot(x, z) > 40 && Math.hypot(x, z) < 84;
    const ladrillo = std(0xa65a3c, { roughness: 0.95 });
    const ladrillo2 = std(0x95503a, { roughness: 0.95 });
    const vidrioOsc = std(0x2a3238, { roughness: 0.15, metalness: 0.4 });
    const rejaNegra = std(0x1c1c1c, { roughness: 0.6 });
    const blancoC = std(0xf1eee8, { roughness: 0.85 });
    const crema = std(0xe8dcc0, { roughness: 0.9 });
    const tejaOsc = std(0x4a3a30, { roughness: 0.8 });
    const verdeSeto = std(0x5f8a3c, { roughness: 0.9 });
    const FRENTE = D / 2;                         // línea de fachadas

    // Torre alta de ladrillo con balcones salientes, portones negros y muro con setos
    function torreLadrillo(x0, x1, pisos, fondo = 16) {
      const w = x1 - x0, cx = (x0 + x1) / 2, h = 4 + pisos * 2.8, z = FRENTE - fondo / 2 - 1.2;
      if (enAnillo(cx, z, h)) return;
      box(w, h, fondo, ladrillo, cx, h / 2, z);
      box(w * 0.42, h + 2.5, fondo * 0.5, ladrillo2, cx - w * 0.12, (h + 2.5) / 2, z + 1);       // núcleo más alto
      const zf = z + fondo / 2;
      for (let p = 0; p < pisos; p++) {
        const y = 4 + p * 2.8 + 1.2;
        for (const k of [0.2, 0.5, 0.8]) {
          const x = x0 + w * k;
          box(1.4, 1.5, 0.1, vidrioOsc, x, y + 0.2, zf + 0.02);
          if (k !== 0.5) box(2.6, 1.0, 1.4, ladrillo2, x, y - 0.75, zf + 0.7);                    // balcón saliente
        }
        box(0.5, 2.8, 0.9, ladrillo2, x0 + w * 0.35, y, zf + 0.45);                                // aletas verticales
        box(0.5, 2.8, 0.9, ladrillo2, x0 + w * 0.65, y, zf + 0.45);
      }
      // base: muro, dos portones negros y setos
      box(w, 4, 1.2, ladrillo, cx, 2, FRENTE + 0.2);
      box(w * 0.28, 3.2, 0.12, rejaNegra, x0 + w * 0.25, 1.8, FRENTE + 0.85);
      box(w * 0.2, 3.2, 0.12, rejaNegra, x0 + w * 0.56, 1.8, FRENTE + 0.85);
      for (let i = 0; i < 14; i++) box(0.05, 3.1, 0.05, ladrillo2, x0 + w * 0.12 + i * (w * 0.26 / 13), 1.8, FRENTE + 0.93);
      box(w * 0.22, 1.2, 0.3, ladrillo, x1 - w * 0.12, 0.8, FRENTE + 0.9);
      box(w * 0.5, 0.7, 0.9, verdeSeto, cx + w * 0.15, 0.55, FRENTE + 1.5);
    }
    // Edificio mediano de ladrillo con esquinas blancas
    function medianoLadrillo(x0, x1, pisos) {
      const w = x1 - x0, cx = (x0 + x1) / 2, h = 2 + pisos * 2.7, z = FRENTE - 7;
      if (enAnillo(cx, z, h)) return;
      box(w, h, 12, ladrillo, cx, h / 2, z);
      for (const x of [x0 + 0.25, x1 - 0.25]) box(0.6, h + 0.4, 12.2, blancoC, x, (h + 0.4) / 2, z);
      box(w + 0.3, 0.5, 12.3, blancoC, cx, h + 0.25, z);
      for (let p = 0; p < pisos; p++) {
        const y = 2 + p * 2.7 + 1.3;
        for (const k of [0.25, 0.75]) {
          box(1.6, 1.4, 0.1, vidrioOsc, x0 + w * k, y + 0.1, z + 6.02);
          box(0.06, 1.4, 0.06, blancoC, x0 + w * k, y + 0.1, z + 6.08);
        }
        box(2.4, 0.15, 1.2, blancoC, x0 + w * 0.5, y - 0.9, z + 6.6);                              // balcón central
        box(2.4, 0.9, 0.06, vidrioOsc, x0 + w * 0.5, y - 0.4, z + 7.2);
      }
      box(w * 0.9, 0.8, 0.8, verdeSeto, cx, 0.6, FRENTE + 1.3);
    }
    // Casa de dos pisos crema con techo oscuro y reja
    function casa(x0, x1, zf, color = crema, mira = 1) {
      const w = x1 - x0, cx = (x0 + x1) / 2, z = zf - mira * 4.5;
      box(w, 6, 9, color, cx, 3, z);
      const techo = box(w + 0.8, 0.35, 10, tejaOsc, cx, 6.3, z); techo.rotation.x = mira * -0.08;
      box(w * 0.4, 1.3, 0.1, vidrioOsc, cx - w * 0.15, 4.4, zf + mira * 0.02);
      box(w * 0.3, 2.2, 0.1, rejaNegra, cx + w * 0.22, 1.3, zf + mira * 0.02);
      box(w * 0.7, 0.15, 1.2, tejaOsc, cx - w * 0.05, 3.2, zf + mira * 0.6);                         // alero
      box(w, 1.4, 0.08, rejaNegra, cx, 0.9, zf + mira * 1.6);                                       // reja del antejardín
      for (const x of [x0 + 0.1, x1 - 0.1]) box(0.4, 1.8, 0.4, ladrillo, x, 1.1, zf + mira * 1.6);
    }
    // Edificio blanco de 4 pisos
    function blanco(x0, x1, zf, mira = 1) {
      const w = x1 - x0, cx = (x0 + x1) / 2, z = zf - mira * 6;
      if (enAnillo(cx, z, 12.5)) return;
      box(w, 12.5, 12, blancoC, cx, 6.25, z);
      for (let p = 0; p < 4; p++) {
        const y = 1.8 + p * 3;
        box(w * 0.8, 1.5, 0.1, vidrioOsc, cx, y + 0.5, zf + mira * 0.02);
        box(w * 0.85, 0.9, 1.1, blancoC, cx, y - 0.3, zf + mira * 0.55);                              // antepecho
      }
    }

    // Lado del edificio, hacia donde llega el taxi (x positivo)
    casa(19.6, 27.4, FRENTE);
    torreLadrillo(28, 41, 17);
    medianoLadrillo(42.5, 55, 8);
    blanco(57, 66, FRENTE);
    // Lado izquierdo (hacia la esquina de la Cra. 81)
    blanco(-27, -16.5, FRENTE);
    medianoLadrillo(-41, -28.5, 9);
    torreLadrillo(-57, -43, 15);
    // Enfrente: casas de dos pisos (dejando libre el tiro de la cámara)
    const ZE = ROAD_S + 6.4;
    [[-52, -43, crema], [-42, -33, blancoC], [-32, -23, crema], [-22, -13, blancoC], [-12, -4, crema]].forEach(([a, b, c]) => casa(a, b, ZE, c, -1));
    [[-72, -63, blancoC], [-62, -53, crema]].forEach(([a, b, c]) => casa(a, b, ZE, c, -1));

    // Más cuadra a lado y lado para que no queden huecos (de donde sale el taxi y hacia la esquina)
    let sem = 11;
    const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    function hilera(desde, hasta, dir) {
      let x = desde;
      while (dir > 0 ? x < hasta : x > hasta) {
        const tipo = Math.floor(azar() * 4), ancho = [13, 12, 9, 10][tipo];
        const a = dir > 0 ? x : x - ancho, b = dir > 0 ? x + ancho : x;
        if (tipo === 0) torreLadrillo(a, b, 12 + Math.floor(azar() * 7));
        else if (tipo === 1) medianoLadrillo(a, b, 6 + Math.floor(azar() * 4));
        else if (tipo === 2) casa(a, b, FRENTE, azar() < 0.5 ? crema : blancoC);
        else blanco(a, b, FRENTE);
        x += dir * (ancho + 1.2);
      }
    }
    hilera(67.5, 160, 1);
    hilera(-58.5, -160, -1);
    // enfrente, más allá del tiro de la cámara
    for (let x = 80; x < 160; x += 10) casa(x, x + 9, ZE, azar() < 0.5 ? crema : blancoC, -1);
    for (let x = -82; x > -160; x -= 10) casa(x - 9, x, ZE, azar() < 0.5 ? crema : blancoC, -1);
    // telón de fondo: torres detrás de la cuadra y detrás de las casas de enfrente
    const fondoMats = [ladrillo, ladrillo2, blancoC, crema];
    for (let x = -170; x < 170; x += 11 + azar() * 6) {
      const h = 18 + azar() * 30, w = 8 + azar() * 5, m = fondoMats[Math.floor(azar() * 4)];
      const zb = -62 - azar() * 16;
      if (!enAnillo(x, zb, h)) box(w, h, 10, m, x, h / 2, zb);
    }
    for (let x = -170; x < 170; x += 12 + azar() * 6) {
      if (x > 5 && x < 60) continue;                 // libre donde arranca la cámara
      const h = 14 + azar() * 26, w = 8 + azar() * 5, m = fondoMats[Math.floor(azar() * 4)];
      const zb = ROAD_S + 30 + azar() * 16;
      if (!enAnillo(x, zb, h)) box(w, h, 10, m, x, h / 2, zb);
    }
  }

  // ---------- Metro de Medellín (línea B) con la estación Floresta, detrás del edificio ----------
  const MZ = -44, MY = 10;                          // eje del viaducto y altura del tablero
  const concreto = std(0xb9b6ae, { roughness: 0.9 });
  const concreto2 = std(0xa19d95, { roughness: 0.9 });
  const metal = std(0xd7d9da, { roughness: 0.4, metalness: 0.5 });
  const metalOsc = std(0x5c6166, { roughness: 0.5, metalness: 0.4 });
  // viaducto: tablero, pretiles y pilas sencillas con cabezal
  box(420, 1.4, 9, concreto, 0, MY - 0.7, MZ);
  for (const s of [-1, 1]) box(420, 1.0, 0.3, concreto2, 0, MY + 0.5, MZ + s * 4.35);
  for (const s of [-1, 1]) for (const r of [-0.7, 0.7]) box(420, 0.12, 0.12, metalOsc, 0, MY + 0.06, MZ + s * 2.1 + r);
  for (let x = -203; x <= 203; x += 14) {
    const pila = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, MY - 1.4, 14), concreto);
    pila.position.set(x, (MY - 1.4) / 2, MZ); pila.castShadow = true; scene.add(pila);
    box(2.6, 1.0, 7.5, concreto2, x, MY - 1.9, MZ);
  }
  // estación Floresta: andenes laterales, cubierta a dos aguas y torre de acceso
  const SX = 24, SL = 56;
  for (const s of [-1, 1]) {
    box(SL, 1.2, 4, concreto, SX, MY - 0.6, MZ + s * 6.4);                                  // andén
    box(SL, 1.1, 0.12, metal, SX, MY + 0.55, MZ + s * 8.35);                                // baranda
    for (let x = SX - SL / 2 + 3; x <= SX + SL / 2 - 3; x += 7) box(0.35, 5.5, 0.35, metalOsc, x, MY + 2.75, MZ + s * 8.1);
    const cub = box(SL + 2, 0.25, 10.5, metal, SX, MY + 6.4, MZ + s * 4.6);                  // agua de la cubierta
    cub.rotation.x = s * 0.2;
  }
  box(SL + 2, 0.5, 0.6, metalOsc, SX, MY + 7.45, MZ);                                        // cumbrera
  for (let x = SX - SL / 2 + 6; x <= SX + SL / 2 - 6; x += 12) {                            // pilas dobles de la estación
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, MY - 1.2, 12), concreto);
      p.position.set(x, (MY - 1.2) / 2, MZ + s * 6.4); p.castShadow = true; scene.add(p);
    }
  }
  // torre de escaleras y pasarela hacia la calle (lado del edificio)
  box(7, MY + 1, 6, concreto2, SX + 14, (MY + 1) / 2, MZ + 13);
  box(7.4, 0.4, 6.4, metal, SX + 14, MY + 1.2, MZ + 13);
  box(4, 1.0, 4.6, concreto, SX + 14, MY - 0.5, MZ + 9.2);
  for (let i = 0; i < 4; i++) box(5.6, 0.12, 0.08, metalOsc, SX + 14, 2 + i * 2.2, MZ + 16.05);
  // letrero FLORESTA
  const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 200;
  const lx = lc.getContext('2d');
  lx.fillStyle = '#2f3a36'; lx.fillRect(0, 0, 1024, 200);
  lx.fillStyle = '#7fbf3f'; lx.fillRect(0, 170, 1024, 30);
  lx.fillStyle = '#fff'; lx.font = 'bold 120px "Josefin Sans", sans-serif'; lx.textAlign = 'center'; lx.textBaseline = 'middle';
  lx.fillText('FLORESTA', 512, 92);
  const ltex = new THREE.CanvasTexture(lc); ltex.colorSpace = THREE.SRGBColorSpace;
  const lmat = new THREE.MeshStandardMaterial({ map: ltex, emissive: 0xffffff, emissiveMap: ltex, emissiveIntensity: 0.25 });
  const letreroM = new THREE.Mesh(new THREE.BoxGeometry(14, 2.7, 0.3), [metalOsc, metalOsc, metalOsc, metalOsc, lmat, metalOsc]);
  letreroM.position.set(SX, MY + 4.6, MZ + 9.6); scene.add(letreroM);

  // trenes de 3 vagones, uno en cada vía
  const cuerpoT = std(0xe4e6e3, { roughness: 0.35, metalness: 0.3 });
  const vidrioT = std(0x1d252b, { roughness: 0.1, metalness: 0.6 });
  const franjaT = std(0x3d8c3a, { roughness: 0.5 });
  const faroT = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2c4, emissiveIntensity: 0.8 });
  function tren() {
    const g = new THREE.Group();
    for (let v = 0; v < 3; v++) {
      const x = (v - 1) * 15.2;
      box(14.8, 3.3, 2.9, cuerpoT, x, 2.2, 0, g);
      box(14.8, 0.3, 2.6, metalOsc, x, 4.0, 0, g);
      for (const s of [-1, 1]) {
        box(13.6, 1.1, 0.05, vidrioT, x, 2.75, s * 1.47, g);
        box(14.8, 0.32, 0.05, franjaT, x, 1.6, s * 1.47, g);
        for (const d of [-4.5, 0, 4.5]) box(1.3, 2.4, 0.06, metalOsc, x + d, 1.95, s * 1.48, g);
      }
      box(12, 0.5, 2.2, metalOsc, x, 0.35, 0, g);
    }
    for (const s of [-1, 1]) {
      box(0.08, 1.3, 2.4, vidrioT, s * 22.85, 2.8, 0, g);
      for (const z of [-0.9, 0.9]) box(0.06, 0.25, 0.35, faroT, s * 22.9, 1.5, z, g);
    }
    scene.add(g); return g;
  }
  const trenes = [{ g: tren(), z: MZ - 2.1, dir: 1, x: -140 }, { g: tren(), z: MZ + 2.1, dir: -1, x: 160 }];
  trenes.forEach(t => { t.g.position.set(t.x, MY, t.z); t.espera = 0; t.paro = false; });
  function metro(dt) {
    for (const t of trenes) {
      if (t.espera > 0) { t.espera -= dt; continue; }
      const antes = t.x;
      const dist = (SX - t.x) * t.dir;                 // distancia a la estación
      const v = dist > 0 && dist < 40 ? Math.max(3, 16 * dist / 40) : 16;
      t.x += t.dir * v * dt;
      if (!t.paro && (SX - antes) * t.dir > 0 && (SX - t.x) * t.dir <= 0) { t.x = SX; t.espera = 5; t.paro = true; }
      if (t.x * t.dir > 220) { t.x = -220 * t.dir; t.paro = false; }
      t.g.position.x = t.x;
    }
  }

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

  // ---------- Entrada (según el render de referencia) ----------
  // Terraza con café a la izquierda, escalera iluminada, garaje de madera al centro con el lobby
  // de vidrio encima, y a la derecha el acceso con letrero RÍOS DE AGUA y rampa.
  const FZ = D / 2;                         // plano de la fachada
  const PL = 1.4;                           // altura del podio de la entrada
  const luzMats = [];                       // luces de la entrada (más fuertes al atardecer / noche)
  const luz = (hex = 0xffc27a, i = 0.9) => { const m = new THREE.MeshStandardMaterial({ color: 0xfff1dc, emissive: hex, emissiveIntensity: i }); m.userData.base = i; luzMats.push(m); return m; };
  const conc = std(0xc9c2b6, { roughness: 0.95 });
  const conc2 = std(0xb5ada1, { roughness: 0.95 });
  const negro = std(0x1f1f21, { roughness: 0.55 });
  const letrero = std(0x2c2c2e, { roughness: 0.7 });
  const interior = std(0x8f7a64, { roughness: 0.2, metalness: 0.1, emissive: 0xffb062, emissiveIntensity: 0.32 });
  luzMats.push(interior); interior.userData.base = 0.32;
  const madera = std(0x8a5634, { roughness: 0.6 });
  const verde = std(0x5d7a45, { roughness: 0.85 });
  const verde2 = std(0x7d9a52, { roughness: 0.85 });

  function marcoVidrio(x0, x1, y0, y1, z, cols) {   // vitrina con perfilería negra
    const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    box(w, h, 0.06, interior, cx, cy, z);
    for (let i = 0; i <= cols; i++) box(0.08, h, 0.12, negro, x0 + (w * i) / cols, cy, z + 0.04);
    box(w, 0.1, 0.12, negro, cx, y0 + 0.05, z + 0.04);
    box(w, 0.1, 0.12, negro, cx, y1 - 0.05, z + 0.04);
  }
  function planta(x, y, z, s = 1, mat = verde) {    // planta de hojas largas
    const g = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const hoja = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.75 * s, 4), i % 2 ? mat : verde2);
      hoja.geometry.translate(0, 0.37 * s, 0);
      hoja.rotation.set(0.35 + (i % 3) * 0.12, (i / 7) * Math.PI * 2, 0, 'YXZ');
      hoja.castShadow = true; g.add(hoja);
    }
    g.position.set(x, y, z); scene.add(g);
  }
  function maceta(x, y, z) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.5, 14), negro);
    m.position.set(x, y + 0.25, z); m.castShadow = true; scene.add(m);
    planta(x, y + 0.45, z, 1.5);
  }
  function aplique(x, y, z) {                        // aplique de pared negro con luz
    box(0.12, 0.32, 0.1, negro, x, y, z);
    box(0.08, 0.12, 0.02, luz(0xffd08a, 1.4), x, y - 0.05, z + 0.06);
  }
  function foco(x, y, z) { box(0.14, 0.03, 0.14, luz(0xfff0c8, 1.6), x, y, z); }

  // Planta baja: muro de concreto claro detrás de todo
  box(W + 0.05, GF, 0.2, conc, 0, GF / 2, FZ - 0.08);

  // --- Terraza (izquierda) ---
  const TX0 = -5, TX1 = -0.5, TZ1 = FZ + 2.4;
  box(TX1 - TX0, PL, TZ1 - FZ, conc, (TX0 + TX1) / 2, PL / 2, (FZ + TZ1) / 2);           // podio
  marcoVidrio(TX0 + 0.15, TX1 - 0.1, PL, PL + 2.6, FZ + 0.06, 3);                       // vitrina
  box(TX1 - TX0 + 0.4, 0.32, TZ1 - FZ + 0.1, negro, (TX0 + TX1) / 2 + 0.2, PL + 2.95, (FZ + TZ1) / 2); // marquesina
  for (const x of [-4.2, -2.75, -1.3]) for (const z of [FZ + 0.8, FZ + 1.9]) foco(x, PL + 2.78, z);
  for (const [x, z] of [[-4, FZ + 1.3], [-2.7, FZ + 1.5], [-1.4, FZ + 1.2]]) {               // mesas de café
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 16), negro); top.position.set(x, PL + 0.74, z); scene.add(top);
    box(0.05, 0.72, 0.05, negro, x, PL + 0.37, z);
    for (const dx of [-0.5, 0.5]) { box(0.38, 0.06, 0.38, negro, x + dx, PL + 0.45, z); box(0.38, 0.45, 0.05, negro, x + dx, PL + 0.7, z + (dx < 0 ? -0.18 : 0.18)); box(0.04, 0.45, 0.04, negro, x + dx, PL + 0.22, z); }
  }
  // jardinera frente a la terraza, con luces hacia arriba
  const JX1 = -2.5;
  box(JX1 - TX0, PL + 0.1, 1.5, conc2, (TX0 + JX1) / 2, (PL + 0.1) / 2, TZ1 + 0.75);
  for (let x = TX0 + 0.35; x < JX1 - 0.2; x += 0.55) { planta(x, PL + 0.1, TZ1 + 0.75, 1.2); box(0.08, 0.05, 0.08, luz(0xffd08a, 2), x, PL + 0.13, TZ1 + 1.35); }
  // escalera con luz bajo cada peldaño
  const SX0 = -2.45, SX1 = -0.55, NST = 6, RUN = 0.32;
  for (let i = 0; i < NST; i++) {
    const top = 0.2 + (PL - 0.2) * (i + 1) / NST;
    const zf = TZ1 + (NST - 1 - i) * RUN + RUN;            // borde delantero del peldaño
    box(SX1 - SX0, top, RUN, conc, (SX0 + SX1) / 2, top / 2, zf - RUN / 2);
    box(SX1 - SX0 - 0.1, 0.03, 0.02, luz(0xffcf85, 1.8), (SX0 + SX1) / 2, top - 0.06, zf + 0.01);
  }
  box(0.25, PL + 0.5, 1.9, conc2, SX1 + 0.12, (PL + 0.5) / 2, TZ1 + 0.95);              // murete derecho
  box(0.06, 0.5, 0.06, negro, SX1 + 0.12, PL + 0.75, TZ1 + 1.75);                       // poste de luz
  box(0.05, 0.3, 0.03, luz(0xffd08a, 1.6), SX1 + 0.12, PL + 0.75, TZ1 + 1.79);

  // --- Centro: garaje de madera y lobby de vidrio encima ---
  const GX0 = -0.35, GX1 = 1.65, GC = (GX0 + GX1) / 2;
  box(GX1 - GX0 + 0.3, PL, 0.35, conc2, GC, PL / 2, FZ + 0.15);                         // marco del garaje
  box(GX1 - GX0 - 0.1, PL - 0.3, 0.06, madera, GC, 0.2 + (PL - 0.3) / 2, FZ + 0.36);   // puerta de madera
  for (let i = 1; i < 5; i++) box(GX1 - GX0 - 0.1, 0.02, 0.02, negro, GC, 0.2 + i * (PL - 0.3) / 5, FZ + 0.4);
  for (let i = 1; i < 4; i++) box(0.02, PL - 0.3, 0.02, negro, GX0 + 0.05 + i * (GX1 - GX0 - 0.1) / 4, 0.2 + (PL - 0.3) / 2, FZ + 0.4);
  foco(GX0 + 0.45, PL - 0.06, FZ + 0.3); foco(GX1 - 0.45, PL - 0.06, FZ + 0.3);
  box(GX1 - GX0 + 0.3, 0.12, 0.7, conc, GC, PL + 0.06, FZ + 0.3);                       // repisa
  marcoVidrio(GX0, GX1, PL + 0.12, PL + 2.6, FZ + 0.06, 2);                              // lobby de vidrio
  box(GX1 - GX0 + 0.1, 0.12, 0.2, negro, GC, PL + 2.65, FZ + 0.1);
  maceta(GX0 + 0.5, PL + 0.12, FZ + 0.25); maceta(GX1 - 0.5, PL + 0.12, FZ + 0.25);

  // --- Derecha: acceso principal, letrero y rampa ---
  const EX0 = 1.85, EX1 = 5.0, EZ1 = FZ + 1.4, DOORX = 3.55;
  box(EX1 - EX0, PL, EZ1 - FZ, conc, (EX0 + EX1) / 2, PL / 2, (FZ + EZ1) / 2);          // descanso
  marcoVidrio(EX0 + 0.1, EX1 - 0.15, PL, PL + 2.6, FZ + 0.06, 3);                        // fachada de vidrio
  const doorGlass = new THREE.MeshStandardMaterial({ color: 0x9fb8bf, transparent: true, opacity: 0.4, roughness: 0.05 });
  const doorL = box(0.9, 2.45, 0.05, doorGlass, DOORX - 0.45, PL + 1.24, FZ + 0.2);
  const doorR = box(0.9, 2.45, 0.05, doorGlass, DOORX + 0.45, PL + 1.24, FZ + 0.2);
  box(0.04, 0.6, 0.04, negro, 0.37, 0, 0.05, doorL);
  maceta(EX0 + 0.45, PL, FZ + 0.4); maceta(EX1 - 0.45, PL, FZ + 0.4);
  // letrero RÍOS DE AGUA · LIVING en caja oscura volada
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 340;
  const signTex = new THREE.CanvasTexture(cv); signTex.colorSpace = THREE.SRGBColorSpace;
  function pintarLetrero() {
    const c = cv.getContext('2d');
    c.fillStyle = '#2c2c2e'; c.fillRect(0, 0, 1024, 340);
    c.strokeStyle = '#eadfce'; c.lineWidth = 4; c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {                    // ondas del logo
      c.beginPath();
      for (let x = 0; x <= 90; x += 3) { const y = 52 + k * 15 + Math.sin(x / 14) * 5; x ? c.lineTo(467 + x, y) : c.moveTo(467 + x, y); }
      c.stroke();
    }
    c.fillStyle = '#eadfce'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '300 96px "Josefin Sans", "Century Gothic", sans-serif';
    c.fillText('RÍOS DE AGUA', 512, 175);
    c.font = '300 38px "Josefin Sans", "Century Gothic", sans-serif';
    c.fillText('L I V I N G', 512, 262);
    c.fillRect(270, 260, 130, 2); c.fillRect(624, 260, 130, 2);
    signTex.needsUpdate = true;
  }
  pintarLetrero();
  document.fonts && document.fonts.ready.then(pintarLetrero);
  const signFront = new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.18, roughness: 0.7 });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(EX1 - EX0 + 0.6, 1.35, 1.9), [letrero, letrero, letrero, letrero, signFront, letrero]);
  sign.position.set((EX0 + EX1) / 2 + 0.1, PL + 3.35, FZ + 0.95); sign.castShadow = true; scene.add(sign);
  for (const x of [EX0 + 0.5, DOORX, EX1 - 0.5]) foco(x, PL + 2.66, FZ + 1.3);
  aplique(EX1 + 0.02, PL + 1.9, FZ + 0.4);
  aplique(TX0 - 0.02, PL + 1.9, FZ + 0.6);
  // rampa con muretes y luz rasante
  const RX0 = 3.0, RX1 = 4.6, RZ0 = EZ1, RZ1 = EZ1 + 3.2, ang = Math.atan2(PL - 0.2, RZ1 - RZ0), largo = Math.hypot(PL - 0.2, RZ1 - RZ0);
  const rampa = new THREE.Group();
  rampa.position.set((RX0 + RX1) / 2, (PL + 0.2) / 2, (RZ0 + RZ1) / 2); rampa.rotation.x = ang; scene.add(rampa);
  box(RX1 - RX0, 0.2, largo, conc, 0, -0.1, 0, rampa);
  for (const sx of [-1, 1]) {
    box(0.2, 0.9, largo, conc2, sx * ((RX1 - RX0) / 2 + 0.1), 0.35, 0, rampa);
    box(0.02, 0.03, largo - 0.2, luz(0xffcf85, 1.6), sx * ((RX1 - RX0) / 2 - 0.01), 0.1, 0, rampa);
  }
  box(RX1 - RX0 + 0.4, PL, 0.3, conc2, (RX0 + RX1) / 2, PL / 2 - 0.2, RZ0 + 0.5);        // relleno bajo la rampa
  box(0.5, 0.75, 3.4, conc2, 4.95, 0.55, RZ0 + 1.7);                                     // jardinera lateral
  for (let z = RZ0 + 0.3; z < RZ1; z += 0.55) planta(4.95, 0.9, z, 1.1);
  // hueco a la izquierda de la rampa (entre garaje y rampa)
  box(RX0 - EX0, 0.9, 1.2, conc2, (EX0 + RX0) / 2, 0.65, EZ1 + 0.6);
  for (let x = EX0 + 0.3; x < RX0 - 0.2; x += 0.45) planta(x, 1.1, EZ1 + 0.6, 1.0);

  // ventanas iluminadas sobre la marquesina
  for (const x of [-3.9, -2.2]) { box(1.1, 0.75, 0.08, interior, x, PL + 3.55, FZ + 0.05); box(1.2, 0.85, 0.05, negro, x, PL + 3.55, FZ + 0.02); }
  box(1.0, 0.05, 0.06, negro, -1.2, PL + 3.55, FZ + 0.06);

  // altura del suelo donde camina la persona (andén, rampa o descanso)
  function sueloEn(x, z) {
    if (z > ROAD_N - 0.1) return 0;
    if (x > RX0 - 0.1 && x < RX1 + 0.1) {
      if (z <= RZ0) return PL;
      if (z < RZ1) return PL - (PL - 0.2) * (z - RZ0) / (RZ1 - RZ0);
    }
    if (z <= EZ1 && x > EX0) return PL;
    return 0.2;
  }

  // ---------- Taxi (hatchback amarillo, como los de Medellín) ----------
  function makeTaxi() {
    const g = new THREE.Group();
    const yellow = std(0xffc61a, { roughness: 0.3, metalness: 0.2 });
    const glass = std(0x1a2228, { roughness: 0.06, metalness: 0.7 });
    const black = std(0x151515, { roughness: 0.8 });
    const rim = std(0xc3c6c9, { metalness: 0.75, roughness: 0.3 });
    const head = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3c4, emissiveIntensity: 0.7 });
    const tail = new THREE.MeshStandardMaterial({ color: 0xb3171c, emissive: 0x880000, emissiveIntensity: 0.6 });

    // Perfil lateral extruido a lo ancho (frente hacia -x), con bordes redondeados
    function extruir(puntos, ancho, bisel, mat) {
      const s = new THREE.Shape();
      puntos.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
      s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: ancho, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 4, curveSegments: 6 });
      geo.translate(0, 0, -ancho / 2);
      const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; g.add(m);
      return m;
    }
    // carrocería baja: capó corto e inclinado, cola recta de hatchback
    extruir([[-1.70, 0.34], [-1.76, 0.56], [-1.70, 0.76], [-1.05, 0.93], [1.66, 0.97], [1.72, 0.80], [1.70, 0.34]], 1.46, 0.07, yellow);
    // cabina alta y redondeada (vidrios oscuros)
    extruir([[-1.02, 0.93], [-0.32, 1.38], [1.28, 1.42], [1.64, 1.10], [1.67, 0.95]], 1.36, 0.05, glass);
    // techo y parantes amarillos
    box(1.5, 0.06, 1.38, yellow, 0.48, 1.46, 0, g);
    box(0.09, 0.47, 1.47, yellow, 0.16, 1.18, 0, g);      // parante B
    box(0.22, 0.4, 1.45, yellow, 1.42, 1.15, 0, g);       // parante C
    // frente
    box(0.05, 0.12, 0.62, black, -1.81, 0.62, 0, g);      // parrilla
    box(0.12, 0.14, 1.5, black, -1.80, 0.4, 0, g);        // bómper
    for (const z of [-0.5, 0.5]) {
      const f = box(0.1, 0.13, 0.32, head, -1.73, 0.75, z, g); f.rotation.y = z > 0 ? 0.25 : -0.25;
      box(0.06, 0.24, 0.2, tail, 1.77, 0.84, z * 1.24, g);
      box(0.14, 0.1, 0.1, black, -0.78, 1.0, z * 1.74, g); // espejos
    }
    box(0.12, 0.14, 1.5, black, 1.78, 0.42, 0, g);        // bómper trasero
    // placas
    const pc = document.createElement('canvas'); pc.width = 256; pc.height = 96;
    const px = pc.getContext('2d');
    px.fillStyle = '#f3c51b'; px.fillRect(0, 0, 256, 96);
    px.strokeStyle = '#111'; px.lineWidth = 6; px.strokeRect(4, 4, 248, 88);
    px.fillStyle = '#111'; px.font = 'bold 54px sans-serif'; px.textAlign = 'center'; px.textBaseline = 'middle';
    px.fillText('TMD 482', 128, 52);
    const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.MeshStandardMaterial({ map: ptex });
    const pw = new THREE.MeshStandardMaterial({ color: 0xf3c51b });
    for (const [x, cara] of [[-1.84, 1], [1.83, 0]]) {
      const mats = [pw, pw, pw, pw, pw, pw]; mats[cara] = pm;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.36), mats);
      p.position.set(x, 0.5, 0); g.add(p);
    }
    // letrero TAXI pequeño en el techo
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    const cx = cv.getContext('2d');
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, 256, 96);
    cx.fillStyle = '#111'; cx.font = 'bold 70px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText('TAXI', 128, 52);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const tm = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 });
    const wm = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.2), [wm, wm, wm, wm, tm, tm]);
    sign.position.set(0.45, 1.57, 0); g.add(sign);
    // ruedas con pasos de rueda oscuros
    const wheels = [];
    for (const x of [-1.12, 1.15]) for (const z of [-1, 1]) {
      const arco = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.02, 20), black);
      arco.rotation.x = Math.PI / 2; arco.position.set(x, 0.34, z * 0.81); g.add(arco);
      const w = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.24, 20), black);
      tire.rotation.x = Math.PI / 2; tire.castShadow = true; w.add(tire);
      const llanta = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 12), rim);
      llanta.rotation.x = Math.PI / 2; llanta.position.z = z * 0.125; w.add(llanta);
      w.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.255), rim));
      w.position.set(x, 0.3, z * 0.72); g.add(w); wheels.push(w);
    }
    // puerta trasera derecha (lado del andén = -z), bisagra adelante
    const door = new THREE.Group();
    door.position.set(0.2, 0.64, -0.81);
    box(0.74, 0.6, 0.05, yellow, 0.37, 0, -0.02, door);
    box(0.7, 0.4, 0.03, glass, 0.37, 0.52, 0.04, door);
    box(0.08, 0.03, 0.03, black, 0.62, 0.2, -0.05, door); // manija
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
  const TZ = ROAD_N + 2.4, STOP_X = 2.4, START_X = 75, END_X = -110, px0 = STOP_X + 0.7;
  const PATH = [[px0, TZ - 1.35], [DOORX + 0.25, ROAD_N - 0.5], [DOORX + 0.25, D / 2 + 1.0], [DOORX, D / 2 - 1.4]];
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
    taxi.wheels.forEach(w => w.rotation.z = (START_X - x) / 0.3);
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
      const y = sueloEn(p.x, p.z);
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
    const near = activo && Math.hypot(P.g.position.x - DOORX, P.g.position.z - (D / 2 + 0.4)) < 3.4;
    arr.doorK += ((near ? 1 : 0) - arr.doorK) * Math.min(1, dt * 4);
    doorL.position.x = DOORX - 0.45 - 0.85 * arr.doorK;
    doorR.position.x = DOORX + 0.45 + 0.85 * arr.doorK;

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
    entrada: { p: [1.5, 4.2, 25], t: [0.3, 3.0, 8] },
    fachada: { p: [0, 24, 66], t: [0, 24, 0] },
    calle: { p: [-12, 1.7, 30], t: [0, 30, 0] },
    aerea: { p: [-58, 78, 64], t: [0, 18, 0] },
    metro: { p: [62, 26, -96], t: [14, 10, -36] },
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
    luzMats.forEach(m => m.emissiveIntensity = m.userData.base * (on ? 1.8 : 1));
    windowMats.forEach((m, i) => {
      const lit = on && ((i * 7919) % 100) < 55;
      m.emissive.set(lit ? 0xffc77a : 0x000000);
      m.emissiveIntensity = lit ? 0.9 : 0;
    });
  }

  // Atardecer para la intro: luz dorada y la entrada encendida, como en el render de referencia
  function atardecer() {
    scene.fog.color.set(0xe6d2bb);
    sun.color.set(0xffd4a8); sun.intensity = 1.5; sun.position.set(-60, 32, 55);
    hemi.color.set(0xfff0dc); hemi.intensity = 0.8;
    lampMats.forEach(m => m.emissiveIntensity = 1.2);
    luzMats.forEach(m => m.emissiveIntensity = m.userData.base * 1.6);
    windowMats.forEach((m, i) => {
      const lit = ((i * 7919) % 100) < 30;
      m.emissive.set(lit ? 0xffc77a : 0x000000);
      m.emissiveIntensity = lit ? 0.6 : 0;
    });
  }
  if (INTRO) atardecer();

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
    metro(dt);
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
