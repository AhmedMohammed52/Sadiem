import { Star } from "lucide-react";
import { useReviewImageLightbox } from "../../context/ReviewImageLightboxContext";

export default function ReviewCard({ review, isMobile = false }) {
  const { openImage } = useReviewImageLightbox();

  const hasScreenshot = Boolean(review.screenshotUrl);

  return (
    <figure
      className={`flex h-80 flex-col overflow-hidden rounded-2xl border bg-background shadow-sm transition-shadow hover:shadow-md ${
        isMobile ? "w-[85%] shrink-0 snap-start" : ""
      }`}
    >
      {hasScreenshot ? (
        <>
          <button
            type="button"
            onClick={() =>
              openImage(review.screenshotUrl, "صورة من تقييم إحدى عميلات سديم")
            }
            aria-label="عرض صورة التقييم بحجم أكبر"
            className="group relative flex h-65 w-full shrink-0 cursor-zoom-in items-center justify-center overflow-hidden bg-muted/40 p-3"
          >
            <img
              src={review.screenshotUrl}
              alt="صورة من تقييم إحدى عميلات سديم"
              loading="lazy"
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
            />

            <span className="absolute bottom-4 left-4 rounded-full bg-black/65 px-3 py-1.5 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100">
              اضغط للتكبير
            </span>
          </button>

          <figcaption className="flex h-15 shrink-0 items-center justify-between gap-3 border-t px-4 py-3">
            <span className="truncate text-sm font-semibold">
              {review.name || "عميلة سديم"}
            </span>

            {review.badge && (
              <span className="shrink-0 rounded-full bg-blush-soft px-2.5 py-1 text-xs font-semibold text-blush-deep">
                {review.badge}
              </span>
            )}
          </figcaption>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 px-5 pt-5">
            <div
              className="flex items-center gap-1"
              role="img"
              aria-label={`تقييم ${review.rating || 0} من 5`}
            >
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={`size-4 ${
                    index < (review.rating || 0)
                      ? "fill-current text-star"
                      : "text-muted"
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>

            {review.badge && (
              <span className="shrink-0 rounded-full bg-blush-soft px-2.5 py-1 text-xs font-semibold text-blush-deep">
                {review.badge}
              </span>
            )}
          </div>

          <blockquote className="mt-3 flex-1 overflow-hidden px-5 text-sm leading-7 text-muted-foreground line-clamp-4">
            {review.comment}
          </blockquote>

          <figcaption className="mt-auto flex h-19 shrink-0 items-center gap-3 border-t px-5 py-3">
            <span
              aria-hidden="true"
              className="font-display grid size-10 shrink-0 place-items-center rounded-full bg-blush text-lg font-bold text-ink"
            >
              {review.initial}
            </span>

            <span className="truncate text-sm font-semibold">
              {review.name || "عميلة سديم"}
            </span>
          </figcaption>
        </>
      )}
    </figure>
  );
}
