import { Skeleton } from "@/components/ui/skeleton"

export default function AnnoncesLoading() {
  return (
    <div className="mx-auto max-w-5xl px-4 md:px-8 py-10">
      <Skeleton className="h-10 w-2/3 mb-3" />
      <Skeleton className="h-4 w-1/4 mb-5" />
      <div className="flex gap-2 mb-6">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-28 rounded-full" />
      </div>

      {/* Gallery skeleton */}
      <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[480px] max-md:hidden mb-8 rounded-[24px] overflow-hidden">
        <Skeleton className="col-span-2 row-span-2 rounded-none" />
        <Skeleton className="rounded-none" />
        <Skeleton className="rounded-none" />
        <Skeleton className="rounded-none" />
        <Skeleton className="rounded-none" />
      </div>
      <Skeleton className="md:hidden h-64 rounded-[16px] mb-6" />

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <div className="flex gap-2 flex-wrap">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-8 w-32 rounded-full" />)}
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-6 w-36" />
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-4 w-full" />)}
          </div>
          <div className="space-y-2">
            <Skeleton className="h-6 w-32" />
            <div className="grid sm:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-40 rounded-[16px]" />
              ))}
            </div>
          </div>
        </div>
        <aside>
          <Skeleton className="h-64 rounded-[16px]" />
        </aside>
      </div>
    </div>
  )
}
