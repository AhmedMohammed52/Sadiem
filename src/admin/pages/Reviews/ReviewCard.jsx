import {
  Eye,
  Check,
  X,
  Trash2,
  CalendarDays,
  LoaderCircle,
} from "lucide-react";

const statusConfig = {
  approved: {
    label: "منشور",
    className: "bg-green-50 text-green-700",
  },
  pending: {
    label: "بانتظار المراجعة",
    className: "bg-orange-50 text-orange-700",
  },
  rejected: {
    label: "مرفوض",
    className: "bg-red-50 text-red-600",
  },
};

const sourceLabels = {
  whatsapp: "واتساب",
  messenger: "ماسينجر",
  facebook: "فيسبوك",
  instagram: "إنستاجرام",
  tiktok: "تيك توك",
};

export default function ReviewCard({
  review,
  onView,
  onApprove,
  onReject,
  onDelete,
  isStatusUpdating = false,
  statusUpdatingAction = null,
}) {
  const status = statusConfig[review.status] || statusConfig.pending;

  const isScreenshot = Boolean(review.screenshotUrl);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 transition-colors hover:border-pink-200">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-pink-50 font-bold text-pink-600">
            {isScreenshot ? "ص" : review.customerName?.charAt(0) || "؟"}
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-gray-800">
              {review.customerName || "تقييم بصورة محادثة"}
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              {isScreenshot
                ? `من ${sourceLabels[review.source] || "مصدر غير محدد"}`
                : review.customerPhone || "تقييم قديم"}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      {isScreenshot ? (
        <button
          type="button"
          onClick={() => onView(review)}
          className="mt-3 flex h-36 w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50 p-2"
          aria-label="عرض صورة التقييم"
        >
          <img
            src={review.screenshotUrl}
            alt="صورة تقييم العميلة"
            loading="lazy"
            className="h-full w-full object-contain"
          />
        </button>
      ) : (
        <>
          {review.rating != null && (
            <div className="mt-4 flex items-center gap-1">
              <span className="text-sm font-semibold text-amber-500">
                {review.rating} / 5
              </span>
            </div>
          )}

          <p className="mt-3 line-clamp-2 min-h-14 text-sm leading-7 text-gray-600">
            {review.comment || "لا يوجد تعليق"}
          </p>
        </>
      )}

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
        <div className="min-w-0">
          {!isScreenshot && (
            <p className="truncate text-xs text-gray-400">
              {review.productName || "غير محدد"}
            </p>
          )}

          <div className="mt-1 flex items-center gap-1 text-[11px] text-gray-400">
            <CalendarDays size={12} />
            {review.date || "غير متوفر"}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onView(review)}
            title="عرض التفاصيل"
            className="flex size-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100"
          >
            <Eye size={17} />
          </button>

          {review.status !== "approved" && (
            <button
              type="button"
              onClick={() => onApprove(review.id)}
              title="نشر التقييم"
              disabled={isStatusUpdating}
              className="flex size-8 items-center justify-center rounded-lg text-green-600 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {statusUpdatingAction === "approved" ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Check size={17} />
              )}
            </button>
          )}

          {review.status !== "rejected" && (
            <button
              type="button"
              onClick={() => onReject(review.id)}
              title="رفض التقييم"
              disabled={isStatusUpdating}
              className="flex size-8 items-center justify-center rounded-lg text-orange-500 transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {statusUpdatingAction === "rejected" ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <X size={17} />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onDelete(review)}
            title="حذف التقييم"
            className="flex size-8 items-center justify-center rounded-lg text-red-500 transition hover:bg-red-50"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
