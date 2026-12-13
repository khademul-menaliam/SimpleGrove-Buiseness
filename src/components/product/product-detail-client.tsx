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
import {
  Star,
  Plus,
  Minus,
  ExternalLink,
  Check,
  PhoneCall,
  ShoppingCart,
  ArrowRight,
  Truck,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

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
  const discountPercent =
    effective.originalPrice && effective.originalPrice > effective.price
      ? Math.round(((effective.originalPrice - effective.price) / effective.originalPrice) * 100)
      : 0;
  const savingsAmount =
    effective.originalPrice && effective.originalPrice > effective.price
      ? effective.originalPrice - effective.price
      : 0;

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
    <div className="w-full space-y-6 sm:space-y-8 pb-20 sm:pb-0">
      {/* Top Section: Gallery + Clean Reference-Style Product Details */}
      <div className="grid grid-cols-1 sm:grid-cols-[260px_1fr] md:grid-cols-[320px_1fr] lg:grid-cols-[360px_1fr] xl:grid-cols-[400px_1fr] gap-4 sm:gap-6 lg:gap-8 items-start">
        {/* Left: Full-width on mobile, fixed-track on tablet/desktop */}
        <div className="w-full">
          <ProductGallery
            images={product.images}
            discountPercent={discountPercent}
            isWish={isWish}
            onToggleWishlist={() => toggleWishlist(product.id)}
          />
        </div>

        {/* Right: Clean Informative Product Details */}
        <div className="min-w-0 flex flex-col gap-3">
          {/* Category / Brand Eyebrow */}
          {product.categoryName && (
            <Link
              href={`/shop?category=${product.categorySlug}`}
              className="text-xs font-bold text-brand hover:underline w-fit"
            >
              {product.categoryName}
            </Link>
          )}

          {/* Product Title */}
          <h1 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-ink tracking-tight leading-snug -mt-1.5">
            {productName}
          </h1>

          {/* Rating, Reviews & Warranty Pill Row */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold text-ink">{product.rating.toFixed(1)}</span>
              <span className="text-ink-muted">({product.reviewCount} reviews)</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px] border border-emerald-200/70">
              7-Day Replacement Warranty
            </span>
          </div>

          {/* Highlighted Price & Stock Box */}
          <div className="rounded-xl bg-surface-subtle border border-border-warm p-3.5 sm:p-4 space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
                {formatPrice(effective.price, { locale: "en" })}
              </span>
              {effective.originalPrice && effective.originalPrice > effective.price && (
                <span className="text-xs sm:text-sm text-gray-400 line-through font-medium">
                  {formatPrice(effective.originalPrice, { locale: "en" })}
                </span>
              )}
              {savingsAmount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full font-bold text-[11px] bg-brand text-white">
                  Save {formatPrice(savingsAmount, { locale: "en" })}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  product.inStock !== false ? "text-emerald-700" : "text-red-600"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>
                  {product.inStock !== false
                    ? "In Stock — Ready for nationwide dispatch"
                    : "Currently Out of Stock"}
                </span>
              </span>
              <span className="text-gray-300">•</span>
              <span className="text-ink-muted">
                SKU: <strong className="text-ink font-semibold">{product.sku}</strong>
              </span>
            </div>
          </div>

          {/* Concise Feature Bullets (if present) */}
          {features.length > 0 && (
            <div className="text-xs text-ink-muted space-y-1 px-0.5">
              {features.slice(0, 2).map((f, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="text-brand font-bold">✓</span>
                  <span className="truncate">{f}</span>
                </div>
              ))}
            </div>
          )}

          {/* Quantity Row */}
          {!product.isAffiliate && (
            <div className="flex items-center gap-3 pt-0.5">
              <span className="text-xs font-semibold text-ink-muted">Quantity</span>
              <div className="inline-flex items-center rounded-lg bg-white p-0.5 border border-border-warm">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-7 h-7 flex items-center justify-center text-ink hover:bg-surface-subtle rounded active:scale-95 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-xs font-bold text-ink">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty(qty + 1)}
                  className="w-7 h-7 flex items-center justify-center text-ink hover:bg-surface-subtle rounded active:scale-95 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons: Add to Cart & Order Now */}
          {product.isAffiliate ? (
            <div className="flex flex-col gap-2 pt-0.5">
              <a
                href={product.affiliateUrl || "#"}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="w-full py-3 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98"
              >
                <span>{product.affiliateButtonText || `Buy on ${product.affiliatePartner || "Partner Store"}`}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <div className="flex items-center justify-between text-[11px] text-gray-500 px-1">
                <span>Direct partner listing on <strong>{product.affiliatePartner || "Partner Store"}</strong></span>
                <Link href="/affiliate" className="text-brand hover:underline font-semibold">
                  Browse All Affiliate Items →
                </Link>
              </div>
            </div>
          ) : (
            <div className="hidden sm:grid grid-cols-2 gap-2.5 max-w-sm sm:max-w-md">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding}
                className={`h-9.5 sm:h-10 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all border active:scale-95 cursor-pointer disabled:opacity-85 ${
                  isAdded
                    ? "bg-ink text-white border-ink shadow-xs"
                    : "bg-white text-ink hover:border-brand hover:text-brand border-border-warm"
                }`}
              >
                {isAdding ? (
                  <div className="w-4 h-4 border-2 border-brand border-t-transparent rounded-full animate-spin" />
                ) : isAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDirectOrder}
                disabled={isDirectOrdering}
                className="h-9.5 sm:h-10 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-xs active:scale-95 cursor-pointer disabled:opacity-85 transition-all"
              >
                {isDirectOrdering ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Order Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}

          {/* Compact Single-Row Delivery & Trust Strip (Hidden on Mobile, Shown on Tablet/Desktop) */}
          <div className="hidden sm:grid grid-cols-3 gap-1.5 sm:gap-2 max-w-md rounded-xl border border-border-warm bg-white px-2 sm:px-3 py-2">
            <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1 sm:gap-2 min-w-0">
              <Truck className="w-3.5 h-3.5 text-brand shrink-0" />
              <div className="min-w-0 leading-tight">
                <p className="text-[10.5px] sm:text-[11px] font-bold text-ink truncate">Fast Delivery</p>
                <p className="text-[9.5px] sm:text-[10px] text-ink-muted truncate">24–48h Dhaka</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1 sm:gap-2 min-w-0 border-l border-gray-100 pl-1.5 sm:pl-2.5">
              <CreditCard className="w-3.5 h-3.5 text-brand shrink-0" />
              <div className="min-w-0 leading-tight">
                <p className="text-[10.5px] sm:text-[11px] font-bold text-ink truncate">Cash on Delivery</p>
                <p className="text-[9.5px] sm:text-[10px] text-ink-muted truncate">Pay on arrival</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1 sm:gap-2 min-w-0 border-l border-gray-100 pl-1.5 sm:pl-2.5">
              <ShieldCheck className="w-3.5 h-3.5 text-brand shrink-0" />
              <div className="min-w-0 leading-tight">
                <p className="text-[10.5px] sm:text-[11px] font-bold text-ink truncate">7-Day Return</p>
                <p className="text-[9.5px] sm:text-[10px] text-ink-muted truncate">100% Authentic</p>
              </div>
            </div>
          </div>

          {/* Order by Call Compact Link */}
          <a
            href={`tel:${siteConfig.hotline}`}
            className="max-w-md flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg bg-surface-subtle hover:bg-gray-100 text-ink-muted hover:text-ink transition-colors border border-border-warm/70 text-[11px] font-semibold"
          >
            <PhoneCall className="w-3.5 h-3.5 text-brand" />
            <span>
              Order by Call: <strong className="text-ink">{siteConfig.hotline}</strong>
            </span>
          </a>
        </div>
      </div>

      {/* Detailed Tabs Section */}
      <ProductTabs product={product} />

      {/* Mobile Sticky Bottom Action Bar (Always visible on mobile product detail view) */}
      {!product.isAffiliate && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAdding}
              className={`h-11 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer disabled:opacity-85 ${
                isAdded
                  ? "bg-emerald-600 text-white"
                  : "bg-ink text-white hover:bg-ink/90"
              }`}
            >
              {isAdding ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : isAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added!</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDirectOrder}
              disabled={isDirectOrdering}
              className="h-11 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-xs active:scale-95 cursor-pointer disabled:opacity-85 transition-all"
            >
              {isDirectOrdering ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Order Now</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

