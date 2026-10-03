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
  const initialSubCategory = searchParams.get("subCategory") || "all";
  const { isEn } = useLanguage();

  const [searchQuery, setSearchQuery] = useState<string>(urlSearch);
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [activeSubCategory, setActiveSubCategory] = useState<string>(initialSubCategory);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [priceRange, setPriceRange] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("default");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  // Sync URL helper
  const updateUrl = useCallback(
    (newSearch: string, newCategory: string, newSubCategory: string = "all") => {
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

      if (newSubCategory && newSubCategory !== "all") {
        params.set("subCategory", newSubCategory);
      } else {
        params.delete("subCategory");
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
    updateUrl(val, activeCategory, activeSubCategory);
  };

  const handleSelectCategory = (catSlug: string, subCatSlug: string = "all") => {
    setActiveCategory(catSlug);
    setActiveSubCategory(subCatSlug);
    setVisibleCount(12);
    updateUrl(searchQuery, catSlug, subCatSlug);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setVisibleCount(12);
    updateUrl("", activeCategory, activeSubCategory);
  };

  const handleResetAllFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
    setActiveSubCategory("all");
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
          (p.subCategoryName && p.subCategoryName.toLowerCase().includes(q)) ||
          (p.subCategoryNameBn && p.subCategoryNameBn.toLowerCase().includes(q)) ||
          (p.descriptionBn && p.descriptionBn.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (activeCategory !== "all") {
      result = result.filter((p) => p.categorySlug === activeCategory || (activeCategory === "trending" && p.categorySlug === "smart-living"));
    }

    // Subcategory filter
    if (activeSubCategory !== "all") {
      result = result.filter((p) => p.subCategorySlug === activeSubCategory);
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
  }, [initialProducts, searchQuery, activeCategory, activeSubCategory, inStockOnly, priceRange, sortBy]);

  // Count active filters (for badge)
  const totalActiveFilters = useMemo(() => {
    let count = 0;
    if (activeCategory !== "all") count += 1;
    if (activeSubCategory !== "all") count += 1;
    if (inStockOnly) count += 1;
    if (priceRange !== "all") count += 1;
    if (searchQuery.trim()) count += 1;
    return count;
  }, [activeCategory, activeSubCategory, inStockOnly, priceRange, searchQuery]);

  const activeCategoryObj = categories.find((c) => c.slug === activeCategory);
  const activeSubCategoryObj = activeCategoryObj?.subcategories?.find((s) => s.slug === activeSubCategory);
  const isUpcomingCategory = activeCategoryObj?.status === "upcoming";

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Highlight Banner */}
      <section className="w-full bg-secondary-fixed text-on-secondary-fixed py-1.5 sm:py-2 px-3 sm:px-4 shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-1.5 text-center md:text-left text-[11px] sm:text-xs">
          <div className="flex items-center gap-1.5 mx-auto md:mx-0 font-semibold">
            <span className="material-symbols-outlined text-secondary text-[16px] sm:text-[18px]">
              local_fire_department
            </span>
            <span>
              {isEn
                ? "Limited Time Offer: Free delivery on pre-payment across Bangladesh!"
                : "লিমিটেড টাইম অফার: প্রি-পেমেন্ট অর্ডারে সারা দেশে ফ্রি ডেলিভারি!"}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 mx-auto md:mx-0">
            <span className="bg-surface-card px-2 py-0.5 rounded-full font-bold text-secondary text-[10px] shadow-2xs">
              {isEn ? "FREE DELIVERY" : "ফ্রি ডেলিভারি"}
            </span>
            <span className="opacity-80">
              | {isEn ? "100% Safe & Tested Essentials" : "শতভাগ নিরাপদ ও পরীক্ষিত পণ্য"}
            </span>
          </div>
        </div>
      </section>

      {/* Breadcrumb & Header Showcase */}
      <section className="w-full bg-surface-subtle py-2 sm:py-3.5 px-3 sm:px-6 border-b border-border-warm/60">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-1 sm:gap-2">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-olive mb-0.5 flex-wrap"
            >
              <Link
                href="/"
                className="hover:text-primary transition-colors flex items-center gap-0.5"
              >
                <span className="material-symbols-outlined text-[13px] sm:text-[15px]">home</span>
                <span>{isEn ? "Home" : "হোম"}</span>
              </Link>
              <span className="opacity-40">/</span>
              <button
                type="button"
                onClick={() => handleSelectCategory("all", "all")}
                className={`hover:text-primary transition-colors cursor-pointer ${
                  activeCategory === "all" ? "text-primary font-semibold" : ""
                }`}
              >
                {isEn ? "Shop" : "শপ"}
              </button>
              {activeCategory !== "all" && activeCategoryObj && (
                <>
                  <span className="opacity-40">/</span>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(activeCategory, "all")}
                    className={`hover:text-primary transition-colors truncate max-w-[120px] sm:max-w-none cursor-pointer ${
                      activeSubCategory === "all" ? "text-primary font-semibold" : "text-muted-olive"
                    }`}
                  >
                    {isEn ? activeCategoryObj.name : activeCategoryObj.nameBn}
                  </button>
                </>
              )}
              {activeSubCategory !== "all" && activeSubCategoryObj && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-primary font-semibold truncate max-w-[120px] sm:max-w-none">
                    {isEn ? activeSubCategoryObj.name : activeSubCategoryObj.nameBn}
                  </span>
                </>
              )}
              {searchQuery && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-muted-olive truncate max-w-[100px] sm:max-w-none">
                    {`"${searchQuery}"`}
                  </span>
                </>
              )}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h1 className="font-headline-lg text-base sm:text-xl md:text-2xl font-bold text-primary tracking-tight leading-tight">
                {activeSubCategory !== "all" && activeSubCategoryObj
                  ? isEn
                    ? activeSubCategoryObj.name
                    : activeSubCategoryObj.nameBn
                  : activeCategory !== "all" && activeCategoryObj
                  ? isEn
                    ? activeCategoryObj.name
                    : activeCategoryObj.nameBn
                  : isEn
                  ? "All Products & Catalog"
                  : "আমাদের সকল পণ্য সংকলন"}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-surface-card font-label-sm text-[10px] sm:text-xs font-semibold text-on-surface inline-flex items-center gap-1 shadow-2xs border border-border-warm shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-success-leaf animate-pulse" />
                <span>
                  {isEn
                    ? `${filteredProducts.length} items`
                    : `${filteredProducts.length}টি পণ্য`}
                </span>
              </span>
              {isUpcomingCategory && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider">
                  {isEn ? "Upcoming Collection" : "শীঘ্রই আসছে"}
                </span>
              )}
            </div>
            <p className="font-body-sm text-[10.5px] sm:text-xs text-on-surface-variant mt-0.5 line-clamp-1 sm:line-clamp-none">
              {activeCategoryObj?.description
                ? isEn
                  ? activeCategoryObj.description
                  : activeCategoryObj.descriptionBn
                : isEn
                ? "Thoughtfully curated baby feeding essentials, hydration gear, and smart lifestyle products."
                : "বাচ্চাদের নিরাপদ ফিডিং সেট, প্রিমিয়াম বোতল ও দৈনন্দিন লাইফস্টাইল সমাধান।"}
            </p>
          </div>
        </div>
      </section>

      {/* Main Catalog Section: Sidebar (Desktop) + Product Grid */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="flex flex-col xl:flex-row gap-6 lg:gap-8 items-start">
          {/* Desktop Left Sidebar Filters (Visible on Large screens xl+) */}
          <div className="hidden xl:block w-64 xl:w-72 shrink-0 sticky top-24">
            <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
              <ShopFilterSidebar
                categories={categories}
                activeCategory={activeCategory}
                activeSubCategory={activeSubCategory}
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
            <div className="flex items-center gap-2 sm:gap-3.5 w-full">
              {/* Left: Filter Button (< xl) with active count badge */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className="xl:hidden flex items-center gap-1.5 py-1.5 sm:py-2 px-3 sm:px-3.5 rounded-xl bg-primary text-on-primary font-bold text-xs shadow-xs hover:bg-success-leaf transition-colors cursor-pointer shrink-0"
                aria-label={isEn ? "Open filters modal" : "ফিল্টার খুলুন"}
              >
                <span className="material-symbols-outlined text-[18px]">tune</span>
                <span className="hidden xs:inline sm:inline">{isEn ? "Filters" : "ফিল্টার"}</span>
                {totalActiveFilters > 0 && (
                  <span className="w-4 h-4 rounded-full bg-secondary text-on-secondary text-[10px] font-bold flex items-center justify-center">
                    {totalActiveFilters}
                  </span>
                )}
              </button>

              {/* Center: Search Bar filling all available space */}
              <div className="flex-1 min-w-0">
                <ShopSearchAutocomplete
                  products={initialProducts}
                  categories={categories}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSearchSubmit={handleSearchSubmit}
                />
              </div>

              {/* Right: Sorting Select (Visible on sm+ devices; on mobile it is inside the Filters drawer) */}
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <span className="hidden md:inline text-xs font-semibold text-muted-olive shrink-0">
                  {isEn ? "Sort by:" : "বাছাই:"}
                </span>
                <div className="relative min-w-[130px] sm:min-w-[150px]">
                  <select
                    id="sortProducts"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none bg-surface-card hover:bg-surface-container px-2.5 sm:px-3 py-1.5 sm:py-2 pr-7 sm:pr-8 rounded-xl font-label-md text-xs sm:text-sm font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shadow-xs border border-border-warm transition-colors"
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
                  <span className="material-symbols-outlined absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 text-[18px] text-muted-olive pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            {/* Products Grid or Empty State */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-[48px] text-muted-olive">
                  {isUpcomingCategory ? "schedule" : "search_off"}
                </span>
                <h3 className="font-headline-sm text-lg font-bold text-primary">
                  {isUpcomingCategory
                    ? isEn
                      ? "Upcoming Collection - Launching Soon!"
                      : "আপকামিং কালেকশন - শীঘ্রই আসছে!"
                    : isEn
                    ? "No products found"
                    : "কোনো পণ্য পাওয়া যায়নি"}
                </h3>
                <p className="text-sm text-muted-olive max-w-md">
                  {isUpcomingCategory
                    ? isEn
                      ? `We are carefully curating products for ${activeCategoryObj?.name}. Stay tuned for the upcoming launch.`
                      : `আমরা ${activeCategoryObj?.nameBn} ক্যাটাগরির জন্য প্রিমিয়াম পণ্য প্রস্তুত করছি। শীঘ্রই যুক্ত হবে।`
                    : searchQuery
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
                    {isEn ? "Explore All Products" : "সকল পণ্য দেখুন"}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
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
        activeSubCategory={activeSubCategory}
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
