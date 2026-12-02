import { siteById } from "@/data/sites"

const MIN = 60_000

/** How long ago, short: "12 min", "3 h", "2 d". */
export function since(now: number, t: number) {
  const m = Math.max(0, Math.round((now - t) / MIN))
  if (m < 1) return "just now"
  if (m < 60) return `${m} min`
  if (m < 48 * 60) return `${Math.round(m / 60)} h`
  return `${Math.round(m / 1440)} d`
}

/** Time until, short: "in 25 min", "in 3 h", "overdue". */
export function until(now: number, t: number) {
  const m = Math.round((t - now) / MIN)
  if (m < 0) return "overdue"
  if (m < 60) return `in ${m} min`
  if (m < 48 * 60) return `in ${Math.round(m / 60)} h`
  return `in ${Math.round(m / 1440)} d`
}

export const clock = (t: number) => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
export const day = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" })

export function siteLabel(id: string) {
  const s = siteById(id)
  return s ? `${id}, ${s.city}` : id
}

export const STATES: Record<string, string> = { IL: "Illinois", WI: "Wisconsin", IN: "Indiana", KY: "Kentucky", OH: "Ohio" }
export const stateOf = (siteId: string) => siteId.slice(0, 2)
