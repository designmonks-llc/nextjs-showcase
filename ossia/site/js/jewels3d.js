// OSSIA — procedural jewellery + hero deck
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
const spow = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);
const fract = (x) => x - Math.floor(x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOutBack = (x) => { const c = 1.15, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const easeInOut = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/* ------------------------------------------------------------------ */
/* Geometry: a swept ring with a variable super-ellipse cross-section */
/* ------------------------------------------------------------------ */
function ringGeo({ R = 1, segU = 220, segV = 40, arc = TAU, start = 0, a = () => 0.07, b = () => 0.07, p = 1, disp = null, zShift = null, twist = null }) {
  const pos = [], idx = [];
  for (let i = 0; i <= segU; i++) {
    const t = i / segU, u = start + arc * t;
    const A = a(t, u), B = b(t, u), Z = zShift ? zShift(t, u) : 0;
    const cu = Math.cos(u), su = Math.sin(u);
    for (let j = 0; j <= segV; j++) {
      const v = (j / segV) * TAU, cv = Math.cos(v), sv = Math.sin(v);
      const d = disp ? disp(t, u, v) : 0;
      let dr = (A + d) * spow(cv, p), dz = (B + d * 0.4) * spow(sv, p);
      if (twist) { const k = twist(t, u), c = Math.cos(k), s = Math.sin(k); [dr, dz] = [dr * c - dz * s, dr * s + dz * c]; }
      const rr = R + dr;
      pos.push(rr * cu, rr * su, dz + Z);
    }
  }
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a0 = i * (segV + 1) + j, b0 = a0 + segV + 1;
      idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1);
    }
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g = mergeVertices(g, 1e-5);
  g.computeVertexNormals();
  return g;
}

let GEO = null;
function geometries() {
  if (GEO) return GEO;
  const heavy = (u) => Math.pow(0.5 + 0.5 * Math.cos(u), 2.4);
  GEO = {
    // Marea — molten bangle, swelling into a single dome (ref. 3)
    marea: ringGeo({ segU: 240, segV: 44, p: 0.92,
      a: (t, u) => 0.05 + 0.09 * heavy(u),
      b: (t, u) => 0.08 + 0.1 * heavy(u) }),
    // Lacrima — bypass wrap with two teardrop terminals (ref. 1)
    lacrima: ringGeo({ segU: 260, segV: 40, arc: TAU * 1.12, start: -TAU * 0.06, p: 0.9,
      a: (t) => { const e = Math.pow(Math.sin(Math.PI * t), 0.42), w = Math.pow(Math.abs(2 * t - 1), 4); return (0.045 + 0.06 * w) * e; },
      b: (t) => { const e = Math.pow(Math.sin(Math.PI * t), 0.42), w = Math.pow(Math.abs(2 * t - 1), 3.5); return (0.07 + 0.12 * w) * e; },
      zShift: (t) => (t - 0.5) * 0.46 }),
    // Treccia — herringbone plates, woven flat (ref. 4)
    treccia: ringGeo({ segU: 720, segV: 40, p: 0.7,
      a: () => 0.07, b: () => 0.14,
      disp: (t, u, v) => {
        const f = fract(t * 46 + 1.1 * Math.abs(Math.sin(v)));
        const face = Math.pow(Math.max(0, Math.cos(v)), 0.35);
        return (0.026 * Math.pow(Math.sin(Math.PI * f), 0.45) - 0.013) * face;
      } }),
    // Fascia — flat lacquered band
    band: ringGeo({ segU: 160, segV: 48, p: 0.28, a: () => 0.05, b: () => 0.16 }),
    // Cupola — chunky domed bangle
    dome: ringGeo({ segU: 200, segV: 44, p: 0.75,
      a: (t, u) => 0.09 + 0.02 * Math.cos(u * 2), b: () => 0.16 }),
    disc: new THREE.SphereGeometry(1, 40, 20),
    gem: new THREE.IcosahedronGeometry(1, 1),
    link: new THREE.TorusGeometry(0.05, 0.013, 10, 24),
  };
  return GEO;
}

/* ---------------------------- materials ---------------------------- */
let MAT = null;
function materials() {
  if (MAT) return MAT;
  const metal = (color, roughness) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, envMapIntensity: 1.45 });
  const gem = (color) => new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.75, specularIntensity: 1, envMapIntensity: 1.6, flatShading: true });
  // glossy enamel: a coloured base under a hard clear coat
  const enamel = (color) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.1, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1 });
  MAT = {
    gold: metal(0xc8963e, 0.12),
    rose: metal(0xc0806a, 0.13),
    emerald: enamel(0x0f6b4c),
    sapphire: enamel(0x1d3f8f),
    coral: enamel(0xe0644a),
    blush: enamel(0xeeb1b4),
    jade: enamel(0x8cc4a8),
    champagne: metal(0xd2b583, 0.14),
    silver: metal(0xc3c4c1, 0.09),
    ivory: new THREE.MeshPhysicalMaterial({ color: 0xeee4d2, metalness: 0, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color(0xfff6e6) }),
    gems: [gem(0x6d3486), gem(0x16603d), gem(0x7c1226), gem(0x1d4fae)],
    ivoryEnamel: new THREE.MeshPhysicalMaterial({ color: 0xbfac85, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.3, sheenColor: new THREE.Color(0xfff4de) }),
    greenEnamel: new THREE.MeshPhysicalMaterial({ color: 0x0b3a25, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03 }),
    emeraldCab: new THREE.MeshPhysicalMaterial({ color: 0x08452b, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 }),
    emeraldCut: new THREE.MeshPhysicalMaterial({ color: 0x0b5636, metalness: 0.55, roughness: 0.03, clearcoat: 1, envMapIntensity: 1.9, flatShading: true }),
    white: metal(0xcfd0cc, 0.08),
    pearl: new THREE.MeshPhysicalMaterial({ color: 0xd0c2a6, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 1, sheenColor: new THREE.Color(0xf3d9df), iridescence: 0.35, iridescenceIOR: 1.3 }),
    // faceted stones read as cut glass: mirror facets catching the studio
    diamond: new THREE.MeshPhysicalMaterial({ color: 0xe8edf5, metalness: 0.95, roughness: 0.02, envMapIntensity: 2.4, flatShading: true }),
    sapphireCut: new THREE.MeshPhysicalMaterial({ color: 0x122a72, metalness: 0.6, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.8, flatShading: true }),
    malachite: new THREE.MeshPhysicalMaterial({ color: 0x053a28, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }),
    jadeStone: new THREE.MeshPhysicalMaterial({ color: 0x5f8a72, roughness: 0.12, clearcoat: 1, sheen: 0.6, sheenColor: new THREE.Color(0xd8f0e0) }),
    nacre: new THREE.MeshPhysicalMaterial({ color: 0xe3dcd0, roughness: 0.12, clearcoat: 1, iridescence: 0.7, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 600] }),
    moonstone: new THREE.MeshPhysicalMaterial({ color: 0xc4cbd8, roughness: 0.08, clearcoat: 1, iridescence: 0.8, iridescenceIOR: 1.4, sheen: 0.5, sheenColor: new THREE.Color(0xcfe0ff) }),
    onyxLac: new THREE.MeshPhysicalMaterial({ color: 0x0c0c0d, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04 }),
    navy: new THREE.MeshPhysicalMaterial({ color: 0x0f1a3c, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color(0x3e548f) }),
    cream: new THREE.MeshPhysicalMaterial({ color: 0xcdbf9f, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color(0xffffff) }),
    bottle: new THREE.MeshPhysicalMaterial({ color: 0x0c2a1d, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color(0x6fa88a) }),
    // the hero set: bright sterling, sky-blue enamel, white pearl, pavé
    sterling: new THREE.MeshPhysicalMaterial({ color: 0xc9cdd3, metalness: 1, roughness: 0.035, envMapIntensity: 1.2 }),
    sterlingFacet: new THREE.MeshPhysicalMaterial({ color: 0xc9cdd3, metalness: 1, roughness: 0.04, envMapIntensity: 1.3, flatShading: true }),
    skyEnamel: new THREE.MeshPhysicalMaterial({ color: 0x3f7cc8, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.1 }),
    pearlWhite: new THREE.MeshPhysicalMaterial({ color: 0xe6e1d8, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 1, sheenColor: new THREE.Color(0xf6e4ea), iridescence: 0.3, iridescenceIOR: 1.3 }),
    pave: new THREE.MeshPhysicalMaterial({ color: 0xf2f6ff, metalness: 0.9, roughness: 0.02, envMapIntensity: 2.8, flatShading: true }),
    skyStone: new THREE.MeshPhysicalMaterial({ color: 0x9cc2ee, metalness: 0.5, roughness: 0.03, clearcoat: 1, envMapIntensity: 2, flatShading: true }),
  };
  return MAT;
}

function mosaico(metal) {
  const G = geometries(), M = materials();
  const group = new THREE.Group();
  const n = 9, R = 1, z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < n; i++) {
    const u = (i / n) * TAU, radial = new THREE.Vector3(Math.cos(u), Math.sin(u), 0);
    const q = new THREE.Quaternion().setFromUnitVectors(z, radial);
    const disc = new THREE.Mesh(G.disc, metal);
    disc.scale.set(0.18, 0.18, 0.08); disc.quaternion.copy(q); disc.position.copy(radial).multiplyScalar(R);
    const gem = new THREE.Mesh(G.gem, M.gems[i % 4]);
    gem.scale.set(0.085, 0.085, 0.05); gem.quaternion.copy(q); gem.rotateZ(i * 0.7);
    gem.position.copy(radial).multiplyScalar(R + 0.065);
    const um = u + Math.PI / n, link = new THREE.Mesh(G.link, metal);
    link.position.set(Math.cos(um) * R, Math.sin(um) * R, 0); link.rotation.set(Math.PI / 2, 0, um);
    group.add(disc, gem, link);
  }
  return group;
}

export function makePiece(type, finish) {
  const G = geometries(), M = materials();
  if (type === 'mosaico') return mosaico(M[finish] || M.gold);
  return new THREE.Mesh(G[type], M[finish]);
}

function addLights(scene, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.035).texture;
  pmrem.dispose();
  const key = new THREE.DirectionalLight(0xfff0d8, 2.4); key.position.set(4, 6, 5);
  const rim = new THREE.DirectionalLight(0xc4d2ff, 0.8); rim.position.set(-6, -1, -4);
  const fill = new THREE.HemisphereLight(0xfff4e4, 0x2a1d14, 0.35);
  scene.add(key, rim, fill);
}

function setupRenderer(r) {
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.outputColorSpace = THREE.SRGBColorSpace;
}


/* ------------------------------------------------------------------ */
/* House bracelets for the hero — after the reference board. Every    */
/* piece shares one inner radius (1) and sits within ~0.2 of it.      */
/* ------------------------------------------------------------------ */
const _r = new THREE.Vector3(), _t = new THREE.Vector3(), _w = new THREE.Vector3(0, 0, 1);
// a frame on the ring at angle u: x along the band, y across the wrist, z outward
function at(u, rad, z = 0, local = null) {
  _r.set(Math.cos(u), Math.sin(u), 0); _t.set(-Math.sin(u), Math.cos(u), 0);
  const m = new THREE.Matrix4().makeBasis(_t, _w, _r).setPosition(_r.x * rad, _r.y * rad, z);
  return local ? m.multiply(local) : m;
}
const L = (rz = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0) => new THREE.Matrix4().compose(
  new THREE.Vector3(), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
function many(geo, mat, matrices) {
  const im = new THREE.InstancedMesh(geo, mat, matrices.length);
  matrices.forEach((m, i) => im.setMatrixAt(i, m));
  im.instanceMatrix.needsUpdate = true;
  return im;
}
function one(geo, mat, m) { const o = new THREE.Mesh(geo, mat); m.decompose(o.position, o.quaternion, o.scale); return o; }
const roundEnds = (t) => Math.pow(Math.sin(Math.PI * t), 0.22);

const leafGeo = () => new THREE.SphereGeometry(1, 14, 8);
const tube = (pts, r, mat, seg = 600) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), seg, r, 10, true), mat);
// points around the ring: radius and wrist-axis offset as functions of the angle
const loop = (fr, fz, n = 360) => Array.from({ length: n }, (_, i) => {
  const u = (i / n) * TAU, r = fr(u);
  return new THREE.Vector3(Math.cos(u) * r, Math.sin(u) * r, fz(u));
});
const ring = (opts, mat) => new THREE.Mesh(ringGeo(opts), mat);
const beads = (n, rad, z, r, mat) => many(new THREE.SphereGeometry(r, 12, 8), mat, Array.from({ length: n }, (_, i) => at((i / n) * TAU, rad, z)));

// Alloro — a laurel wreath: sprays of gold leaves dotted with pearls
function alloro(M) {
  const g = new THREE.Group(), leaves = [];
  [-0.075, 0.075].forEach((z, r) => {
    for (let i = 0; i < 34; i++) leaves.push(at(((i + r * 0.5) / 34) * TAU, 1.07, z, L(-Math.PI / 2 + (r ? 0.6 : -0.6), 0.045, 0.13, 0.02)));
  });
  for (let i = 0; i < 34; i++) leaves.push(at(((i + 0.25) / 34) * TAU, 1.08, 0, L(-Math.PI / 2, 0.035, 0.1, 0.02)));
  g.add(ring({ a: () => 0.03, b: () => 0.04 }, M.gold), many(leafGeo(), M.gold, leaves));
  g.add(many(new THREE.SphereGeometry(0.05, 24, 16), M.pearl, Array.from({ length: 9 }, (_, i) => at((i / 9) * TAU + 0.2, 1.11, i % 2 ? 0.12 : -0.12))));
  return g;
}

// Fiore — ivory enamel between gold rails, set with gold quatrefoils and seed pearls
function fiore(M) {
  const g = new THREE.Group(), petals = [], centres = [], dots = [];
  for (let i = 0; i < 10; i++) {
    const u = (i / 10) * TAU;
    [[0.045, 0], [-0.045, 0], [0, 0.045], [0, -0.045]].forEach(([x, y]) => petals.push(at(u, 1.06, y).multiply(new THREE.Matrix4().makeTranslation(x, 0, 0))));
    centres.push(at(u, 1.085));
    dots.push(at(u + Math.PI / 10, 1.06));
  }
  g.add(
    ring({ a: () => 0.055, b: () => 0.16, p: 0.3 }, M.ivoryEnamel),
    ...[-0.17, 0.17].map((z) => ring({ a: () => 0.068, b: () => 0.018, zShift: () => z }, M.gold)),
    many(new THREE.SphereGeometry(0.032, 16, 10), M.gold, petals),
    many(new THREE.SphereGeometry(0.022, 14, 10), M.pearl, centres),
    many(new THREE.SphereGeometry(0.018, 12, 8), M.gold, dots),
  );
  return g;
}

// Incisa — a bangle chased with acanthus scrolls, finished with beaded edges
function incisa(metal) {
  const g = new THREE.Group();
  g.add(
    ring({ segU: 720, segV: 48, a: () => 0.055, b: () => 0.14, p: 0.4,
      disp: (t, u, v) => 0.013 * Math.sin(u * 34 + 3.5 * Math.sin(v) + 2 * Math.sin(u * 12)) * Math.cos(Math.sin(v) * 7 + 3 * Math.sin(u * 17)) * Math.pow(Math.max(0, Math.cos(v)), 2) }, metal),
    beads(120, 1.05, 0.15, 0.016, metal), beads(120, 1.05, -0.15, 0.016, metal),
  );
  return g;
}

// Doppio — a polished wire that wraps the wrist twice
function doppio(metal) {
  return ring({ arc: TAU * 2 - 0.5, segU: 420, segV: 32, a: (t) => 0.06 * roundEnds(t), b: (t) => 0.065 * roundEnds(t),
    zShift: (t) => (t - 0.5) * 0.3 }, metal);
}

// Ovale — a fine bangle holding an oval emerald cabochon in a beaded bezel
function ovale(M) {
  const g = new THREE.Group(), top = Math.PI / 2, oval = L(0, 1.35, 1, 1);
  const bead = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * TAU;
    return at(top, 1.08).multiply(new THREE.Matrix4().makeTranslation(Math.cos(a) * 0.19, Math.sin(a) * 0.14, 0.01));
  });
  g.add(
    ring({ a: () => 0.045, b: () => 0.06 }, M.gold),
    one(new THREE.TorusGeometry(0.11, 0.03, 16, 48), M.gold, at(top, 1.07, 0, oval)),
    one(new THREE.SphereGeometry(0.1, 40, 24), M.emeraldCab, at(top, 1.08, 0, L(0, 1.35, 1, 0.5))),
    many(new THREE.SphereGeometry(0.018, 12, 8), M.gold, bead),
  );
  return g;
}

// Torchon — a twisted rope: deep green enamel and gold, or ivory
function torchon(M, green) {
  const g = new THREE.Group(), n = 22;
  const strands = green ? [[M.greenEnamel, 0, 0.042], [M.greenEnamel, Math.PI, 0.042], [M.gold, Math.PI / 2, 0.016], [M.gold, -Math.PI / 2, 0.016]]
    : [[M.ivoryEnamel, 0, 0.045], [M.ivoryEnamel, TAU / 3, 0.045], [M.ivoryEnamel, (2 * TAU) / 3, 0.045]];
  strands.forEach(([mat, ph, r]) => g.add(tube(loop((u) => 1.06 + 0.04 * Math.cos(n * u + ph), (u) => 0.04 * Math.sin(n * u + ph), 720), r, mat, 1100)));
  return g;
}

// Perle — a strand of pearls on a fine gold cord
function perle(M) {
  const g = new THREE.Group();
  g.add(ring({ a: () => 0.012, b: () => 0.012, R: 1.06 }, M.gold), beads(44, 1.07, 0, 0.072, M.pearl));
  return g;
}

// Laurea — a gold bangle with a laurel garland in relief between beaded edges
function laurea(M) {
  const g = new THREE.Group(), leaves = [];
  [-0.055, 0.055].forEach((z, r) => {
    for (let i = 0; i < 44; i++) leaves.push(at((i / 44) * TAU, 1.05, z, L(-Math.PI / 2 + (r ? 0.5 : -0.5), 0.028, 0.075, 0.014)));
  });
  g.add(
    ring({ a: () => 0.045, b: () => 0.15, p: 0.35 }, M.gold),
    many(leafGeo(), M.gold, leaves),
    beads(110, 1.045, 0.155, 0.017, M.gold), beads(110, 1.045, -0.155, 0.017, M.gold),
  );
  return g;
}

// Costa — a fluted bangle of rolled gold ribs
function costa(metal) {
  return ring({ segU: 520, segV: 36, a: () => 0.08, b: () => 0.12, p: 0.7,
    disp: (t, u) => 0.035 * Math.pow(Math.abs(Math.sin(u * 30)), 0.5) - 0.02 }, metal);
}

// Sfere — polished gold beads strung close
function sfere(M) {
  const g = new THREE.Group();
  g.add(ring({ a: () => 0.012, b: () => 0.012, R: 1.06 }, M.gold), beads(46, 1.07, 0, 0.068, M.gold));
  return g;
}

// Bordo — a plain silver bangle with knurled, engraved edges
function bordo(metal) {
  const g = new THREE.Group();
  g.add(
    ring({ a: () => 0.05, b: () => 0.13, p: 0.35 }, metal),
    ...[-0.13, 0.13].map((z) => ring({ segU: 900, segV: 16, a: () => 0.062, b: () => 0.018, zShift: () => z,
      disp: (t, u) => 0.008 * Math.sin(u * 220) }, metal)),
  );
  return g;
}

// Smeraldo — a fine bangle with an emerald-cut emerald in a gold collet
function smeraldo(M) {
  const g = new THREE.Group(), top = Math.PI / 2;
  g.add(
    ring({ a: () => 0.045, b: () => 0.065 }, M.gold),
    one(new RoundedBoxGeometry(0.34, 0.27, 0.07, 3, 0.03), M.gold, at(top, 1.07)),
    one(new THREE.CylinderGeometry(0.085, 0.13, 0.07, 8), M.emeraldCut, at(top, 1.1, 0, L(0, 1.25, 1, 1, Math.PI / 2, Math.PI / 8))),
    many(new THREE.SphereGeometry(0.03, 16, 10), M.gold, [at(top + 0.22, 1.06), at(top - 0.22, 1.06)]),
  );
  return g;
}

// Cammeo — a gold bangle with an ivory cameo in a beaded oval frame
function cammeo(M) {
  const g = new THREE.Group(), top = Math.PI / 2;
  const frame = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * TAU;
    return at(top, 1.08).multiply(new THREE.Matrix4().makeTranslation(Math.cos(a) * 0.16, Math.sin(a) * 0.205, 0));
  });
  g.add(
    ring({ a: () => 0.045, b: () => 0.06 }, M.gold),
    one(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 48), M.gold, at(top, 1.06, 0, L(0, 1, 1.3, 1, Math.PI / 2))),
    one(new THREE.SphereGeometry(0.13, 40, 24), M.ivoryEnamel, at(top, 1.09, 0, L(0, 1, 1.32, 0.25))),
    // a profile in low relief
    one(new THREE.SphereGeometry(0.06, 24, 16), M.ivoryEnamel, at(top, 1.115, 0.02, L(0, 0.8, 1.2, 0.35))),
    many(new THREE.SphereGeometry(0.02, 12, 8), M.gold, frame),
  );
  return g;
}

// Volute — ivory enamel with a running gold scroll and pearl points
function volute(M) {
  const g = new THREE.Group(), n = 7;
  const peaks = Array.from({ length: n * 2 }, (_, i) => at(((i + 0.25) / (n * 2)) * TAU, 1.065, (i % 2 ? -1 : 1) * 0.085));
  g.add(
    ring({ a: () => 0.055, b: () => 0.16, p: 0.3 }, M.ivoryEnamel),
    ...[-0.17, 0.17].map((z) => ring({ a: () => 0.068, b: () => 0.018, zShift: () => z }, M.gold)),
    tube(loop(() => 1.062, (u) => 0.085 * Math.sin(n * u)), 0.014, M.gold),
    many(new THREE.TorusGeometry(0.03, 0.01, 8, 24), M.gold, peaks),
    many(new THREE.SphereGeometry(0.018, 12, 8), M.pearl, Array.from({ length: n }, (_, i) => at(((i + 0.75) / n) * TAU, 1.07))),
  );
  return g;
}


/* ---- the hero set (after the silver, sky-blue and pearl bundle) ---- */
const paveStone = () => new THREE.OctahedronGeometry(1, 0);
// a line of tiny brilliants round the outer face, each between two beads of metal
function paveRow(n, rad, z, r, M) {
  return [
    many(paveStone(), M.pave, Array.from({ length: n }, (_, i) => at((i / n) * TAU, rad, z, L(Math.PI / 4, r, r, r * 0.7)))),
    many(new THREE.SphereGeometry(r * 0.45, 8, 6), M.sterling, Array.from({ length: n }, (_, i) => at(((i + 0.5) / n) * TAU, rad - r * 0.2, z))),
  ];
}

// Cavo — sky enamel twisted with sterling, a cable of two colours
function cavo(M, thin = false) {
  const g = new THREE.Group(), n = thin ? 26 : 18, A = thin ? 0.03 : 0.045, r = thin ? 0.03 : 0.046;
  [[M.skyEnamel, 0, r], [M.skyEnamel, Math.PI, r], [M.sterling, Math.PI / 2, r * 0.42], [M.sterling, -Math.PI / 2, r * 0.42]]
    .forEach(([mat, ph, rr]) => g.add(tube(loop((u) => 1.06 + A * Math.cos(n * u + ph), (u) => A * Math.sin(n * u + ph), 720), rr, mat, 1100)));
  return g;
}

// Stazione — a fine cable with one oval sky stone in a pavé halo
function stazione(M) {
  const g = cavo(M, true), top = Math.PI / 2;
  const halo = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * TAU;
    return at(top, 1.12).multiply(new THREE.Matrix4().makeTranslation(Math.cos(a) * 0.135, Math.sin(a) * 0.1, 0)).multiply(L(0, 0.024, 0.024, 0.018));
  });
  g.add(
    one(new THREE.TorusGeometry(0.12, 0.026, 16, 48), M.sterling, at(top, 1.11, 0, L(0, 1.32, 1, 1))),
    one(new THREE.SphereGeometry(0.09, 10, 6), M.skyStone, at(top, 1.13, 0, L(0, 1.32, 1, 0.55))),
    many(paveStone(), M.pave, halo),
  );
  return g;
}

// Eternità — a fine sterling bangle set all round with brilliants (one row, or two)
function eternita(M, rows = 1) {
  const g = new THREE.Group();
  g.add(ring({ a: () => 0.035, b: () => (rows > 1 ? 0.075 : 0.05), p: 0.6 }, M.sterling));
  (rows > 1 ? [-0.035, 0.035] : [0]).forEach((z) => g.add(...paveRow(96, 1.04, z, 0.022, M)));
  return g;
}

// Corda — three strands of white pearl lacquer twisted into a soft rope
function corda(M, mat = M.pearlWhite) {
  const g = new THREE.Group(), n = 22;
  [0, TAU / 3, (2 * TAU) / 3].forEach((ph) => g.add(tube(loop((u) => 1.07 + 0.045 * Math.cos(n * u + ph), (u) => 0.045 * Math.sin(n * u + ph), 720), 0.05, mat, 1100)));
  return g;
}

// Liscio — a plain, high-polish sterling bangle
const liscio = (M, narrow = false) => ring({ a: () => (narrow ? 0.04 : 0.05), b: () => (narrow ? 0.08 : 0.15), p: 0.32 }, M.sterling);

// Perla — white pearls on a fine sterling wire
function perla(M, seed = false) {
  const g = new THREE.Group();
  g.add(ring({ a: () => 0.012, b: () => 0.012, R: 1.06 }, M.sterling), seed ? beads(60, 1.065, 0, 0.052, M.pearlWhite) : beads(40, 1.08, 0, 0.078, M.pearlWhite));
  return g;
}

// Sfere argento — sterling beads strung close
function sfereArgento(M) {
  const g = new THREE.Group();
  g.add(ring({ a: () => 0.01, b: () => 0.01, R: 1.05 }, M.sterling), beads(58, 1.055, 0, 0.05, M.sterling));
  return g;
}

// Arlecchino — a wide band cut into harlequin facets
function arlecchino(M) {
  const SU = 32, SV = 8;
  return ring({ segU: SU, segV: SV, a: () => 0.055, b: () => 0.17, p: 0.25,
    disp: (t, u, v) => {
      const i = Math.round(t * SU), j = Math.round((v / TAU) * SV);
      return ((i + j) % 2 ? 0.022 : -0.012) * Math.max(0, Math.cos(v));
    } }, M.sterlingFacet);
}

// Molla — a fine sterling wire coiled close round a core, like a spring
function molla(M) {
  const g = new THREE.Group(), n = 150;
  g.add(
    ring({ a: () => 0.05, b: () => 0.05, R: 1.06 }, M.sterling),
    tube(loop((u) => 1.06 + 0.07 * Math.cos(n * u), (u) => 0.07 * Math.sin(n * u), 6000), 0.016, M.sterling, 6000),
  );
  return g;
}

// Fascia cielo — sky enamel between sterling rails, a pavé line along one edge and a box clasp
function fasciaCielo(M) {
  const g = new THREE.Group();
  g.add(
    ring({ a: () => 0.05, b: () => 0.14, p: 0.28 }, M.skyEnamel),
    ...[-0.155, 0.155].map((z) => ring({ a: () => 0.064, b: () => 0.02, zShift: () => z }, M.sterling)),
    ...paveRow(88, 1.075, -0.155, 0.018, M),
    one(new RoundedBoxGeometry(0.1, 0.36, 0.06, 2, 0.02), M.sterling, at(-0.25, 1.08)),
  );
  return g;
}

/* --- the story pieces: a curb chain, three rings and a pair of studs --- */
// a brilliant: crown and pavilion turned on the lathe, its axis pointing out of the band
const brilliant = (r) => new THREE.LatheGeometry([[0, -0.75], [1, 0], [0.62, 0.38], [0, 0.4]].map(([x, y]) => new THREE.Vector2(x * r, y * r)), 16).rotateX(Math.PI / 2);
// a princess cut: an inverted square pyramid with a flat table
const princess = (r) => new THREE.ConeGeometry(r, r * 1.3, 4, 1).rotateY(Math.PI / 4).rotateX(-Math.PI / 2).translate(0, 0, -r * 0.45);

// Catena — three rows of curb links, cast whole and laid flat
function catena(metal) {
  const g = new THREE.Group(), link = new THREE.TorusGeometry(0.06, 0.019, 10, 28), n = 44;
  [-0.125, 0, 0.125].forEach((z, row) => g.add(many(link, metal, Array.from({ length: n }, (_, i) =>
    at(((i + row * 0.5) / n) * TAU, 1.06, z, L(0, 1.55, 1, 0.7, (i % 2 ? 0.4 : -0.4)))))));
  return g;
}

// Solitario — one brilliant in a bezel turned from the band
function solitario(M, metal) {
  const top = Math.PI / 2, g = new THREE.Group();
  g.add(
    ring({ a: (t, u) => 0.075 + 0.04 * Math.pow(Math.max(0, Math.sin(u)), 8), b: () => 0.1, p: 0.9 }, metal),
    one(new THREE.TorusGeometry(0.27, 0.07, 24, 64), metal, at(top, 1.2)),
    one(brilliant(0.28), M.diamond, at(top, 1.27)),
  );
  return g;
}

// Sigillo — a heavy signet set with a flat-cut onyx
function sigillo(M, metal) {
  const top = Math.PI / 2, g = new THREE.Group();
  g.add(
    ring({ segU: 260, a: (t, u) => 0.09 + 0.1 * Math.pow(Math.max(0, Math.sin(u)), 6), b: (t, u) => 0.13 + 0.12 * Math.pow(Math.max(0, Math.sin(u)), 4), p: 0.7 }, metal),
    one(new RoundedBoxGeometry(0.7, 0.56, 0.12, 3, 0.05), metal, at(top, 1.2)),
    one(new RoundedBoxGeometry(0.56, 0.42, 0.04, 2, 0.015), M.onyxLac, at(top, 1.265)),
  );
  return g;
}

// Pietra — a pair of princess-cut studs in four claws
function studs(M, metal) {
  const g = new THREE.Group();
  [-0.42, 0.42].forEach((x) => {
    const s = new THREE.Group();
    s.position.x = x;
    const claws = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => new THREE.Matrix4().makeTranslation(a * 0.17, b * 0.17, 0.02));
    s.add(
      new THREE.Mesh(princess(0.24), M.diamond),
      many(new THREE.SphereGeometry(0.035, 12, 8), metal, claws),
      one(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 12), metal, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0, -0.35)),
    );
    g.add(s);
  });
  g.scale.setScalar(2); // a pair of studs, drawn at the size of a bangle
  return g;
}

// Foglia — a rounded bangle with a slight twist in its line
const foglia = (metal) => ring({ segU: 260, a: () => 0.06, b: () => 0.09, p: 0.9, zShift: (t, u) => 0.06 * Math.sin(u * 2), twist: (t, u) => 0.35 * Math.sin(u) }, metal);

// Riflesso — a double band, one plain and one pavé, meeting at a square mirror-cut setting
function riflesso(M, metal) {
  const top = Math.PI / 2, g = new THREE.Group();
  g.add(
    ring({ a: () => 0.065, b: () => 0.06, zShift: () => -0.1 }, metal),
    ring({ a: () => 0.065, b: () => 0.06, zShift: () => 0.1 }, metal),
    ...paveRow(44, 1.075, 0.1, 0.036, M),
    one(new RoundedBoxGeometry(0.46, 0.46, 0.12, 2, 0.03), metal, at(top, 1.14, 0, L(Math.PI / 4))),
    one(princess(0.25), M.diamond, at(top, 1.28, 0, L(Math.PI / 4))),
  );
  return g;
}

export function makeHeroPiece(type, finish) {
  const M = materials(), metal = M[finish] || M.gold;
  switch (type) {
    case 'catena': return catena(metal);
    case 'solitario': return solitario(M, metal);
    case 'sigillo': return sigillo(M, metal);
    case 'studs': return studs(M, metal);
    case 'foglia': return foglia(metal);
    case 'riflesso': return riflesso(M, metal);
    case 'alloro': return alloro(M);
    case 'fiore': return fiore(M);
    case 'incisa': return incisa(metal);
    case 'doppio': return doppio(metal);
    case 'ovale': return ovale(M);
    case 'torchon': return torchon(M, finish === 'green');
    case 'perle': return perle(M);
    case 'laurea': return laurea(M);
    case 'costa': return costa(metal);
    case 'sfere': return sfere(M);
    case 'bordo': return bordo(metal);
    case 'smeraldo': return smeraldo(M);
    case 'cammeo': return cammeo(M);
    case 'volute': return volute(M);
    case 'cavo': return cavo(M, finish === 'fine');
    case 'stazione': return stazione(M);
    case 'eternita': return eternita(M, finish === 'double' ? 2 : 1);
    case 'corda': return corda(M, finish === 'sterling' ? M.sterling : M.pearlWhite);
    case 'liscio': return liscio(M, finish === 'narrow');
    case 'perla': return perla(M, finish === 'seed');
    case 'sfere-argento': return sfereArgento(M);
    case 'arlecchino': return arlecchino(M);
    case 'molla': return molla(M);
    case 'fascia-cielo': return fasciaCielo(M);
    default: return makePiece(type, finish);
  }
}

/* ------------------------------------------------------------------ */
/* Hero — one bundle of bangles, each standing radially round a        */
/* vertical axis (after the App Icon Screensaver). Drag turns the      */
/* bundle with momentum; a click (not a drag) picks a piece.           */
/* ------------------------------------------------------------------ */
export const DECK = [
  ['stazione', 'sterling'], ['eternita', 'single'], ['corda', 'pearl'], ['liscio', 'sterling'],
  ['perla', 'pearl'], ['cavo', 'sky'], ['sfere-argento', 'sterling'], ['eternita', 'double'],
  ['arlecchino', 'sterling'], ['molla', 'sterling'], ['fascia-cielo', 'sky'], ['perla', 'seed'],
  ['cavo', 'fine'], ['liscio', 'narrow'], ['corda', 'sterling'], ['incisa', 'sterling'],
];

export function createHero(canvas, { onSelect = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  setupRenderer(renderer);
  const scene = new THREE.Scene();
  addLights(scene, renderer);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);

  const N = DECK.length, RC = 1.7, DECK_W = 2 * (RC + 1.2);
  const root = new THREE.Group(), deck = new THREE.Group();
  root.add(deck); scene.add(root);
  const pieces = DECK.map(([type, finish], i) => {
    const holder = new THREE.Group(), obj = makeHeroPiece(type, finish), th = (i / N) * TAU;
    obj.traverse((m) => { m.userData.piece = i; });
    holder.position.set(Math.sin(th) * RC, 0, Math.cos(th) * RC);
    holder.rotation.y = th + Math.PI / 2;
    holder.add(obj); deck.add(holder);
    return { obj, holder, phase: i * 2.399, s: 1 };
  });

  const IDLE = 0.16; // rad/s, the bundle's resting drift
  const state = { selected: -1, intro: 0, scroll: 0, rot: 0, omega: IDLE, mx: 0, my: 0, tmx: 0, tmy: 0, lift: 0, running: true };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight, aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // bundle fills ~50% of the width on desktop, ~85% on phones, never taller than ~36% of the height
    const byW = DECK_W / ((aspect > 1 ? 0.504 : 0.846) * 2 * tanH * aspect);
    const byH = 2.4 / (0.36 * 2 * tanH);
    camera.position.set(0, 0, Math.max(byW, byH));
    state.lift = 0.04 * 2 * tanH * camera.position.z; // sit just above centre, clear of the menu
  }
  resize();
  window.addEventListener('resize', resize);

  function pick(x, y) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObject(deck, true)[0];
    let best = h ? h.object.userData.piece : -1, bestD = h ? h.distance : Infinity;
    // a bangle's open centre counts too: test each ring as a solid disc in its own plane
    const outer = 1.25 * root.scale.x;
    pieces.forEach((p, i) => {
      p.obj.parent.getWorldPosition(_c); p.obj.parent.getWorldQuaternion(_q);
      _n.set(0, 0, 1).applyQuaternion(_q); _pl.setFromNormalAndCoplanarPoint(_n, _c);
      if (Math.abs(_n.dot(ray.ray.direction)) < 0.25) return; // nearly edge-on: leave it to the mesh test
      if (ray.ray.intersectPlane(_pl, _hit) && _hit.distanceTo(_c) < outer) {
        const d = _hit.distanceTo(ray.ray.origin);
        if (d < bestD) { bestD = d; best = i; }
      }
    });
    return best;
  }
  const _c = new THREE.Vector3(), _n = new THREE.Vector3(), _hit = new THREE.Vector3(), _q = new THREE.Quaternion(), _pl = new THREE.Plane();

  // drag: the pointer turns the bundle directly; on release it keeps the throw and eases back to its drift
  // reduced motion: no idle drift; the bundle still turns when dragged
  const HRM = matchMedia('(prefers-reduced-motion: reduce)').matches, HIDLE = HRM ? 0 : IDLE;
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, last: e.clientX, t: performance.now(), lt: performance.now(), moved: 0 };
    try { canvas.setPointerCapture(e.pointerId); } catch {} // synthetic pointers have nothing to capture
    canvas.classList.add('is-drag');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) { if (state.intro > 0.85) canvas.style.cursor = pick(e.clientX, e.clientY) >= 0 ? 'pointer' : ''; return; }
    const now = performance.now(), dx = e.clientX - drag.last, dt = Math.max(8, now - drag.lt) / 1000;
    const k = 4.2 / canvas.clientWidth; // a full-width drag turns the bundle ~240°
    state.rot += dx * k;
    state.omega = THREE.MathUtils.lerp(state.omega, (dx * k) / dt, 0.4);
    drag.moved += Math.abs(dx); drag.last = e.clientX; drag.lt = now;
  });
  const release = (e) => {
    if (!drag) return;
    const click = drag.moved < 6 && performance.now() - drag.t < 350;
    if (performance.now() - drag.lt > 90) state.omega = HIDLE; // held still before letting go: no throw
    drag = null; canvas.classList.remove('is-drag');
    if (click && state.intro > 0.85) { const i = pick(e.clientX, e.clientY); if (i >= 0) onSelect(i); }
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  window.addEventListener('pointermove', (e) => {
    state.tmx = (e.clientX / window.innerWidth) * 2 - 1;
    state.tmy = (e.clientY / window.innerHeight) * 2 - 1;
  });
  new IntersectionObserver(([en]) => { state.running = en.isIntersecting; }).observe(canvas);

  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (!state.running) return;
    state.mx += (state.tmx - state.mx) * Math.min(1, dt * 2);
    state.my += (state.tmy - state.my) * Math.min(1, dt * 2);
    if (!drag) {
      state.omega = Math.max(-6, Math.min(6, state.omega));
      state.omega += (HIDLE - state.omega) * Math.min(1, dt * 0.9);
      state.rot += dt * state.omega;
    }
    state.rot += dt * (1 - state.intro) * 0.9;

    // landing: the bundle swells from small to full size
    const grow = 0.18 + 0.82 * state.intro;
    deck.rotation.y = state.rot;
    root.scale.setScalar(grow * (1 - state.scroll * 0.25));
    root.position.y = state.lift + state.scroll * 1.6;
    root.rotation.x = 0.06 + state.my * 0.05 + state.scroll * 0.35;
    root.rotation.z = -state.mx * 0.03;
    pieces.forEach((p, i) => {
      p.obj.rotation.z = p.phase + (HRM ? 0 : t * 0.05);
      // the chosen piece swells a little and keeps that size as the bundle turns
      p.s += ((i === state.selected ? 1.2 : 1) - p.s) * Math.min(1, dt * 4.5);
      p.holder.scale.setScalar(p.s);
    });
    renderer.render(scene, camera);
  }
  frame();

  return {
    setScroll(v) { state.scroll = v; },
    select(i) { state.selected = i; },
    intro(gsap) { return gsap.to(state, { intro: 1, duration: 3.4, ease: 'power3.inOut' }); },
  };
}

/* ------------------------------------------------------------------ */
/* Turntables — each piece rendered round a full turn into a sprite    */
/* sheet, so a hovered piece can spin as real 3D at no live cost.      */
/* ------------------------------------------------------------------ */
export async function renderTurntables(specs, { size = 300, frames = 36, cols = 6 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  setupRenderer(renderer);
  const scene = new THREE.Scene();
  addLights(scene, renderer);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  cam.position.set(0, 0, 6.4);
  const spin = new THREE.Group(); scene.add(spin);
  const out = [];
  for (const spec of specs) {
    const obj = makeHeroPiece(spec.type, spec.finish);
    obj.rotation.z = Math.PI; // any setting hangs at the bottom, away from the cord
    spin.add(obj);
    const sheet = document.createElement('canvas');
    sheet.width = cols * size; sheet.height = Math.ceil(frames / cols) * size;
    const ctx = sheet.getContext('2d');
    for (let f = 0; f < frames; f++) {
      spin.rotation.set(0.1, 0.5 + (f / frames) * TAU, 0);
      renderer.render(scene, cam);
      ctx.drawImage(renderer.domElement, (f % cols) * size, Math.floor(f / cols) * size);
      if (f % 6 === 5) await new Promise(requestAnimationFrame);
    }
    spin.remove(obj);
    out.push({ sheet, size, frames, cols });
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return out;
}

/* ------------------------------------------------------------------ */
/* Studio stills — render each piece once to a transparent PNG         */
/* ------------------------------------------------------------------ */
export async function renderStills(specs, size = 720) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  setupRenderer(renderer);
  const scene = new THREE.Scene();
  addLights(scene, renderer);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  cam.position.set(0, 0, 6.6);
  const out = {};
  for (const s of specs) {
    const obj = s.hero ? makeHeroPiece(s.type, s.finish) : makePiece(s.type, s.finish);
    const [rx, ry, rz] = s.rot || [-1.0, 0.3, 0.5];
    obj.rotation.set(rx, ry, rz);
    scene.add(obj);
    renderer.render(scene, cam);
    out[s.key] = renderer.domElement.toDataURL('image/png');
    scene.remove(obj);
    await new Promise(requestAnimationFrame);
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return out;
}

/* ------------------------------------------------------------------ */
/* Showcase — the piece page, after the Cartier configurator: one     */
/* piece per size in stock, standing on its edge on an unseen floor,  */
/* on a slow carousel. It rests, then turns one step — every piece    */
/* turning on itself as it goes — and settles with the next in front. */
/* A finish recolours every piece in place.                            */
/* ------------------------------------------------------------------ */
// the finishes a piece can be ordered in; each recolours one family of materials
export const FINISHES = {
  sterling: { color: 0xc9cdd3, roughness: 0.035 },
  yellow: { color: 0xdfb15c, roughness: 0.09 },
  rose: { color: 0xd19781, roughness: 0.11 },
  black: { color: 0x34353a, roughness: 0.16 },
  white: { color: 0xdcdcd6, roughness: 0.06 },
  'pearl-white': { color: 0xe6e1d8, roughness: 0.16 },
  'pearl-champagne': { color: 0xe2c79c, roughness: 0.16 },
  'pearl-grey': { color: 0x7d8089, roughness: 0.12 },
  'pearl-blush': { color: 0xf0cdc8, roughness: 0.16 },
  sky: { color: 0x3f7cc8, roughness: 0.22 },
  onyx: { color: 0x0e0e10, roughness: 0.2 },
  ivory: { color: 0xeee4d2, roughness: 0.32 },
  salvia: { color: 0x8cc4a8, roughness: 0.24 },
};
const FAMILY_BASE = {
  metal: () => ({ metalness: 1, envMapIntensity: 1.3 }),
  pearl: () => ({ metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 1, sheenColor: new THREE.Color(0xf6e4ea), iridescence: 0.35, iridescenceIOR: 1.3 }),
  enamel: () => ({ metalness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.1 }),
};

// the true lowest point of a piece as it stands (every vertex, every instance), so it rests exactly on the floor
const _lv = new THREE.Vector3(), _lm = new THREE.Matrix4(), _li = new THREE.Matrix4();
function lowestY(root) {
  root.updateMatrixWorld(true);
  let min = Infinity;
  root.traverse((m) => {
    if (!m.isMesh) return;
    const pos = m.geometry.attributes.position, count = m.isInstancedMesh ? m.count : 1;
    for (let k = 0; k < count; k++) {
      _lm.copy(m.matrixWorld);
      if (m.isInstancedMesh) { m.getMatrixAt(k, _li); _lm.multiply(_li); }
      for (let v = 0; v < pos.count; v++) { _lv.fromBufferAttribute(pos, v).applyMatrix4(_lm); if (_lv.y < min) min = _lv.y; }
    }
  });
  return min;
}

// a photographer's studio, for the metal to reflect: a mid-grey room, a dark floor, one large softbox
// overhead, two tall strips at the sides and a low fill in front — long, soft gradients along every band
let _studio = null;
function studioEnvironment(renderer) {
  if (_studio) return _studio;
  const room = new THREE.Scene();
  const lit = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false });
  room.add(new THREE.Mesh(new THREE.BoxGeometry(12, 12, 12), lit(0xb4b2ac)));
  const plane = (w, h, mat, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...pos); m.lookAt(0, 0, 0); room.add(m); };
  plane(12, 12, lit(0x34332f), [0, -5.9, 0]);
  plane(7, 3.2, lit(0xffffff, 7), [0, 5.8, 0.4]);
  plane(1.3, 7, lit(0xfff6ea, 5), [-5.8, 0.6, 1.4]);
  plane(1.3, 7, lit(0xeef2ff, 3.6), [5.8, 0.6, -1.2]);
  plane(6, 1.6, lit(0xffffff, 1.6), [0, -0.6, 5.8]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  _studio = pmrem.fromScene(room, 0.025).texture;
  pmrem.dispose();
  return _studio;
}

// the reflection: the same piece, mirrored under the floor, fading out as it goes down;
// it is drawn on its own into a small target and blurred before it reaches the page
function mirrorMaterial(m) {
  const r = m.clone();
  Object.assign(r, { transparent: true, opacity: 1, depthWrite: false, side: THREE.DoubleSide });
  r.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFloorY;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 fw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          fw = instanceMatrix * fw;
        #endif
        vFloorY = (modelMatrix * fw).y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFloorY;')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.a *= pow(smoothstep(-0.6, 0.0, vFloorY), 1.8);');
  };
  r.customProgramCacheKey = () => 'mirror';
  return r;
}

export function createShowcase(canvas, { type, finish, family = 'metal', colour, sizes = [1], start = 0, onFront = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.autoClear = false;
  setupRenderer(renderer);
  const scene = new THREE.Scene();
  addLights(scene, renderer);
  scene.environment = studioEnvironment(renderer);
  renderer.toneMappingExposure = 1.2; // studio-bright, as in a catalogue shot
  scene.traverse((o) => { if (o.isLight) o.layers.enableAll(); }); // the reflection layer is lit the same
  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 100);
  camera.layers.enable(2); // the floor lives on layer 2: seen by the camera, never by the shadow or reflection passes

  // the materials a finish recolours: the piece's metal, its pearls, or its enamel
  const M = materials();
  const FAMILY = {
    metal: [M.gold, M.rose, M.champagne, M.silver, M.white, M.sterling, M.sterlingFacet],
    pearl: [M.pearl, M.pearlWhite],
    enamel: [M.skyEnamel, M.ivory, M.ivoryEnamel, M.onyxLac],
  }[family];
  const f0 = FINISHES[colour] || FINISHES.sterling;
  const own = [false, true].map((flat) => new THREE.MeshPhysicalMaterial({ ...FAMILY_BASE[family](), color: f0.color, roughness: f0.roughness, flatShading: flat }));
  const white = new THREE.Color(0xffffff);
  const caustic = (hex) => new THREE.Color(0xffffff).lerp(new THREE.Color(hex), 0.24); // light off the metal keeps a little of its colour
  const target = { color: new THREE.Color(f0.color), roughness: f0.roughness, sheen: new THREE.Color(f0.color).lerp(white, 0.5), glow: caustic(f0.color) };

  // each piece: a spot on the floor > its own turn > a slight lean back > the piece, its lowest point on the floor
  const mirrors = new Map(), mirrorOf = (m) => { if (!mirrors.has(m)) mirrors.set(m, mirrorMaterial(m)); return mirrors.get(m); };
  const pieces = sizes.map((ratio) => {
    const holder = new THREE.Group(), yaw = new THREE.Group(), lean = new THREE.Group(), obj = makeHeroPiece(type, finish);
    obj.traverse((m) => { if (m.material && FAMILY.includes(m.material)) m.material = own[m.material.flatShading ? 1 : 0]; });
    const flat = new THREE.Box3().setFromObject(obj); // as made: the band's depth along the wrist is its z extent
    lean.rotation.set(-0.2, 0, 0.06);
    lean.add(obj); yaw.add(lean); holder.add(yaw); scene.add(holder);
    lean.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(lean);
    box.min.y = lowestY(lean);
    lean.position.y = -box.min.y;
    // its reflection: a mirrored copy under the floor (layer 1), drawn apart and blurred
    const mirror = new THREE.Group(), copy = lean.clone(true);
    copy.traverse((m) => { m.layers.set(1); if (m.material) m.material = mirrorOf(m.material); });
    mirror.scale.y = -1; mirror.add(copy); yaw.add(mirror);
    const touch = Math.sin(-lean.rotation.x) * -box.min.y;
    return { holder, yaw, obj, ratio, h: box.max.y - box.min.y, radius: (box.max.x - box.min.x) / 2, depth: Math.min(0.4, flat.max.z - flat.min.z), touch };
  });

  const n = pieces.length;
  const RX = n >= 3 ? 2.8 : n === 2 ? 1.7 : 0, RZ = n >= 3 ? 2.3 : n === 2 ? 1.6 : 0, OFF = n === 2 ? 0.5 : 0;
  const HMAX = Math.max(...pieces.map((p) => p.h * p.ratio)) * 1.15;

  /* --- passes: everything the floor shows is drawn first into small targets --- */
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), quadScene = new THREE.Scene();
  quadScene.add(quad);
  const rt = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
  const flatVert = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const blurMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader: flatVert, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D map; uniform vec2 dir; varying vec2 vUv;
      void main() {
        vec4 c = texture2D(map, vUv) * 0.227027;
        c += (texture2D(map, vUv + dir * 1.384615) + texture2D(map, vUv - dir * 1.384615)) * 0.316216;
        c += (texture2D(map, vUv + dir * 3.230769) + texture2D(map, vUv - dir * 3.230769)) * 0.070270;
        gl_FragColor = c;
      }`,
  });
  // a separable gaussian, ping-ponged; each radius is in texels of the target
  function blur(src, tmp, out, radii) {
    quad.material = blurMat;
    let from = src;
    radii.forEach((r) => {
      blurMat.uniforms.map.value = from.texture; blurMat.uniforms.dir.value.set(r / tmp.width, 0);
      renderer.setRenderTarget(tmp); renderer.clear(); renderer.render(quadScene, quadCam);
      blurMat.uniforms.map.value = tmp.texture; blurMat.uniforms.dir.value.set(0, r / out.height);
      renderer.setRenderTarget(out); renderer.clear(); renderer.render(quadScene, quadCam);
      from = out;
    });
  }

  // contact shadows: the pieces seen from under the floor, each point as dark as it is close to the floor —
  // red for the hard line where metal meets floor, green for the soft body of shade; then blurred, once lightly, once a lot
  const SPAN = Math.max(RX, RZ) + 2.6;
  const shadowCam = new THREE.OrthographicCamera(-SPAN, SPAN, SPAN, -SPAN, 0, HMAX + 1);
  shadowCam.up.set(0, 0, 1); shadowCam.position.set(0, -0.05, 0); shadowCam.lookAt(0, 1, 0); shadowCam.updateMatrixWorld();
  const heightMat = new THREE.ShaderMaterial({
    uniforms: { hmax: { value: HMAX }, shear: { value: new THREE.Vector2(0.55, -0.22) } },
    side: THREE.DoubleSide, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: `uniform vec2 shear; varying float vH;
      void main() {
        vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        vec4 w = modelMatrix * p;
        vH = w.y;
        w.xz += shear * w.y; // the soft shade leans away from the light
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `uniform float hmax; varying float vH;
      void main() {
        float contact = 1.0 - smoothstep(0.0, 0.06, vH);
        float body = pow(1.0 - clamp(vH / hmax, 0.0, 1.0), 1.7);
        gl_FragColor = vec4(contact, body, 0.0, 1.0);
      }`,
  });
  const sRaw = rt(512, 512), sTmp = rt(512, 512), sSharp = rt(512, 512), sTmp2 = rt(128, 128), sSoft = rt(128, 128);
  // reflection: mirrored pieces at a third of the size, blurred
  const rA = rt(1, 1), rB = rt(1, 1);

  /* --- the floor: a faint studio floor that melts into the paper, carrying shade, reflection and light --- */
  const EXT = new THREE.Vector2(RX + 4.2, RZ + 3.6);
  const floorMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: {
      tSharp: { value: sSharp.texture }, tSoft: { value: sSoft.texture }, tRefl: { value: rA.texture },
      shadowMat: { value: new THREE.Matrix4() }, res: { value: new THREE.Vector2(1, 1) }, extent: { value: EXT },
      floorTone: { value: new THREE.Color('#e7e6df') }, paper: { value: new THREE.Color('#f4f3eb') },
      shadeTone: { value: new THREE.Color('#414a44') }, causticTone: { value: target.glow.clone() },
      appear: { value: 0 }, reflStrength: { value: 0.32 },
      cA: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, cB: { value: [0, 1, 2].map(() => new THREE.Vector4()) },
      rC: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, rX: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, rY: { value: [0, 1, 2].map(() => new THREE.Vector3()) },
      lightShear: { value: new THREE.Vector2(0.5, -0.24) }, useTex: { value: type === 'studs' ? 1 : 0 },
    },
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D tSharp, tSoft, tRefl; uniform mat4 shadowMat; uniform vec2 res, extent;
      uniform vec3 floorTone, paper, shadeTone, causticTone; uniform float appear, reflStrength;
      uniform vec4 cA[3]; uniform vec4 cB[3];
      uniform vec4 rC[3]; uniform vec3 rX[3]; uniform vec3 rY[3]; uniform vec2 lightShear; uniform float useTex;
      varying vec3 vW;
      float erf1(float x) { float x2 = x * x; return sign(x) * sqrt(1.0 - exp(-x2 * (1.27324 + 0.147 * x2) / (1.0 + 0.147 * x2))); }
      // shade of one straight piece of band, from a to b at height h, as a soft light sees it:
      // a band of the given depth, smeared by a gaussian that widens with height
      float segment(vec2 p, vec2 a, vec2 b, float s, float depth) {
        vec2 ab = b - a; float L = length(ab); if (L < 1e-5) return 0.0;
        vec2 t = ab / L; vec2 ap = p - a;
        float along = dot(ap, t), across = dot(ap, vec2(-t.y, t.x));
        return depth / (s * 1.77245) * exp(-across * across / (s * s)) * 0.5 * (erf1(along / s) - erf1((along - L) / s));
      }
      vec3 aces(vec3 x) { x *= 1.05; return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      void main() {
        // the floor: a touch darker than the paper under the pieces, back to paper at its edges and toward the back
        vec2 q = vW.xz / extent;
        float edge = smoothstep(0.3, 1.0, length(q * vec2(1.0, 1.25)));
        float back = smoothstep(-0.05, -0.95, q.y);
        vec3 col = mix(floorTone, paper, max(edge, back));

        // reflection: soft, in the piece's own colours, only where the floor is
        vec4 rf = texture2D(tRefl, gl_FragCoord.xy / res);
        col = mix(col, aces(rf.rgb / max(rf.a, 1e-4)), clamp(rf.a, 0.0, 1.0) * reflStrength * appear * (1.0 - edge));

        // caustics: light gathered by the polished inside of each bangle and thrown onto the floor in front of it.
        // A curved mirror focuses light into a cardioid whose cusp sits where the band touches the floor; so the
        // light grows out of the contact itself, follows the curve softly and fades away, never closing into a loop
        float light = 0.0;
        for (int i = 0; i < 3; i++) {
          float R = cA[i].z;
          if (cA[i].w <= 0.0) continue;
          vec2 d = vW.xz - cA[i].xy;
          vec2 p = vec2(dot(d, cB[i].xy), dot(d, cB[i].zw)) / R; // along the band, and out in front of it
          float r = length(p), th = atan(p.x, p.y);              // th = 0 straight out in front
          float a = 0.34;
          float edge = r - a * (1.0 + cos(th));                   // < 0 inside the cardioid
          float w = 0.018 + 0.07 * r;                             // the bright edge widens and softens as it travels
          float rim = exp(-edge * edge / (w * w));
          float fill = smoothstep(0.02, -0.25, edge) * 0.32;      // a faint wash of light inside
          float grow = smoothstep(0.0, 0.12, r);                  // no hot spot right at the contact
          float fade = exp(-r * 1.6);                             // strongest near the bangle, gone by its far tip
          float sides = 0.55 + 0.45 * abs(sin(th));               // brightest where it runs alongside the band
          light += (rim * 0.75 * sides + fill) * grow * fade * cA[i].w;
        }
        col = mix(col, causticTone, clamp(light, 0.0, 1.0) * appear);

        // shade: each bangle as a circle of metal; every part of it shades the floor below, blurred by its height —
        // so the line is crisp and dark where it touches, and opens into a soft pale shade as the band rises
        float occ = 0.0;
        for (int i = 0; i < 3; i++) {
          if (rC[i].w <= 0.0) continue;
          if (length(vW.xz - rC[i].xz) > length(rX[i]) * 2.6 + 1.2) continue;
          vec3 prev = rC[i].xyz + rX[i];
          for (int k = 1; k <= 48; k++) {
            float th = float(k) / 48.0 * 6.28318;
            vec3 c = rC[i].xyz + cos(th) * rX[i] + sin(th) * rY[i];
            float h = max(0.0, 0.5 * (c.y + prev.y));
            // cast: thrown back and to the right by the key light; ambient: straight down, from the whole sky
            occ += segment(vW.xz, prev.xz + lightShear * prev.y, c.xz + lightShear * c.y, 0.022 + 0.2 * h, rC[i].w) * 0.55;
            occ += segment(vW.xz, prev.xz, c.xz, 0.06 + 0.55 * h, rC[i].w) * 0.5;
            prev = c;
          }
        }
        float shade = 1.0 - exp(-occ * 1.15);
        if (useTex > 0.5) {
          vec4 sp = shadowMat * vec4(vW, 1.0);
          vec2 suv = sp.xy * 0.5 + 0.5;
          shade = max(shade, texture2D(tSharp, suv).r * 0.8 + pow(texture2D(tSoft, suv).g, 0.8) * 0.85);
        }
        shade = clamp(shade, 0.0, 0.82) * 0.5 * appear; // half strength: a lighter, airier shade
        col = mix(col, shadeTone, shade);

        // and back to plain paper toward every edge of the canvas, so the floor never shows a border
        vec2 sv = gl_FragCoord.xy / res;
        float inside = smoothstep(0.0, 0.16, sv.x) * smoothstep(0.0, 0.16, 1.0 - sv.x) * smoothstep(0.0, 0.14, sv.y) * smoothstep(0.0, 0.1, 1.0 - sv.y);
        col = mix(paper, col, inside);
        gl_FragColor = vec4(col, 1.0 - smoothstep(0.92, 1.0, length(q)));
        #include <colorspace_fragment>
      }`,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(EXT.x * 2, EXT.y * 2), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.layers.set(2); floor.renderOrder = -1;
  scene.add(floor);
  floorMat.uniforms.shadowMat.value.multiplyMatrices(shadowCam.projectionMatrix, shadowCam.matrixWorldInverse);

  // where each bangle's caustic lies: its touch point, size, and the plane it stands in
  const _q = new THREE.Quaternion(), _t = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Vector3();
  const SIDE = new THREE.Vector2(0.45, 0.89); // light comes from behind; its caustics fall forward and a little right
  function placeCaustics() {
    pieces.forEach((p, i) => {
      if (i > 2) return;
      p.yaw.updateWorldMatrix(true, false);
      p.yaw.getWorldQuaternion(_q);
      _t.set(1, 0, 0).applyQuaternion(_q); _n.set(0, 0, 1).applyQuaternion(_q);
      let nx = _n.x, nz = _n.z; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      const facing = nx * SIDE.x + nz * SIDE.y;
      if (facing < 0) { nx = -nx; nz = -nz; }
      _c.set(0, 0, p.touch); p.yaw.localToWorld(_c);
      const R = p.radius * p.holder.scale.x;
      floorMat.uniforms.cA.value[i].set(_c.x, _c.z, R, type === 'studs' ? 0 : 0.35 + 0.65 * Math.pow(Math.abs(facing), 0.7));
      floorMat.uniforms.cB.value[i].set(_t.x, _t.z, nx, nz);
      // the band's centre line as a circle in the world: centre, two radius vectors, and its depth
      const sc = p.holder.scale.x, Rc = (p.radius - 0.04) * sc;
      p.obj.updateWorldMatrix(true, false);
      p.obj.getWorldPosition(_c);
      p.obj.getWorldQuaternion(_q);
      floorMat.uniforms.rC.value[i].set(_c.x, _c.y, _c.z, type === 'studs' ? 0 : p.depth * sc);
      floorMat.uniforms.rX.value[i].set(1, 0, 0).applyQuaternion(_q).multiplyScalar(Rc);
      floorMat.uniforms.rY.value[i].set(0, 1, 0).applyQuaternion(_q).multiplyScalar(Rc);
    });
  }

  function draw(appear) {
    renderer.setClearColor(0x000000, 0);
    // shade from below, for pieces that are not bangles (the studs); bangles are shaded exactly in the floor itself
    if (type === 'studs') {
      scene.overrideMaterial = heightMat;
      renderer.setRenderTarget(sRaw); renderer.clear(); renderer.render(scene, shadowCam);
      scene.overrideMaterial = null;
      blur(sRaw, sTmp, sSharp, [1.1]);
      blur(sRaw, sTmp2, sSoft, [1.5, 3, 4.5, 6]);
    }
    // reflection, from the camera, mirrored pieces only
    const w = Math.max(1, Math.round(canvas.width / 3)), h = Math.max(1, Math.round(canvas.height / 3));
    if (rA.width !== w || rA.height !== h) { rA.setSize(w, h); rB.setSize(w, h); }
    camera.layers.set(1);
    renderer.setRenderTarget(rA); renderer.clear(); renderer.render(scene, camera);
    camera.layers.set(0); camera.layers.enable(2);
    blur(rA, rB, rA, [1, 2.4]);
    // the page: floor, then the pieces
    placeCaustics();
    floorMat.uniforms.appear.value = appear;
    floorMat.uniforms.res.value.set(canvas.width, canvas.height);
    renderer.setRenderTarget(null); renderer.clear();
    renderer.render(scene, camera);
  }

  // the carousel: pos counts steps; the piece at round(pos) stands in front
  const TAU_N = TAU / Math.max(1, n);
  const state = { pos: start, running: true, dist: 12, t: 0, front: start, pinned: matchMedia('(prefers-reduced-motion: reduce)').matches, held: 0 };
  let tween = null;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const outCubic = (x) => 1 - Math.pow(1 - x, 3);
  const go = (to, dur = 2.1, fn = ease) => { tween = { from: state.pos, to, t: 0, dur, fn }; };
  const mod = (a) => ((a % n) + n) % n;

  const H = Math.max(...pieces.map((p) => p.h * p.ratio));
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const span = 2 * RX + 2.8;
    state.dist = Math.max(span / (0.94 * 2 * tanH * camera.aspect), (H * 1.5) / (0.8 * 2 * tanH));
    camera.position.set(0, H * 0.5 + state.dist * 0.27, state.dist);
    camera.lookAt(0, H * 0.42, -RZ * 0.2);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  // which piece is under the pointer: each counts as a disc round its middle
  const _v = new THREE.Vector3();
  function pick(x, y) {
    const r = canvas.getBoundingClientRect();
    let best = -1, bestZ = -Infinity;
    pieces.forEach((p, i) => {
      _v.set(0, p.h / 2, 0).applyMatrix4(p.holder.matrixWorld);
      const z = _v.z; _v.project(camera);
      const px = r.left + (_v.x + 1) / 2 * r.width, py = r.top + (1 - _v.y) / 2 * r.height;
      const rad = (p.h / 2) * p.holder.scale.x / (state.dist - z) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (r.height / 2);
      if (Math.hypot(x - px, y - py) < rad && z > bestZ) { best = i; bestZ = z; }
    });
    return best;
  }
  const nearest = (i) => state.pos + ((((i - state.pos) % n) + n + n / 2) % n) - n / 2;

  // drag swings the carousel by hand; letting go settles on the nearest piece
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (n < 2) return;
    drag = { x: e.clientX, t: performance.now(), lt: performance.now(), moved: 0, v: 0 };
    tween = null; state.pinned = true;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    canvas.classList.add('is-drag');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) { const i = pick(e.clientX, e.clientY); canvas.style.cursor = n > 1 ? (i >= 0 && i !== state.front ? 'pointer' : 'grab') : ''; return; }
    const now = performance.now(), dx = e.clientX - drag.x, k = 2.4 / canvas.clientWidth;
    state.pos -= dx * k;
    drag.v = drag.v * 0.6 + (-dx * k / Math.max(0.008, (now - drag.lt) / 1000)) * 0.4;
    drag.moved += Math.abs(dx); drag.x = e.clientX; drag.lt = now;
  });
  const release = (e) => {
    if (!drag) return;
    const d = drag; drag = null; canvas.classList.remove('is-drag');
    if (d.moved < 6 && performance.now() - d.t < 350) {
      const i = pick(e.clientX, e.clientY);
      go(i >= 0 ? Math.round(nearest(i)) : Math.round(state.pos), 1.6);
      return;
    }
    const v = performance.now() - d.lt > 90 ? 0 : d.v;
    go(Math.round(state.pos + v * 0.35), 1.1, outCubic);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d || n < 2) return;
    e.preventDefault(); state.pinned = true;
    go(Math.round(tween ? tween.to : state.pos) + d, 1.6);
  });
  new IntersectionObserver(([en]) => { state.running = en.isIntersecting; }).observe(canvas);

  const HOLD = 2.8, clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!state.running) return;
    state.t += dt;

    // rest, then one step on; once someone has chosen, it stays where they put it
    if (tween) {
      tween.t += dt;
      const x = Math.min(1, tween.t / tween.dur);
      state.pos = tween.from + (tween.to - tween.from) * tween.fn(x);
      if (x >= 1) { tween = null; state.held = 0; }
    } else if (!drag && n > 1 && !state.pinned) {
      state.held += dt;
      if (state.held > HOLD && state.t > 1.6) go(Math.round(state.pos) + 1);
    }
    const front = mod(Math.round(state.pos));
    if (front !== state.front) { state.front = front; onFront(front); }

    pieces.forEach((p, i) => {
      const phi = (i - state.pos) * TAU_N - OFF;
      const near = (Math.cos(phi) + 1) / 2; // 1 in front, 0 at the back
      p.holder.position.set(RX * Math.sin(phi), 0, RZ * Math.cos(phi) - RZ * 0.25);
      // each piece turns once on itself for every step the carousel takes, and rests at a three-quarter view
      p.yaw.rotation.y = -0.62 + 0.5 * Math.sin(phi) - TAU * (state.pos - start);
      const g = outCubic(Math.max(0, Math.min(1, (state.t - i * 0.12) / 1.3)));
      p.holder.scale.setScalar(p.ratio * (0.88 + 0.16 * near) * (0.6 + 0.4 * g));
      p.holder.visible = g > 0.001;
    });
    canvas.style.opacity = String(Math.min(1, state.t / 0.6));

    // a new finish runs into the old one rather than snapping
    const kc = 1 - Math.exp(-dt * 6);
    [...own, ...own.map((m) => mirrors.get(m)).filter(Boolean)].forEach((m) => { m.color.lerp(target.color, kc); m.sheenColor.lerp(target.sheen, kc); m.roughness += (target.roughness - m.roughness) * kc; });
    floorMat.uniforms.causticTone.value.lerp(target.glow, kc);
    draw(outCubic(Math.min(1, state.t / 1.6)));
  })();

  return {
    // bring a size to the front; a person's choice stops the carousel there
    select(i) { if (n < 2) return; state.pinned = true; if (i !== mod(Math.round(tween ? tween.to : state.pos))) go(Math.round(nearest(i)), 1.8); },
    recolour(key) { const f = FINISHES[key]; if (f) { target.color.set(f.color); target.sheen.set(f.color).lerp(white, 0.5); target.glow.copy(caustic(f.color)); target.roughness = f.roughness; } },
  };
}
