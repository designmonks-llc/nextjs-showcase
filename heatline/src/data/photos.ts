import type { PhotoKey } from "./types"

// Unsplash stock photography. Credits in public/photos/CREDITS.md.
export const PHOTOS: Record<PhotoKey, { src: string; ratio: string; filter: "th-dark" | "th-bright" }> = {
  rack: { src: "/photos/rack.jpg", ratio: "1800 / 1200", filter: "th-dark" },
  hall: { src: "/photos/hall.jpg", ratio: "1800 / 1012", filter: "th-bright" },
  cables: { src: "/photos/cable-rack.jpg", ratio: "1800 / 1010", filter: "th-dark" },
  whitehall: { src: "/photos/white-hall.jpg", ratio: "1800 / 2250", filter: "th-bright" },
}
