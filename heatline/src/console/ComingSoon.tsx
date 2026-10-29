import Link from "next/link"

const PAGES = {
  sites: {
    title: "Sites",
    what: "A map of all 320 sites, with each site's floor plans and cameras.",
  },
  sources: {
    title: "Sources",
    what: "The systems Heatline connects to, and whether each one is working.",
  },
}

export function ComingSoon({ page }: { page: keyof typeof PAGES }) {
  const p = PAGES[page]
  return (
    <section aria-labelledby="soon-h" className="flex min-h-[420px] flex-1 flex-col items-start justify-center gap-3 rounded-[20px] bg-white p-10">
      <span className="rounded-full bg-day-panel px-3 py-1 text-[12px] font-semibold text-day-muted">Coming soon</span>
      <h1 id="soon-h" className="m-0 text-[26px] font-semibold tracking-[-0.01em]">
        {p.title}
      </h1>
      <p className="m-0 max-w-[60ch] text-[15px] text-day-ink-2">{p.what}</p>
      <p className="m-0 text-[13px] text-day-muted">This demo covers the Dashboard and Tickets.</p>
      <div className="mt-2 flex gap-2">
        <Link href="/app" className="inline-flex h-10 items-center rounded-full bg-day-ink px-4 text-[13px] font-semibold text-white">
          Go to Dashboard
        </Link>
        <Link href="/app/tickets" className="inline-flex h-10 items-center rounded-full border border-day-line-2 px-4 text-[13px] font-medium text-day-ink">
          Go to Tickets
        </Link>
      </div>
    </section>
  )
}
