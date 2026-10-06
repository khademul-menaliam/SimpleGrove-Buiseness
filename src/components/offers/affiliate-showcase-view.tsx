"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { AffiliateProduct } from "@/data/affiliate-products";
import { ProductCard } from "@/components/product/product-card";
import { formatPrice } from "@/lib/utils";

interface AffiliateShowcaseViewProps {
  products: AffiliateProduct[];
}

export function AffiliateShowcaseView({ products }: AffiliateShowcaseViewProps) {
  const [selectedPartner, setSelectedPartner] = useState<string>("all");
  const [activeModalProduct, setActiveModalProduct] = useState<AffiliateProduct | null>(null);

  const partners = useMemo(() => {
    const list = Array.from(new Set(products.map((p) => p.affiliatePartner)));
    return ["all", ...list];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedPartner === "all") return products;
    return products.filter((p) => p.affiliatePartner === selectedPartner);
  }, [products, selectedPartner]);

  return (
    <div className="min-h-screen bg-surface-cream/40 pb-20">
      {/* Hero Header */}
      <div className="bg-primary text-on-primary py-10 sm:py-14 border-b border-primary-container relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-success-leaf/20 border border-success-leaf/40 text-bamboo-tan text-xs font-bold uppercase tracking-wider mb-3">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              🔗 Curated Partner Recommendations
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
              Affiliate Items
            </h1>
            <p className="text-sm sm:text-base text-on-primary-container leading-relaxed">
              Curated daily essentials and gadgets tested and recommended by SimpleGrove. Click any card to preview quick details or purchase directly from the partner store.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        {/* Simple Platform Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-border-warm">
          <div className="flex flex-wrap items-center gap-2">
            {partners.map((partner) => (
              <button
                key={partner}
                onClick={() => setSelectedPartner(partner)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  selectedPartner === partner
                    ? "bg-primary text-white shadow-xs"
                    : "bg-white text-neutral-700 hover:bg-neutral-100 border border-border-warm"
                }`}
              >
                {partner === "all" ? "All Items" : partner}
              </button>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-neutral-600 font-medium">
            Showing <span className="font-bold text-primary">{filteredProducts.length}</span> items
          </p>
        </div>

        {/* Standard Unified Product Grid (Clicking card opens the small pop-up) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onCardClick={(prod) => setActiveModalProduct(prod as AffiliateProduct)}
            />
          ))}
        </div>
      </div>

      {/* Small Quick-Details Pop-up Modal */}
      {activeModalProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setActiveModalProduct(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl relative border border-border-warm"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setActiveModalProduct(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-700 transition-colors cursor-pointer z-10"
              aria-label="Close pop-up"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>

            {/* Partner & Category Header */}
            <div className="flex items-center gap-2 mb-2 pr-8">
              <span className="px-2 py-0.5 rounded-md bg-charcoal-deep text-white text-[10px] font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px] text-bamboo-tan">storefront</span>
                <span>{activeModalProduct.affiliatePartner}</span>
              </span>
              <span className="text-[10px] text-success-leaf font-bold uppercase tracking-wider truncate">
                {activeModalProduct.categoryName}
              </span>
            </div>

            {/* Product Image */}
            <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-surface-subtle mb-4 border border-border-warm/80">
              {activeModalProduct.images && activeModalProduct.images[0] && (
                <Image
                  src={activeModalProduct.images[0].url}
                  alt={activeModalProduct.name}
                  fill
                  className="object-cover"
                />
              )}
              {activeModalProduct.discountBadge && (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[10px] font-bold shadow-xs">
                  {activeModalProduct.discountBadge}
                </span>
              )}
            </div>

            {/* Product Title */}
            <h3 className="text-sm sm:text-base font-bold text-primary mb-1.5 leading-snug">
              {activeModalProduct.name}
            </h3>

            {/* Rating */}
            <div className="flex items-center gap-1 text-xs text-neutral-600 mb-3">
              <div className="flex items-center text-bamboo-tan">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined text-[13px]"
                    style={{
                      fontVariationSettings:
                        i < Math.floor(activeModalProduct.rating) ? "'FILL' 1" : "'FILL' 0",
                    }}
                  >
                    star
                  </span>
                ))}
              </div>
              <span className="font-bold text-primary">{activeModalProduct.rating}</span>
              <span className="text-muted-olive text-[11px]">({activeModalProduct.reviewCount || 100}+ reviews)</span>
            </div>

            {/* Price Row */}
            <div className="flex items-baseline gap-2 py-2 border-y border-border-warm mb-3">
              <span className="text-xs text-neutral-500 font-medium">Price:</span>
              <span className="text-lg font-bold text-primary">{formatPrice(activeModalProduct.price)}</span>
              {activeModalProduct.compareAtPrice && (
                <span className="text-xs text-neutral-400 line-through">
                  {formatPrice(activeModalProduct.compareAtPrice)}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-xs text-neutral-600 leading-relaxed mb-3">
              {activeModalProduct.shortDescription || activeModalProduct.description}
            </p>

            {/* Feature Highlights */}
            {activeModalProduct.features && activeModalProduct.features.length > 0 && (
              <div className="space-y-1 mb-5 bg-surface-cream/50 p-3 rounded-xl border border-border-warm/60">
                {activeModalProduct.features.slice(0, 3).map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-[11px] text-neutral-700">
                    <span className="text-success-leaf font-bold">✓</span>
                    <span className="truncate">{feat}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveModalProduct(null)}
                className="py-2.5 px-4 rounded-xl border border-border-warm text-neutral-600 hover:bg-neutral-100 text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
              <a
                href={activeModalProduct.affiliateUrl || "#"}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex-1 py-2.5 px-4 rounded-xl bg-primary hover:bg-success-leaf text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <span>{activeModalProduct.affiliateButtonText || `Buy on ${activeModalProduct.affiliatePartner}`}</span>
                <span className="material-symbols-outlined text-[14px]">open_in_new</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
