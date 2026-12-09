import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, LayoutGrid, Tag } from "lucide-react";
import { Category } from "@/types/category";
import { sectionVariants } from "@/config/ui-variants";

interface CategoryIconBarProps {
  categories: Category[];
}

export function CategoryIconBar({ categories }: CategoryIconBarProps) {
  const activeCategories = categories.filter((c) => (c.status || "active") === "active");
  if (!activeCategories.length) return null;

  const featured = activeCategories.filter((c) => c.featured);
  const ordered = [
    ...featured,
    ...activeCategories.filter((c) => !c.featured),
  ];

  const visibleCategories = ordered.slice(0, 6);
  const showAllTile = visibleCategories.length < 6;
  const totalTiles = visibleCategories.length + (showAllTile ? 1 : 0);

  const gridColsClass =
    totalTiles === 1
      ? "grid-cols-1 max-w-[140px]"
      : totalTiles === 2
      ? "grid-cols-2 max-w-[280px]"
      : totalTiles === 3
      ? "grid-cols-3"
      : totalTiles === 4
      ? "grid-cols-4"
      : totalTiles === 5
      ? "grid-cols-3 sm:grid-cols-5"
      : "grid-cols-3 sm:grid-cols-6";

  return (
    <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5">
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

      <div
        className={`grid ${gridColsClass} gap-x-2.5 gap-y-4 sm:flex sm:flex-wrap sm:items-start sm:gap-8 md:gap-10`}
      >
        {visibleCategories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="group flex flex-col items-center gap-2 text-center sm:w-[96px] md:w-[104px]"
          >
            <div className="relative w-15 h-15 sm:w-20 sm:h-20 xl:w-22 xl:h-22 rounded-2xl overflow-hidden bg-white shadow-xs ring-1 ring-black/6 transition-transform duration-200 group-hover:scale-105 group-hover:ring-brand/40 shrink-0">
              {cat.imageUrl ? (
                <Image
                  src={cat.imageUrl}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 60px, (max-width: 1280px) 80px, 88px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-brand-soft/60">
                  <Tag className="w-6 h-6 text-brand" />
                </div>
              )}
            </div>
            <span className="text-[11px] sm:text-xs xl:text-sm font-semibold text-ink group-hover:text-brand leading-tight line-clamp-2 transition-colors max-w-[115px]">
              {cat.name}
            </span>
          </Link>
        ))}

        {showAllTile && (
          <Link
            href="/shop"
            className="group flex flex-col items-center gap-2 text-center sm:w-[96px] md:w-[104px]"
          >
            <div className="w-15 h-15 sm:w-20 sm:h-20 xl:w-22 xl:h-22 rounded-2xl bg-brand-soft flex items-center justify-center shadow-xs ring-1 ring-brand/15 transition-transform duration-200 group-hover:scale-105 shrink-0">
              <LayoutGrid className="w-6 h-6 sm:w-7 sm:h-7 text-brand" />
            </div>
            <span className="text-[11px] sm:text-xs xl:text-sm font-semibold text-ink group-hover:text-brand leading-tight transition-colors">
              All Products
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}
