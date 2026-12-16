// Murmur: an ambient sound room. You sit in the centre; each sound is a body you drag around you.
// Distance sets its volume (past the edge it is silent), left/right sets its stereo side.
// Every sound is synthesised live with the Web Audio API: no audio files.
// One event clock drives both what you hear and what you see (rain drops, crackles, waves, train clacks).

const SOUNDS = [
  { id: "rain", name: "Rain", color: "#8fb8ff", level: 0.55 },
  { id: "wind", name: "Wind", color: "#dfe4ec", level: 0.7 },
  { id: "fire", name: "Fire", color: "#ff7a3d", level: 0.9 },
  { id: "sea", name: "Sea", color: "#4fd1c5", level: 0.75 },
  { id: "train", name: "Night train", color: "#ffc857", level: 0.8 },
  { id: "drone", name: "Drone", color: "#b28cff", level: 0.32 },
];
// positions in room units: the centre is 0,0 and the edge is 1; y grows downwards. null: parked outside, silent.
const SCENES = {
  cabin: { fire: [0.12, 0.22], rain: [-0.42, -0.3], wind: [0.62, -0.18], drone: [-0.2, 0.7] },
  train: { train: [0.08, 0.3], rain: [-0.5, -0.22], drone: [0.46, -0.42] },
  harbour: { sea: [0.02, 0.42], wind: [-0.55, -0.15], drone: [0.38, -0.5], rain: [0.78, 0.35] },
  hush: {},
};

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const cv = document.getElementById("room");
const g = cv.getContext("2d");
const bodiesEl = document.querySelector(".bodies");
let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 1;

// ---- bodies ----------------------------------------------------------------------------------------------
// silent sounds wait just outside the room, on its left and right sides (clear of the title and the footer)
const parked = (i) => {
  const side = i % 2 ? 1 : -1, row = Math.floor(i / 2) - 1; // three on each side
  const a = (side > 0 ? 0 : Math.PI) + side * row * 0.42;
  return [Math.cos(a) * 1.2, Math.sin(a) * 1.2];
};
const bodies = SOUNDS.map((s, i) => {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "body";
  el.style.setProperty("--c", s.color);
  el.innerHTML = `<span class="orb"></span><span class="name">${s.name}</span><span class="lvl"></span>`;
  bodiesEl.append(el);
  const [x, y] = parked(i);
  return { ...s, i, el, lvl: el.querySelector(".lvl"), x, y, tx: x, ty: y, vol: 0, fx: [] };
});

function loudness(b) {
  const d = Math.hypot(b.x, b.y);
  return d >= 1 ? 0 : Math.pow(1 - d, 1.4);
}

function setScene(name, instant) {
  const sc = SCENES[name] || {};
  bodies.forEach((b) => {
    const p = sc[b.id] || parked(b.i);
    b.tx = p[0]; b.ty = p[1];
    if (instant) { b.x = b.tx; b.y = b.ty; }
  });
  document.querySelectorAll(".scenes button").forEach((btn) => btn.setAttribute("aria-current", String(btn.dataset.scene === name)));
  if (!instant) saveRoom(name);
}

// the room lives in the URL hash, so it can be shared: #rain=-0.42,-0.30&fire=0.12,0.22
function saveRoom(scene) {
  const parts = bodies.filter((b) => Math.hypot(b.tx, b.ty) < 1).map((b) => `${b.id}=${b.tx.toFixed(2)},${b.ty.toFixed(2)}`);
  history.replaceState(null, "", `#${scene ? `scene=${scene}` : parts.join("&") || "hush"}`);
}
function loadRoom() {
  const h = decodeURIComponent(location.hash.slice(1));
  const scene = h.match(/^scene=(\w+)/)?.[1];
  if (scene && SCENES[scene]) return setScene(scene, true);
  if (h && h !== "hush" && /=/.test(h)) {
    const sc = {};
    for (const kv of h.split("&")) {
      const [k, v] = kv.split("=");
      const [x, y] = (v || "").split(",").map(Number);
      if (SOUNDS.some((s) => s.id === k) && Number.isFinite(x) && Number.isFinite(y)) sc[k] = [x, y];
    }
    SCENES.shared = sc;
    setScene("shared", true);
    return;
  }
  setScene(h === "hush" ? "hush" : "cabin", true);
}

// drag, and arrow keys for the keyboard
bodies.forEach((b) => {
  let drag = false;
  b.el.addEventListener("pointerdown", (e) => {
    drag = true;
    b.el.setPointerCapture(e.pointerId);
    b.el.classList.add("dragging");
    begin();
  });
  b.el.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const nx = (e.clientX - cx) / R, ny = (e.clientY - cy) / R;
    const d = Math.hypot(nx, ny), max = 1.32;
    const k = d > max ? max / d : 1;
    b.x = b.tx = nx * k;
    b.y = b.ty = ny * k;
  });
  const end = () => {
    if (!drag) return;
    drag = false;
    b.el.classList.remove("dragging");
    document.querySelectorAll(".scenes button").forEach((btn) => btn.setAttribute("aria-current", "false"));
    saveRoom();
  };
  b.el.addEventListener("pointerup", end);
  b.el.addEventListener("pointercancel", end);
  b.el.addEventListener("keydown", (e) => {
    const step = e.shiftKey ? 0.15 : 0.05;
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!mv) return;
    e.preventDefault();
    begin();
    b.tx = Math.max(-1.3, Math.min(1.3, b.tx + mv[0]));
    b.ty = Math.max(-1.3, Math.min(1.3, b.ty + mv[1]));
    saveRoom();
  });
});

// ---- audio -----------------------------------------------------------------------------------------------
let ac = null, master = null, playing = false;
const voice = {}; // per sound: its gain and panner, plus what its scheduler needs

function noiseBuffer(kind) {
  const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === "white") d[i] = w;
    else if (kind === "pink") {
      // Paul Kellet's pink noise filter
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    } else {
      last = (last + 0.02 * w) / 1.02; // brown: integrated white noise
      d[i] = last * 3.5;
    }
  }
  return buf;
}
const BUF = {};
function loop(kind) {
  const s = ac.createBufferSource();
  s.buffer = BUF[kind];
  s.loop = true;
  s.start(0, Math.random() * 3);
  return s;
}
function filt(type, freq, q = 0.7) {
  const f = ac.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  return f;
}
function amp(v) {
  const a = ac.createGain();
  a.gain.value = v;
  return a;
}
function chain(...nodes) {
  for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
  return nodes[nodes.length - 1];
}
// a short burst of noise through a filter, with a fast attack and decay: drops, crackles, clacks
function burst(out, at, { kind = "white", type = "bandpass", freq = 2000, q = 1, peak = 0.3, len = 0.02 }) {
  const s = ac.createBufferSource();
  s.buffer = BUF[kind];
  const e = ac.createGain();
  e.gain.setValueAtTime(0, at);
  e.gain.linearRampToValueAtTime(peak, at + 0.002);
  e.gain.exponentialRampToValueAtTime(0.0001, at + len);
  chain(s, filt(type, freq, q), e, out);
  s.start(at, Math.random() * 3, len + 0.05);
}

function startAudio() {
  ac = new (window.AudioContext || window.webkitAudioContext)();
  for (const k of ["white", "pink", "brown"]) BUF[k] = noiseBuffer(k);

  // the room: a short generated reverb around everything, then a gentle limiter
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4;
  master = amp(0.8);
  chain(comp, master, ac.destination);
  const bus = amp(1), wet = amp(0.22), verb = ac.createConvolver();
  const ir = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  }
  verb.buffer = ir;
  bus.connect(comp);
  chain(bus, verb, wet, comp);

  for (const b of bodies) {
    const pan = ac.createStereoPanner(), gain = amp(0);
    chain(gain, pan, bus);
    const v = (voice[b.id] = { gain, pan, out: amp(1) });
    v.out.connect(gain);
    build[b.id](v);
  }
}

const build = {
  rain(v) {
    chain(loop("pink"), filt("highpass", 450), filt("lowpass", 8000), amp(0.55), v.out);
  },
  wind(v) {
    v.band = filt("bandpass", 420, 0.9);
    v.gust = amp(0.5);
    chain(loop("pink"), v.band, v.gust, v.out);
    v.whistle = filt("bandpass", 1300, 9);
    chain(loop("white"), v.whistle, amp(0.05), v.gust);
  },
  fire(v) {
    chain(loop("brown"), filt("lowpass", 320), amp(0.55), v.out);
    chain(loop("white"), filt("highpass", 4200), amp(0.018), v.out);
  },
  sea(v) {
    v.lp = filt("lowpass", 300);
    v.swell = amp(0.2);
    chain(loop("brown"), v.lp, v.swell, v.out);
    v.foam = amp(0);
    chain(loop("white"), filt("highpass", 2200), v.foam, v.out);
  },
  train(v) {
    chain(loop("brown"), filt("lowpass", 130), amp(0.9), v.out);
    chain(loop("pink"), filt("bandpass", 320, 0.8), amp(0.12), v.out);
  },
  drone(v) {
    const lp = filt("lowpass", 520, 1.2);
    for (const [type, f, a] of [["sawtooth", 55, 0.16], ["sawtooth", 55.35, 0.16], ["triangle", 82.6, 0.22], ["sine", 110.2, 0.08]]) {
      const o = ac.createOscillator();
      o.type = type; o.frequency.value = f;
      chain(o, amp(a), lp);
      o.start();
    }
    const lfo = ac.createOscillator(), depth = amp(260);
    lfo.frequency.value = 0.045;
    chain(lfo, depth, lp.frequency);
    lfo.start();
    chain(lp, amp(0.7), v.out);
  },
};

// ---- the event clock: schedules sounds ahead and keeps the same events for the visuals -----------------------
const wall = () => performance.now() / 1000;
const atAudio = (t) => ac.currentTime + (t - wall()); // a wall-clock time as audio-clock time
const st = { rainNext: 0, crackNext: 0, popNext: 0, seaNext: 0, clackNext: 0, windNext: 0, wave: null };
const rate = (perSec) => -Math.log(1 - Math.random()) / perSec; // poisson spacing

function schedule() {
  const now = wall(), until = now + 0.15;
  const vol = Object.fromEntries(bodies.map((b) => [b.id, b.vol]));
  const sound = playing && ac;
  const v = voice;

  // rain: drops
  while (st.rainNext < until) {
    st.rainNext = Math.max(st.rainNext, now) + rate(38);
    if (sound && vol.rain > 0.01) burst(v.rain.out, atAudio(st.rainNext), { freq: 2200 + Math.random() * 5000, q: 2.5, peak: 0.05 + Math.random() * 0.22, len: 0.008 + Math.random() * 0.02 });
  }
  // fire: crackles and the odd pop
  while (st.crackNext < until) {
    st.crackNext = Math.max(st.crackNext, now) + rate(9);
    const t = st.crackNext;
    if (sound && vol.fire > 0.01) burst(v.fire.out, atAudio(t), { type: "highpass", freq: 1200 + Math.random() * 2200, peak: 0.15 + Math.random() * 0.5, len: 0.004 + Math.random() * 0.012 });
    bodies[2].fx.push({ kind: "spark", t });
  }
  while (st.popNext < until) {
    st.popNext = Math.max(st.popNext, now) + rate(0.45);
    if (sound && vol.fire > 0.01) burst(v.fire.out, atAudio(st.popNext), { kind: "brown", type: "lowpass", freq: 700, peak: 0.9, len: 0.05 });
  }
  // sea: one wave every 7 to 12 s; the swell opens the filter, the foam hisses at the crest
  if (st.seaNext < until) {
    const t = Math.max(st.seaNext, now), dur = 7 + Math.random() * 5, crest = t + dur * 0.42;
    st.wave = { t, dur, crest };
    bodies[3].fx.push({ kind: "wave", t, dur });
    if (sound) {
      const a = atAudio(t), c = atAudio(crest), e = atAudio(t + dur);
      v.sea.lp.frequency.setValueAtTime(260, a); v.sea.lp.frequency.linearRampToValueAtTime(1500, c); v.sea.lp.frequency.linearRampToValueAtTime(260, e);
      v.sea.swell.gain.setValueAtTime(0.18, a); v.sea.swell.gain.linearRampToValueAtTime(1, c); v.sea.swell.gain.linearRampToValueAtTime(0.18, e);
      v.sea.foam.gain.setValueAtTime(0, a); v.sea.foam.gain.linearRampToValueAtTime(0.05, c + 0.4); v.sea.foam.gain.linearRampToValueAtTime(0, c + 2.6);
    }
    st.seaNext = t + dur * 0.8;
  }
  // train: "ta-tak" over the rail joints, about once a second
  while (st.clackNext < until) {
    st.clackNext = Math.max(st.clackNext, now) + 1.05 + (Math.random() - 0.5) * 0.04;
    for (const off of [0, 0.15]) {
      const t = st.clackNext + off;
      if (sound && vol.train > 0.01) {
        burst(v.train.out, atAudio(t), { freq: 900, q: 2, peak: 0.5, len: 0.05 });
        burst(v.train.out, atAudio(t), { kind: "brown", type: "lowpass", freq: 160, peak: 1.4, len: 0.09 });
      }
      bodies[4].fx.push({ kind: "clack", t });
    }
  }
  // wind: the gusts wander
  if (st.windNext < until) {
    st.windNext = Math.max(st.windNext, now) + 1.6 + Math.random() * 2;
    if (sound) {
      const a = atAudio(st.windNext);
      v.wind.band.frequency.setTargetAtTime(240 + Math.random() * 700, a, 1.2);
      v.wind.gust.gain.setTargetAtTime(0.25 + Math.random() * 0.75, a, 1.4);
      v.wind.whistle.frequency.setTargetAtTime(900 + Math.random() * 1200, a, 2);
    }
    st.gust = 0.3 + Math.random() * 0.7;
  }
}
setInterval(schedule, 50);

function begin() {
  if (!ac) startAudio();
  if (ac.state === "suspended") ac.resume();
  playing = true;
  document.getElementById("enter").classList.add("gone");
  playBtn.setAttribute("aria-pressed", "true");
  playBtn.querySelector(".txt").textContent = "Listening";
}
function pause() {
  playing = false;
  ac?.suspend();
  playBtn.setAttribute("aria-pressed", "false");
  playBtn.querySelector(".txt").textContent = "Paused";
}

// ---- drawing -----------------------------------------------------------------------------------------------
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx = W / 2; cy = H * 0.53;
  R = Math.min(W * (W < 720 ? 0.3 : 0.4), H * 0.36); // phones: room enough for the parked sounds and their names
}
addEventListener("resize", resize);

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
};
const parts = { rain: [], wind: [], fire: [] };
let lastT = wall();

function draw() {
  const now = wall(), dt = Math.min(0.05, now - lastT);
  lastT = now;
  g.clearRect(0, 0, W, H);

  // the room: its edge, a few rings, the listener
  g.lineWidth = 1;
  for (const [r, a] of [[1, 0.22], [0.66, 0.07], [0.33, 0.07]]) {
    g.strokeStyle = `rgba(243,237,228,${a})`;
    g.setLineDash(r === 1 ? [2, 6] : []);
    g.beginPath(); g.arc(cx, cy, R * r, 0, Math.PI * 2); g.stroke();
  }
  g.setLineDash([]);
  g.fillStyle = "rgba(243,237,228,.9)";
  g.beginPath(); g.arc(cx, cy, 3, 0, Math.PI * 2); g.fill();
  g.font = "10px 'JetBrains Mono', monospace";
  g.fillStyle = "rgba(156,148,138,.9)";
  g.textAlign = "center";
  g.fillText("YOU", cx, cy + 20);

  for (const b of bodies) {
    b.x += (b.tx - b.x) * Math.min(1, dt * 4);
    b.y += (b.ty - b.y) * Math.min(1, dt * 4);
    b.vol = loudness(b);
    const px = cx + b.x * R, py = cy + b.y * R, v = b.vol;
    b.el.style.left = px + "px";
    b.el.style.top = py + "px";
    b.el.classList.toggle("silent", v === 0);
    b.lvl.textContent = v === 0 ? "silent" : `${Math.round(v * 100)}`.padStart(2, "0") + (b.x < -0.08 ? " · left" : b.x > 0.08 ? " · right" : "");
    b.el.setAttribute("aria-label", `${b.name}: ${v === 0 ? "silent" : `level ${Math.round(v * 100)}`}`);

    if (voice[b.id]) {
      voice[b.id].gain.gain.setTargetAtTime(v * b.level, ac.currentTime, 0.06);
      voice[b.id].pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, b.x * 1.1)), ac.currentTime, 0.06);
    }
    if (v > 0) {
      // the thread to you, and the body's own light
      g.strokeStyle = rgba(b.color, 0.06 + v * 0.22);
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(px, py); g.stroke();
      const glow = g.createRadialGradient(px, py, 0, px, py, 40 + v * 160);
      glow.addColorStop(0, rgba(b.color, 0.1 + v * 0.22));
      glow.addColorStop(1, rgba(b.color, 0));
      g.fillStyle = glow;
      g.beginPath(); g.arc(px, py, 40 + v * 160, 0, Math.PI * 2); g.fill();
    }
    if (v > 0) fx[b.id](b, px, py, v, now, dt);
    else if (b.fx.length) b.fx = [];
  }
  requestAnimationFrame(draw);
}

const fx = {
  rain(b, px, py, v, now, dt) {
    const p = parts.rain, n = still ? 0 : v * 90 * dt;
    const count = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    for (let i = 0; i < count; i++) p.push({ x: px + (Math.random() - 0.5) * 140, y: py - 90 - Math.random() * 40, s: 380 + Math.random() * 220 });
    g.strokeStyle = rgba(b.color, 0.25 + v * 0.5);
    g.beginPath();
    for (const d of p) { d.y += d.s * dt; d.x -= d.s * dt * 0.08; g.moveTo(d.x, d.y); g.lineTo(d.x + 1.6, d.y - 12); }
    g.stroke();
    parts.rain = p.filter((d) => d.y < py + 110);
  },
  wind(b, px, py, v, now, dt) {
    const p = parts.wind;
    if (!still && Math.random() < v * 3.2 * dt) p.push({ x: px - 80, y: py + (Math.random() - 0.5) * 90, t: now, len: 90 + Math.random() * 120, bend: (Math.random() - 0.5) * 50 });
    for (const l of p) {
      const age = now - l.t, a = Math.sin(Math.min(1, age / 2.6) * Math.PI) * (0.2 + v * 0.6);
      const x0 = l.x + age * 90 * (st.gust || 0.6) * 1.4;
      g.strokeStyle = rgba(b.color, a);
      g.beginPath(); g.moveTo(x0, l.y); g.quadraticCurveTo(x0 + l.len / 2, l.y + l.bend, x0 + l.len, l.y); g.stroke();
    }
    parts.wind = p.filter((l) => now - l.t < 2.6);
  },
  fire(b, px, py, v, now, dt) {
    const p = parts.fire;
    for (const e of b.fx.splice(0)) if (!still && v > 0 && Math.random() < 0.8) p.push({ x: px + (Math.random() - 0.5) * 16, y: py, vx: (Math.random() - 0.5) * 40, vy: -(50 + Math.random() * 110), t: e.t, life: 0.8 + Math.random() * 1.2 });
    for (const e of p) {
      const age = now - e.t;
      if (age < 0) continue;
      e.x += (e.vx + Math.sin(age * 6 + e.life * 9) * 18) * dt; e.y += e.vy * dt;
      const a = (1 - age / e.life) * (0.4 + v * 0.6);
      g.fillStyle = age < 0.08 ? rgba("#fff1d6", a) : rgba(b.color, a);
      g.fillRect(e.x, e.y, 2, 2);
    }
    parts.fire = p.filter((e) => now - e.t < e.life);
  },
  sea(b, px, py, v, now) {
    b.fx = b.fx.filter((w) => now - w.t < w.dur);
    for (const w of b.fx) {
      const k = (now - w.t) / w.dur;
      if (k < 0) continue;
      for (let j = 0; j < 3; j++) {
        const kk = k - j * 0.07;
        if (kk <= 0) continue;
        g.strokeStyle = rgba(b.color, Math.sin(kk * Math.PI) * (0.15 + v * 0.55) * (1 - j * 0.3));
        g.beginPath(); g.ellipse(px, py, 14 + kk * 150, 6 + kk * 46, 0, 0, Math.PI * 2); g.stroke();
      }
    }
  },
  train(b, px, py, v, now) {
    // a lit carriage passes, its windows brighten on each clack
    b.fx = b.fx.filter((c) => now - c.t < 0.4);
    const flash = b.fx.reduce((m, c) => (now >= c.t ? Math.max(m, 1 - (now - c.t) / 0.4) : m), 0);
    const off = still ? 0 : (now * 70) % 26;
    for (let k = -5; k <= 5; k++) {
      const x = px + k * 26 - off, edge = 1 - Math.abs(x - px) / 150;
      if (edge <= 0) continue;
      g.fillStyle = rgba(b.color, edge * (0.12 + v * 0.35 + flash * v * 0.4));
      g.fillRect(x - 8, py + 22, 16, 8);
    }
    g.strokeStyle = rgba(b.color, 0.1 + v * 0.25);
    g.beginPath(); g.moveTo(px - 150, py + 36); g.lineTo(px + 150, py + 36); g.stroke();
  },
  drone(b, px, py, v, now) {
    const r = 34 + v * 26 + Math.sin(now * 0.9) * 3;
    g.strokeStyle = rgba(b.color, 0.15 + v * 0.5);
    g.setLineDash([3, 9]);
    g.lineDashOffset = still ? 0 : -now * 8;
    g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    g.strokeStyle = rgba(b.color, 0.08 + v * 0.2);
    g.beginPath(); g.arc(px, py, r * 1.6 + Math.sin(now * 0.45) * 5, 0, Math.PI * 2); g.stroke();
  },
};

// ---- controls ----------------------------------------------------------------------------------------------
const playBtn = document.getElementById("play");
playBtn.addEventListener("click", () => (playing ? pause() : begin()));
document.getElementById("begin").addEventListener("click", begin);
document.getElementById("volume").addEventListener("input", (e) => {
  if (master) master.gain.setTargetAtTime((e.target.value / 100) * 0.8, ac.currentTime, 0.05);
});
document.querySelectorAll(".scenes button").forEach((btn) =>
  btn.addEventListener("click", () => {
    setScene(btn.dataset.scene);
    begin();
  }),
);
const share = document.getElementById("share");
share.addEventListener("click", async () => {
  saveRoom();
  try {
    await navigator.clipboard.writeText(location.href);
    share.textContent = "Link copied";
  } catch {
    share.textContent = "Copy the address bar";
  }
  setTimeout(() => (share.textContent = "Copy this room"), 1800);
});

resize();
loadRoom();
requestAnimationFrame(draw);
