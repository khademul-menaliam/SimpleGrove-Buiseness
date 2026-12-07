"use client";

import React, { useState, useMemo, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, ExternalLink, Loader2 } from "lucide-react";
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

  const effective = useMemo(() => getEffectivePrice(product), [product]);
  const productName = product.name;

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

  const discountPercent = useMemo(() => {
    if (effective.originalPrice && effective.originalPrice > effective.price) {
      return Math.round(((effective.originalPrice - effective.price) / effective.originalPrice) * 100);
    }
    return 0;
  }, [effective]);

  return (
    <div className="product-item group flex flex-col h-full rounded-xl sm:rounded-2xl bg-white border border-gray-200/80 hover:border-gray-300 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden relative">
      {/* 1. CLEAN SQUARE 1:1 IMAGE BOX */}
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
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
              className="object-cover p-1 group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            />
          </button>
        ) : (
          <Link
            href={`/products/${product.slug}`}
            onClick={handleProductClick}
            onMouseEnter={() => router.prefetch(`/products/${product.slug}`)}
            className="block w-full h-full focus:outline-none"
            aria-label={productName}
          >
            <Image
              src={product.images[0]?.url || "/brand/logo.svg"}
              alt={product.images[0]?.alt || productName}
              fill
              className="object-cover p-1 group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            />
          </Link>
        )}

        {/* Top-Left: Clean Discount Badge */}
        {discountPercent > 0 ? (
          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-secondary text-white font-bold text-[10px] sm:text-xs shadow-xs pointer-events-none">
            -{discountPercent}%
          </span>
        ) : !product.inStock ? (
          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-gray-800 text-white font-bold text-[10px] sm:text-xs shadow-xs pointer-events-none">
            Out of Stock
          </span>
        ) : null}

        {/* Top-Right: Wishlist Button */}
        <button
          type="button"
          aria-label={isWish ? "Remove from wishlist" : "Add to wishlist"}
          onClick={handleToggleWishlist}
          className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center transition-all duration-200 shadow-xs hover:scale-110 active:scale-95 cursor-pointer z-10 ${
            isWish ? "text-secondary" : "text-gray-400 hover:text-secondary"
          }`}
        >
          <Heart className={`w-4 h-4 ${isWish ? "fill-secondary text-secondary" : ""}`} />
        </button>
      </div>

      {/* 2. PRODUCT INFO & PRICING */}
      <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between gap-1.5">
        <div>
          {/* Title */}
          {onCardClick ? (
            <button
              type="button"
              onClick={handleProductClick}
              className="block text-left w-full focus:outline-none cursor-pointer"
            >
              <h3 className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-2 leading-snug hover:text-primary transition-colors min-h-[2rem] sm:min-h-[2.5rem]">
                {productName}
              </h3>
            </button>
          ) : (
            <Link href={`/products/${product.slug}`} onClick={handleProductClick}>
              <h3 className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-2 leading-snug hover:text-primary transition-colors min-h-[2rem] sm:min-h-[2.5rem]">
                {productName}
              </h3>
            </Link>
          )}

          {/* Pricing Row */}
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-sm sm:text-base font-bold text-gray-900">
              {formatPrice(effective.price, { locale: "en" })}
            </span>
            {effective.originalPrice && effective.originalPrice > effective.price && (
              <span className="text-[11px] sm:text-xs text-gray-400 line-through">
                {formatPrice(effective.originalPrice, { locale: "en" })}
              </span>
            )}
          </div>
        </div>

        {/* 3. CLEAN TEXT-ONLY ACTION BUTTONS */}
        <div className="pt-2 border-t border-gray-100 flex items-center gap-1.5">
          {product.isAffiliate ? (
            <a
              href={product.affiliateUrl || "#"}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="w-full h-8 sm:h-8.5 px-2 rounded-lg bg-primary hover:bg-primary-container text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <span>Buy on Partner</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : product.inStock ? (
            <div className="grid grid-cols-2 gap-1.5 w-full">
              {/* Button 1: Add to Cart (Clean Single Line Fit) */}
              <button
                type="button"
                onClick={handleQuickAdd}
                title="Add to Cart"
                className={`h-8 sm:h-8.5 px-1 rounded-lg border font-bold text-[10.5px] xs:text-[11px] sm:text-xs text-center transition-all duration-150 cursor-pointer flex items-center justify-center whitespace-nowrap truncate ${
                  isAdded
                    ? "bg-gray-900 text-white border-gray-900 shadow-2xs"
                    : "bg-surface-subtle hover:bg-gray-200 text-gray-900 border-border-warm active:scale-95"
                }`}
              >
                {isAdded ? (
                  "Added!"
                ) : (
                  <>
                    <span className="sm:hidden">Add to Cart</span>
                    <span className="hidden sm:inline">Add to Cart</span>
                  </>
                )}
              </button>

              {/* Button 2: Order Now (Clean Single Line Fit) */}
              <button
                type="button"
                onClick={handleDirectOrder}
                disabled={isBuying}
                className="h-8 sm:h-8.5 px-1 rounded-lg bg-primary hover:bg-primary-container text-white font-bold text-[10.5px] xs:text-[11px] sm:text-xs transition-all duration-150 text-center shadow-2xs active:scale-95 cursor-pointer disabled:opacity-80 flex items-center justify-center whitespace-nowrap truncate"
              >
                {isBuying ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>
                    <span className="sm:hidden">Order Now</span>
                    <span className="hidden sm:inline">Order Now</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled
              className="w-full h-8 sm:h-8.5 rounded-lg bg-gray-100 text-gray-400 font-bold text-xs cursor-not-allowed text-center flex items-center justify-center"
            >
              Out of Stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
