"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";
import { FlashSaleCountdown } from "@/components/home/flash-sale-countdown";

interface FlashSaleViewProps {
  products: Product[];
}

export function FlashSaleView({ products }: FlashSaleViewProps) {
  const [selectedFilter, setSelectedFilter] = useState<"all" | "high-discount" | "under-1500">("all");

  const flashSaleItems = useMemo(() => {
    const discounted = products.filter(
      (p) => (p.compareAtPrice && p.compareAtPrice > p.price) || p.discountBadge || p.isFlashSale
    );
    const list = discounted.length > 0 ? discounted : products.slice(0, 10);

    if (selectedFilter === "high-discount") {
      return list.filter((p) => {
        if (!p.compareAtPrice) return false;
        const percent = Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100);
        return percent >= 20;
      });
    }
    if (selectedFilter === "under-1500") {
      return list.filter((p) => p.price <= 1500);
    }
    return list;
  }, [products, selectedFilter]);

  return (
    <div className="min-h-screen bg-surface-cream/40 pb-20">
      {/* Hero Header */}
      <div className="bg-primary text-on-primary py-10 sm:py-14 border-b border-primary-container relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-success-leaf/30 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-error/20 border border-error/40 text-error-light text-xs font-bold uppercase tracking-wider mb-3">
                <span className="w-2 h-2 rounded-full bg-error animate-ping" />
                ⚡ Limited Time Mega Deals
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
                Flash Sale & Special Offers
              </h1>
              <p className="text-sm sm:text-base text-on-primary-container leading-relaxed">
                Grab exclusive limited-stock deals on baby feeding sets, thermal hydration flasks, and daily essentials with cash on delivery nationwide.
              </p>
            </div>

            {/* Countdown Widget */}
            <div className="bg-primary-container/80 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-bamboo-tan/30 shadow-md flex flex-col items-center gap-2 shrink-0">
              <span className="text-xs font-bold uppercase tracking-wider text-bamboo-tan flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">timer</span>
                Deals End In:
              </span>
              <FlashSaleCountdown />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-border-warm">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedFilter("all")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                selectedFilter === "all"
                  ? "bg-primary text-white shadow-xs"
                  : "bg-white text-neutral-700 hover:bg-neutral-100 border border-border-warm"
              }`}
            >
              All Flash Deals ({products.length})
            </button>
            <button
              onClick={() => setSelectedFilter("high-discount")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                selectedFilter === "high-discount"
                  ? "bg-primary text-white shadow-xs"
                  : "bg-white text-neutral-700 hover:bg-neutral-100 border border-border-warm"
              }`}
            >
              🔥 20%+ Savings
            </button>
            <button
              onClick={() => setSelectedFilter("under-1500")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                selectedFilter === "under-1500"
                  ? "bg-primary text-white shadow-xs"
                  : "bg-white text-neutral-700 hover:bg-neutral-100 border border-border-warm"
              }`}
            >
              Under ৳1,500
            </button>
          </div>

          <p className="text-xs sm:text-sm text-neutral-600 font-medium">
            Showing <span className="font-bold text-primary">{flashSaleItems.length}</span> special offer products
          </p>
        </div>

        {/* Product Grid */}
        {flashSaleItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {flashSaleItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-border-warm p-8">
            <span className="material-symbols-outlined text-4xl text-muted-olive mb-2">shopping_bag</span>
            <h3 className="text-base font-bold text-primary">No products found in this filter</h3>
            <p className="text-xs text-neutral-500 mt-1 mb-4">Try selecting All Flash Deals to see all available discounted items.</p>
            <button
              onClick={() => setSelectedFilter("all")}
              className="px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold"
            >
              Show All Deals
            </button>
          </div>
        )}

        {/* Guarantee Banner */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white border border-border-warm flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-success-leaf/10 flex items-center justify-center text-success-leaf shrink-0">
              <span className="material-symbols-outlined text-[22px]">local_shipping</span>
            </span>
            <div>
              <h4 className="text-xs font-bold text-primary">Fast Dispatch</h4>
              <p className="text-[11px] text-neutral-500">24-48 hours inside Dhaka, nationwide courier.</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-border-warm flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-bamboo-tan/20 flex items-center justify-center text-wood-brown shrink-0">
              <span className="material-symbols-outlined text-[22px]">payments</span>
            </span>
            <div>
              <h4 className="text-xs font-bold text-primary">Cash On Delivery</h4>
              <p className="text-[11px] text-neutral-500">Check package before payment at doorstep.</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-border-warm flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-[22px]">verified</span>
            </span>
            <div>
              <h4 className="text-xs font-bold text-primary">100% Quality Verified</h4>
              <p className="text-[11px] text-neutral-500">Safe food-grade materials & guaranteed safety.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
