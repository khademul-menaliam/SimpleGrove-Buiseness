"use client";

import React, { useState, useEffect } from "react";
import { Category } from "@/types/category";
import { SlidersHorizontal, X, ChevronDown, Check } from "lucide-react";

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
    categories.forEach((cat) => {
      if (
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
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
          {/* Drawer Header */}
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-primary" />
              <h3 className="text-base font-bold text-gray-900">
                Filter & Sort
              </h3>
              {totalActiveFilters > 0 && (
                <span className="w-5 h-5 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center">
                  {totalActiveFilters}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-200/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* Sort Options */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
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
                        ? "bg-primary text-white shadow-xs font-bold"
                        : "bg-gray-50 hover:bg-gray-100 text-gray-700"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.value && (
                      <Check className="w-4 h-4 text-white" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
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
                      ? "bg-primary text-white shadow-xs font-bold"
                      : "bg-gray-50 hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  <span>All Products</span>
                  <span className="text-[11px] opacity-80">All</span>
                </button>

                {/* Dynamic Categories (Active & Upcoming only) */}
                {categories
                  .filter((cat) => cat.status !== "inactive")
                  .map((cat) => {
                    const activeSubs = (cat.subcategories || []).filter((s) => s.status !== "inactive");
                    const hasSub = activeSubs.length > 0;
                    const allSubSlugs = activeSubs.map((s) => s.slug);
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
                              ? "bg-surface-subtle text-primary font-bold"
                              : hasPartialSubSelected
                              ? "bg-surface-subtle/60 text-primary font-semibold"
                              : "hover:bg-gray-50 text-gray-800"
                          }`}
                        >
                          {/* Checkbox + Category Name */}
                          <label className="flex items-start gap-2.5 flex-1 min-w-0 cursor-pointer select-none py-0.5">
                            <input
                              type="checkbox"
                              checked={isCatChecked}
                              ref={(el) => {
                                if (el) el.indeterminate = hasPartialSubSelected;
                              }}
                              onChange={() => onToggleCategory(cat.slug)}
                              className="w-4 h-4 mt-0.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-1 cursor-pointer accent-primary shrink-0"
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
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-gray-100 text-gray-500 font-medium">
                              {cat.itemCount}
                            </span>

                            {hasSub && (
                              <button
                                type="button"
                                onClick={(e) => toggleExpand(cat.id, e)}
                                title={isExpanded ? "Collapse subcategories" : "Expand subcategories"}
                                aria-label={isExpanded ? `Collapse ${cat.name}` : `Expand ${cat.name}`}
                                className={`w-6 h-6 rounded-md flex items-center justify-center text-gray-500 hover:text-primary hover:bg-gray-100 transition-colors cursor-pointer ${
                                  isExpanded ? "bg-gray-100 text-primary font-bold" : ""
                                }`}
                              >
                                <ChevronDown
                                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Subcategories */}
                        {hasSub && isExpanded && (
                          <div className="pl-6 pr-2 py-1.5 space-y-1">
                            {activeSubs.map((sub) => {
                              const isSubChecked = selectedSubCategories.includes(sub.slug);

                            return (
                              <label
                                key={sub.id}
                                className={`flex items-start justify-between py-1.5 px-2 rounded-lg text-[11px] transition-colors cursor-pointer select-none ${
                                  isSubChecked
                                    ? "bg-surface-subtle text-primary font-bold"
                                    : "text-gray-700 hover:bg-gray-50"
                                }`}
                              >
                                <div className="flex items-start gap-2 pr-1">
                                  <input
                                    type="checkbox"
                                    checked={isSubChecked}
                                    onChange={() => onToggleSubCategory(sub.slug, cat.slug)}
                                    className="w-3.5 h-3.5 mt-0.5 rounded border-gray-300 text-primary focus:ring-primary focus:ring-1 cursor-pointer accent-primary shrink-0"
                                  />
                                  <span className="leading-tight">{sub.name}</span>
                                </div>
                                {sub.itemCount !== undefined && (
                                  <span className="text-[10px] text-gray-400 shrink-0 ml-1">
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
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                Availability
              </span>
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100/80 border border-gray-200/80 transition-colors cursor-pointer select-none">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success-leaf animate-pulse" />
                  <span className="text-xs font-semibold text-gray-800">
                    In Stock Only
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={onToggleInStock}
                  className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary focus:ring-1 cursor-pointer accent-primary"
                />
              </label>
            </div>

            {/* Price Range */}
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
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
                          ? "bg-primary text-white shadow-xs font-bold"
                          : "bg-gray-50 hover:bg-gray-100 text-gray-700"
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
                        <Check className="w-4 h-4 text-white" />
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Drawer Footer Actions */}
          <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center gap-3 shrink-0">
            {totalActiveFilters > 0 && (
              <button
                type="button"
                onClick={onResetFilters}
                className="flex-1 py-2.5 px-3 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Reset All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-3 rounded-xl bg-primary text-white text-xs font-bold shadow-xs hover:bg-primary-container transition-colors cursor-pointer text-center"
            >
              {`Show (${filteredCount})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
