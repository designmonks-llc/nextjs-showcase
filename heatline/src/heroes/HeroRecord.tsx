"use client"

import "@fontsource/public-sans/400.css"
import "@fontsource/public-sans/500.css"
import "@fontsource/public-sans/600.css"
import { useMemo, useRef, useState } from "react"
import gsap from "gsap"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { useGSAP } from "@gsap/react"
import { makeScene } from "@/lib/thermal"
import { SensorCanvas } from "@/components/thermal/SensorCanvas"

gsap.registerPlugin(DrawSVGPlugin)

const C = { bg: "#F4F5F7", ink: "#15181D", sub: "#5C6470", rule: "#D0D4DA", alarm: "#CD040B" }
const W = 320
const H = 210
const THRESH = 60
const T_LO = 34
const T_HI = 74
const scene = makeScene(41, "rack", "pdu")

// Seven days of PDU temperature: daily load cycle, then a loose lug on day six.
function trace() {
  const pts: { x: number; t: number }[] = []
  for (let i = 0; i <= 168; i++) {
    let t = 42 + 1.6 * Math.sin(((i - 8) / 24) * Math.PI * 2)
    if (i > 132) t += 26 * Math.pow((i - 132) / 36, 1.7)
    pts.push({ x: (i / 168) * W, t })
  }
  return pts
}
const Y = (t: number) => H - 22 - ((t - T_LO) / (T_HI - T_LO)) * (H - 34)

export function HeroRecord() {
  const root = useRef<HTMLDivElement>(null)
  const line = useRef<SVGPathElement>(null)
  const ctl = useMemo(() => ({ heat: 0 }), [])
  const [crossed, setCrossed] = useState(false)
  const [current, setCurrent] = useState(42)
  const [decision, setDecision] = useState<"" | "approved" | "dismissed">("")
  const pts = useMemo(trace, [])
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${Y(p.t).toFixed(1)}`).join("")
  const crossX = pts.find((p) => p.t >= THRESH)!.x
  const maxT = Math.max(...pts.map((p) => p.t))

  useGSAP(
    () => {
      const path = line.current!
      const len = path.getTotalLength()
      const proxy = { p: 0 }
      let done = false
      gsap.from("[data-copy] > *", { y: 14, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 })
      gsap.to(proxy, {
        p: 1,
        duration: 2.2,
        delay: 0.6,
        ease: "power1.inOut",
        onUpdate: () => {
          gsap.set(path, { drawSVG: `0% ${proxy.p * 100}%` })
          const pt = path.getPointAtLength(proxy.p * len)
          const near = pts[Math.min(pts.length - 1, Math.round((pt.x / W) * 168))]
          setCurrent(near.t)
          ctl.heat = Math.max(0, (near.t - 44) / 24)
          if (!done && pt.x >= crossX) {
            done = true
            setCrossed(true)
            gsap.fromTo("[data-window]", { opacity: 0 }, { opacity: 0.08, duration: 0.3 })
          }
        },
      })
    },
    { scope: root },
  )

  const btn = "h-10 px-4 text-[14px] font-medium transition-colors disabled:cursor-not-allowed"
  return (
    <div ref={root} className="flex min-h-dvh flex-col font-[Public_Sans]" style={{ background: C.bg, color: C.ink }}>
      <header className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-10 pt-6 text-[13px]" style={{ color: C.sub }}>
        <b className="font-semibold tracking-[0.08em]" style={{ color: C.ink }}>
          HEATLINE
        </b>
        <span>WAE&amp;O Midwest &amp; Atlantic North · sample data</span>
      </header>

      <main className="mx-auto grid w-full max-w-[1320px] flex-1 items-center gap-16 px-10 py-12 lg:grid-cols-[45fr_55fr]">
        <div data-copy>
          <h1 className="text-[46px] leading-[1.08] font-medium tracking-[-0.02em]">An alert is a record that an engineer approves or dismisses.</h1>
          <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed" style={{ color: C.sub }}>
            Approve opens a ticket for the right team. Dismiss is logged against the asset. Heatline reads the CCTV and patrol-robot thermal cameras already installed across 14 MTSOs.
          </p>
          <button className="mt-8 h-11 px-5 text-[15px] font-medium text-white" style={{ background: C.ink }}>
            Review the queue
          </button>
        </div>

        <section aria-label="Alert record" className="w-full max-w-[680px]">
          <div className="flex items-baseline justify-between border-b pb-3" style={{ borderColor: C.rule }}>
            <span className="font-mono text-[14px]">PDU-A · U38 · MTSO-07</span>
            <span className="text-[13px] font-medium" style={{ color: crossed ? C.alarm : C.sub }}>
              {decision === "approved" ? "Ticket opened" : decision === "dismissed" ? "Dismissed" : crossed ? "Needs review" : "Monitoring"}
            </span>
          </div>

          <div className="grid grid-cols-[minmax(0,280fr)_minmax(0,320fr)] gap-6 border-b py-5" style={{ borderColor: C.rule }}>
            <figure className="m-0">
              <div className="relative aspect-[4/3] bg-black">
                <SensorCanvas scene={scene} ctl={ctl} className="object-cover" />
                <div
                  className="absolute border border-white transition-opacity duration-300"
                  style={{ opacity: crossed ? 1 : 0, left: `${scene.spot.x * 100}%`, top: `${scene.spot.y * 100}%`, width: "9%", height: "36%", translate: "-50% -50%" }}
                />
              </div>
              <figcaption className="mt-2 text-[12px]" style={{ color: C.sub }}>
                Robot 2 thermal camera, rack face
              </figcaption>
            </figure>
            <figure className="m-0">
              <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-visible font-mono text-[10px]">
                <rect data-window x={crossX} y={10} width={W - crossX} height={H - 32} fill={C.alarm} opacity={0} />
                <line x1={0} x2={W} y1={Y(THRESH)} y2={Y(THRESH)} stroke={C.alarm} strokeDasharray="3 3" />
                <text x={0} y={Y(THRESH) - 5} fill={C.alarm}>
                  threshold {THRESH} °C
                </text>
                <line x1={0} x2={W} y1={H - 22} y2={H - 22} stroke={C.rule} />
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((dname, i) => (
                  <text key={dname} x={(i / 7) * W} y={H - 6} fill={C.sub}>
                    {dname}
                  </text>
                ))}
                <path ref={line} d={d} fill="none" stroke={C.ink} strokeWidth={1.6} />
              </svg>
              <figcaption className="mt-2 text-[12px]" style={{ color: C.sub }}>
                Peak temperature, last 7 days
              </figcaption>
            </figure>
          </div>

          <dl className="grid grid-cols-3 border-b py-4 text-[13px]" style={{ borderColor: C.rule }}>
            {[
              ["Current", `${current.toFixed(1)} °C`],
              ["Threshold", `${THRESH.toFixed(1)} °C`],
              ["7-day max", `${maxT.toFixed(1)} °C`],
            ].map(([k, v]) => (
              <div key={k}>
                <dt style={{ color: C.sub }}>{k}</dt>
                <dd className="mt-0.5 font-mono text-[18px]" style={{ color: k === "Current" && crossed ? C.alarm : C.ink }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex items-center gap-3 pt-4">
            {decision ? (
              <p className="text-[14px]" style={{ color: C.sub }}>
                {decision === "approved" ? "Ticket MT-88420 opened for Facilities, tonight 01:00 to 03:00." : "Dismissed. Logged against PDU-A with the reason."}
              </p>
            ) : (
              <>
                <button disabled={!crossed} onClick={() => setDecision("approved")} className={btn} style={{ background: crossed ? C.ink : C.rule, color: "#fff" }}>
                  Approve, open ticket for Facilities
                </button>
                <button disabled={!crossed} onClick={() => setDecision("dismissed")} className={`${btn} border`} style={{ borderColor: C.rule, color: crossed ? C.ink : C.sub }}>
                  Dismiss
                </button>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
