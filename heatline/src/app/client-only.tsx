"use client"

import { Suspense, useSyncExternalStore } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP)

const subscribe = () => () => {}

/*
 * Renders its children in the browser only; the prerendered HTML is empty. The console's store dates its
 * sample data from page load (Date.now()) and the heroes draw random noise, so a build-time render would
 * never match the browser's and React would throw hydration errors.
 */
export function ClientOnly({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false)
  return mounted ? <Suspense>{children}</Suspense> : null
}
