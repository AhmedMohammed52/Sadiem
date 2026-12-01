import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import ReviewCard from "./ReviewCard";

export default function ReviewsCarousel({ reviews = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const totalReviews = reviews.length;
  const itemsPerView = 3;
  const maxIndex = Math.max(0, totalReviews - itemsPerView);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    if (isPaused || maxIndex === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 3500);

    return () => clearInterval(interval);
  }, [isPaused, maxIndex]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const onTouchStart = (event) => {
    setTouchEnd(null);
    setTouchStart(event.targetTouches[0].clientX);
  };

  const onTouchMove = (event) => {
    setTouchEnd(event.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (touchStart === null || touchEnd === null) return;

    const distance = touchStart - touchEnd;

    if (distance > 50) {
      handleNext();
    } else if (distance < -50) {
      handlePrev();
    }

    setTouchStart(null);
    setTouchEnd(null);
  };

  if (!totalReviews) return null;

  return (
    <div
      className="relative w-full overflow-hidden"
      dir="rtl"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="overflow-hidden py-2">
        <div
          className="flex items-stretch gap-5 transition-transform duration-500 ease-out"
          style={{
            transform: `translateX(calc(${currentIndex * (100 / itemsPerView)}% + ${currentIndex * 20}px))`,
          }}
        >
          {reviews.map((review) => (
            <div
              key={review.id}
              className="min-w-0 shrink-0 basis-full select-none md:basis-[calc(33.333%-14px)]"
            >
              <ReviewCard review={review} />
            </div>
          ))}
        </div>
      </div>

      {maxIndex > 0 && (
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="الآراء السابقة"
            className="grid size-10 cursor-pointer place-items-center rounded-full border border-input bg-background shadow-sm transition hover:bg-accent hover:text-accent-foreground"
          >
            <ArrowRight className="size-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="الآراء التالية"
            className="grid size-10 cursor-pointer place-items-center rounded-full border border-input bg-background shadow-sm transition hover:bg-accent hover:text-accent-foreground"
          >
            <ArrowLeft className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
