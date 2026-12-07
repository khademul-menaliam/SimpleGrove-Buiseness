"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { SlidersHorizontal, Gift, Check, X, ArrowUpDown, Truck } from "lucide-react";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";

interface ComboOffersViewProps {
  products: Product[];
}

export function ComboOffersView({ products }: ComboOffersViewProps) {
  const [bundleFilter, setBundleFilter] = useState<string>("all");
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

  // Base list of combo-eligible items
  const baseComboProducts = useMemo(() => {
    const combos = products.filter(
      (p) =>
        p.isCombo ||
        (p.compareAtPrice && p.compareAtPrice - p.price >= 400) ||
        p.name.toLowerCase().includes("set") ||
        p.name.toLowerCase().includes("combo") ||
        p.name.toLowerCase().includes("pack") ||
        p.name.toLowerCase().includes("bundle")
    );
    return combos.length > 0 ? combos : products.slice(0, 16);
  }, [products]);

  const bundleCategories = [
    { label: "All Value Combos", value: "all", count: baseComboProducts.length },
    {
      label: "Baby Weaning Sets",
      value: "baby-sets",
      count: baseComboProducts.filter(
        (p) =>
          p.categorySlug === "baby-care" ||
          p.name.toLowerCase().includes("baby") ||
          p.name.toLowerCase().includes("feeding") ||
          p.name.toLowerCase().includes("weaning")
      ).length,
    },
    {
      label: "Hydration Duos & Packs",
      value: "drinkware-sets",
      count: baseComboProducts.filter(
        (p) =>
          p.categorySlug === "drinkware" ||
          p.name.toLowerCase().includes("bottle") ||
          p.name.toLowerCase().includes("flask") ||
          p.name.toLowerCase().includes("cup")
      ).length,
    },
    {
      label: "Home Utility Bundles",
      value: "living-sets",
      count: baseComboProducts.filter(
        (p) =>
          p.categorySlug === "smart-living" ||
          p.categorySlug === "trending" ||
          p.name.toLowerCase().includes("cleaner") ||
          p.name.toLowerCase().includes("organizer")
      ).length,
    },
  ];

  const priceOptions = [
    { label: "All Prices", value: "all" },
    { label: "Under ৳1,500", value: "under-1500" },
    { label: "৳1,500 - ৳2,500", value: "1500-2500" },
    { label: "৳2,500 and Above", value: "2500-plus" },
  ];

  const sortOptions = [
    { label: "Default Sorting", value: "default" },
    { label: "Price: Low to High", value: "price-asc" },
    { label: "Price: High to Low", value: "price-desc" },
    { label: "Top Customer Rating", value: "popular" },
  ];

  const totalActiveFilters = useMemo(() => {
    let count = 0;
    if (bundleFilter !== "all") count += 1;
    if (priceRange !== "all") count += 1;
    if (inStockOnly) count += 1;
    return count;
  }, [bundleFilter, priceRange, inStockOnly]);

  const handleResetFilters = () => {
    setBundleFilter("all");
    setPriceRange("all");
    setInStockOnly(false);
    setSortBy("default");
  };

  const filteredProducts = useMemo(() => {
    let list = [...baseComboProducts];

    // Bundle type filter
    if (bundleFilter === "baby-sets") {
      list = list.filter(
        (p) =>
          p.categorySlug === "baby-care" ||
          p.name.toLowerCase().includes("baby") ||
          p.name.toLowerCase().includes("feeding") ||
          p.name.toLowerCase().includes("weaning")
      );
    } else if (bundleFilter === "drinkware-sets") {
      list = list.filter(
        (p) =>
          p.categorySlug === "drinkware" ||
          p.name.toLowerCase().includes("bottle") ||
          p.name.toLowerCase().includes("flask") ||
          p.name.toLowerCase().includes("cup")
      );
    } else if (bundleFilter === "living-sets") {
      list = list.filter(
        (p) =>
          p.categorySlug === "smart-living" ||
          p.categorySlug === "trending" ||
          p.name.toLowerCase().includes("cleaner") ||
          p.name.toLowerCase().includes("organizer")
      );
    }

    // In-stock filter
    if (inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    // Price range filter
    if (priceRange !== "all") {
      if (priceRange === "under-1500") {
        list = list.filter((p) => p.price < 1500);
      } else if (priceRange === "1500-2500") {
        list = list.filter((p) => p.price >= 1500 && p.price <= 2500);
      } else if (priceRange === "2500-plus") {
        list = list.filter((p) => p.price > 2500);
      }
    }

    // Sort order
    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "popular") {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0));
    }

    return list;
  }, [baseComboProducts, bundleFilter, inStockOnly, priceRange, sortBy]);

  return (
    <div className="w-full bg-[#f8f9fa] min-h-screen pb-20">
      {/* Category Hero & Breadcrumbs Header */}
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
                onClick={() => setBundleFilter("all")}
                className={`hover:text-emerald-600 transition-colors cursor-pointer ${
                  bundleFilter === "all" ? "text-gray-900 font-bold" : "text-gray-500"
                }`}
              >
                Combo Offers
              </button>
              {bundleFilter !== "all" && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-gray-900 font-bold truncate max-w-[150px] sm:max-w-none">
                    {bundleCategories.find((b) => b.value === bundleFilter)?.label}
                  </span>
                </>
              )}
            </nav>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap pt-0.5">
              <div className="flex items-center gap-2.5">
                <Gift className="w-6 h-6 text-secondary" />
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                  Combo Offers & Value Sets
                </h1>
              </div>

              {/* Free Shipping Badge */}
              <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full border border-amber-200 text-xs font-bold text-amber-800">
                <Truck className="w-4 h-4 text-secondary" />
                <span>Free Nationwide Shipping on All Bundles</span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Save more with bundled gadget sets, ambient lighting combos, and smart lifestyle duos.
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

                {/* Bundle Categories Filter */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Bundle Categories
                  </span>

                  <div className="space-y-1">
                    {bundleCategories.map((cat) => {
                      const isSelected = bundleFilter === cat.value;
                      return (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => setBundleFilter(cat.value)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-emerald-600 text-white shadow-xs font-bold"
                              : "bg-gray-50 hover:bg-gray-100 text-gray-700"
                          }`}
                        >
                          <span className="truncate">{cat.label}</span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-gray-200/60 text-gray-600"
                            }`}
                          >
                            {cat.count}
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
                <Gift className="w-10 h-10 text-gray-300 mb-2" />
                <h3 className="text-base font-bold text-gray-800">No Combo Offers Found</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm">
                  Try adjusting your active filters or clear them to see all bundled sets.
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
                  <h3 className="text-sm font-bold text-gray-900">Filter Combos</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 rounded-full text-gray-400 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Categories */}
              <div className="mt-4 space-y-2">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  Bundle Categories
                </span>
                <div className="space-y-1">
                  {bundleCategories.map((cat) => {
                    const isSelected = bundleFilter === cat.value;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => {
                          setBundleFilter(cat.value);
                          setIsMobileFilterOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${
                          isSelected
                            ? "bg-emerald-600 text-white font-bold"
                            : "bg-gray-50 text-gray-700"
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span className="text-[10px] opacity-80">({cat.count})</span>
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
