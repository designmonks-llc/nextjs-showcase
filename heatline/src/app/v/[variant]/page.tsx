import { notFound } from "next/navigation"
import { ClientOnly } from "../../client-only"
import { VARIANTS } from "@/heroes/variants"

export const dynamicParams = false

export function generateStaticParams() {
  return VARIANTS.map((v) => ({ variant: v.path }))
}

export default async function VariantPage({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params
  const v = VARIANTS.find((x) => x.path === variant)
  if (!v) notFound()
  return <ClientOnly>{v.el}</ClientOnly>
}
