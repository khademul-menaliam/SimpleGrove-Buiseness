"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { ProductCard } from "@/components/product/product-card";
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
  const [visibleCount, setVisibleCount] = useState<number>(16);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  // Scroll detection for showing floating filter button when scrolling up / down
  const [showScrollFilter, setShowScrollFilter] = useState<boolean>(false);
  const lastScrollY = useRef<number>(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      // When scrolled past hero (200px), show when scrolling up or scrolling down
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
    setVisibleCount(16);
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
    setVisibleCount(16);
    updateUrl(searchQuery, nextCats, nextSubs);
  };

  const handleSelectAllCategories = () => {
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setVisibleCount(16);
    updateUrl(searchQuery, [], []);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setVisibleCount(16);
    updateUrl("", selectedCategories, selectedSubCategories);
  };

  const handleResetAllFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setInStockOnly(false);
    setPriceRange("all");
    setSortBy("default");
    setVisibleCount(16);
    router.replace("/shop", { scroll: false });
  };

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + 16);
      setIsLoadingMore(false);
    }, 150);
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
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
    return count;
  }, [selectedCategories, selectedSubCategories, inStockOnly, priceRange]);

  // Active Category title for page header
  const activeCategoryTitles = useMemo(() => {
    if (selectedCategories.length === 0) return "All Store Products";
    if (selectedCategories.length === 1) {
      const cat = categories.find((c) => c.slug === selectedCategories[0]);
      return cat ? cat.name : "Category Products";
    }
    return `Multiple Categories (${selectedCategories.length})`;
  }, [selectedCategories, categories]);

  return (
    <div className="w-full bg-surface">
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
            </div>
            <p className="font-body-sm text-[10.5px] sm:text-xs text-on-surface-variant mt-0.5 line-clamp-1 sm:line-clamp-none">
              Thoughtfully curated baby feeding essentials, hydration gear, and smart lifestyle products.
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
                    id="sortProducts"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none bg-surface-card hover:bg-surface-container pl-3 pr-8 py-1.5 rounded-lg font-label-md text-xs font-semibold text-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer shadow-2xs border border-border-warm transition-colors"
                    aria-label="Sort products"
                  >
                    <option value="default">Default</option>
                    <option value="popular">Popularity</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="newest">New Arrivals</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[16px] text-muted-olive pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            {/* Floating Sticky Filter Pill on Mobile/Tablet (< lg) when scrolled down (Icon only) */}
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

            {/* Active Filter Chips (shown directly underneath if any filters are active) */}
            {(searchQuery || selectedCategories.length > 0 || selectedSubCategories.length > 0 || inStockOnly || priceRange !== "all") && (
              <div className="flex items-center gap-1.5 flex-wrap pb-1">
                <span className="text-[10px] font-bold text-muted-olive mr-0.5 uppercase tracking-wider">Active:</span>

                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10.5px] font-bold hover:bg-primary/20 transition-colors cursor-pointer"
                    title="Clear search keyword"
                  >
                    <span>Search: &quot;{searchQuery}&quot;</span>
                    <span className="material-symbols-outlined text-[13px]">close</span>
                  </button>
                )}

                {selectedCategories.map((slug) => {
                  const cat = categories.find((c) => c.slug === slug);
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => handleToggleCategory(slug)}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10.5px] font-bold hover:bg-primary/20 transition-colors cursor-pointer"
                      title={`Remove ${cat?.name || slug}`}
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
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-[10.5px] font-bold hover:bg-secondary/20 transition-colors cursor-pointer"
                    title={`Remove subcategory ${slug}`}
                  >
                    <span>{slug.replace(/-/g, " ")}</span>
                    <span className="material-symbols-outlined text-[13px]">close</span>
                  </button>
                ))}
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
                {priceRange !== "all" && (
                  <button
                    type="button"
                    onClick={() => setPriceRange("all")}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-800 text-[10.5px] font-bold hover:bg-amber-500/20 transition-colors cursor-pointer"
                    title="Clear Price filter"
                  >
                    <span>Price: {priceRange}</span>
                    <span className="material-symbols-outlined text-[13px]">close</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetAllFilters}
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
                  {searchQuery
                    ? `No products match "${searchQuery}". Try checking the spelling or use a different keyword.`
                    : "No products match your selected category or filters. Please adjust or reset."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1">
                  {searchQuery && (
                    <button
                      onClick={handleClearSearch}
                      className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-success-leaf transition-colors shadow-2xs cursor-pointer"
                    >
                      Clear Search Query
                    </button>
                  )}
                  <button
                    onClick={handleResetAllFilters}
                    className="px-4 py-2 rounded-xl bg-surface-subtle text-primary text-xs font-bold hover:bg-surface-container transition-colors border border-border-warm cursor-pointer"
                  >
                    Explore All Products
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Responsive Grid: 2 on Mobile, 3 on sm, 4 on Medium/Tablet (md:), 4 on Desktop (lg/xl:), 5 on wide screens */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-2 sm:gap-2.5 md:gap-3">
                  {filteredProducts.slice(0, visibleCount).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Load More Button for large catalog sets */}
                {visibleCount < filteredProducts.length && (
                  <div className="mt-8 flex flex-col items-center justify-center gap-2">
                    <p className="text-[11px] text-muted-olive font-medium">
                      {`Showing ${Math.min(visibleCount, filteredProducts.length)} of ${filteredProducts.length} products`}
                    </p>
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                      className="px-6 py-2.5 rounded-xl bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs shadow-sm transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                    >
                      {isLoadingMore ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Loading Products...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[16px]">expand_circle_down</span>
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
