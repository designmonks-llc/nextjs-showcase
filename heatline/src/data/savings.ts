import { money } from "@/lib/format"

export interface SavingsInput {
  key: SavingsKey
  label: string
  min: number
  max: number
  step: number
  value: number
  format: (v: number) => string
  note: string
}
export type SavingsKey = "hours" | "cost" | "cut" | "maint" | "mcut" | "sys"

export const SAVINGS_INPUTS: SavingsInput[] = [
  { key: "hours", label: "Unplanned outage hours per year, whole region", min: 10, max: 200, step: 5, value: 60, format: (v) => `${v} hrs`, note: "Assumption. Replace with the region's outage log." },
  { key: "cost", label: "Cost of one hour of downtime", min: 10000, max: 50000, step: 1000, value: 25000, format: (v) => `$${v / 1000}k`, note: "Sprint brief range: $10k to $50k per hour." },
  { key: "cut", label: "Downtime prevented by early detection", min: 10, max: 50, step: 1, value: 40, format: (v) => `${v}%`, note: "Sprint brief: 35% to 50% less unplanned downtime." },
  { key: "maint", label: "Yearly maintenance spend, whole region", min: 500000, max: 10000000, step: 100000, value: 3200000, format: money, note: "Assumption. Replace with the real budget line." },
  { key: "mcut", label: "Maintenance cost reduction", min: 5, max: 30, step: 1, value: 25, format: (v) => `${v}%`, note: "Sprint brief: 25% to 30% from just-in-time repairs." },
  { key: "sys", label: "Year-one system cost", min: 100000, max: 2000000, step: 50000, value: 450000, format: money, note: "See the setup cost breakdown. All assumptions." },
]

export type Savings = Record<SavingsKey, number>

export function computeSavings(v: Savings) {
  const downtime = v.hours * (v.cut / 100) * v.cost
  const maintenance = v.maint * (v.mcut / 100)
  const total = downtime + maintenance
  return {
    downtime,
    maintenance,
    net: total - v.sys,
    paybackMonths: total > 0 ? v.sys / (total / 12) : Infinity,
    hoursAvoided: Math.round(v.hours * (v.cut / 100)),
  }
}

// Year-one setup cost. Sums to the $450k default above. Every line is an assumption.
export const SETUP_COSTS = [
  { item: "Edge compute boxes", detail: "14 MTSOs at about $6k each", amount: 84000 },
  { item: "Thermal camera upgrades", detail: "18 patrol robots at about $4.5k each", amount: 81000 },
  { item: "Integration work", detail: "CCTV, badge, asset, maintenance and ticketing systems", amount: 120000 },
  { item: "Cloud and model hosting", detail: "Year one, including storage of findings", amount: 60000 },
  { item: "Pilot team", detail: "Two engineers for six months, part time", amount: 105000 },
]
