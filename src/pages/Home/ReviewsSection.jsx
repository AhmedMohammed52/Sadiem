import { useEffect, useRef, useState } from "react";

import ReviewCard from "../../components/ui/ReviewCard";
import ReviewsCarousel from "../../components/ui/ReviewsCarousel";

import { getStorefrontReviews } from "../../services/reviewsService";
import { useReviewImageLightbox } from "../../context/ReviewImageLightboxContext";

export default function ReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobilePaused, setIsMobilePaused] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);

  const sectionRef = useRef(null);
  const mobileContainerRef = useRef(null);
  const resumeTimerRef = useRef(null);

  const { setGallery } = useReviewImageLightbox();

  // Fetch Reviews
  useEffect(() => {
    let isMounted = true;

    const fetchReviews = async () => {
      try {
        const data = await getStorefrontReviews();

        if (isMounted) {
          setReviews(data);
        }
      } catch (error) {
        console.error("Fetch storefront reviews error:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchReviews();

    return () => {
      isMounted = false;
    };
  }, []);

  // Register Review Images
  useEffect(() => {
    const images = reviews
      .filter((review) => review.screenshotUrl)
      .map((review) => ({
        src: review.screenshotUrl,
        alt: `صورة تقييم ${review.name || "عميلة سديم"}`,
      }));

    setGallery(images);
  }, [reviews, setGallery]);

  // Detect Section Visibility
  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSectionVisible(entry.isIntersecting);
      },
      {
        threshold: 0.1,
      },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  // Scroll Horizontally Without Moving the Page
  const scrollToMobileReview = (index) => {
    const container = mobileContainerRef.current;
    const card = container?.children[index];

    if (!container || !card) return;

    const containerRect = container.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    const containerCenter = containerRect.left + containerRect.width / 2;

    const cardCenter = cardRect.left + cardRect.width / 2;

    const distance = cardCenter - containerCenter;

    container.scrollBy({
      left: distance,
      behavior: "smooth",
    });
  };

  // Pause Autoplay After User Interaction
  const pauseMobileAutoplay = () => {
    setIsMobilePaused(true);

    clearTimeout(resumeTimerRef.current);

    resumeTimerRef.current = setTimeout(() => {
      setIsMobilePaused(false);
    }, 4000);
  };

  // Mobile Autoplay
  useEffect(() => {
    if (
      reviews.length <= 1 ||
      isMobilePaused ||
      !isSectionVisible ||
      window.matchMedia("(min-width: 768px)").matches
    ) {
      return;
    }

    const interval = setInterval(() => {
      if (document.hidden) return;

      const container = mobileContainerRef.current;
      if (!container) return;

      const cards = Array.from(container.children);
      if (!cards.length) return;

      const containerCenter =
        container.getBoundingClientRect().left +
        container.getBoundingClientRect().width / 2;

      let currentIndex = 0;
      let closestDistance = Infinity;

      cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();

        const distance = Math.abs(
          containerCenter - (rect.left + rect.width / 2),
        );

        if (distance < closestDistance) {
          closestDistance = distance;
          currentIndex = index;
        }
      });

      const nextIndex = currentIndex >= cards.length - 1 ? 0 : currentIndex + 1;

      scrollToMobileReview(nextIndex);
    }, 2500);

    return () => clearInterval(interval);
  }, [reviews.length, isMobilePaused, isSectionVisible]);

  // Clear Timer on Unmount
  useEffect(() => {
    return () => {
      clearTimeout(resumeTimerRef.current);
    };
  }, []);

  if (!loading && reviews.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden border-t py-16 md:py-24"
      dir="rtl"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-8">
          <h2 className="font-display text-3xl font-bold md:text-4xl">
            آراء عملائنا
          </h2>

          <p className="mt-2 text-muted-foreground">
            تجارب حقيقية من عميلات سديم
          </p>
        </div>

        {loading ? (
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-72 min-w-[85%] animate-pulse rounded-xl bg-muted sm:min-w-80 md:min-w-0 md:flex-1"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Mobile Reviews */}
            <div
              ref={mobileContainerRef}
              onTouchStart={pauseMobileAutoplay}
              onTouchEnd={pauseMobileAutoplay}
              className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-2 scrollbar-none scroll-smooth md:hidden"
            >
              {reviews.map((review) => (
                <div
                  key={`m-${review.id}`}
                  className="w-[85%] shrink-0 snap-center sm:w-87.5"
                >
                  <ReviewCard review={review} />
                </div>
              ))}
            </div>

            {/* Desktop Reviews */}
            <div className="hidden md:block">
              <ReviewsCarousel reviews={reviews} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
