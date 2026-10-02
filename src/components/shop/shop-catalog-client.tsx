"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { ProductCard } from "@/components/product/product-card";
import { formatPrice } from "@/lib/utils";
import { useLanguage } from "@/context/language-context";

export function ShopCatalogClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";
  const { isEn, language } = useLanguage();

  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [inStockOnly, setInStockOnly] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState<string>("default");
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [selectedVariety, setSelectedVariety] = useState<string>("all");

  const filterChips = [
    { label: isEn ? "All Products" : "সকল পণ্য", value: "all", icon: "apps" },
    { label: isEn ? "Baby Care" : "বেবি কেয়ার", value: "baby-care", icon: "child_care" },
    { label: isEn ? "Drinkware" : "ড্রিঙ্কওয়্যার", value: "drinkware", icon: "water_bottle" },
    { label: isEn ? "Trending Finds" : "ট্রেন্ডিং গ্যাজেট", value: "trending", icon: "trending_up" },
    { label: isEn ? "Lifestyle & Decor" : "লাইফস্টাইল ডেকর", value: "lifestyle", icon: "home" },
  ];

  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Search query filter
    if (initialSearch) {
      const q = initialSearch.toLowerCase();
      result = result.filter(
        (p) =>
          p.nameBn.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (activeCategory !== "all") {
      result = result.filter((p) => p.categorySlug === activeCategory);
    }

    // In stock filter
    if (inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    // Price range filter
    result = result.filter((p) => p.price <= maxPrice);

    // Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "popular") {
      result.sort((a, b) => b.reviewCount - a.reviewCount);
    } else if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [
    initialProducts,
    initialSearch,
    activeCategory,
    inStockOnly,
    maxPrice,
    sortBy,
  ]);

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Urgency Highlight Banner */}
      <section className="w-full bg-secondary-fixed text-on-secondary-fixed py-2.5 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-center md:text-left text-xs sm:text-sm">
          <div className="flex items-center gap-2 mx-auto md:mx-0 font-semibold">
            <span className="material-symbols-outlined text-secondary text-[20px]">
              local_fire_department
            </span>
            <span>
              {isEn
                ? "Limited Time Offer: Free delivery on pre-payment across Bangladesh!"
                : "লিমিটেড টাইম অফার: প্রি-পেমেন্ট অর্ডারে সারা দেশে ফ্রি ডেলিভারি!"}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-3 mx-auto md:mx-0">
            <span className="bg-surface-card px-2.5 py-0.5 rounded-full font-bold text-secondary shadow-sm">
              {isEn ? "FREE DELIVERY" : "ফ্রি ডেলিভারি"}
            </span>
            <span className="opacity-80">
              | {isEn ? "100% Safe & Tested Essentials" : "শতভাগ নিরাপদ ও পরীক্ষিত পণ্য"}
            </span>
          </div>
        </div>
      </section>

      {/* Breadcrumb & Header Section */}
      <section className="w-full bg-surface-subtle py-6 px-4 sm:px-6 border-b border-border-warm/60">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs text-muted-olive mb-1"
            >
              <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">home</span>
                <span>{isEn ? "Home" : "হোম"}</span>
              </Link>
              <span className="opacity-40">/</span>
              <span className="text-primary font-semibold">{isEn ? "Shop" : "শপ"}</span>
              {initialSearch && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-muted-olive">
                    {isEn ? `Search results for "${initialSearch}"` : `"${initialSearch}" অনুসন্ধানের ফলাফল`}
                  </span>
                </>
              )}
            </nav>
            <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight">
              {isEn ? "All Products & Catalog (Shop All)" : "আমাদের সকল পণ্য সংকলন (Shop All)"}
            </h1>
            <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant mt-1">
              {isEn
                ? "Thoughtfully curated baby feeding essentials, hydration gear, and lifestyle products."
                : "বাচ্চাদের নিরাপদ ফিডিং সেট, প্রিমিয়াম বোতল ও দৈনন্দিন লাইফস্টাইল সমাধান।"}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <div className="px-3.5 py-1.5 rounded-full bg-surface-container font-label-sm text-xs font-semibold text-on-surface flex items-center gap-1.5 shadow-sm border border-border-warm">
              <span className="w-2 h-2 rounded-full bg-success-leaf animate-pulse" />
              <span>
                {isEn ? `Showing ${filteredProducts.length} items` : `দেখাচ্ছে মোট ${filteredProducts.length}টি পণ্য`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Sorting Sticky Toolbar */}
      <section className="w-full bg-surface-card sticky top-20 z-30 shadow-[0_4px_20px_-4px_rgba(27,67,50,0.06)] py-3 px-4 sm:px-6 border-b border-border-warm">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Horizontal Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {filterChips.map((chip) => {
              const isActive = activeCategory === chip.value;
              return (
                <button
                  key={chip.value}
                  onClick={() => setActiveCategory(chip.value)}
                  className={`px-4 py-2 rounded-full font-label-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    isActive
                      ? "bg-primary text-on-primary shadow-sm"
                      : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {chip.icon}
                  </span>
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          {/* Controls: Stock Toggle & Sort Dropdown */}
          <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
            {/* In-Stock Toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div className="relative">
                <input
                  type="checkbox"
                  id="stockToggle"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-surface-container-highest peer-checked:bg-primary-container rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-card after:rounded-full after:h-4 after:w-4 after:transition-all shadow-inner" />
              </div>
              <span className="font-label-md text-xs sm:text-sm text-on-surface-variant font-medium whitespace-nowrap">
                {isEn ? "In Stock Only" : "স্টকে আছে এমন পণ্য"}
              </span>
            </label>

            {/* Sorting Select */}
            <div className="relative min-w-[170px]">
              <select
                id="sortProducts"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full appearance-none bg-surface-container px-3.5 py-2 pr-8 rounded-lg font-label-md text-xs sm:text-sm font-medium text-on-surface focus:outline-none focus:bg-surface-container-high cursor-pointer shadow-sm border border-border-warm"
              >
                <option value="default">{isEn ? "Default Sorting" : "ডিফল্ট বাছাই"}</option>
                <option value="popular">{isEn ? "Popularity" : "জনপ্রিয়তা অনুসারে"}</option>
                <option value="price-asc">{isEn ? "Price: Low to High" : "দাম: কম থেকে বেশি"}</option>
                <option value="price-desc">{isEn ? "Price: High to Low" : "দাম: বেশি থেকে কম"}</option>
                <option value="newest">{isEn ? "New Arrivals" : "নতুন সংকলন"}</option>
              </select>
              <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px] text-muted-olive pointer-events-none">
                expand_more
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Shop Layout: Sidebar Filters + Catalog Grid */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar Filters (lg:col-span-3) */}
          <aside className="w-full lg:col-span-3 space-y-6">
            {/* Filter 1: Categories */}
            <div className="bg-surface-card p-4 sm:p-5 rounded-2xl border border-border-warm shadow-sm">
              <div className="flex items-center justify-between pb-3 mb-3 bg-surface-subtle p-2.5 rounded-xl">
                <h3 className="font-headline-sm text-sm font-bold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-bamboo-tan">
                    category
                  </span>
                  <span>{isEn ? "Categories" : "ক্যাটাগরি ফিল্টার"}</span>
                </h3>
                <span className="text-xs text-muted-olive">
                  {isEn ? `All (${categories.length})` : `সকল (${categories.length})`}
                </span>
              </div>
              <ul className="space-y-1.5">
                <li>
                  <button
                    onClick={() => setActiveCategory("all")}
                    className={`w-full flex items-center justify-between text-left py-2 px-3 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                      activeCategory === "all"
                        ? "bg-primary text-on-primary font-bold shadow-sm"
                        : "text-on-surface hover:bg-surface-container"
                    }`}
                  >
                    <span>{isEn ? "All Products" : "সকল পণ্য"}</span>
                    <span className="text-xs opacity-75">{initialProducts.length}</span>
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => setActiveCategory(cat.slug)}
                      className={`w-full flex items-center justify-between text-left py-2 px-3 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                        activeCategory === cat.slug
                          ? "bg-primary text-on-primary font-bold shadow-sm"
                          : "text-on-surface hover:bg-surface-container"
                      }`}
                    >
                      <span>{isEn ? cat.name : cat.nameBn}</span>
                      <span className="text-xs opacity-75">{cat.itemCount}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Filter 2: Price Range Slider */}
            <div className="bg-surface-card p-4 sm:p-5 rounded-2xl border border-border-warm shadow-sm">
              <h3 className="font-headline-sm text-sm font-bold text-primary mb-3 flex items-center justify-between">
                <span>{isEn ? "Max Budget Filter" : "সর্বোচ্চ বাজেট ফিল্টার"}</span>
                <span className="text-xs text-secondary font-bold">BDT (৳)</span>
              </h3>
              <div className="space-y-3">
                <input
                  type="range"
                  id="priceRange"
                  min="300"
                  max="5000"
                  step="100"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full h-1.5 bg-surface-container rounded-lg appearance-none cursor-pointer accent-primary-container"
                />
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded bg-surface-subtle font-semibold text-primary">
                    {formatPrice(300, { locale: language })}
                  </span>
                  <span className="text-muted-olive">{isEn ? "to" : "থেকে"}</span>
                  <span className="px-2.5 py-1 rounded bg-surface-subtle font-semibold text-primary">
                    {formatPrice(maxPrice, { locale: language })}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Product Grid (lg:col-span-9) */}
          <main className="w-full lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-[48px] text-muted-olive">
                  search_off
                </span>
                <h3 className="font-headline-sm text-lg font-bold text-primary">
                  {isEn ? "No products found" : "কোনো পণ্য পাওয়া যায়নি"}
                </h3>
                <p className="text-sm text-muted-olive max-w-md">
                  {isEn
                    ? "No products match your selected filters. Please adjust or reset filters."
                    : "আপনার নির্বাচিত ফিল্টারে কোনো পণ্য পাওয়া যায়নি। অনুগ্রহ করে ফিল্টার পরিবর্তন বা রিসেট করুন।"}
                </p>
                <button
                  onClick={() => {
                    setActiveCategory("all");
                    setMaxPrice(5000);
                    setSelectedVariety("all");
                    setInStockOnly(false);
                  }}
                  className="mt-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-success-leaf transition-colors"
                >
                  {isEn ? "Reset All Filters" : "সকল ফিল্টার রিসেট করুন"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </main>
        </div>
      </section>
    </div>
  );
}
