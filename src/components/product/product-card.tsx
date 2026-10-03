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
  const [isAdded, setIsAdded] = React.useState(false);
  const isWish = isInWishlist(product.id);

  const productName = isEn ? product.name : product.nameBn;
  const categoryName = isEn
    ? product.categoryName ||
      (product.categorySlug === "baby-care"
        ? "Baby Care"
        : product.categorySlug === "drinkware"
        ? "Drinkware & Flasks"
        : product.categorySlug === "trending"
        ? "Trending Gadgets"
        : "Lifestyle & Home")
    : product.categoryNameBn;

  const discountBadgeText = React.useMemo(() => {
    if (product.compareAtPrice && product.compareAtPrice > product.price) {
      const diff = product.compareAtPrice - product.price;
      return isEn ? `Save ৳${diff}` : `ছাড় ৳${diff}!`;
    }
    return product.discountBadge || null;
  }, [product, isEn]);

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
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1400);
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
    <div className="product-item group flex flex-col rounded-2xl bg-surface-card border border-border-warm/70 shadow-2xs hover:shadow-lg transition-all duration-300 overflow-hidden hover:border-bamboo-tan/60">
      {/* Product Image Stage (Compact 4:3 Aspect Ratio) */}
      <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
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
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        </Link>

        {/* Discount / Out of Stock Badge */}
        {!product.inStock ? (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-neutral-800 text-white font-label-sm text-[10px] sm:text-[11px] font-bold shadow-xs pointer-events-none">
            {isEn ? "Out of Stock" : "স্টক আউট"}
          </span>
        ) : discountBadgeText ? (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label-sm text-[10px] sm:text-[11px] font-bold shadow-xs pointer-events-none">
            {discountBadgeText}
          </span>
        ) : null}

        {/* Wishlist Button */}
        <button
          type="button"
          aria-label={isWish ? (isEn ? "Remove from wishlist" : "উইশলিস্ট থেকে সরান") : (isEn ? "Add to wishlist" : "উইশলিস্টে যোগ করুন")}
          title={isWish ? (isEn ? "Remove from wishlist" : "উইশলিস্ট থেকে সরান") : (isEn ? "Add to wishlist" : "উইশলিস্টে যোগ করুন")}
          onClick={handleToggleWishlist}
          className={`absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-surface-card/95 backdrop-blur-xs flex items-center justify-center transition-all duration-200 shadow-2xs border border-border-warm/60 hover:scale-110 active:scale-95 ${
            isWish
              ? "text-error border-error/20 bg-error-container/40"
              : "text-muted-olive hover:text-error"
          }`}
        >
          <span
            className="material-symbols-outlined text-[17px] sm:text-[19px] transition-transform duration-200"
            style={{ fontVariationSettings: isWish ? "'FILL' 1" : "'FILL' 0" }}
          >
            favorite
          </span>
        </button>
      </div>

      {/* Product Info & Actions */}
      <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between gap-2">
        <div>
          <span className="font-label-sm text-[10px] text-muted-olive uppercase tracking-wider block font-semibold truncate">
            {categoryName}
          </span>
          <Link
            href={`/products/${product.slug}`}
            onClick={handleProductClick}
            className="block focus:outline-none focus:underline mt-0.5"
          >
            <h3 className="font-headline-sm text-xs sm:text-[13px] text-primary font-semibold line-clamp-2 leading-snug hover:text-success-leaf transition-colors min-h-[2rem] sm:min-h-[2.1rem]">
              {productName}
            </h3>
          </Link>

          {/* Ratings */}
          <div className="flex items-center gap-1 mt-0.5">
            <div className="flex items-center text-bamboo-tan" aria-label={`Rating: ${product.rating} out of 5`}>
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-[13px] sm:text-[14px]"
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
            <span className="font-body-sm text-[10px] sm:text-[11px] text-muted-olive">
              ({product.reviewCount})
            </span>
          </div>
        </div>

        <div>
          {/* Price */}
          <div className="flex items-baseline gap-1.5 mb-1.5">
            <span className="font-price-lg text-sm sm:text-base text-primary font-bold">
              {formatPrice(product.price, { locale: language })}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="font-body-sm text-[11px] sm:text-xs text-muted-olive line-through">
                {formatPrice(product.compareAtPrice, { locale: language })}
              </span>
            )}
          </div>

          {/* CTAs */}
          {product.inStock ? (
            <div className="grid grid-cols-5 gap-1">
              <button
                type="button"
                onClick={handleDirectOrder}
                className="col-span-4 py-1.5 sm:py-2 px-1 rounded-lg bg-primary-container text-on-primary font-label-md text-[11px] sm:text-xs font-semibold hover:bg-success-leaf transition-colors flex items-center justify-center gap-1 shadow-2xs active:scale-98 cursor-pointer"
              >
                <span>{isEn ? "Buy Now" : "এখনই কিনুন"}</span>
                <span className="material-symbols-outlined text-[14px] sm:text-[15px]">
                  bolt
                </span>
              </button>
              <button
                type="button"
                aria-label={isEn ? "Add to cart" : "কার্টে যোগ করুন"}
                onClick={handleQuickAdd}
                className={`col-span-1 py-1.5 sm:py-2 rounded-lg transition-all flex items-center justify-center border active:scale-95 cursor-pointer ${
                  isAdded
                    ? "bg-success-leaf text-white border-success-leaf shadow-xs scale-105"
                    : "bg-surface-container text-primary hover:bg-surface-container-high border-border-warm/60"
                }`}
                title={isAdded ? (isEn ? "Added!" : "যুক্ত হয়েছে!") : (isEn ? "Add to cart" : "কার্টে যোগ করুন")}
              >
                <span className="material-symbols-outlined text-[16px] sm:text-[17px] transition-transform">
                  {isAdded ? "check" : "add_shopping_cart"}
                </span>
              </button>
            </div>
          ) : (
            <div className="w-full">
              <button
                type="button"
                disabled
                className="w-full py-1.5 sm:py-2 px-2 rounded-lg bg-neutral-200 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400 font-label-md text-[11px] sm:text-xs font-semibold cursor-not-allowed flex items-center justify-center gap-1"
              >
                <span className="material-symbols-outlined text-[14px]">
                  block
                </span>
                <span>{isEn ? "Stock Out" : "স্টক শেষ"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
