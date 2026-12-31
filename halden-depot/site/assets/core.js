/* HALDEN — shared store core: catalogue data, bag, 3D product models, plate renderer, header + bag drawer */
window.H = (function () {
  "use strict";
  const T = window.THREE;
  const $ = (s, r) => (r || document).querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const money = n => "$" + Number(n).toLocaleString("en-US");

  /* ------------------------------------------------------------------ data */
  const CATS = [
    { id: "shirts", name: "Shirts", bay: "01", vol: "Volume I", zone: "The floor", line: "Oxford and poplin shirts, cut once and washed twice.", hero: "HD-S101", scale: 3.1, flat: true },
    { id: "tshirts", name: "T-Shirts", bay: "02", vol: "Volume II", zone: "Aisle C", line: "Heavy loopback cotton tees that hold their shape.", hero: "HD-T201", scale: 3.0, flat: true },
    { id: "pants", name: "Pants", bay: "03", vol: "Volume III", zone: "The bench", line: "Selvedge denim and pressed twill, hemmed at the bench.", hero: "HD-P301", scale: 2.8, flat: true },
    { id: "shoes", name: "Shoes", bay: "04", vol: "Volume IV", zone: "Cross dock", line: "Runners built on one last and made to be worn hard.", hero: "HD-F401", scale: 3.0 },
    { id: "hats", name: "Hats", bay: "05", vol: "Volume V", zone: "The cage", line: "Felt and canvas, blocked and stitched by hand.", hero: "HD-H501", scale: 3.2 },
    { id: "bags", name: "Bags", bay: "06", vol: "Volume VI", zone: "Packing line", line: "Carry pieces in bridle leather with solid fittings.", hero: "HD-B601", scale: 2.25 },
    { id: "watches", name: "Watches", bay: "07", vol: "Volume VII", zone: "The vault", line: "Chronographs kept under lock until you ask.", hero: "HD-W701", scale: 9.5 }
  ];
  const AP = ["XS", "S", "M", "L", "XL"], WA = ["28", "30", "32", "34", "36", "38"], FT = ["39", "40", "41", "42", "43", "44", "45", "46"], HT = ["S", "M", "L"], ONE = ["One size"];
  const P = (sku, cat, name, colour, price, kind, o, sizes, note, spec) => ({ sku, cat, name, colour, price, kind, o, sizes, note, spec });
  const mk = (pre, cat, kind, sizes, spec) => (n, name, colour, price, o, note) => P(pre + n, cat, name, colour, price, kind, o, sizes, note, spec);
  const sh = mk("HD-S10", "shirts", "shirt", AP, ["Two-ply cotton oxford", "Mother-of-pearl buttons", "Single-needle seams"]);
  const te = mk("HD-T20", "tshirts", "tee", AP, ["Loopback cotton, 280 g", "Bound neck that keeps its shape", "Garment washed"]);
  const pa = mk("HD-P30", "pants", "pants", WA, ["Japanese selvedge or pressed twill", "Hemmed to length at the bench", "Bar-tacked pockets"]);
  const fo = mk("HD-F40", "shoes", "shoe", FT, ["Leather and knit upper", "Rubber cup sole", "Leather lined"]);
  const ha = mk("HD-H50", "hats", "hat", HT, ["Blocked by hand", "Cotton sweatband", "Packed in a hat box"]);
  const ba = mk("HD-B60", "bags", "bag", ONE, ["Bridle leather", "Solid metal fittings", "Fits a 14-inch laptop"]);
  const wa = mk("HD-W70", "watches", "watch", ONE, ["Chronograph, 100 m", "Sapphire crystal", "Carbon-weave strap"]);
  const run = (variant, tint, col, sole) => ({ variant, tint, col, sole, style: "run", finish: "calf", lace: 0xefe9dd });
  const wt = (variant, tint, metal, dial, mark, strap) => ({ variant, tint, metal, dial, mark, strap });
  const PRODUCTS = [
    sh(1, "Clerk Oxford Shirt", "White", 180, { col: 0xf1eee6 }, "A button-down oxford in heavy two-ply cotton that softens every wash."),
    sh(2, "Clerk Oxford Shirt", "Sky", 180, { col: 0xa9c3dc }, "The oxford in a pale washed blue."),
    sh(3, "Clerk Oxford Shirt", "Sage", 180, { col: 0x9aa58c }, "A dusty green that sits well under a dark jacket."),
    sh(4, "Night Poplin Shirt", "Ink", 210, { col: 0x1d2433 }, "Crisp poplin in a blue so dark it passes for black."),
    sh(5, "Night Poplin Shirt", "Sand", 210, { col: 0xcbb994 }, "Poplin in a warm sand with tonal buttons."),
    sh(6, "Night Poplin Shirt", "Charcoal", 210, { col: 0x3a3a3d }, "Charcoal poplin for after dark."),
    te(1, "Loopback Tee", "Bone", 85, { col: 0xe6dfd0 }, "A heavy loopback tee with a bound neck, cut boxy."),
    te(2, "Loopback Tee", "Black", 85, { col: 0x151517 }, "The tee in a deep overdyed black."),
    te(3, "Loopback Tee", "Amber", 85, { col: 0xd9912e }, "The depot's own amber, garment dyed."),
    te(4, "Loopback Tee", "Moss", 85, { col: 0x4a5540 }, "A dry military green."),
    te(5, "Loopback Tee", "Slate", 85, { col: 0x5d6670 }, "Cool grey with a slightly faded hand."),
    te(6, "Loopback Tee", "Oxblood", 85, { col: 0x5a1a1c }, "A deep red that fades slowly at the seams."),
    pa(1, "Selvedge Jean", "Raw indigo", 240, { col: 0x1c2740, style: "denim" }, "Unwashed 14 oz selvedge that wears in to its owner."),
    pa(2, "Selvedge Jean", "Washed", 240, { col: 0x51688a, style: "denim" }, "The same denim after a long stone wash."),
    pa(3, "Selvedge Jean", "Black", 240, { col: 0x18181a, style: "denim" }, "Black warp and black weft, so it stays black."),
    pa(4, "Press Trouser", "Stone", 260, { col: 0xb8ac96, style: "twill" }, "A pleated twill trouser with a permanent crease."),
    pa(5, "Press Trouser", "Olive", 260, { col: 0x4b4f38, style: "twill" }, "Olive twill with horn buttons."),
    pa(6, "Press Trouser", "Charcoal", 260, { col: 0x38383b, style: "twill" }, "Charcoal twill for the office and after."),
    fo(1, "Dock Runner", "Midnight", 320, run(0, 0xffffff, 0x1a2233, 0xe8e2d6), "A knit and leather runner in deep navy."),
    fo(2, "Dock Runner", "Beach", 320, run(1, 0xffffff, 0xe4dccb, 0xb98a54), "Sand and coral, for dry days."),
    fo(3, "Dock Runner", "Street", 320, run(2, 0xffffff, 0x596069, 0xe8e2d6), "Black and white with a red hit."),
    fo(4, "Dock Runner", "Ember", 340, run(1, 0xffb27a, 0xd9912e, 0x2a1c12), "The beach runner overdyed in amber."),
    fo(5, "Dock Runner", "Ice", 340, run(2, 0xb9d2ff, 0x9fb4d0, 0xe8e2d6), "A cold blue wash over the street colourway."),
    fo(6, "Dock Runner", "Moss", 340, run(0, 0xc8dca0, 0x4a5540, 0xe8e2d6), "Midnight overdyed green."),
    ha(1, "Blocked Felt Hat", "Camel", 160, { col: 0xa67c4e, band: 0x2a1c12, style: "brim" }, "A flat-brimmed wool felt hat with a grosgrain band."),
    ha(2, "Blocked Felt Hat", "Charcoal", 160, { col: 0x2a2a2d, band: 0x0c0c0d, style: "brim" }, "The felt hat in charcoal with a black band."),
    ha(3, "Blocked Felt Hat", "Bone", 160, { col: 0xd9d0bf, band: 0x6e4a2a, style: "brim" }, "Bone felt with a tobacco band."),
    ha(4, "Canvas Bucket Hat", "Sand", 95, { col: 0xc7b48e, style: "bucket" }, "A stitched-brim bucket in washed canvas."),
    ha(5, "Canvas Bucket Hat", "Black", 95, { col: 0x161618, style: "bucket" }, "The bucket in black canvas."),
    ha(6, "Canvas Bucket Hat", "Moss", 95, { col: 0x4a5540, style: "bucket" }, "Moss canvas, for the rain."),
    ba(1, "Manifest Tote", "Black", 740, { col: 0x121214, metal: 0xd9a84e }, "A structured top-handle bag in bridle leather with solid brass hardware."),
    ba(2, "Manifest Tote", "Cognac", 740, { col: 0x8a4b22, metal: 0xd9a84e }, "The tote in a warm cognac that darkens with handling."),
    ba(3, "Manifest Tote", "Bone", 760, { col: 0xd9d0bf, metal: 0xb9bcc2 }, "Bone leather with brushed steel fittings."),
    ba(4, "Manifest Tote", "Oxblood", 760, { col: 0x4a1215, metal: 0xd9a84e }, "Deep red bridle leather with brass, glazed by hand."),
    ba(5, "Manifest Tote", "Forest", 760, { col: 0x1f3326, metal: 0xd9a84e }, "Bottle-green leather that looks black in the dark."),
    ba(6, "Manifest Tote", "Slate", 760, { col: 0x4a5058, metal: 0xb9bcc2 }, "Cool grey leather with steel fittings."),
    wa(1, "Nightwatch Chrono", "White", 1450, wt(0, 0xffffff, 0xc9ccd2, "#e9e2d2", "#15130f", 0xe8e2d6), "A 44 mm chronograph in white with a carbon-weave strap."),
    wa(2, "Nightwatch Chrono", "Midnight gold", 1650, wt(1, 0xffffff, 0xd9a84e, "#0c0c0d", "#e9a23b", 0x151517), "Black case and strap with gold details."),
    wa(3, "Nightwatch Chrono", "Green", 1450, wt(2, 0xffffff, 0x1b1b1e, "#12301f", "#efe9dd", 0x1f3326), "Deep green accents on a black case."),
    wa(4, "Nightwatch Chrono", "Red", 1450, wt(3, 0xffffff, 0x1b1b1e, "#3a0d10", "#efe9dd", 0x4a1215), "Black with red bezel markings and strap."),
    wa(5, "Nightwatch Chrono", "Amber", 1550, wt(1, 0xffc070, 0xd9a84e, "#e9a23b", "#141414", 0x4a2a14), "The gold edition warmed to the depot's amber."),
    wa(6, "Nightwatch Chrono", "Ice", 1550, wt(0, 0xb4cdf5, 0xc9ccd2, "#17233f", "#efe9dd", 0x17233f), "White washed in a cold steel blue.")
  ];
  const bySku = s => PRODUCTS.find(p => p.sku === s);
  const inCat = c => PRODUCTS.filter(p => p.cat === c);

  /* ------------------------------------------------------------------- bag */
  const KEY = "halden:bag";
  let mem = null;
  function load() {
    if (mem) return mem;
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (!raw) { try { const w = JSON.parse(window.name || "{}"); if (w && w[KEY]) raw = JSON.stringify(w[KEY]); } catch (e) {} }
    try { mem = JSON.parse(raw || "[]"); } catch (e) { mem = []; }
    if (!Array.isArray(mem)) mem = [];
    mem = mem.filter(l => l && bySku(l.sku) && l.qty > 0);
    return mem;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {}
    try { let w = {}; try { w = JSON.parse(window.name || "{}") || {}; } catch (e) {} w[KEY] = mem; window.name = JSON.stringify(w); } catch (e) {}
    document.dispatchEvent(new CustomEvent("bag"));
  }
  const bag = {
    lines: () => load().slice(),
    count: () => load().reduce((n, l) => n + l.qty, 0),
    subtotal: () => load().reduce((n, l) => n + l.qty * bySku(l.sku).price, 0),
    add(sku, size, qty) { load(); const l = mem.find(x => x.sku === sku && x.size === size); if (l) l.qty = Math.min(9, l.qty + (qty || 1)); else mem.push({ sku, size, qty: qty || 1 }); save(); },
    set(sku, size, qty) { load(); const l = mem.find(x => x.sku === sku && x.size === size); if (!l) return; l.qty = Math.max(0, Math.min(9, qty)); mem = mem.filter(x => x.qty > 0); save(); },
    clear() { mem = []; save(); }
  };

  /* -------------------------------------------------------------- textures */
  const tex = {};
  function canvasTex(key, size, draw, repeat) {
    if (tex[key]) return tex[key];
    const c = document.createElement("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (repeat) t.repeat.set(repeat, repeat); t.anisotropy = 8;
    return (tex[key] = t);
  }
  const noiseTex = (key, size, base, amt, dot, repeat) => canvasTex(key, size, (x, s) => {
    x.fillStyle = base; x.fillRect(0, 0, s, s);
    for (let i = 0; i < s * s * amt; i++) { const v = Math.random() * 255 | 0; x.fillStyle = "rgba(" + v + "," + v + "," + v + "," + (.08 + Math.random() * .22) + ")"; x.fillRect(Math.random() * s, Math.random() * s, dot * (.5 + Math.random()), dot * (.5 + Math.random())); }
  }, repeat);
  const weave = () => canvasTex("weave", 256, (x, s) => {
    x.fillStyle = "#808080"; x.fillRect(0, 0, s, s);
    for (let i = 0; i < s; i += 4) { x.fillStyle = "rgba(255,255,255," + (.06 + Math.random() * .08) + ")"; x.fillRect(i, 0, 2, s); x.fillStyle = "rgba(0,0,0," + (.06 + Math.random() * .1) + ")"; x.fillRect(0, i, s, 2); }
    for (let i = 0; i < 6000; i++) { x.fillStyle = Math.random() < .5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.09)"; x.fillRect(Math.random() * s, Math.random() * s, 1.5, 1.5); }
  }, 14);
  const grain = () => noiseTex("grain", 256, "#808080", .35, 2.2, 6);
  const suedeT = () => noiseTex("suede", 256, "#808080", .9, 1.2, 8);

  /* ------------------------------------------------------------- materials */
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const M = {
    wool: c => new T.MeshStandardMaterial({ color: lin(c), roughness: .96, metalness: 0, bumpMap: weave(), bumpScale: .0025, side: T.DoubleSide }),
    leather: c => new T.MeshPhysicalMaterial({ color: lin(c), roughness: .42, metalness: 0, clearcoat: .45, clearcoatRoughness: .35, bumpMap: grain(), bumpScale: .0012, side: T.DoubleSide }),
    suede: c => new T.MeshStandardMaterial({ color: lin(c), roughness: 1, metalness: 0, bumpMap: suedeT(), bumpScale: .0016, side: T.DoubleSide }),
    rubber: c => new T.MeshStandardMaterial({ color: lin(c), roughness: .78, metalness: 0 }),
    metal: (c, r) => new T.MeshStandardMaterial({ color: lin(c), roughness: r === undefined ? .22 : r, metalness: 1 }),
    matte: (c, r) => new T.MeshStandardMaterial({ color: lin(c), roughness: r === undefined ? .8 : r, metalness: 0 })
  };
  const mesh = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; return o; };
  const latheOf = (pts, seg) => new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))).getPoints(56), seg || 96);
  const tube = (pts, r, seg, rs) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), seg || 32, r, rs || 14);

  /* ------------------------------------------------------ folded garments */
  const shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex();
  function slab(w, d, h, r) {
    const s = new T.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    const b = Math.min(.009, h * .35), g = new T.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g;
  }
  function buildShirt(o, stack) {
    const g = new T.Group(), cloth = M.wool(o.col), W = .25, D = .33, Hh = .034;
    for (let i = 0; i < (stack ? 2 : 0); i++) { const u = mesh(slab(W + .004, D + .004, Hh, .02), M.wool(shade(o.col, i ? .55 : .78)), (i ? .006 : -.005), i * Hh, 0); u.rotation.y = i ? .03 : -.04; g.add(u); }
    const top = new T.Group(); top.position.y = (stack ? 2 : 0) * Hh; g.add(top);
    top.add(mesh(slab(W, D, Hh, .02), cloth));
    const y = Hh + .001, zc = -D / 2 + .062, edge = M.wool(shade(o.col, .88)), pearl = M.matte(0xf4f0e6, .25);
    top.add(mesh(new T.BoxGeometry(.03, .004, D * .7), edge, 0, y, zc + D * .36));                               // placket
    for (let i = 0; i < 4; i++) { const b = mesh(new T.CylinderGeometry(.0052, .0052, .003, 16), pearl, 0, y + .003, zc + .045 + i * .058); top.add(b); }
    [-1, 1].forEach(sd => { const sp = new T.Shape(); sp.moveTo(0, 0); sp.lineTo(sd * .03, .012); sp.lineTo(sd * .082, -.012); sp.lineTo(sd * .07, .05); sp.quadraticCurveTo(sd * .05, .072, sd * .012, .064); sp.lineTo(0, .03);
      const lg = new T.ExtrudeGeometry(sp, { depth: .006, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }); lg.rotateX(-Math.PI / 2); const l = mesh(lg, cloth, 0, y + .002, zc + .012); l.rotation.z = -sd * .1; top.add(l); });
    const band = mesh(new T.TorusGeometry(.04, .011, 10, 30, Math.PI), cloth, 0, y + .004, zc - .03); band.rotation.x = -Math.PI / 2; band.scale.set(1, .8, 1.3); top.add(band);
    top.add(mesh(new T.BoxGeometry(.03, .002, .012), M.matte(0x0c0c0d, .8), 0, y + .004, zc - .038));
    const cuff = mesh(new T.BoxGeometry(.105, .008, .04), edge, .045, y + .002, D / 2 - .05); cuff.rotation.y = .18; top.add(cuff);
    top.add(mesh(new T.CylinderGeometry(.0052, .0052, .003, 16), pearl, .08, y + .007, D / 2 - .058));
    return g;
  }
  function buildTee(o, stack) {
    const g = new T.Group(), W = .27, D = .3, Hh = .03, cols = stack ? [0x151517, 0x5d6670, 0xe6dfd0] : [];
    cols.forEach((c, i) => { const u = mesh(slab(W + .004, D + .004, Hh, .024), M.wool(c), i % 2 ? .006 : -.006, i * Hh, 0); u.rotation.y = (i % 2 ? 1 : -1) * .035; g.add(u); });
    const top = new T.Group(); top.position.y = cols.length * Hh; g.add(top);
    top.add(mesh(slab(W, D, Hh, .024), M.wool(o.col)));
    const y = Hh + .001, zc = -D / 2 + .028, rib = M.wool(shade(o.col, .86));
    const neck = mesh(new T.TorusGeometry(.052, .0085, 10, 40), rib, 0, y + .001, zc); neck.rotation.x = Math.PI / 2; neck.scale.set(1, .62, 1); top.add(neck);
    const inn = mesh(new T.CircleGeometry(.046, 32), M.wool(shade(o.col, .55)), 0, y + .0015, zc); inn.rotation.x = -Math.PI / 2; inn.scale.set(1, .6, 1); top.add(inn);
    top.add(mesh(new T.BoxGeometry(.024, .002, .01), M.matte(0xefe9dd, .8), 0, y + .003, zc - .018));
    [-1, 1].forEach(sd => { const c = mesh(new T.BoxGeometry(.0025, .002, D * .8), rib, sd * W * .36, y, 0); c.rotation.y = sd * .06; top.add(c); });
    return g;
  }
  function buildPants(o, stack) {
    const g = new T.Group(), W = .25, D = .36, Hh = .046, denim = o.style === "denim", cloth = M.wool(o.col), dark = M.wool(shade(o.col, .8));
    if (stack) { const u = mesh(slab(W + .004, D + .004, Hh, .022), M.wool(shade(o.col, 1.9)), .006, 0, 0); u.rotation.y = .04; g.add(u); }
    const top = new T.Group(); top.position.y = stack ? Hh : 0; g.add(top);
    top.add(mesh(slab(W, D, Hh * .55, .022), cloth)); top.add(mesh(slab(W - .004, D * .7, Hh * .5, .02), cloth, 0, Hh * .5, -D * .15));
    const y = Hh * 1.0 + .001, zw = -D / 2 + .028, thread = M.matte(denim ? 0xc9852e : shade(o.col, .7), .7), metal = M.metal(denim ? 0xb87a3a : 0x8a8d93, .3);
    top.add(mesh(new T.BoxGeometry(W - .012, .008, .038), dark, 0, y, zw));
    [-.085, 0, .085].forEach(x => top.add(mesh(new T.BoxGeometry(.011, .011, .046), cloth, x + .04, y + .002, zw)));
    top.add(mesh(new T.CylinderGeometry(.0085, .0085, .004, 20), metal, 0, y + .006, zw));
    top.add(mesh(new T.BoxGeometry(.003, .003, .12), thread, .012, y - .002, zw + .08));
    [-1, 1].forEach(sd => { const pk = mesh(new T.TorusGeometry(.05, .0018, 6, 20, Math.PI / 2), thread, sd * (W / 2 - .012), y - .0005, zw + .024); pk.rotation.set(Math.PI / 2, 0, sd > 0 ? Math.PI / 2 : 0); top.add(pk); if (denim) top.add(mesh(new T.SphereGeometry(.004, 10, 8), metal, sd * (W / 2 - .06), y, zw + .028)); });
    if (denim) top.add(mesh(new T.BoxGeometry(.05, .003, .036), M.leather(0x8a5a2e), W / 2 - .05, y + .004, zw));
    return g;
  }
  function buildHat(o) {
    const g = new T.Group(), felt = o.style === "brim" ? M.suede(o.col) : M.wool(o.col);
    if (o.style === "brim") {
      const h = mesh(latheOf([[.205, .012], [.2, .004], [.15, .0], [.1, .004], [.094, .016], [.092, .05], [.089, .1], [.078, .124], [.05, .122], [0, .112]], 96), felt); h.scale.set(1, 1, 1.13); g.add(h);
      const band = mesh(new T.CylinderGeometry(.0925, .0945, .026, 72, 1, true), M.wool(o.band), 0, .034, 0); band.scale.set(1, 1, 1.13); g.add(band);
      g.add(mesh(new T.BoxGeometry(.012, .028, .03), M.wool(o.band), .0955, .034, 0));
    } else {
      const h = mesh(latheOf([[.178, 0], [.172, .004], [.13, .036], [.098, .058], [.094, .075], [.09, .12], [.07, .132], [0, .134]], 96), felt); h.scale.set(1, 1, 1.1); g.add(h);
      const st = M.wool(shade(o.col, .78)); [[.165, .009], [.148, .023], [.13, .037], [.114, .049]].forEach(r => { const t = mesh(new T.TorusGeometry(r[0], .0014, 6, 80), st, 0, r[1] + .002, 0); t.rotation.x = Math.PI / 2; t.scale.set(1, 1.1, 1); g.add(t); });
      const sm = mesh(new T.TorusGeometry(.092, .002, 6, 72), st, 0, .12, 0); sm.rotation.x = Math.PI / 2; sm.scale.set(1, 1.1, 1); g.add(sm);
    }
    return g;
  }

  /* ----------------------------------------------------------------- shoe */
  function buildShoe(o) {
    const g = new T.Group(), boot = o.style === "boot";
    const upper = o.finish === "suede" ? M.suede(o.col) : M.leather(o.col);
    const tab = boot ? [[0, -.135, .160, .050], [.02, -.142, .166, .052], [.045, -.143, .158, .050], [.064, -.141, .128, .047], [.08, -.139, .08, .045], [.096, -.137, .038, .043], [.125, -.133, .016, .041], [.17, -.128, .006, .040], [.22, -.126, .004, .040], [.268, -.128, .008, .042]]
      : [[0, -.14, .160, .052], [.02, -.146, .168, .054], [.043, -.146, .160, .052], [.058, -.144, .124, .049], [.072, -.142, .076, .047], [.086, -.139, .034, .045], [.102, -.136, .004, .043]];
    const cA = new T.CatmullRomCurve3(tab.map(r => new T.Vector3(r[0], r[1], r[2]))), cB = new T.CatmullRomCurve3(tab.map(r => new T.Vector3(r[0], r[3], 0)));
    const NY = 64, NT = 72, pos = [], idx = [];
    const ring = (y, xb, xf, W) => { const out = []; for (let i = 0; i < NT; i++) { const th = i / NT * Math.PI * 2, s = Math.cos(th), sn = Math.sin(th); out.push([(xb + xf) / 2 + (xf - xb) / 2 * s, y, W * Math.sign(sn) * Math.pow(Math.abs(sn), .9) * (1 + .12 * s - .1 * s * s)]); } return out; };
    for (let j = 0; j <= NY; j++) { const a = cA.getPoint(j / NY), b = cB.getPoint(j / NY); ring(a.x, a.y, a.z, b.y).forEach(p => pos.push(p[0], p[1], p[2])); }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NT; i++) { const a = j * NT + i, b = j * NT + (i + 1) % NT, c = a + NT, d = b + NT; idx.push(a, c, b, b, c, d); }
    const ug = new T.BufferGeometry(); ug.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); ug.setIndex(idx); ug.computeVertexNormals();
    const lift = boot ? .046 : .03; g.add(mesh(ug, upper, 0, lift, 0));
    // dark opening
    const top = tab[tab.length - 1], rim = ring(top[0] - .02, top[1] + .006, top[2] - .006, top[3] - .005), sh0 = new T.Shape(); rim.forEach((p, i) => i ? sh0.lineTo(p[0], p[2]) : sh0.moveTo(p[0], p[2]));
    const hole = mesh(new T.ShapeGeometry(sh0), M.matte(0x070707, 1), 0, lift + top[0] - .02, 0); hole.rotation.x = Math.PI / 2; hole.castShadow = false; g.add(hole);
    // sole
    const foot = ring(0, tab[0][1] - .004, tab[1][2] + .003, tab[1][3] + .003), ss = new T.Shape(); foot.forEach((p, i) => i ? ss.lineTo(p[0], p[2]) : ss.moveTo(p[0], p[2]));
    const st = boot ? .02 : .028, sg = new T.ExtrudeGeometry(ss, { depth: st, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2, curveSegments: 4 }); sg.rotateX(Math.PI / 2);
    g.add(mesh(sg, boot ? M.matte(o.sole, .55) : M.rubber(o.sole), 0, lift, 0));
    if (boot) {
      const hs = new T.Shape(), hp = foot.filter(p => p[0] < -.05); hp.sort((a, b) => Math.atan2(a[2], a[0] + .09) - Math.atan2(b[2], b[0] + .09)); hp.forEach((p, i) => i ? hs.lineTo(p[0], p[2]) : hs.moveTo(p[0], p[2]));
      const hg = new T.ExtrudeGeometry(hs, { depth: .024, bevelEnabled: false }); hg.rotateX(Math.PI / 2); g.add(mesh(hg, M.matte(o.sole, .5), 0, lift - st, 0));
      [-1, 1].forEach(s => { const gs = mesh(new T.PlaneGeometry(.05, .12), M.matte(0x0b0b0c, .95), -.062, lift + .19, s * .0405); gs.rotation.y = s > 0 ? 0 : Math.PI; gs.castShadow = false; g.add(gs); });
      const loop = mesh(new T.TorusGeometry(.016, .0035, 8, 24, Math.PI), upper, -.13, lift + .268, 0); loop.rotation.y = Math.PI / 2; g.add(loop);
    } else {
      const lace = M.matte(o.lace, .9);
      for (let i = 0; i < 5; i++) { const y = .064 + i * .008, a = cA.getPoint(.5 + i * .085), l = mesh(new T.CylinderGeometry(.0032, .0032, .05, 8), lace, a.z - .004, lift + a.x + .003, 0); l.rotation.x = Math.PI / 2; g.add(l); }
      const tg = mesh(new T.BoxGeometry(.008, .04, .044), upper, .004, lift + .106, 0); tg.rotation.z = -.75; g.add(tg);

    }
    return g;
  }
  function shoePair(o) { const g = new T.Group(), a = buildShoe(o), b = buildShoe(o); a.position.set(.02, 0, .075); a.rotation.y = -.5; b.position.set(-.05, 0, -.075); b.rotation.y = -.92; g.add(a, b); return g; }

  /* ------------------------------------------------------------------ bag */
  function buildBag(o) {
    const g = new T.Group(), lea = M.leather(o.col), met = M.metal(o.metal, .25);
    const rr = (w0, w1, h, r) => { const s = new T.Shape(); s.moveTo(-w0 / 2 + r, 0); s.lineTo(w0 / 2 - r, 0); s.quadraticCurveTo(w0 / 2, 0, w0 / 2 - .002, r); s.lineTo(w1 / 2, h - r); s.quadraticCurveTo(w1 / 2, h, w1 / 2 - r, h); s.lineTo(-w1 / 2 + r, h); s.quadraticCurveTo(-w1 / 2, h, -w1 / 2, h - r); s.lineTo(-w0 / 2 + .002, r); s.quadraticCurveTo(-w0 / 2, 0, -w0 / 2 + r, 0); return s; };
    const ext = (s, d, b) => { const e = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 16 }); e.translate(0, 0, -d / 2); return e; };
    g.add(mesh(ext(rr(.36, .31, .26, .03), .12, .014), lea, 0, .02, 0));
    const flap = mesh(ext(rr(.3, .325, .115, .028), .132, .012), lea, 0, .178, 0); g.add(flap);
    g.add(mesh(new T.BoxGeometry(.036, .05, .012), met, 0, .178, .082)); g.add(mesh(new T.CylinderGeometry(.007, .007, .016, 16), met, 0, .178, .09).rotateX(Math.PI / 2));
    [-1, 1].forEach(s => {
      g.add(mesh(tube([[-.085, .3, s * .04], [-.075, .4, s * .028], [0, .455, s * .02], [.075, .4, s * .028], [.085, .3, s * .04]], .0085, 48, 12), lea));
      [-.085, .085].forEach(x => { const r = mesh(new T.TorusGeometry(.015, .0035, 10, 28), met, x, .298, s * .041); g.add(r); g.add(mesh(new T.BoxGeometry(.03, .028, .006), lea, x, .275, s * .074)); });
    });
    [[-.14, -.045], [.14, -.045], [-.14, .045], [.14, .045]].forEach(p => g.add(mesh(new T.SphereGeometry(.009, 14, 10), met, p[0], .008, p[1])));
    const tag = mesh(new T.BoxGeometry(.03, .06, .004), lea, .13, .23, .078); tag.rotation.z = -.12; g.add(tag);
    return g;
  }

  /* ---------------------------------------------------------------- watch */
  function buildWatch(o) {
    const g = new T.Group(), met = M.metal(o.metal, .2), w = new T.Group();
    const dialT = (() => { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d");
      const gr = x.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, o.dial); gr.addColorStop(1, "#000"); x.fillStyle = o.dial; x.fillRect(0, 0, 512, 512); x.globalAlpha = .35; x.fillStyle = gr; x.fillRect(0, 0, 512, 512); x.globalAlpha = 1;
      x.translate(256, 256); x.fillStyle = o.mark; for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); if (i % 5 === 0) x.fillRect(-7, -236, 14, i % 15 === 0 ? 58 : 40); else x.fillRect(-1.5, -236, 3, 14); x.restore(); }
      x.font = "600 26px Georgia"; x.textAlign = "center"; x.fillText("HALDEN", 0, -90); x.font = "15px monospace"; x.fillText("NIGHTWATCH · 38", 0, 110);
      const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; return t; })();
    w.add(mesh(new T.CylinderGeometry(.019, .0185, .0095, 72), met, 0, 0, 0).rotateX(Math.PI / 2));
    const bz = mesh(new T.TorusGeometry(.0182, .0022, 14, 80), met, 0, 0, .0048); w.add(bz);
    const dial = mesh(new T.CircleGeometry(.0166, 64), new T.MeshStandardMaterial({ map: dialT, roughness: .5, metalness: .2 }), 0, 0, .0049); dial.castShadow = false; w.add(dial);
    const hand = (len, wd, ang, c) => { const h = mesh(new T.BoxGeometry(wd, len, .0004), M.metal(c, .3), 0, 0, .0056); h.geometry.translate(0, len / 2 - .002, 0); h.rotation.z = ang; h.castShadow = false; return h; };
    w.add(hand(.0095, .0014, 1.05, 0xefe9dd), hand(.014, .001, -.95, 0xefe9dd), hand(.015, .0004, 2.6, 0xe9a23b));
    w.add(mesh(new T.CylinderGeometry(.0012, .0012, .0012, 16), met, 0, 0, .0062).rotateX(Math.PI / 2));
    const glass = mesh(new T.SphereGeometry(.0172, 48, 16, 0, Math.PI * 2, 0, .5), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, transparent: true, opacity: .14, clearcoat: 1, clearcoatRoughness: 0 }), 0, 0, -.0086); glass.rotation.x = Math.PI / 2; glass.castShadow = false; w.add(glass);
    const crown = mesh(new T.CylinderGeometry(.0026, .0026, .004, 20), met, .0208, 0, 0); crown.rotation.z = Math.PI / 2; w.add(crown);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(s => w.add(mesh(new T.BoxGeometry(.004, .008, .005), met, s[0] * .0105, s[1] * .0205, -.0008)));
    w.position.z = .0285; g.add(w);
    const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; pts.push(new T.Vector3(0, Math.sin(a) * .033, Math.cos(a) * .027)); }
    const strap = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 120, .0017, 10, true), M.leather(o.strap)); strap.scale.x = 5.6; g.add(strap);
    g.add(mesh(new T.BoxGeometry(.022, .006, .003), met, 0, -.0325, -.006));
    g.position.y = .036; const root = new T.Group(); root.add(g); g.rotation.x = -.28; return root;
  }

  /* -------------------------------------- photoreal models (shoe, watch) */
  const assets = {}, VM = {}; let assetsP = null, vseq = 0;
  async function prepGLB(g, size) {
    const json = g.parser.json, root = g.scene, ids = new Set(), list = [];
    root.traverse(o => {
      if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material && o.material.transmission > 0) { o.material.transmission = 0; o.material.transparent = true; o.material.opacity = .1; o.material.depthWrite = false; o.material.roughness = 0; o.castShadow = false; } }
      const a = g.parser.associations.get(o); if (!a || a.type !== "nodes") return; const nd = json.nodes[a.index]; if (nd.mesh === undefined) return;
      const prims = json.meshes[nd.mesh].primitives, targets = o.isMesh ? [o] : o.children.filter(c => c.isMesh);
      targets.forEach((m, i) => { const mp = prims[i] && prims[i].extensions && prims[i].extensions.KHR_materials_variants; if (!mp) return; m.userData.vmap = {}; mp.mappings.forEach(x => x.variants.forEach(v => { m.userData.vmap[v] = x.material; ids.add(x.material); })); list.push(m); });
    });
    const mats = {}; await Promise.all([...ids].map(async id => { mats[id] = await g.parser.getDependency("material", id); }));
    list.forEach(m => { const base = m.material, key = "v" + (vseq++), tab = (VM[key] = {}), vmap = m.userData.vmap; m.userData = { vkey: key }; Object.keys(vmap).forEach(v => { const c = mats[vmap[v]].clone(); c.vertexTangents = base.vertexTangents; if (c.normalScale && base.normalScale) c.normalScale.y = Math.abs(c.normalScale.y) * (base.normalScale.y < 0 ? -1 : 1); tab[v] = c; }); });
    root.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(root), s = new T.Vector3(), c = new T.Vector3(); box.getSize(s); box.getCenter(c);
    const k = size / Math.max(s.x, s.y, s.z), wrap = new T.Group(); root.scale.multiplyScalar(k); root.position.set(-c.x * k, -box.min.y * k, -c.z * k); wrap.add(root); return wrap;
  }
  function loadAssets() {
    if (assetsP) return assetsP;
    if (!T || !T.GLTFLoader) return (assetsP = Promise.resolve(assets));
    const L = new T.GLTFLoader(), one = (key, url, size) => new Promise(res => { try { L.load(url, g => prepGLB(g, size).then(m => { assets[key] = m; res(); }, () => res()), undefined, () => res()); } catch (e) { res(); } });
    return (assetsP = Promise.all([one("shoe", "assets/models/shoe/shoe.json", .3), one("watch", "assets/models/watch/watch.json", .09)]).then(() => assets));
  }
  function fromAsset(key, o) {
    const src = assets[key]; if (!src) return null; const c = src.clone(true), tint = new T.Color(o.tint === undefined ? 0xffffff : o.tint).convertSRGBToLinear(), white = o.tint === undefined || o.tint === 0xffffff;
    c.userData.shared = true;
    c.traverse(m => { if (!m.isMesh) return; const tab = m.userData.vkey && VM[m.userData.vkey]; let mat = tab && tab[o.variant] ? tab[o.variant] : m.material;
      if (!white && (tab || key === "shoe")) { mat = mat.clone(); mat.color.multiply(tint); m.userData.own = true; } m.material = mat; });
    return c;
  }
  const FLAT = { shirt: 1, tee: 1, pants: 1 };
  function buildProduct(p, hero) {
    const o = p.o;
    const soft = g => { g.traverse(m => { if (m.material && "envMapIntensity" in m.material) m.material.envMapIntensity = .3; }); return g; };
    if (p.kind === "shirt") { const g = soft(buildShirt(o, hero)); g.rotation.y = hero ? 0 : .18; return g; }
    if (p.kind === "tee") { const g = soft(buildTee(o, hero)); g.rotation.y = hero ? 0 : -.16; return g; }
    if (p.kind === "pants") { const g = soft(buildPants(o, hero)); g.rotation.y = hero ? 0 : .14; return g; }
    if (p.kind === "hat") { const g = buildHat(o); if (hero) { const r = new T.Group(); r.add(mesh(new T.CylinderGeometry(.05, .07, .13, 40), M.matte(0x141414, .5), 0, .065, 0)); g.position.y = .1; g.rotation.x = .12; r.add(g); return r; } g.rotation.set(.1, -.5, 0); return g; }
    if (p.kind === "shoe") {
      const a = fromAsset("shoe", o);
      if (a) { if (!hero) { a.rotation.y = 2.5; return a; } const r = new T.Group(), b = fromAsset("shoe", o); a.position.set(.01, 0, .06); a.rotation.y = 2.5; b.position.set(-.04, 0, -.07); b.rotation.y = 2.05; r.add(a, b); r.userData.shared = true; return r; }
      return hero ? shoePair(o) : (() => { const s = buildShoe(o); s.rotation.y = -.62; return s; })();
    }
    if (p.kind === "bag") { const b = buildBag(o); b.rotation.y = -.42; return b; }
    const a = fromAsset("watch", o); if (a) { a.rotation.y = -.45; return a; }
    const w = buildWatch(o); w.rotation.y = -.5; return w;
  }

  /* ------------------------------------------------- studio env + lighting */
  function makeEnv(renderer) {
    const pm = new T.PMREMGenerator(renderer), s = new T.Scene();
    s.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x050506, side: T.BackSide })));
    const pane = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    pane(0xffd9a8, 9, 5, 3, 0, 8, 2); pane(0xffb45e, 5, 2, 6, -8, 2, 3); pane(0x9fc4ff, 2.2, 2, 7, 8, 3, -3); pane(0xffffff, 1.5, 8, 1.2, 0, 1, 9); pane(0xff9b3d, 1.2, 6, 2, 0, -1, -9);
    const t = pm.fromScene(s, .04).texture; pm.dispose(); return t;
  }

  /* ---------------------------------------------------------- plate render */
  let studio = null; const plates = new Map();
  function getStudio() {
    if (studio) return studio;
    const canvas = document.createElement("canvas");
    const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setClearColor(0, 0); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(); scene.environment = makeEnv(r);
    const cam = new T.PerspectiveCamera(26, 1, .01, 50);
    const key = new T.SpotLight(0xfff0dc, 2.2, 0, .5, .8, 1); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0004; key.shadow.radius = 6; scene.add(key, key.target);
    const rim = new T.DirectionalLight(0xffa64a, 1.6); scene.add(rim); const cool = new T.DirectionalLight(0x9fc4ff, .5); scene.add(cool); scene.add(new T.HemisphereLight(0x555049, 0x0a0a0a, .5));
    const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const holder = new T.Group(); scene.add(holder);
    studio = { r, scene, cam, key, rim, cool, holder, canvas, box: new T.Box3(), c: new T.Vector3(), s: new T.Vector3() };
    return studio;
  }
  function frame(S, obj, yaw, pitch, pad) {
    S.box.setFromObject(obj); S.box.getCenter(S.c); S.box.getSize(S.s);
    const rad = S.s.length() / 2, d = rad / Math.sin(S.cam.fov * Math.PI / 360) * (pad || 1.02);
    S.cam.position.set(S.c.x + Math.sin(yaw) * Math.cos(pitch) * d, S.c.y + Math.sin(pitch) * d, S.c.z + Math.cos(yaw) * Math.cos(pitch) * d); S.cam.lookAt(S.c);
    S.cam.near = d / 50; S.cam.far = d * 10; S.cam.updateProjectionMatrix();
    S.key.position.set(S.c.x - rad * 1.6, S.c.y + rad * 3.2, S.c.z + rad * 2.2); S.key.target.position.copy(S.c); S.key.shadow.camera.near = rad; S.key.shadow.camera.far = rad * 9; S.key.shadow.camera.updateProjectionMatrix();
    S.key.intensity = pitch > .6 ? 1.15 : 2.2;
    S.rim.position.set(rad * 3, rad * 1.5, -rad * 3); S.cool.position.set(-rad * 3, rad, -rad * 2);
  }
  function dispose(o) { if (o.userData && o.userData.shared) { o.traverse(m => { if (m.userData.own && m.material) m.material.dispose(); }); return; } o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); }
  function plate(sku, w, h) {
    const k = sku + ":" + w + "x" + h; if (plates.has(k)) return plates.get(k);
    let url = "";
    try {
      const S = getStudio(), p = bySku(sku), obj = buildProduct(p, false), others = S.holder.children.filter(o => o.visible);
      others.forEach(o => { o.visible = false; }); S.stamp = (S.stamp || 0) + 1;
      S.holder.add(obj); S.r.setPixelRatio(1); S.r.setSize(w, h, false); S.cam.aspect = w / h;
      frame(S, obj, 0, FLAT[p.kind] ? .95 : p.kind === "hat" ? .3 : p.kind === "watch" ? .1 : .14, FLAT[p.kind] ? 1.02 : 1.12); S.r.render(S.scene, S.cam); url = S.canvas.toDataURL("image/png");
      S.holder.remove(obj); dispose(obj); others.forEach(o => { o.visible = true; });
    } catch (e) { url = ""; }
    plates.set(k, url); return url;
  }

  /* ------------------------------------------------------ header + drawer */
  function chrome(opts) {
    opts = opts || {};
    const head = document.createElement("header"); head.className = "top";
    head.innerHTML = '<a class="skip" href="#main">Skip to content</a><div class="top__in">' +
      '<a class="mark" href="index.html" aria-label="Halden, back to the depot"><b>HALDEN</b><span>Depot 09</span></a>' +
      '<nav class="top__nav" aria-label="Store">' + (opts.page === "depot" ? '<span class="top__note">Scroll to walk the building</span>' : '<a href="index.html">← The depot floor</a>') + (opts.page === "checkout" ? "" : '<a href="catalogue.html">The catalogue</a>') + "</nav>" +
      '<button class="bagbtn" id="bagbtn" type="button" aria-haspopup="dialog"><span>Bag</span><i id="bagn">0</i></button></div>';
    document.body.prepend(head);
    const d = document.createElement("dialog"); d.className = "drawer"; d.id = "drawer"; d.setAttribute("aria-label", "Your bag");
    d.innerHTML = '<div class="drawer__head"><h2>Your bag</h2><button type="button" class="x" id="bagx" aria-label="Close bag">×</button></div><div class="drawer__body" id="baglines"></div>' +
      '<div class="drawer__foot"><div class="row"><span>Subtotal</span><b id="bagsub">$0</b></div><p class="fine">Delivery is chosen at checkout.</p><a class="btn btn--solid" id="bagco" href="checkout.html">Checkout</a></div>';
    document.body.append(d);
    const linesEl = $("#baglines"), n = $("#bagn");
    function draw() {
      const ls = bag.lines(); n.textContent = bag.count(); $("#bagbtn").setAttribute("aria-label", "Open bag, " + bag.count() + " items"); $("#bagsub").textContent = money(bag.subtotal());
      $("#bagco").toggleAttribute("hidden", !ls.length || opts.page === "checkout");
      if (!d.open) return;
      linesEl.innerHTML = ls.length ? ls.map(l => lineHTML(l)).join("") : '<div class="empty"><p class="display">Nothing signed out yet.</p><p>Pick a bay on the depot floor and open its volume.</p><a class="btn" href="index.html">To the depot</a></div>';
    }
    linesEl.addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (!b) return; const li = b.closest("[data-sku]"), l = bag.lines().find(x => x.sku === li.dataset.sku && x.size === li.dataset.size); if (l) bag.set(l.sku, l.size, b.dataset.q === "x" ? 0 : l.qty + Number(b.dataset.q)); });
    $("#bagbtn").addEventListener("click", () => { d.showModal(); draw(); });
    $("#bagx").addEventListener("click", () => d.close());
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    document.addEventListener("bag", draw); draw();
    return { open() { d.showModal(); draw(); } };
  }
  function lineHTML(l) {
    const p = bySku(l.sku);
    return '<div class="line" data-sku="' + l.sku + '" data-size="' + l.size + '"><div class="line__img"><img alt="" src="' + plate(l.sku, 240, 300) + '"></div><div class="line__txt"><b>' + p.name + "</b><span>" + p.colour + " · " + l.size + '</span><span class="mono">' + l.sku + '</span>' +
      '<div class="qty"><button type="button" data-q="-1" aria-label="One fewer">−</button><output>' + l.qty + '</output><button type="button" data-q="1" aria-label="One more">+</button><button type="button" class="rm" data-q="x">Remove</button></div></div><b class="line__price">' + money(p.price * l.qty) + "</b></div>";
  }
  function footer() {
    const f = document.createElement("footer"); f.className = "foot";
    f.innerHTML = '<div class="foot__in"><div class="foot__mark display">HALDEN</div><div class="foot__cols"><div><h3>The depot</h3><a href="index.html">Depot floor</a>' + CATS.map(c => '<a href="catalogue.html#' + c.id + '">' + c.name + "</a>").join("") + '</div>' +
      '<div><h3>Service</h3><span>Free standard delivery</span><span>30-day returns</span><span>Resoling and repairs</span></div><div><h3>Depot 09</h3><span>Open after dark, Tue–Sat</span><span>Bay doors close at 23:00</span></div></div>' +
      '<p class="fine">Halden is a concept store built as a design demonstration. Products, prices and delivery are fictional and no orders are taken. 3D models: Materials Variants Shoe © 2021 Shopify, and Chronograph Watch, Khronos sample assets, both CC BY 4.0.</p></div>';
    document.body.append(f);
  }
  /* smooth scroll (Lenis when present) + reveal on scroll */
  function motion() {
    let lenis = null;
    if (!reduce && window.Lenis) { try { lenis = new window.Lenis({ lerp: .09, wheelMultiplier: .9 }); const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); } catch (e) { lenis = null; } }
    const els = document.querySelectorAll("[data-in]");
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return lenis; }
    document.documentElement.classList.add("anim");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(e => io.observe(e));
    return lenis;
  }

  return { loadAssets, FLAT, lin, T, $, reduce, money, CATS, PRODUCTS, bySku, inCat, bag, M, mesh, canvasTex, noiseTex, buildProduct, makeEnv, getStudio, frame, dispose, plate, chrome, footer, motion, lineHTML };
})();
