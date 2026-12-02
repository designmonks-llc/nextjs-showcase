import type { Stage, Team, Ticket } from "./types"

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

export const CREWS: Record<Team, string[]> = {
  Maintenance: ["J. Okafor", "M. Brandt", "T. Harris", "K. Nowak", "L. Ortiz"],
  "Security operations": ["R. Delgado", "L. Ortiz", "A. Mensah"],
  "Site operations": ["D. Shah", "P. Lindqvist", "A. Mensah"],
}

interface Seed {
  id: string
  findingId: string
  site: string
  asset: string
  what: string
  team: Team
  pri?: "P1" | "P2"
  window: string
  stage: Stage
  assignedTo?: string
  checkBy: string
  /** Minutes from page load until the next step. */
  nextIn?: number
  nextLabel?: string
  /** Days before page load the ticket was closed. */
  closedDaysAgo?: number
  crewFound?: string
  proof?: string
  reading?: Ticket["reading"]
}

const SEEDS: Seed[] = [
  // Fixed by the crew, waiting for Heatline's follow-up check
  { id: "MT-88414", findingId: "A-2029", site: "OH-MTSO-03", asset: "Breaker panel 2B", what: "Breaker panel 2B, tighten bus connections", team: "Maintenance", window: "Today 09:00 to 12:00", stage: "fixed", assignedTo: "J. Okafor", checkBy: "Robot 1", nextIn: 25, reading: { before: 66.2, normal: 40.5 } },
  { id: "MT-88413", findingId: "A-2031", site: "IN-MTSO-03", asset: "Rectifier shelf 2", what: "Rectifier shelf 2, replace fan module", team: "Maintenance", window: "Today 10:00 to 12:00", stage: "fixed", assignedTo: "L. Ortiz", checkBy: "Robot 2", nextIn: 35, reading: { before: 58.9, normal: 38.0 } },
  // Sent, waiting for a crew
  { id: "SC-1097", findingId: "S-3105", site: "IL-MTSO-03", asset: "Door B-4 closer", what: "Door B-4 closer, adjust or replace", team: "Security operations", window: "This shift", stage: "sent", checkBy: "Fixed cam 21", nextIn: 75, nextLabel: "Assign a crew this shift" },
  { id: "OP-4102", findingId: "O-4009", site: "WI-iEN-022", asset: "Fan tray, rack 5", what: "Fan tray, rack 5, inspect on next visit", team: "Site operations", window: "Next site visit", stage: "sent", checkBy: "Fixed cam 06", nextIn: 3 * 24 * 60, nextLabel: "Assign at next site visit" },
  // Crew scheduled
  { id: "MT-88416", findingId: "A-2034", site: "KY-MTSO-02", asset: "Battery string 2, cell 14", what: "Battery string 2, replace cell 14", team: "Maintenance", window: "Sat 01:00 to 03:00", stage: "scheduled", assignedTo: "T. Harris", checkBy: "Robot 1", nextIn: 11 * 60 },
  { id: "MT-88415", findingId: "A-2032", site: "OH-MTSO-03", asset: "Busway joint, row 3", what: "Busway joint, row 3, re-torque", team: "Maintenance", window: "Sun 02:00 to 04:00", stage: "scheduled", assignedTo: "K. Nowak", checkBy: "Robot 2", nextIn: 36 * 60 },
  { id: "MT-88418", findingId: "A-2036", site: "OH-iEN-044", asset: "Rectifier module 3B", what: "Rectifier module 3B, hot-swap", team: "Maintenance", window: "Mon 22:00 to 00:00", stage: "scheduled", assignedTo: "M. Brandt", checkBy: "Fixed cam 06", nextIn: 80 * 60 },
  { id: "MT-88412", findingId: "A-2011", site: "IN-MTSO-02", asset: "CRAC unit 1 compressor", what: "CRAC unit 1, service compressor", team: "Maintenance", window: "Tue 02:00 to 04:00", stage: "scheduled", assignedTo: "J. Okafor", checkBy: "Fixed cam 15", nextIn: 84 * 60 },
  { id: "OP-4099", findingId: "O-4002", site: "KY-iEN-014", asset: "Cable tray, row 8", what: "Cable tray, row 8, re-secure", team: "Site operations", window: "Thu, day shift", stage: "scheduled", assignedTo: "D. Shah", checkBy: "Fixed cam 03", nextIn: 6 * 24 * 60 },
  // Proven fixed
  { id: "SC-1093", findingId: "S-3088", site: "WI-MTSO-01", asset: "Door A-1, cage A", what: "Door A-1, fix closer", team: "Security operations", window: "Done", stage: "proven", assignedTo: "R. Delgado", checkBy: "Fixed cam 21", closedDaysAgo: 2, crewFound: "Worn door closer, replaced", proof: "Closes in 4 s" },
  { id: "MT-88397", findingId: "A-1998", site: "KY-iEN-009", asset: "Rectifier shelf 1", what: "Rectifier shelf 1, replace fan", team: "Maintenance", window: "Done", stage: "proven", assignedTo: "M. Brandt", checkBy: "Fixed cam 06", closedDaysAgo: 4, crewFound: "Failed fan, replaced", reading: { before: 52, after: 38, normal: 37 } },
  { id: "MT-88391", findingId: "A-1990", site: "OH-MTSO-01", asset: "PDU A-1, row 2", what: "PDU A-1, re-torque lugs", team: "Maintenance", window: "Done", stage: "proven", assignedTo: "K. Nowak", checkBy: "Robot 1", closedDaysAgo: 6, crewFound: "Loose lug, re-torqued", reading: { before: 69.4, after: 43.1, normal: 42 } },
  { id: "MT-88386", findingId: "A-1984", site: "IL-MTSO-04", asset: "CRAC unit 3", what: "CRAC unit 3, replace filter", team: "Maintenance", window: "Done", stage: "proven", assignedTo: "T. Harris", checkBy: "Fixed cam 15", closedDaysAgo: 9, crewFound: "Clogged filter, replaced", reading: { before: 46.2, after: 35.1, normal: 34 } },
  { id: "OP-4093", findingId: "O-3997", site: "IN-MTSO-02", asset: "Robot 1, route A", what: "Clear aisle 3 for route A", team: "Site operations", window: "Done", stage: "proven", assignedTo: "D. Shah", checkBy: "Robot 1", closedDaysAgo: 12, crewFound: "Pallet left in aisle 3, moved", proof: "Route A completed twice" },
  { id: "SC-1088", findingId: "S-3079", site: "OH-MTSO-02", asset: "Fixed cam 14", what: "Fixed cam 14, clear the view", team: "Security operations", window: "Done", stage: "proven", assignedTo: "L. Ortiz", checkBy: "Fixed cam 14", closedDaysAgo: 15, crewFound: "Ladder against the camera, moved", proof: "Clear view, 98% of frame" },
]

/** Builds the sample tickets with times relative to now, so the demo always looks current. */
export function seedTickets(now: number): Ticket[] {
  return SEEDS.map((s) => {
    const closedAt = s.closedDaysAgo !== undefined ? now - s.closedDaysAgo * DAY : undefined
    const createdAt = closedAt ? closedAt - 3 * DAY : now - (s.stage === "sent" ? 2 : 30) * HOUR
    const history: Ticket["history"] = [{ at: createdAt, text: `Sent to ${s.team}` }]
    if (s.assignedTo) history.push({ at: createdAt + 6 * HOUR, text: `Crew assigned: ${s.assignedTo}` })
    if (s.stage === "fixed" || s.stage === "proven") history.push({ at: closedAt ? closedAt - 2 * MIN : now - 2 * HOUR, text: "Crew marked it fixed" })
    if (closedAt) history.push({ at: closedAt, text: `Verified by ${s.checkBy}` })
    const nextLabel =
      s.nextLabel ?? (s.stage === "fixed" ? `${s.checkBy} checks the fix` : s.stage === "scheduled" ? `Work ${s.window}` : undefined)
    return {
      id: s.id,
      findingId: s.findingId,
      site: s.site,
      asset: s.asset,
      what: s.what,
      team: s.team,
      pri: s.pri ?? "P2",
      window: s.window,
      assignedTo: s.assignedTo,
      stage: s.stage,
      createdAt,
      next: s.nextIn !== undefined && nextLabel ? { label: nextLabel, at: now + s.nextIn * MIN } : undefined,
      checkBy: s.checkBy,
      history,
      crewFound: s.crewFound,
      proof: s.proof ?? (s.reading?.after !== undefined ? `${s.reading.before} → ${s.reading.after} °C` : undefined),
      closedAt,
      reading: s.reading,
    }
  })
}
