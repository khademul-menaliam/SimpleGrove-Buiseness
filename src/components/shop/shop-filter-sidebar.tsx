"use client";

import React, { useState } from "react";
import { Category } from "@/types/category";
import { SlidersHorizontal, ChevronDown, Check } from "lucide-react";

interface ShopFilterSidebarProps {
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
  totalActiveFilters: number;
  onResetFilters: () => void;
  totalItemsCount: number;
  className?: string;
}

export function ShopFilterSidebar({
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
  totalActiveFilters,
  onResetFilters,
  totalItemsCount,
  className = "",
}: ShopFilterSidebarProps) {
  // Track open/closed state of each category accordion independently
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

  const isAllSelected = selectedCategories.length === 0 && selectedSubCategories.length === 0;

  const priceOptions = [
    { label: "All Prices", value: "all" },
    { label: "Under ৳1,000", value: "under-1000" },
    { label: "৳1,000 - ৳2,000", value: "1000-2000" },
    { label: "৳2,000 and Above", value: "2000-plus" },
  ];

  return (
    <aside className={`flex flex-col gap-4 ${className}`}>
      {/* Header & Reset Button */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4.5 h-4.5 text-primary" />
          <h3 className="text-sm font-bold text-gray-900">
            Filters
          </h3>
          {totalActiveFilters > 0 && (
            <span className="w-5 h-5 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center">
              {totalActiveFilters}
            </span>
          )}
        </div>
        {totalActiveFilters > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-semibold text-primary hover:underline transition-colors cursor-pointer"
          >
            Reset All
          </button>
        )}
      </div>

      {/* Categories Filter Block */}
      <div className="space-y-3">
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
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full ${
                isAllSelected
                  ? "bg-white/20 text-white"
                  : "bg-gray-200/80 text-gray-600"
              }`}
            >
              {totalItemsCount}
            </span>
          </button>

          {/* Dynamic Categories List */}
          {/* Dynamic Categories List (Active & Upcoming only) */}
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
                  {/* Main Category Row */}
                  <div
                    className={`flex items-center justify-between px-2.5 py-2 rounded-xl transition-colors ${
                      isCatChecked
                        ? "bg-surface-subtle text-primary font-bold"
                        : hasPartialSubSelected
                        ? "bg-surface-subtle/60 text-primary font-semibold"
                        : "hover:bg-gray-50 text-gray-800"
                    }`}
                  >
                    {/* Category Name & Checkbox */}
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

                    {/* Right side: Count Badge + Dedicated Open/Off Accordion Button */}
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

                  {/* Subcategories Accordion List */}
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

      {/* Stock Availability Filter Block */}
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

      {/* Price Range Filter Block */}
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
                  name="priceRange"
                  value={opt.value}
                  checked={isSelected}
                  onChange={() => onSelectPriceRange(opt.value)}
                  className="hidden"
                />
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-white" />
                )}
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
