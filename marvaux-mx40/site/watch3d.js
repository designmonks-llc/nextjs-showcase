/* Marvaux MX 40 — a procedural luxury chronograph in three.js r128.
   Units: 1 = 10 mm. Dial faces +Z, 12 o'clock is +Y. Parts are grouped so the watch can be taken apart along its axis. */
window.Watch3D = (function () {
  "use strict";
  const T = window.THREE;
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const TAU = Math.PI * 2;

  /* ---------------------------------------------------------------- helpers */
  function tex(w, h, draw, srgb) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); if (srgb !== false) t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  const lathe = (pts, seg) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg || 160); g.rotateX(Math.PI / 2); return g; };
  function mesh(g, m, parent, x, y, z) { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(o); return o; }
  function rrect(w, h, r) {
    const s = new T.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y);
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
  }
  function slab(w, h, d, bevel, r) { // rounded block centred on origin, thickness along Z
    const g = new T.ExtrudeGeometry(rrect(w - bevel * 2, h - bevel * 2, r || bevel), { depth: Math.max(.001, d - bevel * 2), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(d - bevel * 2) / 2); return g;
  }

  /* --------------------------------------------------------------- textures */
  const brushed = tex(512, 512, (x, w, h) => { // fine linear brushing, used as roughness map
    x.fillStyle = "#808080"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 90 + Math.random() * 90 | 0; x.fillStyle = "rgba(" + v + "," + v + "," + v + ",.35)"; x.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 260, 1); }
  }, false);
  brushed.wrapS = brushed.wrapT = T.RepeatWrapping; brushed.repeat.set(3, 3);
  const perlage = tex(1024, 1024, (x, w) => { // circular graining on the main plate
    x.fillStyle = "#9a9ea3"; x.fillRect(0, 0, w, w);
    for (let gy = 0; gy < 22; gy++) for (let gx = 0; gx < 22; gx++) {
      const cx = gx * 48 + (gy % 2) * 24, cy = gy * 48, g = x.createRadialGradient(cx, cy, 2, cx, cy, 34);
      g.addColorStop(0, "#b9bdc2"); g.addColorStop(.6, "#8d9196"); g.addColorStop(1, "#a4a8ad"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 34, 0, TAU); x.fill();
    }
  });
  const cotes = tex(1024, 1024, (x, w) => { // Côtes de Genève stripes
    x.fillStyle = "#b8bcc1"; x.fillRect(0, 0, w, w);
    for (let i = -4; i < 14; i++) { const g = x.createLinearGradient(0, i * 96, 0, i * 96 + 96); g.addColorStop(0, "#d7dadd"); g.addColorStop(.5, "#9ea2a7"); g.addColorStop(1, "#d3d6d9"); x.save(); x.translate(w / 2, w / 2); x.rotate(-.5); x.translate(-w / 2, -w / 2); x.fillStyle = g; x.fillRect(-300, i * 96, w + 600, 96); x.restore(); }
  });
  const grain = tex(512, 512, (x, w) => { x.fillStyle = "#808080"; x.fillRect(0, 0, w, w); for (let i = 0; i < 26000; i++) { const v = Math.random() * 255 | 0; x.fillStyle = "rgba(" + v + "," + v + "," + v + ",.25)"; x.beginPath(); x.arc(Math.random() * w, Math.random() * w, .6 + Math.random() * 1.6, 0, TAU); x.fill(); } }, false);
  grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(6, 6);

  /* --------------------------------------------------------------- the dial */
  const DIALS = {
    silver: { base: [196, 199, 200], ink: "#1c1e21", sub: [178, 182, 184], hi: .34 },
    blue: { base: [33, 64, 108], ink: "#eef2f7", sub: [25, 50, 86], hi: .34 },
    slate: { base: [74, 83, 87], ink: "#f0f2f2", sub: [60, 68, 72], hi: .3 },
    chocolate: { base: [80, 49, 35], ink: "#f2e7da", sub: [64, 39, 28], hi: .32 }
  };
  const dialCache = {};
  function dialTexture(name) {
    if (dialCache[name]) return dialCache[name];
    const D = DIALS[name], S = 2048, C = S / 2, R = S / 2, rgb = (c, k) => "rgb(" + c.map(v => Math.max(0, Math.min(255, v * k | 0))).join(",") + ")";
    const t = tex(S, S, (x) => {
      // sunray: hundreds of thin wedges whose brightness follows a two-lobed highlight
      for (let i = 0; i < 1440; i++) {
        const a0 = i / 1440 * TAU, a1 = (i + 1.2) / 1440 * TAU, lobe = Math.pow(Math.abs(Math.cos(a0 + .7)), 6), k = .86 + D.hi * lobe + (Math.random() - .5) * .05;
        x.fillStyle = rgb(D.base, k); x.beginPath(); x.moveTo(C, C); x.arc(C, C, R, a0, a1); x.closePath(); x.fill();
      }
      const v = x.createRadialGradient(C, C, R * .2, C, C, R); v.addColorStop(0, "rgba(255,255,255,.06)"); v.addColorStop(.85, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.28)"); x.fillStyle = v; x.fillRect(0, 0, S, S);
      x.strokeStyle = D.ink; x.fillStyle = D.ink;
      // minute track
      x.lineWidth = 3; x.globalAlpha = .75; x.beginPath(); x.arc(C, C, R * .955, 0, TAU); x.stroke(); x.beginPath(); x.arc(C, C, R * .905, 0, TAU); x.stroke();
      for (let i = 0; i < 300; i++) { const a = i / 300 * TAU, big = i % 25 === 0, mid = i % 5 === 0; x.lineWidth = big ? 6 : mid ? 4 : 2; x.beginPath(); x.moveTo(C + Math.sin(a) * R * .905, C - Math.cos(a) * R * .905); x.lineTo(C + Math.sin(a) * R * (big || mid ? .955 : .93), C - Math.cos(a) * R * (big || mid ? .955 : .93)); x.stroke(); }
      x.globalAlpha = 1;
      // sub-dials at 3 and 9 with azurage
      [-1, 1].forEach(sd => {
        const cx = C + sd * R * .44, cy = C, r = R * .24;
        x.fillStyle = rgb(D.sub, 1); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
        x.strokeStyle = D.ink; x.globalAlpha = .13; x.lineWidth = 2; for (let k = 6; k < r; k += 9) { x.beginPath(); x.arc(cx, cy, k, 0, TAU); x.stroke(); }
        x.globalAlpha = .85; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; x.lineWidth = big ? 4 : 2; x.beginPath(); x.moveTo(cx + Math.sin(a) * r * (big ? .78 : .85), cy - Math.cos(a) * r * (big ? .78 : .85)); x.lineTo(cx + Math.sin(a) * r * .95, cy - Math.cos(a) * r * .95); x.stroke(); }
        x.globalAlpha = 1; x.fillStyle = D.ink; x.font = "500 40px Jost, Futura, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
        (sd < 0 ? ["60", "20", "40"] : ["30", "10", "20"]).forEach((n, i) => { const a = i / 3 * TAU; x.fillText(n, cx + Math.sin(a) * r * .58, cy - Math.cos(a) * r * .58); });
      });
      // lettering
      x.fillStyle = D.ink; x.textAlign = "center"; x.textBaseline = "middle";
      x.font = "500 76px Jost, Futura, sans-serif"; spaced(x, "MARVAUX", C, C - R * .5, 20);
      x.font = "400 30px Jost, Futura, sans-serif"; spaced(x, "VALLÉE DE JOUX", C, C - R * .41, 9);
      x.font = "400 32px Jost, Futura, sans-serif"; spaced(x, "AUTOMATIQUE", C, C + R * .33, 8);
      x.font = "500 26px Jost, Futura, sans-serif"; x.globalAlpha = .8; spaced(x, "SWISS MADE", C, C + R * .875, 7); x.globalAlpha = 1;
      // date window at 6
      const dw = R * .13, dh = R * .095, dy = C + R * .57; x.fillStyle = "#f6f4ef"; x.fillRect(C - dw / 2, dy - dh / 2, dw, dh);
      x.fillStyle = "#16171a"; x.font = "500 76px Jost, Futura, sans-serif"; x.fillText(String(new Date().getDate()), C, dy + 3);
    });
    return (dialCache[name] = t);
  }
  function spaced(x, s, cx, cy, gap) { const w = [...s].reduce((n, ch) => n + x.measureText(ch).width + gap, -gap); let p = cx - w / 2; x.textAlign = "left"; for (const ch of s) { x.fillText(ch, p, cy); p += x.measureText(ch).width + gap; } x.textAlign = "center"; }

  /* ------------------------------------------------------------- materials */
  const METALS = {
    steel: { pol: "#cdd1d5", bru: "#b9bdc2", rp: .1, rb: .32 },
    titanium: { pol: "#a9a8a6", bru: "#96958f", rp: .2, rb: .42 },
    rose: { pol: "#f0bda2", bru: "#e4ad92", rp: .12, rb: .3 }
  };
  const M = {
    pol: new T.MeshStandardMaterial({ metalness: 1, roughness: .1, envMapIntensity: 1.25 }),
    bru: new T.MeshStandardMaterial({ metalness: 1, roughness: .32, roughnessMap: brushed, envMapIntensity: 1.1 }),
    bPol: new T.MeshStandardMaterial({ metalness: 1, roughness: .1, envMapIntensity: 1.25 }),
    bBru: new T.MeshStandardMaterial({ metalness: 1, roughness: .32, roughnessMap: brushed, envMapIntensity: 1.1 }),
    dial: new T.MeshStandardMaterial({ metalness: .35, roughness: .36, envMapIntensity: .9 }),
    lume: new T.MeshStandardMaterial({ color: lin("#f2efe6"), roughness: .55, emissive: lin("#8fd3b0"), emissiveIntensity: 0 }),
    whiteGold: new T.MeshStandardMaterial({ color: lin("#e4e6e8"), metalness: 1, roughness: .08, envMapIntensity: 1.4 }),
    glass: new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transparent: true, opacity: .12, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 2.2, depthWrite: false }),
    plate: new T.MeshStandardMaterial({ map: perlage, metalness: .85, roughness: .4, envMapIntensity: .9 }),
    bridge: new T.MeshStandardMaterial({ map: cotes, metalness: .9, roughness: .28, envMapIntensity: 1 }),
    gold: new T.MeshStandardMaterial({ color: lin("#e6b886"), metalness: 1, roughness: .2, envMapIntensity: 1.2 }),
    ruby: new T.MeshPhysicalMaterial({ color: lin("#a3122a"), metalness: 0, roughness: .08, clearcoat: 1, envMapIntensity: 1.6 }),
    blued: new T.MeshStandardMaterial({ color: lin("#1d3b8f"), metalness: 1, roughness: .2, envMapIntensity: 1.3 }),
    dark: new T.MeshStandardMaterial({ color: lin("#2a2c30"), metalness: .7, roughness: .45 }),
    leather: new T.MeshStandardMaterial({ color: lin("#1b1716"), roughness: .62, bumpMap: grain, bumpScale: .012, envMapIntensity: .5 }),
    cushion: new T.MeshStandardMaterial({ color: lin("#2a2623"), roughness: .92, bumpMap: grain, bumpScale: .008, envMapIntensity: .35 })
  };
  const bandMats = [M.bPol, M.bBru, M.leather];

  /* ---------------------------------------------------------- build the watch */
  const root = new T.Group(), head = new T.Group(); root.add(head);
  const P = {}; ["crystal", "bezel", "hands", "dial", "case", "movement", "back"].forEach(k => { P[k] = new T.Group(); head.add(P[k]); });

  // case middle
  mesh(lathe([[1.76, -.47], [1.94, -.47], [2.02, -.4], [2.06, -.24], [2.065, .16], [2.04, .3], [1.96, .36], [1.75, .37]]), M.bru, P.case);
  // lugs: side profile in (y,z), extruded across x
  function lug(sy, sx) {
    const s = new T.Shape(); s.moveTo(1.55, -.4); s.lineTo(2.5, -.43); s.quadraticCurveTo(2.68, -.42, 2.66, -.24); s.lineTo(2.6, .02); s.quadraticCurveTo(2.5, .26, 2.22, .28); s.lineTo(1.6, .34); s.lineTo(1.55, -.4);
    const g = new T.ExtrudeGeometry(s, { depth: .38, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4, curveSegments: 12 });
    g.applyMatrix4(new T.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); // shape x→Y, shape y→Z, extrude→X
    if (sy < 0) { g.scale(1, -1, 1); reverseWinding(g); }
    g.computeVertexNormals(); const m = mesh(g, M.pol, P.case, sx > 0 ? .98 : -1.36, 0, 0); return m;
  }
  function reverseWinding(g) { const a = g.index ? g.index.array : null; if (a) for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 2]; a[i + 2] = t; } else { const p = g.attributes.position.array, n = g.attributes.normal && g.attributes.normal.array, uv = g.attributes.uv && g.attributes.uv.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + k]; p[i + k] = p[i + 6 + k]; p[i + 6 + k] = t; } if (uv) for (let i = 0; i < uv.length; i += 6) for (let k = 0; k < 2; k++) { const t = uv[i + k]; uv[i + k] = uv[i + 4 + k]; uv[i + 4 + k] = t; } } }
  [1, -1].forEach(sy => [1, -1].forEach(sx => lug(sy, sx)));
  // crown, knurled
  (function () {
    const cr = new T.CylinderGeometry(.27, .27, .3, 96, 1, false), p = cr.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < .2) continue; const a = Math.atan2(z, x), k = (Math.floor((a + Math.PI) / TAU * 48) % 2) ? .955 : 1; p.setX(i, x * k); p.setZ(i, z * k); }
    cr.computeVertexNormals(); cr.rotateZ(Math.PI / 2); mesh(cr, M.pol, P.case, 2.27, 0, -.04);
    const tube = new T.CylinderGeometry(.15, .15, .14, 40); tube.rotateZ(Math.PI / 2); mesh(tube, M.pol, P.case, 2.08, 0, -.04);
    const cap = new T.CylinderGeometry(.2, .2, .02, 48); cap.rotateZ(Math.PI / 2); mesh(cap, M.bru, P.case, 2.43, 0, -.04);
    [-1, 1].forEach(s => { const a = s * .55, g = new T.Group(); g.rotation.z = a; P.case.add(g);
      const rod = new T.CylinderGeometry(.09, .09, .22, 32); rod.rotateZ(Math.PI / 2); mesh(rod, M.pol, g, 2.13, 0, -.04);
      const pb = new T.CylinderGeometry(.155, .155, .16, 48); pb.rotateZ(Math.PI / 2); mesh(pb, M.pol, g, 2.3, 0, -.04);
      const gd = mesh(slab(.42, .5, .4, .06, .1), M.bru, g, 2.02, 0, -.04); gd.scale.set(.6, 1, 1); });
  })();

  // bezel, rehaut
  mesh(lathe([[1.74, .36], [1.745, .45], [1.84, .545], [1.97, .535], [2.04, .45], [2.06, .36]]), M.pol, P.bezel);
  mesh(lathe([[1.62, .285], [1.745, .37]], 160), M.dark, P.bezel);
  // crystal: shallow sapphire dome
  (function () { const R = 9, th = Math.asin(1.76 / R), g = new T.SphereGeometry(R, 128, 16, 0, TAU, 0, th); g.rotateX(Math.PI / 2); const c = mesh(g, M.glass, P.crystal, 0, 0, .52 - R * Math.cos(th)); c.renderOrder = 10; })();

  // dial
  const dialDisc = mesh(new T.CircleGeometry(1.75, 128), M.dial, P.dial, 0, 0, .28);
  const IDX = new T.Group(); P.dial.add(IDX);
  const idxGeo = slab(.085, .27, .035, .013, .02);
  for (let h = 0; h < 12; h++) {
    const a = h / 12 * TAU, n = h === 0 ? 2 : 1;
    for (let k = 0; k < n; k++) { const off = n === 2 ? (k ? .075 : -.075) : 0, g = new T.Group(); g.rotation.z = -a; IDX.add(g); mesh(idxGeo, M.whiteGold, g, off, 1.36, .3); const l = mesh(new T.PlaneGeometry(.03, .14), M.lume, g, off, 1.37, .3185); }
  }
  [-1, 1].forEach(sd => { const r = mesh(new T.TorusGeometry(.42, .012, 10, 96), M.whiteGold, P.dial, sd * .77, 0, .285); });
  const frame = new T.Mesh(new T.TorusGeometry(.17, .009, 6, 4), M.whiteGold); frame.rotation.z = Math.PI / 4; frame.scale.set(1.12, .82, 1); frame.position.set(0, -.98, .285); P.dial.add(frame);

  // hands
  function dauphine(len, w, tail) {
    const s = new T.Shape(); s.moveTo(0, -tail); s.lineTo(w, len * .22); s.lineTo(0, len); s.lineTo(-w, len * .22); s.lineTo(0, -tail);
    return new T.ExtrudeGeometry(s, { depth: .006, bevelEnabled: true, bevelSize: .012, bevelThickness: .014, bevelSegments: 1 });
  }
  const H = {};
  H.hour = new T.Group(); H.hour.position.z = .33; P.hands.add(H.hour); mesh(dauphine(.95, .085, .12), M.whiteGold, H.hour); mesh(new T.PlaneGeometry(.035, .5), M.lume, H.hour, 0, .5, .03);
  H.min = new T.Group(); H.min.position.z = .37; P.hands.add(H.min); mesh(dauphine(1.42, .07, .14), M.whiteGold, H.min); mesh(new T.PlaneGeometry(.03, .82), M.lume, H.min, 0, .78, .03);
  H.chrono = new T.Group(); H.chrono.position.z = .405; P.hands.add(H.chrono);
  mesh(new T.BoxGeometry(.016, 1.62, .008), M.whiteGold, H.chrono, 0, .58, 0); mesh(new T.CylinderGeometry(.075, .075, .01, 32).rotateX(Math.PI / 2), M.whiteGold, H.chrono, 0, -.32, 0); mesh(new T.CylinderGeometry(.05, .05, .02, 32).rotateX(Math.PI / 2), M.whiteGold, H.chrono, 0, 0, .006);
  H.sub = [-1, 1].map(sd => { const g = new T.Group(); g.position.set(sd * .77, 0, .305); P.hands.add(g); mesh(new T.BoxGeometry(.022, .34, .006), M.whiteGold, g, 0, .14, 0); mesh(new T.CylinderGeometry(.03, .03, .012, 20).rotateX(Math.PI / 2), M.whiteGold, g, 0, 0, .004); return g; });

  // movement: plate, bridges, rotor, balance, jewels, screws (seen through the caseback)
  mesh(new T.CylinderGeometry(1.64, 1.64, .44, 96).rotateX(Math.PI / 2), M.dark, P.movement, 0, 0, -.22);
  const plateFace = mesh(new T.CircleGeometry(1.63, 96), M.plate, P.movement, 0, 0, -.441); plateFace.rotation.y = Math.PI;
  function bridge(pts, z, th) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 2 }); const m = mesh(g, M.bridge, P.movement, 0, 0, z); m.rotation.y = Math.PI; return m; }
  bridge([[-1.45, .55], [-.2, 1.3], [.6, 1.25], [.25, .35], [-.3, -.25], [-1.35, -.55]], -.46, .05);
  bridge([[-1.2, -.75], [-.1, -.3], [.55, -.6], [.2, -1.35], [-.75, -1.3]], -.46, .05);
  bridge([[.55, .05], [1.5, .35], [1.48, -.55], [.75, -.42]], -.46, .05);
  const bal = new T.Group(); bal.position.set(-1.0, -.1, -.5); P.movement.add(bal);
  mesh(new T.TorusGeometry(.33, .035, 10, 64), M.gold, bal); [0, 1].forEach(k => { const s = mesh(new T.BoxGeometry(.66, .03, .02), M.gold, bal); s.rotation.z = k * Math.PI / 2; });
  (function () { const pts = []; for (let i = 0; i < 160; i++) { const a = i / 160 * TAU * 5, r = .05 + i / 160 * .2; pts.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, -.02)); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 320, .004, 4), M.blued, bal); })();
  [[-1.0, -.1], [-.2, .9], [.4, .8], [-.6, -.9], [.3, -.95], [1.1, -.1], [0, 0], [-.85, .45], [.9, .2]].forEach(p => { const j = mesh(new T.SphereGeometry(.045, 16, 10), M.ruby, P.movement, p[0], p[1], -.515); j.scale.z = .5; });
  [[-1.25, .45], [.35, 1.12], [-.95, -1.1], [.4, -1.2], [1.35, .2], [1.3, -.45], [-.1, -.42]].forEach(p => { const s = mesh(new T.CylinderGeometry(.06, .06, .03, 20).rotateX(Math.PI / 2), M.blued, P.movement, p[0], p[1], -.52); mesh(new T.BoxGeometry(.1, .014, .02), M.dark, s, 0, 0, -.012); });
  const rotor = new T.Group(); rotor.position.z = -.6; P.movement.add(rotor);
  (function () {
    const s = new T.Shape(); s.absarc(0, 0, 1.5, 0, Math.PI, false); s.absarc(0, 0, .32, Math.PI, 0, true);
    const g = new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelSize: .015, bevelThickness: .012, bevelSegments: 2, curveSegments: 64 });
    const m = mesh(g, M.gold, rotor); m.rotation.y = Math.PI;
    const ins = tex(1024, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "rgba(90,55,25,.85)"; x.font = "500 64px Jost, Futura, sans-serif"; x.textAlign = "center"; spaced(x, "MARVAUX", w / 2, h * .42, 16); x.font = "400 34px Jost, Futura, sans-serif"; spaced(x, "CALIBRE M.40 · 37 JEWELS", w / 2, h * .62, 6); });
    const lab = mesh(new T.PlaneGeometry(1.9, .95), new T.MeshStandardMaterial({ map: ins, transparent: true, metalness: .6, roughness: .5, depthWrite: false }), rotor, 0, .82, -.066); lab.rotation.y = Math.PI;
    mesh(new T.CylinderGeometry(.33, .33, .06, 48).rotateX(Math.PI / 2), M.bridge, rotor, 0, 0, -.02);
  })();

  // caseback with sapphire window and engraving
  mesh(lathe([[2.0, -.47], [1.96, -.55], [1.78, -.6], [1.7, -.64], [1.3, -.655], [1.26, -.62]]), M.bru, P.back);
  (function () {
    const eng = tex(2048, 2048, (x, S) => { const C = S / 2; x.clearRect(0, 0, S, S); x.fillStyle = "rgba(40,42,46,.55)"; x.font = "500 64px Jost, Futura, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
      const txt = "MARVAUX · CALIBRE M.40 · SAPPHIRE · 100 M · Nº 0421/1000 · ", r = S * .4; let a = -Math.PI / 2; for (const ch of txt + txt.slice(0, 0)) { x.save(); x.translate(C + Math.cos(a) * r, C + Math.sin(a) * r); x.rotate(a + Math.PI / 2); x.fillText(ch, 0, 0); x.restore(); a += (x.measureText(ch).width + 9) / r; } });
    const ring = mesh(new T.RingGeometry(1.3, 1.72, 128), new T.MeshStandardMaterial({ map: eng, transparent: true, metalness: .8, roughness: .5, depthWrite: false }), P.back, 0, 0, -.658); ring.rotation.y = Math.PI;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, n = mesh(new T.BoxGeometry(.18, .06, .03), M.dark, P.back, Math.cos(a) * 1.86, Math.sin(a) * 1.86, -.6); n.rotation.z = a; }
    const win = mesh(new T.CircleGeometry(1.28, 96), M.glass, P.back, 0, 0, -.63); win.rotation.y = Math.PI; win.renderOrder = 10;
  })();

  /* ------------------------------------------------------- bracelet and strap */
  const band = new T.Group(); root.add(band);
  // the band follows a wrist: down from the lug ends, round underneath, back up (y,z pairs, one side)
  const SIDE = [[2.6, -.18], [2.98, -.72], [3.1, -1.55], [2.88, -2.55], [2.08, -3.34], [0, -3.7]];
  const path = new T.CatmullRomCurve3([...SIDE.map(p => new T.Vector3(0, p[0], p[1])), ...SIDE.slice(0, -1).reverse().map(p => new T.Vector3(0, -p[0], p[1]))], false, "centripetal");
  const L = path.getLength();
  const at = d => path.getPointAt(d / L), tangent = d => path.getTangentAt(d / L), outward = d => { const t = tangent(d); return new T.Vector3(0, -t.z, t.y).normalize(); };
  const bracelet = new T.Group(); band.add(bracelet);
  (function () {
    [1, -1].forEach(s => { mesh(slab(1.86, .62, .5, .05, .08), M.bBru, bracelet, 0, s * 2.32, -.12); mesh(slab(.62, .64, .52, .05, .08), M.bPol, bracelet, 0, s * 2.32, -.11); });
    const pitch = .232, start = .3, clasp = 1.4, rows = [];
    for (let d = start; d < L - start; d += pitch) { if (Math.abs(d - L / 2) < clasp / 2 + .05) continue; rows.push(d); }
    const oG = slab(.62, pitch * .94, .19, .045, .07), cG = slab(.5, pitch * .94, .22, .05, .1);
    const outer = new T.InstancedMesh(oG, M.bBru, rows.length * 2), center = new T.InstancedMesh(cG, M.bPol, rows.length);
    const m = new T.Matrix4(), q = new T.Quaternion(), basis = new T.Matrix4(), X = new T.Vector3(1, 0, 0), S = new T.Vector3();
    rows.forEach((d, i) => {
      const p = at(d), tg = tangent(d), n = outward(d), u = Math.min(1, Math.abs(d - L / 2) / (L / 2)), w = 1.6 + .26 * u, k = w / 1.86;
      basis.makeBasis(X, tg, n); q.setFromRotationMatrix(basis);
      [-1, 1].forEach((sx, j) => { m.compose(new T.Vector3(sx * (w / 2 - .31 * k), p.y, p.z), q, S.set(k, 1, 1)); outer.setMatrixAt(i * 2 + j, m); });
      m.compose(new T.Vector3(0, p.y + n.y * .015, p.z + n.z * .015), q, S.set(k, 1, 1)); center.setMatrixAt(i, m);
    });
    bracelet.add(outer, center);
    const cd = L / 2, cp = at(cd), cn = outward(cd); basis.makeBasis(X, tangent(cd), cn); q.setFromRotationMatrix(basis);
    const cl = mesh(slab(1.62, clasp, .2, .05, .12), M.bBru, bracelet); cl.position.copy(cp); cl.quaternion.copy(q);
    const cc = mesh(slab(.62, clasp * .92, .23, .05, .12), M.bPol, bracelet); cc.position.copy(cp).add(cn.clone().multiplyScalar(.015)); cc.quaternion.copy(q);
  })();
  const strap = new T.Group(); band.add(strap); strap.visible = false;
  (function () {
    const g = new T.ExtrudeGeometry(rrect(1.78, .19, .08), { steps: 280, extrudePath: path, bevelEnabled: false });
    mesh(g, M.leather, strap);
    const cd = L / 2, n = outward(cd), basis = new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), tangent(cd), n);
    const buckle = new T.Group(); buckle.position.copy(at(cd)).add(n.clone().multiplyScalar(.1)); buckle.quaternion.setFromRotationMatrix(basis); strap.add(buckle);
    const fr = new T.Shape(); fr.moveTo(-1.02, -.36); fr.lineTo(1.02, -.36); fr.lineTo(1.02, .36); fr.lineTo(-1.02, .36);
    const hole = new T.Path(); hole.moveTo(-.88, -.24); hole.lineTo(.88, -.24); hole.lineTo(.88, .24); hole.lineTo(-.88, .24); fr.holes.push(hole);
    mesh(new T.ExtrudeGeometry(fr, { depth: .03, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }), M.bPol, buckle);
    mesh(new T.BoxGeometry(.06, .62, .05), M.bPol, buckle, 0, 0, .04);
    [.62, -.62].forEach(dy => mesh(slab(1.92, .13, .08, .025, .04), M.leather, buckle, 0, dy, .0));
  })();

  /* --------------------------------------------------- display cushion (try-on) */
  const cushion = new T.Group(); root.add(cushion);
  (function () {
    const W = [[0, -.72], [1.6, -.78], [2.55, -1.05], [2.86, -1.65], [2.7, -2.55], [1.95, -3.2], [0, -3.48]];
    const c = new T.CatmullRomCurve3([...W.map(p => new T.Vector3(p[0], p[1], 0)), ...W.slice(1, -1).reverse().map(p => new T.Vector3(-p[0], p[1], 0))], true, "centripetal");
    const sh = new T.Shape(c.getPoints(90).map(p => new T.Vector2(p.x, p.y)));
    const g = new T.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: true, bevelSize: .3, bevelThickness: .35, bevelSegments: 8, curveSegments: 90 });
    g.applyMatrix4(new T.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); g.translate(-3, 0, 0); g.computeVertexNormals();
    mesh(g, M.cushion, cushion);
  })();
  cushion.visible = false;

  /* -------------------------------------------------------------- the scene */
  let R, scene, cam, W = 1, Hh = 1;
  const EXPLODE = { crystal: 3.3, bezel: 2.35, hands: 1.55, dial: .8, case: 0, movement: -1.35, back: -2.7 };
  let cfg = { metal: "steel", dial: "silver", strap: "bracelet", size: 40 };

  function init(canvas) {
    R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    R.setClearColor(0, 0); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    scene = new T.Scene();
    const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(studio(), .035).texture; pm.dispose();
    cam = new T.PerspectiveCamera(28, 1, .5, 120); cam.position.set(0, 0, 30); cam.lookAt(0, 0, 0);
    const key = new T.DirectionalLight(0xffffff, 1.2); key.position.set(-6, 9, 10); scene.add(key);
    const rim = new T.DirectionalLight(0xdfe8ff, .6); rim.position.set(8, -2, -6); scene.add(rim);
    scene.add(new T.HemisphereLight(0xffffff, 0x8a8d92, .35));
    scene.add(root); setConfig(cfg); return api;
  }
  // a photographer's studio: big softboxes, black flags, so polished steel gets crisp light and dark edges
  function studio() {
    const s = new T.Scene(), box = new T.Mesh(new T.BoxGeometry(40, 40, 40), new T.MeshBasicMaterial({ color: lin("#7b7e83"), side: T.BackSide })); s.add(box);
    const panel = (w, h, c, k, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    panel(14, 6, 0xffffff, 6, 0, 16, 6); panel(5, 14, 0xffffff, 4, -16, 2, 6); panel(5, 14, 0xfff4ea, 3, 16, 4, 2); panel(16, 3, 0xffffff, 2.4, 0, -6, 17);
    panel(7, 15, 0x050506, 1, 13, -5, 11); panel(8, 15, 0x050506, 1, -14, -7, -6); panel(30, 6, 0x101012, 1, 0, -17, 0);
    return s;
  }

  function setConfig(c) {
    cfg = Object.assign({}, cfg, c);
    const m = METALS[cfg.metal];
    [M.pol, M.bPol].forEach(x => { x.color.copy(lin(m.pol)); x.roughness = m.rp; });
    [M.bru, M.bBru].forEach(x => { x.color.copy(lin(m.bru)); x.roughness = m.rb; });
    M.whiteGold.color.copy(lin(cfg.metal === "rose" ? "#f2c7ae" : "#e6e8ea"));
    M.dial.map = dialTexture(cfg.dial); M.dial.needsUpdate = true;
    M.dial.metalness = cfg.dial === "silver" ? .45 : .3;
    const leather = cfg.strap === "tan" ? "#7a4a2a" : "#1b1716";
    M.leather.color.copy(lin(leather));
    bracelet.visible = cfg.strap === "bracelet"; strap.visible = cfg.strap !== "bracelet";
    return cfg;
  }
  function redrawDials() { Object.keys(dialCache).forEach(k => { dialCache[k].dispose(); delete dialCache[k]; }); M.dial.map = dialTexture(cfg.dial); M.dial.needsUpdate = true; }

  function resize(w, h, dpr) { W = w; Hh = h; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  // half the visible height and width at the watch's depth
  function half() { const hh = Math.tan(cam.fov * Math.PI / 360) * cam.position.z; return { h: hh, w: hh * cam.aspect }; }

  const v3 = new T.Vector3(), time = { last: performance.now() };
  // pose: x,y in half-viewport units, rx/ry/rz radians, s scale, ex explode 0..1, band 0..1 opacity, cush 0..1
  function render(pose, opts) {
    const now = performance.now(), dt = Math.min(.1, (now - time.last) / 1000); time.last = now;
    const hv = half(), fit = Math.min(hv.h * 2 / 6.6, hv.w * 2 / 6.2);
    root.position.set(pose.x * hv.w, pose.y * hv.h, 0);
    root.rotation.set(pose.rx, pose.ry, pose.rz, "YXZ");
    root.scale.setScalar(fit * pose.s * (cfg.size / 40));
    const exm = (opts && opts.exMul) || 1; for (const k in EXPLODE) P[k].position.z = EXPLODE[k] * pose.ex * exm;
    // the bracelet slides away and fades while the head is opened
    const bo = Math.max(0, Math.min(1, pose.band));
    band.visible = bo > .01; band.position.z = -(1 - bo) * 2.5;
    bandMats.forEach(m => { const tr = bo < .999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = bo; });
    cushion.visible = pose.cush > .01; const wk = (opts && opts.wrist) || 1; cushion.scale.set(1, wk, wk); cushion.position.set(0, 0, -(1 - pose.cush) * 6 - (wk - 1) * .72);
    // the time, live, and a working movement
    const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, live = opts && opts.live, mi = live ? d.getMinutes() + s / 60 : 10 + 9 / 60 * 0, h = live ? (d.getHours() % 12) + mi / 60 : 10 + 10 / 60; if (!live) { H.hour.rotation.z = -h / 12 * TAU; H.min.rotation.z = -10 / 60 * TAU; }
    if (live) { H.hour.rotation.z = -h / 12 * TAU; H.min.rotation.z = -mi / 60 * TAU; } H.sub[0].rotation.z = -Math.floor(s * 8) / 8 / 60 * TAU; H.sub[1].rotation.z = -(mi % 30) / 30 * TAU;
    H.chrono.rotation.z = opts && opts.chrono != null ? -opts.chrono * TAU : 0;
    bal.rotation.z = Math.sin(now / 1000 * TAU * 4) * 1.6;
    rotor.rotation.z += dt * (.35 + (opts && opts.spin || 0));
    M.lume.emissiveIntensity = (opts && opts.lume) || 0;
    R.render(scene, cam);
  }
  function screen(partKey, out) { // projected screen position of a part (for labels)
    const o = P[partKey]; o.getWorldPosition(v3); v3.project(cam); out.x = (v3.x * .5 + .5) * W; out.y = (-v3.y * .5 + .5) * Hh; return out;
  }
  function radius() { return 2.06 * root.scale.x / half().h * Hh / 2; }
  const api = { radius, init, render, resize, setConfig, screen, redrawDials, get cfg() { return cfg; }, DIALS, METALS };
  return api;
})();
