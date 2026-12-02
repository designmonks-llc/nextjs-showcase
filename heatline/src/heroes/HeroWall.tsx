"use client"

import "@fontsource/barlow/400.css"
import "@fontsource/barlow/500.css"
import "@fontsource/barlow-condensed/500.css"
import { useMemo, useRef } from "react"
import gsap from "gsap"
import { Flip } from "gsap/Flip"
import { useGSAP } from "@gsap/react"
import { makeScene, rampCss } from "@/lib/thermal"
import { SensorCanvas, type SensorControl } from "@/components/thermal/SensorCanvas"

gsap.registerPlugin(Flip)

const SITES = Array.from({ length: 14 }, (_, i) => `MTSO-${String(i + 1).padStart(2, "0")}`)
const ROWS = "ABCDEF"
const TARGET = 6 // second row, third column
const C = { bg: "#0A0A0B", text: "#E8E6E1", osd: "#8C8C8C", alarm: "#CD040B" }

const TILES = Array.from({ length: 12 }, (_, i) => ({
  cam: `CAM ${String(i * 3 + 4).padStart(2, "0")}`,
  site: SITES[(i * 5) % 14],
  row: ROWS[i % 6],
  scene: makeScene(i * 7 + 3, i % 4 === 3 ? "panel" : "rack", i === TARGET ? "pdu" : "block"),
}))

function Tile({ i, ctl }: { i: number; ctl: SensorControl }) {
  const t = TILES[i]
  const temp = useRef<HTMLSpanElement>(null)
  return (
    <div data-tile={i} className="tile relative overflow-hidden bg-black">
      <SensorCanvas scene={t.scene} ctl={ctl} onFrame={(m) => temp.current && (temp.current.textContent = `${m.toFixed(1)}°C`)} className="object-cover" />
      <div className="pointer-events-none absolute inset-x-2 top-1.5 flex justify-between font-[Barlow_Condensed] text-[11px] tracking-wide" style={{ color: C.text }}>
        <span>
          {t.cam} · {t.site} · ROW {t.row}
        </span>
        <span data-clock>03:14:52</span>
      </div>
      <div className="pointer-events-none absolute top-6 right-1.5 bottom-6 w-1" style={{ background: rampCss }} />
      <span ref={temp} data-temp className="absolute right-3.5 bottom-1.5 font-[Barlow_Condensed] text-[13px]" style={{ color: C.text }} />
      {i === TARGET && (
        <div
          data-roi
          className="pointer-events-none absolute border border-white opacity-0"
          style={{ left: `${t.scene.spot.x * 100}%`, top: `${t.scene.spot.y * 100}%`, width: "9%", height: "40%", translate: "-50% -50%" }}
        />
      )}
    </div>
  )
}

export function HeroWall() {
  const root = useRef<HTMLDivElement>(null)
  const ctls = useMemo(() => TILES.map(() => ({ heat: 0 })), [])

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const target = q(`[data-tile='${TARGET}']`)[0] as HTMLElement
      const tl = gsap.timeline({ delay: 1.2 })
      tl.to(ctls[TARGET], { heat: 1, duration: 1.5, ease: "power2.in" })
        .to(q("[data-roi]"), { opacity: 1, duration: 0.25 })
        .add(() => {
          const state = Flip.getState(q(".tile"))
          target.classList.add("col-span-2", "row-span-2")
          Flip.from(state, { duration: 0.6, ease: "power3.inOut" })
          gsap.to(q(".tile").filter((el) => el !== target), { opacity: 0.4, duration: 0.6 })
          ;(target.querySelector("[data-temp]") as HTMLElement).style.color = C.alarm
        })
      gsap.from(q("[data-copy] > *"), { y: 16, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08, delay: 0.2 })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative h-dvh overflow-hidden font-[Barlow]" style={{ background: C.bg, color: C.text }}>
      <header className="flex h-9 items-center gap-5 overflow-hidden border-b border-white/10 px-4 font-[Barlow_Condensed] text-[12px] tracking-wide whitespace-nowrap" style={{ color: C.osd }}>
        <b className="pr-2 font-medium tracking-[0.12em] text-white">HEATLINE</b>
        <span className="order-last ml-auto pl-4 text-white/60">SAMPLE DATA · SIMULATED SENSORS</span>
        {SITES.map((s, i) => (
          <span key={s}>
            {s} · <span className="text-white/80">{(i * 3) % 9 + 2} s</span>
          </span>
        ))}
      </header>

      <div className="grid h-[calc(100dvh-36px)] grid-flow-dense grid-cols-4 gap-0.5 [grid-auto-rows:calc((100dvh-36px)/3)]">
        {TILES.map((_, i) => (
          <Tile key={i} i={i} ctl={ctls[i]} />
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top_right,#0A0A0B_0%,#0A0A0Bee_28%,transparent_58%)]" />
      <div data-copy className="absolute bottom-10 left-10 max-w-[560px]">
        <h1 className="text-[40px] leading-[1.08] font-medium tracking-[-0.01em]">The region's thermal and CCTV footage is reviewed after an incident, not before one.</h1>
        <p className="mt-4 text-[17px] leading-relaxed" style={{ color: "#B9B6B0" }}>
          Heatline scores every feed every 30 seconds against the asset's own baseline. An engineer signs off on every alert before a ticket opens.
        </p>
        <div className="pointer-events-auto mt-6 flex gap-3">
          <button className="h-11 bg-[#E8E6E1] px-5 text-[15px] font-medium text-black">Open the board</button>
          <button className="h-11 border border-white/30 px-5 text-[15px]">How it works</button>
        </div>
      </div>
    </div>
  )
}
