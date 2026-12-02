"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs } from "@/components/ui/tabs"
import { PHOTOS } from "@/data/photos"
import { AREAS } from "@/data/alerts"
import type { Alert } from "@/data/types"
import { cn } from "@/lib/utils"
import { isOpen, useConsole } from "@/store/console"
import { CountTabs } from "./controls"
import { DismissDialog } from "./DismissDialog"
import { Evidence, ThermalThumb } from "./Evidence"
import { clock, since, STATES, stateOf } from "./format"

const TOTAL_SITES = 320

/* ---------- decision panel ---------- */

function Trend({ a }: { a: Alert }) {
  if (!a.trend) return null
  const { peak, baseline } = a.trend
  const crit = a.severity === "critical"
  const limit = crit ? Math.round((baseline + peak) / 2 / 5) * 5 : Math.ceil((peak + 1) / 5) * 5
  const lo = baseline - 8
  const hi = Math.max(peak, limit) + 4
  const y = (v: number) => 62 - ((v - lo) / (hi - lo)) * 56
  const start = crit ? 0.78 : 0.5
  const pts = Array.from({ length: 25 }, (_, i) => {
    const f = i / 24
    const v = f < start ? baseline + (i % 2 ? 0.4 : -0.3) : baseline + (peak - baseline) * ((f - start) / (1 - start)) ** (crit ? 1.6 : 1)
    return `${(f * 316).toFixed(1)},${y(v).toFixed(1)}`
  })
  const tone = crit ? "var(--color-day-crit)" : "var(--color-day-amber-ink)"
  return (
    <svg viewBox="0 0 320 70" role="img" aria-label={`Last 7 days: steady near ${baseline} °C, then rising to ${peak} °C. ${crit ? "Past" : "Under"} the ${limit} °C line.`} className="h-auto w-full rounded-[10px] bg-white font-mono">
      <rect x="0" y={y(baseline + 2)} width="320" height={y(baseline - 2) - y(baseline + 2)} fill="#e3f1ea" />
      <line x1="0" x2="320" y1={y(limit)} y2={y(limit)} stroke={tone} strokeDasharray="3 3" />
      <text x="8" y={y(limit) - 4} fontSize="9" fill={tone}>
        {limit} °C {crit ? "threshold" : "alert line"}
      </text>
      <polyline points={pts.join(" ")} fill="none" stroke="var(--color-day-ink)" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="316" cy={y(peak)} r="3.5" fill={tone} />
      <text x="8" y="67" fontSize="9" fill="var(--color-day-muted)">
        7 days
      </text>
    </svg>
  )
}

function stats(a: Alert): { k: string; v: string; hot?: boolean }[] {
  if (a.trend) {
    const ttf = a.facts.find((f) => f.label.startsWith("Est. time"))?.value ?? ""
    return [
      { k: "Now", v: `${a.trend.peak.toFixed(1)} °C`, hot: true },
      { k: "Normal", v: `${a.trend.baseline.toFixed(1)} °C` },
      { k: "Fails in", v: ttf.replace("-", " to ").replace("hrs", "h") },
    ]
  }
  return a.facts
    .filter((f) => f.label !== "Model confidence")
    .slice(0, 3)
    .map((f) => ({ k: f.label, v: f.value, hot: f.tone === "heat" }))
}

function Decision({ a, onApprove, onDismiss }: { a: Alert; onApprove: () => void; onDismiss: () => void }) {
  const crit = a.severity === "critical"
  return (
    <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5 rounded-2xl bg-day-peach p-[18px] lg:max-w-[380px] max-md:p-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="amber" className={cn("h-auto rounded-full bg-white px-2.5 py-0.5 text-[12px]", crit && "text-day-crit")}>
            {crit ? "▲ Critical" : "● Can wait"} · {AREAS[a.area].short}
          </Badge>
          <span className="font-mono text-[12px] text-day-muted">{a.id}</span>
        </div>
        <h3 className="m-0 text-[19px] leading-tight font-semibold">{a.title}</h3>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {stats(a).map((s) => (
          <div key={s.k} className="min-w-0 rounded-[10px] bg-white px-2.5 py-2">
            <div className="truncate text-[11px] text-day-muted">{s.k}</div>
            <div className={cn("font-mono text-[15px] leading-snug font-medium", s.hot && (crit ? "text-day-crit" : "text-day-amber-ink"))}>{s.v}</div>
          </div>
        ))}
      </div>
      {a.trend ? (
        <Trend a={a} />
      ) : a.timeline ? (
        <ol aria-label="What happened" className="m-0 flex list-none flex-col gap-1.5 rounded-[10px] bg-white px-3.5 py-3 text-[12.5px]">
          {a.timeline.slice(-3).map((t, i) => (
            <li key={i} className="grid grid-cols-[52px_minmax(0,1fr)] gap-2">
              <span className="font-mono text-day-muted">{t.at}</span>
              <span>{t.text}</span>
            </li>
          ))}
        </ol>
      ) : null}
      <p className="m-0 text-[13px] text-[#2a3846]">
        {a.reasons.join(". ")}. ({Math.round(a.confidence * 100)}% confidence)
      </p>
      <div className="mt-auto flex flex-col gap-2">
        <Button variant="approve" size="pill-lg" onClick={onApprove} className="h-auto min-h-12 w-full py-2 whitespace-normal active:scale-[0.98]">
          Approve, ticket to {a.team === "Maintenance" ? "Maintenance" : a.team === "Security operations" ? "Security" : "Site ops"}
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-[12px] text-day-muted">
            {a.window.replace("-", " to ")} · {crit ? "P1" : "P2"}
          </span>
          <Button variant="pill" size="pill-sm" onClick={onDismiss} className="border-[#b9a596]">
            Dismiss with reason
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ---------- lists ---------- */

function thumbSrc(a: Alert) {
  return PHOTOS[a.photo].src
}

function short(a: Alert) {
  if (a.trend) return `${a.asset.split(",")[0]}, ${Math.round(a.trend.peak - a.trend.baseline)} °C above normal`
  return a.title
}

function FindingRow({ a, selected, onSelect, now }: { a: Alert; selected: boolean; onSelect: () => void; now: number }) {
  return (
    <li>
      <button
        onClick={onSelect}
        aria-current={selected || undefined}
        className={cn(
          "grid w-full grid-cols-[56px_minmax(0,1fr)] items-center gap-2.5 rounded-[14px] p-2.5 text-left",
          selected ? "bg-day-peach shadow-[inset_0_0_0_1.5px_var(--color-day-mark)]" : "bg-day-panel hover:bg-[#eef1f4]",
        )}
      >
        {a.visual === "thermal" ? (
          <ThermalThumb alert={a} className="h-[42px] w-14 rounded-lg" />
        ) : (
          <img src={thumbSrc(a)} alt="" className={cn("h-[42px] w-14 rounded-lg object-cover", a.obstructed && "brightness-[0.35]")} />
        )}
        <span className="min-w-0 text-[13px] leading-tight">
          <strong className="font-semibold">{short(a)}</strong>
          <br />
          <span className="text-day-muted">
            {AREAS[a.area].short} · {a.site} · {since(now, a.raisedAt ?? now)}
          </span>
        </span>
      </button>
    </li>
  )
}

/* ---------- page ---------- */

export function Review() {
  const all = useConsole((s) => s.alerts)
  const tickets = useConsole((s) => s.tickets)
  const dismissed = useConsole((s) => s.dismissed)
  const region = useConsole((s) => s.region)
  const now = useConsole((s) => s.now)
  const approve = useConsole((s) => s.approve)
  const undoApprove = useConsole((s) => s.undoApprove)
  const dismiss = useConsole((s) => s.dismiss)
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const alerts = useMemo(() => all.filter((a) => !region || stateOf(a.site) === region), [all, region])
  const crit = useMemo(() => alerts.filter((a) => a.severity === "critical").sort((x, y) => (y.raisedAt ?? 0) - (x.raisedAt ?? 0)), [alerts])
  const wait = useMemo(() => alerts.filter((a) => a.severity === "warning").sort((x, y) => (y.raisedAt ?? 0) - (x.raisedAt ?? 0)), [alerts])

  const [tab, setTab] = useState<"critical" | "wait">("critical")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dismissing, setDismissing] = useState<Alert | null>(null)

  // Deep link from search: /app?f=A-2041
  const linked = params.get("f")
  useEffect(() => {
    if (!linked) return
    const a = all.find((x) => x.id === linked)
    if (a) {
      setTab(a.severity === "critical" ? "critical" : "wait")
      setSelectedId(a.id)
    }
    router.replace(pathname)
  }, [linked, all, router, pathname])

  const activeTab = tab === "critical" && crit.length === 0 ? "wait" : tab === "wait" && wait.length === 0 && crit.length ? "critical" : tab
  const list = activeTab === "critical" ? crit : wait
  const selected = list.find((a) => a.id === selectedId) ?? list[0] ?? null

  const openTickets = tickets.filter(isOpen)
  const late = openTickets.filter((t) => t.next && t.next.at < now).length
  const siteCount = region ? 0 : TOTAL_SITES
  const flaggedSites = new Set(alerts.map((a) => a.site)).size
  const lastApproved = tickets.find((t) => t.finding && t.pri === "P1")

  const onApprove = (a: Alert) => {
    const i = list.findIndex((x) => x.id === a.id)
    const t = approve(a.id)
    if (!t) return
    setSelectedId(list[i + 1]?.id ?? list[i - 1]?.id ?? null)
    toast.success(`${t.id} sent to ${t.team}`, {
      description: `${t.window.replace("-", " to ")} · ${t.pri}`,
      action: { label: "Undo", onClick: () => undoApprove(t.id) },
      cancel: { label: "View ticket", onClick: () => router.push(`/app/tickets?t=${t.id}`) },
      duration: 8000,
    })
  }

  const oldest = list.reduce((m, a) => Math.min(m, a.raisedAt ?? now), now)
  const where = region ? ` in ${STATES[region]}` : ""

  return (
    <>
      {crit.length === 0 && (
        <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[20px] bg-day-ok-wash px-[18px] py-3.5 text-day-ok-ink">
          <span aria-hidden className="grid size-7 place-items-center rounded-full bg-day-ok text-[14px] text-white">
            ✓
          </span>
          <div className="flex flex-[1_1_360px] flex-col gap-0.5">
            <strong className="text-[18px] font-semibold">{wait.length ? "Nothing critical needs you" : "Nothing needs you"}</strong>
            <span className="text-[13px]">
              {lastApproved
                ? `Last critical finding sent to ${lastApproved.team} at ${clock(lastApproved.createdAt)}.`
                : `No ${wait.length ? "critical " : "open "}findings${where}. Heatline keeps watching.`}
            </span>
          </div>
        </div>
      )}

      {selected && (
        <section aria-labelledby="now-h" className="flex flex-col gap-4 rounded-[20px] bg-white p-5 max-md:p-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h2 id="now-h" className="m-0 text-[22px] leading-tight font-semibold tracking-[-0.01em] max-md:text-[19px]">
              {activeTab === "critical" ? (
                `${crit.length} critical finding${crit.length > 1 ? "s" : ""} need${crit.length > 1 ? "" : "s"} your decision`
              ) : (
                <>
                  {wait.length} finding{wait.length > 1 ? "s" : ""} can wait
                  {crit.length === 0 && <span className="font-normal text-day-muted"> · none critical</span>}
                </>
              )}
            </h2>
            <span className="text-[13px] text-day-muted">Oldest waiting {since(now, oldest)}</span>
          </div>
          <div className="flex flex-wrap items-stretch gap-4">
            <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-2.5 lg:max-w-[280px]">
              {crit.length > 0 && wait.length > 0 && (
                <Tabs value={activeTab} onValueChange={(v) => setTab(v as "critical" | "wait")} className="gap-0">
                  <CountTabs
                    className="gap-x-4 [&_[data-slot=tabs-trigger]]:h-9 [&_[data-slot=tabs-trigger]]:text-[13px]"
                    items={[
                      { value: "critical", label: "Critical", count: crit.length },
                      { value: "wait", label: "Can wait", count: wait.length },
                    ]}
                  />
                </Tabs>
              )}
              <ol aria-label={activeTab === "critical" ? "Critical findings" : "Findings that can wait"} className="m-0 flex list-none flex-col gap-2 p-0">
                {list.map((a) => (
                  <FindingRow key={a.id} a={a} now={now} selected={a.id === selected.id} onSelect={() => setSelectedId(a.id)} />
                ))}
              </ol>
            </div>
            <Evidence key={selected.id} alert={selected} />
            <Decision a={selected} onApprove={() => onApprove(selected)} onDismiss={() => setDismissing(selected)} />
          </div>
        </section>
      )}

      {activeTab === "critical" && wait.length > 0 && (
        <section aria-labelledby="wait-h" className="flex flex-col gap-2.5 px-1 pt-1">
          <h2 id="wait-h" className="m-0 text-[16px] font-semibold">
            {wait.length} to review when you can <span className="font-normal text-day-muted">· none urgent</span>
          </h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-2.5">
            {wait.map((a) => (
              <button
                key={a.id}
                onClick={() => {
                  setTab("wait")
                  setSelectedId(a.id)
                }}
                className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-2.5 rounded-[14px] bg-white p-2.5 text-left hover:shadow-[inset_0_0_0_1px_var(--color-day-line-2)]"
              >
                {a.visual === "thermal" ? (
                  <ThermalThumb alert={a} className="h-[33px] w-11 rounded-md" />
                ) : (
                  <img src={thumbSrc(a)} alt="" className={cn("h-[33px] w-11 rounded-md object-cover", a.obstructed && "brightness-[0.35]")} />
                )}
                <span className="min-w-0 text-[13px] leading-tight">
                  <span className="font-medium">{short(a)}</span>
                  <br />
                  <span className="text-[12px] text-day-muted">
                    {AREAS[a.area].short} · {a.site} · {since(now, a.raisedAt ?? now)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section aria-label="Everything else" className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[14px] border border-dashed border-[#c9d1d9] px-4 py-3 text-[13px] text-day-ink-2">
        <span className="inline-flex items-center gap-2 font-semibold text-day-ok">
          <span aria-hidden className="size-2 rounded-full bg-day-ok" />
          Everything else is normal
        </span>
        {siteCount > 0 && <Link href="/app/sites" className="text-day-ink-2">{`${siteCount - flaggedSites} of ${siteCount} sites quiet`}</Link>}
        <Link href="/app/sources" className="text-day-ink-2">
          6 of 6 sources connected
        </Link>
        <span>18 robots on patrol</span>
        <Link href="/app/tickets" className={cn(late ? "font-semibold text-day-crit" : "text-day-ink-2")}>
          {openTickets.length} tickets open{late ? `, ${late} late` : ", on schedule"}
        </Link>
        {dismissed.length > 0 && <span>{dismissed.length} dismissed today</span>}
        <span className="ml-auto text-day-muted">Updated {clock(now)}</span>
      </section>

      <DismissDialog
        alert={dismissing}
        onClose={() => setDismissing(null)}
        onDismiss={(reason, note) => {
          if (!dismissing) return
          const i = list.findIndex((x) => x.id === dismissing.id)
          dismiss(dismissing.id, reason, note)
          setSelectedId(list[i + 1]?.id ?? list[i - 1]?.id ?? null)
          toast(`${dismissing.id} dismissed`, { description: reason })
          setDismissing(null)
        }}
      />
    </>
  )
}
