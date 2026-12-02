import { create } from "zustand"
import { INITIAL_ALERTS, SIMULATED } from "@/data/alerts"
import { SITES } from "@/data/sites"
import { seedTickets } from "@/data/tickets"
import type { Alert, Dismissed, Ticket } from "@/data/types"

// Everything here is in memory. A reload resets the demo.

const MIN = 60_000
const PREFIX: Record<Alert["team"], string> = { Maintenance: "MT", "Security operations": "SC", "Site operations": "OP" }
const AREA_PREFIX: Record<Alert["area"], string> = { equipment: "A", security: "S", operations: "O" }
const alertSeq: Record<Alert["area"], number> = { equipment: 2050, security: 3110, operations: 4015 }
// Next ticket number per team, continuing the sample tickets.
const ticketSeq: Record<Alert["team"], number> = { Maintenance: 88420, "Security operations": 1098, "Site operations": 4103 }
let simIdx = 0

/** "ROBOT PATROL CAM 2" -> "Robot 2", "FIXED CAM 03" -> "Fixed cam 03". */
export function camName(cam: string) {
  const robot = cam.match(/ROBOT PATROL CAM (\d+)/)
  if (robot) return `Robot ${robot[1]}`
  return cam.charAt(0) + cam.slice(1).toLowerCase()
}
export const isRobot = (cam: string) => cam.startsWith("ROBOT")

export interface Recheck {
  status: "going" | "done"
  at: number
}

interface ConsoleState {
  now: number
  alerts: Alert[]
  tickets: Ticket[]
  dismissed: Dismissed[]
  /** Ticket just created by Approve, for the confirmation banner. */
  lastTicket: string | null
  /** State filter from the top bar, "" for all. */
  region: string
  /** When a robot frame was last captured, per finding. */
  captured: Record<string, number>
  rechecks: Record<string, Recheck>
  tick: () => void
  setRegion: (r: string) => void
  approve: (id: string) => Ticket | null
  undoApprove: (ticketId: string) => void
  dismiss: (id: string, reason: string, note?: string) => void
  recheck: (id: string) => void
  assign: (ticketId: string, who: string) => void
  markFixed: (ticketId: string) => void
  runCheck: (ticketId: string, pass: boolean) => void
  clearBanner: () => void
  simulate: () => Alert
}

const loadedAt = Date.now()
const withTimes = (a: Alert): Alert => ({ ...a, raisedAt: loadedAt - (a.ago ?? 0) * MIN })

export const useConsole = create<ConsoleState>((set, get) => ({
  now: loadedAt,
  alerts: INITIAL_ALERTS.map(withTimes),
  tickets: seedTickets(loadedAt),
  dismissed: [],
  lastTicket: null,
  region: "",
  captured: Object.fromEntries(INITIAL_ALERTS.map((a) => [a.id, loadedAt - Math.max(2, (a.ago ?? 0) - 1) * MIN])),
  rechecks: {},

  tick: () => set({ now: Date.now() }),
  setRegion: (region) => set({ region }),

  approve: (id) => {
    const a = get().alerts.find((x) => x.id === id)
    if (!a) return null
    const now = Date.now()
    const t: Ticket = {
      id: `${PREFIX[a.team]}-${ticketSeq[a.team]++}`,
      findingId: a.id,
      finding: a,
      site: a.site,
      asset: a.asset,
      what: a.action.split(". ")[0].replace(/\.$/, "").replace(/ (in|during) the next .*$/, ""),
      team: a.team,
      pri: a.severity === "critical" ? "P1" : "P2",
      window: a.window,
      stage: "sent",
      createdAt: now,
      next: { label: a.severity === "critical" ? "Assign a crew today" : "Assign a crew", at: now + (a.severity === "critical" ? 3 : 24) * 60 * MIN },
      checkBy: camName(a.cam),
      history: [{ at: now, text: `Sent to ${a.team}` }],
      reading: a.trend ? { before: a.trend.peak, normal: a.trend.baseline } : undefined,
    }
    set((s) => ({ alerts: s.alerts.filter((x) => x.id !== id), tickets: [t, ...s.tickets], lastTicket: t.id }))
    return t
  },

  undoApprove: (ticketId) => {
    const t = get().tickets.find((x) => x.id === ticketId)
    if (!t?.finding || t.stage !== "sent") return
    const finding = t.finding
    set((s) => ({
      tickets: s.tickets.filter((x) => x.id !== ticketId),
      alerts: [...s.alerts, finding],
      lastTicket: s.lastTicket === ticketId ? null : s.lastTicket,
    }))
  },

  dismiss: (id, reason, note) => {
    const a = get().alerts.find((x) => x.id === id)
    if (!a) return
    set((s) => ({
      alerts: s.alerts.filter((x) => x.id !== id),
      dismissed: [{ id, site: a.site, title: a.title, reason, note, at: Date.now() }, ...s.dismissed],
    }))
  },

  recheck: (id) => {
    set((s) => ({ rechecks: { ...s.rechecks, [id]: { status: "going", at: Date.now() } } }))
    // The robot "arrives" after a few seconds in the demo.
    setTimeout(() => {
      const now = Date.now()
      set((s) => ({ rechecks: { ...s.rechecks, [id]: { status: "done", at: now } }, captured: { ...s.captured, [id]: now } }))
    }, 6000)
  },

  assign: (ticketId, who) =>
    set((s) => ({
      tickets: s.tickets.map((t) =>
        t.id !== ticketId
          ? t
          : {
              ...t,
              stage: "scheduled",
              assignedTo: who,
              next: { label: `Work ${t.window}`, at: Date.now() + 8 * 60 * MIN },
              history: [...t.history, { at: Date.now(), text: `Crew assigned: ${who}` }],
            },
      ),
    })),

  markFixed: (ticketId) =>
    set((s) => ({
      tickets: s.tickets.map((t) =>
        t.id !== ticketId
          ? t
          : {
              ...t,
              stage: "fixed",
              next: { label: `${t.checkBy} checks the fix`, at: Date.now() + 20 * MIN },
              history: [...t.history, { at: Date.now(), text: "Crew marked it fixed" }],
            },
      ),
    })),

  runCheck: (ticketId, pass) =>
    set((s) => ({
      tickets: s.tickets.map((t) => {
        if (t.id !== ticketId) return t
        const now = Date.now()
        if (pass) {
          const after = t.reading ? +(t.reading.normal + 1.3).toFixed(1) : undefined
          return {
            ...t,
            stage: "proven",
            next: undefined,
            closedAt: now,
            crewFound: t.crewFound ?? "Fault found and repaired",
            reading: t.reading && after !== undefined ? { ...t.reading, after } : t.reading,
            proof: t.reading && after !== undefined ? `${t.reading.before} → ${after} °C` : (t.proof ?? "Back to normal"),
            history: [...t.history, { at: now, text: `Verified by ${t.checkBy}` }],
          }
        }
        return {
          ...t,
          stage: "reopened",
          next: { label: "Send the crew back", at: now + 2 * 60 * MIN },
          history: [...t.history, { at: now, text: `Reopened: ${t.checkBy} still sees a problem` }],
        }
      }),
    })),

  clearBanner: () => set({ lastTicket: null }),

  simulate: () => {
    const tpl = SIMULATED[simIdx++ % SIMULATED.length]
    const taken = new Set(get().alerts.map((a) => a.site))
    const pool = SITES.filter((s) => !taken.has(s.id) && (tpl.severity !== "critical" || s.type === "MTSO"))
    const choices = pool.length ? pool : SITES.filter((s) => s.type === "MTSO")
    const site = choices[Math.floor(Math.random() * choices.length)] ?? SITES[0]
    const now = Date.now()
    const a: Alert = { ...tpl, id: `${AREA_PREFIX[tpl.area]}-${alertSeq[tpl.area]++}`, site: site.id, raisedAt: now }
    set((s) => ({ alerts: [a, ...s.alerts], captured: { ...s.captured, [a.id]: now } }))
    return a
  },
}))

/** Tickets still being worked on. */
export const isOpen = (t: Ticket) => t.stage !== "proven"
