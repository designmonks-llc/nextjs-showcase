// A field of dots that ripples from every beat: the steady tempo pulses from the centre, a click sends one from there.
const cv = document.getElementById("field");
const ctx = cv.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const bpm = document.getElementById("bpm"), bpmOut = document.getElementById("bpm-out"), beatsEl = document.getElementById("beats");
let W, H, dpr, dots = [], rings = [], beats = 0, last = 0;

function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
  dots = [];
  const gap = 28 * dpr;
  for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) dots.push([x, y]);
}
function beat(x, y, strong) {
  rings.push({ x, y, t: performance.now(), strong });
  if (strong) beatsEl.textContent = ++beats;
}
function frame(now) {
  const period = 60000 / Number(bpm.value);
  if (now - last > period) { last = now; beat(W * 0.72, H * 0.45, false); }
  rings = rings.filter((r) => now - r.t < 2600);
  ctx.clearRect(0, 0, W, H);
  for (const [x, y] of dots) {
    let lift = 0;
    for (const r of rings) {
      const radius = ((now - r.t) / 1000) * 520 * dpr;
      const d = Math.hypot(x - r.x, y - r.y);
      const fade = 1 - (now - r.t) / 2600;
      lift += Math.exp(-((d - radius) ** 2) / (2 * (26 * dpr) ** 2)) * fade * (r.strong ? 1 : 0.45);
    }
    const a = 0.12 + Math.min(1, lift) * 0.85;
    ctx.fillStyle = lift > 0.05 ? `rgba(255,90,54,${a})` : `rgba(246,241,236,${a})`;
    const s = (1.2 + lift * 2.6) * dpr;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
  if (!still) requestAnimationFrame(frame);
}
bpm.addEventListener("input", () => (bpmOut.textContent = bpm.value));
addEventListener("pointerdown", (e) => { if (!e.target.closest("button, input, a")) beat(e.clientX * dpr, e.clientY * dpr, true); });
document.getElementById("beat").addEventListener("click", () => beat(W * 0.72, H * 0.45, true));
addEventListener("resize", resize);
resize();
requestAnimationFrame(frame);
