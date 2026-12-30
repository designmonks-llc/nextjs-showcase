/* Marvaux MX 40 — scroll choreography, configurator, bag and checkout */
{
  const $ = id => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) document.documentElement.classList.add("still");
  const chf = n => "CHF " + Math.round(n).toLocaleString("en-US");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t * t * t * (t * (t * 6 - 15) + 10);

  /* ------------------------------------------------------------ catalogue */
  const METAL = { steel: { n: "Steel", base: 9800, bracelet: 0, leather: -1100 }, titanium: { n: "Titanium", base: 14200, bracelet: 0, leather: -1300 }, rose: { n: "Rose gold", base: 38000, bracelet: 16000, leather: 0 } };
  const DIAL = { silver: { n: "Silver", add: 0, sw: "#c9cccd" }, blue: { n: "Blue", add: 400, sw: "#21406c" }, slate: { n: "Slate", add: 400, sw: "#4a5357" }, chocolate: { n: "Chocolate", add: 0, sw: "#503123" } };
  const STRAP = { bracelet: { n: "Bracelet" }, black: { n: "Black calf" }, tan: { n: "Tan calf" } };
  const SIZES = [38, 40, 42], L2L = { 38: 45, 40: 47, 42: 49 };
  const price = c => METAL[c.metal].base + DIAL[c.dial].add + (c.strap === "bracelet" ? METAL[c.metal].bracelet : METAL[c.metal].leather);
  const strapName = c => c.strap === "bracelet" ? METAL[c.metal].n + " bracelet" : STRAP[c.strap].n + " strap";
  const REFS = [
    { n: "MX 40 Steel", d: "Silver sunray dial, steel bracelet", c: { metal: "steel", dial: "silver", strap: "bracelet" } },
    { n: "MX 40 Titanium", d: "Slate dial, titanium bracelet", c: { metal: "titanium", dial: "slate", strap: "bracelet" } },
    { n: "MX 40 Steel Blue", d: "Blue sunray dial, steel bracelet", c: { metal: "steel", dial: "blue", strap: "bracelet" } },
    { n: "MX 40 Rose gold", d: "Chocolate dial, tan calf strap", c: { metal: "rose", dial: "chocolate", strap: "tan" } }
  ];
  let cfg = { metal: "steel", dial: "silver", strap: "bracelet", size: 40 }, wrist = 17;

  /* ------------------------------------------------------------- 3D stage */
  const cv = $("gl"); let W = null;
  try { W = window.Watch3D.init(cv); } catch (e) { cv.hidden = true; $("loadNote").textContent = "3D view needs WebGL"; }
  const fitDpr = () => Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.75 : 1.6);
  const resize = () => { if (W) W.resize(innerWidth, innerHeight, fitDpr()); };
  resize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (W) W.redrawDials(); measure(); });

  /* -------------------------------------------------------- smooth scroll */
  let lenis = null;
  if (!reduce && window.Lenis) { try { lenis = new window.Lenis({ lerp: .085, wheelMultiplier: .9, touchMultiplier: 1.4 }); } catch (e) { lenis = null; } }
  const go = id => { const el = $(id); if (!el) return; const y = id === "tryon" ? el.offsetTop + 40 : el.offsetTop; if (lenis) lenis.scrollTo(y, { duration: 2.2 }); else scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }); };
  document.addEventListener("click", e => { const a = e.target.closest("[data-go]"); if (!a) return; e.preventDefault(); go(a.dataset.go); });

  /* ------------------------------------------------------ pose keyframes */
  const BASE = { x: 0, y: 0, rx: 0, ry: 0, rz: 0, s: 1, ex: 0, band: 1, cush: 0, bg: 0, live: 0 }, KEYS = Object.keys(BASE);
  let anchors = [];
  function measure() {
    const tall = innerWidth < 760 || innerWidth / innerHeight < .85;
    anchors = [...document.querySelectorAll(".mk[data-pose]")].map(el => {
      const raw = JSON.parse(el.dataset.pose), p = Object.assign({}, BASE, raw, tall && raw.m ? raw.m : {});
      return { y: el.getBoundingClientRect().top + scrollY - innerHeight / 2, p };
    }).sort((a, b) => a.y - b.y);
    secs = ["calibre", "reserve"].reduce((o, id) => { const el = $(id); o[id] = { top: el.offsetTop, h: el.offsetHeight }; return o; }, {});
    mobile = tall;
  }
  let secs = {}, mobile = false; measure();
  function target(sy) {
    const out = {}; if (!anchors.length) return Object.assign(out, BASE);
    if (sy <= anchors[0].y) return Object.assign(out, anchors[0].p);
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i], b = anchors[i + 1];
      if (sy <= b.y) { const f = ease(clamp((sy - a.y) / (b.y - a.y), 0, 1)); KEYS.forEach(k => out[k] = a.p[k] + (b.p[k] - a.p[k]) * f); return out; }
    }
    return Object.assign(out, anchors[anchors.length - 1].p);
  }
  const cur = Object.assign({}, target(scrollY));

  /* ------------------------------------------------- drag to turn, parallax */
  let yaw = 0, pitch = 0, drag = null, mx = 0, my = 0;
  document.querySelectorAll("[data-drag]").forEach(sec => {
    sec.style.touchAction = "pan-y";
    sec.addEventListener("pointerdown", e => { if (e.target.closest("button,a,input,select,label,form,.ref")) return; drag = { x: e.clientX, y: e.clientY, yaw, pitch, keep: sec.id === "tryon" }; sec.style.cursor = "grabbing"; });
    sec.style.cursor = "grab";
  });
  addEventListener("pointermove", e => {
    if (drag) { yaw = drag.yaw + (e.clientX - drag.x) * .008; pitch = clamp(drag.pitch + (e.clientY - drag.y) * .004, -.5, .5); }
    if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }
  });
  addEventListener("pointerup", () => { if (!drag) return; document.querySelectorAll("[data-drag]").forEach(s => s.style.cursor = "grab"); drag.released = true; keepYaw = drag.keep; drag = null; });
  let keepYaw = false;

  /* -------------------------------------------------- exploded-view labels */
  const TAGS = [["crystal", "Sapphire crystal", "Domed, anti-reflective inside and out"], ["bezel", "Bezel", "Polished steel, 40 mm"], ["hands", "Dauphine hands", "Faceted by hand, filled with lume"], ["dial", "Sunray dial", "Applied white-gold indices"], ["case", "Case", "11.4 mm thick, brushed and polished"], ["movement", "Calibre M.40", "37 jewels, twin barrels"], ["back", "Caseback", "Screwed down, sapphire window"]];
  $("tags").innerHTML = TAGS.map(t => '<div class="tag" data-k="' + t[0] + '"><b>' + t[1] + "</b>" + t[2] + "</div>").join("");
  const tagEls = [...document.querySelectorAll(".tag")], pt = { x: 0, y: 0 };

  // desktop: labels in a row above and below the opened watch; phone: a column to its right, kept apart
  function placeTags(show) {
    const R = W.radius(), c = W.screen("case", { x: 0, y: 0 }), pos = tagEls.map((el, i) => { const p = W.screen(el.dataset.k, { x: 0, y: 0 }); return { el, i, x: p.x, y: p.y }; });
    if (mobile) {
      pos.sort((a, b) => a.y - b.y); let prev = -1e9; const x = Math.min(innerWidth - 150, c.x + R * .95 + 18);
      pos.forEach(p => { const y = Math.max(p.y - 16, prev + 40); prev = y; p.tx = x; p.ty = y; });
    } else pos.forEach(p => { const up = p.i % 2 === 0; p.tx = p.x - 6; p.ty = up ? c.y - R * 1.12 - 58 : c.y + R * 1.12 + 10; });
    pos.forEach(p => { p.el.style.transform = "translate(" + Math.round(p.tx) + "px," + Math.round(p.ty) + "px)"; p.el.style.opacity = show; });
  }

  /* ---------------------------------------------------------- render loop */
  const bgA = [242, 242, 240], bgB = [11, 12, 14], big = $("bigType"), hrs = $("hrs"), gauge = $("gauge");
  let last = performance.now(), lastY = scrollY, vel = 0, night = false, shownHrs = -1;
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    const sy = scrollY, t = target(sy), k = reduce ? 1 : 1 - Math.exp(-dt * 7.5);
    KEYS.forEach(key => cur[key] += (t[key] - cur[key]) * k);
    vel += ((sy - lastY) / Math.max(dt, .001) - vel) * .2; lastY = sy;
    if (!drag && !keepYaw) { yaw *= Math.exp(-dt * 2.2); pitch *= Math.exp(-dt * 2.2); }
    if (cur.cush < .5) keepYaw = false;
    // page colour follows the scene
    const b = cur.bg, col = bgA.map((v, i) => Math.round(v + (bgB[i] - v) * b));
    document.body.style.background = document.documentElement.style.background = "rgb(" + col + ")";
    if ((b > .5) !== night) { night = b > .5; document.body.classList.toggle("night", night); }
    big.style.setProperty("--hy", (sy * .35).toFixed(1)); big.parentElement.style.opacity = clamp(1 - sy / (innerHeight * .8), 0, 1);
    if (W) {
      const par = reduce || mobile ? 0 : 1;
      W.render({ x: cur.x, y: cur.y, rx: cur.rx + pitch + my * .08 * par, ry: cur.ry + yaw + mx * .14 * par, rz: cur.rz, s: cur.s, ex: cur.ex, band: cur.band, cush: cur.cush }, { exMul: mobile ? 1.9 : 1.15, live: cur.live > .5, lume: b * 1.2, spin: Math.min(6, Math.abs(vel) / 400), wrist: wrist / 17 });
      // labels follow the parts once the watch is open
      const show = clamp((cur.ex - .55) / .3, 0, 1);
      if (show > 0) placeTags(show);
      else if (tagEls[0].style.opacity !== "0") tagEls.forEach(el => el.style.opacity = 0);
    }
    // the power reserve counts up as you scroll through the night
    const r = secs.reserve; if (r) { const p = clamp((sy - r.top) / Math.max(1, r.h - innerHeight) * 1.25, 0, 1), h = Math.round(p * 60); if (h !== shownHrs) { shownHrs = h; hrs.textContent = h; } gauge.style.setProperty("--g", p.toFixed(3)); }
    if (lenis) lenis.raf(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { resize(); measure(); }, 120); });
  addEventListener("load", measure);

  /* ------------------------------------------------------- reveal on scroll */
  if (!reduce && "IntersectionObserver" in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" }); document.querySelectorAll(".rise").forEach(el => io.observe(el)); }
  else document.querySelectorAll(".rise").forEach(el => el.classList.add("in"));

  /* ------------------------------------------------------------ configurator */
  const opt = (name, val, label, extra) => '<label><input type="radio" name="' + name + '" id="' + name + "-" + val + '" value="' + val + '"><span>' + (extra || "") + label + "</span></label>";
  $("oMetal").innerHTML = Object.keys(METAL).map(k => opt("metal", k, METAL[k].n)).join("");
  $("oDial").innerHTML = Object.keys(DIAL).map(k => opt("dial", k, DIAL[k].n, '<i class="sw" style="background:' + DIAL[k].sw + '"></i>')).join("");
  $("oStrap").innerHTML = Object.keys(STRAP).map(k => opt("strap", k, STRAP[k].n)).join("");
  $("oSize").innerHTML = SIZES.map(s => opt("size", s, s + " mm")).join("");
  $("refs").innerHTML = REFS.map((r, i) => '<button class="ref" type="button" data-i="' + i + '" aria-pressed="false"><span class="p">' + chf(price(Object.assign({}, cfg, r.c))) + '</span><span class="n">' + r.n + '</span><span class="d">' + r.d + "</span></button>").join("");
  function apply(c) {
    cfg = Object.assign({}, cfg, c);
    if (W) W.setConfig(cfg);
    ["metal", "dial", "strap", "size"].forEach(n => { const el = $(n + "-" + cfg[n]); if (el) el.checked = true; });
    $("lMetal").textContent = METAL[cfg.metal].n; $("lDial").textContent = DIAL[cfg.dial].n; $("lStrap").textContent = strapName(cfg); $("lSize").textContent = cfg.size + " mm";
    $("cfgPrice").textContent = chf(price(cfg));
    document.querySelectorAll(".ref").forEach(b => { const r = REFS[+b.dataset.i].c; b.setAttribute("aria-pressed", String(r.metal === cfg.metal && r.dial === cfg.dial && r.strap === cfg.strap)); });
    fit();
  }
  function fit() {
    const across = Math.round(wrist * 10 * .33), l2l = L2L[cfg.size], ratio = l2l / across;
    $("lWrist").textContent = wrist + " cm";
    $("fitText").textContent = "Lug to lug " + l2l + " mm on a wrist about " + across + " mm across";
    $("fitVerdict").textContent = ratio < .8 ? "Sits well inside the wrist" : ratio < .9 ? "A classic fit" : ratio < 1 ? "Fills the wrist" : "Lugs overhang, try " + (cfg.size > 38 ? cfg.size - 2 : 38) + " mm";
  }
  $("cfgForm").addEventListener("change", e => { const t = e.target; if (t.name === "size") apply({ size: +t.value }); else if (t.name) apply({ [t.name]: t.value }); });
  $("wrist").addEventListener("input", e => { wrist = +e.target.value; fit(); });
  $("refs").addEventListener("click", e => { const b = e.target.closest(".ref"); if (b) apply(REFS[+b.dataset.i].c); });
  $("refs").addEventListener("pointerover", e => { const b = e.target.closest(".ref"); if (b && matchMedia("(hover: hover)").matches) apply(REFS[+b.dataset.i].c); });
  apply(cfg);

  /* -------------------------------------------------------------------- bag */
  const KEY = "marvaux:bag";
  let bag = []; try { bag = JSON.parse(localStorage.getItem(KEY) || "[]").filter(l => l && l.c && METAL[l.c.metal] && DIAL[l.c.dial] && STRAP[l.c.strap]); } catch (e) { bag = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) {} draw(); };
  const same = (a, b) => a.metal === b.metal && a.dial === b.dial && a.strap === b.strap && a.size === b.size;
  const sub = () => bag.reduce((n, l) => n + price(l.c) * l.q, 0);
  function add(c) { const l = bag.find(x => same(x.c, c)); if (l) l.q = Math.min(3, l.q + 1); else bag.push({ c: Object.assign({}, c), q: 1 }); save(); }
  const bagD = $("bag"), coD = $("co"), bookD = $("book");
  function draw() {
    $("bagN").textContent = bag.reduce((n, l) => n + l.q, 0); $("sub").textContent = chf(sub()); $("toCo").disabled = !bag.length;
    $("lines").innerHTML = bag.length ? bag.map((l, i) => '<div class="ln"><span class="n">MX 40 ' + METAL[l.c.metal].n + ", " + l.c.size + ' mm</span><b>' + chf(price(l.c) * l.q) + '</b><span class="d">' + DIAL[l.c.dial].n + " dial · " + strapName(l.c) + '</span><span></span><div class="q"><button type="button" data-i="' + i + '" data-d="-1" aria-label="One fewer">−</button><span>' + l.q + '</span><button type="button" data-i="' + i + '" data-d="1" aria-label="One more">+</button><button type="button" class="rm" data-i="' + i + '" data-d="x">Remove</button></div></div>').join("") : '<p class="empty">Your bag is empty. Choose a reference in the collection or configure one in Try it on.</p>';
    if ($("coTotal")) $("coTotal").textContent = chf(sub() + shipCost());
  }
  $("lines").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (!b) return; const l = bag[+b.dataset.i]; if (!l) return; if (b.dataset.d === "x") bag.splice(+b.dataset.i, 1); else { l.q = clamp(l.q + +b.dataset.d, 0, 3); if (!l.q) bag.splice(+b.dataset.i, 1); } save(); });
  const open = d => { d.showModal(); if (lenis) lenis.stop(); }, close = d => { d.close(); };
  [bagD, coD, bookD].forEach(d => { d.addEventListener("close", () => { if (lenis && ![bagD, coD, bookD].some(x => x.open)) lenis.start(); }); d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) close(d); }); });
  $("bagBtn").addEventListener("click", () => { draw(); open(bagD); });
  $("heroAdd").addEventListener("click", () => { add(cfg); draw(); open(bagD); });
  $("cfgForm").addEventListener("submit", e => { e.preventDefault(); add(cfg); $("said").textContent = "Added: MX 40 " + METAL[cfg.metal].n + ", " + DIAL[cfg.dial].n.toLowerCase() + " dial, " + strapName(cfg).toLowerCase() + "."; });

  /* --------------------------------------------------------------- checkout */
  const shipCost = () => +((document.querySelector("input[name=ship]:checked") || { value: 0 }).value);
  const coHTML = $("coForm").innerHTML;
  $("toCo").addEventListener("click", () => { if (!bag.length) return; close(bagD); $("coTitle").textContent = "Checkout"; draw(); open(coD); });
  coD.addEventListener("change", e => { if (e.target.name === "ship") draw(); });
  coD.addEventListener("submit", e => {
    e.preventDefault(); if (e.target.id !== "coForm") return;
    const name = $("coFirst").value.trim(), total = sub() + shipCost(), no = "MX-" + String(Date.now()).slice(-6), lines = bag.map(l => "<li>" + l.q + " × MX 40 " + METAL[l.c.metal].n + ", " + DIAL[l.c.dial].n.toLowerCase() + " dial, " + strapName(l.c).toLowerCase() + "</li>").join("");
    const f = $("coForm"); f.textContent = ""; const wrap = document.createElement("div"); wrap.style.cssText = "display:grid;gap:14px";
    const h = document.createElement("p"); h.style.cssText = "font:300 30px/1.1 var(--disp)"; h.textContent = "Thank you, " + (name || "and welcome") + ".";
    const p = document.createElement("p"); p.className = "small"; p.textContent = "Sample order " + no + " for " + chf(total) + ". This is a design concept, so no payment was taken and nothing will ship.";
    const ul = document.createElement("ul"); ul.innerHTML = lines; ul.style.cssText = "margin:0;padding-left:18px";
    const btn = document.createElement("button"); btn.className = "btn"; btn.type = "button"; btn.textContent = "Back to the watch"; btn.addEventListener("click", () => { close(coD); f.innerHTML = coHTML; });
    wrap.append(h, ul, p, btn); f.append(wrap); $("coTitle").textContent = "Order placed";
    bag = []; save();
  });

  /* ------------------------------------------------------- fitting, letters */
  const td = new Date(); $("bkDate").min = td.getFullYear() + "-" + String(td.getMonth() + 1).padStart(2, "0") + "-" + String(td.getDate()).padStart(2, "0");
  $("bookBtn").addEventListener("click", () => { $("bookWhat").textContent = "For the MX 40 " + METAL[cfg.metal].n + ", " + DIAL[cfg.dial].n.toLowerCase() + " dial, " + strapName(cfg).toLowerCase() + ", " + cfg.size + " mm."; open(bookD); });
  $("bookForm").addEventListener("submit", e => { e.preventDefault(); const p = document.createElement("p"); p.style.cssText = "font:300 24px/1.2 var(--disp)"; p.textContent = "Noted: a fitting in " + $("bkShop").value + " on " + $("bkDate").value + ". Sample form, so nothing was sent."; $("bookForm").prepend(p); e.target.querySelector("button[type=submit]").disabled = true; });
  $("newsForm").addEventListener("submit", e => { e.preventDefault(); $("newsSaid").textContent = "Thank you. Sample form, so nothing was sent."; e.target.reset(); });
  draw();
}
