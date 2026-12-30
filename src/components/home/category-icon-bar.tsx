"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, LayoutGrid, Tag } from "lucide-react";
import { Category } from "@/types/category";
import { sectionVariants } from "@/config/ui-variants";

interface CategoryIconBarProps {
  categories: Category[];
}

export function CategoryIconBar({ categories }: CategoryIconBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const activeCategories = categories.filter((c) => (c.status || "active") === "active");

  const featured = activeCategories.filter((c) => c.featured);
  const ordered = [
    ...featured,
    ...activeCategories.filter((c) => !c.featured),
  ];

  const updateScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [ordered.length]);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(220, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  if (!activeCategories.length) return null;

  return (
    <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-4 sm:py-6">
      <div className={`${sectionVariants.default.header} mb-4`}>
        <div className="relative">
          <h2 className={sectionVariants.default.title}>Categories</h2>
          <span aria-hidden="true" className={sectionVariants.default.underline} />
        </div>
        <Link href="/shop" className={sectionVariants.default.viewAll}>
          <span>View all</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="relative group/cat-carousel">
        {/* Left Scroll Arrow */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollByAmount("left")}
            aria-label="Scroll categories left"
            className="hidden sm:flex absolute -left-2 top-[40%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-border-warm shadow-md items-center justify-center text-ink hover:text-brand hover:border-brand transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Horizontal Carousel */}
        <div
          ref={scrollRef}
          onScroll={updateScrollButtons}
          className="flex gap-3 sm:gap-5 lg:gap-7 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory py-1"
        >
          {ordered.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group w-[calc((100%-24px)/3)] sm:w-[calc((100%-5*20px)/6)] lg:w-[calc((100%-7*28px)/8)] shrink-0 snap-start flex flex-col items-center gap-2.5 text-center"
            >
              <div className="relative aspect-square w-full max-w-[128px] rounded-[20px] overflow-hidden bg-surface-subtle shadow-xs ring-1 ring-black/6 transition-all duration-200 group-hover:shadow-md group-hover:ring-brand/40">
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 110px, (max-width: 1024px) 120px, 128px"
                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-brand-soft/60">
                    <Tag className="w-7 h-7 text-brand" />
                  </div>
                )}
              </div>
              <span className="text-[12px] sm:text-[13px] lg:text-[14px] font-medium text-ink group-hover:text-brand leading-tight line-clamp-2 transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}

          <Link
            href="/shop"
            className="group w-[calc((100%-24px)/3)] sm:w-[calc((100%-5*20px)/6)] lg:w-[calc((100%-7*28px)/8)] shrink-0 snap-start flex flex-col items-center gap-2.5 text-center"
          >
            <div className="aspect-square w-full max-w-[128px] rounded-[20px] bg-brand-soft flex items-center justify-center shadow-xs ring-1 ring-brand/15 transition-all duration-200 group-hover:shadow-md group-hover:ring-brand/40">
              <LayoutGrid className="w-7 h-7 sm:w-8 sm:h-8 text-brand" />
            </div>
            <span className="text-[12px] sm:text-[13px] lg:text-[14px] font-medium text-ink group-hover:text-brand leading-tight transition-colors">
              All Products
            </span>
          </Link>
        </div>

        {/* Right Scroll Arrow */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollByAmount("right")}
            aria-label="Scroll categories right"
            className="hidden sm:flex absolute -right-2 top-[40%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-border-warm shadow-md items-center justify-center text-ink hover:text-brand hover:border-brand transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </section>
  );
}
