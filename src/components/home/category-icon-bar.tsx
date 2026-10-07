"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Flame, Gift, LayoutGrid, Tag } from "lucide-react";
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
      lucideIcon: <Flame className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-600 fill-emerald-600" />,
      badge: "HOT",
      badgeBg: "bg-emerald-600",
    },
    {
      id: "quick-combos",
      name: "Combo Offers",
      href: "/combo-offers",
      lucideIcon: <Gift className="w-6 h-6 sm:w-7 sm:h-7 text-amber-600" />,
      badge: "SAVE",
      badgeBg: "bg-amber-600",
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
      lucideIcon: <LayoutGrid className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-600" />,
    },
  ];

  return (
    <section className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-5">
      <div className="flex items-start gap-3 sm:gap-4 overflow-x-auto no-scrollbar py-2 px-1 justify-start md:justify-center">
        {quickItems.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group flex flex-col items-center gap-1.5 shrink-0 w-[74px] sm:w-[86px] md:w-[94px] text-center cursor-pointer select-none"
          >
            {/* Round Icon Box with Overflow Allowed for Badge */}
            <div className="relative">
              {/* Inner Circle (Overflow Hidden so image stays inside) */}
              <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 rounded-full border border-gray-200/90 group-hover:border-emerald-500 bg-white shadow-2xs group-hover:shadow-md flex items-center justify-center transition-all duration-300 overflow-hidden">
                {item.imageUrl ? (
                  <div className="relative w-full h-full p-1">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover rounded-full group-hover:scale-110 transition-transform duration-300"
                      sizes="72px"
                    />
                  </div>
                ) : (
                  <div className="group-hover:scale-110 transition-transform duration-200 flex items-center justify-center">
                    {item.lucideIcon}
                  </div>
                )}
              </div>

              {/* Floating Badge (Never Clipped) */}
              {item.badge && (
                <span
                  className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full text-white text-[8px] sm:text-[9px] font-black uppercase shadow-xs z-10 ${
                    item.badgeBg || "bg-emerald-600"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </div>

            {/* Title Label (Clear, No Awkward Cutoffs) */}
            <span className="text-[11px] sm:text-xs font-semibold text-gray-800 group-hover:text-emerald-600 transition-colors line-clamp-2 leading-tight text-center px-0.5 min-h-[1.75rem] flex items-center justify-center">
              {item.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
