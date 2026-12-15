import { asset } from "@/lib/asset"
import type { PhotoKey } from "./types"

// Unsplash stock photography. Credits in public/photos/CREDITS.md.
export const PHOTOS: Record<PhotoKey, { src: string; ratio: string; filter: "th-dark" | "th-bright" }> = {
  rack: { src: asset("/photos/rack.jpg"), ratio: "1800 / 1200", filter: "th-dark" },
  hall: { src: asset("/photos/hall.jpg"), ratio: "1800 / 1012", filter: "th-bright" },
  cables: { src: asset("/photos/cable-rack.jpg"), ratio: "1800 / 1010", filter: "th-dark" },
  whitehall: { src: asset("/photos/white-hall.jpg"), ratio: "1800 / 2250", filter: "th-bright" },
}
