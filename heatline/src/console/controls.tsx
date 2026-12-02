import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

// Radix Select can't use "" as an item value, so "all" stands for no filter.
export const ALL = "all"

interface PillSelectProps {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  size?: "sm" | "md" | "lg"
  className?: string
}

/** shadcn Select styled as the console's pill control. */
export function PillSelect({ label, value, onChange, options, size = "md", className }: PillSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={label}
        className={cn(
          "rounded-full border-day-line-2 bg-white text-day-ink focus-visible:border-day-ink",
          size === "lg" && "h-11! px-4 text-[14px] font-medium",
          size === "md" && "h-[34px]! px-3 text-[13px]",
          size === "sm" && "h-10! min-w-0 flex-1 px-3 text-[13px]",
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="start" className="rounded-xl bg-white">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="rounded-lg text-[13px]">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** shadcn Input with a leading search icon, pill shaped. */
export function SearchField({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-[15px] -translate-y-1/2 text-day-muted" />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-[34px] rounded-full border-day-line-2 bg-white pl-8 text-[13px] text-day-ink md:text-[13px] placeholder:text-day-muted focus-visible:border-day-ink focus-visible:ring-0"
      />
    </div>
  )
}

/** Underline tabs with a count, built on shadcn Tabs (line variant). */
export function CountTabs({ items, className }: { items: { value: string; label: string; count: number; tone?: "crit" }[]; className?: string }) {
  return (
    <TabsList variant="line" className={cn("h-auto! w-full justify-start gap-x-5 gap-y-1 rounded-none border-b border-[#eef1f4] p-0 md:flex-wrap max-md:overflow-x-auto max-md:[scrollbar-width:none]", className)}>
      {items.map((x) => (
        <TabsTrigger
          key={x.value}
          value={x.value}
          className={cn(
            "group h-10 flex-none rounded-none border-0 px-1 text-[14px] font-medium text-day-muted after:bottom-0! data-active:font-semibold data-active:text-day-ink",
            x.tone === "crit" && "text-day-crit data-active:text-day-crit",
          )}
        >
          {x.label}
          <span
            className={cn(
              "rounded-[9px] px-1.5 font-mono text-[11px] leading-[18px]",
              x.tone === "crit" ? "bg-day-crit text-white" : "bg-[#eef1f4] text-day-ink-2 group-data-active:bg-day-ink group-data-active:text-white",
            )}
          >
            {x.count}
          </span>
        </TabsTrigger>
      ))}
    </TabsList>
  )
}
