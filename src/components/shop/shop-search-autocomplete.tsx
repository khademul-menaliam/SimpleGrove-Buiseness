"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { useLanguage } from "@/context/language-context";
import { formatPrice } from "@/lib/utils";

interface ShopSearchAutocompleteProps {
  products: Product[];
  categories: Category[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: (val: string) => void;
  onSelectCategory: (slug: string) => void;
}

export function ShopSearchAutocomplete({
  products,
  categories,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectCategory,
}: ShopSearchAutocompleteProps) {
  const { isEn, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const popularSearches = isEn
    ? ["Baby Feeding", "Smart Flask", "Baby Bowl", "Tumbler", "Silicone Spoon"]
    : ["বেবি ফিডিং বোল", "স্মার্ট ফ্লাস্ক", "ইনসুলেটেড বোতল", "টাম্বলার", "সিলিকন চামচ"];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter products for suggestions (up to 5 items)
  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        const nameMatch = p.name.toLowerCase().includes(q) || p.nameBn.toLowerCase().includes(q);
        const skuMatch = p.sku.toLowerCase().includes(q);
        const catMatch =
          p.categorySlug.toLowerCase().includes(q) ||
          p.categoryNameBn.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q));
        return nameMatch || skuMatch || catMatch;
      })
      .slice(0, 5);
  }, [products, searchQuery]);

  // Matching categories
  const matchingCategories = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.trim().toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.nameBn.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q)
    );
  }, [categories, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    onSearchSubmit(searchQuery);
  };

  const handleSelectSuggestion = (term: string) => {
    onSearchChange(term);
    onSearchSubmit(term);
    setIsOpen(false);
  };

  const handleClear = () => {
    onSearchChange("");
    onSearchSubmit("");
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <span className="material-symbols-outlined absolute left-3.5 text-muted-olive text-[20px] pointer-events-none">
          search
        </span>
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => {
            onSearchChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setIsOpen(false);
            }
          }}
          placeholder={
            isEn
              ? "Search by product name, model SKU, or category..."
              : "পণ্য, মডেল SKU অথবা ক্যাটাগরি খুঁজুন..."
          }
          className="w-full pl-10 pr-10 py-3 bg-surface-card rounded-2xl border border-border-warm text-xs sm:text-sm text-on-surface placeholder:text-muted-olive/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-xs hover:border-bamboo-tan/70"
          aria-label={isEn ? "Search products" : "পণ্য অনুসন্ধান"}
          autoComplete="off"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={isEn ? "Clear search" : "ক্লিয়ার করুন"}
            className="absolute right-3 text-muted-olive hover:text-on-surface p-1 rounded-full hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        )}
      </form>

      {/* Autocomplete Suggestions Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface-card/95 backdrop-blur-md rounded-2xl border border-border-warm shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[75vh] flex flex-col">
          {searchQuery.trim() ? (
            <div className="overflow-y-auto divide-y divide-border-warm/60">
              {/* Category shortcuts if any matched */}
              {matchingCategories.length > 0 && (
                <div className="p-3 bg-surface-subtle/80">
                  <span className="text-[11px] font-bold text-muted-olive uppercase tracking-wider block mb-2">
                    {isEn ? "Matched Categories" : "সম্পর্কিত ক্যাটাগরি"}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {matchingCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          onSelectCategory(cat.slug);
                          setIsOpen(false);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-card border border-border-warm hover:border-primary text-primary text-xs font-semibold hover:bg-primary/5 transition-all cursor-pointer shadow-xs"
                      >
                        <span className="material-symbols-outlined text-[15px] text-bamboo-tan">
                          category
                        </span>
                        <span>{isEn ? cat.name : cat.nameBn}</span>
                        <span className="text-[10px] text-muted-olive">({cat.itemCount})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Product Matches */}
              <div className="p-2">
                <div className="flex items-center justify-between px-2 py-1 mb-1">
                  <span className="text-[11px] font-bold text-muted-olive uppercase tracking-wider">
                    {isEn ? "Product Suggestions" : "পণ্য সাজেশন"}
                  </span>
                  <span className="text-[10px] text-muted-olive font-medium">
                    {suggestions.length > 0
                      ? isEn
                        ? `${suggestions.length} products found`
                        : `${suggestions.length}টি পণ্য পাওয়া গেছে`
                      : isEn
                      ? "No direct match"
                      : "কোনো পণ্য মিলেনি"}
                  </span>
                </div>

                {suggestions.length > 0 ? (
                  <div className="space-y-1">
                    {suggestions.map((product) => {
                      const prodName = isEn ? product.name : product.nameBn;
                      const catName = isEn ? (product.categoryName || product.categoryNameBn) : product.categoryNameBn;
                      const prodImg = product.images[0]?.url || "/brand/logo.svg";

                      return (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-subtle transition-colors group/item"
                        >
                          <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-surface-container shrink-0 border border-border-warm/70">
                            <Image
                              src={prodImg}
                              alt={prodName}
                              fill
                              sizes="44px"
                              className="object-cover group-hover/item:scale-105 transition-transform"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-xs sm:text-sm font-semibold text-primary group-hover/item:text-success-leaf transition-colors truncate">
                                {prodName}
                              </p>
                              {!product.inStock && (
                                <span className="shrink-0 text-[9px] px-1.5 py-0.2 rounded bg-neutral-200 text-neutral-600 font-bold">
                                  {isEn ? "Stock Out" : "স্টক আউট"}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-muted-olive">
                              <span className="truncate">{catName}</span>
                              <span>•</span>
                              <span className="font-bold text-primary">
                                {formatPrice(product.price, { locale: language })}
                              </span>
                            </div>
                          </div>
                          <span className="material-symbols-outlined text-[18px] text-muted-olive group-hover/item:text-primary transition-colors">
                            arrow_forward
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-6 text-center text-xs text-muted-olive">
                    <span className="material-symbols-outlined text-[28px] text-muted-olive/60 block mb-1">
                      search_off
                    </span>
                    {isEn
                      ? `No products found for "${searchQuery}"`
                      : `"${searchQuery}" এর জন্য কোনো পণ্য পাওয়া যায়নি`}
                  </div>
                )}
              </div>

              {/* Action row at bottom */}
              <div className="p-2.5 bg-surface-subtle flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onSearchSubmit(searchQuery);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-primary text-on-primary font-semibold text-xs hover:bg-success-leaf transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <span className="material-symbols-outlined text-[16px]">search</span>
                  <span>
                    {isEn
                      ? `View all search results for "${searchQuery}"`
                      : `"${searchQuery}" এর সকল ফলাফল ফিল্টার করুন`}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* Default state when search input is focused but empty */
            <div className="p-4 space-y-3.5">
              <div>
                <span className="text-[11px] font-bold text-muted-olive uppercase tracking-wider block mb-2">
                  {isEn ? "Popular Searches" : "জনপ্রিয় অনুসন্ধান"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {popularSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleSelectSuggestion(term)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium bg-surface-container text-on-surface hover:bg-primary hover:text-on-primary transition-all border border-border-warm/70 cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-muted-olive uppercase tracking-wider block mb-2">
                  {isEn ? "Quick Categories" : "ক্যাটাগরি সমূহ"}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        onSelectCategory(cat.slug);
                        setIsOpen(false);
                      }}
                      className="flex items-center gap-2 p-2 rounded-xl bg-surface-container/60 hover:bg-surface-container border border-border-warm/60 text-left transition-colors cursor-pointer group"
                    >
                      <span className="material-symbols-outlined text-[18px] text-bamboo-tan group-hover:text-primary transition-colors">
                        category
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-primary truncate">
                          {isEn ? cat.name : cat.nameBn}
                        </p>
                        <p className="text-[10px] text-muted-olive">
                          {cat.itemCount}+ {isEn ? "Items" : "পণ্য"}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
