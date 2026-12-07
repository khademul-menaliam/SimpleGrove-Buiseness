"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ProductImage } from "@/types/product";
import { ChevronLeft, ChevronRight, X, Heart } from "lucide-react";

export function ProductGallery({
  images,
  discountPercent = 0,
  isWish = false,
  onToggleWishlist,
}: {
  images: ProductImage[];
  discountPercent?: number;
  isWish?: boolean;
  onToggleWishlist?: () => void;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const thumbContainerRef = React.useRef<HTMLDivElement>(null);
  const thumbRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const total = images?.length || 0;
  const activeImage = images?.[selectedIndex] || images?.[0];

  React.useEffect(() => {
    if (thumbRefs.current[selectedIndex]) {
      thumbRefs.current[selectedIndex]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    }
  }, [selectedIndex]);

  if (!images || images.length === 0) return null;

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    if (diff > 40) {
      handleNext();
    } else if (diff < -40) {
      handlePrev();
    }
    setTouchStart(null);
  };

  return (
    <>
      <div className="flex flex-col w-full gap-2 sm:gap-2.5">
        {/* Main Showcase Card with Reduced Mobile Height */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={() => setIsZoomOpen(true)}
          className="relative w-full aspect-[4/3] sm:aspect-square max-h-[240px] sm:max-h-[300px] md:max-h-[340px] lg:max-h-[360px] rounded-xl sm:rounded-2xl overflow-hidden bg-white border border-neutral-200/90 shadow-2xs group cursor-zoom-in select-none"
        >
          {activeImage && (
            <Image
              src={activeImage.url}
              alt={activeImage.alt || "Product image"}
              fill
              priority
              className="object-cover transition-transform duration-300 group-hover:scale-103"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
            />
          )}

          {/* Top-Left Discount Badge */}
          {discountPercent > 0 && (
            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-brand text-white font-extrabold text-xs shadow-xs pointer-events-none z-10">
              -{discountPercent}%
            </span>
          )}

          {/* Top-Right Wishlist Button */}
          {onToggleWishlist && (
            <button
              type="button"
              aria-label={isWish ? "Remove from wishlist" : "Add to wishlist"}
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist();
              }}
              className={`absolute top-3 right-3 w-8.5 h-8.5 rounded-full bg-white/95 border border-gray-200/90 shadow-xs flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer z-10 ${
                isWish ? "text-brand border-blue-200" : "text-gray-400 hover:text-brand"
              }`}
            >
              <Heart className={`w-4 h-4 ${isWish ? "fill-brand text-brand" : ""}`} />
            </button>
          )}

          {/* Prev & Next Arrows (Shown when multiple images) */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev(e);
                }}
                aria-label="Previous image"
                className="absolute left-2 sm:left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white text-neutral-800 border border-neutral-200/80 backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-90 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext(e);
                }}
                aria-label="Next image"
                className="absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white text-neutral-800 border border-neutral-200/80 backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-90 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Clean Image Count Badge */}
              <div className="absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[9px] sm:text-xs font-semibold shadow-2xs">
                {selectedIndex + 1} / {total}
              </div>
            </>
          )}
        </div>

        {/* Compact Thumbnails Row */}
        {total > 1 && (
          <div
            ref={thumbContainerRef}
            className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto w-full py-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((img, idx) => {
              const isSelected = selectedIndex === idx;
              return (
                <button
                  key={img.id || idx}
                  ref={(el) => {
                    thumbRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`relative w-12 h-12 sm:w-14 sm:h-14 aspect-square rounded-lg sm:rounded-xl overflow-hidden cursor-pointer shrink-0 transition-all bg-white border-2 ${
                    isSelected
                      ? "border-primary ring-1 ring-primary/20 shadow-xs scale-102"
                      : "border-neutral-200/80 hover:border-neutral-400 opacity-80 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt || "Thumbnail"}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-Screen Zoom Lightbox Modal */}
      {isZoomOpen && activeImage && (
        <div
          onClick={() => setIsZoomOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full max-h-[90vh] aspect-square bg-white rounded-3xl p-6 sm:p-12 overflow-hidden shadow-2xl flex items-center justify-center"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.alt || "Zoomed product image"}
              fill
              className="object-contain p-6"
              sizes="100vw"
            />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 flex items-center justify-center transition-colors cursor-pointer shadow-xs"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Prev/Next inside Zoom */}
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-neutral-100/90 hover:bg-white text-neutral-800 flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-neutral-100/90 hover:bg-white text-neutral-800 flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

