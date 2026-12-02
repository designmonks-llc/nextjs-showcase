// Turns a real photo into a believable thermal frame of the same scene, so the
// visible and thermal views line up exactly. Brightness stands in for surface
// temperature (a simulation, not a measurement); the fault is added as a heat
// bloom at its known position.
import { LUT } from "./thermal"

export interface HeatSpot {
  /** Centre, % of the frame. */
  x: number
  y: number
  /** Size of the bloom, % of frame width and height. */
  w: number
  h: number
  /** 0..1, how hot the fault reads. */
  heat: number
}

const fields = new Map<string, { w: number; h: number; base: Float32Array }>()
const images = new Map<string, Promise<HTMLImageElement>>()

export function loadImage(src: string) {
  let p = images.get(src)
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = src
    })
    images.set(src, p)
  }
  return p
}

function boxBlur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length)
  const out = new Float32Array(src.length)
  for (let y = 0; y < h; y++) {
    let acc = 0
    for (let x = -r; x <= r; x++) acc += src[y * w + Math.min(w - 1, Math.max(0, x))]
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = acc / (2 * r + 1)
      acc += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / (2 * r + 1)
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]
    }
  }
  return out
}

/** Temperature-like field (0..1) from the photo's brightness, cached per photo and size. */
function baseField(img: HTMLImageElement, w: number) {
  const key = `${img.src}@${w}`
  const hit = fields.get(key)
  if (hit) return hit
  const h = Math.round((w * img.naturalHeight) / img.naturalWidth)
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const ctx = c.getContext("2d", { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, w, h)
  const px = ctx.getImageData(0, 0, w, h).data
  const lum = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) lum[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255
  // Thermal cameras see soft shapes, not fine texture: a light blur keeps the scene readable.
  const soft = boxBlur(lum, w, h, Math.max(1, Math.round(w / 480)))
  const wide = boxBlur(soft, w, h, Math.max(2, Math.round(w / 40)))
  // Stretch contrast between the 3rd and 97th percentile so every photo uses the full ramp.
  const sorted = Float32Array.from(soft).sort()
  const lo = sorted[Math.floor(sorted.length * 0.03)]
  const hi = sorted[Math.floor(sorted.length * 0.97)]
  const base = new Float32Array(w * h)
  for (let i = 0; i < base.length; i++) {
    const n = Math.max(0, Math.min(1, (soft[i] - lo) / (hi - lo || 1)))
    // Local contrast keeps rack edges visible; most of the frame stays cool so the fault stands out.
    const edge = Math.max(-0.08, Math.min(0.08, (soft[i] - wide[i]) * 0.6))
    base[i] = 0.08 + 0.4 * Math.pow(n, 1.6) + edge
  }
  const f = { w, h, base }
  fields.set(key, f)
  return f
}

/** Renders one thermal frame of the photo into ctx. Pass noise > 0 for a live sensor shimmer. */
export function renderPhotoThermal(ctx: CanvasRenderingContext2D, img: HTMLImageElement, spot: HeatSpot | null, w: number, noise = 0) {
  const { h, base } = baseField(img, w)
  if (ctx.canvas.width !== w || ctx.canvas.height !== h) {
    ctx.canvas.width = w
    ctx.canvas.height = h
  }
  const out = ctx.createImageData(w, h)
  const cx = spot ? (spot.x / 100) * w : 0
  const cy = spot ? (spot.y / 100) * h : 0
  const rx = spot ? Math.max(2, (spot.w / 100) * w * 0.42) : 1
  const ry = spot ? Math.max(2, (spot.h / 100) * h * 0.42) : 1
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      let v = base[i]
      if (spot) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
        v += spot.heat * (0.62 * Math.exp(-d) + 0.2 * Math.exp(-d / 7))
      }
      if (noise) v += (Math.random() - 0.5) * noise
      const q = Math.max(0, Math.min(255, Math.round(v * 255))) * 3
      out.data[i * 4] = LUT[q]
      out.data[i * 4 + 1] = LUT[q + 1]
      out.data[i * 4 + 2] = LUT[q + 2]
      out.data[i * 4 + 3] = 255
    }
  ctx.putImageData(out, 0, 0)
}
