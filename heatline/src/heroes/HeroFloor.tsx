"use client"

import "@fontsource/overpass/400.css"
import "@fontsource/overpass/600.css"
import "@fontsource/overpass-mono/400.css"
import { useMemo, useRef } from "react"
import gsap from "gsap"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { useGSAP } from "@gsap/react"
import { makeScene } from "@/lib/thermal"
import { SensorCanvas } from "@/components/thermal/SensorCanvas"

gsap.registerPlugin(DrawSVGPlugin)

const C = { bg: "#06213F", panel: "#0B2E55", line: "#CFD8E3", dim: "#7F93AB", amber: "#E9A23B" }
const VW = 1360
const VH = 620
const RX = 220 // first rack x
const RW = 56 // rack width
const RH = 34 // rack depth
const ROW_Y = [78, 146, 246, 314, 414, 482]
const ROWS = "ABCDEF"
const HOT = { row: 3, rack: 11 } // D-12
const hotX = RX + HOT.rack * RW + RW / 2
const hotY = ROW_Y[HOT.row] + RH / 2
const scene = makeScene(77, "rack", "pdu", 96, 72)

// Patrol route: serpentine through the three working aisles, then back along the wall.
const AISLES = [ROW_Y[0] + RH + (ROW_Y[1] - ROW_Y[0] - RH) / 2, ROW_Y[2] + RH + (ROW_Y[3] - ROW_Y[2] - RH) / 2, ROW_Y[4] + RH + (ROW_Y[5] - ROW_Y[4] - RH) / 2]
const L = RX - 40
const R = RX + 14 * RW + 40
const ROUTE = `M${L},${AISLES[0]} H${R} V${AISLES[1]} H${L} V${AISLES[2]} H${R} V${VH - 50} H${L - 60} V${AISLES[0]} H${L}`

const CAMERAS: { x: number; y: number; a: number }[] = [
  { x: 60, y: 60, a: 30 }, { x: 60, y: 560, a: -30 }, { x: 680, y: 40, a: 90 }, { x: 680, y: 580, a: -90 },
  { x: 1300, y: 60, a: 150 }, { x: 1300, y: 560, a: -150 }, { x: 160, y: 310, a: 0 }, { x: 1200, y: 310, a: 180 },
]

function wedge(c: { x: number; y: number; a: number }, len = 300, spread = 22) {
  const r = (d: number) => (d * Math.PI) / 180
  const p = (d: number) => `${c.x + Math.cos(r(c.a + d)) * len},${c.y + Math.sin(r(c.a + d)) * len}`
  return `${c.x},${c.y} ${p(-spread)} ${p(spread)}`
}

export function HeroFloor() {
  const root = useRef<HTMLDivElement>(null)
  const route = useRef<SVGPathElement>(null)
  const robot = useRef<SVGGElement>(null)
  const ctl = useMemo(() => ({ heat: 0 }), [])

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const path = route.current!
      const len = path.getTotalLength()
      gsap.from(q("[data-copy] > *"), { y: 14, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 })
      const tl = gsap.timeline({ delay: 0.3 })
      tl.from(q("[data-draw]"), { drawSVG: "0%", duration: 1.2, ease: "power2.inOut", stagger: 0.01 })
        .from(q("[data-fov]"), { opacity: 0, duration: 0.4, stagger: 0.04 }, "-=0.3")
        .from(path, { opacity: 0, duration: 0.6 }, "-=0.2")
        .add(() => {
          const proxy = { p: 0 }
          let found = false
          gsap.to(proxy, {
            p: 1,
            duration: 14,
            ease: "none",
            repeat: -1,
            onUpdate: () => {
              const pt = path.getPointAtLength(proxy.p * len)
              robot.current?.setAttribute("transform", `translate(${pt.x},${pt.y})`)
              if (!found && Math.abs(pt.x - hotX) < 14 && Math.abs(pt.y - AISLES[1]) < 4) {
                found = true
                gsap.to(ctl, { heat: 1, duration: 0.8 })
                gsap.to(q("[data-bloom]"), { opacity: 0.85, scale: 1, duration: 0.8, ease: "power2.out" })
                gsap.fromTo(q("[data-leader]"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.5, delay: 0.4 })
                gsap.to(q("[data-label]"), { opacity: 1, duration: 0.3, delay: 0.8 })
              }
            },
          })
        })
    },
    { scope: root },
  )

  const chamfer = `M0,0 H${VW} V${VH - 60} L${VW - 70},${VH} H70 L0,${VH - 60} Z`

  return (
    <div ref={root} className="min-h-dvh font-[Overpass]" style={{ background: C.bg, color: "#EEF2F6" }}>
      <div className="mx-auto max-w-[1440px] px-10 pt-7">
        <header className="flex items-center justify-between font-[Overpass_Mono] text-[12px]" style={{ color: C.dim }}>
          <b className="font-normal tracking-[0.16em] text-white">HEATLINE</b>
          <span>MTSO-07 · switch room 2 · sample layout</span>
        </header>
        <div data-copy className="mt-10 grid items-end gap-x-16 gap-y-4 lg:grid-cols-[1.3fr_1fr]">
          <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.01em]">Every rack row in this switch room is already inside a camera's field of view.</h1>
          <div>
            <p className="text-[16px] leading-relaxed" style={{ color: "#B7C4D3" }}>
              Fixed CCTV covers the aisles and the patrol robot's thermal camera covers the rack faces. Heatline maps both onto the floor plan, so a hotspot has an address.
            </p>
            <button className="mt-5 h-10 px-5 text-[14px] font-semibold" style={{ background: C.amber, color: "#1A1205" }}>
              Walk the floor
            </button>
          </div>
        </div>

        <div className="relative mt-8 aspect-[1360/620] w-full">
          <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 size-full font-[Overpass_Mono] text-[11px]">
            <path d={chamfer} fill={C.panel} stroke={C.line} strokeOpacity={0.5} />
            {/* room walls with two door gaps */}
            <path data-draw d={`M40,30 H600 M680,30 H1320 V590 H680 M600,590 H40 V30`} fill="none" stroke={C.line} strokeWidth={2} />
            {CAMERAS.map((c, i) => (
              <g key={i}>
                <polygon data-fov points={wedge(c, 230, 18)} fill="#FFFFFF" fillOpacity={0.045} />
                <rect x={c.x - 5} y={c.y - 5} width={10} height={10} fill={C.line} />
              </g>
            ))}
            {ROW_Y.map((y, r) => (
              <g key={r}>
                <text x={RX - 22} y={y + RH / 2 + 4} fill={C.dim}>
                  {ROWS[r]}
                </text>
                {Array.from({ length: 14 }, (_, k) => (
                  <rect key={k} data-draw x={RX + k * RW} y={y} width={RW} height={RH} fill="none" stroke={C.line} strokeOpacity={0.75} />
                ))}
              </g>
            ))}
            {[0, 1, 2, 3].map((k) => (
              <g key={k}>
                <rect data-draw x={1230} y={70 + k * 130} width={60} height={90} fill="none" stroke={C.line} strokeOpacity={0.75} />
                <text x={1236} y={120 + k * 130} fill={C.dim}>
                  CRAC {k + 1}
                </text>
              </g>
            ))}
            {Array.from({ length: 14 }, (_, k) => (
              <text key={k} x={RX + k * RW + RW / 2 - 6} y={60} fill={C.dim}>
                {String(k + 1).padStart(2, "0")}
              </text>
            ))}
            <path ref={route} d={ROUTE} fill="none" stroke={C.amber} strokeOpacity={0.9} strokeWidth={1.5} strokeDasharray="6 6" />
            <path data-leader d={`M${hotX},${hotY} L${hotX + 70},${hotY + 90} H${hotX + 120}`} fill="none" stroke={C.amber} />
            <g data-label opacity={0}>
              <rect x={hotX + 120} y={hotY + 76} width={196} height={28} fill={C.amber} />
              <text x={hotX + 130} y={hotY + 95} fill="#1A1205" className="text-[13px]">
                D-12 · PDU-A · 71 °C
              </text>
            </g>
            <g ref={robot} transform={`translate(${L},${AISLES[0]})`}>
              <circle r={14} fill={C.amber} fillOpacity={0.18} />
              <circle r={6} fill={C.amber} />
            </g>
            <text x={50} y={VH - 18} fill={C.dim}>
              Sample layout · 6 rows × 14 racks · 8 fixed cameras · patrol robot route
            </text>
          </svg>
          {/* Thermal bloom over rack D-12, seen through the robot's camera. */}
          <div
            data-bloom
            className="pointer-events-none absolute overflow-hidden rounded-full opacity-0 mix-blend-screen"
            style={{
              left: `${((hotX - 90) / VW) * 100}%`,
              top: `${((hotY - 68) / VH) * 100}%`,
              width: `${(180 / VW) * 100}%`,
              height: `${(136 / VH) * 100}%`,
              transform: "scale(0.6)",
              maskImage: "radial-gradient(closest-side, #000 55%, transparent)",
            }}
          >
            <SensorCanvas scene={scene} ctl={ctl} className="object-cover" />
          </div>
        </div>
      </div>
    </div>
  )
}
