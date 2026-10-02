"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Product } from "@/types/product";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";

import { useLanguage } from "@/context/language-context";

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, toggleWishlist, isInWishlist, addRecentlyViewed } = useCart();
  const { isEn, language } = useLanguage();
  const isWish = isInWishlist(product.id);

  const productName = isEn ? product.name : product.nameBn;
  const categoryName = isEn ? (product.categoryName || product.categoryNameBn) : product.categoryNameBn;

  const handleDirectOrder = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addRecentlyViewed(product.id);
    addItem(product, 1);
    router.push("/checkout");
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addRecentlyViewed(product.id);
    addItem(product, 1);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleProductClick = () => {
    addRecentlyViewed(product.id);
  };

  return (
    <div className="product-item group flex flex-col rounded-2xl bg-surface-card border border-border-warm/70 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Product Image Stage */}
      <div className="relative aspect-square bg-surface-container overflow-hidden">
        <Link
          href={`/products/${product.slug}`}
          onClick={handleProductClick}
          className="block w-full h-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-inset"
          aria-label={productName}
        >
          <Image
            src={product.images[0]?.url || "/brand/logo.svg"}
            alt={product.images[0]?.alt || productName}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </Link>

        {/* Discount Badge */}
        {product.discountBadge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label-sm text-xs font-semibold shadow-sm pointer-events-none">
            {product.discountBadge}
          </span>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          aria-label={isWish ? (isEn ? "Remove from wishlist" : "উইশলিস্ট থেকে সরান") : (isEn ? "Add to wishlist" : "উইশলিস্টে যোগ করুন")}
          title={isWish ? (isEn ? "Remove from wishlist" : "উইশলিস্ট থেকে সরান") : (isEn ? "Add to wishlist" : "উইশলিস্টে যোগ করুন")}
          onClick={handleToggleWishlist}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-surface-card/95 backdrop-blur-xs flex items-center justify-center transition-all duration-200 shadow-sm border border-border-warm/50 hover:scale-110 active:scale-95 ${
            isWish
              ? "text-error border-error/20 bg-error-container/40"
              : "text-muted-olive hover:text-error"
          }`}
        >
          <span
            className="material-symbols-outlined text-[20px] transition-transform duration-200"
            style={{ fontVariationSettings: isWish ? "'FILL' 1" : "'FILL' 0" }}
          >
            favorite
          </span>
        </button>
      </div>

      {/* Product Info & Actions */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <span className="font-label-sm text-xs text-muted-olive uppercase tracking-wider block">
            {categoryName}
          </span>
          <Link
            href={`/products/${product.slug}`}
            onClick={handleProductClick}
            className="block focus:outline-none focus:underline"
          >
            <h3 className="font-headline-sm text-base text-primary font-semibold line-clamp-1 mt-0.5 hover:text-success-leaf transition-colors">
              {productName}
            </h3>
          </Link>

          {/* Ratings */}
          <div className="flex items-center gap-1.5 mt-1">
            <div className="flex items-center text-bamboo-tan text-[15px]" aria-label={`Rating: ${product.rating} out of 5`}>
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-[16px]"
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
            <span className="font-body-sm text-xs text-muted-olive">
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        </div>

        <div>
          {/* Price */}
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-price-lg text-lg sm:text-xl text-primary font-bold">
              {formatPrice(product.price, { locale: language })}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="font-body-sm text-xs text-muted-olive line-through">
                {formatPrice(product.compareAtPrice, { locale: language })}
              </span>
            )}
          </div>

          {/* CTAs */}
          <div className="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              onClick={handleDirectOrder}
              className="col-span-4 py-2.5 rounded-lg bg-primary-container text-on-primary font-label-md text-xs sm:text-sm font-semibold hover:bg-success-leaf transition-colors flex items-center justify-center gap-1 shadow-sm active:scale-98"
            >
              <span>{isEn ? "Order Now" : "অর্ডার করুন"}</span>
              <span className="material-symbols-outlined text-[16px]">
                shopping_cart_checkout
              </span>
            </button>
            <button
              type="button"
              aria-label={isEn ? "Add to cart" : "কার্টে যোগ করুন"}
              onClick={handleQuickAdd}
              className="col-span-1 py-2.5 rounded-lg bg-surface-container text-primary hover:bg-surface-container-high transition-colors flex items-center justify-center border border-border-warm/60 active:scale-95"
              title={isEn ? "Add to cart" : "কার্টে যোগ করুন"}
            >
              <span className="material-symbols-outlined text-[18px]">
                add_shopping_cart
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
