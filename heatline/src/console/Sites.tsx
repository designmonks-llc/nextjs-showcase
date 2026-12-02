"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Tabs } from "@/components/ui/tabs"
import { PHOTOS } from "@/data/photos"
import { SITES } from "@/data/sites"
import { feedsFor, SOURCES, type Feed } from "@/data/sources"
import type { Alert, Site, Ticket } from "@/data/types"
import { loadImage, renderPhotoThermal } from "@/lib/photoThermal"
import { cn } from "@/lib/utils"
import { camName, isOpen, useConsole } from "@/store/console"
import { siteLabel, STATES } from "./format"
import { CountTabs, SearchField } from "./controls"

type Tab = "attention" | "mtso" | "hub" | "all"
const TABS: { key: Tab; label: string; match: (s: Site, busy: boolean) => boolean }[] = [
  { key: "attention", label: "Needs attention", match: (_, busy) => busy },
  { key: "mtso", label: "Switch centers", match: (s) => s.type === "MTSO" },
  { key: "hub", label: "iEN hubs", match: (s) => s.type === "iEN Hub" },
  { key: "all", label: "All sites", match: () => true },
]
const STAGE_LABEL: Record<Ticket["stage"], string> = { sent: "Needs a crew", scheduled: "Scheduled", fixed: "Checking the fix", reopened: "Reopened", proven: "Verified" }
const typeLabel = (s: Site) => (s.type === "MTSO" ? "Switch center" : "iEN hub")

interface Activity {
  findings: Alert[]
  tickets: Ticket[]
}

/** Camera frame for the feed grid; thermal feeds are drawn from the same photo, cool unless a finding points at them. */
function FeedFrame({ feed, alert }: { feed: Feed; alert?: Alert }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const thermal = feed.kind === "thermal"
  useEffect(() => {
    if (!thermal) return
    let stop = false
    loadImage(PHOTOS[feed.photo].src).then((img) => {
      const ctx = ref.current?.getContext("2d")
      if (stop || !ctx) return
      const spot = alert ? { x: alert.spot.x, y: alert.spot.y, w: alert.box.w, h: alert.box.h, heat: 0.8 } : { x: 50, y: 50, w: 1, h: 1, heat: 0 }
      renderPhotoThermal(ctx, img, spot, 240)
    })
    return () => {
      stop = true
    }
  }, [feed.photo, thermal, alert])
  const frame = "aspect-video w-full rounded-[10px] bg-[#000004] object-cover"
  if (!feed.online) return <div className={cn(frame, "grid place-items-center bg-day-panel text-[12px] font-medium text-day-muted")}>No signal</div>
  if (thermal) return <canvas ref={ref} aria-hidden className={cn(frame, "block")} />
  // eslint-disable-next-line @next/next/no-img-element -- static export, images ship as they are
  return <img src={PHOTOS[feed.photo].src} alt="" loading="lazy" className={frame} style={{ objectPosition: feed.pos }} />
}

function Detail({ site, activity, onClose }: { site: Site; activity: Activity; onClose: () => void }) {
  const alerts = useConsole((s) => s.alerts)
  const feeds = useMemo(() => feedsFor(site, alerts), [site, alerts])
  const offline = feeds.filter((f) => !f.online).length
  return (
    <aside aria-labelledby="site-h" className="flex flex-[1_1_340px] flex-col gap-4 self-start rounded-[20px] bg-white p-4 lg:max-w-[420px] max-lg:rounded-b-none">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-mono text-[12.5px] font-medium text-day-muted">{site.id}</span>
          <h2 id="site-h" className="m-0 mt-1 text-[18px] leading-snug font-semibold">
            {site.city}, {STATES[site.state]}
          </h2>
          <span className="text-[13px] text-day-muted">
            {typeLabel(site)} · {feeds.length} cameras and robots{offline ? `, ${offline} offline` : ""}
          </span>
        </div>
        <Button aria-label="Close" variant="ghost" size="icon" onClick={onClose} className="size-8 rounded-full border border-day-line-2">
          <X className="size-4" />
        </Button>
      </div>

      <section aria-labelledby="site-findings" className="flex flex-col gap-2">
        <h3 id="site-findings" className="m-0 text-[13px] font-semibold">
          Findings waiting <span className="font-normal text-day-muted">{activity.findings.length}</span>
        </h3>
        {activity.findings.length ? (
          activity.findings.map((a) => (
            <Link key={a.id} href={`/app?f=${a.id}`} className="flex flex-col rounded-xl bg-day-panel px-3 py-2 text-[13px] hover:bg-day-peach">
              <span className="font-medium">{a.title}</span>
              <span className={cn("text-[12px]", a.severity === "critical" ? "font-semibold text-day-crit" : "text-day-muted")}>
                {a.severity === "critical" ? "Critical" : "Can wait"} · {a.id}
              </span>
            </Link>
          ))
        ) : (
          <p className="m-0 text-[13px] text-day-muted">Nothing waiting for a decision.</p>
        )}
      </section>

      <section aria-labelledby="site-tickets" className="flex flex-col gap-2">
        <h3 id="site-tickets" className="m-0 text-[13px] font-semibold">
          Open tickets <span className="font-normal text-day-muted">{activity.tickets.length}</span>
        </h3>
        {activity.tickets.length ? (
          activity.tickets.map((t) => (
            <Link key={t.id} href={`/app/tickets?t=${t.id}`} className="flex flex-col rounded-xl bg-day-panel px-3 py-2 text-[13px] hover:bg-day-peach">
              <span className="font-medium">{t.what}</span>
              <span className={cn("text-[12px]", t.stage === "reopened" ? "font-semibold text-day-crit" : "text-day-muted")}>
                <span className="font-mono">{t.id}</span> · {STAGE_LABEL[t.stage]}
              </span>
            </Link>
          ))
        ) : (
          <p className="m-0 text-[13px] text-day-muted">No work in progress here.</p>
        )}
      </section>

      <section aria-labelledby="site-feeds" className="flex flex-col gap-2">
        <h3 id="site-feeds" className="m-0 text-[13px] font-semibold">
          Cameras and robots
        </h3>
        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0">
          {feeds.map((f) => {
            const alert = f.alertId ? alerts.find((a) => a.id === f.alertId) : undefined
            return (
              <li key={f.name} className={cn("flex flex-col gap-1.5 rounded-xl p-1.5", alert && "bg-day-peach shadow-[inset_0_0_0_1.5px_var(--color-day-mark)]")}>
                <FeedFrame feed={f} alert={alert} />
                <span className="px-0.5 text-[12.5px] leading-tight font-medium">{camName(f.name)}</span>
                <span className={cn("px-0.5 text-[11.5px] leading-tight", f.online ? "text-day-muted" : "font-semibold text-day-crit")}>
                  {!f.online ? "Offline" : alert ? `Flagged · ${alert.id}` : `${f.kind === "thermal" ? "Thermal" : "Visible"} · scanned ${f.scanned}s ago`}
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </aside>
  )
}

export function Sites() {
  const alerts = useConsole((s) => s.alerts)
  const tickets = useConsole((s) => s.tickets)
  const region = useConsole((s) => s.region)
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const [tab, setTab] = useState<Tab>("attention")
  const [q, setQ] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // Wide screens show the site beside the list; phones open it as a bottom sheet.
  const [desktop, setDesktop] = useState(() => matchMedia("(min-width: 1024px)").matches)
  const [detailOpen, setDetailOpen] = useState(desktop)
  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)")
    const on = () => setDesktop(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  // Deep link from search: /app/sites?s=IL-MTSO-01
  const linked = params.get("s")
  useEffect(() => {
    if (!linked) return
    if (SITES.some((x) => x.id === linked)) {
      setTab("all")
      setQ(linked)
      setSelectedId(linked)
      setDetailOpen(true)
    }
    router.replace(pathname)
  }, [linked, router, pathname])

  const activity = useMemo(() => {
    const m = new Map<string, Activity>()
    const get = (id: string) => m.get(id) ?? (m.set(id, { findings: [], tickets: [] }), m.get(id)!)
    for (const a of alerts) get(a.site).findings.push(a)
    for (const t of tickets) if (isOpen(t)) get(t.site).tickets.push(t)
    return m
  }, [alerts, tickets])
  const busy = (s: Site) => activity.has(s.id)

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return SITES.filter((x) => (!region || x.state === region) && (!s || [x.id, x.city, STATES[x.state]].some((v) => v.toLowerCase().includes(s))))
  }, [region, q])

  const counts = Object.fromEntries(TABS.map((x) => [x.key, filtered.filter((s) => x.match(s, busy(s))).length])) as Record<Tab, number>
  const def = TABS.find((x) => x.key === tab)!
  const weight = (s: Site) => {
    const a = activity.get(s.id)
    return a ? a.findings.filter((x) => x.severity === "critical").length * 100 + a.findings.length * 10 + a.tickets.length : 0
  }
  const rows = filtered.filter((s) => def.match(s, busy(s))).sort((a, b) => weight(b) - weight(a))
  const selected = detailOpen ? (rows.find((s) => s.id === selectedId) ?? rows[0] ?? null) : null

  const inRegion = SITES.filter((s) => !region || s.state === region)
  const flagged = inRegion.filter(busy).length

  const TH = "h-auto px-3 py-1.5 text-[12px] font-medium text-day-muted"
  const TD = "px-3 py-2.5"
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-2 pt-2">
        <h1 className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.01em] max-md:text-[20px]">
          Sites{" "}
          <span className="font-normal text-day-muted">
            {inRegion.length} watched · {flagged} need attention
          </span>
        </h1>
        <span className="text-[13px] text-day-muted max-md:hidden">Switch centers have fixed cameras and patrol robots; hubs have fixed cameras</span>
      </div>

      <div className="flex flex-wrap items-start gap-3">
        <section aria-labelledby="sites-h" className="flex min-w-0 flex-[999_1_640px] flex-col gap-1 rounded-[20px] bg-white px-1 pt-4 pb-2">
          <h2 id="sites-h" className="sr-only">
            Sites
          </h2>
          <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="gap-0">
            <CountTabs className="px-3" items={TABS.map((x) => ({ value: x.key, label: x.label, count: counts[x.key] }))} />
          </Tabs>
          <div className="flex flex-wrap items-center gap-2 px-3 pt-2.5 pb-0.5">
            <SearchField value={q} onChange={setQ} placeholder="Search sites, cities" className="flex-[1_1_200px]" />
          </div>
          <Table className="text-[13px] md:min-w-[640px]">
            <TableHeader>
              <TableRow className="border-0 hover:bg-transparent">
                <TableHead className={TH}>Site</TableHead>
                <TableHead className={TH}>Where</TableHead>
                <TableHead className={cn(TH, "max-md:hidden")}>Type</TableHead>
                <TableHead className={TH}>Findings ↓</TableHead>
                <TableHead className={cn(TH, "max-sm:hidden")}>Open tickets</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => {
                const sel = selected?.id === s.id
                const a = activity.get(s.id)
                const crit = a?.findings.filter((x) => x.severity === "critical").length ?? 0
                return (
                  <TableRow
                    key={s.id}
                    data-state={sel ? "selected" : undefined}
                    aria-selected={sel}
                    onClick={() => {
                      setSelectedId(s.id)
                      setDetailOpen(true)
                    }}
                    className={cn("cursor-pointer border-[#eef1f4] hover:bg-day-panel", sel && "bg-day-peach shadow-[inset_3px_0_0_var(--color-day-mark)] hover:bg-day-peach data-[state=selected]:bg-day-peach")}
                  >
                    <TableCell className={cn(TD, "font-mono text-[12.5px] font-medium")}>
                      <button className="text-left" onClick={() => setSelectedId(s.id)}>
                        {s.id}
                      </button>
                    </TableCell>
                    <TableCell className={cn(TD, "whitespace-normal")}>
                      {s.city}
                      <span className="text-day-muted">, {s.state}</span>
                    </TableCell>
                    <TableCell className={cn(TD, "text-day-muted max-md:hidden")}>{typeLabel(s)}</TableCell>
                    <TableCell className={TD}>
                      {a?.findings.length ? (
                        <>
                          {a.findings.length}
                          {crit > 0 && <span className="ml-1.5 text-[12px] font-semibold text-day-crit">{crit} critical</span>}
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-day-ok">
                          <span aria-hidden className="size-1.5 rounded-full bg-day-ok" />
                          Quiet
                        </span>
                      )}
                    </TableCell>
                    <TableCell className={cn(TD, "max-sm:hidden", !a?.tickets.length && "text-day-muted")}>{a?.tickets.length || "None"}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          {rows.length === 0 && (
            <div className="flex flex-col items-start gap-2 px-4 py-8 text-[13px] text-day-muted">
              <span>{tab === "attention" && !q ? "Every site here is quiet." : "No sites match."}</span>
              {q && (
                <Button variant="link" className="h-auto p-0 text-day-ink underline underline-offset-4" onClick={() => setQ("")}>
                  Clear search
                </Button>
              )}
            </div>
          )}
        </section>
        {desktop && selected && <Detail key={selected.id} site={selected} activity={activity.get(selected.id) ?? { findings: [], tickets: [] }} onClose={() => setDetailOpen(false)} />}
        {!desktop && (
          <Sheet open={!!selected} onOpenChange={(o) => !o && setDetailOpen(false)}>
            <SheetContent side="bottom" showCloseButton={false} className="max-h-[88dvh] gap-0 overflow-y-auto rounded-t-3xl border-0 bg-transparent p-0">
              <SheetTitle className="sr-only">{selected ? `Site ${siteLabel(selected.id)}` : "Site"}</SheetTitle>
              {selected && <Detail key={selected.id} site={selected} activity={activity.get(selected.id) ?? { findings: [], tickets: [] }} onClose={() => setDetailOpen(false)} />}
            </SheetContent>
          </Sheet>
        )}
      </div>

      <section aria-label="Site health" className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[14px] border border-dashed border-[#c9d1d9] px-4 py-3 text-[13px] text-day-ink-2">
        <span className="inline-flex items-center gap-2 font-semibold text-day-ok">
          <span aria-hidden className="size-2 rounded-full bg-day-ok" />
          {inRegion.length - flagged} of {inRegion.length} sites quiet
        </span>
        <span>{inRegion.filter((s) => s.type === "MTSO").length} switch centers</span>
        <span>{inRegion.filter((s) => s.type === "iEN Hub").length} iEN hubs</span>
        <Link href="/app/sources" className="text-day-ink-2">
          {SOURCES.filter((x) => x.connected).length} of {SOURCES.length} sources connected
        </Link>
      </section>
    </>
  )
}
