"use client";

import React from "react";
import { Category } from "@/types/category";
import { useLanguage } from "@/context/language-context";

interface ShopFilterSidebarProps {
  categories: Category[];
  activeCategory: string;
  activeSubCategory?: string;
  onSelectCategory: (categorySlug: string, subCategorySlug?: string) => void;
  inStockOnly: boolean;
  onToggleInStock: () => void;
  priceRange: string;
  onSelectPriceRange: (range: string) => void;
  totalActiveFilters: number;
  onResetFilters: () => void;
  totalItemsCount: number;
  className?: string;
}

export function ShopFilterSidebar({
  categories,
  activeCategory,
  activeSubCategory = "all",
  onSelectCategory,
  inStockOnly,
  onToggleInStock,
  priceRange,
  onSelectPriceRange,
  totalActiveFilters,
  onResetFilters,
  totalItemsCount,
  className = "",
}: ShopFilterSidebarProps) {
  const { isEn } = useLanguage();

  const priceOptions = [
    { label: isEn ? "All Prices" : "সকল দাম", value: "all" },
    { label: isEn ? "Under ৳1,000" : "৳১,০০০ এর নিচে", value: "under-1000" },
    { label: isEn ? "৳1,000 - ৳2,000" : "৳১,০০০ - ৳২,০০০", value: "1000-2000" },
    { label: isEn ? "৳2,000 and Above" : "৳২,০০০ ও এর বেশি", value: "2000-plus" },
  ];

  const getCategoryIcon = (cat: Category) => {
    if (cat.icon) return cat.icon;
    switch (cat.slug) {
      case "baby-care":
        return "child_care";
      case "drinkware":
        return "water_bottle";
      case "smart-living":
      case "trending":
        return "devices";
      case "artisan-handcraft":
        return "palette";
      case "fashion":
      case "lifestyle":
        return "checkroom";
      default:
        return "category";
    }
  };

  return (
    <aside className={`flex flex-col gap-6 ${className}`}>
      {/* Header & Reset Button */}
      <div className="flex items-center justify-between pb-3 border-b border-border-warm/70">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]">
            tune
          </span>
          <h3 className="font-headline-sm text-base font-bold text-primary">
            {isEn ? "Filters" : "ফিল্টারসমূহ"}
          </h3>
          {totalActiveFilters > 0 && (
            <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[11px] font-bold flex items-center justify-center">
              {totalActiveFilters}
            </span>
          )}
        </div>
        {totalActiveFilters > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-semibold text-secondary hover:text-wood-brown transition-colors cursor-pointer"
          >
            {isEn ? "Reset All" : "রিসেট করুন"}
          </button>
        )}
      </div>

      {/* Categories Filter Block */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
          {isEn ? "Product Categories" : "পণ্য ক্যাটাগরি"}
        </span>
        <div className="space-y-1.5">
          {/* All Products Option */}
          <button
            type="button"
            onClick={() => onSelectCategory("all", "all")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeCategory === "all"
                ? "bg-primary text-on-primary shadow-xs font-bold"
                : "bg-surface-subtle hover:bg-surface-container text-on-surface"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">apps</span>
              <span>{isEn ? "All Products" : "সকল পণ্য"}</span>
            </div>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full ${
                activeCategory === "all"
                  ? "bg-white/20 text-white"
                  : "bg-surface-container text-muted-olive"
              }`}
            >
              {totalItemsCount}
            </span>
          </button>

          {/* Dynamic Categories */}
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.slug;
            const hasSub = cat.subcategories && cat.subcategories.length > 0;
            const isUpcoming = cat.status === "upcoming";

            return (
              <div key={cat.id} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.slug, "all")}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-primary text-on-primary shadow-xs font-bold"
                      : "bg-surface-subtle hover:bg-surface-container text-on-surface"
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <span className="material-symbols-outlined text-[18px]">
                      {getCategoryIcon(cat)}
                    </span>
                    <span className="truncate">{isEn ? cat.name : cat.nameBn}</span>
                    {isUpcoming && (
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                        isSelected ? "bg-white/25 text-white" : "bg-amber-100 text-amber-800"
                      }`}>
                        {isEn ? "Soon" : "শীঘ্রই"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-surface-container text-muted-olive"
                      }`}
                    >
                      {cat.itemCount}
                    </span>
                    {hasSub && (
                      <span className={`material-symbols-outlined text-[16px] transition-transform ${isSelected ? "rotate-90" : ""}`}>
                        chevron_right
                      </span>
                    )}
                  </div>
                </button>

                {/* Subcategories Accordion List */}
                {isSelected && hasSub && (
                  <div className="ml-4 pl-3 border-l-2 border-primary/30 my-1.5 space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.slug, "all")}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors flex items-center justify-between cursor-pointer ${
                        activeSubCategory === "all"
                          ? "bg-primary/10 text-primary font-bold"
                          : "text-muted-olive hover:text-primary hover:bg-surface-container"
                      }`}
                    >
                      <span>{isEn ? "All Subcategories" : "সকল সাব-ক্যাটাগরি"}</span>
                      {activeSubCategory === "all" && (
                        <span className="material-symbols-outlined text-[14px]">check</span>
                      )}
                    </button>
                    {cat.subcategories?.map((sub) => {
                      const isSubSelected = activeSubCategory === sub.slug;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => onSelectCategory(cat.slug, sub.slug)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors flex items-center justify-between cursor-pointer ${
                            isSubSelected
                              ? "bg-primary/10 text-primary font-bold"
                              : "text-on-surface-variant hover:text-primary hover:bg-surface-container"
                          }`}
                        >
                          <span className="truncate">{isEn ? sub.name : sub.nameBn}</span>
                          {isSubSelected && (
                            <span className="material-symbols-outlined text-[14px]">check</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Stock Availability Filter Block */}
      <div className="space-y-3 pt-2 border-t border-border-warm/60">
        <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
          {isEn ? "Availability" : "স্টক প্রাপ্যতা"}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={inStockOnly}
          onClick={onToggleInStock}
          className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-subtle hover:bg-surface-container border border-border-warm/70 transition-colors cursor-pointer select-none"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-success-leaf">
              inventory_2
            </span>
            <span className="text-xs font-semibold text-on-surface">
              {isEn ? "In Stock Only" : "স্টকে আছে এমন পণ্য"}
            </span>
          </div>
          <div
            className={`w-9 h-5 rounded-full transition-colors relative flex items-center px-0.5 ${
              inStockOnly ? "bg-primary" : "bg-neutral-300 dark:bg-neutral-600"
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-200 ease-in-out ${
                inStockOnly ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </div>
        </button>
      </div>

      {/* Price Range Filter Block */}
      <div className="space-y-3 pt-2 border-t border-border-warm/60">
        <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
          {isEn ? "Price Range" : "দামের সীমা"}
        </span>
        <div className="space-y-1.5">
          {priceOptions.map((opt) => (
            <label
              key={opt.value}
              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                priceRange === opt.value
                  ? "bg-primary/10 text-primary font-bold border border-primary/20"
                  : "hover:bg-surface-subtle text-on-surface-variant"
              }`}
            >
              <span>{opt.label}</span>
              <input
                type="radio"
                name="priceRange"
                value={opt.value}
                checked={priceRange === opt.value}
                onChange={() => onSelectPriceRange(opt.value)}
                className="accent-primary w-4 h-4 cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Trust & Guarantee Box */}
      <div className="p-4 rounded-2xl bg-surface-card border border-border-warm/80 space-y-3 text-xs shadow-xs">
        <div className="flex items-center gap-2 font-bold text-primary">
          <span className="material-symbols-outlined text-[18px] text-bamboo-tan">
            verified
          </span>
          <span>{isEn ? "SimpleGrove Assurance" : "সিম্পলগ্রোভ কোয়ালিটি"}</span>
        </div>
        <ul className="space-y-2 text-muted-olive text-[11px]">
          <li className="flex items-start gap-1.5">
            <span className="material-symbols-outlined text-[14px] text-success-leaf shrink-0 mt-0.5">
              check
            </span>
            <span>{isEn ? "100% Pure & Non-toxic Materials" : "১০০% নিরাপদ ও বিষমুক্ত কাঁচামাল"}</span>
          </li>
          <li className="flex items-start gap-1.5">
            <span className="material-symbols-outlined text-[14px] text-success-leaf shrink-0 mt-0.5">
              check
            </span>
            <span>{isEn ? "Cash on Delivery Available" : "ক্যাশ অন ডেলিভারি সুবিধা"}</span>
          </li>
          <li className="flex items-start gap-1.5">
            <span className="material-symbols-outlined text-[14px] text-success-leaf shrink-0 mt-0.5">
              check
            </span>
            <span>{isEn ? "Fast Delivery Across Bangladesh" : "সারা দেশে দ্রুত হোম ডেলিভারি"}</span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
