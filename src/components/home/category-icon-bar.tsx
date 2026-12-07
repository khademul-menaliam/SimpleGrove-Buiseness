import React from "react";
import Link from "next/link";
import Image from "next/image";
import { LayoutGrid, Tag } from "lucide-react";
import { Category } from "@/types/category";
import { sectionVariants } from "@/config/ui-variants";

interface CategoryIconBarProps {
  categories: Category[];
}

export function CategoryIconBar({ categories }: CategoryIconBarProps) {
  const activeCategories = categories.filter((c) => (c.status || "active") === "active");
  const featuredCategories = activeCategories.filter((c) => c.featured);
  const displayPool = featuredCategories.length > 0 ? featuredCategories : activeCategories;

  if (!displayPool.length) return null;

  // Keep a balanced 6-tile showcase on the homepage (3x2 mobile/tablet, 6x1 desktop)
  // so there are never awkward empty trailing cells when 5 categories exist.
  const visibleCategories = displayPool.slice(0, 6);
  const showAllTile = visibleCategories.length < 6;

  return (
    <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5">
      <div className={`${sectionVariants.default.header} mb-3.5 sm:mb-5`}>
        <div className="relative">
          <h2 className={sectionVariants.default.title}>
            Categories
          </h2>
          <span aria-hidden="true" className={sectionVariants.default.underline} />
        </div>
        <Link href="/shop" className={sectionVariants.default.viewAll}>
          View More
        </Link>
      </div>

      <div className="rounded-xl border border-border-warm bg-white overflow-hidden shadow-2xs">
        <div className="grid grid-cols-3 lg:grid-cols-6 -mr-px -mb-px">
          {visibleCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group flex flex-col items-center justify-center gap-2 sm:gap-3 px-2 py-3 sm:p-4 xl:p-5 bg-white hover:bg-surface-subtle border-r border-b border-border-warm transition-colors"
            >
              <div className="relative w-12 h-12 sm:w-16 sm:h-16 xl:w-20 xl:h-20 rounded-full overflow-hidden bg-surface-subtle flex items-center justify-center ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105 shrink-0">
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 48px, (max-width: 1280px) 64px, 80px"
                    className="object-cover"
                  />
                ) : (
                  <Tag className="w-5 h-5 sm:w-7 sm:h-7 text-ink-muted group-hover:text-brand transition-colors" />
                )}
              </div>
              <span className="text-[11px] sm:text-xs xl:text-sm font-semibold text-ink-muted group-hover:text-brand text-center leading-tight sm:leading-snug line-clamp-2 transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}

          {showAllTile && (
            <Link
              href="/shop"
              className="group flex flex-col items-center justify-center gap-2 sm:gap-3 px-2 py-3 sm:p-4 xl:p-5 bg-white hover:bg-surface-subtle border-r border-b border-border-warm transition-colors"
            >
              <div className="w-12 h-12 sm:w-16 sm:h-16 xl:w-20 xl:h-20 rounded-full bg-brand-soft flex items-center justify-center ring-1 ring-brand/15 transition-transform duration-200 group-hover:scale-105 shrink-0">
                <LayoutGrid className="w-5 h-5 sm:w-7 sm:h-7 text-brand transition-colors" />
              </div>
              <span className="text-[11px] sm:text-xs xl:text-sm font-semibold text-ink-muted group-hover:text-brand text-center leading-tight sm:leading-snug transition-colors">
                All Products
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
