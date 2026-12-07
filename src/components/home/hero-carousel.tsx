"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { FullCmsData } from "@/types/cms";

interface HeroCarouselProps {
  cms?: FullCmsData;
}

function getSafeText(val: any, fallback: string = ""): string {
  if (!val) return fallback;
  if (typeof val === "string") return val;
  return val.en || val.bn || fallback;
}

export function HeroCarousel({ cms }: HeroCarouselProps) {
  const slides = (cms?.heroSlides && cms.heroSlides.length > 0)
    ? cms.heroSlides.map((slide) => ({
        id: slide.id,
        title: getSafeText(slide.title, "Smart Living & Everyday Home Gadgets"),
        subtitle: getSafeText(
          slide.subtitle,
          "Modern lifestyle utilities, smart electronics & premium aesthetic home decor."
        ),
        badge: getSafeText(slide.badge, "✨ FEATURED"),
        imageUrl: slide.imageUrl || "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1800&q=80",
        ctaText: getSafeText(slide.ctaText, "Shop Now"),
        ctaLink: slide.ctaLink || "/shop",
        secondaryCtaText: getSafeText(slide.secondaryCtaText, "⚡ Flash Deals"),
        secondaryCtaLink: slide.secondaryCtaLink || "/flash-sale",
        badgeColor: slide.badgeColor || "bg-secondary text-white",
      }))
    : [
        {
          id: "slide-1",
          title: getSafeText(cms?.heroBanner?.headline, "Smart Living & Everyday Home Gadgets"),
          subtitle: getSafeText(
            cms?.heroBanner?.subHeadline,
            "Modern lifestyle utilities, smart electronics & premium aesthetic home decor."
          ),
          badge: getSafeText(cms?.heroBanner?.pillBadge, "✨ NEW ARRIVALS"),
          imageUrl:
            cms?.heroBanner?.imageUrl ||
            "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1800&q=80",
          ctaText: getSafeText(cms?.heroBanner?.primaryCtaText, "Shop All Gadgets"),
          ctaLink: cms?.heroBanner?.primaryCtaLink || "/shop",
          secondaryCtaText: getSafeText(cms?.heroBanner?.secondaryCtaText, "⚡ Flash Deals"),
          secondaryCtaLink: cms?.heroBanner?.secondaryCtaLink || "/flash-sale",
          badgeColor: "bg-secondary text-white",
        },
      ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (isHovered || slides.length <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(timer);
  }, [isHovered, nextSlide, slides.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || slides.length <= 1) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 40) nextSlide();
    else if (diff < -40) prevSlide();
    setTouchStartX(null);
  };

  return (
    <div
      className="relative w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 group/hero"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full min-h-[220px] sm:min-h-0 sm:aspect-[21/8] md:aspect-[24/8] lg:h-[380px] xl:h-[420px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm bg-stone-900 select-none"
      >
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isActive
                  ? "opacity-100 z-10"
                  : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {/* Clean Full-Bleed Clickable Banner Image (Minimal Overlay) */}
              <Link
                href={slide.ctaLink}
                aria-label={slide.title || "Shop Now"}
                className="block w-full h-full relative"
              >
                <Image
                  src={slide.imageUrl}
                  alt={slide.title || "Promotional Banner"}
                  fill
                  priority={index === 0}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 1680px"
                />

                {/* Single Clean Action Pill at Bottom-Left */}
                <div className="absolute bottom-3.5 left-4 sm:bottom-6 sm:left-8 z-10">
                  <span className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition-transform active:scale-95 shadow-lg">
                    <span>{slide.ctaText || "Order Now"}</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </span>
                </div>
              </Link>
            </div>
          );
        })}

        {/* Clean Navigation Arrows (Shown when multiple slides exist) */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous Slide"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-7.5 h-7.5 sm:w-9 sm:h-9 rounded-full bg-white/85 hover:bg-white text-ink shadow-md backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer sm:opacity-0 sm:group-hover/hero:opacity-100 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next Slide"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-7.5 h-7.5 sm:w-9 sm:h-9 rounded-full bg-white/85 hover:bg-white text-ink shadow-md backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer sm:opacity-0 sm:group-hover/hero:opacity-100 active:scale-95"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Slider Dots Indicator */}
            <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentSlide
                      ? "w-6 bg-white"
                      : "w-1.5 sm:w-2 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
