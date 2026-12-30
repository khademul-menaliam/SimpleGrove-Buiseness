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
  // Truck,
  // CreditCard,
  // ShieldCheck,
  Heart,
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

  useEffect(() => {
    router.prefetch("/checkout");
    analytics.viewContent(product);
    addRecentlyViewed(product.id);
  }, [product, router, addRecentlyViewed]);

  const productName = product.name;
  const features: string[] = product.features || [];

  const productUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/products/${product.slug}`
      : `${siteConfig.url}/products/${product.slug}`;

  const whatsappText = [
    `Hello ${siteConfig.name}, I'm interested in:`,
    `Product: ${productName}`,
    `Price: ${formatPrice(effective.price, { locale: "en" })}`,
    product.sku ? `SKU: ${product.sku}` : null,
    `Product URL: ${productUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappOrderUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
    whatsappText
  )}`;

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
      {/* Top Section: Gallery + Reference-Style Clean Product Details */}
      <div className="grid grid-cols-1 sm:grid-cols-[240px_1fr] md:grid-cols-[280px_1fr] lg:grid-cols-[330px_1fr] xl:grid-cols-[370px_1fr] gap-4 sm:gap-5 lg:gap-8 items-start pt-1">
          {/* Left: Full-width on mobile, compact fixed-track on tablet/desktop */}
          <div className="w-full">
            <ProductGallery
              images={product.images}
              discountPercent={discountPercent}
              isWish={isWish}
              onToggleWishlist={() => toggleWishlist(product.id)}
            />
          </div>

          {/* Right: Clean Reference-Style Product Details */}
          <div className="min-w-0 flex flex-col">
            {/* Category Eyebrow */}
            {product.categoryName && (
              <Link
                href={`/shop?category=${product.categorySlug}`}
                className="text-xs font-semibold text-brand hover:underline w-fit mb-0.5"
              >
                {product.categoryName}
              </Link>
            )}

            {/* Product Title (Compact & Balanced) */}
            <h1 className="text-[17px] sm:text-[19px] lg:text-[20px] font-semibold text-ink leading-[1.3]">
              {productName}
            </h1>

            {/* Rating & Reviews Row */}
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px] text-ink-muted">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
                <span>({product.reviewCount} reviews)</span>
              </div>
              <span className="text-border-warm">•</span>
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  product.inStock !== false ? "text-emerald-700" : "text-red-600"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {product.inStock !== false ? "In Stock" : "Out of Stock"}
              </span>
              {product.sku && (
                <>
                  <span className="text-border-warm">•</span>
                  <span>
                    SKU: <strong className="font-medium text-ink">{product.sku}</strong>
                  </span>
                </>
              )}
            </div>

            {/* Clean Bottom-Bordered Price Row */}
            <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5 border-b border-border-warm pb-2.5">
              <span className="text-[20px] sm:text-[24px] font-bold text-brand tracking-tight">
                {formatPrice(effective.price, { locale: "en" })}
              </span>
              {effective.originalPrice && effective.originalPrice > effective.price && (
                <span className="text-[14px] sm:text-[18px] text-ink-muted line-through font-medium">
                  {formatPrice(effective.originalPrice, { locale: "en" })}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="rounded-[4px] bg-[#32b97e] px-2 py-0.5 text-[11.5px] font-semibold text-white">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            {/* Concise Feature Bullets (if present) */}
            {features.length > 0 && (
              <div className="mt-2.5 text-[12.5px] text-ink-muted space-y-1">
                {features.slice(0, 3).map((f, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-brand font-bold">✓</span>
                    <span className="truncate">{f}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity + Wishlist Row */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 max-w-[480px]">
              {!product.isAffiliate && (
                <div className="flex items-center gap-4">
                  <span className="text-[13px] font-medium text-ink-muted">Quantity:</span>
                  <div className="flex h-9 w-[124px] items-center justify-between rounded-[4px] border border-border-warm bg-white px-1.5">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQty(Math.max(1, qty - 1))}
                      disabled={qty <= 1}
                      className="grid w-6.5 h-6.5 place-items-center rounded-full bg-surface-subtle text-ink-muted hover:text-ink disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[14px] font-semibold text-ink">{qty}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQty(qty + 1)}
                      className="grid w-6.5 h-6.5 place-items-center rounded-full bg-surface-subtle text-brand hover:bg-brand-soft transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-[4px] border px-3 text-[12.5px] font-medium transition-colors cursor-pointer ${
                  isWish
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border-warm bg-white text-ink-muted hover:border-brand hover:text-brand"
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isWish ? "fill-brand text-brand" : ""}`} />
                <span>{isWish ? "In Wishlist" : "Wishlist"}</span>
              </button>
            </div>

            {/* Action Buttons */}
            {product.isAffiliate ? (
              <div className="mt-3 flex flex-col gap-2">
                <a
                  href={product.affiliateUrl || "#"}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="w-full max-w-[480px] py-2.5 px-4 rounded-md bg-brand hover:bg-brand-hover text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98"
                >
                  <span>
                    {product.affiliateButtonText ||
                      `Buy on ${product.affiliatePartner || "Partner Store"}`}
                  </span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <div className="flex items-center justify-between text-[12px] text-ink-muted max-w-[480px]">
                  <span>
                    Direct partner listing on{" "}
                    <strong>{product.affiliatePartner || "Partner Store"}</strong>
                  </span>
                  <Link href="/affiliate" className="text-brand hover:underline font-semibold">
                    Browse All Affiliate Items →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5 max-w-[480px]">
                {/* Desktop & Tablet: Primary 2 Buttons (Add to Cart + Buy Now) */}
                <div className="hidden sm:grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isAdding}
                    className={`inline-flex h-10 items-center justify-center gap-2 rounded-md px-3 text-[13px] font-semibold uppercase text-white transition-all active:scale-98 cursor-pointer disabled:opacity-75 ${
                      isAdded
                        ? "bg-emerald-600"
                        : "bg-accent hover:brightness-95"
                    }`}
                  >
                    {isAdding ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>ADDED!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        <span>ADD TO CART</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDirectOrder}
                    disabled={isDirectOrdering}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-ink hover:bg-ink/90 px-3 text-[13px] font-semibold uppercase text-white transition-all active:scale-98 cursor-pointer disabled:opacity-75"
                  >
                    {isDirectOrdering ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>BUY NOW</span>
                    )}
                  </button>
                </div>

                {/* Desktop, Tablet & Mobile Body: Order On WhatsApp + Call For Order */}
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-1.5 sm:gap-2 rounded-md bg-[#20a564] hover:brightness-95 px-2.5 text-[12px] sm:text-[13px] font-semibold text-white whitespace-nowrap transition-all"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 shrink-0"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.2c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2m0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24s8.24 3.7 8.24 8.24-3.7 8.24-8.24 8.24m4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43s.17-.25.25-.41c.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31s-.86.85-.86 2.07.89 2.4 1.01 2.56c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29" />
                    </svg>
                    <span>Order On WhatsApp</span>
                  </a>

                  <a
                    href={`tel:${siteConfig.hotline}`}
                    className="inline-flex h-10 items-center justify-center gap-1.5 sm:gap-2 rounded-md bg-brand hover:bg-brand-hover px-2.5 text-[12px] sm:text-[13px] font-semibold text-white whitespace-nowrap transition-all"
                  >
                    <PhoneCall className="w-4 h-4 shrink-0" />
                    <span>Call For Order</span>
                  </a>
                </div>
              </div>
            )}

            {/* Trust Strip (Commented out for now - uncomment in future if needed)
            <div className="hidden sm:grid grid-cols-3 gap-2 max-w-[480px] mt-4 rounded-lg border border-border-warm bg-surface-subtle/60 px-3 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Truck className="w-4 h-4 text-brand shrink-0" />
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] font-semibold text-ink truncate">Fast Delivery</p>
                  <p className="text-[10px] text-ink-muted truncate">24–48h Dhaka</p>
                </div>
              </div>

              <div className="flex items-center gap-2 min-w-0 border-l border-border-warm pl-2.5">
                <CreditCard className="w-4 h-4 text-brand shrink-0" />
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] font-semibold text-ink truncate">Cash on Delivery</p>
                  <p className="text-[10px] text-ink-muted truncate">Pay on arrival</p>
                </div>
              </div>

              <div className="flex items-center gap-2 min-w-0 border-l border-border-warm pl-2.5">
                <ShieldCheck className="w-4 h-4 text-brand shrink-0" />
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] font-semibold text-ink truncate">7-Day Return</p>
                  <p className="text-[10px] text-ink-muted truncate">100% Authentic</p>
                </div>
              </div>
            </div>
            */}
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

