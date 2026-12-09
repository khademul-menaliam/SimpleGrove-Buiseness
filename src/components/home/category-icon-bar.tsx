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
  // Prioritize featured categories, then fill up to 6 with remaining active categories
  // so the row stays balanced on desktop without huge empty gaps.
  const ordered = [
    ...featured,
    ...activeCategories.filter((c) => !c.featured),
  ];

  const visibleCategories = ordered.slice(0, 6);
  const showAllTile = visibleCategories.length < 6;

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

      <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
        {visibleCategories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="group flex flex-col items-center justify-center gap-2 sm:gap-2.5 p-2.5 sm:p-4 rounded-2xl bg-white border border-border-warm hover:border-brand/40 shadow-2xs hover:shadow-sm transition-all text-center"
          >
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 xl:w-18 xl:h-18 rounded-2xl overflow-hidden bg-brand-soft/60 ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105 shrink-0">
              {cat.imageUrl ? (
                <Image
                  src={cat.imageUrl}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 56px, (max-width: 1280px) 64px, 72px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Tag className="w-6 h-6 text-brand" />
                </div>
              )}
            </div>
            <span className="text-[11px] sm:text-xs xl:text-[13px] font-semibold text-ink group-hover:text-brand leading-tight line-clamp-2 transition-colors">
              {cat.name}
            </span>
          </Link>
        ))}

        {showAllTile && (
          <Link
            href="/shop"
            className="group flex flex-col items-center justify-center gap-2 sm:gap-2.5 p-2.5 sm:p-4 rounded-2xl bg-white border border-border-warm hover:border-brand/40 shadow-2xs hover:shadow-sm transition-all text-center"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 xl:w-18 xl:h-18 rounded-2xl bg-brand-soft flex items-center justify-center ring-1 ring-brand/15 transition-transform duration-200 group-hover:scale-105 shrink-0">
              <LayoutGrid className="w-6 h-6 text-brand" />
            </div>
            <span className="text-[11px] sm:text-xs xl:text-[13px] font-semibold text-ink group-hover:text-brand leading-tight transition-colors">
              All Products
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}
