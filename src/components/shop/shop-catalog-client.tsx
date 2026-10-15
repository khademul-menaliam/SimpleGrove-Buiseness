"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { ProductCard } from "@/components/product/product-card";
import { useLanguage } from "@/context/language-context";
import { ShopSearchAutocomplete } from "./shop-search-autocomplete";
import { ShopFilterSidebar } from "./shop-filter-sidebar";
import { ShopMobileFilterDrawer } from "./shop-mobile-filter-drawer";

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
  const { isEn } = useLanguage();

  const [searchQuery, setSearchQuery] = useState<string>(urlSearch);
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [priceRange, setPriceRange] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("default");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  // Sync URL helper
  const updateUrl = useCallback(
    (newSearch: string, newCategory: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (newSearch.trim()) {
        params.set("search", newSearch.trim());
        params.delete("q");
      } else {
        params.delete("search");
        params.delete("q");
      }

      if (newCategory && newCategory !== "all") {
        params.set("category", newCategory);
      } else {
        params.delete("category");
      }

      const queryString = params.toString();
      const newUrl = queryString ? `/shop?${queryString}` : "/shop";
      router.replace(newUrl, { scroll: false });
    },
    [router, searchParams]
  );

  const handleSearchSubmit = (val: string) => {
    setSearchQuery(val);
    setVisibleCount(12);
    updateUrl(val, activeCategory);
  };

  const handleSelectCategory = (catSlug: string) => {
    setActiveCategory(catSlug);
    setVisibleCount(12);
    updateUrl(searchQuery, catSlug);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setVisibleCount(12);
    updateUrl("", activeCategory);
  };

  const handleResetAllFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
    setInStockOnly(false);
    setPriceRange("all");
    setSortBy("default");
    setVisibleCount(12);
    router.replace("/shop", { scroll: false });
  };

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + 12);
      setIsLoadingMore(false);
    }, 150);
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Search query filter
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

    // Price range filter
    if (priceRange === "under-1000") {
      result = result.filter((p) => p.price < 1000);
    } else if (priceRange === "1000-2000") {
      result = result.filter((p) => p.price >= 1000 && p.price <= 2000);
    } else if (priceRange === "2000-plus") {
      result = result.filter((p) => p.price > 2000);
    }

    // Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "popular") {
      result.sort((a, b) => b.reviewCount - a.reviewCount);
    } else if (sortBy === "newest") {
      result.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return result;
  }, [initialProducts, searchQuery, activeCategory, inStockOnly, priceRange, sortBy]);

  // Count active filters (for badge)
  const totalActiveFilters = useMemo(() => {
    let count = 0;
    if (activeCategory !== "all") count += 1;
    if (inStockOnly) count += 1;
    if (priceRange !== "all") count += 1;
    if (searchQuery.trim()) count += 1;
    return count;
  }, [activeCategory, inStockOnly, priceRange, searchQuery]);

  const activeCategoryObj = categories.find((c) => c.slug === activeCategory);

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Highlight Banner */}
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

      {/* Breadcrumb, Header & Top Search Showcase */}
      <section className="w-full bg-surface-subtle py-6 px-4 sm:px-6 border-b border-border-warm/60">
        <div className="max-w-7xl mx-auto flex flex-col gap-5">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 text-xs text-muted-olive mb-1"
              >
                <Link
                  href="/"
                  className="hover:text-primary transition-colors flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">home</span>
                  <span>{isEn ? "Home" : "হোম"}</span>
                </Link>
                <span className="opacity-40">/</span>
                <span className="text-primary font-semibold">
                  {isEn ? "Shop" : "শপ"}
                </span>
                {activeCategory !== "all" && activeCategoryObj && (
                  <>
                    <span className="opacity-40">/</span>
                    <span className="text-muted-olive">
                      {isEn ? activeCategoryObj.name : activeCategoryObj.nameBn}
                    </span>
                  </>
                )}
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

            {/* Total items badge */}
            <div className="flex items-center gap-2 self-start md:self-auto">
              <div className="px-3.5 py-1.5 rounded-full bg-surface-card font-label-sm text-xs font-semibold text-on-surface flex items-center gap-1.5 shadow-xs border border-border-warm">
                <span className="w-2 h-2 rounded-full bg-success-leaf animate-pulse" />
                <span>
                  {isEn
                    ? `Showing ${filteredProducts.length} items`
                    : `দেখাচ্ছে মোট ${filteredProducts.length}টি পণ্য`}
                </span>
              </div>
            </div>
          </div>

          {/* Autocomplete Search Bar */}
          <div className="pt-2">
            <ShopSearchAutocomplete
              products={initialProducts}
              categories={categories}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSearchSubmit={handleSearchSubmit}
              onSelectCategory={handleSelectCategory}
            />
          </div>
        </div>
      </section>

      {/* Main Catalog Section: Sidebar (Desktop) + Product Grid */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Left Sidebar Filters (Hidden on mobile) */}
          <div className="hidden lg:block w-64 xl:w-72 shrink-0 sticky top-24">
            <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
              <ShopFilterSidebar
                categories={categories}
                activeCategory={activeCategory}
                onSelectCategory={handleSelectCategory}
                inStockOnly={inStockOnly}
                onToggleInStock={() => setInStockOnly((prev) => !prev)}
                priceRange={priceRange}
                onSelectPriceRange={setPriceRange}
                totalActiveFilters={totalActiveFilters}
                onResetFilters={handleResetAllFilters}
                totalItemsCount={initialProducts.length}
              />
            </div>
          </div>

          {/* Right Column: Catalog Toolbar & Products Grid */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            {/* Catalog Toolbar */}
            <div className="bg-surface-card p-3.5 sm:p-4 rounded-2xl border border-border-warm shadow-xs flex flex-wrap items-center justify-between gap-3">
              {/* Left: Mobile Filter Button & Active Filter Chips */}
              <div className="flex items-center flex-wrap gap-2">
                {/* Mobile Filter Button (Visible only on < lg) */}
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-primary text-on-primary font-bold text-xs shadow-xs hover:bg-success-leaf transition-colors cursor-pointer"
                  aria-label={isEn ? "Open filters modal" : "ফিল্টার খুলুন"}
                >
                  <span className="material-symbols-outlined text-[18px]">tune</span>
                  <span>{isEn ? "Filters" : "ফিল্টার"}</span>
                  {totalActiveFilters > 0 && (
                    <span className="w-5 h-5 rounded-full bg-secondary text-on-secondary text-[10px] font-bold flex items-center justify-center">
                      {totalActiveFilters}
                    </span>
                  )}
                </button>

                {/* Active Category Chip */}
                {activeCategory !== "all" && activeCategoryObj && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs border border-primary/20">
                    <span>{isEn ? activeCategoryObj.name : activeCategoryObj.nameBn}</span>
                    <button
                      type="button"
                      onClick={() => handleSelectCategory("all")}
                      aria-label="Remove category filter"
                      className="hover:text-red-500 rounded-full p-0.5"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                )}

                {/* Active Search Chip */}
                {searchQuery && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs border border-primary/20">
                    <span>&ldquo;{searchQuery}&rdquo;</span>
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Remove search query"
                      className="hover:text-red-500 rounded-full p-0.5"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                )}

                {/* In Stock Only Chip */}
                {inStockOnly && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-leaf/10 text-success-leaf font-bold text-xs border border-success-leaf/20">
                    <span>{isEn ? "In Stock Only" : "স্টকে আছে"}</span>
                    <button
                      type="button"
                      onClick={() => setInStockOnly(false)}
                      aria-label="Remove stock filter"
                      className="hover:text-red-500 rounded-full p-0.5"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                )}

                {/* Price Range Chip */}
                {priceRange !== "all" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs border border-primary/20">
                    <span>
                      {priceRange === "under-1000"
                        ? isEn ? "Under ৳1,000" : "৳১,০০০ এর নিচে"
                        : priceRange === "1000-2000"
                        ? isEn ? "৳1,000 - ৳2,000" : "৳১,০০০ - ৳২,০০০"
                        : isEn ? "৳2,000+" : "৳২,০০০+"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPriceRange("all")}
                      aria-label="Remove price filter"
                      className="hover:text-red-500 rounded-full p-0.5"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                )}

                {totalActiveFilters > 0 && (
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="text-xs text-muted-olive hover:text-red-600 font-semibold underline transition-colors cursor-pointer px-1"
                  >
                    {isEn ? "Clear all" : "সব মুছুন"}
                  </button>
                )}
              </div>

              {/* Right: Sorting Select */}
              <div className="flex items-center gap-2 ml-auto">
                <span className="hidden sm:inline text-xs font-semibold text-muted-olive">
                  {isEn ? "Sort by:" : "বাছাই:"}
                </span>
                <div className="relative min-w-[150px] sm:min-w-[170px]">
                  <select
                    id="sortProducts"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none bg-surface-subtle hover:bg-surface-container px-3 py-2 pr-8 rounded-xl font-label-md text-xs sm:text-sm font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shadow-xs border border-border-warm transition-colors"
                  >
                    <option value="default">
                      {isEn ? "Default Sorting" : "ডিফল্ট বাছাই"}
                    </option>
                    <option value="popular">
                      {isEn ? "Popularity" : "জনপ্রিয়তা অনুসারে"}
                    </option>
                    <option value="price-asc">
                      {isEn ? "Price: Low to High" : "দাম: কম থেকে বেশি"}
                    </option>
                    <option value="price-desc">
                      {isEn ? "Price: High to Low" : "দাম: বেশি থেকে কম"}
                    </option>
                    <option value="newest">
                      {isEn ? "New Arrivals" : "নতুন সংকলন"}
                    </option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px] text-muted-olive pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            {/* Products Grid or Empty State */}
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
                      className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-success-leaf transition-colors shadow-sm cursor-pointer"
                    >
                      {isEn ? "Clear Search Query" : "অনুসন্ধান ক্লিয়ার করুন"}
                    </button>
                  )}
                  <button
                    onClick={handleResetAllFilters}
                    className="px-5 py-2.5 rounded-lg bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors border border-border-warm cursor-pointer"
                  >
                    {isEn ? "Reset All Filters" : "সকল ফিল্টার রিসেট করুন"}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
                  {filteredProducts.slice(0, visibleCount).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Load More Button for large catalog sets */}
                {visibleCount < filteredProducts.length && (
                  <div className="mt-10 flex flex-col items-center justify-center gap-2">
                    <p className="text-xs text-muted-olive font-medium">
                      {isEn
                        ? `Showing ${Math.min(visibleCount, filteredProducts.length)} of ${filteredProducts.length} products`
                        : `মোট ${filteredProducts.length}টির মধ্যে ${Math.min(visibleCount, filteredProducts.length)}টি পণ্য দেখাচ্ছে`}
                    </p>
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                      className="px-8 py-2.5 rounded-xl bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                    >
                      {isLoadingMore ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>{isEn ? "Loading Products..." : "পণ্য লোড হচ্ছে..."}</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[18px]">expand_circle_down</span>
                          <span>{isEn ? "Load More Products" : "আরো পণ্য দেখুন"}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      <ShopMobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        inStockOnly={inStockOnly}
        onToggleInStock={() => setInStockOnly((prev) => !prev)}
        priceRange={priceRange}
        onSelectPriceRange={setPriceRange}
        sortBy={sortBy}
        onSelectSortBy={setSortBy}
        totalActiveFilters={totalActiveFilters}
        onResetFilters={handleResetAllFilters}
        filteredCount={filteredProducts.length}
      />
    </div>
  );
}
