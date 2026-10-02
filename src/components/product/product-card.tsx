"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Product } from "@/types/product";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, toggleWishlist, isInWishlist } = useCart();
  const isWish = isInWishlist(product.id);

  const handleDirectOrder = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product, 1);
    router.push("/checkout");
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product, 1);
  };

  return (
    <div className="product-item group flex flex-col rounded-2xl bg-surface-card border border-border-warm/70 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Product Image Stage */}
      <div className="relative aspect-square bg-surface-container overflow-hidden">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <Image
            src={product.images[0]?.url || "/brand/logo.svg"}
            alt={product.images[0]?.alt || product.nameBn}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </Link>

        {/* Discount Badge */}
        {product.discountBadge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label-sm text-xs font-semibold shadow-sm">
            {product.discountBadge}
          </span>
        )}

        {/* Wishlist Button */}
        <button
          aria-label="Add to Wishlist"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-surface-card/90 flex items-center justify-center transition-colors shadow-sm ${
            isWish ? "text-error" : "text-primary hover:text-error"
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

      {/* Product Info & Actions */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <span className="font-label-sm text-xs text-muted-olive uppercase tracking-wider">
            {product.categoryNameBn}
          </span>
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-headline-sm text-base text-primary font-semibold line-clamp-1 mt-0.5 hover:text-success-leaf transition-colors">
              {product.nameBn}
            </h3>
          </Link>

          {/* Ratings */}
          <div className="flex items-center gap-1 mt-1">
            <div className="flex items-center text-bamboo-tan text-[15px]">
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
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="font-body-sm text-xs text-muted-olive line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          {/* CTAs */}
          <div className="grid grid-cols-5 gap-1.5">
            <button
              onClick={handleDirectOrder}
              className="col-span-4 py-2.5 rounded-lg bg-primary-container text-on-primary font-label-md text-xs sm:text-sm font-semibold hover:bg-success-leaf transition-colors flex items-center justify-center gap-1 shadow-sm"
            >
              <span>অর্ডার করুন</span>
              <span className="material-symbols-outlined text-[16px]">
                shopping_cart_checkout
              </span>
            </button>
            <button
              aria-label="Add to cart"
              onClick={handleQuickAdd}
              className="col-span-1 py-2.5 rounded-lg bg-surface-container text-primary hover:bg-surface-container-high transition-colors flex items-center justify-center border border-border-warm/60"
              title="কার্টে যোগ করুন"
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
