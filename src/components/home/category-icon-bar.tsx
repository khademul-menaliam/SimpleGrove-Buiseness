"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Flame, Gift, LayoutGrid, Tag, ChevronLeft, ChevronRight } from "lucide-react";
import { Category } from "@/types/category";

interface CategoryIconBarProps {
  categories: Category[];
}

interface QuickCategoryItem {
  id: string;
  name: string;
  href: string;
  imageUrl?: string;
  lucideIcon?: React.ReactNode;
  badge?: string;
  badgeBg?: string;
}

export function CategoryIconBar({ categories }: CategoryIconBarProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === "left" ? -260 : 260;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const formatCatName = (name: string) => {
    return name
      .replace(" & Feeding", "")
      .replace(" & Hydration", "")
      .replace(" & Gadgets", "")
      .replace(" & Decor", "")
      .replace(" & Living", "")
      .replace(" & Accessories", "")
      .replace(" & Clothing", "");
  };

  const quickItems: QuickCategoryItem[] = [
    {
      id: "quick-flash",
      name: "Flash Sale",
      href: "/flash-sale",
      lucideIcon: <Flame className="w-6 h-6 sm:w-7 sm:h-7 text-secondary fill-secondary" />,
      badge: "HOT",
      badgeBg: "bg-secondary",
    },
    {
      id: "quick-combos",
      name: "Combo Offers",
      href: "/combo-offers",
      lucideIcon: <Gift className="w-6 h-6 sm:w-7 sm:h-7 text-secondary" />,
      badge: "SAVE",
      badgeBg: "bg-secondary",
    },
    ...categories.map((c) => ({
      id: c.id,
      name: formatCatName(c.name),
      href: `/shop?category=${c.slug}`,
      imageUrl: c.imageUrl,
      lucideIcon: <Tag className="w-6 h-6 sm:w-7 sm:h-7 text-gray-700" />,
    })),
    {
      id: "quick-all",
      name: "All Shop",
      href: "/shop",
      lucideIcon: <LayoutGrid className="w-6 h-6 sm:w-7 sm:h-7 text-primary" />,
    },
  ];

  return (
    <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-2 sm:py-3">
      <div className="relative group/iconbar">
        {/* Left Scroll Button (Desktop) */}
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Scroll left"
          className="hidden md:flex absolute -left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white border border-gray-200 shadow-md items-center justify-center text-gray-700 hover:text-primary hover:bg-surface-subtle transition-all opacity-0 group-hover/iconbar:opacity-100 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Scrollable Category Row */}
        <div
          ref={scrollContainerRef}
          className="flex items-start gap-3 sm:gap-4 md:gap-5 overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-2 px-1 justify-start md:justify-center scroll-smooth"
        >
          {quickItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group flex flex-col items-center gap-1.5 shrink-0 w-[74px] sm:w-[86px] md:w-[96px] text-center cursor-pointer select-none"
            >
              {/* Round Icon Box with Badge */}
              <div className="relative">
                <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-17 md:h-17 rounded-full border border-gray-200/90 group-hover:border-primary bg-white shadow-2xs group-hover:shadow-md flex items-center justify-center transition-all duration-300 overflow-hidden">
                  {item.imageUrl ? (
                    <div className="relative w-full h-full p-1">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        className="object-cover rounded-full group-hover:scale-110 transition-transform duration-300"
                        sizes="68px"
                      />
                    </div>
                  ) : (
                    <div className="group-hover:scale-110 transition-transform duration-200 flex items-center justify-center">
                      {item.lucideIcon}
                    </div>
                  )}
                </div>

                {item.badge && (
                  <span
                    className={`absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-white text-[8px] sm:text-[9px] font-black uppercase shadow-xs z-10 ${
                      item.badgeBg || "bg-secondary"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Label */}
              <span className="text-[11px] sm:text-xs font-semibold text-gray-800 group-hover:text-primary transition-colors line-clamp-2 leading-tight text-center px-0.5 min-h-[1.75rem] flex items-center justify-center">
                {item.name}
              </span>
            </Link>
          ))}
        </div>

        {/* Right Scroll Button (Desktop) */}
        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Scroll right"
          className="hidden md:flex absolute -right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white border border-gray-200 shadow-md items-center justify-center text-gray-700 hover:text-primary hover:bg-surface-subtle transition-all opacity-0 group-hover/iconbar:opacity-100 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
