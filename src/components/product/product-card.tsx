"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Product } from "@/types/product";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { getEffectivePrice } from "@/lib/pricing";

export function ProductCard({
  product,
  onCardClick,
}: {
  product: Product;
  onCardClick?: (product: Product) => void;
}) {
  const router = useRouter();
  const { addItem, toggleWishlist, isInWishlist, addRecentlyViewed } = useCart();
  const [isAdded, setIsAdded] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const [, startTransition] = useTransition();
  const isWish = isInWishlist(product.id);

  // Compute active effective price from multi-tier pricing engine
  const effective = useMemo(() => getEffectivePrice(product), [product]);

  // Preload checkout and product detail page for instant 0ms routing
  useEffect(() => {
    router.prefetch("/checkout");
    if (product.slug && !onCardClick) {
      router.prefetch(`/products/${product.slug}`);
    }
  }, [router, product.slug, onCardClick]);

  const productName = product.name;
  const categoryName =
    product.categoryName ||
    (product.categorySlug === "baby-care"
      ? "Baby Care"
      : product.categorySlug === "drinkware"
      ? "Drinkware & Flasks"
      : product.categorySlug === "trending"
      ? "Trending Gadgets"
      : "Lifestyle & Home");

  const handleDirectOrder = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsBuying(true);
    addRecentlyViewed(product.id);
    addItem(product, 1);
    startTransition(() => {
      router.push("/checkout");
    });
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addRecentlyViewed(product.id);
    addItem(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1400);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleProductClick = (e: React.MouseEvent) => {
    if (onCardClick) {
      e.preventDefault();
      e.stopPropagation();
      onCardClick(product);
      return;
    }
    addRecentlyViewed(product.id);
  };

  return (
    <div className="product-item group flex flex-col h-full rounded-2xl bg-surface-card border border-stone-200/50 shadow-2xs hover:shadow-md transition-all duration-300 overflow-hidden relative">
      {/* 1. COMPACT IMAGE CONTAINER (4:3 Aspect Ratio) */}
      <div className="relative aspect-[4/3] bg-surface-subtle overflow-hidden">
        {onCardClick ? (
          <button
            type="button"
            onClick={handleProductClick}
            className="block w-full h-full focus:outline-none cursor-pointer"
            aria-label={productName}
          >
            <Image
              src={product.images[0]?.url || "/brand/logo.svg"}
              alt={product.images[0]?.alt || productName}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            />
          </button>
        ) : (
          <Link
            href={`/products/${product.slug}`}
            onClick={handleProductClick}
            onMouseEnter={() => router.prefetch(`/products/${product.slug}`)}
            className="block w-full h-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-inset"
            aria-label={productName}
          >
            <Image
              src={product.images[0]?.url || "/brand/logo.svg"}
              alt={product.images[0]?.alt || productName}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            />
          </Link>
        )}

        {/* Badges: Top-Left (Discount / Affiliate Partner / Stock Status) */}
        {product.isAffiliate && product.affiliatePartner ? (
          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-charcoal-deep/90 backdrop-blur-xs text-white font-label-sm text-[9px] font-bold shadow-xs pointer-events-none flex items-center gap-1">
            <span className="material-symbols-outlined text-[11px] text-bamboo-tan">storefront</span>
            <span>{product.affiliatePartner}</span>
          </span>
        ) : !product.inStock ? (
          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-neutral-900/90 backdrop-blur-xs text-white font-label-sm text-[9px] font-bold shadow-xs pointer-events-none">
            Stock Out
          </span>
        ) : effective.badge ? (
          <span
            className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full font-label-sm text-[9px] font-bold shadow-xs pointer-events-none ${
              effective.tier === "clearance"
                ? "bg-amber-600 text-white animate-pulse"
                : effective.tier === "flash"
                ? "bg-error text-white"
                : "bg-secondary text-on-secondary"
            }`}
          >
            {effective.badge}
          </span>
        ) : product.isBestSeller ? (
          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-[9px] font-bold shadow-xs pointer-events-none">
            Best Seller
          </span>
        ) : null}

        {/* Badges: Top-Right (Wishlist Heart Toggle) */}
        <button
          type="button"
          aria-label={isWish ? "Remove from wishlist" : "Add to wishlist"}
          title={isWish ? "Remove from wishlist" : "Add to wishlist"}
          onClick={handleToggleWishlist}
          className={`absolute top-1.5 right-1.5 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-surface-card/90 backdrop-blur-xs flex items-center justify-center transition-all duration-200 shadow-2xs border border-border-warm/80 hover:scale-110 active:scale-95 cursor-pointer z-10 ${
            isWish
              ? "text-error border-error/20 bg-error-container/60"
              : "text-muted-olive hover:text-error hover:bg-white"
          }`}
        >
          <span
            className="material-symbols-outlined text-[15px] sm:text-[17px] transition-transform duration-200"
            style={{ fontVariationSettings: isWish ? "'FILL' 1" : "'FILL' 0" }}
          >
            favorite
          </span>
        </button>
      </div>

      {/* 2. COMPACT PRODUCT INFO & DETAILS */}
      <div className="p-2 sm:p-2.5 flex flex-col flex-1 justify-between gap-1.5">
        <div>
          {/* Category Tag */}
          <span className="font-label-sm text-[9px] text-muted-olive uppercase tracking-wider block font-bold truncate">
            {categoryName}
          </span>

          {/* Product Title (Compact 2-line clamp) */}
          {onCardClick ? (
            <button
              type="button"
              onClick={handleProductClick}
              className="block text-left w-full focus:outline-none focus:underline mt-0.5 group/title cursor-pointer"
            >
              <h3 className="font-headline-sm text-[11px] sm:text-xs text-primary font-bold line-clamp-2 leading-tight group-hover/title:text-success-leaf transition-colors min-h-[1.75rem] sm:min-h-[1.95rem]">
                {productName}
              </h3>
            </button>
          ) : (
            <Link
              href={`/products/${product.slug}`}
              onClick={handleProductClick}
              onMouseEnter={() => router.prefetch(`/products/${product.slug}`)}
              className="block focus:outline-none focus:underline mt-0.5 group/title"
            >
              <h3 className="font-headline-sm text-[11px] sm:text-xs text-primary font-bold line-clamp-2 leading-tight group-hover/title:text-success-leaf transition-colors min-h-[1.75rem] sm:min-h-[1.95rem]">
                {productName}
              </h3>
            </Link>
          )}

          {/* Star Ratings */}
          <div className="flex items-center gap-1 mt-0.5">
            <div className="flex items-center text-bamboo-tan" aria-label={`Rating: ${product.rating} out of 5`}>
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-[11px] sm:text-[12px]"
                  style={{
                    fontVariationSettings:
                      i < Math.floor(product.rating)
                        ? "'FILL' 1"
                        : "'FILL' 0",
                  }}
                >
                  {i < Math.floor(product.rating)
                    ? "star"
                    : i < product.rating
                    ? "star_half"
                    : "star"}
                </span>
              ))}
            </div>
            <span className="text-[9px] text-muted-olive font-medium">
              ({product.reviewCount || 12})
            </span>
          </div>
        </div>

        {/* 3. PRICING & CLEAN ACTION BUTTONS */}
        <div className="pt-1 border-t border-border-warm/60">
          {/* Price Row */}
          <div className="flex items-baseline justify-between gap-1 mb-1.5">
            <div className="flex items-baseline gap-1">
              <span className="font-price-lg text-xs sm:text-sm text-primary font-extrabold">
                {formatPrice(effective.price, { locale: "en" })}
              </span>
              {effective.originalPrice && effective.originalPrice > effective.price && (
                <span className="text-[9.5px] sm:text-[11px] text-muted-olive line-through font-medium">
                  {formatPrice(effective.originalPrice, { locale: "en" })}
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons: Affiliate (View & Buy Now) OR Standard (Add Cart & Buy Now) */}
          {product.isAffiliate ? (
            <div className="grid grid-cols-2 gap-1.5">
              {/* Left Button: View (Opens pop-up modal) */}
              <button
                type="button"
                onClick={handleProductClick}
                className="py-1.5 px-1 rounded-xl text-[10px] sm:text-[11px] font-bold transition-all duration-200 flex items-center justify-center border active:scale-95 cursor-pointer bg-surface-subtle text-primary hover:bg-surface-container border-border-warm hover:border-primary/40"
                title="View Details"
              >
                <span>View</span>
              </button>

              {/* Right Button: Buy Now (Direct partner link) */}
              <a
                href={product.affiliateUrl || "#"}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="py-1.5 px-1 rounded-xl bg-primary text-on-primary font-bold text-[10px] sm:text-[11px] hover:bg-success-leaf transition-all duration-200 flex items-center justify-center shadow-2xs active:scale-95 cursor-pointer"
                title="Buy Now"
              >
                <span>Buy Now</span>
              </a>
            </div>
          ) : product.inStock ? (
            <div className="grid grid-cols-2 gap-1.5">
              {/* Left Button: Add Cart (Text Only) */}
              <button
                type="button"
                onClick={handleQuickAdd}
                className={`py-1.5 px-1 rounded-xl text-[10px] sm:text-[11px] font-bold transition-all duration-200 flex items-center justify-center border active:scale-95 cursor-pointer ${
                  isAdded
                    ? "bg-success-leaf text-white border-success-leaf shadow-xs scale-102"
                    : "bg-surface-subtle text-primary hover:bg-surface-container border-border-warm hover:border-primary/40"
                }`}
                title={isAdded ? "Added to cart!" : "Add to Cart"}
              >
                <span>{isAdded ? "✓ Added!" : "Add Cart"}</span>
              </button>

              {/* Right Button: Buy Now (Instant spinner on click) */}
              <button
                type="button"
                onClick={handleDirectOrder}
                disabled={isBuying}
                className="py-1.5 px-1 rounded-xl bg-primary text-on-primary font-bold text-[10px] sm:text-[11px] hover:bg-success-leaf transition-all duration-200 flex items-center justify-center shadow-2xs active:scale-95 cursor-pointer disabled:opacity-85"
              >
                {isBuying ? (
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Loading...</span>
                  </div>
                ) : (
                  <span>Buy Now</span>
                )}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled
              className="w-full py-1.5 px-1 rounded-xl bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500 font-bold text-[10px] sm:text-[11px] cursor-not-allowed flex items-center justify-center"
            >
              <span>Stock Out</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
