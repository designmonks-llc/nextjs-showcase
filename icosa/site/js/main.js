/* ICOSA v2 "Resolve".
   One fixed 1440 x 900 stage, one live three.js body (the Core) that is on screen for the whole page,
   one background whose light travels with the scroll, and a reticle grid that follows the Core. */
import * as THREE from 'three';

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (p, a, b) => clamp((p - a) / (b - a));
const io = (t) => t * t * (3 - 2 * t), out3 = (t) => 1 - Math.pow(1 - t, 3), lerp = (a, b, t) => a + (b - a) * t;
const pad = (n, l = 2) => String(n).padStart(l, '0');
const RESTORE = sessionStorage.getItem('icosa-u'); if (RESTORE !== null) sessionStorage.removeItem('icosa-u');
const SKIP = location.search.includes('skip') || RESTORE !== null, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TX = [238, 232, 232], INK = [20, 20, 20], PR = [142, 84, 122], DK = [30, 30, 30], BK = [19, 19, 19], WH = [245, 244, 244];
const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t))), css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

/* ---------- stage ---------- */
/* landscape screens use the 1440 x 900 stage, scaled to fit. Portrait screens (phones, portrait tablets) use a narrow stage
   that fills the width and the height: the same scenes, re-placed (each element's data-m), with the Core on its own path. */
const root = document.documentElement, FORCE = new URLSearchParams(location.search).get('m');
let W = root.clientWidth || innerWidth, H = innerHeight, S = 1, SW = 1440, SH = 900, OX = 0, OY = 0;
const MOB = FORCE ? FORCE === '1' : W / H < .9;
if (MOB) { root.classList.add('mob'); $$('[data-m]').forEach((e) => { e.style.cssText += ';' + e.dataset.m; }); }
function fit() {
  W = root.clientWidth || innerWidth; if (!MOB) H = innerHeight;
  if (MOB) { SW = Math.max(390, W / 1.5, 800 * W / H); S = W / SW; SH = H / S; OX = 0; OY = 0; } /* at least 800 tall, so no scene runs out of height */
  else { SW = 1440; SH = 900; S = Math.min(W / 1440, H / 900); OX = W / 2 - 720 * S; OY = H / 2 - 450 * S; }
  root.style.setProperty('--s', S); root.style.setProperty('--swp', SW + 'px'); root.style.setProperty('--shp', SH + 'px');
  const st = $('#stage'); st.style.width = SW + 'px'; st.style.height = SH + 'px'; st.style.marginLeft = -SW / 2 + 'px'; if (!MOB) st.style.marginTop = -SH / 2 + 'px';
  $$('.ov').forEach((o) => { o.style.width = SW + 'px'; o.style.height = SH + 'px'; });
  if (MOB) ['#gl', '#ret'].forEach((q) => { $(q).style.height = H + 'px'; });
}
fit();
const sx = (x) => OX + x * S, sy = (y) => OY + y * S;

/* ---------- scenes: [id, scroll length in screens] ---------- */
const SC = [['hero', 3.2], ['build', 5.5], ['ctx', 2.2], ['flow', 4.5], ['trust', 2.4], ['tools', 2.4], ['focus', 2], ['foot', 1.2]];
const START = []; let TOTAL = 0; SC.forEach((s) => { START.push(TOTAL); TOTAL += s[1]; });
const U = (i, p) => START[i] + p * SC[i][1];
const spacer = $('#spacer'); const sizeSpacer = () => { spacer.style.height = (TOTAL + 1) * H + 'px'; }; sizeSpacer();

/* ---------- Core keyframes (stage px; r = radius) ---------- */
const KF = [];
const K = (i, p, v) => KF.push({ u: U(i, p), v });
const CX = SW / 2, TOPZ = SH - 470, CTOP = SH - 404;
const bY = (214 + SH - 246) / 2, bR = Math.min(118, (SH - 460) / 2 / 1.11 - 10), cR = clamp((CTOP - 272) / 2 - 16, 40, 76), hY = Math.min(190, (SH - 462) / 2);
const PO = MOB ? {
  hero: { x: SW * .62, y: hY, r: Math.min(200, hY * 1.04), rA: Math.min(200, hY * 1.04) * .47, rB: Math.min(200, hY * 1.04) * .73 },
  prob: { x: CX, y: Math.max(130, .59 * TOPZ), r: 96, rA: 105, rB: 150 },
  build: { x: CX, y: bY, r: bR, rA: bR * 1.11, rB: bR * 1.4 },
  ctx: { x: CX, y: (272 + CTOP) / 2, r: cR, rA: cR + 6 },
  flow: { x: SW - 64, y: 172, r: 42, rA: 48 },
  trust: { x: SW * .8, y: SH * .5, r: 380 },
  tools: { x: CX, y: SH, r: 250, rA: 266 },
  focus: { x: CX, y: 330, r: 120, rA: 132 },
  foot: { x: SW - 54, y: 160, r: 36, rA: 42 },
  gy: 0, gxf: 0,
} : {
  hero: { x: 1090, y: 400, r: 640, rA: 300, rB: 470 }, prob: { x: 1090, y: 330, r: 168, rA: 184, rB: 300 }, build: { x: 720, y: 372, r: 200, rA: 222, rB: 332 },
  ctx: { x: 330, y: 480, r: 300, rA: 322 }, flow: { x: 640, y: 510, r: 170, rA: 190 }, trust: { x: 1000, y: 420, r: 700 }, tools: { x: 720, y: 900, r: 470, rA: 494 },
  focus: { x: 720, y: 350, r: 220, rA: 242 }, foot: { x: 1130, y: 430, r: 230, rA: 252 }, gy: 1, gxf: 1,
};
const { hero: P0, prob: P1, build: P2, ctx: P3, flow: P4, trust: P5, tools: P6, focus: P7, foot: P8 } = PO;
K(0, 0, { x: P0.x, y: P0.y, r: P0.r, pts: 0, edges: 0, eA: .9, faces: 1, polish: 1, gate: 1, spin: 1, ink: 0, dust: 0, spread: 0, rA: P0.rA, rB: P0.rB, rC: 0, blur: 0, gx: 1, gy: PO.gy });
K(0, .5, { x: P1.x, y: P1.y, r: P1.r, polish: 1, faces: 1, edges: 0, pts: 0, dust: 0, rA: P1.rA, rB: P1.rB });
K(0, .56, { polish: 0, edges: 1, pts: 1, dust: 1, spread: 0 });
K(0, .68, { faces: 0 });
K(0, .8, { edges: .5, spread: 1 });
K(0, .91, { spread: 1 });
K(1, 0, { x: P1.x, y: P1.y, r: P1.r, spread: .5, edges: .5, rA: P1.rA, rB: P1.rB });
K(1, .08, { x: P2.x, y: P2.y, r: P2.r, edges: 0, rA: P2.rA, rB: P2.rB, spread: 0, dust: 1 });
K(1, .12, { dust: 0 });
K(1, .27, { edges: 0 }); K(1, .37, { edges: 1 });
K(1, .44, { faces: 0, gate: 0, eA: .9, pts: 1 }); K(1, .6, { faces: 1, spin: 1 });
K(1, .66, { spin: 0, eA: .28, pts: 0 });
K(1, .78, { gate: 0, polish: 0 }); K(1, .795, { gate: 1 }); K(1, .9, { polish: 1, eA: 0 });
K(1, .95, { spin: 0, faces: 1, polish: 1, edges: 1, ink: 0, x: P2.x, y: P2.y, r: P2.r, rA: P2.rA, rB: P2.rB, gx: 1, gy: PO.gy });
K(2, .2, { x: P3.x, y: P3.y, r: P3.r, faces: 0, polish: 0, edges: 1, eA: .85, pts: 1, ink: 1, spin: 1, rA: P3.rA, rB: 0, gx: 0, gy: 0 });
K(2, .9, { x: P3.x, y: P3.y, r: P3.r, faces: 0, polish: 0, pts: 1, eA: .85, rA: P3.rA, rB: 0 });
/* workflow: the Core stays put and changes state at each step. */
K(3, .1, { x: P4.x, y: P4.y, r: P4.r, rA: P4.rA, rB: 0, faces: 0, polish: 0, edges: 1, eA: .85, pts: 1, gate: 1, ink: 0, spin: 1 });
K(3, .27, { x: P4.x }); K(3, .32, { x: P4.x, faces: 0 });
K(3, .42, { faces: 1, eA: .5 });
K(3, .44, { x: P4.x }); K(3, .49, { x: P4.x });
K(3, .58, { polish: .6, eA: .15, pts: 0 });
K(3, .6, { x: P4.x, gate: 1, spin: 1 }); K(3, .65, { x: P4.x, gate: 0, spin: 0 });
K(3, .84, { x: P4.x, gate: 0 }); K(3, .855, { gate: 1 });
K(3, .89, { x: P4.x, polish: 1, eA: 0, spin: 1 });
K(3, .94, { x: P4.x, y: P4.y, r: P4.r, polish: 1, edges: 1, eA: 0, rA: P4.rA, rB: 0 });
K(4, .03, { gate: 0 });
K(4, .14, { x: P5.x, y: P5.y, r: P5.r, polish: .12, eA: .22, gate: 0, spin: 0, rA: 0, rB: 0 });
K(4, .86, { x: P5.x, y: P5.y, r: P5.r, polish: .12, eA: .22, gate: 0, spin: 0, rA: 0, rB: 0, rC: 0, ink: 0 });
K(4, .96, { polish: 1, gate: 1, eA: 0 });
K(5, .16, { x: P6.x, y: P6.y, r: P6.r, spin: 1, ink: 1, rA: P6.rA, rB: 0, rC: 0, polish: 1, gate: 1 });
K(5, .9, { x: P6.x, y: P6.y, r: P6.r, rA: P6.rA, rB: 0, rC: 0, ink: 1, blur: 0, gx: 0, gy: 0 });
K(6, .02, { blur: 14, ink: 0 });
K(6, .14, { x: P7.x, y: P7.y, r: P7.r, rA: P7.rA, rB: 0, rC: 0, gx: 1, gy: 0 });
K(6, .36, { blur: 0 });
K(6, .92, { x: P7.x, y: P7.y, r: P7.r, faces: 1, polish: 1, edges: 1, eA: 0, pts: 0, rA: P7.rA, rB: 0, gx: 1, gy: 0 });
K(7, .3, { x: P8.x, y: P8.y, r: P8.r, faces: 0, polish: 0, eA: .9, pts: 1, rA: P8.rA, rB: 0, gx: PO.gxf, gy: 0 });
KF.sort((a, b) => a.u - b.u);
const KEYS = Object.keys(KF[0].v);
KF.forEach((k, i) => { if (i) KEYS.forEach((n) => { if (!(n in k.v)) k.v[n] = KF[i - 1].v[n]; }); });
function sample(u) {
  if (u <= KF[0].u) return { ...KF[0].v }; const last = KF[KF.length - 1]; if (u >= last.u) return { ...last.v };
  let i = 1; while (KF[i].u < u) i++; const a = KF[i - 1], b = KF[i], t = io((u - a.u) / Math.max(1e-6, b.u - a.u)), o = {};
  KEYS.forEach((n) => { o[n] = lerp(a.v[n], b.v[n], t); }); return o;
}
const V = { ...KF[0].v };

/* ---------- background: plain colours, joined by a gradient curtain (the Obscura / Kairo reveal) ----------
   A 240px-wide canvas holds a distance field to one soft edge, edge(x) = base + height * gaussian(x), coloured from a
   Catmull-Rom colour table whose last part fades to clear, so the next colour shows through. The browser upscales it. */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const RAMP = {
  dkwh: ['#1E1E1E', '#221D22', '#2C212B', '#40283A', '#5C3650', '#7B4A6B', '#9A6388', '#B886A7', '#D1ABC4', '#E4CEDC', '#F0E6EC', '#F5F4F4'],
  bkwh: ['#131313', '#191418', '#251A22', '#3A2333', '#58324B', '#784768', '#986186', '#B785A6', '#D1ABC4', '#E4CEDC', '#F0E6EC', '#F5F4F4'],
  whbk: ['#F5F4F4', '#F1E6EE', '#E6CDDE', '#D5ADC8', '#BF8BAE', '#A66C93', '#8E547A', '#723F60', '#532D45', '#35202D', '#1F171B', '#131313'],
  whpr: ['#F5F4F4', '#F2E8EF', '#EAD6E3', '#E0C0D4', '#D4A9C3', '#C794B3', '#BA82A4', '#AE7297', '#A3668C', '#9A5D84', '#93577E', '#8E547A'],
  prbk: ['#8E547A', '#8E547A', '#8A5176', '#7D486A', '#6B3D5B', '#543047', '#402536', '#2F1D28', '#22171D', '#1A1417', '#151314', '#131313'],
};
const TS = [0, .07, .16, .25, .34, .43, .52, .6, .68, .77, .88, 1];
const cr = (p0, p1, p2, p3, t) => .5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
const LUT = {}; for (const n in RAMP) { const C = RAMP[n].map(hex), L = new Uint8ClampedArray(512 * 4);
  for (let i = 0; i < 512; i++) { const u = i / 511; let k = 0; while (k < 10 && u > TS[k + 1]) k++; const t = (u - TS[k]) / (TS[k + 1] - TS[k]);
    for (let c = 0; c < 3; c++) L[i * 4 + c] = cr(C[Math.max(0, k - 1)][c], C[k][c], C[k + 1][c], C[Math.min(11, k + 2)][c], t);
    const al = u < .72 ? 1 : 1 - (u - .72) / .28; L[i * 4 + 3] = 255 * al * al * (3 - 2 * al); }
  LUT[n] = L; }
/* progress, base line, bell height, bell width, band width (viewport heights) */
const RK = [[0, 1.35, .28, .30, .52], [.15, .80, .30, .28, .48], [.35, .50, .32, .28, .46], [.55, .22, .32, .28, .46], [.72, -.04, .30, .29, .46], [.86, -.27, .20, .32, .46], [1, -.75, .02, .35, .46]];
function rvParams(p) { let i = 0; while (i < RK.length - 2 && p > RK[i + 1][0]) i++; const t = (p - RK[i][0]) / (RK[i + 1][0] - RK[i][0]), o = [];
  for (let j = 1; j < 5; j++) o.push(cr(RK[Math.max(0, i - 1)][j], RK[i][j], RK[i + 1][j], RK[Math.min(RK.length - 1, i + 2)][j], t)); o[1] = Math.max(0, o[1]); o[2] = Math.max(.05, o[2]); return o; }
const BG = [
  { a: U(0, .08), b: U(0, .5), from: PR, to: DK },
  { a: U(1, .945), b: U(2, .2), from: DK, to: WH, lut: 'dkwh', dome: 0 },
  { a: U(2, .9), b: U(3, .13), from: WH, to: BK, lut: 'whbk', dome: 1 },
  { a: U(4, .92), b: U(5, .16), from: BK, to: WH, lut: 'bkwh', dome: 0 },
  { a: U(5, .925), b: U(6, .16), from: WH, to: PR, lut: 'whpr', dome: 1 },
  { a: U(6, .945), b: U(7, .32), from: PR, to: BK, lut: 'prbk', dome: 0 },
];
const bgEl = $('#bg'), rvEl = $('#rev'), rvCtx = rvEl.getContext('2d'); let bgNow = { solid: PR }, rvImg = null, rvKey = '';
function rvSize() { const w = 240, h = Math.max(90, Math.round(w * (innerHeight || 1) / (innerWidth || 1)) || 90); rvEl.width = w; rvEl.height = h; rvImg = rvCtx.createImageData(w, h); rvKey = ''; }
rvSize();
function bgAt(u) {
  let base = PR;
  for (const s of BG) { if (u < s.a) break; if (u <= s.b) { const t = (u - s.a) / (s.b - s.a); return s.lut ? { s, p: t, par: rvParams(t) } : { solid: mix(s.from, s.to, io(t)) }; } base = s.to; }
  return { solid: base };
}
/* the colour the page has at a point of the viewport (0..1), read from the same field the curtain is drawn from */
function colourAt(yf, xf = .5) {
  const b = bgNow; if (b.solid) return b.solid; const [c, a, sg, Wd] = b.par, X = xf - .5, g = Math.exp(-X * X / (2 * sg * sg)), e = b.s.dome ? c - a * (1 - g) : c + a * g;
  const u = clamp(.5 + (yf - e) / (Wd * (1 + .45 * g))), L = LUT[b.s.lut], i = (u * 511 | 0) * 4; return [L[i], L[i + 1], L[i + 2]];
}
const isLight = (c) => c[0] + c[1] + c[2] > 470;
function drawBg(u) {
  bgNow = bgAt(u); const b = bgNow;
  if (b.solid) { if (rvKey !== 'off') { rvKey = 'off'; rvEl.style.visibility = 'hidden'; } const k = css(b.solid); if (bgEl._k !== k) { bgEl._k = k; bgEl.style.background = k; } return; }
  const key = b.s.lut + b.p.toFixed(4); if (key === rvKey) return; if (rvKey === 'off' || rvKey === '') rvEl.style.visibility = 'visible'; rvKey = key;
  const k = css(b.s.to); if (bgEl._k !== k) { bgEl._k = k; bgEl.style.background = k; }
  const w = rvEl.width, h = rvEl.height, D = rvImg.data, L = LUT[b.s.lut], A = (innerWidth || 1) / (innerHeight || 1), [c, a, sg, Wd] = b.par, dome = b.s.dome;
  for (let x = 0; x < w; x++) {
    const X = (x + .5) / w - .5, g = Math.exp(-X * X / (2 * sg * sg)), e = dome ? c - a * (1 - g) : c + a * g, de = a * g * (-X / (sg * sg)), kk = 1 / Math.sqrt(1 + (de / A) * (de / A)), inv = kk / (Wd * (1 + .45 * g));
    for (let y = 0; y < h; y++) { let v = .5 + ((y + .5) / h - e) * inv; v = v < 0 ? 0 : v > 1 ? 1 : v; const li = (v * 511 | 0) * 4, o = (y * w + x) * 4; D[o] = L[li]; D[o + 1] = L[li + 1]; D[o + 2] = L[li + 2]; D[o + 3] = L[li + 3]; }
  }
  rvCtx.putImageData(rvImg, 0, 0);
}

/* ---------- three: the Core ---------- */
const canvas = $('#gl');
const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1;
const scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(R).fromScene(studio(), .04).texture;
/* a dark studio with soft light panels: a broad key top right, a plum strip on the left, a low rim behind */
function studio() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: 0x141216, side: THREE.BackSide })));
  const panel = (w, h, col, k, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false })); m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 0, 0); s.add(m); };
  panel(16, 10, '#ffffff', 5.2, [9, 11, 8]);
  panel(6, 18, '#b9b3ba', 1.5, [-14, 1, 5]);
  panel(18, 4, '#ffffff', 2.2, [2, 6, -14]);
  panel(10, 10, '#8a8690', .9, [0, 3, 16]);
  panel(20, 6, '#2a272c', 1.2, [0, -12, 4]);
  return s;
}
const CAMZ = 10, FOV = 24, cam = new THREE.PerspectiveCamera(FOV, W / H, .1, 100); cam.position.z = CAMZ;
const l1 = new THREE.DirectionalLight(0xffffff, 2.1); l1.position.set(4, 5, 5); scene.add(l1);
const l2 = new THREE.DirectionalLight(0xc58ab0, 1.5); l2.position.set(-6, .5, 3); scene.add(l2);
const l3 = new THREE.DirectionalLight(0xffffff, .7); l3.position.set(-1, 4, -6); scene.add(l3);
let WPP = 1, DPR = 1;
function sizeGL() { DPR = Math.min(devicePixelRatio || 1, 2); R.setPixelRatio(DPR); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); WPP = 2 * CAMZ * Math.tan(FOV * Math.PI / 360) / H; }
sizeGL();

const baseP = new THREE.IcosahedronGeometry(1, 1).toNonIndexed().attributes.position.array, TRI = [];
for (let i = 0; i < baseP.length; i += 9) { const v = [0, 1, 2].map((k) => new THREE.Vector3(baseP[i + k * 3], baseP[i + k * 3 + 1], baseP[i + k * 3 + 2])); TRI.push({ v, c: v[0].clone().add(v[1]).add(v[2]).divideScalar(3) }); }
TRI.sort((a, b) => a.c.y - b.c.y);
const want = new THREE.Vector3(.42, .3, 1).normalize();
const OPEN = TRI.reduce((best, t, i) => (t.c.clone().normalize().dot(want) > TRI[best].c.clone().normalize().dot(want) ? i : best), 0);
const key = (p) => p.toArray().map((n) => n.toFixed(3)).join(',');
const EM = new Map(), VM = new Map();
TRI.forEach((t) => t.v.forEach((p, k) => { VM.set(key(p), p); const q = t.v[(k + 1) % 3]; EM.set([key(p), key(q)].sort().join('|'), [p, q]); }));
const EDGES = [...EM.values()].sort((a, b) => (a[0].y + a[1].y) - (b[0].y + b[1].y)), VERTS = [...VM.values()].sort((a, b) => a.y - b.y);

const group = new THREE.Group(); scene.add(group);
const fArr = []; TRI.forEach((t, i) => { if (i !== OPEN) t.v.forEach((p) => fArr.push(p.x, p.y, p.z)); });
const fGeo = new THREE.BufferGeometry(); fGeo.setAttribute('position', new THREE.Float32BufferAttribute(fArr, 3)); fGeo.computeVertexNormals();
const faceUV = (n) => { const a = []; for (let i = 0; i < n; i++) { const r = Math.random() * 6.283, ox = Math.random(), oy = Math.random(), c = Math.cos(r), sn = Math.sin(r); [[0, 0], [1.1, 0], [.55, .95]].forEach(([x, y]) => a.push(ox + x * c - y * sn, oy + x * sn + y * c)); } return new THREE.Float32BufferAttribute(a, 2); };
fGeo.setAttribute('uv', faceUV(TRI.length - 1));
/* machined metal: fine brushing in the roughness, a little grain in the bump */
const grainTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256);
  for (let k = 0; k < d.data.length; k += 4) { const v = 222 + (Math.random() - .5) * 46; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
const fMat = new THREE.MeshPhysicalMaterial({ flatShading: true, side: THREE.DoubleSide, roughnessMap: grainTex, bumpMap: grainTex, bumpScale: .08, clearcoatRoughness: .3 });
const faces = new THREE.Mesh(fGeo, fMat); group.add(faces);
const gGeo = new THREE.BufferGeometry().setFromPoints(TRI[OPEN].v.map((p) => p.clone().multiplyScalar(1.004))); gGeo.computeVertexNormals(); gGeo.setAttribute('uv', faceUV(1));
const gShut = new THREE.MeshPhysicalMaterial({ color: '#A8648F', flatShading: true, side: THREE.DoubleSide, roughnessMap: grainTex, bumpMap: grainTex, bumpScale: .08, clearcoatRoughness: .3 });
const gOpen = new THREE.MeshBasicMaterial({ color: '#8E547A', transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false });
const gate = new THREE.Mesh(gGeo, gShut); group.add(gate);
const gLine = new THREE.LineLoop(gGeo, new THREE.LineBasicMaterial({ color: '#D9A6C6' })); group.add(gLine);
const ePts = []; EDGES.forEach(([a, b]) => ePts.push(a.clone().multiplyScalar(1.003), b.clone().multiplyScalar(1.003)));
const eMat = new THREE.LineBasicMaterial({ transparent: true }), edges = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ePts), eMat); group.add(edges);
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(32, 32, 28, 0, 7); x.fill(); return new THREE.CanvasTexture(c); })();
const pMat = new THREE.PointsMaterial({ map: dotTex, transparent: true, alphaTest: .4, sizeAttenuation: false, depthWrite: false });
const pts = new THREE.Points(new THREE.BufferGeometry().setFromPoints(VERTS.map((v) => v.clone().multiplyScalar(1.006))), pMat); group.add(pts);

/* dust: the loose points the Core is made from. Like stars: each has its own size and brightness. */
const ND = 74; let rs = 11; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const TAG = MOB ? [[24, .16, 'Wiki · pricing rules'], [SW - 176, .07, 'CRM · renewal notes'], [20, .76, 'Chat thread · 2023'], [SW - 154, .83, 'Q3 forecast.xlsx'], [CX - 45, .97, 'Ticket 4821']].map((t) => [t[0], Math.round(70 + t[1] * (TOPZ - 70)), t[2]])
  : [[812, 170, 'Wiki · pricing rules'], [1262, 560, 'CRM · renewal notes'], [836, 600, 'Chat thread · 2023'], [1130, 752, 'Q3 forecast.xlsx'], [790, 806, 'Ticket 4821']];
const clearOf = MOB ? (x, y) => y < TOPZ && !TAG.some((t) => x > t[0] - 24 && x < t[0] + 170 && Math.abs(y - t[1]) < 22)
  : (x, y) => !(x < 740 && y > 210) && !TAG.some((t) => x > t[0] - 34 && x < t[0] + 210 && Math.abs(y - t[1]) < 28);
const DUST = [...Array(ND)].map((_, i) => {
  const d = { a: rnd() * 6.28, ph: rnd(), f: .3 + rnd() * .7, ox: 0, oy: 0 }, b = rnd();
  d.al = b > .86 ? 1 : b > .5 ? .42 + rnd() * .3 : .13 + rnd() * .25; d.sz = b > .86 ? 4.8 + rnd() * 1.8 : 1.8 + rnd() * 2.6;
  do { d.tx = MOB ? -40 + rnd() * (SW + 80) : -160 + rnd() * 1760; d.ty = MOB ? -30 + rnd() * (SH + 60) : -30 + rnd() * 960; } while (MOB ? d.tx > CX && d.tx < CX + 150 && d.ty > SH / 2 && d.ty < SH / 2 + 120 : d.tx > 700 && d.tx < 1010 && d.ty > 440 && d.ty < 600);
  do { d.qx = MOB ? 8 + rnd() * (SW - 16) : -40 + rnd() * 1520; d.qy = MOB ? 64 + rnd() * (TOPZ - 64) : -10 + rnd() * 920; } while (!clearOf(d.qx, d.qy));
  if (i < TAG.length) { d.qx = TAG[i][0]; d.qy = TAG[i][1]; d.ph = .2; d.al = 1; d.sz = 6.4; }
  return d;
});
const dPos = new Float32Array(ND * 3), dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
dGeo.setAttribute('aS', new THREE.Float32BufferAttribute(DUST.map((d) => d.sz), 1)); dGeo.setAttribute('aA', new THREE.Float32BufferAttribute(DUST.map((d) => d.al), 1));
const dMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uC: { value: new THREE.Color() }, uO: { value: 0 }, uS: { value: 1 } },
  vertexShader: 'attribute float aS;attribute float aA;varying float vA;uniform float uS;void main(){vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=aS*uS;}',
  fragmentShader: 'uniform vec3 uC;uniform float uO;varying float vA;void main(){float d=length(gl_PointCoord-.5);float m=smoothstep(.5,.34,d);gl_FragColor=vec4(uC,m*vA*uO);}' });
const dust = new THREE.Points(dGeo, dMat); dust.frustumCulled = false; scene.add(dust);

const qFree = new THREE.Quaternion(), qT = new THREE.Quaternion().setFromEuler(new THREE.Euler(.28, -.4, 0)), qLean = new THREE.Quaternion(), eul = new THREE.Euler(), tmp = new THREE.Vector3();
let free = -.5, flash = 0;
const proj = (v) => { tmp.copy(v).applyMatrix4(group.matrixWorld).project(cam); return [((tmp.x * .5 + .5) * W - OX) / S, ((.5 - tmp.y * .5) * H - OY) / S]; };

/* ---------- reticle grid ---------- */
const ret = $('#ret'), rG = $('#retG'), rM = $('#retM'), rH = $('#rH'), rV = $('#rV'), rAe = $('#rA'), rBe = $('#rB'), rCe = $('#rC'), rT = $('#rT'), rX = $('#rX'), rDot = $('#rDot'), tX = $('#tX'), tY = $('#tY'), tR = $('#tR'), tD = $('#tD');
const set = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
rG.setAttribute('opacity', .26); rM.setAttribute('opacity', .62);
function drawRet(time, u) {
  const cx = sx(V.x), cy = sy(V.y), a = V.rA * S, b = V.rB * S, c = V.rC * S, Rm = Math.max(a, b, c);
  const gx = clamp(V.gx), gy = clamp(V.gy), hl = lerp(Rm + 26 * S, W + H, gx), vl = lerp(Rm + 26 * S, W + H, gy);
  set(rH, { x1: cx - hl, y1: cy, x2: cx + hl, y2: cy }); set(rV, { x1: cx, y1: cy - vl, x2: cx, y2: cy + vl });
  [[rAe, a], [rBe, b], [rCe, c]].forEach(([el, r]) => set(el, { cx, cy, r: Math.max(0, r), opacity: r > 3 ? 1 : 0 }));
  const rt = Rm + 7 * S, circ = 2 * Math.PI * rt, deg = (time * 5 + u * 46) % 360;
  set(rT, { cx, cy, r: rt, 'stroke-width': 10 * S, 'stroke-dasharray': `1 ${circ / 72 - 1}`, 'stroke-dashoffset': -(deg / 360) * circ, opacity: .8 });
  rX.setAttribute('d', `M${cx - 9} ${cy}h18M${cx} ${cy - 9}v18`);
  const m = deg * Math.PI / 180, dx = cx + Math.cos(m) * Rm, dy = cy + Math.sin(m) * Rm; set(rDot, { cx: dx, cy: dy });
  set(tX, { x: cx + 8, y: 92 * S + 6, opacity: gy }); tX.textContent = 'X ' + pad(Math.round(V.x), 4);
  set(tY, { x: W - 64, y: cy - 8, opacity: gx }); tY.textContent = 'Y ' + pad(Math.round(V.y), 4);
  set(tR, { x: 8, y: cy - 8, opacity: gx }); tR.textContent = 'R ' + pad(Math.round(V.r), 4);
  set(tD, { x: dx + 10, y: dy + 4 }); tD.textContent = pad(Math.round(deg), 3) + '°';
  ret.style.color = css(mix(TX, INK, V.ink));
}

/* ---------- type helpers ---------- */
const chars = (t) => [...t].map((ch) => ch === ' ' ? '<span class="c sp"> </span>' : `<span class="c">${ch}</span>`).join('');
/* Reveal and dissolve, per line: the text melts in from a heavy blur through an alpha threshold ("goo"),
   and melts back out the same way. Blocks fade in from a 20px blur. */
const NS = 'http://www.w3.org/2000/svg', gooDefs = document.createElementNS(NS, 'svg'); gooDefs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.prepend(gooDefs);
let gooN = 0; const MAT = (amp, off) => '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ' + amp.toFixed(2) + ' ' + off.toFixed(2);
function goo(el) {
  const id = 'goo' + (gooN++), f = document.createElementNS(NS, 'filter'); f.setAttribute('id', id); f.setAttribute('x', '-25%'); f.setAttribute('y', '-60%'); f.setAttribute('width', '150%'); f.setAttribute('height', '220%'); f.setAttribute('color-interpolation-filters', 'sRGB');
  f.innerHTML = '<feGaussianBlur in="SourceGraphic" stdDeviation="50" result="blur"></feGaussianBlur><feColorMatrix in="blur" mode="matrix" values="' + MAT(20, -8) + '"></feColorMatrix>'; gooDefs.appendChild(f);
  return { el, id, blur: f.firstChild, mat: f.lastChild, k: '' };
}
const outQ = (t) => 1 - Math.pow(1 - t, 4), inC = (t) => t * t * t;
function gooSet(g, vin, vout = 0) {
  vin = Math.round(clamp(vin) * 150) / 150; vout = Math.round(clamp(vout) * 150) / 150; const k = vin + '|' + vout; if (g.k === k) return; g.k = k; const s = g.el.style;
  if (vin <= 0 || vout >= 1) { s.visibility = 'hidden'; s.filter = ''; return; }
  s.visibility = 'visible'; if (vin >= 1 && vout <= 0) { s.filter = ''; return; }
  let sd, m;
  if (vout > 0) { sd = 50 * inC(vout); m = seg(vout, 0, .3); }
  else { sd = 50 * (1 - outQ(vin)); m = 1 - seg(vin, .65, 1); }
  g.blur.setAttribute('stdDeviation', sd.toFixed(2)); g.mat.setAttribute('values', MAT(lerp(1, 20, m), lerp(0, -8, m))); s.filter = 'url(#' + g.id + ')';
}
function mkHd(el) { return { L: $$('.l', el).map(goo) }; }
function hd(o, pin, pout) { o.L.forEach((g, i) => gooSet(g, seg(pin, i * .12, i * .12 + .76), seg(pout, i * .06, i * .06 + .88))); }
const mkScat = goo, scat = gooSet;
function blk(el, a, dy = 0) { a = Math.round(a * 200) / 200; if (el._a === a) return; el._a = a; el.style.opacity = a; el.style.transform = dy ? 'translateY(' + ((1 - a) * dy).toFixed(1) + 'px)' : ''; el.style.filter = a < .995 && a > 0 ? 'blur(' + ((1 - a) * 20).toFixed(1) + 'px)' : 'none'; el.style.visibility = a <= 0 ? 'hidden' : 'visible'; }
const counted = new WeakSet();
function count(el) { if (counted.has(el)) return; counted.add(el); const to = +el.dataset.count, t0 = performance.now(); (function f() { const t = clamp((performance.now() - t0) / 1300); el.textContent = Math.round(out3(t) * to); if (t < 1) requestAnimationFrame(f); })(); }

/* ---------- build the DOM pieces that repeat ---------- */
const STEPS = [
  ['Intake', 'Requests and sources arrive as loose points: chat, email, tickets, calls.', '42 sources · 3,180 items', [-.5, -.5]],
  ['Context', 'Icosa joins them into one structure and keeps every permission as it was.', '120 links · permissions kept', [.58, -.3]],
  ['Reason', 'It checks the request against how your team has done this before. The body fills in.', 'Filled 0 of 80', [-.33, .41]],
  ['Approve', 'One face stays open. The draft waits there for the person who owns it.', 'Held for Dana R. · owner', [.36, -.22]],
  ['Act', 'Approved. The work is done and logged, and the surface closes and takes its polish.', 'Done 14:02 · 3 actions logged', [.36, -.22]],
];
$('#b3txt').innerHTML = STEPS.map((s) => `<p class="P b">${s[1]}</p>`).join('');
$('#b3call').innerHTML = STEPS.map((s) => `<div class="call b">${s[2]}</div>`).join('');
$('#b3words').innerHTML = STEPS.map((s) => `<div class="G">${s[0]}</div>`).join('');
const bTxt = $$('#b3txt .P'), bCall = $$('#b3call .call'), bWord = $$('#b3words .G').map(mkScat), bBars = $$('#b3bars i'), bK = $('#b3k'), bL = $('#b3l'), bD = $('#b3d');

const SRC = [['Docs', 'Files, read in place', 1204, 'files'], ['CRM', 'Accounts, deals and notes', 860, 'records'], ['Tickets', 'Open and closed, with owners', 1930, 'tickets'], ['Chat', 'Only threads you can already see', 642, 'threads'], ['Calls', 'Transcripts and action items', 256, 'calls']];
const fmt = (n) => Math.round(n).toLocaleString('en-US');
$('#c4cards').innerHTML = SRC.map((s, i) => MOB ? `<div class="cd hov" style="top:${CTOP + 206 + i * 34}px"><div class="L dim" style="left:12px;top:10px;font-size:13px">${pad(i + 1)}</div><div class="D" style="left:46px;top:8px;font-size:17px">${s[0]}</div><div class="P s" style="left:214px;top:10px">${s[1]}</div><div class="L" style="right:12px;top:10px;font-size:14px">${fmt(s[2])} ${s[3]}</div></div>` : `<div class="cd hov" style="top:${594 + i * 38}px"><div class="L dim" style="left:14px;top:12px;font-size:13px">${pad(i + 1)}</div><div class="D" style="left:62px;top:11px;font-size:18px">${s[0]}</div><div class="P s" style="left:214px;top:10px">${s[1]}</div><div class="L" style="right:14px;top:11px">${fmt(s[2])} ${s[3]}</div></div>`).join('');
$('#c4lines').innerHTML = '<path/>' + SRC.map(() => '<circle r="4"/>').join('');
const cN = $('#c4n'), cS = $('#c4s'), cSeg = $$('#c4seg i'); let cVal = 0;
const cCards = $$('#c4cards .cd'), cLine = $('#c4lines path'), cDots = $$('#c4lines circle'), CV = [5, 13, 21, 29, 37].map((i) => VERTS[i]); let cHover = -1;
cCards.forEach((c, i) => { c.addEventListener('pointerenter', () => { cHover = i; }); c.addEventListener('pointerleave', () => { cHover = -1; }); });

const ROWS = [['(A) Source', 'It finds what<br>the work needs', 'Pulls last week\'s numbers from analytics and billing, and the threads that explain them.'], ['(B) Reason', 'It learns how<br>your team works', 'Compares against how this report was written the last twelve times.'], ['(C) Draft', 'It writes the<br>first version', 'In your format, with every figure linked to where it came from.'], ['(D) Approve', 'A person<br>says yes', 'The draft goes to whoever owns it. They can approve, edit or hold.'], ['(E) Act', 'Then it<br>does the work', 'Publishes, files and notifies, and logs each action it took.']];
const FX = [138, 421, 704, 987, 1270], FMETA = ['14 sources · 2 systems', '12 past reports compared', 'Draft 1 · 6 figures linked', 'Owner: Dana R.', '3 actions · logged 14:02'];
$('#f5rows').innerHTML = ROWS.map((r, i) => `<div class="row off"><div class="L" style="left:0;top:0"><i></i>${r[0]}</div><div class="L rt">${pad(i + 1)}</div><div class="det">${MOB ? `<div class="D" style="left:0;top:0;font-size:19px;line-height:1;white-space:nowrap">${r[1].replace('<br>', ' ')}</div><div class="P s" style="left:0;top:30px;width:100%;opacity:.7">${r[2]}</div><div class="L meta" style="left:0;top:94px">${FMETA[i]}</div>`
  : `<div class="D" style="left:0;top:0;font-size:24px;line-height:1;white-space:nowrap">${r[1].replace('<br>', ' ')}</div><div class="P s" style="left:0;top:38px;width:330px;opacity:.7">${r[2]}</div><div class="L meta" style="left:0;top:90px">${FMETA[i]}</div>`}</div></div>`).join('');
$('#f5nodes').innerHTML = FX.map(() => '<i></i>').join('');
const fNodes = $$('#f5nodes i'), fNodeW = $('#f5nodes'), fLn = $('#f5ln path'), fPx = $('#f5px'), FY0 = MOB ? 360 : 358, FGAP = MOB ? 48 : 62, FEXT = MOB ? 130 : 152, TRK = MOB ? 304 : 300, PXO = MOB ? 42 : 58, fy = FX.map((x, i) => FY0 + i * FGAP), fRt = $$('#f5rows .rt'); let fNy = FY0 + 8, fPy = FY0 + PXO;
const fRows = $$('#f5rows .row'), fTop = $('#f5top'), fBot = $('#f5bot'), fBar = $('#f5bar'), fTrack = $('#f5track'), fWait = $('#f5wait'), GC = TRI[OPEN].c;

$('#h2chips').innerHTML = TAG.map((t) => `<div class="tag" style="left:${t[0] + 6}px;top:${t[1] - 9}px">${t[2]}</div>`).join('');
const hChips = $$('#h2chips .tag');

const TOOLS = ['Chat', 'Docs', 'CRM', 'Tickets', 'Calls', 'Calendar', 'Code', 'Analytics', 'Email', 'Wiki', 'Drive', 'Billing', 'HR', 'Support', 'Design', 'Finance', 'Forms', 'Tasks', 'Sheets', 'Storage', 'Contracts', 'Surveys', 'Payroll', 'Roadmap'];
const TICON = ['message-circle', 'file-text', 'contact', 'ticket', 'phone', 'calendar', 'code', 'activity', 'mail', 'book-open', 'hard-drive', 'receipt', 'users', 'life-buoy', 'pen-tool', 'wallet', 'clipboard-list', 'list-checks', 'sheet', 'database', 'scroll-text', 'vote', 'banknote', 'map'];
const TCOL = ['#E0735A', '#4C6FD1', '#3E9A8C', '#E3A33B', '#8E6BD8', '#D9668F', '#6FA27C', '#C9844E'];
$('#t7chips').innerHTML = TOOLS.map((t, i) => `<div class="flag hov"><b style="background:${TCOL[i % TCOL.length]}"><i data-lucide="${TICON[i]}"></i></b><span>${t}</span><em></em></div>`).join('');
if (window.lucide) lucide.createIcons({ attrs: { 'stroke-width': 2, width: 12, height: 12 } });
$('#t7lines').innerHTML = TOOLS.map(() => '<line/><circle r="3.5"/>').join('');
const TLN = MOB ? 28 : 38, tChips = $$('#t7chips .flag'), tLines = $$('#t7lines line'), tDots = $$('#t7lines circle'), TV = VERTS.slice(-TOOLS.length), tone = $('#tone');

$('#f9w').innerHTML = [...'ICOSA'].map((c) => `<span class="m">${c}</span>`).join('');
const f9w = $('#f9w'), f9m = $$('#f9w .m'), G8 = goo($('#f8w')), G9 = goo(f9w);
/* the footer word: extended caps, set in fixed cells so each letter can change weight without moving its neighbours */
function fitWord() { const ft = $('#foot'), was = ft.style.display; ft.style.display = 'block'; f9w.style.fontSize = '200px';
  f9m.forEach((m) => { m.style.transition = 'none'; m.style.width = ''; m.style.fontWeight = 860; }); const ws = f9m.map((m) => m.offsetWidth + 6), k = 320 / ws.reduce((a, b) => a + b, 0);
  f9w.style.fontSize = (200 * k).toFixed(1) + 'px'; f9m.forEach((m, i) => { m.style.width = (ws[i] * k).toFixed(1) + 'px'; m.style.fontWeight = 860; m._w = 860; m.offsetWidth; m.style.transition = ''; }); ft.style.display = was; }
/* hero card: one live request, running through its five steps on a loop */
const HC = ['Reading 14 sources', 'Checking 12 past reports', 'Writing the first version', 'Waiting for Dana R.', 'Published and logged'];
const hSt = $('#h1st'), hBar = $('#h1bar'); let hK = -1;
function heroCard(time) {
  const T = (time % 12) / 12, k = Math.min(4, Math.floor(T * 5));
  if (k !== hK) { hK = k; hSt.style.opacity = 0; setTimeout(() => { hSt.textContent = HC[k]; hSt.style.opacity = 1; }, 320); pxSet(PXH, FGL[k]); }
  hBar.style.transform = 'scaleX(' + T.toFixed(4) + ')'; pxDraw(PXH, DT);
}
/* callout connector: it holds on to one real vertex and travels with it; when that vertex turns away it lets go and takes the next */
const tv = new THREE.Vector3(), wantV = new THREE.Vector3(.56, .5, .66).normalize(), trk = { id: -2, fx: 0, fy: 0, t: 1, x: 0, y: 0 }; let DT = .016;
function track(onGate) {
  let id = -1, pos;
  if (onGate) pos = proj(tv.copy(GC).multiplyScalar(1.004)); else { let bs = -9; VERTS.forEach((v, i) => { const sc = tmp.copy(v).applyQuaternion(group.quaternion).dot(wantV) + (i === trk.id ? .12 : 0); if (sc > bs) { bs = sc; id = i; } }); pos = proj(tv.copy(VERTS[id]).multiplyScalar(1.006)); }
  if (id !== trk.id) { if (trk.id !== -2) { trk.fx = trk.x; trk.fy = trk.y; trk.t = 0; } trk.id = id; }
  trk.t = Math.min(1, trk.t + DT * 3); const e = io(trk.t); trk.x = lerp(trk.fx, pos[0], e); trk.y = lerp(trk.fy, pos[1], e);
}
/* eyebrow: plays once each time its block comes into view */
const EBS = $$('.eb').map((el) => ({ el, t: $('.t', el), s: $('.t', el).dataset.t, on: false, k: 0, c: '' })), EBG = '01<>/[]#+=XY·';
function eyebrows(dt) {
  EBS.forEach((e) => {
    const a = e.el._a || 0;
    if (a <= 0) { if (e.on) { e.on = false; e.el.classList.remove('on'); e.t.textContent = ''; } return; }
    if (!e.on && a > .3) { e.on = true; e.k = 0; e.el.classList.add('on'); }
    if (!e.on) return;
    if (e.k >= 0) { e.k = Math.max(0, e.k + dt * 30); const done = Math.max(0, Math.floor((e.k - 10) / 1.6));
      e.t.textContent = [...e.s].map((ch, i) => i < done || ch === ' ' ? ch : e.k < 4 + i * .3 ? '' : EBG[Math.random() * EBG.length | 0]).join(''); if (done >= e.s.length) e.k = -1; }
  });
}
/* pixel signs, one per workflow step: blocks on a grid that gather into a sign and dissolve again. Neighbouring blocks merge, outer corners stay round. */
const GL = {
  idle: ['X...X...X', '.........', '..X...X..', '.........', 'X...X...X', '.........', '..X...X..', '.........', 'X...X...X'],
  src: ['....X....', '....X....', '..X.X.X..', '...XXX...', '....X....', 'XX.....XX', 'XX.....XX', 'XXXXXXXXX', 'XXXXXXXXX'],
  rsn: ['XX.....XX', 'XX.....XX', '.XX...XX.', '..XXXXX..', '..XX.XX..', '..XXXXX..', '.XX...XX.', 'XX.....XX', 'XX.....XX'],
  dft: ['XXXXXXX..', 'XXXXXXXX.', 'XX.....XX', 'XX.XXX.XX', 'XX.....XX', 'XX.XXX.XX', 'XX.....XX', 'XXXXXXXXX', 'XXXXXXXXX'],
  apr: ['.........', '.......XX', '......XXX', '.....XXX.', 'XX..XXX..', 'XXXXXX...', '.XXXX....', '..XX.....', '.........'],
  act: ['....XX...', '....XXX..', 'XXXXXXXX.', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXX.', '....XXX..', '....XX...', '.........'],
};
function mkPx(cv, grid = true, n = 9) { const sz = parseFloat(cv.style.width) * 2; cv.width = cv.height = sz; return { c: cv.getContext('2d'), n, sz, v: new Float32Array(n * n), t: new Uint8Array(n * n), d: new Float32Array(n * n), key: '-', live: true, grid }; }
function pxSet(g, rows) { const k = rows ? rows.join('') : ''; if (g.key === k) return; g.key = k; for (let i = 0; i < g.n * g.n; i++) { const on = rows && rows[i / g.n | 0][i % g.n] === 'X' ? 1 : 0; if (on !== g.t[i]) { g.t[i] = on; g.d[i] = Math.random() * .5; } } g.live = true; }
function pxDraw(g, dt) {
  if (!g.live) return; const { c, n, sz, v, t, d } = g, u = sz / n; let mv = false;
  for (let i = 0; i < n * n; i++) if (v[i] !== t[i]) { mv = true; if (d[i] > 0) d[i] -= dt; else v[i] = t[i] ? Math.min(1, v[i] + dt * 3.2) : Math.max(0, v[i] - dt * 2.4); }
  c.clearRect(0, 0, sz, sz); c.fillStyle = '#EEE8E8'; c.globalAlpha = .1;
  if (g.grid) for (let k = 0; k <= n; k++) { const q = Math.min(sz - 1, Math.round(k * u)); c.fillRect(q, 0, 1, sz); c.fillRect(0, q, sz, 1); }
  const F = (x, y) => x >= 0 && y >= 0 && x < n && y < n && v[y * n + x] >= 1, r = u * .3;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = v[y * n + x]; if (a <= 0) continue; c.beginPath();
    if (a >= 1) { const L = F(x - 1, y), Rr = F(x + 1, y), T = F(x, y - 1), Bm = F(x, y + 1); c.globalAlpha = 1; c.roundRect(x * u - .5, y * u - .5, u + 1, u + 1, [!L && !T ? r : 0, !Rr && !T ? r : 0, !Rr && !Bm ? r : 0, !L && !Bm ? r : 0]); }
    else { const s = u * (.46 + .4 * a), o = (u - s) / 2; c.globalAlpha = a * .85; c.roundRect(x * u + o, y * u + o, s, s, u * .16); }
    c.fill(); }
  g.live = mv;
}
const PXF = mkPx($('#f5px')), PXH = mkPx($('#h1px'), false), FGL = [GL.src, GL.rsn, GL.dft, GL.apr, GL.act];
/* connector: a wire, not a rod. It starts at a small notch, bends, lags a little behind what it holds, and stops at the edge of the ring. */
function wire(w, x0, y0, x1, y1, r) {
  if (w.x === undefined) { w.x = x1; w.y = y1; }
  const k = 1 - Math.exp(-DT * 3.4); w.x += (x1 - w.x) * k; w.y += (y1 - w.y) * k;
  let lx = w.x - x1, ly = w.y - y1; const ll = Math.hypot(lx, ly); if (ll > 6) { lx *= 6 / ll; ly *= 6 / ll; }
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, sag = len * .013;
  const cx = (x0 + x1) / 2 - dy / len * sag + lx * .14, cy = (y0 + y1) / 2 + dx / len * sag + ly * .14;
  const ex = x1 - cx, ey = y1 - cy, el = Math.hypot(ex, ey) || 1;
  return `M${x0} ${y0 - 5}v10M${x0} ${y0}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${(x1 - ex / el * r).toFixed(1)} ${(y1 - ey / el * r).toFixed(1)}`;
}
const WB = {}, WC = {};
const HD = {}; ['h1', 'h2', 'b3h', 'c4h', 'f5h', 't6h', 't7h', 'f8h', 'f9h'].forEach((id) => { HD[id] = mkHd($('#' + id)); });
const EL = {}; SC.forEach(([id]) => { EL[id] = $('#' + id); }); const elLoad = $('#load');
const blocks = (id, not = '') => $$(`#${id} .b`).filter((e) => !not || !e.closest(not));
const B = { h1: $$('#h1g .b'), h2: $$('#h2g .b'), build: $$('#build > .b'), ctx: $$('#ctx > .b'), flow: $$('#f5top .b'), tools: $$('#tools > .b'), focus: $$('#focus > .b'), foot: $$('#foot > .b') };

/* ---------- trust: the approval is real ---------- */
const tCard = $('#t6card'), tStamp = $('#t6stamp'), tLog = $('#t6log'), tLogW = $('#t6logw'); let approved = false, logT = [], logOn = false;
const LOG1 = ['14:01:52 &nbsp; draft ready', '14:01:53 &nbsp; routed to owner', '14:01:53 &nbsp; waiting <b>■</b>'];
const LOG2 = ['14:02:10 &nbsp; <b>approved by owner</b>', '14:02:11 &nbsp; published · 3 actions logged', '— &nbsp; human approval on every action', '— &nbsp; full audit trail', '— &nbsp; your permissions, unchanged', '— &nbsp; SOC 2 Type II (placeholder)'];
const logAdd = (arr, d0) => arr.forEach((h, i) => logT.push(setTimeout(() => { tLog.insertAdjacentHTML('beforeend', `<div class="ty">${h}</div>`); }, d0 + i * 380)));
function approve() { if (approved) return; approved = true; flash = 1.1; logAdd(LOG2, 150); }
function resetTrust() { approved = false; logOn = false; logT.forEach(clearTimeout); logT = []; tLog.innerHTML = ''; }
$('#t6ok').addEventListener('click', approve);

/* ---------- film grain over the whole page ---------- */
(() => { const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), d = x.createImageData(N, N);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 0; d.data[i + 3] = Math.abs(v - .5) * 2 * 21; }
  x.putImageData(d, 0, 0); $('#grain').style.backgroundImage = 'url(' + c.toDataURL() + ')'; for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = Math.min(255, d.data[i + 3] * 2.5); x.putImageData(d, 0, 0); document.documentElement.style.setProperty('--grain2', 'url(' + c.toDataURL() + ')'); })();

/* ---------- pointer ---------- */
const M = { x: W / 2, y: H / 2, nx: 0, ny: 0, sx: 0, sy: 0, cx: W / 2, cy: H / 2, on: false }, cur = $('#cur');
addEventListener('pointermove', (e) => { M.x = e.clientX; M.y = e.clientY; M.nx = e.clientX / W * 2 - 1; M.ny = e.clientY / H * 2 - 1; if (!M.on) { M.on = true; cur.classList.add('on'); } });
document.addEventListener('pointerover', (e) => cur.classList.toggle('big', !!e.target.closest('a,button,.hov')));

/* ---------- scroll ---------- */
history.scrollRestoration = 'manual'; if (!SKIP) scrollTo(0, 0); if (RESTORE !== null) scrollTo(0, Math.round(+RESTORE * H));
const lenis = new Lenis({ lerp: .09 }); let su = scrollY / H; if (RESTORE !== null) lenis.scrollTo(+RESTORE * H, { immediate: true });
const GO = { '#top': 0, '#build': U(1, .2), '#tools': U(5, .4), '#trust': U(4, .35), '#focus': U(6, .7) };
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const u = GO[a.getAttribute('href')] ?? 0; lenis.scrollTo(u * H, { duration: 2.2 }); }));

/* ---------- intro: points → Core → primary ---------- */
let intro = SKIP || reduce ? 1 : 0, heroIn = intro; const flood = $('#flood'), ldN = $('#ldN'), ldS = $('#ldS'), ldB = $$('#load > *');
if (intro < 1) lenis.stop();
function introState(t) {
  const m = io(seg(t, .6, 1)), k = KF[0].v;
  const c0 = MOB ? [CX, SH / 2, 110, 170, 250] : [720, 450, 150, 290, 430];
  return { ...k, x: lerp(c0[0], k.x, m), y: lerp(c0[1], k.y, m), r: lerp(c0[2], k.r, m), dust: 1 - seg(t, .7, .8), spread: 1 - io(seg(t, .46, .7)),
    pts: seg(t, .56, .62) * (1 - seg(t, .8, .86)), edges: seg(t, .62, .76), eA: .9 * (1 - seg(t, .84, .92)), faces: seg(t, .72, .88), polish: seg(t, .82, 1),
    rA: lerp(c0[2], k.rA, m), rB: lerp(c0[3], k.rB, m), rC: lerp(c0[4], 0, m) };
}

if (intro < 1) Object.assign(V, introState(0));

/* ---------- scene updates ---------- */
const fgrad = $('#fgrad'), fgI = $$('#fgrad i'), scrim = $('#scrim'), nav = $('#nav'), h1g = $('#h1g'), hgrad = $('#hgrad'); let maskNow = '';
const FN = {
  hero(p, time) {
    const e = seg(p, .04, .3), a = heroIn * (1 - seg(p, .02, .14));
    hd(HD.h1, heroIn, e); B.h1.forEach((el, i) => blk(el, clamp(a * 1.3 - i * .08))); h1g.style.pointerEvents = p > .12 ? 'none' : ''; h1g.style.visibility = p > .34 ? 'hidden' : 'visible';
    if (p < .34 && heroIn > 0) heroCard(time);
    scrim.style.background = MOB ? 'linear-gradient(0deg,rgba(142,84,122,.62) 0%,rgba(142,84,122,.42) 44%,rgba(142,84,122,0) 72%)' : ''; scrim.style.opacity = heroIn * (1 - seg(p, .04, .26));
    hgrad.style.opacity = heroIn * (1 - seg(p, .3, .58));
    const o = seg(p, .93, 1); hd(HD.h2, seg(p, .56, .76), o);
    B.h2.forEach((el, i) => blk(el, seg(p, .6 + i * .03, .72 + i * .03) * (1 - o)));
    if (p > .72) $$('#h2g [data-count]').forEach(count);
    const ca = seg(p, .78, .86) * (1 - seg(p, .88, .93)) * .85;
    hChips.forEach((c, i) => { const d = DUST[i]; c.style.opacity = ca; c.style.transform = `translate(${d.ox.toFixed(1)}px,${d.oy.toFixed(1)}px)`; });
  },
  build(p) {
    const a = seg(p, .02, .1), o = seg(p, .9, .945), q = (p - .1) / .17, k = clamp(Math.floor(q), 0, 4);
    hd(HD.b3h, a, o); B.build.forEach((el) => blk(el, a * (1 - o)));
    STEPS.forEach((s, i) => {
      const ai = (i === 0 ? seg(p, .04, .1) : seg(q, i - .02, i + .1)) * (1 - (i === 4 ? o : seg(q, i + .9, i + .98)));
      blk(bTxt[i], ai, 18); blk(bCall[i], ai, 0);
      scat(bWord[i], i === 0 ? seg(p, .03, .1) : seg(q, i - .1, i + .12), i === 4 ? o : seg(q, i + .86, i + 1));
    });
    const t = `Filled ${Math.round(clamp(V.faces) * 80)} of 80`; if (bCall[2].textContent !== t) bCall[2].textContent = t;
    if (bK._k !== k) { bK._k = k; bK.textContent = pad(k + 1); bBars.forEach((b, i) => { b.className = i === k ? 'on' : i < k ? 'done' : ''; }); }
    track(k > 2); const col = k > 2 ? '#D9A6C6' : '#EEE8E8', la = a * (1 - o) * seg(p, .1, .13) * .85;
    set(bL, { d: MOB ? wire(WB, SW - 200, 205, trk.x, trk.y, 7) : wire(WB, 1088, 223, trk.x, trk.y, 7), stroke: col, opacity: la }); set(bD, { cx: trk.x, cy: trk.y, stroke: col, opacity: la });
    bCall.forEach((c, i) => { c.style.color = i > 2 ? '#D9A6C6' : ''; });
  },
  ctx(p) {
    const a = seg(p, .16, .34), o = seg(p, .9, 1);
    hd(HD.c4h, a, o); B.ctx.forEach((el, i) => blk(el, seg(p, .2 + i * .02, .34 + i * .02) * (1 - o)));
    const hot = cHover >= 0 ? cHover : clamp(Math.floor(seg(p, .4, .9) * 5), 0, 4);
    let sum = 0; for (let i = 0; i <= hot; i++) sum += SRC[i][2]; if (p < .3) sum = 0;
    cVal += (sum - cVal) * .14; const t = fmt(cVal); if (cN._t !== t) { cN._t = t; cN.textContent = t; } const ns = p < .3 ? 0 : hot + 1; if (cS._n !== ns) { cS._n = ns; cS.textContent = ns; }
    cSeg.forEach((s, i) => { const on = p > .3 && i <= hot; if (s._on !== on) { s._on = on; s.className = on ? 'on' : ''; } });
    cCards.forEach((c, i) => {
      const ai = seg(p, .26 + i * .04, .38 + i * .04) * (1 - o); blk(c, ai, 14); c.classList.toggle('hot', i === hot);
      const v = proj(tv.copy(CV[i]).multiplyScalar(1.006)); set(cDots[i], { cx: v[0], cy: v[1], r: i === hot ? 6 : 4, opacity: ai }); cDots[i].classList.toggle('hot', i === hot);
      if (i === hot) set(cLine, { d: MOB ? wire(WC, SW - 34, CTOP - 10, v[0], v[1], 6) : wire(WC, 786, 613 + i * 38, v[0], v[1], 6), opacity: ai });
    });
  },
  flow(p) {
    const a = seg(p, .04, .14), o = seg(p, .94, 1), k = 1 - Math.exp(-DT * 7);
    hd(HD.f5h, a, o); B.flow.forEach((el, i) => blk(el, seg(p, .06 + i * .04, .16 + i * .04) * (1 - o)));
    const act = p < .12 ? -1 : p < .3 ? 0 : p < .46 ? 1 : p < .62 ? 2 : p < .86 ? 3 : 4, ac = Math.max(act, 0);
    /* the open step pushes the later ones down; everything on the bar follows the same eased positions */
    fRows.forEach((r, i) => { fy[i] += (FY0 + i * FGAP + (act >= 0 && i > act ? FEXT : 0) - fy[i]) * k; r.style.top = fy[i].toFixed(1) + 'px'; fNodes[i].style.top = (fy[i] + 4).toFixed(1) + 'px';
      blk(r, seg(p, .08 + i * .02, .18 + i * .02) * (1 - o), 0); r.classList.toggle('off', i !== act); r.classList.toggle('done', i < act); });
    if (fNodeW._k !== act) { fNodeW._k = act; fNodes.forEach((n, i) => { n.className = i === act ? 'on' : i < act ? 'done' : ''; });
      fRt.forEach((t, i) => { t.textContent = i === act ? pad(i + 1) + ' / 05' : i < act ? FMETA[i] : pad(i + 1); }); }
    fNy += ((act < 0 ? TRK : fy[ac] + 8) - fNy) * k; fPy += (fy[ac] + PXO - fPy) * k;
    fTrack.style.height = (fy[4] + 8 - TRK).toFixed(1) + 'px'; fBar.style.height = Math.max(0, fNy - TRK).toFixed(1) + 'px'; fPx.style.top = fPy.toFixed(1) + 'px';
    fTrack.style.opacity = fNodeW.style.opacity = a * (1 - o);
    pxSet(PXF, p < .07 || o > 0 || act < 0 ? null : FGL[act]); pxDraw(PXF, DT);
    fTop.style.color = fBot.style.color = css(isLight(colourAt(sy(MOB ? 420 : 500) / H, .5)) ? INK : TX);
    /* one short connector from the Core's ring to the active dot */
    /* portrait: the wire leaves the bottom of the ring and runs down the right margin to the active step's counter */
    if (MOB) { const x0 = V.x, y0 = V.y + V.rA + 6, x1 = SW - 12; set(fLn, { d: `M${(x0 - 5).toFixed(1)} ${y0.toFixed(1)}h10M${x0.toFixed(1)} ${y0.toFixed(1)}Q${x1} ${y0.toFixed(1)} ${x1} ${fNy.toFixed(1)}`, opacity: act < 0 ? 0 : a * (1 - o) * seg(p, .12, .16) }); }
    else { const x0 = V.x + V.rA + 6; set(fLn, { d: `M${x0.toFixed(1)} ${(V.y - 5).toFixed(1)}v10M${x0.toFixed(1)} ${V.y.toFixed(1)}Q${((x0 + 892) / 2 + (fNy - V.y) * .03).toFixed(1)} ${((V.y + fNy) / 2 + (892 - x0) * .03).toFixed(1)} 892 ${fNy.toFixed(1)}`, opacity: act < 0 ? 0 : a * (1 - o) * seg(p, .12, .16) }); }
    if (p > .86 && !FN.flow.done) { FN.flow.done = true; flash = .9; } if (p < .8) FN.flow.done = false;
  },
  trust(p) {
    const a = seg(p, .1, .26), o = seg(p, .84, .92);
    if (p < .04 && (approved || logOn)) resetTrust();
    if (a > .6 && !logOn) { logOn = true; logAdd(LOG1, 0); }
    if (p > .58) approve();
    hd(HD.t6h, a, o); blk($('#trust > .eb'), a * (1 - o));
    scrim.style.background = MOB ? 'linear-gradient(180deg,rgba(19,19,19,.9) 0%,rgba(19,19,19,.66) 46%,rgba(19,19,19,.88) 100%)' : 'linear-gradient(90deg,#131313 0%,rgba(19,19,19,.8) 38%,rgba(19,19,19,0) 66%)'; scrim.style.opacity = a * (1 - o);
    blk(tCard, approved ? 0 : a * (1 - o)); tCard.style.pointerEvents = approved ? 'none' : ''; blk(tStamp, approved ? 1 - o : 0); blk(tLogW, seg(p, .14, .3) * (1 - o));
  },
  tools(p) {
    const a = seg(p, .16, .32), o = seg(p, .84, .92); hd(HD.t7h, a, o); B.tools.forEach((el, i) => blk(el, seg(p, .2 + i * .03, .34 + i * .03) * (1 - o)));
    if (p > .36) $$('#tools [data-count]').forEach(count);
    tone.style.opacity = seg(p, .12, .34) * (1 - o);
    /* every tool is pinned to a real vertex of the Core and rides it over the horizon */
    tChips.forEach((c, i) => {
      const z = tmp.copy(TV[i]).applyQuaternion(group.quaternion).z, q = proj(TV[i]);
      const al = a * (1 - o) * (MOB ? seg(z, .1, .34) * (1 - seg(q[1], SH - 80, SH - 40)) * seg(q[0], 40, 70) * (1 - seg(q[0], SW - 70, SW - 40)) : seg(z, -.04, .22) * (1 - seg(q[1], 800, 850)) * seg(q[0], 50, 100) * (1 - seg(q[0], 1340, 1390)));
      c.style.transform = `translate(${q[0].toFixed(1)}px,${(q[1] - TLN).toFixed(1)}px) translate(-50%,-100%)`; c.style.opacity = al; c.style.pointerEvents = al > .5 ? 'auto' : 'none';
      set(tLines[i], { x1: q[0], y1: q[1] - 6, x2: q[0], y2: q[1] - TLN, opacity: al * .55 }); set(tDots[i], { cx: q[0], cy: q[1], opacity: al });
    });
  },
  focus(p, time) {
    const a = seg(p, .16, .36), o = seg(p, .86, .945);
    hd(HD.f8h, a, o); B.focus.forEach((el, i) => blk(el, seg(p, .2 + i * .05, .38 + i * .05) * (1 - o)));
    gooSet(G8, seg(p, .28, .62), o);
    const ga = seg(p, .08, .34) * (1 - o); fgrad.style.opacity = ga;
  },
  foot(p) {
    hd(HD.f9h, seg(p, .3, .62), 0); B.foot.forEach((el, i) => blk(el, seg(p, .36 + i * .025, .6 + i * .025)));
    gooSet(G9, seg(p, .34, .8), 0);
    f9m.forEach((m, i) => {
      const r = m.getBoundingClientRect(), d = Math.hypot(M.cx - (r.left + r.width / 2), (M.cy - (r.top + r.height / 2)) * 1.3) / (150 * S), near = M.on ? io(Math.max(0, 1 - d)) : 0, inn = 1 - io(seg(p, .42 + i * .07, .74 + i * .07));
      const w = Math.round(lerp(860, 300, Math.max(near, inn)) / 20) * 20; if (m._w !== w) { m._w = w; m.style.fontWeight = w; }
    });
  },
};

/* ---------- frame ---------- */
let last = performance.now(), time = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const rdt = Math.min(.3, (now - last) / 1000), dt = Math.min(.05, rdt); last = now; time += dt; DT = dt;
  lenis.raf(now);
  if (intro < 1) {
    intro = Math.min(1, intro + rdt / 4.4); heroIn = out3(seg(intro, .8, 1));
    const n = Math.round(io(seg(intro, 0, .56)) * 100); ldN.textContent = pad(n, 3); ldS.textContent = `${n} / 100 sources found`;
    ldB.forEach((el) => blk(el, 1 - seg(intro, .56, .66)));
    if (intro >= 1) { elLoad.classList.remove('on'); flood.style.display = 'none'; lenis.start(); }
  } else if (elLoad.classList.contains('on')) { elLoad.classList.remove('on'); flood.style.display = 'none'; }
  const target = lenis.scroll / H; su += (target - su) * (Math.abs(target - su) > 3 ? 1 : 1 - Math.exp(-dt * 11));
  const u = clamp(su, 0, TOTAL);

  // Core targets → sprung values
  const T = intro < 1 ? introState(intro) : sample(u);
  if (approved && u > START[4] && u < START[5]) { T.gate = 1; T.polish = 1; T.eA = 0; }
  const k = 1 - Math.exp(-dt * 9); KEYS.forEach((n) => { V[n] += (T[n] - V[n]) * (n === 'gate' ? 1 : k); });
  M.sx += (M.nx - M.sx) * .05; M.sy += (M.ny - M.sy) * .05; M.cx += (M.x - M.cx) * .22; M.cy += (M.y - M.cy) * .22;
  cur.style.transform = `translate(${M.cx}px,${M.cy}px)`;

  // background, nav
  if (intro < 1) { bgEl.style.background = css(BK); bgEl._k = ''; bgNow = { solid: BK }; const r = io(seg(intro, .7, .95)) * Math.hypot(W, H) * 1.1; flood.style.clipPath = `circle(${r}px at ${sx(V.x)}px ${sy(V.y)}px)`; }
  else drawBg(u);
  const top = intro < .9 ? BK : colourAt(.04); nav.classList.toggle('ink', isLight(top)); nav.classList.toggle('onpr', u > START[1] && top[0] > 110 && top[0] < 170 && top[1] < 110);
  nav.style.opacity = SKIP ? 1 : seg(intro, .84, 1);

  // Core
  const rpx = Math.max(1, V.r * S);
  group.position.set((sx(V.x) - W / 2) * WPP, -(sy(V.y) - H / 2) * WPP, 0); group.scale.setScalar(rpx * WPP);
  free += dt * .2 * (.25 + .75 * V.spin);
  qFree.setFromEuler(eul.set(.35, free, .08)); group.quaternion.copy(qFree).slerp(qT, 1 - clamp(V.spin));
  qLean.setFromEuler(eul.set(M.sy * .16, M.sx * .26, 0)); group.quaternion.premultiply(qLean); group.updateMatrixWorld();
  const pol = clamp(V.polish), nf = Math.round(clamp(V.faces) * (TRI.length - 1));
  fGeo.setDrawRange(0, nf * 3); faces.visible = nf > 0;
  fMat.color.setRGB(lerp(.035, .8, pol), lerp(.035, .79, pol), lerp(.042, .82, pol)); fMat.metalness = .96 * pol; fMat.roughness = 1 - .58 * pol; fMat.envMapIntensity = .5 + .8 * pol; fMat.clearcoat = .35 * pol;
  const shut = V.gate > .5, gv = V.faces > .97; gate.visible = gv; gLine.visible = gv && !shut; gate.material = shut ? gShut : gOpen;
  gShut.metalness = .85 * pol; gShut.roughness = .9 - .5 * pol; gShut.envMapIntensity = .6 + .8 * pol; gShut.clearcoat = .35 * pol; gOpen.opacity = .18 + .08 * Math.sin(time * 3);
  const lc = mix(TX, INK, clamp(V.ink)); eMat.color.setRGB(lc[0] / 255, lc[1] / 255, lc[2] / 255); pMat.color.copy(eMat.color); dMat.uniforms.uC.value.copy(eMat.color);
  const ne = Math.round(clamp(V.edges) * EDGES.length); edges.geometry.setDrawRange(0, ne * 2); edges.visible = ne > 0 && V.eA > .01; eMat.opacity = clamp(V.eA);
  const np = Math.round(clamp(V.pts) * VERTS.length); pts.geometry.setDrawRange(0, np); pts.visible = np > 0; pMat.size = clamp(rpx * .032, 3, 11) * DPR;
  flash *= Math.exp(-dt * 2.6); R.toneMappingExposure = 1 + flash;

  // dust
  const da = clamp(V.dust); dust.visible = da > .01; dMat.uniforms.uO.value = da; dMat.uniforms.uS.value = DPR; const ld = intro < 1;
  if (dust.visible) {
    const mxS = (M.cx - OX) / S, myS = (M.cy - OY) / S;
    for (let i = 0; i < ND; i++) {
      const d = DUST[i], sp = io(clamp(V.spread * 1.45 - d.ph * .45)), hx = V.x + Math.cos(d.a) * V.r * .96, hy = V.y + Math.sin(d.a) * V.r * .96 * (.4 + .6 * d.f);
      const bx = ld ? d.tx : d.qx, by = ld ? d.ty : d.qy; let tx = bx + Math.sin(time * d.f * .6 + d.a) * 12, ty = by + Math.cos(time * d.f * .5 + d.a * 2) * 10;
      const ddx = tx - mxS, ddy = ty - myS, dd = Math.hypot(ddx, ddy); if (dd < 150 && M.on) { const f = (1 - dd / 150) * 46; tx += ddx / (dd || 1) * f; ty += ddy / (dd || 1) * f; }
      d.ox = tx - bx; d.oy = ty - by;
      const x = lerp(hx, tx, sp), y = lerp(hy, ty, sp);
      dPos[i * 3] = (sx(x) - W / 2) * WPP; dPos[i * 3 + 1] = -(sy(y) - H / 2) * WPP; dPos[i * 3 + 2] = 0;
    }
    dGeo.attributes.position.needsUpdate = true;
  }
  const hp = u / SC[0][1], hm = hp < 1 ? heroIn * (1 - io(seg(hp, .06, .36))) : 0, open = 1 + 7 * (1 - hm) * (1 - hm), mr = Math.max(1, V.r * S);
  const st = (a) => lerp(100, a, hm).toFixed(1) + '%';
  const mk = hm > .004 ? 'radial-gradient(ellipse ' + (mr * 1.46 * open).toFixed(1) + 'px ' + (mr * 1.56 * open).toFixed(1) + 'px at ' + (sx(V.x) + mr * .42).toFixed(1) + 'px ' + (sy(V.y) - mr * .32).toFixed(1) + 'px,#000 ' + st(26) + ',rgba(0,0,0,.6) ' + st(50) + ',rgba(0,0,0,.2) ' + st(74) + ',transparent ' + st(97) + ')' : 'none';
  l2.color.setRGB(lerp(.62, .77, hm), lerp(.6, .54, hm), lerp(.64, .69, hm)); l2.intensity = lerp(.7, 1.5, hm);
  if (mk !== maskNow) { maskNow = mk; canvas.style.webkitMaskImage = mk; canvas.style.maskImage = mk; }
  if (hp >= 1 && hgrad.style.opacity !== '0') hgrad.style.opacity = 0;
  const bl = V.blur; canvas.style.filter = bl > .2 ? `blur(${bl.toFixed(1)}px)` : 'none';
  drawRet(time, u); R.render(scene, cam);

  // scenes
  SC.forEach(([id], i) => {
    const p = (u - START[i]) / SC[i][1], on = intro < 1 ? i === 0 : (p >= 0 && (p < 1 || i === SC.length - 1));
    if (EL[id]._on !== on) { EL[id]._on = on; EL[id].classList.toggle('on', on); }
    if (on) FN[id](clamp(p), time);
  });
  eyebrows(dt);
  if (!EL.hero._on && !EL.trust._on) scrim.style.opacity = 0; if (!EL.tools._on && tone.style.opacity !== '0') tone.style.opacity = 0; if (!EL.focus._on && fgrad.style.opacity !== '0') fgrad.style.opacity = 0;
}
/* a phone's toolbar changes the height while scrolling: portrait keeps its first height. Switching layout (rotating) reloads in place. */
addEventListener('resize', () => {
  const w = root.clientWidth || innerWidth, mob = FORCE ? MOB : w / innerHeight < .9;
  if (mob !== MOB || (MOB && Math.abs(w - W) > 2)) { sessionStorage.setItem('icosa-u', String(su)); location.reload(); return; }
  if (MOB) return; fit(); sizeSpacer(); sizeGL(); rvSize();
});
document.fonts.ready.then(() => { fitWord(); requestAnimationFrame(frame); });
