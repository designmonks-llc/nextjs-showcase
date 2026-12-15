import type { Metadata, Viewport } from "next"
import "./globals.css"
import { asset } from "@/lib/asset"

export const metadata: Metadata = {
  title: "Heatline",
  description:
    "Heatline turns the cameras and patrol robots in our switch centers into a 24/7 early warning for equipment, security and operations.",
  robots: { index: false, follow: false },
  icons: { icon: { url: asset("/favicon.svg"), type: "image/svg+xml" } },
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  )
}
