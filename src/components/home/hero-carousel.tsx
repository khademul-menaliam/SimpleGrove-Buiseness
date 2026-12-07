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

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(timer);
  }, [isHovered, nextSlide]);

  return (
    <div
      className="relative w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative w-full aspect-[16/8] sm:aspect-[21/8] md:aspect-[24/8] lg:aspect-[27/9] lg:h-[400px] xl:h-[430px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm bg-stone-900">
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
              {/* Background Image with Dark Gradient Overlay */}
              <Image
                src={slide.imageUrl}
                alt={slide.title}
                fill
                priority={index === 0}
                className="object-cover object-center"
                sizes="(max-width: 768px) 100vw, 1680px"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />

              {/* Text & Action CTA Content */}
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-20 max-w-2xl text-white">
                <span
                  className={`inline-block w-fit px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wide uppercase mb-2 sm:mb-3 shadow-sm ${slide.badgeColor}`}
                >
                  {slide.badge}
                </span>
                <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold leading-tight drop-shadow-sm line-clamp-2">
                  {slide.title}
                </h2>
                <p className="text-xs sm:text-sm md:text-base text-gray-200 mt-1.5 sm:mt-2 line-clamp-2 max-w-lg">
                  {slide.subtitle}
                </p>
                <div className="mt-3 sm:mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <Link
                    href={slide.ctaLink}
                    className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl bg-white text-gray-900 font-bold text-xs sm:text-sm hover:bg-gray-100 transition-transform active:scale-95 shadow-md shrink-0"
                  >
                    <span>{slide.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </Link>
                  {slide.secondaryCtaText && (
                    <Link
                      href={slide.secondaryCtaLink || "/shop"}
                      className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white font-semibold text-xs sm:text-sm hover:bg-white/30 transition-colors shrink-0"
                    >
                      <span>{slide.secondaryCtaText}</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Left Arrow Button */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous Slide"
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer opacity-80 hover:opacity-100"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        {/* Right Arrow Button */}
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next Slide"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer opacity-80 hover:opacity-100"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        {/* Slider Dots Indicator */}
        <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === currentSlide
                  ? "w-6 bg-white"
                  : "w-2 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
