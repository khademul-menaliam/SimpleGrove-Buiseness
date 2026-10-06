"use client";

import React, { useMemo } from "react";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";

interface BestSellersViewProps {
  products: Product[];
}

export function BestSellersView({ products }: BestSellersViewProps) {
  const bestSellers = useMemo(() => {
    const list = products.filter((p) => p.isBestSeller || (p.rating >= 4.8 && p.reviewCount >= 10));
    return list.length > 0 ? list : products.slice(0, 8);
  }, [products]);

  return (
    <div className="min-h-screen bg-surface-cream/40 pb-20">
      {/* Hero Header */}
      <div className="bg-primary text-on-primary py-10 sm:py-14 border-b border-primary-container relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bamboo-tan/20 border border-bamboo-tan/40 text-bamboo-tan text-xs font-bold uppercase tracking-wider mb-3">
              <span className="material-symbols-outlined text-[16px]">military_tech</span>
              🔥 Top Customer Favorites & Bestsellers
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
              Best Selling Products
            </h1>
            <p className="text-sm sm:text-base text-on-primary-container leading-relaxed">
              Our most loved and highest-rated daily essentials. Tested and recommended by thousands of happy families across Bangladesh.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-border-warm">
          <p className="text-xs sm:text-sm text-neutral-600 font-medium">
            Showing <span className="font-bold text-primary">{bestSellers.length}</span> verified customer favorite products
          </p>
          <div className="flex items-center gap-1 text-xs font-semibold text-success-leaf bg-success-leaf/10 px-3 py-1 rounded-full border border-success-leaf/20">
            <span className="material-symbols-outlined text-[14px]">star</span>
            <span>4.8+ Average Rating</span>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
