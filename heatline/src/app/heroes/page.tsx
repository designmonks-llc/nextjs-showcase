import Link from "next/link"
import { VARIANTS } from "@/heroes/variants"

export default function HeroesPage() {
  return (
    <main className="mx-auto max-w-[760px] px-6 py-16 font-mono text-sm">
      <h1 className="mb-8 text-lg">Heatline hero variants</h1>
      <ol className="grid gap-5">
        {VARIANTS.map((v) => (
          <li key={v.path}>
            <Link href={`/v/${v.path}`} className="underline underline-offset-4">
              /v/{v.path} · {v.name}
            </Link>
            <p className="mt-1 opacity-70">{v.note}</p>
          </li>
        ))}
      </ol>
    </main>
  )
}
