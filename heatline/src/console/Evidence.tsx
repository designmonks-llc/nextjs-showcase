import { useEffect, useRef, useState } from "react"
import { Eye, Loader2, RotateCw, Thermometer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PHOTOS } from "@/data/photos"
import type { Alert } from "@/data/types"
import { loadImage, renderPhotoThermal, type HeatSpot } from "@/lib/photoThermal"
import { T_MAX, T_MIN } from "@/lib/thermal"
import { cn } from "@/lib/utils"
import { camName, isRobot, useConsole } from "@/store/console"
import { clock, siteLabel } from "./format"

/** Heat level that makes the fault read hotter for hotter findings. */
const heatFor = (a: Alert) => {
  const peak = a.trend?.peak ?? 60
  return Math.max(0.25, Math.min(1, ((peak - T_MIN) / (T_MAX - T_MIN) - 0.2) / 0.6))
}

const spotOf = (a: Alert): HeatSpot => ({ x: a.spot.x, y: a.spot.y, w: a.box.w, h: a.box.h, heat: heatFor(a) })

/** Thermal version of the finding's own photo, so both views show the same scene. */
function ThermalCanvas({ alert, width, live = false, frameKey = 0, className }: { alert: Alert; width: number; live?: boolean; frameKey?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let stop = false
    let id: ReturnType<typeof setInterval> | undefined
    loadImage(PHOTOS[alert.photo].src).then((img) => {
      const ctx = ref.current?.getContext("2d")
      if (stop || !ctx) return
      const spot = spotOf(alert)
      renderPhotoThermal(ctx, img, spot, width)
      if (live && !matchMedia("(prefers-reduced-motion: reduce)").matches) id = setInterval(() => renderPhotoThermal(ctx, img, spot, width, 0.02), 1000 / 6)
    })
    return () => {
      stop = true
      clearInterval(id)
    }
  }, [alert, width, live, frameKey])
  return <canvas ref={ref} aria-hidden className={cn("block bg-[#000004] object-cover", className)} />
}

/** Small still thermal frame for lists. */
export function ThermalThumb({ alert, className }: { alert: Alert; className?: string }) {
  return <ThermalCanvas alert={alert} width={112} className={className} />
}

/** Detection box and label, in photo coordinates, shared by both views. */
function Overlay({ alert }: { alert: Alert }) {
  const { x, y } = alert.spot
  const { w, h, dashed } = alert.box
  return (
    <>
      <div aria-hidden className={cn("absolute rounded-md border-2 border-white", dashed && "border-dashed")} style={{ left: `${x - w / 2}%`, top: `${y - h / 2}%`, width: `${w}%`, height: `${h}%` }} />
      <span className="absolute rounded-lg bg-white px-2.5 py-1 text-[12px] font-semibold text-day-ink max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[10px]" style={{ left: `${Math.min(x + w / 2 + 1, 70)}%`, top: `${Math.max(y - h / 2, 2)}%` }}>
        {alert.tag.title}
      </span>
    </>
  )
}

export function Evidence({ alert }: { alert: Alert }) {
  const captured = useConsole((s) => s.captured[alert.id])
  const rc = useConsole((s) => s.rechecks[alert.id])
  const recheck = useConsole((s) => s.recheck)
  const now = useConsole((s) => s.now)
  // Parent keys this component by finding id, so the view resets per finding.
  const [view, setView] = useState<"thermal" | "visible">(alert.visual)

  const robot = isRobot(alert.cam)
  const cam = camName(alert.cam)
  const thermal = alert.visual === "thermal" && view === "thermal"
  const label = robot ? `Captured ${clock(captured ?? now)} · ${cam}` : `Live · ${cam}${thermal ? ", thermal" : ""}`
  const alt = `${thermal ? "Thermal" : "Camera"} frame of ${alert.asset} at ${siteLabel(alert.site)}. ${alert.tag.title}: ${alert.tag.detail}.`

  return (
    <figure className="m-0 flex min-w-0 flex-[999_1_420px] flex-col gap-2">
      <div role="img" aria-label={alt} className="relative mx-auto aspect-[16/10] w-full max-w-[calc(min(64vh,600px)*1.6)] overflow-hidden rounded-2xl bg-[#000004]">
        {thermal ? (
          <ThermalCanvas alert={alert} width={720} live={!robot} frameKey={captured ?? 0} className="absolute inset-0 size-full" />
        ) : (
          <img src={PHOTOS[alert.photo].src} alt="" className={cn("absolute inset-0 size-full object-cover", alert.obstructed && "blur-[2px] brightness-[0.3]")} />
        )}
        <Overlay alert={alert} />
        <span className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-[rgba(18,26,36,0.72)] px-3 py-1.5 text-[13px] font-medium text-white max-sm:top-2 max-sm:left-2 max-sm:px-2.5 max-sm:py-1 max-sm:text-[11px]">
          <span aria-hidden className={cn("size-2 rounded-full", robot ? "bg-day-rail-icon" : "bg-day-mark")} />
          {label}
        </span>
        {alert.visual === "thermal" && (
          <div className="absolute bottom-3 left-3 flex gap-2 max-sm:bottom-2 max-sm:left-2 max-sm:[&_button]:size-8">
            {(["thermal", "visible"] as const).map((v) => (
              <Button
                key={v}
                size="icon-pill"
                variant={view === v ? "pill" : "quiet"}
                aria-label={v === "thermal" ? "Thermal view" : "Visible view"}
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cn(view === v && "border-0")}
              >
                {v === "thermal" ? <Thermometer className="size-[18px]" /> : <Eye className="size-[18px]" />}
              </Button>
            ))}
          </div>
        )}
        {thermal && (
          <div className="absolute right-3 bottom-3 flex items-center gap-2 rounded-full max-sm:hidden bg-[rgba(18,26,36,0.72)] px-2.5 py-2 font-mono text-[11px] leading-none text-white">
            <span>{T_MIN} °C</span>
            <span aria-hidden className="thermal-ramp h-1.5 w-16 rounded-sm" />
            <span>{T_MAX} °C</span>
          </div>
        )}
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[12px] text-day-muted">
        <span>
          {siteLabel(alert.site)} · {alert.asset}
          {robot && " · next pass in about 30 min"}
        </span>
        {robot &&
          (rc?.status === "going" ? (
            <span role="status" className="inline-flex h-9 items-center gap-2 rounded-full bg-day-panel px-3.5 text-[13px] font-medium text-day-ink">
              <Loader2 className="size-4 animate-spin" />
              {cam} on the way
            </span>
          ) : (
            <Button variant="pill" size="pill-sm" onClick={() => recheck(alert.id)}>
              <RotateCw className="size-4" />
              {rc?.status === "done" ? `New frame at ${clock(rc.at)} · Recheck` : `Ask ${cam} to recheck`}
            </Button>
          ))}
      </figcaption>
    </figure>
  )
}
