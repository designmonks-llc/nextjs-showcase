import { seeded } from "@/lib/format"
import { SITES } from "./sites"

export interface Asset {
  id: string
  type: string
  site: string
  position: string
  temp: number | null
  baseline: number | null
  lastSeen: string
  status: "Normal" | "Watch" | "Alert" | "Missing"
  alertId?: string
}

const TYPES = [
  { type: "PDU", base: 38 }, { type: "UPS battery cabinet", base: 29 }, { type: "Rectifier shelf", base: 37 },
  { type: "Core router", base: 44 }, { type: "CRAC unit", base: 31 }, { type: "Aggregation switch", base: 42 },
]

const rand = seeded(42)
const mtsos = SITES.filter((s) => s.type === "MTSO")

const generated: Asset[] = Array.from({ length: 36 }, (_, i) => {
  const t = TYPES[i % TYPES.length]
  const site = mtsos[i % mtsos.length]
  const drift = rand() * 6 - 1
  return {
    id: `${t.type.split(" ")[0].toUpperCase().slice(0, 3)}-${String(1000 + i * 37).slice(-4)}`,
    type: t.type,
    site: site.id,
    position: `Row ${1 + (i % 12)}, Rack ${1 + ((i * 5) % 20)}`,
    temp: +(t.base + drift).toFixed(1),
    baseline: t.base,
    lastSeen: `${2 + Math.floor(rand() * 40)} min ago`,
    status: drift > 4.2 ? "Watch" : "Normal",
  }
})

// Assets tied to the sample alerts come first so the list tells the same story.
export const ASSETS: Asset[] = [
  { id: "PDU-B3", type: "PDU", site: "IL-MTSO-01", position: "Row 7, Rack 3", temp: 78.4, baseline: 41.2, lastSeen: "4 min ago", status: "Alert", alertId: "A-2041" },
  { id: "UPS-02", type: "UPS battery cabinet", site: "OH-MTSO-02", position: "Power room, cabinet 2", temp: 64.1, baseline: 29.5, lastSeen: "1 min ago", status: "Alert", alertId: "A-2038" },
  { id: "RTR-R14", type: "Core router", site: "IN-MTSO-01", position: "Row 9, Rack 9, U22", temp: null, baseline: 44, lastSeen: "3 days ago", status: "Missing", alertId: "O-4011" },
  { id: "RCK-02X", type: "Rack exhaust", site: "WI-iEN-017", position: "Rack 2", temp: 47.8, baseline: 36, lastSeen: "6 min ago", status: "Alert", alertId: "A-2033" },
  ...generated,
]
