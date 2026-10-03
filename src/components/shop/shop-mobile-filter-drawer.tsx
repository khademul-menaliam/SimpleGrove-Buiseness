"use client";

import React, { useEffect } from "react";
import { Category } from "@/types/category";
import { useLanguage } from "@/context/language-context";

interface ShopMobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  activeCategory: string;
  activeSubCategory?: string;
  onSelectCategory: (categorySlug: string, subCategorySlug?: string) => void;
  inStockOnly: boolean;
  onToggleInStock: () => void;
  priceRange: string;
  onSelectPriceRange: (range: string) => void;
  sortBy: string;
  onSelectSortBy: (sort: string) => void;
  totalActiveFilters: number;
  onResetFilters: () => void;
  filteredCount: number;
}

export function ShopMobileFilterDrawer({
  isOpen,
  onClose,
  categories,
  activeCategory,
  activeSubCategory = "all",
  onSelectCategory,
  inStockOnly,
  onToggleInStock,
  priceRange,
  onSelectPriceRange,
  sortBy,
  onSelectSortBy,
  totalActiveFilters,
  onResetFilters,
  filteredCount,
}: ShopMobileFilterDrawerProps) {
  const { isEn } = useLanguage();

  // Lock scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const priceOptions = [
    { label: isEn ? "All Prices" : "সকল দাম", value: "all" },
    { label: isEn ? "Under ৳1,000" : "৳১,০০০ এর নিচে", value: "under-1000" },
    { label: isEn ? "৳1,000 - ৳2,000" : "৳১,০০০ - ৳২,০০০", value: "1000-2000" },
    { label: isEn ? "৳2,000 and Above" : "৳২,০০০ ও এর বেশি", value: "2000-plus" },
  ];

  const sortOptions = [
    { label: isEn ? "Default Sorting" : "ডিফল্ট বাছাই", value: "default" },
    { label: isEn ? "Popularity" : "জনপ্রিয়তা অনুসারে", value: "popular" },
    { label: isEn ? "Price: Low to High" : "দাম: কম থেকে বেশি", value: "price-asc" },
    { label: isEn ? "Price: High to Low" : "দাম: বেশি থেকে কম", value: "price-desc" },
    { label: isEn ? "New Arrivals" : "নতুন সংকলন", value: "newest" },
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
    <div className="fixed inset-0 z-[100] overflow-hidden xl:hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-sm bg-surface-card shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
          {/* Drawer Header */}
          <div className="p-4 bg-surface-subtle border-b border-border-warm flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[22px]">
                tune
              </span>
              <h3 className="font-headline-sm text-base font-bold text-primary">
                {isEn ? "Filter & Sort" : "ফিল্টার ও বাছাই"}
              </h3>
              {totalActiveFilters > 0 && (
                <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[11px] font-bold flex items-center justify-center">
                  {totalActiveFilters}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? "Close filters" : "ফিল্টার বন্ধ করুন"}
              className="p-1.5 rounded-lg text-muted-olive hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Sort Options */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                {isEn ? "Sort Order" : "বাছাই পদ্ধতি"}
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {sortOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSelectSortBy(opt.value)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer ${
                      sortBy === opt.value
                        ? "bg-primary text-on-primary shadow-xs font-bold"
                        : "bg-surface-subtle hover:bg-surface-container text-on-surface"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.value && (
                      <span className="material-symbols-outlined text-[16px]">check</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-2.5 pt-2 border-t border-border-warm/60">
              <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                {isEn ? "Categories" : "ক্যাটাগরি"}
              </span>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => onSelectCategory("all", "all")}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeCategory === "all"
                      ? "bg-primary text-on-primary shadow-xs font-bold"
                      : "bg-surface-subtle hover:bg-surface-container text-on-surface"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">apps</span>
                    <span>{isEn ? "All Products" : "সকল পণ্য"}</span>
                  </div>
                  <span className="text-[11px] opacity-80">All</span>
                </button>

                {categories.map((cat) => {
                  const isSelected = activeCategory === cat.slug;
                  const hasSub = cat.subcategories && cat.subcategories.length > 0;
                  const isUpcoming = cat.status === "upcoming";

                  return (
                    <div key={cat.id} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => onSelectCategory(cat.slug, "all")}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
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
                              isSelected ? "bg-white/20 text-white" : "bg-surface-container text-muted-olive"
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

                      {/* Subcategories Accordion in Drawer */}
                      {isSelected && hasSub && (
                        <div className="ml-4 pl-3 border-l-2 border-primary/30 my-1 space-y-1">
                          <button
                            type="button"
                            onClick={() => onSelectCategory(cat.slug, "all")}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors flex items-center justify-between cursor-pointer ${
                              activeSubCategory === "all"
                                ? "bg-primary/10 text-primary font-bold"
                                : "text-muted-olive hover:bg-surface-container"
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
                                    : "text-on-surface-variant hover:bg-surface-container"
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

            {/* In Stock Toggle */}
            <div className="space-y-2.5 pt-2 border-t border-border-warm/60">
              <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                {isEn ? "Availability" : "স্টক প্রাপ্যতা"}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={inStockOnly}
                onClick={onToggleInStock}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-subtle hover:bg-surface-container border border-border-warm/70 transition-colors"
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

            {/* Price Range */}
            <div className="space-y-2.5 pt-2 border-t border-border-warm/60">
              <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                {isEn ? "Price Range" : "দামের সীমা"}
              </span>
              <div className="space-y-1">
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
                      name="mobilePriceRange"
                      value={opt.value}
                      checked={priceRange === opt.value}
                      onChange={() => onSelectPriceRange(opt.value)}
                      className="accent-primary w-4 h-4 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Drawer Footer Actions */}
          <div className="p-4 bg-surface-subtle border-t border-border-warm flex items-center gap-3 shrink-0">
            {totalActiveFilters > 0 && (
              <button
                type="button"
                onClick={onResetFilters}
                className="py-2.5 px-3 rounded-xl bg-surface-card hover:bg-surface-container text-muted-olive hover:text-primary text-xs font-semibold border border-border-warm transition-colors"
              >
                {isEn ? "Reset" : "রিসেট"}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs sm:text-sm shadow-md transition-colors flex items-center justify-center gap-1.5"
            >
              <span>{isEn ? `Show ${filteredCount} Products` : `${filteredCount}টি পণ্য দেখুন`}</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
