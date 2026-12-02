import { cn } from "@/lib/utils"

/** Heatline mark: an H whose crossbar rises to a hot point. */
export function LogoMark({ className, ink = "currentColor" }: { className?: string; ink?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("block", className)}>
      <path d="M19 14 V50 M45 14 V50" stroke={ink} strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M19 38 L41 27" stroke={ink} strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="45" cy="25" r="5" fill="var(--color-day-mark)" />
    </svg>
  )
}
