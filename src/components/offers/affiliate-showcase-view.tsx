"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AffiliateProduct } from "@/data/affiliate-products";
import { ProductCard } from "@/components/product/product-card";
import { formatPrice } from "@/lib/utils";

interface AffiliateShowcaseViewProps {
  products: AffiliateProduct[];
}

export function AffiliateShowcaseView({ products }: AffiliateShowcaseViewProps) {
  const [selectedPartner, setSelectedPartner] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("default");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [activeModalProduct, setActiveModalProduct] = useState<AffiliateProduct | null>(null);

  // Scroll detection for showing floating filter button when scrolling on mobile (< lg)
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

  // Lock body scroll when mobile filter drawer is open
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

  // Partner stores list with accurate counts
  const partnerListWithCounts = useMemo(() => {
    const partners = Array.from(new Set(products.map((p) => p.affiliatePartner)));
    return partners.map((partner) => ({
      name: partner,
      count: products.filter((p) => p.affiliatePartner === partner).length,
    }));
  }, [products]);

  // Price range options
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
  ];

  // Active filter count calculation
  const totalActiveFilters = useMemo(() => {
    let count = 0;
    if (selectedPartner !== "all") count += 1;
    if (priceRange !== "all") count += 1;
    return count;
  }, [selectedPartner, priceRange]);

  const handleResetFilters = () => {
    setSelectedPartner("all");
    setPriceRange("all");
    setSortBy("default");
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Partner filter
    if (selectedPartner !== "all") {
      list = list.filter((p) => p.affiliatePartner === selectedPartner);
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
    } else if (sortBy === "popular") {
      list.sort((a, b) => b.rating - a.rating || (b.reviewCount || 0) - (a.reviewCount || 0));
    }

    return list;
  }, [products, selectedPartner, priceRange, sortBy]);

  const pageTitle = selectedPartner === "all" ? "Affiliate Items" : `${selectedPartner} Items`;

  return (
    <div className="w-full bg-surface min-h-screen pb-20">
      {/* Category Hero & Breadcrumbs Header (Matches /shop header) */}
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
                onClick={() => setSelectedPartner("all")}
                className={`hover:text-primary transition-colors cursor-pointer ${
                  selectedPartner === "all" ? "text-primary font-semibold" : "text-muted-olive"
                }`}
              >
                Affiliate Items
              </button>
              {selectedPartner !== "all" && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-primary font-semibold truncate max-w-[150px] sm:max-w-none">
                    {selectedPartner}
                  </span>
                </>
              )}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h1 className="font-headline-lg text-base sm:text-xl md:text-2xl font-bold text-primary tracking-tight leading-tight">
                {pageTitle}
              </h1>
            </div>
            <p className="font-body-sm text-[10.5px] sm:text-xs text-on-surface-variant mt-0.5 line-clamp-1 sm:line-clamp-none">
              Curated daily essentials from verified partner stores (Amazon Global, Daraz Mall, and Artisan Partners).
            </p>
          </div>
        </div>
      </section>

      {/* Main Catalog Section: Left Sidebar (Desktop) + Product Grid */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-3.5 sm:py-5">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start">
          {/* Desktop Left Sidebar: Always open on large screens (lg+) */}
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

                {/* Partner Stores Filter Block */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                      Partner Stores
                    </span>
                    {selectedPartner !== "all" && (
                      <span className="text-[10px] text-primary font-bold">1 active</span>
                    )}
                  </div>

                  <div className="space-y-1">
                    {/* All Partner Stores */}
                    <button
                      type="button"
                      onClick={() => setSelectedPartner("all")}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        selectedPartner === "all"
                          ? "bg-primary text-on-primary shadow-xs font-bold"
                          : "bg-surface-subtle/70 hover:bg-surface-container text-on-surface"
                      }`}
                    >
                      <span>All Partner Stores</span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full ${
                          selectedPartner === "all"
                            ? "bg-white/20 text-white"
                            : "bg-surface-container text-muted-olive"
                        }`}
                      >
                        {products.length}
                      </span>
                    </button>

                    {/* Individual Partners */}
                    {partnerListWithCounts.map((partner) => {
                      const isSelected = selectedPartner === partner.name;
                      return (
                        <button
                          key={partner.name}
                          type="button"
                          onClick={() => setSelectedPartner(partner.name)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-primary text-on-primary shadow-xs font-bold"
                              : "bg-surface-subtle/70 hover:bg-surface-container text-on-surface"
                          }`}
                        >
                          <span className="truncate">{partner.name}</span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-surface-container text-muted-olive"
                            }`}
                          >
                            {partner.count}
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
              </aside>
            </div>
          </aside>

          {/* Right Area: Controls Bar (Filter + Sort) + Product Grid */}
          <div className="flex-1 min-w-0 w-full space-y-3 sm:space-y-4">
            {/* Top Controls Row: Filters on Left (Mobile/Tablet < lg) + Sort Dropdown on Right */}
            <div className="flex items-center justify-between gap-3 w-full pb-1">
              {/* Left: Mobile/Tablet Filters Button in Top Row (Icon only) */}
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

              {/* Right: In-Page Sort Dropdown (Visible on all devices, perfectly aligned) */}
              <div className="flex items-center gap-2 shrink-0 ml-auto">
                <span className="text-xs font-medium text-muted-olive">Sort by:</span>
                <div className="relative min-w-[125px] sm:min-w-[145px]">
                  <select
                    id="sortAffiliateProducts"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none bg-surface-card hover:bg-surface-container pl-3 pr-8 py-1.5 rounded-lg font-label-md text-xs font-semibold text-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer shadow-2xs border border-border-warm transition-colors"
                    aria-label="Sort affiliate products"
                  >
                    <option value="default">Default</option>
                    <option value="popular">Popularity</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[16px] text-muted-olive pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            {/* Floating Sticky Filter Pill on Mobile/Tablet (< lg) when scrolled down */}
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
            {(selectedPartner !== "all" || priceRange !== "all") && (
              <div className="flex items-center gap-1.5 flex-wrap pb-1">
                <span className="text-[10px] font-bold text-muted-olive mr-0.5 uppercase tracking-wider">
                  Active:
                </span>

                {selectedPartner !== "all" && (
                  <button
                    type="button"
                    onClick={() => setSelectedPartner("all")}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10.5px] font-bold hover:bg-primary/20 transition-colors cursor-pointer"
                    title={`Remove ${selectedPartner}`}
                  >
                    <span>Store: {selectedPartner}</span>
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
                      Price:{" "}
                      {priceOptions.find((p) => p.value === priceRange)?.label || priceRange}
                    </span>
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
                  No affiliate products match your selected store or filter criteria. Please adjust or reset.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl bg-surface-subtle text-primary text-xs font-bold hover:bg-surface-container transition-colors border border-border-warm cursor-pointer mt-1"
                >
                  Explore All Items
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-2 sm:gap-2.5 md:gap-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onCardClick={(prod) => setActiveModalProduct(prod as AffiliateProduct)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile/Tablet Filter Drawer (< lg) */}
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

                {/* Partner Stores */}
                <div className="space-y-2 pt-2 border-t border-border-warm">
                  <span className="text-xs font-bold text-muted-olive uppercase tracking-wider block">
                    Partner Stores
                  </span>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setSelectedPartner("all")}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        selectedPartner === "all"
                          ? "bg-primary text-on-primary shadow-xs font-bold"
                          : "bg-surface-subtle hover:bg-surface-container text-on-surface"
                      }`}
                    >
                      <span>All Partner Stores</span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full ${
                          selectedPartner === "all"
                            ? "bg-white/20 text-white"
                            : "bg-surface-container text-muted-olive"
                        }`}
                      >
                        {products.length}
                      </span>
                    </button>

                    {partnerListWithCounts.map((partner) => {
                      const isSelected = selectedPartner === partner.name;
                      return (
                        <button
                          key={partner.name}
                          type="button"
                          onClick={() => setSelectedPartner(partner.name)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-primary text-on-primary shadow-xs font-bold"
                              : "bg-surface-subtle hover:bg-surface-container text-on-surface"
                          }`}
                        >
                          <span className="truncate">{partner.name}</span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-surface-container text-muted-olive"
                            }`}
                          >
                            {partner.count}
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

      {/* Small Quick-Details Pop-up Modal */}
      {activeModalProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setActiveModalProduct(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl relative border border-border-warm"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setActiveModalProduct(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-700 transition-colors cursor-pointer z-10"
              aria-label="Close pop-up"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>

            {/* Partner & Category Header */}
            <div className="flex items-center gap-2 mb-2 pr-8">
              <span className="px-2 py-0.5 rounded-md bg-charcoal-deep text-white text-[10px] font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px] text-bamboo-tan">storefront</span>
                <span>{activeModalProduct.affiliatePartner}</span>
              </span>
              <span className="text-[10px] text-success-leaf font-bold uppercase tracking-wider truncate">
                {activeModalProduct.categoryName}
              </span>
            </div>

            {/* Product Image */}
            <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-surface-subtle mb-4 border border-border-warm/80">
              {activeModalProduct.images && activeModalProduct.images[0] && (
                <Image
                  src={activeModalProduct.images[0].url}
                  alt={activeModalProduct.name}
                  fill
                  className="object-cover"
                />
              )}
              {activeModalProduct.discountBadge && (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[10px] font-bold shadow-xs">
                  {activeModalProduct.discountBadge}
                </span>
              )}
            </div>

            {/* Product Title */}
            <h3 className="text-sm sm:text-base font-bold text-primary mb-1.5 leading-snug">
              {activeModalProduct.name}
            </h3>

            {/* Rating */}
            <div className="flex items-center gap-1 text-xs text-neutral-600 mb-3">
              <div className="flex items-center text-bamboo-tan">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined text-[13px]"
                    style={{
                      fontVariationSettings:
                        i < Math.floor(activeModalProduct.rating) ? "'FILL' 1" : "'FILL' 0",
                    }}
                  >
                    star
                  </span>
                ))}
              </div>
              <span className="font-bold text-primary">{activeModalProduct.rating}</span>
              <span className="text-muted-olive text-[11px]">({activeModalProduct.reviewCount || 100}+ reviews)</span>
            </div>

            {/* Price Row */}
            <div className="flex items-baseline gap-2 py-2 border-y border-border-warm mb-3">
              <span className="text-xs text-neutral-500 font-medium">Price:</span>
              <span className="text-lg font-bold text-primary">{formatPrice(activeModalProduct.price)}</span>
              {activeModalProduct.compareAtPrice && (
                <span className="text-xs text-neutral-400 line-through">
                  {formatPrice(activeModalProduct.compareAtPrice)}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-xs text-neutral-600 leading-relaxed mb-3">
              {activeModalProduct.shortDescription || activeModalProduct.description}
            </p>

            {/* Feature Highlights */}
            {activeModalProduct.features && activeModalProduct.features.length > 0 && (
              <div className="space-y-1 mb-5 bg-surface-cream/50 p-3 rounded-xl border border-border-warm/60">
                {activeModalProduct.features.slice(0, 3).map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-[11px] text-neutral-700">
                    <span className="text-success-leaf font-bold">✓</span>
                    <span className="truncate">{feat}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveModalProduct(null)}
                className="py-2.5 px-4 rounded-xl border border-border-warm text-neutral-600 hover:bg-neutral-100 text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
              <a
                href={activeModalProduct.affiliateUrl || "#"}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex-1 py-2.5 px-4 rounded-xl bg-primary hover:bg-success-leaf text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <span>Buy Now</span>
                <span className="material-symbols-outlined text-[14px]">open_in_new</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
