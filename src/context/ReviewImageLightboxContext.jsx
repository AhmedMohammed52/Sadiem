import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { X, ChevronLeft, ChevronRight } from "lucide-react";

const ReviewImageLightboxContext = createContext(null);

export function ReviewImageLightboxProvider({ children }) {
  const [gallery, setGallery] = useState([]);
  const [image, setImage] = useState(null);
  const touchStartX = useRef(null);

  const updateGallery = useCallback((images) => {
    setGallery(images || []);
  }, []);

  const openImage = useCallback(
    (src, alt = "صورة تقييم عميلة سديم") => {
      if (!src) return;

      const images = gallery.length ? gallery : [{ src, alt }];

      let index = images.findIndex((item) => item.src === src);

      if (index === -1) {
        index = 0;
      }

      setImage({ images, index });
    },
    [gallery],
  );

  const closeImage = useCallback(() => {
    setImage(null);
  }, []);

  const showPrevious = useCallback(() => {
    setImage((current) => {
      if (!current || current.images.length <= 1) return current;

      return {
        ...current,
        index:
          (current.index - 1 + current.images.length) % current.images.length,
      };
    });
  }, []);

  const showNext = useCallback(() => {
    setImage((current) => {
      if (!current || current.images.length <= 1) return current;

      return {
        ...current,
        index: (current.index + 1) % current.images.length,
      };
    });
  }, []);

  useEffect(() => {
    if (!image) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeImage();
      }

      if (event.key === "ArrowRight") {
        showNext();
      }

      if (event.key === "ArrowLeft") {
        showPrevious();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [image, closeImage, showNext, showPrevious]);

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;

    const touchEndX = event.changedTouches[0].clientX;
    const difference = touchStartX.current - touchEndX;

    if (Math.abs(difference) > 50) {
      if (difference > 0) {
        showNext();
      } else {
        showPrevious();
      }
    }

    touchStartX.current = null;
  };

  const currentImage = image?.images[image.index];
  const totalImages = image?.images.length || 0;

  return (
    <ReviewImageLightboxContext.Provider
      value={{ openImage, setGallery: updateGallery }}
    >
      {children}

      {image && currentImage && (
        <div
          className="fixed inset-0 z-10000 flex items-center justify-center bg-black/95 p-3 sm:p-5"
          onClick={closeImage}
          role="dialog"
          aria-modal="true"
          aria-label="معرض صور تقييمات العميلات"
        >
          {/* Close */}
          <button
            type="button"
            onClick={closeImage}
            aria-label="إغلاق المعرض"
            className="absolute right-4 top-4 z-20 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={22} />
          </button>

          {/* Image Counter */}
          {totalImages > 1 && (
            <div className="absolute left-1/2 top-5 z-20 -translate-x-1/2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
              {image.index + 1} / {totalImages}
            </div>
          )}

          {/* Previous */}
          {totalImages > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              aria-label="الصورة السابقة"
              className="absolute right-3 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white shadow-lg backdrop-blur-sm transition hover:bg-white/25 sm:right-6 sm:size-12"
            >
              <ChevronRight size={26} />
            </button>
          )}

          {/* Image */}
          <div
            className="flex h-full w-full items-center justify-center"
            onClick={(event) => event.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img
              key={currentImage.src}
              src={currentImage.src}
              alt={currentImage.alt || "صورة تقييم عميلة سديم"}
              draggable="false"
              className="max-h-[88dvh] max-w-full select-none object-contain"
            />
          </div>

          {/* Next */}
          {totalImages > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              aria-label="الصورة التالية"
              className="absolute left-3 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white shadow-lg backdrop-blur-sm transition hover:bg-white/25 sm:left-6 sm:size-12"
            >
              <ChevronLeft size={26} />
            </button>
          )}
        </div>
      )}
    </ReviewImageLightboxContext.Provider>
  );
}

export function useReviewImageLightbox() {
  const context = useContext(ReviewImageLightboxContext);

  if (!context) {
    throw new Error(
      "useReviewImageLightbox must be used within ReviewImageLightboxProvider",
    );
  }

  return context;
}
