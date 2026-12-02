import { Database, ClipboardList, IdCard, type LucideIcon, Bot, Ticket, Video } from "lucide-react"
import type { PhotoKey, Site } from "./types"
import { SITES } from "./sites"

export interface Source {
  icon: LucideIcon
  name: string
  provides: string
  connected: boolean
  sync: string
  volume: string
  role: "Detect" | "Enrich" | "Output"
  fields: string[]
  cadence: string
  covers: string
}

// Systems Heatline reads from or writes to. All sample connections.
export const SOURCES: Source[] = [
  { icon: Video, name: "CCTV / video system", provides: "Visible frames, one per camera every 30s", connected: true, sync: "12s ago", volume: "2,140 cameras", role: "Detect",
    fields: ["camera_id", "site_id", "frame_jpeg", "captured_at"], cadence: "Pulled every 30 seconds per camera", covers: "All 14 MTSOs, 212 iEN Hubs" },
  { icon: Bot, name: "Robot fleet", provides: "Thermal frames and patrol logs", connected: true, sync: "3 min ago", volume: "18 robots", role: "Detect",
    fields: ["robot_id", "route_id", "thermal_frame", "rack_position", "captured_at"], cadence: "Pushed at the end of each patrol pass", covers: "All 14 MTSOs" },
  { icon: IdCard, name: "Security / badge system", provides: "Door and badge events", connected: true, sync: "4s ago", volume: "1,310 doors", role: "Detect",
    fields: ["door_id", "badge_id", "event", "at"], cadence: "Streamed in real time", covers: "All 14 MTSOs" },
  { icon: Database, name: "Asset database", provides: "Asset records by rack position", connected: true, sync: "1h ago", volume: "41,200 assets", role: "Enrich",
    fields: ["asset_id", "model", "site_id", "rack_position", "status"], cadence: "Nightly sync, plus on-demand lookup", covers: "All sites" },
  { icon: ClipboardList, name: "Maintenance history", provides: "Past work orders", connected: true, sync: "1h ago", volume: "6 years", role: "Enrich",
    fields: ["asset_id", "work_order_id", "fault_code", "closed_at"], cadence: "Nightly sync", covers: "All sites" },
  { icon: Ticket, name: "Ticketing system", provides: "Creates and updates tickets", connected: true, sync: "Live", volume: "Two-way", role: "Output",
    fields: ["ticket_id", "asset_id", "priority", "window", "team"], cadence: "Real time, on approval", covers: "Maintenance, security and site teams" },
]

export const CONNECTORS = ["Drone inspection", "Vibration sensors", "Building management system", "Fire panel", "Power monitoring (SCADA)"]

export interface Feed {
  name: string
  kind: "thermal" | "visible"
  online: boolean
  scanned: number
  photo: PhotoKey
  pos: string
  alertId?: string
}

const SHOTS: { photo: PhotoKey; pos: string }[] = [
  { photo: "hall", pos: "20% 50%" }, { photo: "rack", pos: "10% 30%" }, { photo: "cables", pos: "70% 50%" },
  { photo: "whitehall", pos: "50% 62%" }, { photo: "rack", pos: "60% 80%" }, { photo: "cables", pos: "30% 40%" },
  { photo: "whitehall", pos: "50% 22%" }, { photo: "rack", pos: "95% 50%" },
]

// Cameras and robots per site, generated so every site has a believable set.
export function feedsFor(site: Site, alerts: { id: string; site: string; cam: string; photo: PhotoKey; spot: { x: number; y: number }; visual: string }[]): Feed[] {
  const idx = SITES.indexOf(site)
  const mtso = site.type === "MTSO"
  const feeds: Feed[] = Array.from({ length: mtso ? 8 : 3 }, (_, i) => ({
    name: `FIXED CAM ${String(i * 3 + 3).padStart(2, "0")}`,
    kind: i % 3 === 1 ? "thermal" : "visible",
    online: !(i === 5 && idx % 2),
    scanned: 8 + ((i * 7 + idx) % 50),
    ...SHOTS[(i + idx) % SHOTS.length],
  }))
  if (mtso) {
    for (let i = 0; i < 2; i++) feeds.push({ name: `ROBOT PATROL CAM ${i + 1}`, kind: "thermal", online: true, scanned: 60 + i * 140, ...SHOTS[(i * 3 + idx + 1) % SHOTS.length] })
  }
  // Make sure the camera named in an open alert exists and points at it.
  for (const a of alerts.filter((x) => x.site === site.id)) {
    let f = feeds.find((x) => x.name === a.cam)
    if (!f) {
      f = { name: a.cam, kind: "visible", online: true, scanned: 14, photo: a.photo, pos: "50% 50%" }
      feeds.unshift(f)
    }
    Object.assign(f, { kind: a.visual === "thermal" ? "thermal" : "visible", online: true, photo: a.photo, pos: `${a.spot.x}% ${a.spot.y}%`, alertId: a.id })
  }
  return feeds
}
