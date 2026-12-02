import { seeded } from "@/lib/format"
import type { Site } from "./types"

export const STATES = [
  { code: "IL", name: "Illinois", cities: ["Chicago", "Joliet", "Aurora", "Rockford", "Peoria", "Naperville"], mtsos: 4, hubs: 96 },
  { code: "WI", name: "Wisconsin", cities: ["Milwaukee", "Madison", "Green Bay", "Kenosha"], mtsos: 2, hubs: 46 },
  { code: "IN", name: "Indiana", cities: ["Indianapolis", "Fort Wayne", "Evansville", "South Bend"], mtsos: 3, hubs: 38 },
  { code: "KY", name: "Kentucky", cities: ["Louisville", "Lexington", "Bowling Green"], mtsos: 2, hubs: 26 },
  { code: "OH", name: "Ohio", cities: ["Columbus", "Cincinnati", "Toledo", "Dayton"], mtsos: 3, hubs: 100 },
]

const rand = seeded(7)

export const SITES: Site[] = STATES.flatMap((st) => [
  ...Array.from({ length: st.mtsos }, (_, i) => ({
    id: `${st.code}-MTSO-${String(i + 1).padStart(2, "0")}`,
    type: "MTSO" as const,
    state: st.code,
    city: st.cities[i % st.cities.length],
    delta: 1 + rand() * 6,
  })),
  ...Array.from({ length: st.hubs }, (_, i) => ({
    id: `${st.code}-iEN-${String(i + 1).padStart(3, "0")}`,
    type: "iEN Hub" as const,
    state: st.code,
    city: st.cities[Math.floor(rand() * st.cities.length)],
    delta: rand() * 7,
  })),
])

export const siteById = (id: string) => SITES.find((s) => s.id === id)
