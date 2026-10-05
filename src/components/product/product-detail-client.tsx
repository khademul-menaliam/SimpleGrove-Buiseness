"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/types/product";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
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

  useEffect(() => {
    router.prefetch("/checkout");
    analytics.viewContent(product);
    addRecentlyViewed(product.id);
  }, [router, product, addRecentlyViewed]);

  const productName = product.name;
  const categoryName = product.categoryName || "Collection";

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

  const savingsAmount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? product.compareAtPrice - product.price
      : 0;

  return (
    <div className="w-full space-y-8 sm:space-y-10 max-w-6xl mx-auto">
      {/* Top Section: Gallery + Details */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
        {/* Left: Gallery Column (5 cols) */}
        <div className="md:col-span-5 flex justify-center lg:justify-start">
          <ProductGallery images={product.images} />
        </div>

        {/* Right: Clean Product Info Column (7 cols) */}
        <div className="md:col-span-7 flex flex-col gap-4 bg-surface-card p-4 sm:p-6 rounded-2xl border border-border-warm/80 shadow-2xs">
          {/* Category & Stock & Wishlist */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-olive uppercase tracking-wider">
                {categoryName}
              </span>
              <span className="text-muted-olive/40">•</span>
              <span className="text-xs font-bold text-success-leaf flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-success-leaf animate-pulse" />
                In Stock
              </span>
            </div>

            <button
              type="button"
              aria-label={isWish ? "Remove from wishlist" : "Add to wishlist"}
              title={isWish ? "Remove from wishlist" : "Add to wishlist"}
              onClick={() => toggleWishlist(product.id)}
              className={`w-8 h-8 rounded-full border transition-all flex items-center justify-center cursor-pointer ${
                isWish
                  ? "bg-error-container/40 text-error border-error/30"
                  : "bg-surface-subtle text-muted-olive hover:text-error border-border-warm hover:bg-white"
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px]"
                style={{ fontVariationSettings: isWish ? "'FILL' 1" : "'FILL' 0" }}
              >
                favorite
              </span>
            </button>
          </div>

          {/* Title */}
          <div>
            <h1 className="font-headline-lg text-xl sm:text-2xl font-bold text-primary tracking-tight leading-snug">
              {productName}
            </h1>
            <p className="text-[11px] text-muted-olive mt-0.5">
              SKU: {product.sku}
            </p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center text-bamboo-tan">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              ))}
            </div>
            <span className="font-bold text-primary">{product.rating.toFixed(1)}</span>
            <span className="text-muted-olive">({product.reviewCount} reviews)</span>
          </div>

          {/* Price */}
          <div className="py-2.5 border-y border-border-warm/70 flex items-baseline gap-2.5 flex-wrap">
            <span className="font-price-lg text-2xl font-bold text-primary">
              {formatPrice(product.price, { locale: "en" })}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <>
                <span className="text-sm text-muted-olive line-through font-medium">
                  {formatPrice(product.compareAtPrice, { locale: "en" })}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-bold text-[10px]">
                  {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}% OFF
                </span>
              </>
            )}
          </div>

          {/* Quantity & CTA Buttons */}
          <div className="space-y-3 pt-1">
            {/* Quantity */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-primary">Quantity:</span>
              <div className="flex items-center rounded-xl bg-surface-subtle p-0.5 border border-border-warm">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-7 h-7 flex items-center justify-center text-primary hover:bg-surface-container rounded-lg active:scale-95 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">remove</span>
                </button>
                <span className="w-10 text-center text-xs font-bold text-primary">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty(qty + 1)}
                  className="w-7 h-7 flex items-center justify-center text-primary hover:bg-surface-container rounded-lg active:scale-95 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                </button>
              </div>
            </div>

            {/* Action Buttons: Add to Cart & Buy Now */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding}
                className={`py-3 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all border active:scale-95 cursor-pointer disabled:opacity-85 ${
                  isAdded
                    ? "bg-success-leaf text-white border-success-leaf shadow-xs"
                    : "bg-surface-subtle text-primary hover:bg-surface-container border-border-warm hover:border-primary/40"
                }`}
              >
                {isAdding ? (
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : isAdded ? (
                  <>
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    <span>Added!</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">shopping_basket</span>
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDirectOrder}
                disabled={isDirectOrdering}
                className="py-3 px-3 rounded-xl bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 cursor-pointer disabled:opacity-85 transition-all"
              >
                {isDirectOrdering ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Buy Now</span>
                )}
              </button>
            </div>

            {/* Clean Hotline Call Button */}
            <a
              href={`tel:${siteConfig.hotline}`}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-surface-subtle hover:bg-surface-container text-primary transition-colors border border-border-warm text-xs font-semibold"
            >
              <span className="material-symbols-outlined text-[16px] text-secondary">
                call
              </span>
              <span>
                Order by Call: <strong>{siteConfig.hotline}</strong>
              </span>
            </a>
          </div>

          {/* Clean Highlights & Delivery Trust Bullets */}
          <div className="pt-3 border-t border-border-warm/70 space-y-2 text-xs text-on-surface">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-success-leaf shrink-0">
                local_shipping
              </span>
              <span>Cash on Delivery Available Nationwide</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-success-leaf shrink-0">
                schedule
              </span>
              <span>2-4 Days Fast Doorstep Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-success-leaf shrink-0">
                sync
              </span>
              <span>7 Days Return & Replacement Warranty</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Tabs Section */}
      <ProductTabs product={product} />
    </div>
  );
}

