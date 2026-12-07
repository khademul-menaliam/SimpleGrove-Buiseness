"use client";

import React, { useState } from "react";
import { Product } from "@/types/product";
import { CheckCircle2, SlidersHorizontal, Sparkles, ShieldCheck, Star } from "lucide-react";

export function ProductTabs({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState<"description" | "care" | "reviews">("description");

  const productName = product.name;
  const description = product.description;
  const features: string[] = product.features || [];
  const careGuide = product.careGuide;

  return (
    <div className="w-full bg-surface-card rounded-xl sm:rounded-2xl p-3.5 sm:p-6 border border-border-warm/80 shadow-2xs">
      {/* Tab Buttons Header (Grid on mobile to fit 100% without overflowing/clipping) */}
      <div className="grid grid-cols-3 gap-1 sm:gap-2 pb-3 border-b border-border-warm">
        <button
          onClick={() => setActiveTab("description")}
          className={`py-2 px-1.5 sm:px-4 rounded-lg sm:rounded-xl text-[11px] xs:text-xs sm:text-sm font-bold transition-all text-center truncate cursor-pointer ${
            activeTab === "description"
              ? "bg-primary text-on-primary shadow-xs"
              : "text-muted-olive hover:text-primary hover:bg-surface-subtle"
          }`}
        >
          <span className="sm:hidden">Details</span>
          <span className="hidden sm:inline">Description & Specs</span>
        </button>

        <button
          onClick={() => setActiveTab("care")}
          className={`py-2 px-1.5 sm:px-4 rounded-lg sm:rounded-xl text-[11px] xs:text-xs sm:text-sm font-bold transition-all text-center truncate cursor-pointer ${
            activeTab === "care"
              ? "bg-primary text-on-primary shadow-xs"
              : "text-muted-olive hover:text-primary hover:bg-surface-subtle"
          }`}
        >
          <span className="sm:hidden">Care</span>
          <span className="hidden sm:inline">Care & Usage</span>
        </button>

        <button
          onClick={() => setActiveTab("reviews")}
          className={`py-2 px-1.5 sm:px-4 rounded-lg sm:rounded-xl text-[11px] xs:text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1 sm:gap-1.5 truncate cursor-pointer ${
            activeTab === "reviews"
              ? "bg-primary text-on-primary shadow-xs"
              : "text-muted-olive hover:text-primary hover:bg-surface-subtle"
          }`}
        >
          <span>Reviews</span>
          <span
            className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              activeTab === "reviews"
                ? "bg-white/20 text-white"
                : "bg-primary/10 text-primary"
            }`}
          >
            {product.reviewCount}
          </span>
        </button>
      </div>

      {/* Tab 1: Description & Specs */}
      {activeTab === "description" && (
        <div className="pt-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-7 space-y-4 text-gray-700 text-sm sm:text-base leading-relaxed">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              {productName}
            </h2>
            <p className="whitespace-pre-line">{description}</p>

            {features.length > 0 && (
              <div className="pt-2">
                <h3 className="text-base text-gray-900 font-semibold mb-3">
                  Key Features & Highlights:
                </h3>
                <ul className="space-y-2 list-none text-sm text-gray-700">
                  {features.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4.5 h-4.5 text-secondary shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Technical Specifications Table */}
          {product.specifications && product.specifications.length > 0 && (
            <div className="md:col-span-5 bg-surface-subtle p-5 rounded-xl border border-border-warm space-y-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <SlidersHorizontal className="w-4.5 h-4.5 text-secondary" />
                <span>Specifications</span>
              </h3>
              <div className="divide-y divide-border-warm text-sm">
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="py-2.5 flex justify-between gap-2">
                    <span className="text-muted-olive">{spec.label}:</span>
                    <span className="font-semibold text-gray-900 text-right">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Care Guide */}
      {activeTab === "care" && (
        <div className="pt-6 max-w-3xl space-y-4 text-gray-700 leading-relaxed">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">
            Product Care & Usage Guidelines
          </h2>
          <p className="text-base">{careGuide}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm flex items-start gap-3">
              <Sparkles className="w-6 h-6 text-secondary shrink-0" />
              <div>
                <h4 className="font-semibold text-gray-900 text-sm">
                  Regular Cleaning & Maintenance
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  Wipe with a clean, microfiber cloth or mild cleaner. Keep electronics and ports dry.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-secondary shrink-0" />
              <div>
                <h4 className="font-semibold text-gray-900 text-sm">
                  Safe Storage & Handling
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  Store in a cool, dry area away from direct heat, open flames, and excessive moisture.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Reviews */}
      {activeTab === "reviews" && (
        <div className="pt-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-warm">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                Verified Customer Feedback
              </h2>
              <p className="text-sm text-gray-500">
                {`Average Rating: ${product.rating.toFixed(1)} / 5.0 (${product.reviewCount} verified reviews)`}
              </p>
            </div>
            <div className="flex items-center text-secondary">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-secondary text-secondary" />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">
                        {rev.author[0]}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-900 text-sm block">
                          {rev.author}
                        </span>
                        <span className="text-xs text-gray-500">
                          {rev.location} {rev.verifiedPurchase && "• Verified Buyer"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 italic leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">
                No written reviews yet for this product. Be the first to share your experience after receiving your order!
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

