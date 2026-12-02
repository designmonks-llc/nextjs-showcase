import { ClientOnly } from "../client-only"
import { Shell } from "@/console/Shell"

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClientOnly>
      <Shell>{children}</Shell>
    </ClientOnly>
  )
}
