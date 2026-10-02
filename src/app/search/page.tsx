"use client";

import React, { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { products } from "@/data/products";
import { ProductCard } from "@/components/product/product-card";
import { useLanguage } from "@/context/language-context";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || searchParams.get("search") || "";
  const { isEn } = useLanguage();

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("default");

  const popularKeywords = isEn
    ? ["Baby Feeding", "Water Bottle", "Smart Flask", "Baby Bowl", "Tumbler", "Silicone Spoon"]
    : ["বেবি ফিডিং বোল", "ইনসুলেটেড বোতল", "স্মার্ট ফ্লাস্ক", "পোর্টেবল ব্লেন্ডার", "টাম্বলার", "সিলিকন চামচ"];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleKeywordClick = (kw: string) => {
    setQuery(kw);
    router.push(`/search?q=${encodeURIComponent(kw)}`);
  };

  const handleClear = () => {
    setQuery("");
    router.push("/search");
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = [...products];

    if (q) {
      list = list.filter((p) => {
        return (
          p.nameBn.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryNameBn.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q))
        );
      });
    }

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "popular") {
      list.sort((a, b) => b.reviewCount - a.reviewCount);
    }

    return list;
  }, [query, selectedCategory, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full pb-16">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span>{isEn ? "Home" : "হোম"}</span>
        </Link>
        <span className="opacity-40">/</span>
        <Link href="/shop" className="hover:text-primary transition-colors">
          {isEn ? "Shop" : "শপ"}
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">{isEn ? "Search" : "অনুসন্ধান (Search)"}</span>
      </nav>

      {/* Search Bar Header */}
      <div className="bg-surface-card rounded-2xl border border-border-warm p-6 sm:p-8 shadow-sm mb-8">
        <div className="max-w-3xl mx-auto text-center mb-6">
          <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mb-2">
            {isEn ? "Search Products & Deals" : "পণ্য অনুসন্ধান করুন"}
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            {isEn
              ? "Find your favorite baby care sets, hydration bottles, or lifestyle finds."
              : "আপনার কাঙ্ক্ষিত পণ্য বা মডেলের নাম লিখে সহজে খুঁজে নিন।"}
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto relative flex items-center gap-2">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-3 text-muted-olive text-[22px]">
              search
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn
                  ? "Enter product name, category, or model SKU..."
                  : "পণ্য, মডেল বা ক্যাটাগরির নাম লিখুন..."
              }
              className="w-full pl-11 pr-10 py-3 bg-surface-subtle rounded-xl border border-border-warm text-sm sm:text-base text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={handleClear}
                aria-label={isEn ? "Clear search" : "ক্লিয়ার করুন"}
                className="absolute right-3 top-3 text-muted-olive hover:text-on-surface p-0.5 rounded-full"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-primary text-on-primary rounded-xl font-semibold text-sm sm:text-base hover:bg-success-leaf transition-colors shadow-sm active:scale-95 shrink-0"
          >
            {isEn ? "Search" : "খুঁজুন"}
          </button>
        </form>

        {/* Trending / Popular Keywords */}
        <div className="max-w-3xl mx-auto mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-muted-olive font-medium">{isEn ? "Popular Searches:" : "জনপ্রিয় অনুসন্ধান:"}</span>
          {popularKeywords.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => handleKeywordClick(kw)}
              className="px-3 py-1 rounded-full bg-surface-subtle text-primary hover:bg-surface-container text-xs font-medium border border-border-warm transition-colors"
            >
              {kw}
            </button>
          ))}
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border-warm mb-6">
        <div className="flex items-center gap-2 text-sm text-on-surface">
          <span className="font-semibold text-primary">
            {query
              ? isEn
                ? `Results for "${query}":`
                : `"${query}" এর জন্য ফলাফল:`
              : isEn
              ? "All Catalog Items:"
              : "ক্যাটালগের সকল পণ্য:"}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-surface-container text-xs font-bold text-primary">
            {filteredProducts.length} {isEn ? "items" : "টি পণ্য"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Category Quick Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface-card border border-border-warm text-xs sm:text-sm text-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{isEn ? "All Categories" : "সকল ক্যাটাগরি"}</option>
            <option value="baby-care">{isEn ? "Baby Care & Feeding" : "বেবি কেয়ার ও ফিডিং"}</option>
            <option value="drinkware">{isEn ? "Hydration & Drinkware" : "হাইড্রেশন ও বোতল"}</option>
            <option value="trending">{isEn ? "Trending Finds" : "স্মার্ট গ্যাজেট"}</option>
            <option value="lifestyle">{isEn ? "Lifestyle & Home" : "লাইফস্টাইল ডেকর"}</option>
          </select>

          {/* Sort Filter */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface-card border border-border-warm text-xs sm:text-sm text-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="default">{isEn ? "Default Sorting" : "সাজানো: ডিফল্ট"}</option>
            <option value="popular">{isEn ? "Popularity" : "জনপ্রিয়তা অনুযায়ী"}</option>
            <option value="price-asc">{isEn ? "Price: Low to High" : "দাম: কম থেকে বেশি"}</option>
            <option value="price-desc">{isEn ? "Price: High to Low" : "দাম: বেশি থেকে কম"}</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-4 max-w-xl mx-auto shadow-sm">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-muted-olive">
            <span className="material-symbols-outlined text-[36px]">
              search_off
            </span>
          </div>
          <h2 className="font-headline-sm text-xl font-bold text-primary">
            {isEn ? "No products found" : "কোনো পণ্য পাওয়া যায়নি"}
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant max-w-md leading-relaxed">
            {query
              ? isEn
                ? `No products found matching "${query}". Try different keywords or browse our shop.`
                : `"${query}" সম্পর্কিত কোনো পণ্য পাওয়া যায়নি। বানান সঠিক আছে কিনা যাচাই করুন অথবা অন্য কি-ওয়ার্ড দিয়ে চেষ্টা করুন।`
              : isEn
              ? "No items match your filters."
              : "নির্বাচিত ফিল্টারে কোনো ফলাফল নেই।"}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
                setSortBy("default");
              }}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-xs sm:text-sm hover:bg-success-leaf transition-colors shadow-md active:scale-95"
            >
              {isEn ? "Reset Filters" : "সকল ফিল্টার রিসেট করুন"}
            </button>
            <Link
              href="/shop"
              className="px-5 py-2.5 rounded-xl bg-surface-subtle text-primary font-semibold text-xs sm:text-sm hover:bg-surface-container transition-colors border border-border-warm active:scale-95"
            >
              {isEn ? "Browse All Products" : "সকল পণ্য দেখুন"}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 w-full flex justify-center">
          <div className="animate-spin w-8 h-8 rounded-full border-2 border-primary border-t-transparent" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
