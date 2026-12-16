// The lab's home page: the projects on a turning helix, or snapped into a grid with an author filter, over a
// violet light (WebGL). On a first visit in a session, an intro fills the Design Monks "o" with light while the
// thumbnails load. Opening a project grows its tile to full screen, then the browser goes there.
// The page's HTML already holds every project as a plain link; this script only moves them.
(() => {
  const data = JSON.parse(document.getElementById("lab-data").textContent);
  const N = data.length;
  const root = document.documentElement;
  const stage = document.querySelector("[data-stage]");
  const viewport = stage.querySelector(".viewport");
  const worldEl = stage.querySelector(".world");
  const tiltEl = stage.querySelector(".tilt");
  const tiles = [...stage.querySelectorAll(".tile")];
  const caps = tiles.map((t) => t.querySelector(".cap"));
  const dims = tiles.map((t) => t.querySelector(".dim"));
  const layoutEl = stage.querySelector(".layout");
  const chipsEl = stage.querySelector(".chips");
  const labelEl = stage.querySelector(".label");
  const progressEl = stage.querySelector(".progress div");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (N === 0) return;

  const STEP = 34, RISE = 92, R = 520;
  const DETAIL = 2; // tiles are laid out this many times larger in CSS and scaled down here, to stay sharp up close
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const pad2 = (n) => String(n).padStart(2, "0");

  let W = innerWidth, H = innerHeight;
  let gridOnly = false;
  let pos = 0, target = 0, mix = 0, mixTarget = 0, energy = 0, dir = 0;
  let mouse = [0.6, 0.5];
  let by = null; // author key, or null for everyone
  let drag = null, moved = 0;
  let active = -1;
  let gridMode = false;
  const gpos = []; // grid positions, eased, so a filter change slides tiles instead of jumping
  const t0 = performance.now();
  let last = t0, dt = 1;
  // easing per frame, scaled to elapsed time, so slow machines move at the same speed (k is per 60 fps frame)
  const ease60 = (k) => 1 - Math.pow(1 - k, dt);

  // ---- layout -------------------------------------------------------------------------------------------
  function setGridOnly() {
    const was = gridOnly;
    gridOnly = still || W < 720 || N < 3;
    stage.classList.toggle("grid-only", gridOnly);
    if (gridOnly && !was) setMode("grid", true);
  }

  function setMode(mode, instant) {
    mixTarget = mode === "grid" ? 1 : 0;
    if (instant) mix = mixTarget;
    layoutEl.dataset.mode = mode;
    for (const b of layoutEl.querySelectorAll(".seg")) b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
    if (mode === "helix" && scrollY > 0) scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  }

  function go(v) {
    target = clamp(v, 0, N - 1);
  }

  function grid() {
    const cols = W >= 1100 ? 6 : W >= 720 ? 4 : 2;
    const gap = W >= 720 ? 20 : 12, side = W >= 720 ? 40 : 16;
    const gs = Math.min(0.9, (W - 2 * side - gap * (cols - 1)) / (cols * 300));
    const tw = 300 * gs, th = 190 * gs;
    const shown = [];
    data.forEach((p, i) => { if (!by || p.key === by) shown.push(i); });
    const rows = Math.ceil(shown.length / cols);
    const top = chipsEl.offsetTop + chipsEl.offsetHeight + (W >= 720 ? 40 : 24);
    const height = rows * th + (rows - 1) * gap;
    return { cols, gap, gs, tw, th, shown, rows, top, height, cy: top + height / 2 };
  }

  function frame(now) {
    const time = still ? 0 : (now - t0) / 1000;
    dt = clamp((now - last) / (1000 / 60), 0.2, 6);
    last = now;
    const prev = pos;
    pos += (target - pos) * (still ? 1 : ease60(0.08));
    if (Math.abs(target - pos) < 0.0005) pos = target;
    const vel = pos - prev;
    dir += (Math.sign(vel) - dir) * ease60(0.05);
    const m0 = mix;
    mix += (mixTarget - mix) * (still ? 1 : ease60(0.045));
    if (Math.abs(mixTarget - mix) < 0.0005) mix = mixTarget;
    energy = still ? 0 : Math.min(1.6, energy * Math.pow(0.95, dt) + (Math.abs(vel) * 1.4 + Math.abs(mix - m0) * 3) / dt);

    const g = grid();
    // the stage grows to fit the grid, so the page scrolls; it shrinks back once the helix is wound
    const want = mixTarget === 1 ? Math.max(H, g.top + g.height + 64) : mix < 0.02 ? 0 : null;
    if (want !== null) stage.style.height = want ? want + "px" : "";

    if ((mix > 0.5) !== gridMode) {
      gridMode = mix > 0.5;
      stage.classList.toggle("is-grid", gridMode);
    }

    // the helix keeps the design's proportions (drawn on a 1440 x 900 frame) on every screen
    const hs = clamp(Math.min(W / 1440, H / 900), 0.7, 1.8);
    const persp = Math.round(1600 * hs) + "px";
    if (viewport.style.perspective !== persp) viewport.style.perspective = persp;
    const ox = W * (0.58 - 0.08 * mix), oy = H / 2 + (g.cy - H / 2) * mix;
    worldEl.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
    tiltEl.style.transform = `rotateX(${(-8 * (1 - mix)).toFixed(2)}deg) rotateZ(${(-6 * (1 - mix)).toFixed(2)}deg)`;

    const a = Math.round(pos);
    const float = still ? 0 : Math.sin(time * 0.67) * 6;
    for (let i = 0; i < N; i++) {
      const d = i - pos;
      const ang = d * STEP + float * 0.3;
      const rad = (ang * Math.PI) / 180;
      const facing = Math.cos(rad);
      const near = Math.max(0, 1 - Math.abs(d) / 7);
      // tiles leave the helix one after another, rippling out from the front one
      const delay = Math.abs(i - a) / Math.max(1, N - 1);
      const mi = ease(clamp(mix * 1.6 - delay * 0.6, 0, 1));

      const k = g.shown.indexOf(i), inF = k >= 0;
      const gp = gpos[i] || (gpos[i] = { x: 0, y: 0, v: 1, set: false });
      if (inF) {
        const tx = ((k % g.cols) - (g.cols - 1) / 2) * (g.tw + g.gap);
        const ty = (Math.floor(k / g.cols) - (g.rows - 1) / 2) * (g.th + g.gap);
        if (!gp.set || still) { gp.x = tx; gp.y = ty; gp.set = true; }
        gp.x += (tx - gp.x) * ease60(0.14); gp.y += (ty - gp.y) * ease60(0.14);
      }
      gp.v += ((inF ? 1 : 0) - gp.v) * (still ? 1 : ease60(0.14));

      const hx = R * Math.sin(rad) * hs, hy = d * RISE * hs, hz = R * Math.cos(rad) * hs;
      const an = ((((ang + 180) % 360) + 360) % 360) - 180;
      const X = hx + (gp.x - hx) * mi, Y = hy + (gp.y - hy) * mi, Z = hz * (1 - mi), A = an * (1 - mi);
      const S = (hs + (g.gs - hs) * mi) * (1 - mi * 0.2 * (1 - gp.v));
      const hop = near * (0.15 + 0.85 * Math.max(0, facing));
      const op = (hop + (1 - hop) * mi) * (1 - mi * (1 - gp.v));
      const t = tiles[i];
      t.style.transform = `translate3d(${X.toFixed(1)}px, ${Y.toFixed(1)}px, ${Z.toFixed(1)}px) rotateY(${A.toFixed(2)}deg) scale(${(S / DETAIL).toFixed(4)})`;
      t.style.opacity = op.toFixed(3);
      const hit = mix > 0.5 ? mi > 0.5 && gp.v > 0.5 : near > 0.6 && facing > 0.3;
      t.style.pointerEvents = hit ? "auto" : "none";
      caps[i].style.opacity = Math.max(0, mi * 2 - 1).toFixed(3);
      // darker the further from the front: about 68% for the next one, 85% from two away; none in the grid
      const ad = Math.abs(d);
      dims[i].style.opacity = ((Math.min(ad, 1) * 0.68 + clamp(ad - 1, 0, 1) * 0.17) * (1 - mi)).toFixed(3);
      const hidden = mixTarget === 1 && !inF;
      if (t.tabIndex !== (hidden ? -1 : 0)) {
        t.tabIndex = hidden ? -1 : 0;
        t.toggleAttribute("aria-hidden", hidden);
      }
    }

    if (a !== active) {
      if (tiles[active]) tiles[active].classList.remove("is-active");
      active = a;
      tiles[a].classList.add("is-active");
      const p = data[a];
      labelEl.querySelector(".num").textContent = `${pad2(a + 1)} / ${pad2(N)}`;
      labelEl.querySelector(".name").textContent = p.title;
      labelEl.querySelector(".meta").textContent = [p.tagline, p.author && `by ${p.author}`].filter(Boolean).join(" · ");
    }
    progressEl.style.width = (N > 1 ? (pos / (N - 1)) * 100 : 100).toFixed(1) + "%";

    drawGlow(time);
    if (intro) introFrame(now, time);
    requestAnimationFrame(frame);
  }

  // ---- WebGL --------------------------------------------------------------------------------------------
  const GLOW_FS = `precision mediump float;
uniform vec2 uRes,uMouse;uniform float uTime,uEnergy,uDir,uPos,uC;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;
  vec2 p=uv-vec2(uC,.5);p.x*=asp;
  float e=clamp(uEnergy,0.,1.4);
  float r=length(p*vec2(1.7,.95));
  float core=exp(-r*r*6.)*(.20+e*.16);
  float stretch=1.5-min(e,1.)*1.25;
  float flow=fbm(vec2(p.x*3.4,p.y*stretch*3.+uPos*.45+uDir*uTime*.02-uTime*.025));
  float streak=pow(smoothstep(.42,1.,flow),2.)*exp(-abs(p.x)*2.4)*(.05+e*.30);
  float rib=0.;
  for(int k=0;k<3;k++){float fk=float(k);float x=p.x-p.y*.105+.2*sin(uPos*.55+fk*2.1+uTime*.15);
    rib+=exp(-x*x*(2600.-e*900.))*fbm(vec2(fk*7.3,p.y*1.8+uPos*.9));}
  rib*=.05+e*.42;
  vec2 m=uv-uMouse;m.x*=asp;float ml=exp(-dot(m,m)*16.)*.06;
  vec3 violet=vec3(.49,.25,1.),lilac=vec3(.66,.5,1.);
  vec3 col=vec3(.043)+violet*core+lilac*streak+mix(violet,vec3(1.),.35)*rib+violet*ml;
  col*=1.-.9*dot(uv-.5,uv-.5);
  col+=(h(gl_FragCoord.xy+fract(uTime))-.5)*.02;
  gl_FragColor=vec4(col,1.);
}`;
  // faint violet rings rising out of the "o"; uR > 0 opens a hole whose bright edge is the impact ripple
  const RIPPLE_FS = `precision mediump float;
uniform vec2 uRes;uniform float uTime,uP,uR,uFlash;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 c=gl_FragCoord.xy-uRes*.5;float d=length(c)/min(uRes.x,uRes.y);float ang=atan(c.y,c.x);
  float t=uTime;
  float w=sin(d*30.-t*2.4+.5*sin(ang*3.+t*.6));
  float rings=pow(max(w,0.),8.)*exp(-d*2.4)*(.02+.07*uP);
  float core=exp(-d*d*10.)*(.05+.17*uP)+uFlash*exp(-d*d*5.)*.12;
  vec3 violet=vec3(.49,.25,1.);
  vec3 col=vec3(.043)+violet*(rings+core);
  col*=1.-.5*d*d;
  col+=(h(gl_FragCoord.xy+fract(t))-.5)*.015;
  vec3 pre=col;float A=1.;
  if(uR>0.){
    float a=smoothstep(uR-.02,uR+.02,d);
    float edge=exp(-pow((d-uR)*48.,2.));
    float ahead=exp(-max(d-uR,0.)*9.)*a;
    float behind=max(uR-d,0.);
    float fade=1.-smoothstep(.5,1.25,uR);
    float tr=pow(max(sin(behind*52.-1.2),0.),5.)*exp(-behind*6.)*fade*step(0.,uR-d);
    pre=(col+violet*ahead*.14)*a;A=a;
    pre+=mix(violet,vec3(1.),.35)*edge*.55;A=max(A,edge*.8);
    pre+=violet*tr*.32;A=max(A,tr*.32);
  }
  gl_FragColor=vec4(pre,A);
}`;

  function mkGL(cv, fs, names) {
    let gl;
    try { gl = cv.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true }); } catch (e) { return null; }
    if (!gl) return null;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = {};
    names.forEach((k) => { u[k] = gl.getUniformLocation(pr, k); });
    return { gl, u, cv };
  }
  function fit(g) {
    const dpr = Math.min(W < 720 ? 1 : 1.5, devicePixelRatio || 1);
    const w = Math.round(g.cv.clientWidth * dpr), h = Math.round(g.cv.clientHeight * dpr);
    if (g.cv.width !== w || g.cv.height !== h) { g.cv.width = w; g.cv.height = h; g.gl.viewport(0, 0, w, h); }
    g.gl.uniform2f(g.u.uRes, w, h);
  }

  const glow = mkGL(stage.querySelector("canvas.glow"), GLOW_FS, ["uRes", "uMouse", "uTime", "uEnergy", "uDir", "uPos", "uC"]);
  let glowDrawn = 0;
  function drawGlow(time) {
    if (!glow) return;
    // with reduced motion nothing changes from frame to frame: draw only when the size or the mode changes
    const key = still ? `${W}x${H}:${mix}` : null;
    if (still && key === glowDrawn) return;
    glowDrawn = key;
    const { gl, u } = glow;
    fit(glow);
    gl.uniform2f(u.uMouse, mouse[0], 1 - mouse[1]);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uEnergy, energy);
    gl.uniform1f(u.uDir, dir);
    gl.uniform1f(u.uPos, pos);
    gl.uniform1f(u.uC, gridOnly ? 0.5 : 0.58 - 0.08 * mix);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---- intro --------------------------------------------------------------------------------------------
  let intro = null;
  if (root.classList.contains("intro")) {
    const el = document.querySelector(".loader");
    intro = {
      el,
      gl: mkGL(el.querySelector("canvas"), RIPPLE_FS, ["uRes", "uTime", "uP", "uR", "uFlash"]),
      front: el.querySelector(".liq-front"),
      back: el.querySelector(".liq-back"),
      glowing: el.querySelector(".glowing"),
      pool: el.querySelector(".pool"),
      pct: el.querySelector(".cap b"),
      phase: "in",
      since: performance.now(),
      p: 0,
      flash: 0,
      done: 0,
      fonts: false,
    };
    // the fill follows the thumbnails and the fonts; a broken image counts as loaded
    const imgs = tiles.map((t) => t.querySelector("img")).filter(Boolean);
    intro.total = imgs.length + 1;
    for (const img of imgs) {
      if (img.complete) intro.done++;
      else {
        const one = () => { intro.done++; img.removeEventListener("load", one); img.removeEventListener("error", one); };
        img.addEventListener("load", one);
        img.addEventListener("error", one);
      }
    }
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { intro.done++; });
    requestAnimationFrame(() => el.classList.add("in"));
  } else document.querySelector(".loader")?.remove();

  function wave(p, ph, k, dy, time) {
    const y0 = 22.6 - 15.6 * p + dy, amp = 0.5 * Math.sin(Math.PI * Math.min(1, p));
    let d = `M108 25 L108 ${y0.toFixed(3)}`;
    for (let x = 108; x <= 127; x += 0.5) d += ` L${x} ${(y0 + amp * Math.sin(x * k + time * 3.2 + ph)).toFixed(3)}`;
    return d + " L127 25 Z";
  }

  function introFrame(now, time) {
    const it = intro;
    const age = now - it.since;
    let R = -1;
    if (it.phase === "in" && age > 650) { it.phase = "fill"; it.since = now; }
    else if (it.phase === "fill") {
      // never faster than about 1.8 s, never longer than 7 s
      const want = age > 7000 ? 1 : Math.min(1, it.done / it.total);
      it.p = Math.min(want, it.p + 0.0095 * dt);
      if (it.p >= 1) { it.phase = "rise"; it.since = now; it.el.classList.add("rise"); }
    } else if (it.phase === "rise" && age > 600) {
      it.phase = "drop"; it.since = now; it.el.classList.replace("rise", "drop");
    } else if (it.phase === "drop" && age > 210) {
      it.phase = "reveal"; it.since = now; it.el.classList.replace("drop", "reveal");
      root.classList.remove("intro"); // the helix zooms in as the ripple opens
      root.classList.add("intro-out");
      try { sessionStorage.setItem("lab-intro", "1"); } catch (e) {}
    } else if (it.phase === "reveal") {
      const e = Math.min(1, age / 1500);
      R = 0.08 + (1 - Math.pow(1 - e, 2.4)) * 1.2;
      if (age > 1600) { it.el.remove(); root.classList.remove("intro-out"); intro = null; return; }
    }

    it.front.setAttribute("d", wave(it.p, 0, 0.8, 0, time));
    it.back.setAttribute("d", wave(it.p, 2.1, 1.15, -0.35, time));
    const rising = it.phase === "rise";
    const blur = rising ? 2.2 : it.phase === "drop" ? 0.8 : 0.3 + it.p * 1.3;
    const alpha = rising ? 0.8 : 0.15 + it.p * 0.55;
    it.glowing.style.filter = `drop-shadow(0 0 ${blur.toFixed(2)}px rgba(125,64,255,${alpha.toFixed(2)}))`;
    if (it.phase === "fill" || it.phase === "in") it.pool.style.opacity = (0.06 + 0.32 * it.p).toFixed(3);
    it.pct.textContent = Math.round(it.p * 100) + "%";

    if (it.gl) {
      const { gl, u } = it.gl;
      fit(it.gl);
      it.flash += ((rising ? 1 : 0) - it.flash) * ease60(0.08);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uP, it.p);
      gl.uniform1f(u.uR, R);
      gl.uniform1f(u.uFlash, it.flash);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // the overlay is opaque in CSS until the ripples have drawn once, so nothing shows through early
      if (!it.el.classList.contains("gl")) it.el.classList.add("gl");
    }
  }

  // ---- opening a project --------------------------------------------------------------------------------
  const ov = document.querySelector(".ov");
  function open(i) {
    const p = data[i];
    if (still) { location.assign(p.href); return; }
    const r = tiles[i].getBoundingClientRect();
    const img = tiles[i].querySelector("img");
    const ovImg = ov.querySelector("img");
    if (img && !tiles[i].classList.contains("noimg")) { ovImg.src = img.currentSrc || img.src; ovImg.hidden = false; }
    else ovImg.hidden = true;
    ov.querySelector(".text p").textContent = [pad2(i + 1), p.tagline, p.author && `by ${p.author}`].filter(Boolean).join(" · ");
    ov.querySelector(".text h2").textContent = p.title;
    ov.classList.remove("full", "shown");
    Object.assign(ov.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    ov.hidden = false;
    ov.getBoundingClientRect(); // start the transition from the tile
    ov.classList.add("full");
    setTimeout(() => ov.classList.add("shown"), 650);
    setTimeout(() => location.assign(p.href), 1000);
  }
  // coming back with the back button can restore the page as it was left: full screen
  addEventListener("pageshow", (e) => { if (e.persisted) { ov.hidden = true; ov.classList.remove("full", "shown"); } });

  // ---- input --------------------------------------------------------------------------------------------
  tiles.forEach((t, i) => {
    t.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (e.detail > 0 && moved > 6) { e.preventDefault(); return; } // the end of a drag, not a click
      if (data[i].external) return; // opens in a new tab, as a plain link
      e.preventDefault();
      if (mixTarget === 0 && i !== Math.round(target)) { go(i); return; } // the helix turns to it first
      if (mixTarget === 1) target = pos = i; // back in the helix, this one is in front
      open(i);
    });
    // keyboard: the helix turns to whichever tile has focus
    t.addEventListener("focus", () => { if (mixTarget === 0 && !drag) go(i); });
    t.addEventListener("dragstart", (e) => e.preventDefault());
  });

  layoutEl.addEventListener("click", (e) => {
    const b = e.target.closest(".seg");
    if (b) setMode(b.dataset.mode);
  });
  stage.querySelector(".arrows").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) go(Math.round(target) + Number(b.dataset.step));
  });

  stage.addEventListener("wheel", (e) => {
    if (mixTarget !== 0 || intro) return; // in the grid the page scrolls as usual
    e.preventDefault();
    go(target + (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) / 260);
  }, { passive: false });

  viewport.addEventListener("pointerdown", (e) => {
    moved = 0;
    if (mixTarget !== 0 || e.button !== 0) return;
    drag = { y: e.clientY };
    stage.classList.add("dragging");
  });
  addEventListener("pointermove", (e) => {
    mouse = [e.clientX / W, e.clientY / H];
    if (!drag) return;
    const dy = e.clientY - drag.y;
    drag.y = e.clientY;
    moved += Math.abs(dy);
    go(target - dy / 90);
  });
  const up = () => {
    if (!drag) return;
    drag = null;
    stage.classList.remove("dragging");
    go(Math.round(target));
  };
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);

  addEventListener("keydown", (e) => {
    if (mixTarget !== 0 || intro || e.metaKey || e.ctrlKey || e.altKey) return;
    const step = { ArrowUp: -1, ArrowLeft: -1, PageUp: -1, ArrowDown: 1, ArrowRight: 1, PageDown: 1 }[e.key];
    if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(N - 1); }
    else if (step) {
      e.preventDefault();
      go(Math.round(target) + step);
      // keep focus on the front tile, so Enter opens what is shown
      if (document.activeElement && document.activeElement.classList.contains("tile")) tiles[Math.round(target)].focus({ preventScroll: true });
    }
  });

  addEventListener("resize", () => {
    W = innerWidth;
    H = innerHeight;
    setGridOnly();
  });

  // ---- author filter ------------------------------------------------------------------------------------
  const authors = new Map();
  for (const p of data) if (p.key) authors.set(p.key, { name: p.author, n: (authors.get(p.key)?.n ?? 0) + 1 });
  const chips = [[null, "All", N], ...[...authors].sort((a, b) => b[1].n - a[1].n || a[1].name.localeCompare(b[1].name)).map(([k, v]) => [k, v.name, v.n])];
  if (authors.size > 1) {
    for (const [key, name, n] of chips) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.setAttribute("aria-pressed", String(key === by));
      b.append(name + " ");
      const count = document.createElement("span");
      count.textContent = n;
      b.append(count);
      b.addEventListener("click", () => {
        by = key;
        for (const c of chipsEl.children) c.setAttribute("aria-pressed", String(c === b));
      });
      chipsEl.append(b);
    }
  }

  setGridOnly();
  requestAnimationFrame(frame);
})();
