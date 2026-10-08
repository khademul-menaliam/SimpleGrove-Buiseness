"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { FullCmsData } from "@/types/cms";

interface HeroCarouselProps {
  cms?: FullCmsData;
}

export function HeroCarousel({ cms }: HeroCarouselProps) {
  const heroData = cms?.heroBanner;

  const slides = [
    {
      id: "slide-1",
      title: heroData?.headline?.en || "Smart Living & Everyday Home Gadgets",
      subtitle:
        heroData?.subHeadline?.en ||
        "Modern lifestyle utilities, smart electronics & premium aesthetic home decor.",
      badge: "✨ NEW ARRIVALS",
      imageUrl:
        heroData?.imageUrl ||
        "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1800&q=80",
      ctaText: "Shop All Gadgets",
      ctaLink: "/shop",
      badgeColor: "bg-secondary text-white",
    },
    {
      id: "slide-2",
      title: "Ambient Home Decor & Smart Lighting",
      subtitle:
        "Elevate your workspace & living room with minimalist desk setups and ambient lighting.",
      badge: "⭐ PREMIUM QUALITY",
      imageUrl:
        "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1800&q=80",
      ctaText: "Explore Decor",
      ctaLink: "/shop?category=home-decor",
      badgeColor: "bg-secondary text-white",
    },
    {
      id: "slide-3",
      title: "Audio Gear, Chargers & Daily Tech Essentials",
      subtitle:
        "High-performance wireless audio, fast multi-device charging hubs & portable accessories.",
      badge: "🔥 FLASH SALE LIVE",
      imageUrl:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1800&q=80",
      ctaText: "Explore Electronics",
      ctaLink: "/shop?category=electronics",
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
                <div className="mt-3 sm:mt-5 flex items-center gap-3">
                  <Link
                    href={slide.ctaLink}
                    className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-xl bg-white text-gray-900 font-bold text-xs sm:text-sm hover:bg-gray-100 transition-transform active:scale-95 shadow-md"
                  >
                    <span>{slide.ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/flash-sale"
                    className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white font-semibold text-xs sm:text-sm hover:bg-white/30 transition-colors"
                  >
                    <span>⚡ Flash Deals</span>
                  </Link>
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
