function ProductCardSkeleton() {
  return (
    <div className="h-[320px] w-[260px] shrink-0 animate-pulse rounded-xl border border-border bg-card/40">
      <div className="h-44 w-full rounded-t-xl bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 rounded bg-muted" />
        <div className="h-4 w-1/2 rounded bg-muted" />
        <div className="h-3 w-1/3 rounded bg-muted" />
      </div>
    </div>
  )
}

function SectionSkeleton() {
  return (
    <section className="space-y-5 rounded-2xl border border-border bg-card/40 p-5 md:p-6">
      <div className="h-6 w-40 animate-pulse rounded bg-muted" />
      <div className="flex gap-4 overflow-hidden pb-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    </section>
  )
}

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10">
      <div className="h-40 animate-pulse rounded-2xl border border-border bg-card" />
      <SectionSkeleton />
      <SectionSkeleton />
      <SectionSkeleton />
    </div>
  )
}
