"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

// a static site has no server to redirect from, so the browser does it
export default function Home() {
  const router = useRouter()
  useEffect(() => router.replace("/app/"), [router])
  return null
}
