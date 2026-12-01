import TableSkeleton from "./TableSkeleton";

function SkeletonBlock({ className = "" }) {
  return (
    <div className={`animate-pulse rounded-md bg-[#ECEEF2] ${className}`} />
  );
}

function MobileCategoryCardSkeleton() {
  return (
    <article className="w-full rounded-xl border border-[#E9EBF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      {/* Header: Image + Name + Description + Status */}
      <div className="flex items-start gap-3">
        <SkeletonBlock className="h-12 w-12 shrink-0 rounded-xl" />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <SkeletonBlock className="mt-1 h-4 w-28 max-w-[65%]" />
            <SkeletonBlock className="h-6 w-16 shrink-0 rounded-full" />
          </div>

          <div className="mt-2 space-y-1.5">
            <SkeletonBlock className="h-3 w-full" />
            <SkeletonBlock className="h-3 w-2/3" />
          </div>
        </div>
      </div>

      {/* Footer: Products Count + Actions */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F2F4F7] pt-2.5">
        <div className="flex items-center gap-1.5">
          <SkeletonBlock className="h-4 w-4 rounded" />
          <SkeletonBlock className="h-3 w-6" />
          <SkeletonBlock className="h-3 w-8" />
        </div>

        <div className="flex items-center gap-1.5">
          <SkeletonBlock className="h-9 w-19 rounded-lg" />
          <SkeletonBlock className="h-9 w-9 rounded-lg" />
        </div>
      </div>
    </article>
  );
}

export default function CategoriesTableSkeleton() {
  return (
    <div className="w-full">
      {/* Mobile Skeleton */}
      <div className="w-full space-y-3 lg:hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <MobileCategoryCardSkeleton key={index} />
        ))}
      </div>

      {/* Desktop Skeleton */}
      <div className="hidden lg:block">
        <TableSkeleton
          columns={6}
          rows={5}
          tableClassName="w-full min-w-[850px] text-right"
        />
      </div>
    </div>
  );
}
