"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ProductImage } from "@/types/product";

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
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
    <div className="flex flex-col w-full">
      <div className="flex flex-row md:flex-col gap-2 sm:gap-2.5 items-stretch w-full">
        {/* Left: Main Showcase Image with Next/Prev Navigation */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative flex-1 aspect-[4/3] xs:aspect-square md:aspect-square max-h-[175px] xs:max-h-[200px] md:max-h-none rounded-xl sm:rounded-2xl overflow-hidden bg-surface-subtle border border-border-warm/80 shadow-2xs group select-none min-w-0"
        >
          {activeImage && (
            <Image
              src={activeImage.url}
              alt={activeImage.alt || "Product image"}
              fill
              priority
              className="object-cover transition-transform duration-300 hover:scale-105"
              sizes="(max-width: 640px) 75vw, (max-width: 1024px) 45vw, 500px"
            />
          )}

          {/* Prev & Next Arrows (Only shown when multiple images) */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous image"
                className="absolute left-1.5 sm:left-2.5 top-1/2 -translate-y-1/2 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-90 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <span className="material-symbols-outlined text-[15px] sm:text-[20px]">
                  chevron_left
                </span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next image"
                className="absolute right-1.5 sm:right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-90 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <span className="material-symbols-outlined text-[15px] sm:text-[20px]">
                  chevron_right
                </span>
              </button>

              {/* Image Counter Badge */}
              <div className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 px-1.5 sm:px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-[9px] sm:text-xs font-semibold flex items-center gap-1 shadow-2xs">
                <span>
                  {selectedIndex + 1}/{total}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Right: Vertical Thumbnails on Mobile (Horizontal row on Desktop) */}
        {total > 1 && (
          <div
            ref={thumbContainerRef}
            className="flex flex-col md:flex-row gap-1.5 sm:gap-2 w-14 xs:w-16 md:w-full overflow-y-auto md:overflow-x-auto max-h-[175px] xs:max-h-[200px] md:max-h-none shrink-0 [scrollbar-width:none]"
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
                  className={`relative ${
                    total === 2 ? "flex-1" : "h-[54px] xs:h-[60px]"
                  } md:flex-none w-full md:w-14 md:h-14 min-h-0 aspect-square rounded-lg xs:rounded-xl overflow-hidden shrink-0 transition-all cursor-pointer border ${
                    isSelected
                      ? "border-primary ring-2 ring-primary/30 shadow-xs"
                      : "border-border-warm hover:border-primary/50 opacity-65 hover:opacity-100 bg-surface-subtle"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt || "Thumbnail"}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

