import { useEffect, useRef } from "react"
import { renderScene, type Scene } from "@/lib/thermal"
import { cn } from "@/lib/utils"

export interface SensorControl {
  /** 0 = normal, 1 = full fault. Tween this with GSAP. */
  heat: number
}

interface Props {
  scene: Scene
  ctl: SensorControl
  /** Real thermal cores refresh at about 9 Hz. */
  fps?: number
  onFrame?: (maxTemp: number) => void
  className?: string
}

export function SensorCanvas({ scene, ctl, fps = 9, onFrame, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const frameCb = useRef(onFrame)
  frameCb.current = onFrame

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    canvas.width = scene.w
    canvas.height = scene.h
    const img = ctx.createImageData(scene.w, scene.h)
    const draw = () => {
      const max = renderScene(ctx, scene, ctl.heat, img)
      frameCb.current?.(max)
    }
    draw()
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = setInterval(draw, 1000 / fps)
    return () => clearInterval(id)
  }, [scene, ctl, fps])

  return <canvas ref={ref} className={cn("block size-full", className)} />
}
