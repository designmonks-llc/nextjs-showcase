"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { CircleHelp, LayoutGrid, LogOut, MapPin, Plug, Search, Ticket } from "lucide-react"
import { Command as CommandPrimitive } from "cmdk"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover"
import { Toaster } from "@/components/ui/sonner"
import { SITES } from "@/data/sites"
import { cn } from "@/lib/utils"
import { isOpen, useConsole } from "@/store/console"
import { ALL, PillSelect } from "./controls"
import { LogoMark } from "./Logo"
import { siteLabel, STATES } from "./format"

const NAV = [
  { to: "/app", label: "Dashboard", icon: LayoutGrid, end: true },
  { to: "/app/sites", label: "Sites", icon: MapPin },
  { to: "/app/tickets", label: "Tickets", icon: Ticket },
  { to: "/app/sources", label: "Sources", icon: Plug },
]

function Rail() {
  const open = useConsole((s) => s.alerts.length)
  const pathname = usePathname().replace(/\/$/, "")
  return (
    <nav
      aria-label="Main"
      className="flex shrink-0 rounded-[20px] bg-day-rail md:w-[72px] md:flex-col md:items-center md:gap-2.5 md:py-4 max-md:fixed max-md:inset-x-2 max-md:bottom-2 max-md:z-40 max-md:gap-1 max-md:p-1.5 max-md:shadow-[0_10px_30px_rgba(19,32,46,0.25)]"
    >
      <span role="img" aria-label="Heatline" className="mb-3.5 grid size-11 place-items-center rounded-full bg-white max-md:hidden">
        <LogoMark className="size-8" ink="var(--color-day-ink)" />
      </span>
      {NAV.map(({ to, label, icon: Icon, end }) => {
        const isActive = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)
        return (
          <Link
            key={to}
            href={to}
            aria-current={isActive ? "page" : undefined}
            aria-label={label === "Dashboard" ? `Dashboard, ${open} open findings` : label}
            title={label}
            className={cn(
              "relative flex items-center justify-center transition-colors md:size-11 md:rounded-full max-md:h-14 max-md:flex-1 max-md:flex-col max-md:gap-0.5 max-md:rounded-2xl",
              isActive ? "bg-day-mark text-white" : "text-day-rail-icon hover:text-white md:bg-day-rail-2",
            )}
          >
            <Icon className="size-5" strokeWidth={2} />
            <span className="text-[11px] font-medium md:hidden">{label}</span>
            {label === "Dashboard" && open > 0 && (
              <span className={cn("absolute -top-0.5 -right-1 rounded-lg max-md:top-1 max-md:right-[calc(50%-22px)] px-[5px] font-mono text-[10px] leading-4 font-semibold", isActive ? "bg-white text-day-rail" : "bg-day-mark text-white")}>
                {open}
              </span>
            )}
          </Link>
        )
      })}
      <span className="grow max-md:hidden" />
      <Button aria-label="Help" title="Help" variant="ghost" className="size-11 max-md:hidden rounded-full border border-[#344252] text-day-rail-icon hover:bg-day-rail-2 hover:text-white">
        <CircleHelp className="size-5" />
      </Button>
      <Button aria-label="Sign out" title="Sign out" variant="ghost" className="size-11 max-md:hidden rounded-full bg-[#2a1d1a] text-day-mark hover:bg-[#3a2722] hover:text-day-mark">
        <LogOut className="size-5" />
      </Button>
    </nav>
  )
}

interface Hit {
  kind: "Finding" | "Ticket" | "Site"
  id: string
  title: string
  meta: string
  to: string
}

function GlobalSearch() {
  const alerts = useConsole((s) => s.alerts)
  const tickets = useConsole((s) => s.tickets)
  const router = useRouter()
  const [q, setQ] = useState("")
  const [open, setOpen] = useState(false)

  const hits = useMemo<Hit[]>(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    const has = (...xs: (string | undefined)[]) => xs.some((x) => x?.toLowerCase().includes(s))
    const f: Hit[] = alerts
      .filter((a) => has(a.id, a.title, a.asset, a.site, siteLabel(a.site)))
      .slice(0, 5)
      .map((a) => ({ kind: "Finding", id: a.id, title: a.title, meta: `${a.severity === "critical" ? "Critical" : "Can wait"} · ${siteLabel(a.site)}`, to: `/app?f=${a.id}` }))
    const t: Hit[] = tickets
      .filter((x) => has(x.id, x.asset, x.what, x.site, siteLabel(x.site), x.assignedTo, x.findingId))
      .slice(0, 5)
      .map((x) => ({ kind: "Ticket", id: x.id, title: x.what, meta: `${isOpen(x) ? "Open" : "Verified"} · ${siteLabel(x.site)}`, to: `/app/tickets?t=${x.id}` }))
    const st: Hit[] = SITES.filter((x) => has(x.id, x.city, STATES[x.state]))
      .slice(0, 4)
      .map((x) => ({ kind: "Site", id: x.id, title: `${x.city}, ${STATES[x.state]}`, meta: x.type === "MTSO" ? "Switch center" : "iEN hub", to: `/app/sites?s=${x.id}` }))
    return [...f, ...t, ...st]
  }, [q, alerts, tickets])

  const go = (h: Hit) => {
    router.push(h.to)
    setOpen(false)
    setQ("")
  }

  return (
    <Command shouldFilter={false} className="min-w-0 flex-[1_1_280px] overflow-visible rounded-none! bg-transparent p-0 max-md:order-last max-md:basis-full">
      <Popover open={open && q.trim().length >= 2} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <label className="flex h-11 items-center gap-2.5 rounded-full border border-day-line px-4 text-day-muted focus-within:border-day-ink">
            <Search className="size-[18px] shrink-0" />
            <CommandPrimitive.Input
              value={q}
              onValueChange={(v) => {
                setQ(v)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
              placeholder="Search findings, tickets, sites, cities"
              aria-label="Search findings, tickets, sites, cities"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-day-ink outline-none placeholder:text-day-muted"
            />
          </label>
        </PopoverAnchor>
        <PopoverContent
          align="start"
          sideOffset={6}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="w-(--radix-popover-trigger-width) rounded-2xl bg-white p-1.5 shadow-[0_20px_50px_rgba(19,32,46,0.16)] ring-day-line"
        >
          <CommandList className="max-h-[420px]">
            <CommandEmpty className="py-4 text-[13px] text-day-muted">Nothing matches "{q}".</CommandEmpty>
            {(["Finding", "Ticket", "Site"] as const).map((k) => {
              const group = hits.filter((h) => h.kind === k)
              if (!group.length) return null
              return (
                <CommandGroup key={k} heading={`${k}s`}>
                  {group.map((h) => (
                    <CommandItem key={h.kind + h.id} value={h.kind + h.id} onSelect={() => go(h)} className="items-baseline justify-between gap-3 rounded-xl px-3 py-2 data-selected:bg-day-panel">
                      <span className="min-w-0">
                        <span className="font-mono text-[12px] text-day-muted">{h.id}</span> <span className="font-medium">{h.title}</span>
                      </span>
                      <span className="shrink-0 text-[12px] text-day-muted">{h.meta}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )
            })}
          </CommandList>
        </PopoverContent>
      </Popover>
    </Command>
  )
}

const REGIONS = [{ value: ALL, label: "All sites, Midwest" }, ...Object.entries(STATES).map(([value, label]) => ({ value, label }))]

function TopBar() {
  const region = useConsole((s) => s.region)
  const setRegion = useConsole((s) => s.setRegion)
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] bg-white px-4 py-3 max-md:gap-x-2.5 max-md:px-3">
      <span role="img" aria-label="Heatline" className="grid size-10 shrink-0 place-items-center rounded-full bg-day-rail md:hidden">
        <LogoMark className="size-7" ink="#ffffff" />
      </span>
      <GlobalSearch />
      <PillSelect label="Sites shown" size="lg" value={region || ALL} onChange={(v) => setRegion(v === ALL ? "" : v)} options={REGIONS} />
      <Badge variant="outline" className="h-auto rounded-full max-sm:hidden border-day-line px-2.5 py-1 text-[12px] font-normal text-day-muted">
        Demo data
      </Badge>
      <div className="flex items-center gap-2.5 pl-2 max-md:ml-auto max-md:pl-0">
        <span aria-hidden className="grid size-10 place-items-center rounded-full bg-[#ffe2cf] font-semibold text-[#8a3305]">
          JM
        </span>
        <span className="text-[13px] leading-tight max-md:hidden">
          <strong className="font-semibold">Jordan Miller</strong>
          <br />
          <span className="text-day-muted">Facilities, Midwest</span>
        </span>
      </div>
    </header>
  )
}

export function Shell({ children }: { children: React.ReactNode }) {
  const tick = useConsole((s) => s.tick)
  useEffect(() => {
    // Portals (dialogs, toasts) render on body, so the theme goes there too.
    // The console is light; shadcn's dark: styles key off <html class="dark">, which the hero pages use.
    const html = document.documentElement
    const wasDark = html.classList.contains("dark")
    html.classList.remove("dark")
    document.body.classList.add("day")
    const id = setInterval(tick, 30_000)
    return () => {
      if (wasDark) html.classList.add("dark")
      document.body.classList.remove("day")
      clearInterval(id)
    }
  }, [tick])

  return (
    <div className="day min-h-dvh p-6 max-md:p-0 max-md:pb-24">
      <div className="flex min-h-[calc(100dvh-3rem)] gap-3 rounded-[28px] bg-day-panel p-3 shadow-[0_20px_60px_rgba(19,32,46,0.10)] max-md:min-h-dvh max-md:rounded-none max-md:p-2 max-md:shadow-none">
        <Rail />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <TopBar />
          {children}
        </div>
      </div>
      <Toaster theme="light" position="bottom-center" mobileOffset={{ bottom: 92 }} />
    </div>
  )
}
