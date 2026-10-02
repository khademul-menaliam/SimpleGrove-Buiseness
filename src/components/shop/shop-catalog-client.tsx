"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { ProductCard } from "@/components/product/product-card";
import { useLanguage } from "@/context/language-context";

export function ShopCatalogClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "all";
  const { isEn, language } = useLanguage();

  const [searchQuery, setSearchQuery] = useState<string>(urlSearch);
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>("default");

  // Keep search query state in sync whenever URL param changes (e.g. from navbar search)
  useEffect(() => {
    setSearchQuery(urlSearch);
  }, [urlSearch]);

  // Keep category in sync if URL param changes
  useEffect(() => {
    if (initialCategory) {
      setActiveCategory(initialCategory);
    }
  }, [initialCategory]);

  const filterChips = [
    { label: isEn ? "All Products" : "সকল পণ্য", value: "all", icon: "apps" },
    { label: isEn ? "Baby Care" : "বেবি কেয়ার", value: "baby-care", icon: "child_care" },
    { label: isEn ? "Drinkware" : "ড্রিঙ্কওয়্যার", value: "drinkware", icon: "water_bottle" },
    { label: isEn ? "Trending Finds" : "ট্রেন্ডিং গ্যাজেট", value: "trending", icon: "trending_up" },
    { label: isEn ? "Lifestyle & Decor" : "লাইফস্টাইল ডেকর", value: "lifestyle", icon: "home" },
  ];

  const popularSearches = isEn
    ? ["Baby Feeding", "Smart Flask", "Baby Bowl", "Tumbler", "Silicone Spoon"]
    : ["বেবি ফিডিং বোল", "স্মার্ট ফ্লাস্ক", "ইনসুলেটেড বোতল", "টাম্বলার", "সিলিকন চামচ"];

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      // Clean up URL if empty
      const params = new URLSearchParams(searchParams.toString());
      params.delete("search");
      params.delete("q");
      const newUrl = params.toString() ? `/shop?${params.toString()}` : "/shop";
      router.replace(newUrl, { scroll: false });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    const params = new URLSearchParams(searchParams.toString());
    if (q) {
      params.set("search", q);
      params.delete("q");
    } else {
      params.delete("search");
      params.delete("q");
    }
    const newUrl = params.toString() ? `/shop?${params.toString()}` : "/shop";
    router.replace(newUrl, { scroll: false });
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.delete("q");
    const newUrl = params.toString() ? `/shop?${params.toString()}` : "/shop";
    router.replace(newUrl, { scroll: false });
  };

  const handlePopularSearch = (term: string) => {
    setSearchQuery(term);
    const params = new URLSearchParams(searchParams.toString());
    params.set("search", term);
    params.delete("q");
    router.replace(`/shop?${params.toString()}`, { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Search query filter (matches name, nameBn, SKU, category, and descriptions)
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.nameBn.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryNameBn.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
          (p.descriptionBn && p.descriptionBn.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q))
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
    searchQuery,
    activeCategory,
    inStockOnly,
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
              {searchQuery && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-muted-olive">
                    {isEn ? `Search: "${searchQuery}"` : `অনুসন্ধান: "${searchQuery}"`}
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

        {/* Integrated In-Shop Search & Quick Tags */}
        <div className="max-w-7xl mx-auto mt-5 pt-4 border-t border-border-warm/50 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <form
            onSubmit={handleSearchSubmit}
            className="relative flex-1 max-w-xl flex items-center"
          >
            <span className="material-symbols-outlined absolute left-3.5 text-muted-olive text-[20px] pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={
                isEn
                  ? "Search by product name, model SKU, or category..."
                  : "পণ্য, মডেল SKU অথবা ক্যাটাগরি খুঁজুন..."
              }
              className="w-full pl-10 pr-10 py-2.5 bg-surface-card rounded-xl border border-border-warm text-xs sm:text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label={isEn ? "Clear search" : "ক্লিয়ার করুন"}
                className="absolute right-3 text-muted-olive hover:text-on-surface p-1 rounded-full hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </form>

          {/* Quick Search Tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[11px] font-semibold text-muted-olive shrink-0">
              {isEn ? "Popular:" : "জনপ্রিয়:"}
            </span>
            {popularSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handlePopularSearch(term)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                  searchQuery.toLowerCase() === term.toLowerCase()
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-surface-card text-on-surface-variant hover:text-primary hover:bg-surface-container border-border-warm"
                }`}
              >
                {term}
              </button>
            ))}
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
            {/* In-Stock Toggle Button */}
            <button
              type="button"
              role="switch"
              id="stockToggle"
              aria-checked={inStockOnly}
              onClick={() => setInStockOnly((prev) => !prev)}
              className="flex items-center gap-2 cursor-pointer select-none py-1.5 px-3 rounded-lg hover:bg-surface-container transition-colors group"
            >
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
              <span className={`font-label-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                inStockOnly ? "text-primary font-bold" : "text-on-surface-variant"
              }`}>
                {isEn ? "In Stock Only" : "স্টকে আছে এমন পণ্য"}
              </span>
            </button>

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

        {/* Active Search & Filter Indicator */}
        {searchQuery && (
          <div className="max-w-7xl mx-auto mt-2.5 pt-2.5 border-t border-border-warm/60 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-muted-olive font-medium">
                {isEn ? "Active Search:" : "বর্তমান অনুসন্ধান:"}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-bold inline-flex items-center gap-1.5 border border-primary/20">
                <span>&ldquo;{searchQuery}&rdquo;</span>
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear active search"
                  className="hover:text-red-500 rounded-full p-0.5"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            </div>
            <button
              type="button"
              onClick={handleClearSearch}
              className="text-primary font-semibold hover:underline text-xs"
            >
              {isEn ? "Clear Search" : "অনুসন্ধান মুছুন"}
            </button>
          </div>
        )}
      </section>

      {/* Main Shop Layout: Full-width Catalog Grid */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[48px] text-muted-olive">
              search_off
            </span>
            <h3 className="font-headline-sm text-lg font-bold text-primary">
              {isEn ? "No products found" : "কোনো পণ্য পাওয়া যায়নি"}
            </h3>
            <p className="text-sm text-muted-olive max-w-md">
              {searchQuery
                ? isEn
                  ? `No products match "${searchQuery}". Try checking the spelling or use a different keyword.`
                  : `"${searchQuery}" এর সাথে মিলে এমন কোনো পণ্য পাওয়া যায়নি। অনুগ্রহ করে বানান পরিবর্তন বা রিসেট করুন।`
                : isEn
                ? "No products match your selected category or filters. Please adjust or reset."
                : "আপনার নির্বাচিত ক্যাটাগরিতে কোনো পণ্য পাওয়া যায়নি। অনুগ্রহ করে ফিল্টার পরিবর্তন বা রিসেট করুন।"}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              {searchQuery && (
                <button
                  onClick={handleClearSearch}
                  className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-success-leaf transition-colors shadow-sm"
                >
                  {isEn ? "Clear Search Query" : "অনুসন্ধান ক্লিয়ার করুন"}
                </button>
              )}
              <button
                onClick={() => {
                  setActiveCategory("all");
                  setInStockOnly(false);
                  handleClearSearch();
                }}
                className="px-5 py-2.5 rounded-lg bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors border border-border-warm"
              >
                {isEn ? "Reset All Filters" : "সকল ফিল্টার রিসেট করুন"}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
