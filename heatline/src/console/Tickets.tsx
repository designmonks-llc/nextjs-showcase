"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { X } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Tabs } from "@/components/ui/tabs"
import { CREWS } from "@/data/tickets"
import type { Stage, Team, Ticket } from "@/data/types"
import { cn } from "@/lib/utils"
import { isOpen, useConsole } from "@/store/console"
import { clock, day, siteLabel, since, stateOf, until } from "./format"
import { ALL, CountTabs, PillSelect, SearchField } from "./controls"
import { ThermalThumb } from "./Evidence"

type Tab = "reopened" | "progress" | "sent" | "scheduled" | "fixed" | "proven"
const TABS: { key: Tab; label: string; match: (s: Stage) => boolean }[] = [
  { key: "reopened", label: "Reopened", match: (s) => s === "reopened" },
  { key: "progress", label: "In progress", match: (s) => s !== "proven" },
  { key: "sent", label: "Needs a crew", match: (s) => s === "sent" },
  { key: "scheduled", label: "Scheduled", match: (s) => s === "scheduled" },
  { key: "fixed", label: "Checking the fix", match: (s) => s === "fixed" },
  { key: "proven", label: "Verified", match: (s) => s === "proven" },
]
const STAGE: Record<Stage, { label: string; step: number }> = {
  sent: { label: "Needs a crew", step: 1 },
  scheduled: { label: "Scheduled", step: 2 },
  fixed: { label: "Checking the fix", step: 3 },
  reopened: { label: "Reopened", step: 1 },
  proven: { label: "Verified", step: 4 },
}
const TEAMS: Team[] = ["Maintenance", "Security operations", "Site operations"]

function Pips({ stage }: { stage: Stage }) {
  const { label, step } = STAGE[stage]
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className="inline-flex gap-[3px]">
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className={cn("h-1 w-3 rounded-sm", k < step ? (stage === "reopened" ? "bg-day-crit" : "bg-day-ink") : "bg-[#dfe4e9]")} />
        ))}
      </span>
      <span className={cn("text-[12px]", stage === "reopened" ? "font-semibold text-day-crit" : "text-day-ink-2")}>{label}</span>
    </span>
  )
}

function ProofChart({ r }: { r: NonNullable<Ticket["reading"]> }) {
  if (r.after === undefined) return null
  const lo = r.normal - 8
  const hi = r.before + 6
  const y = (v: number) => 84 - ((v - lo) / (hi - lo)) * 74
  const path = `M0,${y(r.normal)} L40,${y(r.normal + 1)} L80,${y(r.normal + (r.before - r.normal) * 0.35)} L130,${y(r.normal + (r.before - r.normal) * 0.7)} L196,${y(r.before)} L206,${y(r.after + 0.6)} L260,${y(r.after)} L316,${y(r.after - 0.2)}`
  return (
    <svg viewBox="0 0 320 96" role="img" aria-label={`Reading rose to ${r.before} °C, then dropped back to ${r.after} °C right after the fix, inside its normal band.`} className="h-auto w-full rounded-[10px] bg-day-panel font-mono">
      <rect x="0" y={y(r.normal + 2)} width="320" height={y(r.normal - 2) - y(r.normal + 2)} fill="#e3f1ea" />
      <text x="314" y={y(r.normal) + 3} fontSize="9" fill="var(--color-day-ok)" textAnchor="end">
        normal
      </text>
      <line x1="196" x2="196" y1="8" y2="88" stroke="#9aa6b2" strokeDasharray="2 3" />
      <text x="200" y="93" fontSize="9" fill="var(--color-day-muted)">
        fix
      </text>
      <path d={path} fill="none" stroke="var(--color-day-ink)" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="196" cy={y(r.before)} r="3.5" fill="var(--color-day-crit)" />
      <text x="188" y={y(r.before) + 4} fontSize="10" fill="var(--color-day-crit)" textAnchor="end">
        {r.before} °C
      </text>
      <circle cx="316" cy={y(r.after - 0.2)} r="3.5" fill="var(--color-day-ok)" />
      <text x="304" y={y(r.after) - 8} fontSize="10" fill="var(--color-day-ok)" textAnchor="end">
        {r.after} °C
      </text>
    </svg>
  )
}

function Steps({ t, now }: { t: Ticket; now: number }) {
  const when = (re: RegExp) => t.history.find((h) => re.test(h.text))?.at
  const rows: { label: string; at?: number; done: boolean }[] = [
    { label: `Sent to ${t.team}`, at: t.createdAt, done: true },
    { label: t.assignedTo ? `Crew assigned: ${t.assignedTo}` : "Crew assigned", at: when(/Crew assigned/), done: !!t.assignedTo && t.stage !== "sent" },
    { label: "Crew fixed it", at: when(/fixed/), done: t.stage === "fixed" || t.stage === "proven" },
    { label: `Verified by ${t.checkBy}`, at: t.closedAt, done: t.stage === "proven" },
  ]
  const current = rows.findIndex((r) => !r.done)
  return (
    <ol aria-label="Progress" className="m-0 flex list-none flex-col gap-2.5 p-0 text-[13px]">
      {rows.map((r, i) => (
        <li key={r.label} className="grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-2.5">
          {r.done ? (
            <span aria-hidden className="grid size-[18px] place-items-center rounded-full bg-day-ink text-[11px] text-white">
              ✓
            </span>
          ) : (
            <span aria-hidden className={cn("size-[18px] rounded-full border-[1.5px] bg-white", i === current ? "border-day-ink" : "border-[#c9d1d9]")} />
          )}
          <span className={cn(i === current && "font-semibold", !r.done && i !== current && "text-day-muted")}>{r.label}</span>
          <span className="text-[12px] text-day-muted">{r.done && r.at ? (now - r.at > 20 * 3600_000 ? day(r.at) : clock(r.at)) : ""}</span>
        </li>
      ))}
      {t.stage === "reopened" && (
        <li className="rounded-xl bg-day-crit-wash px-3 py-2 text-[13px] text-day-crit">
          <strong className="font-semibold">Reopened.</strong> {t.checkBy} still sees a problem after the fix.
        </li>
      )}
    </ol>
  )
}

function Controls({ t }: { t: Ticket }) {
  const assign = useConsole((s) => s.assign)
  const markFixed = useConsole((s) => s.markFixed)
  const runCheck = useConsole((s) => s.runCheck)
  const [crew, setCrew] = useState(CREWS[t.team][0])
  if (t.stage === "proven") return null
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-dashed border-day-line-2 p-3.5">
      <div>
        <p className="m-0 text-[13px] font-semibold">Demo controls</p>
        <p className="m-0 text-[12px] text-day-muted">In real use, these updates come from the team's ticketing system and Heatline's camera check.</p>
      </div>
      {(t.stage === "sent" || t.stage === "reopened") && (
        <div className="flex flex-wrap gap-2">
          <PillSelect label="Crew" size="sm" value={crew} onChange={setCrew} options={CREWS[t.team].map((x) => ({ value: x, label: x }))} />
          <Button variant="ink" size="pill-sm" className="h-10"
            onClick={() => {
              assign(t.id, crew)
              toast(`${t.id}: crew assigned`, { description: `${crew}, ${t.window}` })
            }}
          >
            Assign crew
          </Button>
        </div>
      )}
      {t.stage === "scheduled" && (
        <Button variant="ink" size="pill-sm" className="h-10"
          onClick={() => {
            markFixed(t.id)
            toast(`${t.id}: crew fixed it`, { description: `${t.checkBy} checks it next.` })
          }}
        >
          Mark as fixed
        </Button>
      )}
      {t.stage === "fixed" && (
        <div className="flex flex-col gap-2">
          <span className="text-[13px]">Result of the {t.checkBy} check:</span>
          <div className="flex flex-wrap gap-2">
            <Button variant="ink" size="pill-sm" className="h-10"
              onClick={() => {
                runCheck(t.id, true)
                toast.success(`${t.id} verified`, { description: `${t.checkBy} confirms it's back to normal.` })
              }}
            >
              Back to normal
            </Button>
            <Button variant="pill" size="pill-sm" className="h-10"
              onClick={() => {
                runCheck(t.id, false)
                toast.error(`${t.id} reopened`, { description: `${t.checkBy} still sees a problem. The crew needs to go back.` })
              }}
            >
              Still a problem
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function Detail({ t, onClose }: { t: Ticket; onClose: () => void }) {
  const now = useConsole((s) => s.now)
  const proven = t.stage === "proven"
  return (
    <aside aria-labelledby="sel-h" className="flex min-w-0 flex-[1_1_320px] flex-col gap-3.5 self-start rounded-[20px] bg-white p-[18px] lg:max-w-[380px] max-lg:rounded-b-none">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[13px] font-medium">{t.id}</span>
          {proven ? <Badge variant="ok">Verified</Badge> : <Badge variant={t.pri === "P1" ? "crit" : "muted"}>{t.pri}</Badge>}
        </div>
        <Button aria-label="Close details" variant="pill" size="icon" onClick={onClose} className="size-8 rounded-full border-day-line">
          <X className="size-4" />
        </Button>
      </div>
      <div className="flex flex-col gap-1">
        <h2 id="sel-h" className="m-0 text-[17px] leading-snug font-semibold">
          {t.what}
        </h2>
        <span className="text-[13px] text-day-ink-2">
          {siteLabel(t.site)} · {t.team}
        </span>
      </div>
      {!proven && (
        <p className="m-0 text-[13px] text-[#2a3846]">
          Work window: {t.window.replace("-", " to ")}. Closes when {t.checkBy} confirms it's back to normal{t.reading ? ` (about ${t.reading.normal} °C)` : ""}.
        </p>
      )}
      {proven && t.reading?.after !== undefined && (
        <figure className="m-0 flex flex-col gap-1.5">
          <ProofChart r={t.reading} />
          <figcaption className="text-[12px] text-day-muted">{t.checkBy}, first reading after the fix</figcaption>
        </figure>
      )}
      <Steps t={t} now={now} />
      {proven && (
        <div className="rounded-xl bg-day-panel px-3 py-2.5 text-[13px] text-[#2a3846]">
          <strong className="font-semibold">Crew found:</strong> {t.crewFound}.
        </div>
      )}
      <Controls key={t.id + t.stage} t={t} />
      <div className={cn("grid items-center gap-2.5 rounded-xl bg-day-panel p-2 text-[13px]", t.finding?.visual === "thermal" ? "grid-cols-[44px_minmax(0,1fr)]" : "px-3")}>
        {t.finding?.visual === "thermal" && <ThermalThumb alert={t.finding} className="h-[33px] w-11 rounded-md" />}
        <span>
          From finding <span className="font-mono">{t.findingId}</span>
          {t.finding && <span className="text-day-muted"> · {t.finding.title}</span>}
        </span>
      </div>
    </aside>
  )
}

export function Tickets() {
  const tickets = useConsole((s) => s.tickets)
  const now = useConsole((s) => s.now)
  const region = useConsole((s) => s.region)
  const lastTicket = useConsole((s) => s.lastTicket)
  const undoApprove = useConsole((s) => s.undoApprove)
  const clearBanner = useConsole((s) => s.clearBanner)
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const [tab, setTab] = useState<Tab>("progress")
  const [team, setTeam] = useState("")
  const [pri, setPri] = useState("")
  const [q, setQ] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(lastTicket)
  // Wide screens show the detail panel beside the list; phones open it as a bottom sheet.
  const [desktop, setDesktop] = useState(() => matchMedia("(min-width: 1024px)").matches)
  const [detailOpen, setDetailOpen] = useState(desktop)
  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)")
    const on = () => setDesktop(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  const linked = params.get("t")
  useEffect(() => {
    if (!linked) return
    const t = tickets.find((x) => x.id === linked)
    if (t) {
      setTab(t.stage === "proven" ? "proven" : t.stage === "reopened" ? "reopened" : "progress")
      setSelectedId(t.id)
      setDetailOpen(true)
      setTeam("")
      setPri("")
      setQ("")
    }
    router.replace(pathname)
  }, [linked, tickets, router, pathname])

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return tickets.filter(
      (t) =>
        (!region || stateOf(t.site) === region) &&
        (!team || t.team === team) &&
        (!pri || t.pri === pri) &&
        (!s || [t.id, t.what, t.asset, siteLabel(t.site), t.assignedTo, t.findingId, t.crewFound].some((x) => x?.toLowerCase().includes(s))),
    )
  }, [tickets, region, team, pri, q])

  const counts = Object.fromEntries(TABS.map((x) => [x.key, filtered.filter((t) => x.match(t.stage)).length])) as Record<Tab, number>
  const activeTab: Tab = tab === "reopened" && counts.reopened === 0 ? "progress" : tab
  const def = TABS.find((x) => x.key === activeTab)!
  const rows = filtered
    .filter((t) => def.match(t.stage))
    .sort((a, b) => (activeTab === "proven" ? (b.closedAt ?? 0) - (a.closedAt ?? 0) : (a.next?.at ?? Infinity) - (b.next?.at ?? Infinity)))
  const selected = detailOpen ? (rows.find((t) => t.id === selectedId) ?? rows[0] ?? null) : null

  const open = tickets.filter(isOpen)
  const late = open.filter((t) => t.next && t.next.at < now).length
  const reopened = tickets.filter((t) => t.stage === "reopened").length
  const provenWeek = tickets.filter((t) => t.closedAt && now - t.closedAt < 7 * 86_400_000).length
  const banner = lastTicket ? tickets.find((t) => t.id === lastTicket) : undefined
  const proven = activeTab === "proven"

  const TH = "h-auto px-3 py-1.5 text-[12px] font-medium text-day-muted"
  const TD = "px-3 py-2.5"
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-2 pt-2">
        <h1 className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.01em] max-md:text-[20px]">
          Tickets{" "}
          <span className="font-normal text-day-muted">
            {open.length} in progress · {provenWeek} verified this week
          </span>
        </h1>
        <span className="text-[13px] text-day-muted max-md:hidden">Each fix is checked by camera or robot before it closes</span>
      </div>

      {banner && (
        <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[14px] bg-day-ok-wash px-4 py-3 text-[14px] text-day-ok-ink">
          <span aria-hidden className="grid size-[22px] place-items-center rounded-full bg-day-ok text-[12px] text-white">
            ✓
          </span>
          <span className="flex-[1_1_360px]">
            <strong className="font-semibold">{banner.id} sent to {banner.team}.</strong> Work window: {banner.window.replace("-", " to ").toLowerCase()}. {banner.checkBy} will check the fix afterwards.
          </span>
          {banner.stage === "sent" && (
            <Button variant="pill" size="pill-sm" onClick={() => undoApprove(banner.id)} className="border-[#9cc9b5] text-day-ok-ink">
              Undo
            </Button>
          )}
          <Button aria-label="Hide message" variant="ghost" size="icon" onClick={clearBanner} className="size-8 rounded-full text-day-ok-ink hover:bg-white/60">
            <X className="size-4" />
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-start gap-3">
        <section aria-labelledby="list-h" className="flex min-w-0 flex-[999_1_640px] flex-col gap-1 rounded-[20px] bg-white px-1 pt-4 pb-2">
          <h2 id="list-h" className="sr-only">
            Tickets
          </h2>
          <Tabs value={activeTab} onValueChange={(v) => setTab(v as Tab)} className="gap-0">
            <CountTabs
              className="px-3"
              items={TABS.filter((x) => x.key !== "reopened" || counts.reopened > 0).map((x) => ({
                value: x.key,
                label: x.label,
                count: counts[x.key],
                tone: x.key === "reopened" ? "crit" : undefined,
              }))}
            />
          </Tabs>
          <div className="flex flex-wrap items-center gap-2 px-3 pt-2.5 pb-0.5">
            <PillSelect label="Team" value={team || ALL} onChange={(v) => setTeam(v === ALL ? "" : v)} options={[{ value: ALL, label: "All teams" }, ...TEAMS.map((x) => ({ value: x, label: x }))]} />
            <PillSelect
              label="Priority"
              value={pri || ALL}
              onChange={(v) => setPri(v === ALL ? "" : v)}
              options={[
                { value: ALL, label: "All priorities" },
                { value: "P1", label: "P1" },
                { value: "P2", label: "P2" },
              ]}
            />
            <SearchField value={q} onChange={setQ} placeholder="Search tickets" className="flex-[1_1_200px]" />
          </div>
          <Table className="text-[13px] md:min-w-[760px]">
            <TableHeader>
              <TableRow className="border-0 hover:bg-transparent">
                <TableHead className={TH}>Ticket</TableHead>
                {!proven && <TableHead className={cn(TH, "max-sm:hidden")}>Priority</TableHead>}
                <TableHead className={TH}>What and where</TableHead>
                <TableHead className={cn(TH, "max-md:hidden")}>Team</TableHead>
                {proven ? (
                  <>
                    <TableHead className={TH}>Crew found</TableHead>
                    <TableHead className={TH}>Proof</TableHead>
                    <TableHead className={TH}>Closed ↓</TableHead>
                  </>
                ) : (
                  <>
                    <TableHead className={TH}>Next step ↓</TableHead>
                    <TableHead className={cn(TH, "max-md:hidden")}>Assigned to</TableHead>
                    <TableHead className={cn(TH, "max-sm:hidden")}>Stage</TableHead>
                  </>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((t) => {
                const sel = selected?.id === t.id
                const overdue = t.next && t.next.at < now
                return (
                  <TableRow
                    key={t.id}
                    data-state={sel ? "selected" : undefined}
                    aria-selected={sel}
                    onClick={() => {
                      setSelectedId(t.id)
                      setDetailOpen(true)
                    }}
                    className={cn("cursor-pointer border-[#eef1f4] hover:bg-day-panel", sel && "bg-day-peach shadow-[inset_3px_0_0_var(--color-day-mark)] hover:bg-day-peach data-[state=selected]:bg-day-peach")}
                  >
                    <TableCell className={cn(TD, "font-mono text-[12.5px] font-medium")}>
                      <button className="text-left" onClick={() => setSelectedId(t.id)}>
                        {t.id}
                      </button>
                      {t.id === lastTicket && <span className="ml-1 font-sans text-[11px] font-semibold text-day-approve">New</span>}
                      {t.pri === "P1" && !proven && <span className="block font-sans text-[11px] font-semibold text-day-crit sm:hidden">P1</span>}
                    </TableCell>
                    {!proven && <TableCell className={cn(TD, "max-sm:hidden", t.pri === "P1" ? "font-semibold text-day-crit" : "text-day-muted")}>{t.pri}</TableCell>}
                    <TableCell className={cn(TD, "whitespace-normal")}>
                      <span className="font-medium">{t.what}</span>
                      <br />
                      <span className="text-[12px] text-day-muted">{siteLabel(t.site)}</span>
                    </TableCell>
                    <TableCell className={cn(TD, "whitespace-normal text-day-muted max-md:hidden")}>{t.team}</TableCell>
                    {proven ? (
                      <>
                        <TableCell className={cn(TD, "whitespace-normal")}>{t.crewFound}</TableCell>
                        <TableCell className={cn(TD, "whitespace-normal")}>
                          <span aria-hidden className="font-semibold text-day-ok">
                            ✓{" "}
                          </span>
                          <span className="font-mono">{t.proof}</span> <span className="text-[12px] text-day-muted">· {t.checkBy}</span>
                        </TableCell>
                        <TableCell className={cn(TD, "text-day-muted")}>{t.closedAt ? (now - t.closedAt < 60_000 ? "just now" : since(now, t.closedAt) + " ago") : ""}</TableCell>
                      </>
                    ) : (
                      <>
                        <TableCell className={cn(TD, "whitespace-normal")}>
                          <span>{t.next?.label}</span>
                          <br />
                          <span className={cn("text-[12px]", overdue ? "font-semibold text-day-crit" : "text-day-muted")}>{t.next ? until(now, t.next.at) : ""}</span>
                        </TableCell>
                        <TableCell className={cn(TD, "max-md:hidden", !t.assignedTo && "text-day-muted")}>{t.assignedTo ?? "Not yet"}</TableCell>
                        <TableCell className={cn(TD, "max-sm:hidden")}>
                          <Pips stage={t.stage} />
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          {rows.length === 0 && (
            <div className="flex flex-col items-start gap-2 px-4 py-8 text-[13px] text-day-muted">
              <span>No tickets match these filters.</span>
              <Button
                variant="link"
                className="h-auto p-0 text-day-ink underline underline-offset-4"
                onClick={() => {
                  setTeam("")
                  setPri("")
                  setQ("")
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </section>
        {desktop && selected && <Detail key={selected.id} t={selected} onClose={() => setDetailOpen(false)} />}
        {!desktop && (
          <Sheet open={!!selected} onOpenChange={(o) => !o && setDetailOpen(false)}>
            <SheetContent side="bottom" showCloseButton={false} className="max-h-[88dvh] gap-0 overflow-y-auto rounded-t-3xl border-0 bg-transparent p-0">
              <SheetTitle className="sr-only">{selected ? `Ticket ${selected.id}` : "Ticket"}</SheetTitle>
              {selected && <Detail key={selected.id} t={selected} onClose={() => setDetailOpen(false)} />}
            </SheetContent>
          </Sheet>
        )}
      </div>

      <section aria-label="Ticket health" className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[14px] border border-dashed border-[#c9d1d9] px-4 py-3 text-[13px] text-day-ink-2">
        {late || reopened ? (
          <span className="inline-flex items-center gap-2 font-semibold text-day-crit">
            <span aria-hidden className="size-2 rounded-full bg-day-crit" />
            {[late && `${late} late`, reopened && `${reopened} reopened`].filter(Boolean).join(", ")}
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 font-semibold text-day-ok">
            <span aria-hidden className="size-2 rounded-full bg-day-ok" />
            Nothing late
          </span>
        )}
        <span>{reopened ? "Reopened tickets go back to the crew" : "No fixes failed"}</span>
        <Link href="/app/sources" className="text-day-ink-2">
          Connected to ticketing
        </Link>
        <span className="ml-auto text-day-muted">Updated {clock(now)}</span>
      </section>
    </>
  )
}
