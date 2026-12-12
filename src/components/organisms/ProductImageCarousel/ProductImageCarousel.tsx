"use client";

import { useState, useCallback, useEffect, useRef, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X, Images, Maximize2 } from "lucide-react";
import { SkeletonImage } from "@/components/atoms/SkeletonImage";
import { useScrollLock } from "@/lib/scroll-lock";

const SWIPE_THRESHOLD = 50;

interface ProductImageCarouselProps {
  images: string[];
  productName: string;
  categoryLabel?: string;
}

export function ProductImageCarousel({
  images,
  productName,
  categoryLabel,
}: ProductImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const validImages = images.length > 0 ? images : ["/assets/images/prototype/crops/artwork-surah-ikhlas.webp"];

  const handlePrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? validImages.length - 1 : prev - 1));
  }, [validImages.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === validImages.length - 1 ? 0 : prev + 1));
  }, [validImages.length]);

  useScrollLock(isLightboxOpen);

  // Horizontal swipe navigation for touch screens
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const handleTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const handleTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || validImages.length < 2) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) handleNext();
    else handlePrevious();
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrevious();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "Escape") setIsLightboxOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePrevious, handleNext]);

  return (
    <>
      <div className="space-y-4">
        {/* Main Stage Image / Carousel with navigation */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="group relative touch-pan-y aspect-portrait sm:aspect-landscape lg:aspect-[4/3] w-full overflow-hidden rounded-card border border-light bg-white p-4">
          <div
            className="relative h-full w-full cursor-zoom-in overflow-hidden rounded-card"
            onClick={() => setIsLightboxOpen(true)}
          >
            <SkeletonImage
              src={validImages[currentIndex]}
              alt={`${productName} - Image ${currentIndex + 1}`}
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              preload
              className="object-contain transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          {/* Badge */}
          {categoryLabel && (
            <span className="absolute left-6 top-6 rounded-full bg-brand/90 px-3 py-1 text-micro font-medium uppercase tracking-caps text-white backdrop-blur-xs shadow-xs">
              {categoryLabel}
            </span>
          )}

          {/* View full lightbox button */}
          <button
            type="button"
            onClick={() => setIsLightboxOpen(true)}
            className="absolute right-6 top-6 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-steel shadow-raised backdrop-blur-xs transition-colors hover:text-deep"
            title="Expand image"
          >
            <Maximize2 className="h-4 w-4" />
          </button>

          {/* Carousel arrows */}
          {validImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevious();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-deep shadow-raised backdrop-blur-xs opacity-0 transition-opacity duration-300 group-hover:opacity-100 hover:bg-white"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-deep shadow-raised backdrop-blur-xs opacity-0 transition-opacity duration-300 group-hover:opacity-100 hover:bg-white"
                aria-label="Next photo"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Counter pill at bottom right */}
          <div className="absolute bottom-6 right-6 flex items-center gap-1.5 rounded-full bg-deep/80 px-3 py-1 text-xs font-mono text-white backdrop-blur-xs">
            <Images className="h-3.5 w-3.5" />
            <span>
              {currentIndex + 1} / {validImages.length}
            </span>
          </div>
        </div>

        {/* Thumbnails Row */}
        {validImages.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {validImages.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-card border-2 bg-white transition-all ${
                  currentIndex === idx
                    ? "border-brand shadow-raised scale-95"
                    : "border-light opacity-70 hover:opacity-100"
                }`}
              >
                <SkeletonImage src={img} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal (like Arabian Sand Dunes) */}
      {isLightboxOpen &&
        typeof document !== "undefined" &&
        createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} fullscreen gallery`}
          className="fixed inset-0 z-[70] flex h-dvh w-screen flex-col bg-deep/95 backdrop-blur-md"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm">
                {currentIndex + 1} / {validImages.length}
              </span>
              <span className="text-white/40">|</span>
              <span className="font-serif text-base truncate max-w-sm">{productName}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Close lightbox"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Center Stage */}
          <div
            className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center p-4 sm:p-12"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {validImages.length > 1 && (
              <button
                type="button"
                onClick={handlePrevious}
                className="absolute left-4 z-10 hidden h-12 w-12 sm:flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-7 w-7" />
              </button>
            )}

            <div className="relative h-full w-full max-w-5xl overflow-hidden rounded-card">
              <SkeletonImage
                src={validImages[currentIndex]}
                alt={`${productName} - Fullscreen View`}
                fill
                sizes="100vw"
                skeletonTone="dark"
                className="object-contain"
                preload
              />
            </div>

            {validImages.length > 1 && (
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-4 z-10 hidden h-12 w-12 sm:flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                aria-label="Next photo"
              >
                <ChevronRight className="h-7 w-7" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnails Strip */}
          <div
            className="flex shrink-0 justify-center-safe gap-2 overflow-x-auto border-t border-white/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            {validImages.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-control transition-all ${
                  currentIndex === idx
                    ? "ring-2 ring-brand ring-offset-2 ring-offset-deep scale-105"
                    : "opacity-50 hover:opacity-100"
                }`}
              >
                <SkeletonImage src={img} alt="" fill sizes="64px" skeletonTone="dark" className="object-cover" />
              </button>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
