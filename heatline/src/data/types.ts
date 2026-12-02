export type Area = "equipment" | "security" | "operations"
export type Severity = "critical" | "warning"
export type PhotoKey = "rack" | "hall" | "cables" | "whitehall"
export type Team = "Maintenance" | "Security operations" | "Site operations"

export interface Site {
  id: string
  type: "MTSO" | "iEN Hub"
  state: string
  city: string
  delta: number
}

export interface Fact {
  label: string
  value: string
  tone?: "heat"
}

export interface Alert {
  id: string
  area: Area
  severity: Severity
  site: string
  asset: string
  cam: string
  title: string
  kind: string
  confidence: number
  reasons: string[]
  action: string
  facts: Fact[]
  /** thermal = filtered thermal frame, visible = normal camera frame */
  visual: "thermal" | "visible"
  photo: PhotoKey
  /** Centre of the finding, as percentages of the photo. w is the hotspot size. */
  spot: { x: number; y: number; w: number }
  box: { w: number; h: number; dashed?: boolean }
  tag: { title: string; detail: string; below?: boolean; right?: boolean }
  /** Darken and blur the frame, for a blocked camera. */
  obstructed?: boolean
  trend?: { peak: number; baseline: number }
  timeline?: { at: string; text: string; source: string }[]
  team: Team
  window: string
  /** Minutes before page load that the finding was raised. Sample data only. */
  ago?: number
  /** When it was raised (ms). Set by the store. */
  raisedAt?: number
}

/**
 * Where a ticket is. Crew steps (assigned, fixed) come from the team's own
 * ticketing system; "proven" is set by Heatline's follow-up camera or robot check.
 */
export type Stage = "sent" | "scheduled" | "fixed" | "proven" | "reopened"

export interface Ticket {
  id: string
  findingId: string
  /** Snapshot of the finding, kept so the ticket can show its evidence. */
  finding?: Alert
  site: string
  asset: string
  /** What the crew is asked to do, short. */
  what: string
  team: Team
  pri: "P1" | "P2"
  /** Work window agreed with the team, as shown to people. */
  window: string
  assignedTo?: string
  stage: Stage
  createdAt: number
  /** The next thing that should happen, used to sort the list. */
  next?: { label: string; at: number }
  /** Camera or robot that checks the fix. */
  checkBy: string
  history: { at: number; text: string }[]
  crewFound?: string
  /** Proof the asset is back to normal, e.g. "52 → 38 °C". */
  proof?: string
  closedAt?: number
  reading?: { before: number; after?: number; normal: number }
}

export interface Dismissed {
  id: string
  site: string
  title: string
  reason: string
  note?: string
  at: number
}
