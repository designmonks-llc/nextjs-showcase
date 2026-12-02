"use client"

import "@fontsource/overpass/400.css"
import "@fontsource/overpass/600.css"
import "@fontsource/overpass-mono/400.css"
import { useMemo, useRef, useState } from "react"
import gsap from "gsap"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { useGSAP } from "@gsap/react"
import { makeScene } from "@/lib/thermal"
import { SensorCanvas } from "@/components/thermal/SensorCanvas"

gsap.registerPlugin(DrawSVGPlugin)

// Sheet colours: navy drawing field, pale linework, amber reserved for the finding.
const C = { bg: "#06213F", field: "#0A2B50", line: "#CFD8E3", faint: "#5F7896", text: "#E7EDF4", sub: "#9DB0C5", amber: "#E9A23B", amberInk: "#1A1205" }

// Plan geometry, in drawing units (viewBox 1000 x 760).
const VB = { w: 1000, h: 760 }
const RACK = { x0: 170, w: 44, d: 30 }
const ROWS = [
  { id: "A", y: 150 }, { id: "B", y: 210 }, { id: "C", y: 300 },
  { id: "D", y: 360 }, { id: "E", y: 450 }, { id: "F", y: 510 },
]
const COLS = 14
const AISLE = { ab: 195, cd: 345, ef: 495 }
const XEND = RACK.x0 + COLS * RACK.w
const HOT = { col: 11, row: 3 } // D-12
const hot = { x: RACK.x0 + HOT.col * RACK.w, y: ROWS[HOT.row].y }
const hotC = { x: hot.x + RACK.w / 2, y: hot.y + RACK.d / 2 }
const CRAC_Y = [120, 260, 400, 540]
const ROUTE = `M110,600 V${AISLE.ab} H${XEND + 20} V${AISLE.cd} H150 V${AISLE.ef} H${XEND + 20} V600 H110`
const CAMS = [
  { x: 80, y: 100, a: 45 }, { x: 80, y: 640, a: -45 }, { x: 300, y: 92, a: 90 }, { x: 650, y: 92, a: 90 },
  { x: 300, y: 648, a: -90 }, { x: 650, y: 648, a: -90 }, { x: 920, y: 100, a: 135 }, { x: 920, y: 640, a: -135 },
]
const scene = makeScene(77, "rack", "pdu", 96, 72)

function wedge(c: { x: number; y: number; a: number }, len = 190, spread = 19) {
  const r = (d: number) => ((c.a + d) * Math.PI) / 180
  return `${c.x},${c.y} ${c.x + Math.cos(r(-spread)) * len},${c.y + Math.sin(r(-spread)) * len} ${c.x + Math.cos(r(spread)) * len},${c.y + Math.sin(r(spread)) * len}`
}

// Revision cloud: scalloped outline, the way engineers mark a change on a drawing.
function cloud(x: number, y: number, w: number, h: number, r = 6) {
  const nx = Math.max(2, Math.round(w / (2 * r)))
  const ny = Math.max(2, Math.round(h / (2 * r)))
  const sx = w / nx
  const sy = h / ny
  let d = `M${x},${y}`
  for (let i = 0; i < nx; i++) d += ` a${sx / 2},${sx / 2} 0 0 1 ${sx},0`
  for (let i = 0; i < ny; i++) d += ` a${sy / 2},${sy / 2} 0 0 1 0,${sy}`
  for (let i = 0; i < nx; i++) d += ` a${sx / 2},${sx / 2} 0 0 1 ${-sx},0`
  for (let i = 0; i < ny; i++) d += ` a${sy / 2},${sy / 2} 0 0 1 0,${-sy}`
  return d
}

const LEGEND = [
  { k: "cam", label: "Fixed CCTV camera, field of view" },
  { k: "route", label: "Patrol robot route, thermal camera" },
  { k: "rack", label: "Equipment rack, grid ref" },
  { k: "crac", label: "CRAC unit" },
  { k: "rev", label: "Thermal finding, pending review" },
]

const NOTES = [
  "Rack positions from the asset database. Grid references match rack labels on site.",
  "Robot passes each rack face 6 times a day. Thermal frames are scored against each asset's own baseline.",
  "No finding becomes a ticket until an engineer approves it. Dismissals are logged against the asset.",
]

function Mono({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`font-[Overpass_Mono] ${className}`}>{children}</span>
}

function LegendSymbol({ k }: { k: string }) {
  return (
    <svg width="34" height="16" viewBox="0 0 34 16" className="shrink-0">
      {k === "cam" && (
        <>
          <polygon points="6,8 34,1 34,15" fill="#fff" fillOpacity={0.12} />
          <rect x="1" y="5" width="9" height="6" fill={C.line} />
        </>
      )}
      {k === "route" && <line x1="0" x2="34" y1="8" y2="8" stroke={C.amber} strokeDasharray="5 4" strokeWidth={1.5} />}
      {k === "rack" && <rect x="4" y="3" width="26" height="10" fill="none" stroke={C.line} />}
      {k === "crac" && (
        <>
          <rect x="4" y="2" width="26" height="12" fill="url(#hatch-legend)" stroke={C.line} />
          <defs>
            <pattern id="hatch-legend" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="5" stroke={C.faint} />
            </pattern>
          </defs>
        </>
      )}
      {k === "rev" && <path d={cloud(5, 3, 24, 10, 3)} fill="none" stroke={C.amber} />}
    </svg>
  )
}

export function HeroDrawing() {
  const root = useRef<HTMLDivElement>(null)
  const route = useRef<SVGPathElement>(null)
  const robot = useRef<SVGGElement>(null)
  const ctl = useMemo(() => ({ heat: 0 }), [])
  const [found, setFound] = useState(false)
  const [approved, setApproved] = useState(false)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const path = route.current!
      const len = path.getTotalLength()
      let flagged = false

      const flag = (instant: boolean) => {
        if (flagged) return
        flagged = true
        setFound(true)
        const d = instant ? 0 : 1
        gsap.to(ctl, { heat: 1, duration: 0.8 * d })
        gsap.to(q("[data-bloom]"), { opacity: 0.9, scale: 1, duration: 0.8 * d, ease: "power2.out" })
        gsap.fromTo(q("[data-cloud]"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.9 * d, ease: "power1.inOut" })
        gsap.to(q("[data-delta]"), { opacity: 1, duration: 0.3 * d, delay: 0.7 * d })
        gsap.fromTo(q("[data-revb]"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5 * d, delay: 0.9 * d })
      }

      const mm = gsap.matchMedia()
      mm.add({ reduce: "(prefers-reduced-motion: reduce)", ok: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
        if (ctx.conditions?.reduce) {
          robot.current?.setAttribute("transform", `translate(${hotC.x},${AISLE.cd})`)
          flag(true)
          return
        }
        // The cloud stays hidden until the robot reaches D-12.
        gsap.set(q("[data-cloud]"), { drawSVG: "0%" })
        // The sheet plots itself: frame, grid, walls, racks, then the services.
        const tl = gsap.timeline({ delay: 0.15 })
        tl.from(q("[data-plot='frame']"), { drawSVG: "0%", duration: 0.7, ease: "power2.inOut" })
          .from(q("[data-plot='wall']"), { drawSVG: "0%", duration: 0.7, ease: "power2.inOut" }, "-=0.2")
          .from(q("[data-plot='bubble']"), { opacity: 0, scale: 0.6, transformOrigin: "center", duration: 0.25, stagger: 0.015 }, "-=0.3")
          .from(q("[data-plot='rack']"), { drawSVG: "0%", duration: 0.35, stagger: 0.004 }, "-=0.3")
          .from(q("[data-plot='crac'], [data-plot='dim'], [data-plot='misc']"), { opacity: 0, duration: 0.4, stagger: 0.03 }, "-=0.2")
          .from(q("[data-plot='fov']"), { opacity: 0, duration: 0.4, stagger: 0.04 }, "-=0.3")
          .from(path, { opacity: 0, duration: 0.4 }, "-=0.2")
          .from(q("[data-sheet] > *"), { opacity: 0, y: 8, duration: 0.5, stagger: 0.06 }, 0.3)
          .add(() => {
            const p = { t: 0 }
            gsap.to(p, {
              t: 1,
              duration: 16,
              ease: "none",
              repeat: -1,
              onUpdate: () => {
                const pt = path.getPointAtLength(p.t * len)
                robot.current?.setAttribute("transform", `translate(${pt.x},${pt.y})`)
                if (Math.abs(pt.y - AISLE.cd) < 2 && Math.abs(pt.x - hotC.x) < 10) flag(false)
              },
            })
          })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="min-h-[100dvh] p-3 font-[Overpass] md:p-4" style={{ background: C.bg, color: C.text }}>
      {/* Sheet: drawing field on the left, notes and title block on the right. */}
      <div className="grid min-h-[calc(100dvh-24px)] border md:min-h-[calc(100dvh-32px)] lg:grid-cols-[minmax(0,1fr)_400px]" style={{ borderColor: C.line }}>
        <div className="relative flex items-center justify-center p-3 lg:border-r" style={{ background: C.field, borderColor: C.line }}>
          <div className="relative w-full" style={{ aspectRatio: `${VB.w} / ${VB.h}`, maxWidth: `calc((100dvh - 56px) * ${VB.w / VB.h})` }}>
            <svg viewBox={`0 0 ${VB.w} ${VB.h}`} className="absolute inset-0 size-full font-[Overpass_Mono]" fontSize={10}>
              <defs>
                <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="6" stroke={C.faint} />
                </pattern>
              </defs>

              <rect data-plot="frame" x={8} y={8} width={VB.w - 16} height={VB.h - 16} fill="none" stroke={C.faint} />

              {/* Walls with door openings and swings. */}
              <path data-plot="wall" d={`M70,90 H470 M530,90 H930 V650 H70 V380 M70,330 V90`} fill="none" stroke={C.line} strokeWidth={2.5} />
              <path data-plot="misc" d="M470,90 A60,60 0 0 1 530,90" fill="none" stroke={C.faint} transform="translate(0,0)" />
              <path data-plot="misc" d="M470,90 L470,150 M70,330 L120,330" fill="none" stroke={C.faint} />
              <path data-plot="misc" d="M120,330 A50,50 0 0 1 70,380" fill="none" stroke={C.faint} />

              {/* Column and row grid bubbles. */}
              {Array.from({ length: COLS }, (_, i) => {
                const cx = RACK.x0 + i * RACK.w + RACK.w / 2
                return (
                  <g key={i} data-plot="bubble">
                    <line x1={cx} x2={cx} y1={128} y2={ROWS[0].y} stroke={C.faint} strokeDasharray="2 3" />
                    <circle cx={cx} cy={118} r={10} fill={C.field} stroke={C.line} />
                    <text x={cx} y={121.5} textAnchor="middle" fill={C.text}>
                      {i + 1}
                    </text>
                  </g>
                )
              })}
              {ROWS.map((r) => (
                <g key={r.id} data-plot="bubble">
                  <circle cx={140} cy={r.y + RACK.d / 2} r={10} fill={C.field} stroke={C.line} />
                  <text x={140} y={r.y + RACK.d / 2 + 3.5} textAnchor="middle" fill={C.text}>
                    {r.id}
                  </text>
                </g>
              ))}

              {/* Camera fields of view, under the racks. */}
              {CAMS.map((c, i) => (
                <polygon key={i} data-plot="fov" points={wedge(c)} fill="#FFFFFF" fillOpacity={0.045} />
              ))}

              {/* Racks. */}
              {ROWS.map((r) =>
                Array.from({ length: COLS }, (_, i) => (
                  <rect key={`${r.id}${i}`} data-plot="rack" x={RACK.x0 + i * RACK.w} y={r.y} width={RACK.w} height={RACK.d} fill="none" stroke={C.line} strokeOpacity={0.8} />
                )),
              )}

              {/* CRAC units, hatched. */}
              {CRAC_Y.map((y, i) => (
                <g key={y} data-plot="crac">
                  <rect x={852} y={y} width={56} height={80} fill="url(#hatch)" stroke={C.line} />
                  <rect x={862} y={y + 30} width={36} height={18} fill={C.field} />
                  <text x={880} y={y + 43} textAnchor="middle" fill={C.text}>
                    CRAC-{i + 1}
                  </text>
                </g>
              ))}

              {/* Dimension strings. */}
              <g data-plot="dim" stroke={C.faint} fill={C.sub}>
                <line x1={RACK.x0} x2={XEND} y1={632} y2={632} />
                <line x1={RACK.x0} x2={RACK.x0} y1={624} y2={640} />
                <line x1={XEND} x2={XEND} y1={624} y2={640} />
                <line x1={RACK.x0 - 4} x2={RACK.x0 + 4} y1={636} y2={628} />
                <line x1={XEND - 4} x2={XEND + 4} y1={636} y2={628} />
                <text x={(RACK.x0 + XEND) / 2} y={626} textAnchor="middle" stroke="none">
                  14 @ 600 = 8 400
                </text>
              </g>
              {[ROWS[1].y + RACK.d + (ROWS[2].y - ROWS[1].y - RACK.d) / 2, ROWS[3].y + RACK.d + (ROWS[4].y - ROWS[3].y - RACK.d) / 2].map((y) => (
                <text key={y} data-plot="dim" x={(RACK.x0 + XEND) / 2} y={y + 3.5} textAnchor="middle" fill={C.faint} letterSpacing={3}>
                  HOT AISLE
                </text>
              ))}

              {/* Robot dock, north arrow, drawing title. */}
              <g data-plot="misc">
                <rect x={88} y={588} width={44} height={24} fill="none" stroke={C.line} />
                <text x={110} y={580} textAnchor="middle" fill={C.sub}>
                  DOCK
                </text>
              </g>
              <g data-plot="misc" transform="translate(965,52)">
                <circle r={16} fill="none" stroke={C.line} />
                <path d="M0,-14 L6,6 L0,2 L-6,6 Z" fill={C.line} />
                <text y={-20} textAnchor="middle" fill={C.text}>
                  N
                </text>
              </g>
              <g data-plot="misc" transform="translate(70,700)">
                <circle r={13} fill="none" stroke={C.line} />
                <text y={4} textAnchor="middle" fill={C.text} fontSize={12}>
                  1
                </text>
                <text x={24} y={-1} fill={C.text} fontSize={13} className="font-[Overpass]" fontWeight={600}>
                  PLAN, SWITCH ROOM 2
                </text>
                <line x1={24} x2={232} y1={6} y2={6} stroke={C.line} />
                <text x={24} y={22} fill={C.sub}>
                  SCALE 1:100
                </text>
              </g>

              {/* Cameras with tags. */}
              {CAMS.map((c, i) => (
                <g key={i} data-plot="misc" transform={`translate(${c.x},${c.y}) rotate(${c.a})`}>
                  <rect x={-6} y={-4} width={12} height={8} fill={C.line} />
                  <polygon points="6,-3 11,-6 11,6 6,3" fill={C.line} />
                  <g transform={`rotate(${-c.a})`}>
                    <rect x={-14} y={c.y > 400 ? 9 : -25} width={28} height={14} fill={C.field} stroke={C.faint} />
                    <text x={0} y={c.y > 400 ? 19.5 : -14.5} textAnchor="middle" fill={C.sub} fontSize={9}>
                      C{i + 1}
                    </text>
                  </g>
                </g>
              ))}

              {/* Patrol route and robot. */}
              <path ref={route} d={ROUTE} fill="none" stroke={C.amber} strokeWidth={1.5} strokeDasharray="6 5" />

              {/* The finding: revision cloud and delta tag on D-12. */}
              <path data-cloud d={cloud(hot.x - 10, hot.y - 10, RACK.w + 20, RACK.d + 20)} fill="none" stroke={C.amber} strokeWidth={1.5} />
              <g data-delta opacity={0} transform={`translate(${hot.x + RACK.w + 22},${hot.y + RACK.d + 24})`}>
                <path d="M0,-12 L11,8 L-11,8 Z" fill={C.bg} stroke={C.amber} />
                <text y={5} textAnchor="middle" fill={C.amber} fontSize={10}>
                  B
                </text>
              </g>

              <g ref={robot} transform={`translate(110,600)`}>
                <circle r={11} fill={C.amber} fillOpacity={0.18} />
                <circle r={5} fill={C.amber} />
              </g>
            </svg>

            {/* Thermal view of D-12 from the robot's camera. */}
            <div
              data-bloom
              className="pointer-events-none absolute overflow-hidden opacity-0 mix-blend-screen"
              style={{
                left: `${((hotC.x - 80) / VB.w) * 100}%`,
                top: `${((hotC.y - 60) / VB.h) * 100}%`,
                width: `${(160 / VB.w) * 100}%`,
                height: `${(120 / VB.h) * 100}%`,
                transform: "scale(0.6)",
                maskImage: "radial-gradient(closest-side, #000 65%, transparent)",
              }}
            >
              <SensorCanvas scene={scene} ctl={ctl} className="object-cover" />
            </div>
          </div>
        </div>

        {/* Notes column, read top to bottom like the right edge of a drawing sheet. */}
        <aside data-sheet className="flex flex-col text-[13px]">
          <section className="border-b px-6 pt-6 pb-5" style={{ borderColor: C.line }}>
            <h1 className="text-[26px] leading-[1.15] font-semibold tracking-[-0.01em]">Every rack in Switch Room 2 is already on camera.</h1>
            <p className="mt-2.5 text-[14px] leading-relaxed" style={{ color: C.sub }}>
              Heatline adds the temperature reading, an engineer's sign-off and the ticket.
            </p>
            <button className="mt-4 h-10 px-5 text-[14px] font-semibold active:translate-y-px" style={{ background: C.amber, color: C.amberInk }}>
              Walk the floor
            </button>
          </section>

          <section className="border-b px-6 py-3" style={{ borderColor: C.line }}>
            <Mono className="text-[11px]" >LEGEND</Mono>
            <ul className="mt-2 grid gap-1 text-[12.5px]">
              {LEGEND.map((l) => (
                <li key={l.k} className="flex items-center gap-3" style={{ color: C.sub }}>
                  <LegendSymbol k={l.k} />
                  {l.label}
                </li>
              ))}
            </ul>
          </section>

          <section className="border-b px-6 py-3" style={{ borderColor: C.line }}>
            <Mono className="text-[11px]">GENERAL NOTES</Mono>
            <ol className="mt-2 grid gap-1.5 text-[12.5px]" style={{ color: C.sub }}>
              {NOTES.map((n, i) => (
                <li key={i} className="grid grid-cols-[18px_1fr] leading-snug">
                  <Mono>{i + 1}.</Mono>
                  {n}
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-auto border-t px-6 py-3" style={{ borderColor: C.line }}>
            <Mono className="text-[11px]">REVISIONS</Mono>
            <table className="mt-2 w-full font-[Overpass_Mono] text-[11px]">
              <thead style={{ color: C.faint }}>
                <tr className="text-left">
                  <th className="w-9 pb-1 font-normal">REV</th>
                  <th className="w-20 pb-1 font-normal">DATE</th>
                  <th className="pb-1 font-normal">DESCRIPTION</th>
                </tr>
              </thead>
              <tbody style={{ color: C.sub }}>
                <tr>
                  <td>A</td>
                  <td>23.10.26</td>
                  <td>Coverage survey, sample layout</td>
                </tr>
                <tr data-revb style={{ opacity: 0, color: C.amber }}>
                  <td className="pt-1 align-top">B</td>
                  <td className="pt-1 align-top">23.10.26</td>
                  <td className="pt-1">
                    D-12 PDU-A 71 °C, +30 °C over baseline
                    <div className="mt-1.5">
                      {approved ? (
                        <span style={{ color: C.text }}>Approved, ticket MT-88420 opened</span>
                      ) : (
                        <button
                          disabled={!found}
                          onClick={() => setApproved(true)}
                          className="h-7 px-3 font-[Overpass] text-[12px] font-semibold active:translate-y-px"
                          style={{ background: C.amber, color: C.amberInk }}
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Title block. */}
          <section className="grid grid-cols-2 border-t font-[Overpass_Mono] text-[11px]" style={{ borderColor: C.line }}>
            <div className="col-span-2 border-b px-6 py-2.5" style={{ borderColor: C.line }}>
              <div className="font-[Overpass] text-[19px] font-semibold tracking-[0.06em]" style={{ color: C.text }}>
                HEATLINE PILOT
              </div>
              <div style={{ color: C.sub }}>MTSO-07, thermal and CCTV coverage</div>
            </div>
            {[
              ["SHEET", "E-201"],
              ["SCALE", "1:100"],
              ["DRAWN", "HL"],
              ["STATUS", "Sample layout"],
            ].map(([k, v], i) => (
              <div key={k} className={`px-6 py-1.5 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b" : ""}`} style={{ borderColor: C.line }}>
                <div style={{ color: C.faint }}>{k}</div>
                <div style={{ color: C.text }}>{v}</div>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </div>
  )
}
