"use client";

import React, { useRef, useEffect, useState } from "react";

interface MobileAutoSliderProps {
  children: React.ReactNode;
  intervalMs?: number;
  className?: string;
}

export function MobileAutoSlider({
  children,
  intervalMs = 3500,
  className = "",
}: MobileAutoSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider || isPaused) return;

    const timer = setInterval(() => {
      if (!slider) return;
      const maxScroll = slider.scrollWidth - slider.clientWidth;
      if (maxScroll <= 0) return;

      const cardWidth = slider.firstElementChild
        ? (slider.firstElementChild as HTMLElement).offsetWidth + 12
        : 180;

      if (slider.scrollLeft >= maxScroll - 10) {
        slider.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        slider.scrollBy({ left: cardWidth, behavior: "smooth" });
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPaused, intervalMs]);

  return (
    <div
      ref={sliderRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => {
        // Resume auto-slide 4 seconds after user stops dragging
        setTimeout(() => setIsPaused(false), 4000);
      }}
      className={`flex items-stretch overflow-x-auto snap-x snap-mandatory pb-1.5 pt-0.5 gap-2.5 sm:gap-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${className}`}
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {children}
    </div>
  );
}
