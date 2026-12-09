"use client";

import React, { useState, useMemo } from "react";
import { Product } from "@/types/product";
import { Check, Sparkles, ShieldCheck, Star, Tag } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { getEffectivePrice } from "@/lib/pricing";

export function ProductTabs({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState<"description" | "specifications" | "care" | "reviews">("description");

  const description = product.description;
  const features: string[] = product.features || [];
  const specs = product.specifications || [];
  const careGuide = product.careGuide;

  const effective = useMemo(() => getEffectivePrice(product), [product]);
  const discountPercent = useMemo(() => {
    if (effective.originalPrice && effective.originalPrice > effective.price) {
      return Math.round(((effective.originalPrice - effective.price) / effective.originalPrice) * 100);
    }
    return 0;
  }, [effective]);

  const tabItems: Array<{ key: typeof activeTab; label: string; badge?: number }> = [
    { key: "description", label: "Description" },
    { key: "specifications", label: "Specifications" },
    { key: "care", label: "Care & Usage" },
    { key: "reviews", label: "Reviews", badge: product.reviewCount },
  ];

  return (
    <div className="w-full bg-white rounded-xl sm:rounded-2xl border border-border-warm shadow-2xs overflow-hidden">
      {/* Clean Evaly-style Underline Tabs */}
      <div className="flex items-center gap-4 sm:gap-7 px-4 sm:px-6 border-b border-border-warm overflow-x-auto no-scrollbar">
        {tabItems.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative py-3.5 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                isActive ? "text-ink" : "text-ink-muted hover:text-brand"
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? "bg-brand text-white" : "bg-brand-soft text-brand"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-0 h-[2.5px] bg-brand rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-4 sm:p-6">
        {/* Tab 1: Description (Scannable Spec Bullets + Description + Checkmarks) */}
        {activeTab === "description" && (
          <div className="space-y-5 text-xs sm:text-sm text-ink leading-relaxed">
            {specs.length > 0 && (
              <ul className="space-y-2.5 list-none">
                {specs.map((spec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Tag className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-ink">{spec.label}:</span>{" "}
                      <span className="text-gray-700">{spec.value}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {description && (
              <p className="whitespace-pre-line text-gray-700">{description}</p>
            )}

            {/* Easy-to-read Value Checkmarks */}
            <ul className="space-y-2 pt-2 border-t border-border-warm/70 list-none">
              {discountPercent > 0 && effective.originalPrice && (
                <li className="flex items-start gap-2 text-gray-800">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Save {discountPercent}% — down from{" "}
                    {formatPrice(effective.originalPrice, { locale: "en" })}
                  </span>
                </li>
              )}
              <li className="flex items-start gap-2 text-gray-800">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Cash on Delivery — pay only when it arrives</span>
              </li>
              {features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2 text-gray-800">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Tab 2: Specifications Table */}
        {activeTab === "specifications" && (
          <div className="space-y-3">
            {specs.length > 0 ? (
              <div className="rounded-xl border border-border-warm overflow-hidden">
                <div className="divide-y divide-border-warm text-xs sm:text-sm">
                  {specs.map((spec, idx) => (
                    <div
                      key={idx}
                      className={`grid grid-cols-12 gap-2 sm:gap-4 px-3 sm:px-4 py-2.5 sm:py-3 ${
                        idx % 2 === 0 ? "bg-surface-subtle/70" : "bg-white"
                      }`}
                    >
                      <span className="col-span-5 sm:col-span-4 font-semibold text-ink-muted">
                        {spec.label}
                      </span>
                      <span className="col-span-7 sm:col-span-8 font-medium text-ink">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-ink-muted">
                No detailed specifications listed for this product yet.
              </p>
            )}
          </div>
        )}

        {/* Tab 3: Care & Usage */}
        {activeTab === "care" && (
          <div className="max-w-3xl space-y-4 text-gray-700 text-xs sm:text-sm leading-relaxed">
            <h2 className="text-sm sm:text-base font-bold text-ink">
              Product Care &amp; Usage Guidelines
            </h2>
            <p>{careGuide || "Handle with care and follow standard cleaning instructions."}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-brand shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-ink text-xs sm:text-sm">
                    Regular Cleaning &amp; Maintenance
                  </h4>
                  <p className="text-xs text-ink-muted mt-1">
                    Wipe with a clean microfiber cloth or mild cleaner. Keep electronics and ports dry.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-brand shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-ink text-xs sm:text-sm">
                    Safe Storage &amp; Handling
                  </h4>
                  <p className="text-xs text-ink-muted mt-1">
                    Store in a cool, dry area away from direct heat, open flames, and excessive moisture.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Reviews */}
        {activeTab === "reviews" && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-warm">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-ink">
                  Verified Customer Feedback
                </h2>
                <p className="text-xs sm:text-sm text-ink-muted">
                  {`Average Rating: ${product.rating.toFixed(1)} / 5.0 (${product.reviewCount} verified reviews)`}
                </p>
              </div>
              <div className="flex items-center text-accent">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 sm:w-5 sm:h-5 fill-accent text-accent" />
                ))}
              </div>
            </div>

            <div className="space-y-3.5">
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 sm:p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xs">
                          {rev.author[0]}
                        </div>
                        <div>
                          <span className="font-semibold text-ink text-xs sm:text-sm block">
                            {rev.author}
                          </span>
                          <span className="text-[11px] text-ink-muted">
                            {rev.location} {rev.verifiedPurchase && "• Verified Buyer"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center text-amber-400">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-700 italic leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs sm:text-sm text-ink-muted">
                  No written reviews yet for this product. Be the first to share your experience after receiving your order!
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
