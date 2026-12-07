"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { SlidersHorizontal, Star, Check, X, ArrowUpDown, Award } from "lucide-react";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";

interface BestSellersViewProps {
  products: Product[];
}

export function BestSellersView({ products }: BestSellersViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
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

  // Base list of best-seller eligible products
  const baseBestSellers = useMemo(() => {
    const list = products.filter(
      (p) => p.isBestSeller || (p.rating >= 4.8 && (p.reviewCount || 0) >= 8) || p.isFeatured
    );
    return list.length > 0 ? list : products.slice(0, 16);
  }, [products]);

  const bestSellerCategories = [
    { label: "All Best Sellers", value: "all", count: baseBestSellers.length },
    {
      label: "Smart Gadgets",
      value: "smart-gadgets",
      count: baseBestSellers.filter((p) => p.categorySlug === "smart-gadgets" || p.categorySlug === "trending").length,
    },
    {
      label: "Audio & Charging",
      value: "audio-power",
      count: baseBestSellers.filter((p) => p.categorySlug === "audio-power" || p.categorySlug === "drinkware").length,
    },
    {
      label: "Ambient Home Decor",
      value: "ambient-decor",
      count: baseBestSellers.filter(
        (p) => p.categorySlug === "ambient-decor" || p.categorySlug === "smart-living" || p.categorySlug === "baby-care"
      ).length,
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
    { label: "Top Customer Rating", value: "rating-desc" },
    { label: "Price: Low to High", value: "price-asc" },
    { label: "Price: High to Low", value: "price-desc" },
    { label: "Biggest Discount", value: "discount-desc" },
  ];

  const totalActiveFilters = useMemo(() => {
    let count = 0;
    if (categoryFilter !== "all") count += 1;
    if (priceRange !== "all") count += 1;
    if (inStockOnly) count += 1;
    return count;
  }, [categoryFilter, priceRange, inStockOnly]);

  const handleResetFilters = () => {
    setCategoryFilter("all");
    setPriceRange("all");
    setInStockOnly(false);
    setSortBy("default");
  };

  const filteredProducts = useMemo(() => {
    let list = [...baseBestSellers];

    // Category filter
    if (categoryFilter !== "all") {
      if (categoryFilter === "smart-gadgets") {
        list = list.filter((p) => p.categorySlug === "smart-gadgets" || p.categorySlug === "trending");
      } else if (categoryFilter === "audio-power") {
        list = list.filter((p) => p.categorySlug === "audio-power" || p.categorySlug === "drinkware");
      } else if (categoryFilter === "ambient-decor") {
        list = list.filter(
          (p) => p.categorySlug === "ambient-decor" || p.categorySlug === "smart-living" || p.categorySlug === "baby-care"
        );
      } else {
        list = list.filter((p) => p.categorySlug === categoryFilter);
      }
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
    } else if (sortBy === "rating-desc") {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0));
    } else if (sortBy === "discount-desc") {
      list.sort((a, b) => {
        const discA = a.compareAtPrice ? a.compareAtPrice - a.price : 0;
        const discB = b.compareAtPrice ? b.compareAtPrice - b.price : 0;
        return discB - discA;
      });
    }

    return list;
  }, [baseBestSellers, categoryFilter, inStockOnly, priceRange, sortBy]);

  return (
    <div className="w-full bg-surface min-h-screen pb-20">
      {/* Category Hero & Breadcrumbs Header */}
      <section className="w-full bg-surface-card py-4 sm:py-5 border-b border-border-warm">
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex flex-col gap-1.5">
            {/* Breadcrumb Line */}
            <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-xs text-muted-olive font-medium">
              <Link href="/" className="hover:text-secondary transition-colors">
                Home
              </Link>
              <span className="opacity-40">/</span>
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                className={`hover:text-secondary transition-colors cursor-pointer ${
                  categoryFilter === "all" ? "text-primary font-bold" : "text-muted-olive"
                }`}
              >
                Best Sellers
              </button>
              {categoryFilter !== "all" && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-primary font-bold truncate max-w-[150px] sm:max-w-none">
                    {bestSellerCategories.find((b) => b.value === categoryFilter)?.label}
                  </span>
                </>
              )}
            </nav>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap pt-0.5">
              <div className="flex items-center gap-2.5">
                <Award className="w-6 h-6 text-secondary" />
                <h1 className="text-xl sm:text-2xl font-bold text-primary tracking-tight">
                  Best Selling Devices & Accents
                </h1>
              </div>

              {/* Rating Badge */}
              <div className="flex items-center gap-1.5 px-3 py-1 bg-surface-subtle rounded-full border border-border-warm text-xs font-bold text-primary">
                <Star className="w-4 h-4 text-secondary fill-secondary" />
                <span>4.8+ Average Customer Rating</span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-muted-olive mt-0.5">
              Top trending electronics, smart accessories, and premium desktop decor loved by thousands of verified shoppers.
            </p>
          </div>
        </div>
      </section>

      {/* Main Catalog Section: Left Sidebar (Desktop) + Product Grid */}
      <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-4 sm:py-6">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block w-60 xl:w-64 shrink-0 sticky top-36">
            <div className="bg-surface-card p-4 rounded-2xl border border-border-warm shadow-xs">
              <aside className="flex flex-col gap-4">
                {/* Header & Reset Button */}
                <div className="flex items-center justify-between pb-3 border-b border-border-warm">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4.5 h-4.5 text-secondary" />
                    <h3 className="text-sm font-bold text-primary">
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
                      onClick={handleResetFilters}
                      className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                    >
                      Reset All
                    </button>
                  )}
                </div>

                {/* Categories Filter */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-muted-olive uppercase tracking-wider block">
                    Categories
                  </span>

                  <div className="space-y-1">
                    {bestSellerCategories.map((cat) => {
                      const isSelected = categoryFilter === cat.value;
                      return (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => setCategoryFilter(cat.value)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-primary text-white shadow-xs font-bold"
                              : "bg-surface-subtle hover:bg-surface-card text-on-surface"
                          }`}
                        >
                          <span className="truncate">{cat.label}</span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-border-warm text-muted-olive"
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
                <div className="space-y-2 pt-2 border-t border-border-warm">
                  <span className="text-[11px] font-bold text-muted-olive uppercase tracking-wider block">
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
                              ? "bg-surface-subtle text-primary font-bold border border-secondary/40"
                              : "hover:bg-surface-subtle text-on-surface"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-secondary" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* In Stock Filter */}
                <div className="pt-2 border-t border-border-warm">
                  <label className="flex items-center justify-between cursor-pointer py-1">
                    <span className="text-xs font-semibold text-primary">In Stock Only</span>
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 rounded text-secondary focus:ring-secondary border-border-warm cursor-pointer accent-amber-600"
                    />
                  </label>
                </div>
              </aside>
            </div>
          </aside>

          {/* Right Area: Controls Bar (Filter + Sort) + Product Grid */}
          <div className="flex-1 min-w-0 w-full space-y-3 sm:space-y-4">
            {/* Top Controls Row */}
            <div className="flex items-center justify-between gap-3 w-full bg-surface-card p-3 rounded-2xl border border-border-warm shadow-xs">
              {/* Left: Mobile Filter Button & Item Count */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-subtle text-primary hover:bg-surface-card transition-all cursor-pointer font-bold text-xs border border-border-warm"
                  aria-label="Open filter drawer"
                >
                  <SlidersHorizontal className="w-4 h-4 text-secondary" />
                  <span>Filters</span>
                  {totalActiveFilters > 0 && (
                    <span className="w-4 h-4 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center">
                      {totalActiveFilters}
                    </span>
                  )}
                </button>

                <span className="text-xs font-semibold text-muted-olive">
                  Showing <strong className="text-primary">{filteredProducts.length}</strong> items
                </span>
              </div>

              {/* Right: Sort Order Select */}
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-muted-olive hidden sm:inline" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="bg-surface-subtle border border-border-warm rounded-xl px-2.5 py-1.5 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary cursor-pointer"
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
              <div className="bg-surface-card rounded-2xl border border-border-warm p-8 text-center flex flex-col items-center justify-center">
                <Star className="w-10 h-10 text-muted-olive mb-2" />
                <h3 className="text-base font-bold text-primary">No Best Sellers Found</h3>
                <p className="text-xs text-muted-olive mt-1 max-w-sm">
                  Try adjusting your active filters or clear them to see all popular devices.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 px-4 py-2 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary-container transition-colors cursor-pointer"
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
          <div className="relative ml-auto w-[290px] sm:w-[320px] h-full bg-surface-card shadow-2xl z-10 flex flex-col justify-between p-4 overflow-y-auto border-l border-border-warm">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-border-warm">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-secondary" />
                  <h3 className="text-sm font-bold text-primary">Filter Products</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 rounded-full text-muted-olive hover:text-primary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Categories */}
              <div className="mt-4 space-y-2">
                <span className="text-[11px] font-bold text-muted-olive uppercase tracking-wider block">
                  Categories
                </span>
                <div className="space-y-1">
                  {bestSellerCategories.map((cat) => {
                    const isSelected = categoryFilter === cat.value;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => {
                          setCategoryFilter(cat.value);
                          setIsMobileFilterOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${
                          isSelected
                            ? "bg-primary text-white font-bold"
                            : "bg-surface-subtle text-on-surface"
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
              <div className="mt-4 space-y-2 pt-3 border-t border-border-warm">
                <span className="text-[11px] font-bold text-muted-olive uppercase tracking-wider block">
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
                          ? "bg-surface-subtle text-primary font-bold border border-secondary/40"
                          : "bg-surface-subtle text-on-surface"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {priceRange === opt.value && <Check className="w-3.5 h-3.5 text-secondary" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border-warm flex gap-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex-1 py-2.5 rounded-xl bg-surface-subtle text-primary font-bold text-xs"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary-container"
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
