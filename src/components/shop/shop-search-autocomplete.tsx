"use client";

import React, { useRef } from "react";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { Search, X } from "lucide-react";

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
        className="relative flex items-center bg-white rounded-xl border border-gray-200 shadow-xs hover:border-emerald-300 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all p-0.5 sm:p-1"
      >
        <Search className="w-4.5 h-4.5 ml-2.5 sm:ml-3 text-gray-400 pointer-events-none shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search products, SKU, category..."
          className="w-full px-2 sm:px-3 py-1.5 sm:py-1.5 bg-transparent text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none font-medium"
          aria-label="Search products"
          autoComplete="off"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="mr-1 text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          className="flex items-center gap-1 px-3 sm:px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors shrink-0 cursor-pointer"
          aria-label="Search"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="inline">Search</span>
        </button>
      </form>
    </div>
  );
}

