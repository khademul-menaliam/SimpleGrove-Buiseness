"use client";

import React, { useState, useMemo, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, ExternalLink, Loader2, Star } from "lucide-react";
import { Product } from "@/types/product";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { getEffectivePrice } from "@/lib/pricing";
import { productCardVariants, ProductCardVariant } from "@/config/ui-variants";

export function ProductCard({
  product,
  variant = "default",
  onCardClick,
}: {
  product: Product;
  variant?: ProductCardVariant;
  onCardClick?: (product: Product) => void;
}) {
  const router = useRouter();
  const { addItem, toggleWishlist, isInWishlist, addRecentlyViewed } = useCart();
  const [isAdded, setIsAdded] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const [, startTransition] = useTransition();
  const isWish = isInWishlist(product.id);

  const styles = productCardVariants[variant];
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
    <div className={`product-item group flex flex-col h-full overflow-hidden relative ${styles.card}`}>
      {/* 1. CLEAN STUDIO SQUARE 1:1 IMAGE BOX */}
      <div className={styles.imageBox}>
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
              className="object-cover group-hover:scale-105 transition-transform duration-300"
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
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            />
          </Link>
        )}

        {/* Top-Left: High-Contrast Discount / Stock Badge */}
        {discountPercent > 0 ? (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-brand text-white font-extrabold text-[10px] sm:text-[11px] tracking-wide shadow-xs pointer-events-none">
            -{discountPercent}%
          </span>
        ) : !product.inStock ? (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-gray-800 text-white font-bold text-[10px] sm:text-[11px] shadow-xs pointer-events-none">
            Out of Stock
          </span>
        ) : null}

        {/* Top-Right: Wishlist Button */}
        <button
          type="button"
          aria-label={isWish ? "Remove from wishlist" : "Add to wishlist"}
          onClick={handleToggleWishlist}
          className={`absolute top-2.5 right-2.5 w-7.5 h-7.5 rounded-full bg-white/95 border border-gray-200/80 backdrop-blur-xs flex items-center justify-center transition-all duration-200 shadow-xs hover:scale-110 active:scale-95 cursor-pointer z-10 ${
            isWish ? "text-brand border-blue-200" : "text-gray-400 hover:text-brand"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWish ? "fill-brand text-brand" : ""}`} />
        </button>
      </div>

      {/* 2. PRODUCT INFO & PRICING */}
      <div className={styles.body}>
        <div>
          {/* Title */}
          {onCardClick ? (
            <button
              type="button"
              onClick={handleProductClick}
              className="block text-left w-full focus:outline-none cursor-pointer"
            >
              <h3 className={styles.title}>{productName}</h3>
            </button>
          ) : (
            <Link href={`/products/${product.slug}`} onClick={handleProductClick}>
              <h3 className={styles.title}>{productName}</h3>
            </Link>
          )}

          {/* Compact Rating & COD Micro-Row */}
          <div className="flex items-center justify-between gap-2 mt-1.5">
            <div className="flex items-center gap-1 text-[11px] text-ink-muted font-medium">
              <Star className="w-3 h-3 text-accent fill-accent shrink-0" />
              <span className="text-ink font-semibold">
                {product.rating ? product.rating.toFixed(1) : "4.8"}
              </span>
              {product.reviewCount ? (
                <span className="text-gray-400">({product.reviewCount})</span>
              ) : null}
            </div>
            {product.inStock && (
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                COD
              </span>
            )}
          </div>

          {/* Pricing Row (single line) */}
          <div className="flex items-baseline gap-1 flex-nowrap whitespace-nowrap overflow-hidden mt-1">
            <span className={styles.price}>
              {formatPrice(effective.price, { locale: "en" })}
            </span>
            {effective.originalPrice && effective.originalPrice > effective.price && (
              <>
                <span className={styles.comparePrice}>
                  {formatPrice(effective.originalPrice, { locale: "en" })}
                </span>
                {discountPercent > 0 && (
                  <span className="text-[9.5px] sm:text-[10.5px] font-bold text-brand bg-brand-soft px-1 py-0.2 rounded shrink-0">
                    -{discountPercent}%
                  </span>
                )}
              </>
            )}
          </div>
        </div>

        {/* 3. CLEAN EVALY-STYLE ACTION BUTTONS */}
        <div className={styles.buttonRow}>
          {product.isAffiliate ? (
            <a
              href={product.affiliateUrl || "#"}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className={`w-full rounded-lg bg-brand hover:bg-brand-hover text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap ${styles.orderBtn}`}
            >
              <span>Buy on Partner</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : product.inStock ? (
            <div className="grid grid-cols-2 gap-1.5 w-full">
              {/* Button 1: Outlined Add to Cart */}
              <button
                type="button"
                onClick={handleQuickAdd}
                title="Add to Cart"
                className={`min-w-0 overflow-hidden rounded-lg border text-center transition-all duration-150 cursor-pointer flex items-center justify-center whitespace-nowrap truncate ${styles.addBtn} ${
                  isAdded
                    ? "bg-ink text-white border-ink shadow-2xs"
                    : "bg-white hover:border-brand hover:text-brand text-ink border-gray-300 active:scale-95"
                }`}
              >
                <span className="truncate">{isAdded ? "Added!" : "Add to Cart"}</span>
              </button>

              {/* Button 2: Solid Brand Order Now */}
              <button
                type="button"
                onClick={handleDirectOrder}
                disabled={isBuying}
                className={`min-w-0 overflow-hidden rounded-lg bg-brand hover:bg-brand-hover text-white transition-all duration-150 text-center shadow-2xs active:scale-95 cursor-pointer disabled:opacity-80 flex items-center justify-center whitespace-nowrap truncate ${styles.orderBtn}`}
              >
                {isBuying ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <span className="truncate">Order Now</span>
                )}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled
              className={`w-full rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed text-center flex items-center justify-center ${styles.orderBtn}`}
            >
              Out of Stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
