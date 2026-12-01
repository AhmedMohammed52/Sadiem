import Skeleton from "./Skeleton";
import TableSkeleton from "./TableSkeleton";

// MOBILE ORDER CARD SKELETON
function MobileOrderCardSkeleton() {
  return (
    <article
      dir="rtl"
      className="w-full rounded-xl border border-[#E9EBF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      {/* السطر الأول: اسم العميل يمينًا + حالة الطلب يسارًا */}
      <div className="flex items-center justify-between gap-2.5">
        <Skeleton className="h-4 w-32 max-w-[60%] rounded-md" />
        <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
      </div>

      {/* السطر الثاني: الكود والتاريخ يمينًا + إجمالي المنتجات يسارًا */}
      <div className="mt-2.5 flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-3 w-8 rounded" />
          <Skeleton className="h-1 w-1 rounded-full" />
          <Skeleton className="h-3 w-20 rounded" />
        </div>

        <Skeleton className="h-3.5 w-16 shrink-0 rounded" />
      </div>
    </article>
  );
}

// MAIN SKELETON
export default function OrdersSkeleton() {
  return (
    <div className="w-full">
      {/* MOBILE CARDS */}
      <div className="w-full space-y-3 lg:hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <MobileOrderCardSkeleton key={index} />
        ))}
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden lg:block">
        <TableSkeleton
          columns={8}
          rows={5}
          tableClassName="w-full min-w-[900px] text-right"
        />
      </div>
    </div>
  );
}
