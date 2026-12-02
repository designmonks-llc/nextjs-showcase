// Inferno colour ramp, the standard palette for thermal imagery.
const INFERNO = [
  [0, 0, 4], [31, 12, 72], [85, 15, 109], [136, 34, 106], [186, 54, 85],
  [227, 89, 51], [249, 140, 10], [249, 201, 50], [252, 255, 164],
]

export function inferno(t: number) {
  const x = Math.max(0, Math.min(1, t)) * (INFERNO.length - 1)
  const i = Math.floor(x)
  const f = x - i
  const a = INFERNO[i]
  const b = INFERNO[Math.min(i + 1, INFERNO.length - 1)]
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",")})`
}

// Normal sites sit in the visible purple band; flagged ones climb toward yellow.
export const heatColor = (delta: number) => inferno(0.24 + (Math.min(delta, 40) / 40) * 0.72)

export function money(v: number) {
  const sign = v < 0 ? "-" : ""
  const a = Math.abs(v)
  return a >= 1e6 ? `${sign}$${(a / 1e6).toFixed(2)}M` : `${sign}$${Math.round(a / 1e3)}k`
}

export const ago = (s: number) => (s < 60 ? `${s}s ago` : `${Math.round(s / 60)} min ago`)

// Small deterministic random so sample data is stable across reloads.
export function seeded(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
