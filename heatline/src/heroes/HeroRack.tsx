"use client"

import "@fontsource/archivo-narrow/400.css"
import "@fontsource/archivo-narrow/600.css"
import { useMemo, useRef } from "react"
import gsap from "gsap"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { makeScene } from "@/lib/thermal"
import { SensorCanvas } from "@/components/thermal/SensorCanvas"

gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger)

const C = { bg: "#D9DBDE", ink: "#1C1E21", hair: "#8A8E94", face: "#FFFFFF" }
const U = 20
const TOTAL = 42
const TOP = 12
const FX = 48 // frame x
const FW = 352 // frame width
const scene = makeScene(23, "rack", "block", 96, 20)

// Top-down equipment map. u = top U position, size in U.
const GEAR: { u: number; size: number; label: string; hot?: boolean }[] = [
  { u: 41, size: 2, label: "PATCH-01" },
  { u: 39, size: 2, label: "PDU-A", hot: true },
  { u: 36, size: 3, label: "UPS-02" },
  { u: 32, size: 6, label: "RECT SHELF 3" },
  { u: 25, size: 2, label: "RTR-R14" },
  { u: 22, size: 1, label: "AGG-SW 1" },
  { u: 21, size: 1, label: "AGG-SW 2" },
  { u: 18, size: 4, label: "BBU-05" },
  { u: 12, size: 2, label: "PDU-B" },
  { u: 9, size: 6, label: "RECT SHELF 4" },
]
const yOf = (u: number) => TOP + (TOTAL - u) * U
const hot = GEAR.find((g) => g.hot)!

export function HeroRack() {
  const root = useRef<HTMLDivElement>(null)
  const rack = useRef<HTMLDivElement>(null)
  const tag = useRef<SVGTextElement>(null)
  const ctl = useMemo(() => ({ heat: 1 }), [])

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.from(q("[data-copy] > *"), { y: 14, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 })
      gsap.from(q("[data-draw]"), { drawSVG: "0%", duration: 1.2, ease: "power2.inOut", stagger: 0.015, delay: 0.2 })

      const hotTop = yOf(hot.u)
      const hotBottom = hotTop + hot.size * U
      const scan = { y: TOP }
      let revealed = false
      gsap.to(scan, {
        y: TOP + TOTAL * U,
        ease: "none",
        scrollTrigger: { trigger: rack.current, start: "top 40px", end: "+=1100", pin: true, scrub: 0.4 },
        onUpdate: () => {
          q("[data-scan]")[0]?.setAttribute("transform", `translate(0,${scan.y})`)
          const inside = scan.y >= hotTop
          if (inside && !revealed) {
            revealed = true
            gsap.to(q("[data-thermal]"), { clipPath: "inset(0 0 0% 0)", duration: 0.5, ease: "power2.out" })
            if (tag.current) tag.current.textContent = "PDU-A 71 °C"
            gsap.to(q("[data-tagbg]"), { fill: C.ink, duration: 0.2 })
            gsap.to(tag.current, { fill: "#FFFFFF", duration: 0.2 })
          } else if (!inside && revealed) {
            revealed = false
            gsap.to(q("[data-thermal]"), { clipPath: "inset(0 0 100% 0)", duration: 0.3 })
            if (tag.current) tag.current.textContent = "PDU-A"
            gsap.to(q("[data-tagbg]"), { fill: C.face, duration: 0.2 })
            gsap.to(tag.current, { fill: C.ink, duration: 0.2 })
          }
          void hotBottom
        },
      })
    },
    { scope: root },
  )

  const height = TOP * 2 + TOTAL * U
  return (
    <div ref={root} className="font-[Archivo_Variable]" style={{ background: C.bg, color: C.ink }}>
      <header className="mx-auto flex max-w-[1320px] items-center justify-between px-10 pt-6 font-[Archivo_Narrow] text-[13px]" style={{ color: C.hair }}>
        <b className="font-semibold tracking-[0.14em]" style={{ color: C.ink }}>
          HEATLINE
        </b>
        <span>Rack C-07 · MTSO-07 · sample data</span>
      </header>
      <div data-copy className="mx-auto max-w-[820px] px-6 pt-16 text-center">
        <h1 className="text-[44px] leading-[1.08] font-medium tracking-[-0.02em]">A PDU running 18 °C above its neighbours is a work order today and an outage later.</h1>
        <p className="mx-auto mt-5 max-w-[60ch] text-[17px] leading-relaxed" style={{ color: "#4A4E54" }}>
          The patrol robot's thermal camera already reads every rack face. Heatline compares each U position to its own history, and an engineer approves what becomes a ticket.
        </p>
        <button className="mt-7 h-11 px-5 text-[15px] font-medium text-white" style={{ background: C.ink }}>
          See the rack
        </button>
      </div>

      <div ref={rack} className="relative mx-auto mt-14 w-[520px]">
        <svg viewBox={`0 0 520 ${height}`} width={520} height={height} className="block font-[Archivo_Narrow] text-[11px]">
          <rect data-draw x={FX} y={TOP - 6} width={FW} height={TOTAL * U + 12} fill={C.face} stroke={C.ink} strokeWidth={2} />
          {Array.from({ length: TOTAL }, (_, i) => {
            const u = TOTAL - i
            return (
              <text key={u} x={FX - 10} y={TOP + i * U + 14} textAnchor="end" fill={C.hair}>
                {u}
              </text>
            )
          })}
          {Array.from({ length: TOTAL }, (_, i) => (
            <line key={i} x1={FX + 8} x2={FX + FW - 8} y1={TOP + i * U} y2={TOP + i * U} stroke="#ECEDEF" />
          ))}
          {GEAR.map((g) => {
            const y = yOf(g.u)
            const h = g.size * U
            return (
              <g key={g.label}>
                <rect data-draw x={FX + 10} y={y + 1} width={FW - 20} height={h - 2} fill="none" stroke={C.ink} strokeWidth={1.2} />
                {g.size >= 2 &&
                  Array.from({ length: 12 }, (_, k) => (
                    <circle key={k} cx={FX + 40 + k * 22} cy={y + h / 2} r={2} fill={C.hair} />
                  ))}
                <line x1={FX + FW + 4} x2={FX + FW + 16} y1={y + h / 2} y2={y + h / 2} stroke={C.hair} />
                <rect data-tagbg={g.hot ? "" : undefined} x={FX + FW + 16} y={y + h / 2 - 9} width={g.hot ? 100 : 84} height={18} fill={C.face} stroke={C.ink} />
                <text ref={g.hot ? tag : undefined} x={FX + FW + 22} y={y + h / 2 + 4} fill={C.ink} className="font-semibold">
                  {g.label}
                </text>
              </g>
            )
          })}
          <g data-scan transform={`translate(0,${TOP})`}>
            <line x1={FX - 4} x2={FX + FW + 4} y1={0} y2={0} stroke="#E4572E" strokeWidth={2} />
            <text x={FX + FW + 16} y={-6} fill="#E4572E" className="text-[10px]">
              ROBOT 2 PASS
            </text>
          </g>
        </svg>
        {/* Thermal view inside PDU-A only, revealed when the scan passes it. */}
        <div
          data-thermal
          className="absolute"
          style={{ left: FX + 11, top: yOf(hot.u) + 2, width: FW - 22, height: hot.size * U - 4, clipPath: "inset(0 0 100% 0)" }}
        >
          <SensorCanvas scene={scene} ctl={ctl} className="object-cover" />
        </div>
      </div>
      <div className="h-[30vh]" />
      <p className="pb-10 text-center font-[Archivo_Narrow] text-[12px]" style={{ color: C.hair }}>
        Scroll to run the robot's camera pass. Sample rack, simulated sensor.
      </p>
    </div>
  )
}
