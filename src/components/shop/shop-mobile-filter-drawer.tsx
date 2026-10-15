"use client";

import React, { useState, useEffect } from "react";
import { Category } from "@/types/category";

interface ShopMobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  selectedCategories: string[];
  selectedSubCategories: string[];
  onToggleCategory: (categorySlug: string) => void;
  onToggleSubCategory: (subCategorySlug: string, parentCatSlug?: string) => void;
  onSelectAllCategories: () => void;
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
  selectedCategories,
  selectedSubCategories,
  onToggleCategory,
  onToggleSubCategory,
  onSelectAllCategories,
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

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    categories.forEach((cat, idx) => {
      if (
        idx < 2 ||
        selectedCategories.includes(cat.slug) ||
        cat.subcategories?.some((s) => selectedSubCategories.includes(s.slug))
      ) {
        initial[cat.id] = true;
      }
    });
    return initial;
  });

  const toggleExpand = (catId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  if (!isOpen) return null;

  const isAllSelected = selectedCategories.length === 0 && selectedSubCategories.length === 0;

  const priceOptions = [
    { label: "All Prices", value: "all" },
    { label: "Under ৳1,000", value: "under-1000" },
    { label: "৳1,000 - ৳2,000", value: "1000-2000" },
    { label: "৳2,000 and Above", value: "2000-plus" },
  ];

  const sortOptions = [
    { label: "Default Sorting", value: "default" },
    { label: "Popularity", value: "popular" },
    { label: "Price: Low to High", value: "price-asc" },
    { label: "Price: High to Low", value: "price-desc" },
    { label: "New Arrivals", value: "newest" },
  ];

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-md bg-surface-card shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
          {/* Drawer Header */}
          <div className="p-4 bg-surface-subtle border-b border-border-warm flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[22px]">
                tune
              </span>
              <h3 className="font-headline-sm text-base font-bold text-primary">
                Filter & Sort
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
              aria-label="Close filters"
              className="p-1.5 rounded-lg text-muted-olive hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* Sort Options */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                Sort Order
              </span>
              <div className="grid grid-cols-1 gap-1">
                {sortOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSelectSortBy(opt.value)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer ${
                      sortBy === opt.value
                        ? "bg-primary text-on-primary shadow-xs font-bold"
                        : "bg-surface-subtle/70 hover:bg-surface-container text-on-surface"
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

            {/* Categories (Full Names, Checkboxes, Open/Off Controls) */}
            <div className="space-y-2 pt-2 border-t border-border-warm/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                  Categories
                </span>
                {selectedCategories.length > 0 && (
                  <span className="text-[10px] text-primary font-bold">
                    {selectedCategories.length} selected
                  </span>
                )}
              </div>

              <div className="space-y-1">
                {/* All Products Option */}
                <button
                  type="button"
                  onClick={onSelectAllCategories}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isAllSelected
                      ? "bg-primary text-on-primary shadow-xs font-bold"
                      : "bg-surface-subtle/70 hover:bg-surface-container text-on-surface"
                  }`}
                >
                  <span>All Products</span>
                  <span className="text-[11px] opacity-80">All</span>
                </button>

                {/* Dynamic Categories */}
                {categories.map((cat) => {
                  const hasSub = cat.subcategories && cat.subcategories.length > 0;
                  const allSubSlugs = cat.subcategories?.map((s) => s.slug) || [];
                  const isCatChecked =
                    selectedCategories.includes(cat.slug) ||
                    (allSubSlugs.length > 0 && allSubSlugs.every((s) => selectedSubCategories.includes(s)));
                  const hasPartialSubSelected =
                    !isCatChecked && allSubSlugs.some((s) => selectedSubCategories.includes(s));
                  const isExpanded = !!expandedCategories[cat.id];
                  const isUpcoming = cat.status === "upcoming";

                  return (
                    <div
                      key={cat.id}
                      className="flex flex-col rounded-xl overflow-hidden transition-colors"
                    >
                      {/* Category Header Row */}
                      <div
                        className={`flex items-center justify-between px-2.5 py-2 rounded-xl transition-colors ${
                          isCatChecked
                            ? "bg-primary/10 text-primary font-bold"
                            : hasPartialSubSelected
                            ? "bg-primary/5 text-primary font-semibold"
                            : "hover:bg-surface-subtle text-neutral-800"
                        }`}
                      >
                        {/* Checkbox + Category Name (Clicking anywhere on label selects category & all under it) */}
                        <label className="flex items-start gap-2.5 flex-1 min-w-0 cursor-pointer select-none py-0.5">
                          <input
                            type="checkbox"
                            checked={isCatChecked}
                            ref={(el) => {
                              if (el) el.indeterminate = hasPartialSubSelected;
                            }}
                            onChange={() => onToggleCategory(cat.slug)}
                            className="w-4 h-4 mt-0.5 rounded border-border-warm text-primary focus:ring-primary focus:ring-1 cursor-pointer accent-primary shrink-0"
                          />
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs leading-tight">
                              {cat.name}
                            </span>
                            {isUpcoming && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded font-bold uppercase bg-amber-100 text-amber-800 shrink-0">
                                Soon
                              </span>
                            )}
                          </div>
                        </label>

                        {/* Right: Count + Dedicated Open/Off Accordion Toggle */}
                        <div className="flex items-center gap-1 shrink-0 ml-2">
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-surface-container/80 text-muted-olive font-medium">
                            {cat.itemCount}
                          </span>

                          {hasSub && (
                            <button
                              type="button"
                              onClick={(e) => toggleExpand(cat.id, e)}
                              title={isExpanded ? "Collapse subcategories" : "Expand subcategories"}
                              aria-label={isExpanded ? `Collapse ${cat.name}` : `Expand ${cat.name}`}
                              className={`w-6 h-6 rounded-md flex items-center justify-center text-muted-olive hover:text-primary hover:bg-surface-container transition-colors cursor-pointer ${
                                isExpanded ? "bg-surface-container text-primary font-bold" : ""
                              }`}
                            >
                              <span
                                className={`material-symbols-outlined text-[17px] transition-transform duration-200 ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              >
                                keyboard_arrow_down
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Subcategories */}
                      {hasSub && isExpanded && (
                        <div className="pl-6 pr-2 py-1.5 space-y-1">
                          {cat.subcategories?.map((sub) => {
                            const isSubChecked = selectedSubCategories.includes(sub.slug);

                            return (
                              <label
                                key={sub.id}
                                className={`flex items-start justify-between py-1.5 px-2 rounded-lg text-[11px] transition-colors cursor-pointer select-none ${
                                  isSubChecked
                                    ? "bg-primary/10 text-primary font-bold"
                                    : "text-neutral-700 hover:bg-surface-subtle"
                                }`}
                              >
                                <div className="flex items-start gap-2 pr-1">
                                  <input
                                    type="checkbox"
                                    checked={isSubChecked}
                                    onChange={() => onToggleSubCategory(sub.slug, cat.slug)}
                                    className="w-3.5 h-3.5 mt-0.5 rounded border-border-warm text-primary focus:ring-primary focus:ring-1 cursor-pointer accent-primary shrink-0"
                                  />
                                  <span className="leading-tight">{sub.name}</span>
                                </div>
                                {sub.itemCount !== undefined && (
                                  <span className="text-[10px] text-muted-olive shrink-0 ml-1">
                                    ({sub.itemCount})
                                  </span>
                                )}
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Availability */}
            <div className="space-y-2 pt-2 border-t border-border-warm/60">
              <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                Availability
              </span>
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-surface-subtle/70 hover:bg-surface-container border border-border-warm/50 transition-colors cursor-pointer select-none">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success-leaf animate-pulse" />
                  <span className="text-xs font-semibold text-on-surface">
                    In Stock Only
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={onToggleInStock}
                  className="w-4 h-4 rounded border-border-warm text-primary focus:ring-primary focus:ring-1 cursor-pointer accent-primary"
                />
              </label>
            </div>

            {/* Price Range */}
            <div className="space-y-2 pt-2 border-t border-border-warm/60">
              <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                Price Range
              </span>
              <div className="grid grid-cols-1 gap-1">
                {priceOptions.map((opt) => {
                  const isSelected = priceRange === opt.value;
                  return (
                    <label
                      key={opt.value}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all select-none ${
                        isSelected
                          ? "bg-primary text-on-primary shadow-xs font-bold"
                          : "bg-surface-subtle/70 hover:bg-surface-container text-on-surface"
                      }`}
                    >
                      <span>{opt.label}</span>
                      <input
                        type="radio"
                        name="mobilePriceRange"
                        value={opt.value}
                        checked={isSelected}
                        onChange={() => onSelectPriceRange(opt.value)}
                        className="hidden"
                      />
                      {isSelected && (
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Drawer Footer Actions */}
          <div className="p-4 bg-surface-subtle border-t border-border-warm flex items-center gap-3 shrink-0">
            {totalActiveFilters > 0 && (
              <button
                type="button"
                onClick={onResetFilters}
                className="flex-1 py-2.5 px-3 rounded-xl border border-border-warm text-xs font-bold text-muted-olive hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
              >
                Reset All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-3 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-xs hover:bg-success-leaf transition-colors cursor-pointer text-center"
            >
              {`Show (${filteredCount})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
