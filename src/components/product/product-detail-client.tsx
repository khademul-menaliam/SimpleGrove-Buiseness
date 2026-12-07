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
import { Star, Heart, Plus, Minus, ExternalLink, Check, PhoneCall } from "lucide-react";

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
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
        {/* Left: Gallery Column (6 cols on md, 5 cols on lg) */}
        <div className="md:col-span-6 lg:col-span-5 w-full">
          <ProductGallery images={product.images} />
        </div>

        {/* Right: Clean Informative Product Details (6 cols on md, 7 cols on lg) */}
        <div className="md:col-span-6 lg:col-span-7 flex flex-col gap-2">
          {/* Product Title */}
          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 tracking-tight leading-snug">
            {productName}
          </h1>

          {/* Rating, Reviews & Wishlist Row */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
            <div className="flex items-center gap-1.5 text-xs">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.floor(product.rating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-gray-900">{product.rating.toFixed(1)}</span>
              <span className="text-gray-500">({product.reviewCount} Reviews)</span>
            </div>

            {/* Wishlist Button */}
            <button
              type="button"
              aria-label={isWish ? "Remove from wishlist" : "Add to wishlist"}
              title={isWish ? "Remove from wishlist" : "Add to wishlist"}
              onClick={() => toggleWishlist(product.id)}
              className={`w-8 h-8 rounded-full border transition-all flex items-center justify-center cursor-pointer shrink-0 ${
                isWish
                  ? "bg-red-50 text-red-500 border-red-200"
                  : "bg-gray-50 text-gray-400 hover:text-red-500 border-gray-200 hover:bg-white"
              }`}
            >
              <Heart className={`w-4 h-4 ${isWish ? "fill-red-500 text-red-500" : ""}`} />
            </button>
          </div>

          {/* Clean Inline Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs py-0.5">
            <span className="px-2 py-0.5 rounded-md bg-surface-subtle text-primary font-bold border border-border-warm">
              {product.inStock !== false ? "In Stock" : "Out of Stock"}
            </span>
            <span className="text-gray-300">•</span>
            <span className="text-gray-500">
              SKU: <strong className="text-gray-900 font-semibold">{product.sku}</strong>
            </span>
            <span className="text-gray-300">•</span>
            <span className="text-gray-500">
              Warranty: <strong className="text-gray-900 font-semibold">7 Days</strong>
            </span>
          </div>

          {/* Concise Feature Bullets */}
          <div className="py-1 text-xs text-gray-600 space-y-1">
            {features.length > 0 ? (
              features.slice(0, 2).map((f, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="text-secondary font-bold">✓</span>
                  <span className="truncate">{f}</span>
                </div>
              ))
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="text-secondary font-bold">✓</span>
                  <span>100% Quality & Authenticity Guarantee</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-secondary font-bold">✓</span>
                  <span>Cash on Delivery Available Nationwide</span>
                </div>
              </>
            )}
          </div>

          {/* Price & Quantity Row */}
          <div className="py-2.5 border-y border-gray-100 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-primary">
                {formatPrice(effective.price, { locale: "en" })}
              </span>
              {effective.originalPrice && effective.originalPrice > effective.price && (
                <>
                  <span className="text-xs sm:text-sm text-gray-400 line-through font-medium">
                    {formatPrice(effective.originalPrice, { locale: "en" })}
                  </span>
                  {effective.badge && (
                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-secondary text-white">
                      {effective.badge}
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Compact Quantity Stepper */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500">Qty:</span>
              <div className="flex items-center rounded-lg bg-gray-50 p-0.5 border border-gray-200">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-7 h-7 flex items-center justify-center text-gray-700 hover:bg-gray-200 rounded active:scale-95 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-xs font-bold text-gray-900">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty(qty + 1)}
                  className="w-7 h-7 flex items-center justify-center text-gray-700 hover:bg-gray-200 rounded active:scale-95 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons: Add to Cart & Order Now */}
          {product.isAffiliate ? (
            <div className="flex flex-col gap-2 pt-1">
              <a
                href={product.affiliateUrl || "#"}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary-container text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98"
              >
                <span>{product.affiliateButtonText || `Buy on ${product.affiliatePartner || "Partner Store"}`}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <div className="flex items-center justify-between text-[11px] text-gray-500 px-1">
                <span>Direct partner listing on <strong>{product.affiliatePartner || "Partner Store"}</strong></span>
                <Link href="/affiliate" className="text-primary hover:underline font-semibold">
                  Browse All Affiliate Items →
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding}
                className={`py-2.5 sm:py-3 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all border active:scale-95 cursor-pointer disabled:opacity-85 ${
                  isAdded
                    ? "bg-primary text-white border-primary shadow-xs"
                    : "bg-surface-subtle text-gray-900 hover:bg-gray-200 border-border-warm"
                }`}
              >
                {isAdding ? (
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : isAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added!</span>
                  </>
                ) : (
                  <span>Add to Cart</span>
                )}
              </button>

              <button
                type="button"
                onClick={handleDirectOrder}
                disabled={isDirectOrdering}
                className="py-2.5 sm:py-3 px-3 rounded-xl bg-primary hover:bg-primary-container text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-xs active:scale-95 cursor-pointer disabled:opacity-85 transition-all"
              >
                {isDirectOrdering ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Order Now</span>
                )}
              </button>
            </div>
          )}

          {/* Order by Call Banner */}
          <a
            href={`tel:${siteConfig.hotline}`}
            className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 transition-colors border border-gray-200 text-xs font-semibold"
          >
            <PhoneCall className="w-3.5 h-3.5 text-primary" />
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

