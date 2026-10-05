"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ProductImage } from "@/types/product";

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  if (!images || images.length === 0) return null;

  const activeImage = images[selectedIndex] || images[0];
  const total = images.length;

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
    <div className="flex flex-col max-w-[280px] xs:max-w-[320px] md:max-w-none mx-auto md:mx-0 w-full">
      {/* Main Showcase Image with Next/Prev Navigation */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full aspect-[4/3] xs:aspect-square md:aspect-square max-h-[175px] xs:max-h-[210px] md:max-h-none rounded-xl sm:rounded-2xl overflow-hidden bg-surface-subtle border border-border-warm/80 shadow-2xs group select-none"
      >
        {activeImage && (
          <Image
            src={activeImage.url}
            alt={activeImage.alt || "Product image"}
            fill
            priority
            className="object-cover transition-transform duration-300 hover:scale-105"
            sizes="(max-width: 640px) 300px, (max-width: 1024px) 45vw, 500px"
          />
        )}

        {/* Prev & Next Arrows (Only shown when there are multiple images) */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-1.5 sm:left-2.5 top-1/2 -translate-y-1/2 w-6.5 h-6.5 sm:w-8 sm:h-8 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-90 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <span className="material-symbols-outlined text-[16px] sm:text-[20px]">
                chevron_left
              </span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-1.5 sm:right-2.5 top-1/2 -translate-y-1/2 w-6.5 h-6.5 sm:w-8 sm:h-8 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-90 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <span className="material-symbols-outlined text-[16px] sm:text-[20px]">
                chevron_right
              </span>
            </button>

            {/* Image Counter Badge (e.g. 1/4) */}
            <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-[10px] sm:text-xs font-semibold flex items-center gap-1 shadow-2xs">
              <span className="material-symbols-outlined text-[12px] opacity-80">
                photo_library
              </span>
              <span>
                {selectedIndex + 1}/{total}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

