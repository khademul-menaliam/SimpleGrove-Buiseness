"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";

interface ComboOffersViewProps {
  products: Product[];
}

export function ComboOffersView({ products }: ComboOffersViewProps) {
  const comboProducts = useMemo(() => {
    const list = products.filter(
      (p) =>
        p.isCombo ||
        p.categorySlug === "combo" ||
        p.name.toLowerCase().includes("set") ||
        p.name.toLowerCase().includes("combo") ||
        p.name.toLowerCase().includes("pack") ||
        p.name.toLowerCase().includes("bundle")
    );
    return list.length > 0 ? list : products.slice(0, 8);
  }, [products]);

  return (
    <div className="min-h-screen bg-surface-cream/40 pb-20">
      {/* Hero Header */}
      <div className="bg-primary text-on-primary py-10 sm:py-14 border-b border-primary-container relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bamboo-tan/20 border border-bamboo-tan/40 text-bamboo-tan text-xs font-bold uppercase tracking-wider mb-3">
              <span className="material-symbols-outlined text-[16px]">featured_seasonal_and_gifts</span>
              🎁 Bundle & Save Mega Packages
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
              Combo Offers & Value Sets
            </h1>
            <p className="text-sm sm:text-base text-on-primary-container leading-relaxed">
              Curated bundle packages, complete feeding starter kits, and gift sets designed to give you maximum value. Buy together and save more on every order.
            </p>
          </div>
        </div>
      </div>

      {/* Coupon Callout Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="bg-gradient-to-r from-success-leaf/15 via-bamboo-tan/15 to-transparent border border-success-leaf/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3 text-left">
            <span className="w-10 h-10 rounded-xl bg-success-leaf text-white flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">local_shipping</span>
            </span>
            <div>
              <h4 className="text-sm font-bold text-primary">Free Shipping On 3+ Items</h4>
              <p className="text-xs text-neutral-600">Use coupon code <span className="font-mono font-bold text-success-leaf bg-white px-1.5 py-0.5 rounded border border-success-leaf/30">ECOFREE</span> at checkout for free nationwide delivery.</p>
            </div>
          </div>
          <Link
            href="/shop"
            className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-colors shrink-0"
          >
            Explore Catalog
          </Link>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {comboProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
