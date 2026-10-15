"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { ProductCard } from "@/components/product/product-card";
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
  
  const initialCategoryParam = searchParams.get("category") || "";
  const initialCategories = useMemo(() => {
    if (!initialCategoryParam || initialCategoryParam === "all") return [];
    return initialCategoryParam.split(",").map((c) => c.trim()).filter(Boolean);
  }, [initialCategoryParam]);

  const initialSubCategoryParam = searchParams.get("subCategory") || "";
  const initialSubCategories = useMemo(() => {
    if (!initialSubCategoryParam || initialSubCategoryParam === "all") return [];
    return initialSubCategoryParam.split(",").map((s) => s.trim()).filter(Boolean);
  }, [initialSubCategoryParam]);

  const [searchQuery, setSearchQuery] = useState<string>(urlSearch);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCategories);
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>(initialSubCategories);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [priceRange, setPriceRange] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("default");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  // Compute 100% accurate product counts dynamically for every category and subcategory
  const categoriesWithCounts = useMemo(() => {
    return categories.map((cat) => {
      const catProducts = initialProducts.filter(
        (p) =>
          p.categorySlug === cat.slug ||
          (cat.slug === "smart-living" && p.categorySlug === "trending") ||
          (cat.slug === "trending" && p.categorySlug === "smart-living")
      );

      const subcategoriesWithCounts = cat.subcategories?.map((sub) => {
        const subCount = catProducts.filter((p) => p.subCategorySlug === sub.slug).length;
        return {
          ...sub,
          itemCount: subCount,
        };
      });

      return {
        ...cat,
        itemCount: catProducts.length,
        subcategories: subcategoriesWithCounts,
      };
    });
  }, [categories, initialProducts]);

  // Sync URL helper
  const updateUrl = useCallback(
    (newSearch: string, newCategories: string[], newSubCategories: string[] = []) => {
      const params = new URLSearchParams(searchParams.toString());
      if (newSearch.trim()) {
        params.set("search", newSearch.trim());
        params.delete("q");
      } else {
        params.delete("search");
        params.delete("q");
      }

      if (newCategories.length > 0) {
        params.set("category", newCategories.join(","));
      } else {
        params.delete("category");
      }

      if (newSubCategories.length > 0) {
        params.set("subCategory", newSubCategories.join(","));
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
    updateUrl(val, selectedCategories, selectedSubCategories);
  };

  const handleToggleCategory = (catSlug: string) => {
    const cat = categories.find((c) => c.slug === catSlug);
    const subSlugs = cat?.subcategories?.map((s) => s.slug) || [];

    const isCurrentlySelected =
      selectedCategories.includes(catSlug) ||
      (subSlugs.length > 0 && subSlugs.every((s) => selectedSubCategories.includes(s)));

    const nextCats = isCurrentlySelected
      ? selectedCategories.filter((c) => c !== catSlug)
      : [...selectedCategories.filter((c) => c !== catSlug), catSlug];

    let nextSubs: string[];
    if (isCurrentlySelected) {
      nextSubs = selectedSubCategories.filter((s) => !subSlugs.includes(s));
    } else {
      const toAdd = subSlugs.filter((s) => !selectedSubCategories.includes(s));
      nextSubs = [...selectedSubCategories, ...toAdd];
    }

    setSelectedCategories(nextCats);
    setSelectedSubCategories(nextSubs);
    setVisibleCount(12);
    updateUrl(searchQuery, nextCats, nextSubs);
  };

  const handleToggleSubCategory = (subCatSlug: string, parentCatSlug?: string) => {
    const isChecked = selectedSubCategories.includes(subCatSlug);
    const nextSubs = isChecked
      ? selectedSubCategories.filter((s) => s !== subCatSlug)
      : [...selectedSubCategories, subCatSlug];

    let nextCats = [...selectedCategories];
    if (parentCatSlug) {
      const parentCat = categories.find((c) => c.slug === parentCatSlug);
      const allParentSubs = parentCat?.subcategories?.map((s) => s.slug) || [];
      const allChecked =
        allParentSubs.length > 0 && allParentSubs.every((s) => nextSubs.includes(s));

      if (allChecked) {
        if (!nextCats.includes(parentCatSlug)) {
          nextCats.push(parentCatSlug);
        }
      } else {
        nextCats = nextCats.filter((c) => c !== parentCatSlug);
      }
    }

    setSelectedCategories(nextCats);
    setSelectedSubCategories(nextSubs);
    setVisibleCount(12);
    updateUrl(searchQuery, nextCats, nextSubs);
  };

  const handleSelectAllCategories = () => {
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setVisibleCount(12);
    updateUrl(searchQuery, [], []);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setVisibleCount(12);
    updateUrl("", selectedCategories, selectedSubCategories);
  };

  const handleResetAllFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedSubCategories([]);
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
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
          (p.subCategoryName && p.subCategoryName.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    // Categories & Subcategories filter (multi-select)
    if (selectedCategories.length > 0 || selectedSubCategories.length > 0) {
      result = result.filter((p) => {
        const matchesCategory =
          selectedCategories.includes(p.categorySlug) ||
          (selectedCategories.includes("smart-living") && p.categorySlug === "trending") ||
          (selectedCategories.includes("trending") && p.categorySlug === "smart-living");

        const matchesSubCategory =
          p.subCategorySlug ? selectedSubCategories.includes(p.subCategorySlug) : false;

        return matchesCategory || matchesSubCategory;
      });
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
  }, [initialProducts, searchQuery, selectedCategories, selectedSubCategories, inStockOnly, priceRange, sortBy]);

  // Count active filters (for badge)
  const totalActiveFilters = useMemo(() => {
    let count = 0;
    count += selectedCategories.length;
    count += selectedSubCategories.length;
    if (inStockOnly) count += 1;
    if (priceRange !== "all") count += 1;
    if (searchQuery.trim()) count += 1;
    return count;
  }, [selectedCategories, selectedSubCategories, inStockOnly, priceRange, searchQuery]);

  const activeCategoryTitles = useMemo(() => {
    if (selectedCategories.length === 0) return "All Products & Catalog";
    if (selectedCategories.length === 1) {
      const found = categories.find((c) => c.slug === selectedCategories[0]);
      return found?.name || "Products";
    }
    return `${selectedCategories.length} Categories Selected`;
  }, [selectedCategories, categories]);

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Highlight Banner */}
      <section className="w-full bg-secondary-fixed text-on-secondary-fixed py-1.5 sm:py-2 px-3 sm:px-4 shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-1.5 text-center md:text-left text-[11px] sm:text-xs">
          <div className="flex items-center gap-1.5 mx-auto md:mx-0 font-semibold">
            <span className="material-symbols-outlined text-secondary text-[16px] sm:text-[18px]">
              local_fire_department
            </span>
            <span>Limited Time Offer: Free delivery on pre-payment across Bangladesh!</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 mx-auto md:mx-0">
            <span className="bg-surface-card px-2 py-0.5 rounded-full font-bold text-secondary text-[10px] shadow-2xs">
              FREE DELIVERY
            </span>
            <span className="opacity-80">
              | 100% Safe & Tested Essentials
            </span>
          </div>
        </div>
      </section>

      {/* Breadcrumb & Header Showcase */}
      <section className="w-full bg-surface-subtle py-2 sm:py-3.5 px-3 sm:px-6 border-b border-border-warm/60">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col gap-1">
            {/* Breadcrumb Line */}
            <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-xs text-muted-olive">
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <span className="opacity-40">/</span>
              <button
                type="button"
                onClick={handleSelectAllCategories}
                className={`hover:text-primary transition-colors cursor-pointer ${
                  selectedCategories.length === 0 ? "text-primary font-semibold" : "text-muted-olive"
                }`}
              >
                Shop
              </button>
              {selectedCategories.length > 0 && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="text-primary font-semibold truncate max-w-[150px] sm:max-w-none">
                    {activeCategoryTitles}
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
                {activeCategoryTitles}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-surface-card font-label-sm text-[10px] sm:text-xs font-semibold text-on-surface inline-flex items-center gap-1 shadow-2xs border border-border-warm shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-success-leaf animate-pulse" />
                <span>{`${filteredProducts.length} items`}</span>
              </span>
            </div>
            <p className="font-body-sm text-[10.5px] sm:text-xs text-on-surface-variant mt-0.5 line-clamp-1 sm:line-clamp-none">
              Thoughtfully curated baby feeding essentials, hydration gear, and smart lifestyle products.
            </p>
          </div>
        </div>
      </section>

      {/* Main Catalog Section: Left Sidebar (Laptop/Desktop) + 4-Column Product Grid */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-5">
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
          {/* Desktop Left Sidebar: Always open on laptop and large screens (lg+) */}
          <aside className="hidden lg:block w-60 xl:w-64 shrink-0 sticky top-20">
            <div className="bg-surface-card p-3.5 sm:p-4 rounded-xl border border-border-warm shadow-2xs">
              <ShopFilterSidebar
                categories={categoriesWithCounts}
                selectedCategories={selectedCategories}
                selectedSubCategories={selectedSubCategories}
                onToggleCategory={handleToggleCategory}
                onToggleSubCategory={handleToggleSubCategory}
                onSelectAllCategories={handleSelectAllCategories}
                inStockOnly={inStockOnly}
                onToggleInStock={() => setInStockOnly((prev) => !prev)}
                priceRange={priceRange}
                onSelectPriceRange={setPriceRange}
                totalActiveFilters={totalActiveFilters}
                onResetFilters={handleResetAllFilters}
                totalItemsCount={initialProducts.length}
              />
            </div>
          </aside>

          {/* Right Area: Toolbar + 4-Column Products Grid */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            {/* Catalog Toolbar: Filters Button (< lg) + Search Autocomplete + Sort by */}
            <div className="flex items-center gap-2 sm:gap-3.5 w-full">
              {/* Filter Trigger Button (Visible on mobile & tablet < lg) */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className="lg:hidden flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-primary text-on-primary font-bold text-xs shadow-xs hover:bg-success-leaf transition-colors cursor-pointer shrink-0"
                aria-label="Open filters modal"
              >
                <span className="material-symbols-outlined text-[18px]">tune</span>
                <span>Filters</span>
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
                  categories={categoriesWithCounts}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSearchSubmit={handleSearchSubmit}
                />
              </div>

              {/* Right: Sorting Select (Visible on sm+ devices; on mobile it is inside the Filters drawer) */}
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <span className="hidden md:inline text-xs font-semibold text-muted-olive shrink-0">
                  Sort by:
                </span>
                <div className="relative min-w-[130px] sm:min-w-[150px]">
                  <select
                    id="sortProducts"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none bg-surface-card hover:bg-surface-container px-2.5 sm:px-3 py-1.5 sm:py-2 pr-7 sm:pr-8 rounded-xl font-label-md text-xs sm:text-sm font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shadow-xs border border-border-warm transition-colors"
                  >
                    <option value="default">Default Sorting</option>
                    <option value="popular">Popularity</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="newest">New Arrivals</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 text-[18px] text-muted-olive pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            {/* Active Filters Summary Chips (Removable tags) */}
            {(selectedCategories.length > 0 || selectedSubCategories.length > 0 || inStockOnly || priceRange !== "all") && (
              <div className="flex items-center gap-1.5 flex-wrap py-1">
                <span className="text-[11px] font-semibold text-muted-olive mr-1">Active:</span>
                {selectedCategories.map((slug) => {
                  const cat = categories.find((c) => c.slug === slug);
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => handleToggleCategory(slug)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-bold hover:bg-primary/20 transition-colors cursor-pointer"
                    >
                      <span>{cat?.name || slug}</span>
                      <span className="material-symbols-outlined text-[13px]">close</span>
                    </button>
                  );
                })}
                {selectedSubCategories.map((slug) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => handleToggleSubCategory(slug)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary/10 text-secondary text-[11px] font-bold hover:bg-secondary/20 transition-colors cursor-pointer"
                  >
                    <span>{slug.replace(/-/g, " ")}</span>
                    <span className="material-symbols-outlined text-[13px]">close</span>
                  </button>
                ))}
                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-leaf/10 text-success-leaf text-[11px] font-bold hover:bg-success-leaf/20 transition-colors cursor-pointer"
                  >
                    <span>In Stock Only</span>
                    <span className="material-symbols-outlined text-[13px]">close</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="text-[11px] font-bold text-secondary hover:underline ml-1 cursor-pointer"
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
                <h3 className="font-headline-sm text-lg font-bold text-primary">
                  No products found
                </h3>
                <p className="text-sm text-muted-olive max-w-md">
                  {searchQuery
                    ? `No products match "${searchQuery}". Try checking the spelling or use a different keyword.`
                    : "No products match your selected category or filters. Please adjust or reset."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                  {searchQuery && (
                    <button
                      onClick={handleClearSearch}
                      className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-success-leaf transition-colors shadow-sm cursor-pointer"
                    >
                      Clear Search Query
                    </button>
                  )}
                  <button
                    onClick={handleResetAllFilters}
                    className="px-5 py-2.5 rounded-lg bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors border border-border-warm cursor-pointer"
                  >
                    Explore All Products
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* 4-Column Grid on Laptop/Desktop (lg+) / 3 on Tablet / 2 on Mobile */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-2.5 sm:gap-3.5">
                  {filteredProducts.slice(0, visibleCount).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Load More Button for large catalog sets */}
                {visibleCount < filteredProducts.length && (
                  <div className="mt-10 flex flex-col items-center justify-center gap-2">
                    <p className="text-xs text-muted-olive font-medium">
                      {`Showing ${Math.min(visibleCount, filteredProducts.length)} of ${filteredProducts.length} products`}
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
                          <span>Loading Products...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[18px]">expand_circle_down</span>
                          <span>Load More Products</span>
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

      {/* Mobile & Tablet Filter Drawer */}
      <ShopMobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        categories={categoriesWithCounts}
        selectedCategories={selectedCategories}
        selectedSubCategories={selectedSubCategories}
        onToggleCategory={handleToggleCategory}
        onToggleSubCategory={handleToggleSubCategory}
        onSelectAllCategories={handleSelectAllCategories}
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
