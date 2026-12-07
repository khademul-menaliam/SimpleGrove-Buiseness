"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { SlidersHorizontal, Timer, Check, X, ArrowUpDown, Flame } from "lucide-react";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";
import { FlashSaleCountdown } from "@/components/home/flash-sale-countdown";

interface FlashSaleViewProps {
  products: Product[];
}

export function FlashSaleView({ products }: FlashSaleViewProps) {
  const [dealFilter, setDealFilter] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>("default");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  // Scroll detection for floating filter button on mobile
  const [showScrollFilter, setShowScrollFilter] = useState<boolean>(false);
  const lastScrollY = useRef<number>(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY > 220) {
        setShowScrollFilter(true);
      } else {
        setShowScrollFilter(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock scroll when mobile filter drawer is open
  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileFilterOpen]);

  // Base list of flash sale eligible items
  const baseFlashProducts = useMemo(() => {
    const discounted = products.filter(
      (p) => (p.compareAtPrice && p.compareAtPrice > p.price) || p.discountBadge || p.isFlashSale
    );
    return discounted.length > 0 ? discounted : products.slice(0, 16);
  }, [products]);

  const dealTypes = [
    { label: "All Flash Deals", value: "all", count: baseFlashProducts.length },
    {
      label: "20%+ Mega Discount",
      value: "high-discount",
      count: baseFlashProducts.filter((p) => {
        if (!p.compareAtPrice) return false;
        const percent = Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100);
        return percent >= 20;
      }).length,
    },
    {
      label: "Budget Deals (Under ৳1,500)",
      value: "under-1500",
      count: baseFlashProducts.filter((p) => p.price <= 1500).length,
    },
    {
      label: "Top Customer Favorites",
      value: "top-rated",
      count: baseFlashProducts.filter((p) => (p.rating || 0) >= 4.8).length,
    },
  ];

  const priceOptions = [
    { label: "All Prices", value: "all" },
    { label: "Under ৳1,000", value: "under-1000" },
    { label: "৳1,000 - ৳2,000", value: "1000-2000" },
    { label: "৳2,000 and Above", value: "2000-plus" },
  ];

  const sortOptions = [
    { label: "Default Sorting", value: "default" },
    { label: "Biggest Discount", value: "discount-desc" },
    { label: "Price: Low to High", value: "price-asc" },
    { label: "Price: High to Low", value: "price-desc" },
    { label: "Top Rated", value: "popular" },
  ];

  const totalActiveFilters = useMemo(() => {
    let count = 0;
    if (dealFilter !== "all") count += 1;
    if (priceRange !== "all") count += 1;
    if (inStockOnly) count += 1;
    return count;
  }, [dealFilter, priceRange, inStockOnly]);

  const handleResetFilters = () => {
    setDealFilter("all");
    setPriceRange("all");
    setInStockOnly(false);
    setSortBy("default");
  };

  const filteredProducts = useMemo(() => {
    let list = [...baseFlashProducts];

    // Deal type filter
    if (dealFilter === "high-discount") {
      list = list.filter((p) => {
        if (!p.compareAtPrice) return false;
        const percent = Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100);
        return percent >= 20;
      });
    } else if (dealFilter === "under-1500") {
      list = list.filter((p) => p.price <= 1500);
    } else if (dealFilter === "top-rated") {
      list = list.filter((p) => (p.rating || 0) >= 4.8);
    }

    // In-stock filter
    if (inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    // Price range filter
    if (priceRange !== "all") {
      if (priceRange === "under-1000") {
        list = list.filter((p) => p.price < 1000);
      } else if (priceRange === "1000-2000") {
        list = list.filter((p) => p.price >= 1000 && p.price <= 2000);
      } else if (priceRange === "2000-plus") {
        list = list.filter((p) => p.price > 2000);
      }
    }

    // Sort order
    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount-desc") {
      list.sort((a, b) => {
        const discA = a.compareAtPrice ? a.compareAtPrice - a.price : 0;
        const discB = b.compareAtPrice ? b.compareAtPrice - b.price : 0;
        return discB - discA;
      });
    } else if (sortBy === "popular") {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0));
    }

    return list;
  }, [baseFlashProducts, dealFilter, inStockOnly, priceRange, sortBy]);

  return (
    <div className="w-full bg-[#f8f9fa] min-h-screen pb-20">
      {/* Category Hero & Breadcrumbs Header (Clean Modern Sans-Serif) */}
      <section className="w-full bg-white py-4 sm:py-5 border-b border-gray-200/80">
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex flex-col gap-1.5">
            {/* Breadcrumb Line */}
            <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <Link href="/" className="hover:text-emerald-600 transition-colors">
                Home
              </Link>
              <span className="opacity-40">/</span>
              <button
                type="button"
                onClick={() => setDealFilter("all")}
                className={`hover:text-emerald-600 transition-colors cursor-pointer ${
                  dealFilter === "all" ? "text-gray-900 font-bold" : "text-gray-500"
                }`}
              >
                Flash Sale
              </button>
              {dealFilter !== "all" && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-gray-900 font-bold truncate max-w-[150px] sm:max-w-none">
                    {dealTypes.find((d) => d.value === dealFilter)?.label}
                  </span>
                </>
              )}
            </nav>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap pt-0.5">
              <div className="flex items-center gap-2.5">
                <Flame className="w-6 h-6 text-secondary fill-secondary" />
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                  Flash Sale & Special Offers
                </h1>
              </div>

              {/* Countdown Pill */}
              <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 rounded-full border border-amber-200 text-xs font-bold text-amber-800">
                <Timer className="w-4 h-4 text-secondary" />
                <span>Ends in:</span>
                <FlashSaleCountdown />
              </div>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Limited-time discounts on smart electronics, ambient home decor, and daily digital lifestyle gadgets.
            </p>
          </div>
        </div>
      </section>

      {/* Main Catalog Section: Left Sidebar (Desktop) + Product Grid */}
      <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-4 sm:py-6">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block w-60 xl:w-64 shrink-0 sticky top-36">
            <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
              <aside className="flex flex-col gap-4">
                {/* Header & Reset Button */}
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4.5 h-4.5 text-emerald-600" />
                    <h3 className="text-sm font-bold text-gray-900">
                      Filters
                    </h3>
                    {totalActiveFilters > 0 && (
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center">
                        {totalActiveFilters}
                      </span>
                    )}
                  </div>
                  {totalActiveFilters > 0 && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                    >
                      Reset All
                    </button>
                  )}
                </div>

                {/* Deal Types Filter */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Deal Types
                  </span>

                  <div className="space-y-1">
                    {dealTypes.map((deal) => {
                      const isSelected = dealFilter === deal.value;
                      return (
                        <button
                          key={deal.value}
                          type="button"
                          onClick={() => setDealFilter(deal.value)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-emerald-600 text-white shadow-xs font-bold"
                              : "bg-gray-50 hover:bg-gray-100 text-gray-700"
                          }`}
                        >
                          <span className="truncate">{deal.label}</span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-gray-200/60 text-gray-600"
                            }`}
                          >
                            {deal.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Price Range Filter */}
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Price Range
                  </span>
                  <div className="space-y-1">
                    {priceOptions.map((opt) => {
                      const isSelected = priceRange === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setPriceRange(opt.value)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-emerald-50 text-emerald-800 font-bold border border-emerald-200"
                              : "hover:bg-gray-50 text-gray-700"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* In Stock Filter */}
                <div className="pt-2 border-t border-gray-100">
                  <label className="flex items-center justify-between cursor-pointer py-1">
                    <span className="text-xs font-semibold text-gray-800">In Stock Only</span>
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 cursor-pointer"
                    />
                  </label>
                </div>
              </aside>
            </div>
          </aside>

          {/* Right Area: Controls Bar (Filter + Sort) + Product Grid */}
          <div className="flex-1 min-w-0 w-full space-y-3 sm:space-y-4">
            {/* Top Controls Row */}
            <div className="flex items-center justify-between gap-3 w-full bg-white p-3 rounded-2xl border border-gray-200/80 shadow-xs">
              {/* Left: Mobile Filter Button & Item Count */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-all cursor-pointer font-bold text-xs border border-emerald-200"
                  aria-label="Open filter drawer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Filters</span>
                  {totalActiveFilters > 0 && (
                    <span className="w-4 h-4 rounded-full bg-emerald-700 text-white text-[9px] font-bold flex items-center justify-center">
                      {totalActiveFilters}
                    </span>
                  )}
                </button>

                <span className="text-xs font-semibold text-gray-500">
                  Showing <strong className="text-gray-900">{filteredProducts.length}</strong> items
                </span>
              </div>

              {/* Right: Sort Order Select */}
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-gray-400 hidden sm:inline" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-2 sm:gap-2.5 md:gap-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200/80 p-8 text-center flex flex-col items-center justify-center">
                <Flame className="w-10 h-10 text-gray-300 mb-2" />
                <h3 className="text-base font-bold text-gray-800">No Flash Deals Found</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm">
                  Try adjusting your active filters or clear them to see all discounted products.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Sheet Drawer */}
      {isMobileFilterOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-fade-in"
            onClick={() => setIsMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-[290px] sm:w-[320px] h-full bg-white shadow-2xl z-10 flex flex-col justify-between p-4 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-sm font-bold text-gray-900">Filter Deals</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 rounded-full text-gray-400 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Deal Types */}
              <div className="mt-4 space-y-2">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  Deal Types
                </span>
                <div className="space-y-1">
                  {dealTypes.map((deal) => {
                    const isSelected = dealFilter === deal.value;
                    return (
                      <button
                        key={deal.value}
                        type="button"
                        onClick={() => {
                          setDealFilter(deal.value);
                          setIsMobileFilterOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${
                          isSelected
                            ? "bg-emerald-600 text-white font-bold"
                            : "bg-gray-50 text-gray-700"
                        }`}
                      >
                        <span>{deal.label}</span>
                        <span className="text-[10px] opacity-80">({deal.count})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Price Range */}
              <div className="mt-4 space-y-2 pt-3 border-t border-gray-100">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  Price Range
                </span>
                <div className="space-y-1">
                  {priceOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setPriceRange(opt.value);
                        setIsMobileFilterOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs ${
                        priceRange === opt.value
                          ? "bg-emerald-50 text-emerald-800 font-bold border border-emerald-200"
                          : "bg-gray-50 text-gray-700"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {priceRange === opt.value && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold text-xs"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
