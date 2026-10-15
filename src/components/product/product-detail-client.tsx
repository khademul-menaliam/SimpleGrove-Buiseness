"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product } from "@/types/product";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { getEffectivePrice } from "@/lib/pricing";
import { analytics } from "@/lib/analytics/events";
import { ProductGallery } from "./product-gallery";
import { ProductTabs } from "./product-tabs";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, toggleWishlist, isInWishlist, addRecentlyViewed } = useCart();
  const [qty, setQty] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [isDirectOrdering, setIsDirectOrdering] = useState(false);
  const isWish = isInWishlist(product.id);

  // Multi-tier price resolver
  const effective = getEffectivePrice(product);

  useEffect(() => {
    router.prefetch("/checkout");
    analytics.viewContent(product);
    addRecentlyViewed(product.id);
  }, [product, router, addRecentlyViewed]);

  const productName = product.name;
  const features: string[] = product.features || [];

  const handleDirectOrder = () => {
    setIsDirectOrdering(true);
    addItem(product, qty);
    router.push("/checkout");
  };

  const handleAddToCart = () => {
    setIsAdding(true);
    setTimeout(() => {
      addItem(product, qty);
      setIsAdding(false);
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 1600);
    }, 120);
  };

  return (
    <div className="w-full space-y-6 sm:space-y-10 max-w-5xl mx-auto">
      {/* Top Section: Gallery + Clean Informative Product Details */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-start">
        {/* Left: Gallery Column (6 cols on md, 5 cols on lg) */}
        <div className="md:col-span-6 lg:col-span-5 w-full">
          <ProductGallery images={product.images} />
        </div>

        {/* Right: Clean Informative Product Details (6 cols on md, 7 cols on lg) */}
        <div className="md:col-span-6 lg:col-span-7 flex flex-col gap-1.5 sm:gap-2">
          {/* Product Title */}
          <h1 className="font-headline-lg text-base sm:text-xl lg:text-2xl font-bold text-primary tracking-tight leading-snug">
            {productName}
          </h1>

          {/* Rating, Reviews & Wishlist Row */}
          <div className="flex items-center justify-between gap-2 pb-1 border-b border-border-warm/60">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs">
              <div className="flex items-center text-bamboo-tan">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined text-[14px] sm:text-[15px]"
                    style={{
                      fontVariationSettings:
                        i < Math.floor(product.rating) ? "'FILL' 1" : "'FILL' 0",
                    }}
                  >
                    star
                  </span>
                ))}
              </div>
              <span className="font-bold text-primary">{product.rating.toFixed(1)}</span>
              <span className="text-muted-olive">({product.reviewCount} Reviews)</span>
            </div>

            {/* Wishlist Button */}
            <button
              type="button"
              aria-label={isWish ? "Remove from wishlist" : "Add to wishlist"}
              title={isWish ? "Remove from wishlist" : "Add to wishlist"}
              onClick={() => toggleWishlist(product.id)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border transition-all flex items-center justify-center cursor-pointer shrink-0 ${
                isWish
                  ? "bg-error-container/40 text-error border-error/30"
                  : "bg-surface-subtle text-muted-olive hover:text-error border-border-warm hover:bg-white"
              }`}
            >
              <span
                className="material-symbols-outlined text-[16px] sm:text-[18px]"
                style={{ fontVariationSettings: isWish ? "'FILL' 1" : "'FILL' 0" }}
              >
                favorite
              </span>
            </button>
          </div>

          {/* Clean Inline Badges */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs py-0.5">
            <span className="px-2 py-0.5 rounded-md bg-success-leaf/10 text-success-leaf font-bold">
              {product.inStock !== false ? "In Stock" : "Out of Stock"}
            </span>
            <span className="text-neutral-300">•</span>
            <span className="text-muted-olive">
              SKU: <strong className="text-primary font-semibold">{product.sku}</strong>
            </span>
            <span className="text-neutral-300">•</span>
            <span className="text-muted-olive">
              Warranty: <strong className="text-primary font-semibold">7 Days</strong>
            </span>
          </div>

          {/* Concise Feature Bullets */}
          <div className="py-0.5 text-[11px] sm:text-xs text-on-surface/90 space-y-0.5">
            {features.length > 0 ? (
              features.slice(0, 2).map((f, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="text-success-leaf font-bold">✓</span>
                  <span className="truncate">{f}</span>
                </div>
              ))
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="text-success-leaf font-bold">✓</span>
                  <span>100% Food-Grade Safe Material</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-success-leaf font-bold">✓</span>
                  <span>Cash on Delivery Available Nationwide</span>
                </div>
              </>
            )}
          </div>

          {/* Price & Quantity Row (Preserving pricing position) */}
          <div className="py-1.5 sm:py-2 border-y border-border-warm flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-1.5 sm:gap-2.5">
              <span className="font-price-lg text-lg xs:text-xl sm:text-3xl font-bold text-primary">
                {formatPrice(effective.price, { locale: "en" })}
              </span>
              {effective.originalPrice && effective.originalPrice > effective.price && (
                <>
                  <span className="text-[11px] sm:text-sm text-muted-olive line-through font-medium">
                    {formatPrice(effective.originalPrice, { locale: "en" })}
                  </span>
                  {effective.badge && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full font-bold text-[9px] sm:text-[10px] ${
                        effective.tier === "clearance"
                          ? "bg-amber-600 text-white animate-pulse"
                          : effective.tier === "flash"
                          ? "bg-error text-white"
                          : "bg-secondary text-on-secondary"
                      }`}
                    >
                      {effective.badge}
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Compact Quantity Stepper */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] sm:text-xs font-semibold text-muted-olive hidden xs:inline">Qty:</span>
              <div className="flex items-center rounded-lg sm:rounded-xl bg-surface-subtle p-0.5 border border-border-warm">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center text-primary hover:bg-surface-container rounded-md active:scale-95 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px] sm:text-[16px]">remove</span>
                </button>
                <span className="w-6 sm:w-8 text-center text-xs font-bold text-primary">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty(qty + 1)}
                  className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center text-primary hover:bg-surface-container rounded-md active:scale-95 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px] sm:text-[16px]">add</span>
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons: Affiliate External Link OR Standard Add to Cart & Buy Now */}
          {product.isAffiliate ? (
            <div className="flex flex-col gap-2 pt-1">
              <a
                href={product.affiliateUrl || "#"}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-success-leaf text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-98"
              >
                <span>{product.affiliateButtonText || `Buy on ${product.affiliatePartner || "Partner Store"}`}</span>
                <span className="material-symbols-outlined text-[18px]">open_in_new</span>
              </a>
              <div className="flex items-center justify-between text-[11px] text-muted-olive px-1">
                <span>Direct partner listing on <strong>{product.affiliatePartner || "Partner Store"}</strong></span>
                <Link href="/affiliate" className="text-primary hover:underline font-semibold">
                  Browse All Affiliate Items →
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding}
                className={`py-2 xs:py-2.5 sm:py-3 px-2 sm:px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all border active:scale-95 cursor-pointer disabled:opacity-85 ${
                  isAdded
                    ? "bg-success-leaf text-white border-success-leaf shadow-xs"
                    : "bg-surface-subtle text-primary hover:bg-surface-container border-border-warm hover:border-stone-300"
                }`}
              >
                {isAdding ? (
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : isAdded ? (
                  <>
                    <span className="material-symbols-outlined text-[16px] sm:text-[18px]">check_circle</span>
                    <span>Added!</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px] sm:text-[18px]">shopping_basket</span>
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDirectOrder}
                disabled={isDirectOrdering}
                className="py-2 xs:py-2.5 sm:py-3 px-2 sm:px-3 rounded-xl bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 cursor-pointer disabled:opacity-85 transition-all"
              >
                {isDirectOrdering ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Buy Now</span>
                )}
              </button>
            </div>
          )}

          {/* Order by Call Banner */}
          <a
            href={`tel:${siteConfig.hotline}`}
            className="flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2 px-3 rounded-xl bg-surface-subtle hover:bg-surface-container text-primary transition-colors border border-border-warm text-[10px] xs:text-[11px] sm:text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-[14px] sm:text-[16px] text-secondary">
              call
            </span>
            <span>
              Order by Call: <strong>{siteConfig.hotline}</strong>
            </span>
          </a>
        </div>
      </div>

      {/* Detailed Tabs Section */}
      <ProductTabs product={product} />
    </div>
  );
}

