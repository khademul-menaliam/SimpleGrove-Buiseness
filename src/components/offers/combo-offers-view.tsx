"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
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

  // Base list of combo/bundle products
  const baseComboProducts = useMemo(() => {
    const list = products.filter(
      (p) =>
        p.isCombo ||
        p.categorySlug === "combo" ||
        p.name.toLowerCase().includes("set") ||
        p.name.toLowerCase().includes("combo") ||
        p.name.toLowerCase().includes("pack") ||
        p.name.toLowerCase().includes("bundle")
    );
    return list.length > 0 ? list : products.slice(0, 16);
  }, [products]);

  const bundleCategories = [
    { label: "All Combo Offers", value: "all", count: baseComboProducts.length },
    {
      label: "🍼 Feeding & Baby Sets",
      value: "baby",
      count: baseComboProducts.filter(
        (p) =>
          p.categorySlug === "baby-kids" ||
          p.name.toLowerCase().includes("baby") ||
          p.name.toLowerCase().includes("feeding")
      ).length,
    },
    {
      label: "💧 Thermal & Drinkware Bundles",
      value: "thermal",
      count: baseComboProducts.filter(
        (p) =>
          p.categorySlug === "thermal-drinkware" ||
          p.name.toLowerCase().includes("flask") ||
          p.name.toLowerCase().includes("bottle") ||
          p.name.toLowerCase().includes("cup")
      ).length,
    },
    {
      label: "✨ Smart Living & Lifestyle Packs",
      value: "lifestyle",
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
    { label: "Popularity", value: "popular" },
    { label: "Newest Sets", value: "newest" },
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

    // Bundle category filter
    if (bundleFilter === "baby") {
      list = list.filter(
        (p) =>
          p.categorySlug === "baby-kids" ||
          p.name.toLowerCase().includes("baby") ||
          p.name.toLowerCase().includes("feeding")
      );
    } else if (bundleFilter === "thermal") {
      list = list.filter(
        (p) =>
          p.categorySlug === "thermal-drinkware" ||
          p.name.toLowerCase().includes("flask") ||
          p.name.toLowerCase().includes("bottle") ||
          p.name.toLowerCase().includes("cup")
      );
    } else if (bundleFilter === "lifestyle") {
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
    <div className="w-full bg-surface min-h-screen pb-20">
      {/* Category Hero & Breadcrumbs Header */}
      <section className="w-full bg-surface-subtle py-2.5 sm:py-4 border-b border-border-warm/60">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          <div className="flex flex-col gap-1">
            {/* Breadcrumb Line */}
            <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-xs text-muted-olive">
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <span className="opacity-40">/</span>
              <button
                type="button"
                onClick={() => setBundleFilter("all")}
                className={`hover:text-primary transition-colors cursor-pointer ${
                  bundleFilter === "all" ? "text-primary font-semibold" : "text-muted-olive"
                }`}
              >
                Combo Offers
              </button>
              {bundleFilter !== "all" && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-primary font-semibold truncate max-w-[150px] sm:max-w-none">
                    {bundleCategories.find((b) => b.value === bundleFilter)?.label}
                  </span>
                </>
              )}
            </nav>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  featured_seasonal_and_gifts
                </span>
                <h1 className="font-headline-lg text-base sm:text-xl md:text-2xl font-bold text-primary tracking-tight leading-tight">
                  Combo Offers & Value Sets
                </h1>
              </div>

              {/* Free Shipping Badge */}
              <div className="flex items-center gap-1.5 px-3 py-1 bg-success-leaf/10 rounded-full border border-success-leaf/20 text-xs font-bold text-success-leaf">
                <span className="material-symbols-outlined text-[15px]">local_shipping</span>
                <span>Code <span className="font-mono bg-white/80 px-1 py-0.2 rounded text-primary">ECOFREE</span> for Free Delivery</span>
              </div>
            </div>
            <p className="font-body-sm text-[10.5px] sm:text-xs text-on-surface-variant mt-0.5 line-clamp-1 sm:line-clamp-none">
              Curated bundle packages, complete feeding starter kits, and gift sets designed for maximum savings.
            </p>
          </div>
        </div>
      </section>

      {/* Main Catalog Section: Left Sidebar (Desktop) + Product Grid */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-3.5 sm:py-5">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block w-60 xl:w-64 shrink-0 sticky top-36">
            <div className="bg-surface-card p-3.5 sm:p-4 rounded-xl border border-border-warm shadow-2xs">
              <aside className="flex flex-col gap-5">
                {/* Header & Reset Button */}
                <div className="flex items-center justify-between pb-3 border-b border-border-warm/70">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      tune
                    </span>
                    <h3 className="font-headline-sm text-base font-bold text-primary">
                      Filters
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
                      onClick={handleResetFilters}
                      className="text-xs font-semibold text-secondary hover:text-wood-brown transition-colors cursor-pointer"
                    >
                      Reset All
                    </button>
                  )}
                </div>

                {/* Bundle Categories Filter */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                      Bundle Categories
                    </span>
                  </div>

                  <div className="space-y-1">
                    {bundleCategories.map((bundle) => {
                      const isSelected = bundleFilter === bundle.value;
                      return (
                        <button
                          key={bundle.value}
                          type="button"
                          onClick={() => setBundleFilter(bundle.value)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-primary text-on-primary shadow-xs font-bold"
                              : "bg-surface-subtle/70 hover:bg-surface-container text-on-surface"
                          }`}
                        >
                          <span className="truncate">{bundle.label}</span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-surface-container text-muted-olive"
                            }`}
                          >
                            {bundle.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Price Range Filter */}
                <div className="space-y-3 pt-2 border-t border-border-warm/70">
                  <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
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
                              ? "bg-primary/10 text-primary font-bold border border-primary/20"
                              : "hover:bg-surface-container text-on-surface"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isSelected && (
                            <span className="material-symbols-outlined text-primary text-[16px]">
                              check
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* In Stock Filter */}
                <div className="pt-2 border-t border-border-warm/70">
                  <label className="flex items-center justify-between cursor-pointer py-1">
                    <span className="text-xs font-semibold text-on-surface">In Stock Only</span>
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary border-border-warm cursor-pointer"
                    />
                  </label>
                </div>
              </aside>
            </div>
          </aside>

          {/* Right Area: Controls Bar (Filter + Sort) + Product Grid */}
          <div className="flex-1 min-w-0 w-full space-y-3 sm:space-y-4">
            {/* Top Controls Row */}
            <div className="flex items-center justify-between gap-3 w-full pb-1">
              {/* Left: Mobile Filter Button */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className="lg:hidden relative inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#F4F9F6] text-[#18392B] shadow-2xs hover:bg-[#EAF3EC] transition-all cursor-pointer active:scale-95 border border-[#DCE8DE]"
                aria-label="Open filter drawer"
                title="Filters"
              >
                <span className="material-symbols-outlined text-[18px] text-emerald-800">tune</span>
                {totalActiveFilters > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#18392B] text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                    {totalActiveFilters}
                  </span>
                )}
              </button>

              {/* Right: In-Page Sort Dropdown */}
              <div className="flex items-center gap-2 shrink-0 ml-auto">
                <span className="text-xs font-medium text-muted-olive">Sort by:</span>
                <div className="relative min-w-[125px] sm:min-w-[145px]">
                  <select
                    id="sortComboOffers"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none bg-surface-card hover:bg-surface-container pl-3 pr-8 py-1.5 rounded-lg font-label-md text-xs font-semibold text-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer shadow-2xs border border-border-warm transition-colors"
                    aria-label="Sort combo offers"
                  >
                    {sortOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[16px] text-muted-olive pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            {/* Floating Sticky Filter Pill on Mobile */}
            {showScrollFilter && (
              <div className="lg:hidden fixed top-[98px] sm:top-[106px] left-3 sm:left-4 z-40 animate-fade-in pointer-events-auto">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="relative inline-flex items-center justify-center w-8.5 h-8.5 rounded-full bg-[#F4F9F6]/95 backdrop-blur-md text-[#18392B] shadow-md hover:bg-[#EAF3EC] transition-all cursor-pointer active:scale-95 border border-[#DCE8DE]"
                  aria-label="Open filter drawer"
                  title="Filters"
                >
                  <span className="material-symbols-outlined text-[18px] text-emerald-800">tune</span>
                  {totalActiveFilters > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#18392B] text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                      {totalActiveFilters}
                    </span>
                  )}
                </button>
              </div>
            )}

            {/* Active Filter Chips */}
            {(bundleFilter !== "all" || priceRange !== "all" || inStockOnly) && (
              <div className="flex items-center gap-1.5 flex-wrap pb-1">
                <span className="text-[10px] font-bold text-muted-olive mr-0.5 uppercase tracking-wider">
                  Active:
                </span>

                {bundleFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setBundleFilter("all")}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10.5px] font-bold hover:bg-primary/20 transition-colors cursor-pointer"
                    title="Remove bundle filter"
                  >
                    <span>Category: {bundleCategories.find((b) => b.value === bundleFilter)?.label}</span>
                    <span className="material-symbols-outlined text-[13px]">close</span>
                  </button>
                )}

                {priceRange !== "all" && (
                  <button
                    type="button"
                    onClick={() => setPriceRange("all")}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-800 text-[10.5px] font-bold hover:bg-amber-500/20 transition-colors cursor-pointer"
                    title="Clear Price filter"
                  >
                    <span>
                      Price: {priceOptions.find((p) => p.value === priceRange)?.label || priceRange}
                    </span>
                    <span className="material-symbols-outlined text-[13px]">close</span>
                  </button>
                )}

                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-leaf/10 text-success-leaf text-[10.5px] font-bold hover:bg-success-leaf/20 transition-colors cursor-pointer"
                    title="Clear In-Stock filter"
                  >
                    <span>In Stock Only</span>
                    <span className="material-symbols-outlined text-[13px]">close</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[10.5px] font-bold text-secondary hover:underline ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Products Grid or Empty State */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-[48px] text-muted-olive">
                  search_off
                </span>
                <h3 className="font-headline-sm text-base font-bold text-primary">
                  No products found
                </h3>
                <p className="text-xs text-muted-olive max-w-md">
                  No combo sets match your selected filters. Please adjust or reset.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl bg-surface-subtle text-primary text-xs font-bold hover:bg-surface-container transition-colors border border-border-warm cursor-pointer mt-1"
                >
                  Explore All Combo Sets
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-2 sm:gap-2.5 md:gap-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile/Tablet Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-[100] overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileFilterOpen(false)}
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
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="p-1.5 rounded-lg text-muted-olive hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[22px]">close</span>
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                {/* Sort Order */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                    Sort Order
                  </span>
                  <div className="grid grid-cols-1 gap-1">
                    {sortOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSortBy(opt.value)}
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

                {/* Bundle Categories */}
                <div className="space-y-2 pt-2 border-t border-border-warm">
                  <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                    Bundle Categories
                  </span>
                  <div className="space-y-1">
                    {bundleCategories.map((bundle) => {
                      const isSelected = bundleFilter === bundle.value;
                      return (
                        <button
                          key={bundle.value}
                          type="button"
                          onClick={() => setBundleFilter(bundle.value)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-primary text-on-primary shadow-xs font-bold"
                              : "bg-surface-subtle hover:bg-surface-container text-on-surface"
                          }`}
                        >
                          <span className="truncate">{bundle.label}</span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-surface-container text-muted-olive"
                            }`}
                          >
                            {bundle.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Price Range */}
                <div className="space-y-2 pt-2 border-t border-border-warm">
                  <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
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
                              ? "bg-primary/10 text-primary font-bold border border-primary/20"
                              : "hover:bg-surface-container text-on-surface"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isSelected && (
                            <span className="material-symbols-outlined text-primary text-[16px]">
                              check
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* In Stock Only */}
                <div className="pt-2 border-t border-border-warm">
                  <label className="flex items-center justify-between cursor-pointer py-1">
                    <span className="text-xs font-semibold text-on-surface">In Stock Only</span>
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary border-border-warm cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="p-4 bg-surface-subtle border-t border-border-warm flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  disabled={totalActiveFilters === 0 && sortBy === "default"}
                  className="flex-1 py-2.5 rounded-xl border border-border-warm text-xs font-bold text-on-surface hover:bg-surface-container disabled:opacity-50 transition-colors cursor-pointer"
                >
                  Reset All
                </button>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-success-leaf text-on-primary text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  Show ({filteredProducts.length}) Items
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
