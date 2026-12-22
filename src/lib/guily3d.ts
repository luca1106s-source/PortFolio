// @ts-nocheck : Three.js est chargé en ligne, sans ses types.
// Maquette 3D du robot Le Guily, reprise du site du projet :
// https://github.com/The-Guily/Le-Guily (Website/index.html)
// Unités : millimètres. +z = avant, +y = haut, x = axe des roues.

const ADRESSE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const EMPREINTE = 'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu';
let attente: Promise<void> | null = null;

/** Charge Three.js une seule fois, et seulement si une page en a besoin. */
export function chargerThree(): Promise<void> {
  attente ??= new Promise((ok, non) => {
    if (window.THREE) return ok();
    const s = document.createElement('script');
    s.src = ADRESSE;
    s.integrity = EMPREINTE;
    s.crossOrigin = 'anonymous';
    s.onload = () => ok();
    s.onerror = () => {
      attente = null;
      non(new Error('Three.js'));
    };
    document.head.append(s);
  });
  return attente;
}

export interface Pose {
  angle: number; // degrés, + = penché vers l'avant
  x: number; // millimètres
  bras: number; // 0 = replié, 1 = salut
}

export interface Maquette {
  dessiner(t: number, pose: Pose): void;
  taille(): void;
  fermer(): void;
}

export function creerMaquette(cv: HTMLCanvasElement, calme: boolean, surClic?: () => void): Maquette {
  const T = window.THREE;
  const PI = Math.PI;
  const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 1, 6000);

  /* lumières : clé blanche, contre-jour orange, appoint bleu */
  scene.add(new T.HemisphereLight(0xbfd4ff, 0x1a1d24, 0.75));
  const key = new T.DirectionalLight(0xffffff, 1.05);
  key.position.set(260, 460, 320);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -300, right: 300, top: 300, bottom: -300, near: 10, far: 1600 });
  key.shadow.bias = -0.0006;
  scene.add(key);
  const rim = new T.DirectionalLight(0xff7a3d, 1.1); rim.position.set(-160, 260, -420); scene.add(rim);
  const fill = new T.DirectionalLight(0x6f8cff, 0.45); fill.position.set(-380, 160, 160); scene.add(fill);

  /* sol : ombre + quadrillage qui s'efface en cercle + halo orange */
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; };
  const sol = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.ShadowMaterial({ opacity: 0.38 }));
  sol.rotation.x = -PI / 2; sol.receiveShadow = true; scene.add(sol);
  const gridTex = tex(1024, 1024, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0, 'rgba(255,255,255,0.22)'); grd.addColorStop(0.55, 'rgba(255,255,255,0.08)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.strokeStyle = grd; g.lineWidth = 2;
    for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  });
  const grid = new T.Mesh(new T.PlaneGeometry(1000, 1000), new T.MeshBasicMaterial({ map: gridTex, transparent: true, depthWrite: false }));
  grid.rotation.x = -PI / 2; grid.position.y = 0.3; scene.add(grid);
  const haloTex = tex(256, 256, (g, w) => {
    const grd = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    grd.addColorStop(0, 'rgba(255,130,80,0.34)'); grd.addColorStop(1, 'rgba(255,90,31,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, w);
  });
  const halo = new T.Mesh(new T.PlaneGeometry(420, 420), new T.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  halo.rotation.x = -PI / 2; halo.position.y = 0.5; scene.add(halo);

  /* ---- matériaux ---- */
  const mat = (c, r = .6, m = 0, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o));
  const M = {
    shell: mat(0xe9ebee, .42), shellD: mat(0xe9ebee, .42, 0, { side: T.DoubleSide }), hatch: mat(0xd3d8de, .5),
    deck: mat(0x2a2f37, .65), acc: mat(0xff5a1f, .35, .35), alu: mat(0xb2b8c0, .35, .55), steel: mat(0x9097a0, .3, .65),
    dark: mat(0x1c1f24, .7), tire: mat(0x141518, .92), tpu: mat(0x2b2f36, .85), tpuD: mat(0x2b2f36, .85, 0, { side: T.DoubleSide }),
    pcb: mat(0x14171b, .5), blue: mat(0x1d3f7a, .5), white: mat(0xf1f0ea, .7), nylon: mat(0xe6e0cf, .6),
    led: mat(0xff5a1f, .4, 0, { emissive: 0xff5a1f, emissiveIntensity: 1 }),
    ledD: mat(0xff5a1f, .4, 0, { emissive: 0xff5a1f, emissiveIntensity: 1, side: T.DoubleSide }),
    red: mat(0xc8312b, .55, 0, { emissive: 0xff2a10, emissiveIntensity: .8 }), green: mat(0x1f8a4c, .6),
    yel: mat(0xf2c230, .5), sblue: mat(0x2f6fd6, .5),
    wY: mat(0xf2c230, .6), wG: mat(0x2fae5c, .6), wB: mat(0x2f6fd6, .6), wR: mat(0xd6332b, .6), wK: mat(0x1a1a1a, .6),
    glass: mat(0x0b0f14, .08, .3, { transparent: true, opacity: .5 }),
    eye: mat(0x0d1a2a, .3, 0, { emissive: 0x7fc8ff, emissiveIntensity: .9 }),
    status: mat(0xff5a1f, .4, 0, { emissive: 0xff5a1f, emissiveIntensity: 1 }),
  };

  /* ---- petites fonctions de construction ---- */
  const reg = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
  const put = (geo, m, x, y, z, g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); reg(o); g.add(o); return o; };
  const box = (w, h, d, m, x, y, z, g) => put(new T.BoxGeometry(w, h, d), m, x, y, z, g);
  const cyl = (ax, r, l, m, x, y, z, g, seg = 32) => { const geo = new T.CylinderGeometry(r, r, l, seg); if (ax === 'x') geo.rotateZ(PI / 2); if (ax === 'z') geo.rotateX(PI / 2); return put(geo, m, x, y, z, g); };
  const tube = (pts, r, m, g) => put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 48, r, 8), m, 0, 0, 0, g);
  const ext = (s, t) => new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 14 });
  const poly = (pts) => { const s = new T.Shape(); pts.forEach(([u, v], i) => (i ? s.lineTo(u, v) : s.moveTo(u, v))); s.closePath(); return s; };
  const rr = (p, x, y, w, h, r) => { const a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2; p.moveTo(a + r, b); p.lineTo(c - r, b); p.absarc(c - r, b + r, r, -PI / 2, 0, false); p.lineTo(c, d - r); p.absarc(c - r, d - r, r, 0, PI / 2, false); p.lineTo(a + r, d); p.absarc(a + r, d - r, r, PI / 2, PI, false); p.lineTo(a, b + r); p.absarc(a + r, b + r, r, PI, PI * 1.5, false); return p; };
  const hC = (s, x, y, r) => { const p = new T.Path(); p.absarc(x, y, r, 0, PI * 2, true); s.holes.push(p); };
  const hRR = (s, x, y, w, h, r) => s.holes.push(rr(new T.Path(), x, y, w, h, r));
  const hH = (s, x, y, r) => { const p = new T.Path(); for (let i = 0; i < 6; i++) { const a = PI / 6 + i * PI / 3; i ? p.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)) : p.moveTo(x + r * Math.cos(a), y + r * Math.sin(a)); } p.closePath(); s.holes.push(p); };
  const cham = (w, d, c) => { const a = w / 2, b = d / 2; return poly([[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]]); };
  const plate = (s, t, m, y, g) => { const geo = ext(s, t); geo.rotateX(-PI / 2); geo.translate(0, -t / 2, 0); return put(geo, m, 0, y, 0, g); };
  const side = (s, d, x0, m, g) => { const geo = ext(s, d); geo.rotateY(-PI / 2); return put(geo, m, x0, 0, 0, g); };
  const range = (a, b, st) => { const r = []; for (let v = a; v <= b + 1e-6; v += st) r.push(v); return r; };
  const arcBand = (sg, rO, rI) => { const p = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * PI / 2; p.push([sg * (18 + rO * Math.cos(a)), 175 + rO * Math.sin(a)]); } p.push([0, 175 + rO], [0, 175 + rI]); for (let i = 16; i >= 0; i--) { const a = i / 16 * PI / 2; p.push([sg * (18 + rI * Math.cos(a)), 175 + rI * Math.sin(a)]); } return poly(p); };

  /* ---- hiérarchie : robot (roule) > pivot (penche autour de l'axe des roues) > corps ---- */
  /* moteurs JGB37-520 et roues Ø65 mm : axe des roues à 32,5 mm du sol ; étage 1 remonté de 6 mm */
  const R_ROUE = 32.5, AXE = R_ROUE, DY1 = 6;
  const robot = new T.Group(); scene.add(robot);
  const pivot = new T.Group(); pivot.position.y = AXE; robot.add(pivot);
  const corps = new T.Group(); corps.position.y = -AXE; pivot.add(corps);
  const yeux = [];

  /* joues, moteurs, pare-chocs */
  for (const s of [1, -1]) {
    const sh = new T.Shape(); sh.moveTo(-28, 12); sh.lineTo(28, 12); sh.lineTo(48, 28); sh.lineTo(48, 175); sh.absarc(18, 175, 30, 0, PI / 2, false); sh.lineTo(-18, 205); sh.absarc(-18, 175, 30, PI / 2, PI, false); sh.lineTo(-48, 28); sh.closePath();
    hC(sh, 0, AXE, 6.5); hC(sh, 15.5, AXE, 1.6); hC(sh, -15.5, AXE, 1.6); if (s > 0) hC(sh, -10, 189, 7);
    side(sh, 4, s > 0 ? 75 : -71, M.shell, corps);
    for (const y of [49 + DY1, 92, 135, 173]) box(5, 3, 72, M.shell, s * 68.5, y, 0, corps);
    const ys = s > 0 ? range(90, 150, 10) : range(90, 170, 10);
    for (const y of ys) for (const z of range(-30, 30, 10)) cyl('x', 1.8, .6, M.dark, s * 75.3, y, z, corps, 10);
    cyl('x', 18.5, 22, M.alu, s * 60, AXE, 0, corps);
    cyl('x', 17, 31, M.steel, s * 33.5, AXE, 0, corps);
    cyl('x', 17.2, 1.6, M.green, s * 17.2, AXE, 0, corps);
    cyl('x', 16, 11.4, M.dark, s * 10.7, AXE, 0, corps);
    cyl('x', 6, 4, M.alu, s * 73, AXE, 0, corps, 24);
    cyl('x', 3, 20, M.steel, s * 81, AXE, 0, corps, 16);
    const an = new T.Shape(); an.absarc(0, 0, 19.7, 0, PI * 2, false); hC(an, 0, 0, 17.2); const ag = ext(an, 10); ag.rotateY(PI / 2); put(ag, M.shell, s * 33.5 - 5, AXE, 0, corps);
    box(10, 4.6, 14, M.shell, s * 33.5, 54.2, 0, corps);
    side(poly([[50, 56], [50, 27], [30, 10.5], [14, 10.5], [14, 16], [28, 16], [44, 29], [44, 56]].map(([u, v]) => [s * u, v])), 142, 71, M.tpuD, corps);
  }
  {
    const lt = tex(640, 100, (g) => { g.fillStyle = '#2a2f37'; g.font = '700 78px "Chakra Petch",sans-serif'; g.textBaseline = 'middle'; g.fillText('LE-GUILY', 8, 52); g.fillStyle = '#ff5a1f'; g.fillRect(450, 40, 180, 22); });
    const lg = new T.PlaneGeometry(64, 10); lg.rotateY(-PI / 2);
    const lm = new T.Mesh(lg, new T.MeshBasicMaterial({ map: lt, transparent: true })); lm.position.set(-75.35, 182, 0); corps.add(lm);
  }

  /* étages : plateaux, PCB, breadboard + ESP32, batterie */
  const railScrews = (y, zs) => { for (const x of [68, -68]) for (const z of zs) cyl('y', 2.8, 1.6, M.steel, x, y, z, corps, 16); };
  { const s = cham(142, 84, 6); for (const x of range(-60, 60, 10)) for (const z of [36, -36]) hC(s, x, -z, 1.7); for (const x of [41, -41]) for (const z of [26, -26]) hC(s, x, -z, 1.4); for (const x of [50, -50]) hRR(s, x, 0, 6, 24, 3); for (const x of [60, -60]) for (const z of [18, -18]) hH(s, x, -z, 5); plate(s, 3, M.deck, 52 + DY1, corps); railScrews(54.3 + DY1, [-30, 0, 30]); }
  for (const x of [41, -41]) for (const z of [26, -26]) cyl('y', 2.5, 8, M.nylon, x, 57.5 + DY1, z, corps, 6);
  const pcbT = tex(900, 600, (g, w, h) => {
    g.fillStyle = '#121519'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1e2c27'; g.lineWidth = 6;
    for (let i = 0; i < 13; i++) { const y = 60 + i * 38, k = (i * 97) % 260; g.beginPath(); g.moveTo(70, y); g.lineTo(300 + k, y); g.lineTo(330 + k, y + 28); g.lineTo(830, y + 28); g.stroke(); }
    g.strokeStyle = '#c8a048'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
  });
  { const pm = M.pcb, pt = mat(0xffffff, .5, 0, { map: pcbT }); const o = new T.Mesh(new T.BoxGeometry(90, 1.6, 60), [pm, pm, pt, pm, pm, pm]); o.position.set(0, 62.3 + DY1, 0); reg(o); corps.add(o); }
  const y0 = 63.1 + DY1;
  for (const x of [-25, 0, 25]) box(20, 9, 9, M.dark, x, y0 + 4.5, 22.5, corps);
  for (const z of [11.7, -8.7]) box(48, 8.5, 2.5, M.dark, -10, y0 + 4.25, z, corps);
  box(55, 1.6, 23, M.blue, -10, y0 + 9.3, 1.5, corps); box(7, 1, 7, M.dark, -6, y0 + 10.6, 1.5, corps);
  box(25.4, 1.6, 17.8, M.blue, 31, y0 + 3.8, 1.5, corps);
  for (const x of [3.5, 30.5]) { box(25, 1.6, 20, M.blue, x, y0 + 3.8, -20, corps); for (const o of [-6, 6]) box(10, 8, 7, M.green, x + o, y0 + 8.6, -26, corps); }
  box(22, 1.6, 17, M.blue, -23, y0 + 3.8, -20, corps); box(8, 6, 14, M.dark, -40, y0 + 3, -20, corps); box(4, 5, 10, M.wR, -40, y0 + 8.5, -20, corps);
  { const s = cham(142, 84, 6); for (const x of range(-60, 60, 10)) for (const z of [36, -36]) hC(s, x, -z, 1.7); for (const x of [54, -54]) hRR(s, x, 0, 8, 36, 4); plate(s, 3, M.deck, 95, corps); railScrews(97.3, [-30, 30]); }
  box(82, 8.5, 55, M.white, 0, 100.75, 0, corps);
  box(55, 1.6, 28, M.pcb, 5, 108.3, 0, corps); box(25.5, 3.2, 18, M.alu, 19.75, 110.7, 0, corps);
  [[M.wY, 0], [M.wG, 1.8], [M.wB, 3.6], [M.wK, 5.4]].forEach(([m, o]) => tube([[21 + o, y0 + 9.5, 22], [38 + o * .3, 80, 26], [52, 84, 10 - o], [54, 95, -o], [54, 100, -6 - o], [44, 105, -10], [30 - o, 105.6, -11.4]], .8, m, corps));
  { const s = cham(142, 84, 6); for (const x of range(-60, 60, 10)) for (const z of [36, -36]) hC(s, x, -z, 1.7); hRR(s, -56, 0, 6, 20, 3); plate(s, 3, M.deck, 138, corps); railScrews(140.3, [-30, 30]); }
  const batT = tex(1050, 340, (g, w, h) => { g.fillStyle = '#1f2633'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5a1f'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26); g.fillStyle = '#e9ecf1'; g.font = '700 64px "Chakra Petch",sans-serif'; g.fillText('LiPo 3S', 60, 150); });
  { const bm = mat(0x1f2633, .55), lm = mat(0xffffff, .55, 0, { map: batT }); const o = new T.Mesh(new T.BoxGeometry(105, 25, 34), [bm, bm, lm, bm, lm, lm]); o.position.set(0, 154, 0); reg(o); corps.add(o); }
  box(8, 8, 16, M.yel, -40, 147, -30, corps);
  { const s = cham(142, 84, 6); for (const x of range(-60, 60, 10)) for (const z of [-36, -30, -20, -10, 0, 10, 20, 30, 36]) hC(s, x, -z, 1.7); plate(s, 3, M.deck, 176, corps); railScrews(178.3, [-30, 30]); }
  cyl('y', 4, 25, M.shell, -48, 190, 0, corps, 16);

  /* bras d'épaule (servo caché sous le dessus, articulations S = épaule, F = coude) */
  box(37, 19.7, 40.7, M.dark, 52.5, 189, 0, corps); box(8, 3.6, 8, M.shell, 48, 200.7, 0, corps);
  cyl('x', 3, 6, M.steel, 74, 189, -10, corps, 16);
  const S = new T.Group(); S.position.set(0, 189, -10); corps.add(S);
  const stadium = (L, r, slot) => {
    const s = new T.Shape(); s.moveTo(0, -r); s.lineTo(L, -r); s.absarc(L, 0, r, -PI / 2, PI / 2, false); s.lineTo(0, r); s.absarc(0, 0, r, PI / 2, PI * 1.5, false);
    if (slot) { const p = new T.Path(); p.moveTo(slot[0], -slot[2]); p.lineTo(slot[1], -slot[2]); p.absarc(slot[1], 0, slot[2], -PI / 2, PI / 2, false); p.lineTo(slot[0], slot[2]); p.absarc(slot[0], 0, slot[2], PI / 2, PI * 1.5, false); s.holes.push(p); }
    return s;
  };
  const link = (L, r, t, x1, m, g, slot) => { const geo = ext(stadium(L, r, slot), t); geo.rotateY(-PI / 2); return put(geo, m, x1 + t, 0, 0, g); };
  cyl('x', 10, 2.5, M.alu, 77.75, 0, 0, S);
  link(72, 11, 6, 79, M.shell, S, [20, 52, 4]);
  cyl('x', 13, 3, M.acc, 86.5, 0, 0, S, 40);
  box(14, 18, 30, M.shell, 92, 0, 72, S); cyl('x', 9.5, 1, M.acc, 99.3, 0, 72, S, 32);
  const F = new T.Group(); F.position.set(0, 0, 72); S.add(F);
  link(55, 8, 5, 99, M.shell, F, [16, 38, 3]);
  cyl('x', 7, 2, M.acc, 105, 0, 0, F, 24);
  box(12, 16, 14, M.shell, 98, 0, 59, F);
  for (const o of [-6, 6]) { box(4, 3, 22, M.acc, 98, o, 76, F); box(4.4, 3.4, 6, M.dark, 98, o, 85, F); }

  /* coques, vitre, yeux, LED, trappe, poignée */
  { const s = poly([[-69.5, 56], [69.5, 56], [69.5, 175], [-69.5, 175]]); hRR(s, 0, 104, 104, 72, 8); for (const x of [13, -13]) hC(s, x, 156, 8.4); hC(s, 0, 156, 2); hC(s, 0, 168, 3); put(ext(s, 2.5), M.shell, 0, 0, 45.5, corps); }
  side(arcBand(1, 30, 27.5), 139, 69.5, M.shellD, corps);
  { const g = new T.Mesh(new T.BoxGeometry(108, 76, 2), M.glass); g.position.set(0, 104, 44.5); corps.add(g); }
  for (const x of [13, -13]) { const t = new T.Mesh(new T.TorusGeometry(9.6, 1.1, 10, 40), M.acc); t.position.set(x, 156, 48.2); reg(t); corps.add(t); }
  const led = cyl('z', 1.8, .6, M.status, 0, 156, 47.6, corps, 12);
  for (const s of [1, -1]) {
    box(1.5, 119, 2.5, M.led, s * 70.25, 115.5, 46.75, corps); side(arcBand(1, 30, 27.5), 1.5, s > 0 ? 71 : -69.5, M.ledD, corps);
    box(1.5, 119, 2.5, M.tpu, s * 70.25, 115.5, -46.75, corps); side(arcBand(-1, 30, 27.5), 1.5, s > 0 ? 71 : -69.5, M.tpuD, corps);
  }
  { const s = poly([[-69.5, 56], [69.5, 56], [69.5, 175], [-69.5, 175]]); hRR(s, 0, 149, 114, 42, 6); for (let i = 0; i < 5; i++) hRR(s, 0, 72 + i * 7, 70, 3, 1.5); hRR(s, 0, 116, 80, 3, 1.5); put(ext(s, 2.5), M.shell, 0, 0, -48, corps); }
  side(arcBand(-1, 30, 27.5), 139, 69.5, M.shellD, corps);
  box(78, 2.4, 1, M.red, 0, 116, -45, corps);
  put(ext(rr(new T.Shape(), 0, 149, 113, 41, 5), 2.5), M.hatch, 0, 0, -48.2, corps);
  box(45, 20, 1.6, M.blue, 0, 156, 43.4, corps);
  for (const x of [13, -13]) { cyl('z', 8, 3.8, M.alu, x, 156, 46.1, corps); yeux.push(cyl('z', 7.4, .4, M.eye, x, 156, 48.05, corps)); }
  { const s = rr(new T.Shape(), 0, 212.5, 116, 15, 7); hRR(s, 0, 212, 76, 6, 3); put(ext(s, 18), M.tpu, 0, 0, -9, corps); }
  for (const x of [48, -48]) cyl('y', 5.5, 4, M.acc, x, 222, 0, corps, 14);

  /* roues : en dehors du corps pour ne pas pencher avec lui */
  const roues = [];
  for (const s of [1, -1]) {
    const wg = new T.Group(); wg.position.set(s * 90, AXE, 0); robot.add(wg);
    const prof = [[23.2, -13], [28.8, -13], [31.2, -12], [32.5, -9], [32.5, 9], [31.2, 12], [28.8, 13], [23.2, 13]].map((p) => new T.Vector2(p[0], p[1]));
    const tg = new T.LatheGeometry(prof, 64); tg.rotateZ(PI / 2); put(tg, M.tire, 0, 0, 0, wg);
    const rs = new T.Shape(); rs.absarc(0, 0, 23.2, 0, PI * 2, false); hC(rs, 0, 0, 19); const rg = ext(rs, 22); rg.rotateY(PI / 2); rg.translate(-11, 0, 0); put(rg, M.shell, 0, 0, 0, wg);
    for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5 + .3; const sp = box(4, 14, 5, M.shell, s * 6, 12 * Math.cos(a), 12 * Math.sin(a), wg); sp.rotation.x = a; }
    cyl('x', 7, 16, M.acc, s * 2, 0, 0, wg, 24);
    roues.push(wg);
  }

  /* ---- caméra : orbite lente + glisser pour tourner ---- */
  const tgt = new T.Vector3(0, 108, 0);
  let th = 0.7, ph = 1.2, rad = 640, vth = 0, auto = !calme, suite = 0;
  const taille = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    rad = Math.max(560, 175 / (Math.tan((16 * PI) / 180) * camera.aspect)); // le robot tient toujours dans le cadre
  };
  let geste = null, chemin = 0;
  const prendre = (e) => { geste = { x: e.clientX, y: e.clientY }; chemin = 0; vth = 0; auto = false; cv.setPointerCapture(e.pointerId); };
  const bouger = (e) => {
    if (!geste) return;
    const dx = e.clientX - geste.x, dy = e.clientY - geste.y;
    geste = { x: e.clientX, y: e.clientY };
    chemin += Math.abs(dx) + Math.abs(dy);
    vth = -dx * 0.008;
    th += vth;
    ph = Math.min(1.5, Math.max(0.55, ph - dy * 0.006));
  };
  const lacher = (e) => {
    if (!geste) return;
    geste = null;
    if (e.type === 'pointerup' && chemin < 6) surClic?.();
    clearTimeout(suite);
    suite = window.setTimeout(() => { if (!geste) auto = !calme; }, 2500);
  };
  cv.addEventListener('pointerdown', prendre);
  cv.addEventListener('pointermove', bouger);
  cv.addEventListener('pointerup', lacher);
  cv.addEventListener('pointercancel', lacher);
  taille();

  scene.add(key.target);
  const CASE = 1000 / 32; // côté d'un carreau du sol
  let suivi = 0;
  let bras = 0;
  return {
    taille,
    dessiner(t, pose) {
      pivot.rotation.x = (pose.angle * PI) / 180; // penche autour de l'axe des roues
      robot.position.z = pose.x;
      // La caméra suit le robot, et le sol défile sous lui sans jamais finir
      suivi += (pose.x - suivi) * 0.07;
      tgt.z = halo.position.z = sol.position.z = key.target.position.z = suivi;
      key.position.z = 320 + suivi;
      grid.position.z = Math.round(suivi / CASE) * CASE;
      for (const r of roues) r.rotation.x = pose.x / R_ROUE;
      bras += (pose.bras - bras) * 0.05;
      S.rotation.x = PI / 2 + (0.3 - PI / 2) * bras;
      F.rotation.x = -PI + 0.15 + (-0.55 + PI - 0.15) * bras + (bras > 0.8 ? 0.3 * Math.sin(t * 9) : 0);
      const blink = t % 4.3 < 0.13 ? 0.12 : 1;
      yeux.forEach((y) => { y.scale.y = blink; });
      M.status.emissiveIntensity = 0.5 + 0.5 * Math.abs(Math.sin(t * 2.4));
      if (!geste) {
        th += vth;
        vth *= 0.94;
        if (auto) th += 0.0025;
      }
      camera.position.set(tgt.x + rad * Math.sin(ph) * Math.sin(th), tgt.y + rad * Math.cos(ph), tgt.z + rad * Math.sin(ph) * Math.cos(th));
      camera.lookAt(tgt);
      renderer.render(scene, camera);
    },
    fermer() {
      clearTimeout(suite);
      cv.removeEventListener('pointerdown', prendre);
      cv.removeEventListener('pointermove', bouger);
      cv.removeEventListener('pointerup', lacher);
      cv.removeEventListener('pointercancel', lacher);
      renderer.dispose();
    },
  };
}
