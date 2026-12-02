"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, ChevronDown, Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { CONNECTORS, SOURCES, type Source } from "@/data/sources"
import { cn } from "@/lib/utils"

const ROLES: { role: Source["role"]; label: string; what: string }[] = [
  { role: "Detect", label: "Detect", what: "Where findings come from" },
  { role: "Enrich", label: "Add context", what: "What Heatline knows about each asset" },
  { role: "Output", label: "Send", what: "Where approved findings go" },
]

function SourceRow({ s }: { s: Source }) {
  const [open, setOpen] = useState(false)
  const Icon = s.icon
  return (
    <Collapsible open={open} onOpenChange={setOpen} className={cn("border-b border-[#eef1f4] last:border-b-0", open && "bg-day-panel")}>
      <CollapsibleTrigger className="grid w-full cursor-pointer grid-cols-[32px_minmax(0,1fr)_auto_20px] items-center gap-3 px-3 py-3 text-left text-[13px] hover:bg-day-panel md:grid-cols-[32px_minmax(0,1.4fr)_minmax(0,1fr)_120px_120px_20px]">
        <span aria-hidden className="grid size-8 place-items-center rounded-full bg-day-panel">
          <Icon className="size-4 text-day-ink-2" />
        </span>
        <span className="min-w-0">
          <span className="block font-medium">{s.name}</span>
          <span className="block text-[12px] text-day-muted">{s.provides}</span>
        </span>
        <span className="text-day-ink-2 max-md:hidden">{s.volume}</span>
        <span className={cn("inline-flex items-center gap-1.5", s.connected ? "text-day-ok" : "text-day-crit")}>
          <span aria-hidden className={cn("size-1.5 rounded-full", s.connected ? "bg-day-ok" : "bg-day-crit")} />
          {s.connected ? "Connected" : "Down"}
        </span>
        <span className="text-day-muted max-md:hidden">{s.sync === "Live" ? "Live" : `Synced ${s.sync}`}</span>
        <ChevronDown aria-hidden className={cn("size-4 text-day-muted transition-transform", open && "rotate-180")} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <dl className="m-0 grid gap-x-6 gap-y-3 px-3 pt-1 pb-4 text-[13px] md:ml-[44px] md:grid-cols-3">
          <div>
            <dt className="text-[12px] text-day-muted">How often</dt>
            <dd className="m-0">{s.cadence}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-day-muted">Covers</dt>
            <dd className="m-0">{s.covers}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-day-muted">Fields Heatline reads</dt>
            <dd className="m-0 flex flex-wrap gap-1 pt-0.5">
              {s.fields.map((f) => (
                <code key={f} className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[11.5px] text-day-ink-2 shadow-[inset_0_0_0_1px_var(--color-day-line)]">
                  {f}
                </code>
              ))}
            </dd>
          </div>
        </dl>
      </CollapsibleContent>
    </Collapsible>
  )
}

export function Sources() {
  const connected = SOURCES.filter((s) => s.connected).length
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-2 pt-2">
        <h1 className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.01em] max-md:text-[20px]">
          Sources{" "}
          <span className="font-normal text-day-muted">
            {connected} of {SOURCES.length} connected
          </span>
        </h1>
        <span className="text-[13px] text-day-muted max-md:hidden">Systems the region already runs. All connections shown are samples</span>
      </div>

      <section aria-labelledby="flow-h" className="rounded-[20px] bg-white p-4">
        <h2 id="flow-h" className="m-0 mb-3 text-[15px] font-semibold">
          How a finding is made
        </h2>
        <ol className="m-0 grid list-none gap-3 p-0 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch">
          {ROLES.map((r, i) => (
            <li key={r.role} className="contents">
              {i > 0 && <ArrowRight aria-hidden className="size-4 self-center justify-self-center text-day-muted max-md:rotate-90" />}
              <div className="flex flex-col gap-2 rounded-[14px] bg-day-panel p-3">
                <span className="text-[13px] font-semibold">
                  {r.label} <span className="font-normal text-day-muted">· {r.what}</span>
                </span>
                <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                  {SOURCES.filter((s) => s.role === r.role).map((s) => (
                    <li key={s.name} className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12.5px]">
                      <s.icon aria-hidden className="size-3.5 text-day-ink-2" />
                      {s.name}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="systems-h" className="flex flex-col rounded-[20px] bg-white px-1 pt-4 pb-1">
        <h2 id="systems-h" className="m-0 mb-1 px-3 text-[15px] font-semibold">
          Connected systems
        </h2>
        <div className="grid grid-cols-[32px_minmax(0,1fr)_auto_20px] gap-3 px-3 py-1.5 text-[12px] font-medium text-day-muted md:grid-cols-[32px_minmax(0,1.4fr)_minmax(0,1fr)_120px_120px_20px]">
          <span />
          <span>Source</span>
          <span className="max-md:hidden">Volume</span>
          <span>Status</span>
          <span className="max-md:hidden">Last sync</span>
          <span />
        </div>
        {SOURCES.map((s) => (
          <SourceRow key={s.name} s={s} />
        ))}
      </section>

      <section aria-labelledby="more-h" className="flex flex-col gap-3 rounded-[20px] bg-white p-4">
        <div>
          <h2 id="more-h" className="m-0 text-[15px] font-semibold">
            Can be connected
          </h2>
          <p className="m-0 text-[13px] text-day-muted">More sources mean fewer blind spots. Requests go to the platform team.</p>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {CONNECTORS.map((c) => (
            <li key={c}>
              <Button
                variant="pill"
                size="pill-sm"
                onClick={() => toast(`${c} requested`, { description: "Connector requests go to the platform team. Not active in this prototype." })}
              >
                <Plus className="size-3.5" />
                {c}
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Connection health" className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[14px] border border-dashed border-[#c9d1d9] px-4 py-3 text-[13px] text-day-ink-2">
        <span className={cn("inline-flex items-center gap-2 font-semibold", connected === SOURCES.length ? "text-day-ok" : "text-day-crit")}>
          <span aria-hidden className={cn("size-2 rounded-full", connected === SOURCES.length ? "bg-day-ok" : "bg-day-crit")} />
          {connected === SOURCES.length ? "Everything connected" : `${SOURCES.length - connected} down`}
        </span>
        <span>Tickets go out two-way</span>
        <Link href="/app/sites" className="text-day-ink-2">
          Cameras and robots by site
        </Link>
      </section>
    </>
  )
}
