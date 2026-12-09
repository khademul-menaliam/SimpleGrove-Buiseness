"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";

interface ProductRunningRailProps {
  products: Product[];
}

export function ProductRunningRail({ products }: ProductRunningRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const virtualPosRef = useRef(0);
  const pauseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const shouldLoop = products.length >= 4;
  const trackItems = shouldLoop ? [...products, ...products] : products;

  useEffect(() => {
    const el = railRef.current;
    if (!el || !shouldLoop) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    virtualPosRef.current = el.scrollLeft;
    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 36;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!isPaused) {
        const half = el.scrollWidth / 2;
        if (half > 0) {
          virtualPosRef.current += speedPxPerSec * dt;
          if (virtualPosRef.current >= half) {
            virtualPosRef.current -= half;
          }
          el.scrollLeft = virtualPosRef.current;
        }
      } else {
        virtualPosRef.current = el.scrollLeft;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, shouldLoop, products.length]);

  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    };
  }, []);

  const pauseTemporarily = (ms = 2200) => {
    setIsPaused(true);
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => {
      if (railRef.current) {
        virtualPosRef.current = railRef.current.scrollLeft;
      }
      setIsPaused(false);
    }, ms);
  };

  const handleStep = (direction: "left" | "right") => {
    const el = railRef.current;
    if (!el) return;

    pauseTemporarily(2500);
    const step = Math.max(240, Math.round(el.clientWidth * 0.65));
    const half = el.scrollWidth / 2;

    if (shouldLoop && half > 0) {
      if (direction === "left" && el.scrollLeft < step) {
        el.scrollLeft += half;
      } else if (direction === "right" && el.scrollLeft + step >= half) {
        el.scrollLeft -= half;
      }
    }

    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  if (!products.length) return null;

  return (
    <div
      className="relative group/rail pt-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        if (railRef.current) {
          virtualPosRef.current = railRef.current.scrollLeft;
        }
        setIsPaused(false);
      }}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => pauseTemporarily(2000)}
    >
      {/* Left Arrow Button (Desktop/Tablet only; mobile uses touch swipe) */}
      <button
        type="button"
        onClick={() => handleStep("left")}
        aria-label="Scroll products left"
        className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-brand hover:text-white text-ink border border-border-warm shadow-md items-center justify-center transition-all cursor-pointer opacity-0 group-hover/rail:opacity-100 active:scale-95"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* Scrollable Auto-Running Track */}
      <div
        ref={railRef}
        onScroll={() => {
          if (isPaused && railRef.current) {
            virtualPosRef.current = railRef.current.scrollLeft;
          }
        }}
        className="flex gap-2.5 sm:gap-3 pr-2.5 sm:pr-3 overflow-x-auto no-scrollbar scroll-auto"
      >
        {trackItems.map((product, idx) => (
          <div
            key={`${product.id}-${idx}`}
            className="w-[152px] sm:w-[calc((100%-24px)/3)] md:w-[calc((100%-36px)/4)] lg:w-[calc((100%-48px)/5)] xl:w-[calc((100%-60px)/6)] shrink-0"
          >
            <ProductCard product={product} variant="compact" />
          </div>
        ))}
      </div>

      {/* Right Arrow Button (Desktop/Tablet only; mobile uses touch swipe) */}
      <button
        type="button"
        onClick={() => handleStep("right")}
        aria-label="Scroll products right"
        className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-brand hover:text-white text-ink border border-border-warm shadow-md items-center justify-center transition-all cursor-pointer opacity-0 group-hover/rail:opacity-100 active:scale-95"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

