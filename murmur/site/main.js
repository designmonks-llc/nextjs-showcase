// Murmur: arrange the sounds around you. You sit in the centre of a dark liquid floor; each sound is a glowing orb
// you drag across it. Closer is louder, left and right are heard from that side, past the edge is silence.
import { createEngine } from "./audio.js";
import { createFloor } from "./floor.js";

const SOUNDS = [
  { id: "rain", name: "Rain", color: "#8fb8ff", level: 0.55 },
  { id: "wind", name: "Wind", color: "#dfe4ec", level: 0.7 },
  { id: "fire", name: "Fire", color: "#ff7a3d", level: 0.9 },
  { id: "sea", name: "Sea", color: "#4fd1c5", level: 0.75 },
  { id: "train", name: "Night train", color: "#ffc857", level: 0.8 },
  { id: "drone", name: "Drone", color: "#b28cff", level: 0.32 },
];
// positions in room units: the centre is 0,0, the edge is 1, the second number grows towards you
const SCENES = {
  cabin: { turn: 0, at: { fire: [0.12, 0.22], rain: [-0.42, -0.3], wind: [0.62, -0.18], drone: [-0.2, 0.7] } },
  train: { turn: 0.22, at: { train: [0.08, 0.3], rain: [-0.5, -0.22], drone: [0.46, -0.42] } },
  harbour: { turn: -0.22, at: { sea: [0.02, 0.42], wind: [-0.55, -0.15], drone: [0.38, -0.5], rain: [0.78, 0.35] } },
  hush: { turn: 0, at: {} },
};

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wall = () => performance.now() / 1000;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const $ = (s) => document.querySelector(s);

// silent sounds wait just outside the room: three on each side, or on a tall screen three above and three below
const portrait = () => innerHeight > innerWidth * 1.15;
const parked = (i) => {
  if (portrait()) return [((i % 3) - 1) * 0.62, i < 3 ? -1.3 : 1.3];
  const side = i % 2 ? 1 : -1, row = Math.floor(i / 2) - 1;
  const a = (side > 0 ? 0 : Math.PI) + side * row * 0.42;
  return [Math.cos(a) * 1.22, Math.sin(a) * 1.22];
};
const loudness = (b) => {
  const d = Math.hypot(b.x, b.y);
  return d >= 1 ? 0 : Math.pow(1 - d, 1.4);
};

// ---- the sounds and their labels ------------------------------------------------------------------------------
const bodiesEl = $(".bodies");
const bodies = SOUNDS.map((s, i) => {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "body";
  el.style.setProperty("--c", s.color);
  const dot = document.createElement("span"), name = document.createElement("span"), lvl = document.createElement("span");
  dot.className = "dot"; name.className = "name"; lvl.className = "lvl";
  name.textContent = s.name;
  el.append(dot, name, lvl);
  bodiesEl.append(el);
  const [x, y] = parked(i);
  return { ...s, i, el, lvl, x, y, tx: x, ty: y, vol: 0, trim: 1, tone: 1, dragging: false };
});

// ---- sound, and the floor that shows it --------------------------------------------------------------------------
const floor = createFloor($("#room"), SOUNDS);
document.documentElement.classList.toggle("flat", !floor);
const byId = Object.fromEntries(bodies.map((b) => [b.id, b]));
const near = (b, r) => [b.x + (Math.random() - 0.5) * r, b.y + (Math.random() - 0.5) * r];
const engine = createEngine(SOUNDS.map((s) => s.id), (kind, t, a) => {
  if (!floor) return;
  if (kind === "rain") floor.ripple("rain", ...near(byId.rain, 0.34), t, a * (0.4 + byId.rain.vol));
  else if (kind === "fire") floor.ember(byId.fire.x, byId.fire.y, t, a * byId.fire.vol);
  else if (kind === "pop") { floor.ripple("pop", byId.fire.x, byId.fire.y, t, byId.fire.vol); floor.ember(byId.fire.x, byId.fire.y, t, 2); }
  else if (kind === "wave") floor.ripple("wave", byId.sea.x, byId.sea.y, t, 0.5 + byId.sea.vol);
  else if (kind === "clack") floor.ripple("clack", byId.train.x, byId.train.y, t, a * (0.4 + byId.train.vol));
});

let W = 0, H = 0, wake = 0, wakeAt = -1, hover = null;
function resize() {
  const turned = W && portrait() !== W < H * 0.87;
  W = innerWidth; H = innerHeight;
  if (floor) floor.resize(W, H);
  // the phone turned: the silent sounds move to their new waiting places
  if (turned) for (const b of bodies) if (Math.hypot(b.tx, b.ty) >= 1) [b.tx, b.ty] = parked(b.i);
}
addEventListener("resize", resize);

// where a room point is on screen: through the camera, or on the flat room without WebGL
function toScreen(x, y) {
  if (floor) return floor.project(x, y);
  const R = Math.min(W * (W < 720 ? 0.3 : 0.38), H * 0.34);
  return { x: W / 2 + x * R, y: H * 0.52 + y * R };
}
function fromScreen(cx, cy) {
  if (floor) {
    const p = floor.pick(cx, cy);
    return p && [p.x, p.z];
  }
  const R = Math.min(W * (W < 720 ? 0.3 : 0.38), H * 0.34);
  return [(cx - W / 2) / R, (cy - H * 0.52) / R];
}

// ---- scenes and the shared room ------------------------------------------------------------------------------------
function setScene(name, instant) {
  const sc = SCENES[name] || SCENES.hush;
  bodies.forEach((b) => {
    const p = sc.at[b.id] || parked(b.i);
    b.tx = p[0]; b.ty = p[1];
    if (instant) { b.x = b.tx; b.y = b.ty; }
  });
  document.querySelectorAll(".scenes button").forEach((btn) => btn.setAttribute("aria-current", String(btn.dataset.scene === name)));
  floor?.look(0, 0, sc.turn ?? 0);
  if (!instant) saveRoom(name);
}
function saveRoom(scene) {
  const parts = bodies.filter((b) => Math.hypot(b.tx, b.ty) < 1).map((b) => `${b.id}=${b.tx.toFixed(2)},${b.ty.toFixed(2)}`);
  history.replaceState(null, "", `#${scene ? `scene=${scene}` : parts.join("&") || "hush"}`);
}
function loadRoom() {
  const h = decodeURIComponent(location.hash.slice(1));
  const scene = h.match(/^scene=(\w+)/)?.[1];
  if (scene && SCENES[scene]) return setScene(scene, true);
  if (h && h !== "hush" && /=/.test(h)) {
    const at = {};
    for (const kv of h.split("&")) {
      const [k, v] = kv.split("=");
      const [x, y] = (v || "").split(",").map(Number);
      if (byId[k] && Number.isFinite(x) && Number.isFinite(y)) at[k] = [clamp(x, -1.3, 1.3), clamp(y, -1.3, 1.3)];
    }
    SCENES.shared = { turn: 0, at };
    return setScene("shared", true);
  }
  setScene(h === "hush" ? "hush" : "cabin", true);
}
const unmarkScenes = () => document.querySelectorAll(".scenes button").forEach((btn) => btn.setAttribute("aria-current", "false"));

// ---- entering, playing ---------------------------------------------------------------------------------------------
const playBtn = $("#play");
function begin() {
  // the room opens first; if sound can't start here, say so rather than leave you at the door
  try {
    engine.play();
  } catch (e) {
    console.error(e);
    $("#note").textContent = "Sound couldn't start in this browser, but you can still arrange the room.";
  }
  if (wakeAt < 0) {
    wakeAt = wall();
    floor?.ripple("touch", 0, 0, wakeAt + 0.2, 1.6);
  }
  $("#enter").classList.add("gone");
  document.documentElement.classList.add("awake");
  playBtn.setAttribute("aria-pressed", "true");
  playBtn.querySelector(".txt").textContent = "Listening";
}
function pause() {
  engine.pause();
  playBtn.setAttribute("aria-pressed", "false");
  playBtn.querySelector(".txt").textContent = "Paused";
}
playBtn.addEventListener("click", () => (engine.playing ? pause() : begin()));
$("#begin").addEventListener("click", begin);
$("#volume").addEventListener("input", (e) => engine.volume(e.target.value / 100));
document.querySelectorAll(".scenes button").forEach((btn) =>
  btn.addEventListener("click", () => {
    closePanel();
    setScene(btn.dataset.scene);
    begin();
  }),
);
const share = $("#share");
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

// ---- dragging the sounds, and the panel for one sound ----------------------------------------------------------------
const panel = $("#panel");
let open = null;
function openPanel(b) {
  open = b;
  panel.style.setProperty("--c", b.color);
  panel.querySelector(".pname").textContent = b.name;
  panel.querySelector("#trim").value = Math.round(b.trim * 100);
  panel.querySelector("#tone").value = Math.round(b.tone * 100);
  panel.hidden = false;
  panel.querySelector("#trim").focus({ preventScroll: true });
}
function closePanel() {
  if (!open) return;
  const b = open;
  open = null;
  panel.hidden = true;
  b.el.focus({ preventScroll: true });
}
panel.querySelector("#trim").addEventListener("input", (e) => open && (open.trim = e.target.value / 100));
panel.querySelector("#tone").addEventListener("input", (e) => open && (open.tone = e.target.value / 100));
panel.querySelector("#away").addEventListener("click", () => {
  if (!open) return;
  const [x, y] = parked(open.i);
  open.tx = x; open.ty = y;
  unmarkScenes();
  saveRoom();
  closePanel();
});
panel.querySelector("#close").addEventListener("click", closePanel);
addEventListener("keydown", (e) => e.key === "Escape" && closePanel());
addEventListener("pointerdown", (e) => {
  if (open && !panel.contains(e.target) && !e.target.closest(".body")) closePanel();
});

bodies.forEach((b) => {
  let start = null;
  b.el.addEventListener("pointerenter", () => (hover = b.id));
  b.el.addEventListener("pointerleave", () => hover === b.id && (hover = null));
  b.el.addEventListener("pointerdown", (e) => {
    start = { x: e.clientX, y: e.clientY, moved: false };
    b.el.setPointerCapture(e.pointerId);
    b.dragging = true;
    b.el.classList.add("dragging");
    begin();
  });
  b.el.addEventListener("pointermove", (e) => {
    if (!start) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) start.moved = true;
    if (!start.moved) return;
    const p = fromScreen(e.clientX, e.clientY);
    if (!p) return;
    const d = Math.hypot(p[0], p[1]), k = d > 1.32 ? 1.32 / d : 1;
    b.tx = p[0] * k; b.ty = p[1] * k;
    if (open === b) closePanel();
  });
  const end = (e) => {
    if (!start) return;
    const moved = start.moved;
    start = null;
    b.dragging = false;
    b.el.classList.remove("dragging");
    if (moved) {
      floor?.ripple("touch", b.tx, b.ty, wall(), 0.8); // setting it down disturbs the water
      unmarkScenes();
      saveRoom();
    } else if (e.type === "pointerup") open === b ? closePanel() : openPanel(b);
  };
  b.el.addEventListener("pointerup", end);
  b.el.addEventListener("pointercancel", end);
  // keyboard: arrows move it, Enter opens its panel (the button's click)
  b.el.addEventListener("click", (e) => e.detail === 0 && (open === b ? closePanel() : openPanel(b)));
  b.el.addEventListener("keydown", (e) => {
    const step = e.shiftKey ? 0.15 : 0.05;
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!mv) return;
    e.preventDefault();
    begin();
    b.tx = clamp(b.tx + mv[0], -1.3, 1.3);
    b.ty = clamp(b.ty + mv[1], -1.3, 1.3);
    unmarkScenes();
    saveRoom();
  });
});

// touching the empty floor sends a ripple; the camera leans with the pointer
$("#room").addEventListener("pointerdown", (e) => {
  const p = fromScreen(e.clientX, e.clientY);
  if (p && floor && wakeAt >= 0) floor.ripple("touch", p[0], p[1], wall(), 1);
});
addEventListener("pointermove", (e) => floor?.look((e.clientX / W - 0.5) * 2, (e.clientY / H - 0.5) * 2));

// ---- the frame ----------------------------------------------------------------------------------------------------
let last = wall();
function frame() {
  const now = wall(), dt = Math.min(0.05, now - last);
  last = now;
  const k = still ? 1 : 1 - Math.pow(1 - 0.09, dt * 60);
  engine.measure();
  for (const b of bodies) {
    b.x += (b.tx - b.x) * (b.dragging ? Math.min(1, k * 3) : k);
    b.y += (b.ty - b.y) * (b.dragging ? Math.min(1, k * 3) : k);
    b.vol = loudness(b);
    engine.set(b.id, b.vol * b.level * b.trim, clamp(b.x * 1.1, -1, 1), b.tone);
    const p = toScreen(b.x, b.y);
    b.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    b.el.classList.toggle("silent", b.vol === 0);
    const lv = Math.round(b.vol * b.trim * 100);
    b.lvl.textContent = b.vol === 0 ? "silent" : `${String(lv).padStart(2, "0")}${b.x < -0.08 ? " · left" : b.x > 0.08 ? " · right" : ""}`;
    b.el.setAttribute("aria-label", `${b.name}: ${b.vol === 0 ? "silent" : `level ${lv}`}. Drag, or use the arrow keys, to move it; press Enter to tune it.`);
  }
  if (open) {
    const p = toScreen(open.x, open.y);
    const left = clamp(p.x + 28, 16, W - panel.offsetWidth - 16), top = clamp(p.y - panel.offsetHeight - 24, 16, H - panel.offsetHeight - 16);
    panel.style.transform = `translate(${left.toFixed(0)}px, ${top.toFixed(0)}px)`;
  }
  if (wakeAt >= 0) wake = still ? 1 : clamp((now - wakeAt) / 2.6, 0, 1);
  const shown = wakeAt >= 0 ? 1 - Math.pow(1 - wake, 3) : 0.16; // before you enter, the room waits dimly
  floor?.render(now, dt, { bodies, wake: shown, gust: engine.gust, meter: engine.meter, hover, still });
  requestAnimationFrame(frame);
}

resize();
loadRoom();
requestAnimationFrame(frame);
document.documentElement.classList.add("ready");
