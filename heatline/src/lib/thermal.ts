// Procedural thermal sensor. Builds a believable low-res temperature field
// (rack faces, panels) and renders it through an inferno ramp, the palette
// real thermal cameras use. No photos involved.

const RAMP = [
  [0, 0, 4], [31, 12, 72], [85, 15, 109], [136, 34, 106], [186, 54, 85],
  [227, 89, 51], [249, 140, 10], [249, 201, 50], [252, 255, 164],
]

// 256-entry lookup so rendering is a table read per pixel.
export const LUT = new Uint8ClampedArray(256 * 3)
for (let i = 0; i < 256; i++) {
  const t = (i / 255) * (RAMP.length - 1)
  const a = RAMP[Math.floor(t)]
  const b = RAMP[Math.min(Math.floor(t) + 1, RAMP.length - 1)]
  const f = t - Math.floor(t)
  for (let k = 0; k < 3; k++) LUT[i * 3 + k] = a[k] + (b[k] - a[k]) * f
}

export const T_MIN = 18
export const T_MAX = 82
export const toTemp = (v: number) => T_MIN + Math.max(0, Math.min(1, v)) * (T_MAX - T_MIN)

export interface Scene {
  w: number
  h: number
  base: Float32Array
  /** 0..1 mask of where the fault heats up. */
  hot: Float32Array
  /** Centre of the fault, as fractions of the frame. */
  spot: { x: number; y: number }
}

function rng(seed: number) {
  let s = seed % 2147483647 || 1
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

function blur(src: Float32Array, w: number, h: number) {
  const out = new Float32Array(src.length)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0
      let n = 0
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx
          const yy = y + dy
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue
          s += src[yy * w + xx]
          n++
        }
      out[y * w + x] = s / n
    }
  return out
}

/**
 * kind "rack": 2-4 rack faces, U-slot banding, a PDU strip per rack.
 * kind "panel": an electrical panel with breaker rows and a bus bar.
 * fault "pdu" is a tall narrow heat source, "block" a wide one (rectifier, UPS).
 */
export function makeScene(seed: number, kind: "rack" | "panel" = "rack", fault: "pdu" | "block" = "block", w = 128, h = 96): Scene {
  const r = rng(seed * 9301 + 49297)
  const base = new Float32Array(w * h)
  const hot = new Float32Array(w * h)
  const amb = r() * 0.08 - 0.04
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) base[y * w + x] = 0.1 + (1 - y / h) * 0.05

  let spot = { x: 0.5, y: 0.5 }
  if (kind === "rack") {
    const n = 2 + Math.floor(r() * 3)
    const gap = 6
    const rw = (w - gap * (n + 1)) / n
    const target = Math.floor(r() * n)
    for (let i = 0; i < n; i++) {
      const x0 = Math.round(gap + i * (rw + gap))
      const x1 = Math.round(x0 + rw)
      const top = 6 + Math.floor(r() * 4)
      const bottom = h - 4
      for (let y = top; y < bottom; y++) {
        const slot = Math.floor((y - top) / 4)
        const filled = (slot * 7 + i * 3 + seed) % 5 !== 0
        const load = filled ? 0.33 + ((slot * 13 + i * 7 + seed) % 9) / 60 : 0.24
        for (let x = x0; x < x1; x++) {
          let v = (y - top) % 4 === 0 ? load - 0.05 : load
          if (x - x0 < 2 || x1 - x < 2) v = 0.27
          if (x1 - x >= 2 && x1 - x < 5) v = 0.4 // PDU strip
          base[y * w + x] = v
        }
      }
      if (i === target) {
        const pdu = fault === "pdu"
        const cx = pdu ? x1 - 3.5 : x0 + rw * (0.3 + r() * 0.4)
        const cy = top + (bottom - top) * (0.25 + r() * 0.4)
        const rx = pdu ? 1.8 : rw * 0.22
        const ry = pdu ? 11 : 3.2
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            hot[y * w + x] = Math.exp(-d) + 0.25 * Math.exp(-d / 6)
          }
        spot = { x: cx / w, y: cy / h }
      }
    }
  } else {
    const x0 = 16
    const x1 = w - 16
    for (let y = 8; y < h - 8; y++)
      for (let x = x0; x < x1; x++) {
        let v = 0.22
        const row = Math.floor((y - 8) / 9)
        const inRow = (y - 8) % 9 > 1 && (y - 8) % 9 < 7
        const col = Math.floor((x - x0) / 8)
        if (inRow && (x - x0) % 8 > 1) v = 0.3 + ((row * 5 + col * 3 + seed) % 7) / 50
        if (Math.abs(x - w / 2) < 2) v = 0.42 // bus bar
        base[y * w + x] = v
      }
    const cx = x0 + 8 * (2 + Math.floor(r() * 8)) + 4
    const cy = 8 + 9 * (1 + Math.floor(r() * 6)) + 4
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const d = ((x - cx) / 4) ** 2 + ((y - cy) / 3) ** 2
        hot[y * w + x] = Math.exp(-d) + 0.3 * Math.exp(-d / 8)
      }
    spot = { x: cx / w, y: cy / h }
  }
  for (let i = 0; i < base.length; i++) base[i] += amb
  return { w, h, base: blur(blur(base, w, h), w, h), hot: blur(hot, w, h), spot }
}

/** Draws one sensor frame. Returns the hottest temperature in °C. */
export function renderScene(ctx: CanvasRenderingContext2D, scene: Scene, heat: number, img?: ImageData) {
  const { w, h, base, hot } = scene
  const data = img ?? ctx.createImageData(w, h)
  let max = 0
  for (let i = 0; i < w * h; i++) {
    const v = base[i] + hot[i] * heat * 0.62 + (Math.random() - 0.5) * 0.018
    if (v > max) max = v
    const q = Math.max(0, Math.min(255, Math.round(v * 255))) * 3
    data.data[i * 4] = LUT[q]
    data.data[i * 4 + 1] = LUT[q + 1]
    data.data[i * 4 + 2] = LUT[q + 2]
    data.data[i * 4 + 3] = 255
  }
  ctx.putImageData(data, 0, 0)
  return toTemp(max)
}

export const rampCss = `linear-gradient(to top, ${RAMP.map((c) => `rgb(${c.join(",")})`).join(",")})`
