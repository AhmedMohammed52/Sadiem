import Skeleton from "./Skeleton";

export default function ProductsSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E9EBF0] bg-white">
      {/* MOBILE CARDS */}
      <div className="space-y-3 bg-[#F8F9FB] p-0 lg:hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-xl border border-[#E9EBF0] bg-white p-3"
          >
            {/* PRODUCT HEADER */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 gap-3">
                <Skeleton className="h-14 w-14 shrink-0 rounded-xl" />

                <div className="flex-1 space-y-2 pt-1">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-2.5 w-1/2" />
                  <Skeleton className="h-2 w-1/3" />
                </div>
              </div>

              <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
            </div>

            {/* PRICE + STOCK */}
            <div className="mt-2 grid grid-cols-2 overflow-hidden rounded-lg border border-[#E9EBF0] bg-[#FAFAFC]">
              <div className="space-y-2 border-l border-[#E9EBF0] px-3 py-1.5">
                <Skeleton className="h-2 w-8" />
                <Skeleton className="h-3 w-20" />
              </div>

              <div className="space-y-2 px-3 py-1.5">
                <Skeleton className="h-2 w-10" />
                <Skeleton className="h-3 w-14" />
              </div>
            </div>

            {/* STATUS */}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Skeleton className="h-10 rounded-lg" />
              <Skeleton className="h-10 rounded-lg" />
            </div>

            {/* ACTIONS */}
            <div className="mt-3 flex items-center gap-2">
              <Skeleton className="h-10 flex-1 rounded-lg" />
              <Skeleton className="h-10 w-10 shrink-0 rounded-lg" />
              <Skeleton className="h-10 w-10 shrink-0 rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-275 text-right">
            <thead>
              <tr className="border-b border-[#F0F1F5] bg-[#FAFAFC]">
                {Array.from({ length: 8 }).map((_, index) => (
                  <th key={index} className="px-5 py-4">
                    <Skeleton className="h-3 w-16" />
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0F1F5]">
              {Array.from({ length: 5 }).map((_, rowIndex) => (
                <tr key={rowIndex}>
                  {Array.from({ length: 8 }).map((_, colIndex) => (
                    <td key={colIndex} className="px-5 py-5">
                      <Skeleton
                        className={`h-3 ${
                          colIndex === 0 ? "w-28" : "w-16"
                        } max-w-full`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
