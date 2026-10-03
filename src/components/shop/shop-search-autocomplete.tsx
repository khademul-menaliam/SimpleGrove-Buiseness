"use client";

import React, { useRef } from "react";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { useLanguage } from "@/context/language-context";

interface ShopSearchAutocompleteProps {
  products: Product[];
  categories: Category[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: (val: string) => void;
  onSelectCategory?: (slug: string) => void;
}

export function ShopSearchAutocomplete({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
}: ShopSearchAutocompleteProps) {
  const { isEn } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  const handleClear = () => {
    onSearchChange("");
    onSearchSubmit("");
    inputRef.current?.focus();
  };

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className="relative flex items-center bg-surface-card rounded-xl border border-border-warm shadow-xs hover:border-bamboo-tan/70 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all p-0.5 sm:p-1"
      >
        <span className="material-symbols-outlined pl-2.5 sm:pl-3 text-muted-olive text-[18px] sm:text-[20px] pointer-events-none shrink-0">
          search
        </span>
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={
            isEn
              ? "Search products, SKU, category..."
              : "পণ্য, SKU অথবা ক্যাটাগরি খুঁজুন..."
          }
          className="w-full px-2 sm:px-3 py-1.5 sm:py-1.5 bg-transparent text-xs sm:text-sm text-on-surface placeholder:text-muted-olive/70 focus:outline-none font-medium"
          aria-label={isEn ? "Search products" : "পণ্য অনুসন্ধান"}
          autoComplete="off"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={isEn ? "Clear search" : "ক্লিয়ার করুন"}
            className="mr-1 text-muted-olive hover:text-on-surface p-1 rounded-full hover:bg-surface-container transition-colors shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] sm:text-[18px]">close</span>
          </button>
        )}
        <button
          type="submit"
          className="flex items-center gap-1 px-3 sm:px-4 py-1.5 bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs rounded-lg shadow-xs transition-colors shrink-0 cursor-pointer"
          aria-label={isEn ? "Search" : "খুঁজুন"}
        >
          <span className="material-symbols-outlined text-[16px] sm:text-[18px]">search</span>
          <span className="inline">{isEn ? "Search" : "খুঁজুন"}</span>
        </button>
      </form>
    </div>
  );
}
