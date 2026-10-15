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
import { useLanguage } from "@/context/language-context";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, toggleWishlist, isInWishlist, addRecentlyViewed } = useCart();
  const { isEn, language } = useLanguage();
  const [qty, setQty] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const isWish = isInWishlist(product.id);

  useEffect(() => {
    analytics.viewContent(product);
    addRecentlyViewed(product.id);
  }, [product, addRecentlyViewed]);

  const productName = isEn ? product.name : product.nameBn;
  const categoryName = isEn ? (product.categoryName || product.categoryNameBn) : product.categoryNameBn;

  const handleDirectOrder = () => {
    addItem(product, qty);
    router.push("/checkout");
  };

  const handleAddToCart = () => {
    addItem(product, qty);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1600);
  };

  const savingsAmount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? product.compareAtPrice - product.price
      : 0;

  return (
    <div className="w-full">
      {/* Top Product Showcase Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Gallery Column (7 cols on desktop) */}
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} />
        </div>

        {/* Purchasing & Config Column (5 cols on desktop) */}
        <div className="lg:col-span-5 flex flex-col gap-5 bg-surface-card p-6 sm:p-8 rounded-2xl border border-border-warm shadow-sm">
          {/* Category & Stock Status */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1 rounded-full bg-surface-subtle text-primary font-label-md text-xs sm:text-sm font-semibold tracking-wide border border-border-warm/70">
                {categoryName}
              </span>
              <div className="flex items-center gap-1.5 text-success-leaf font-label-md text-xs sm:text-sm font-bold">
                <span className="material-symbols-outlined text-[18px]">
                  check_circle
                </span>
                <span>{isEn ? "In Stock (Available)" : "স্টকে পর্যাপ্ত আছে (ইন-স্টক)"}</span>
              </div>
            </div>

            {/* Top Wishlist Trigger */}
            <button
              type="button"
              aria-label={isWish ? (isEn ? "Remove from wishlist" : "উইশলিস্ট থেকে সরান") : (isEn ? "Add to wishlist" : "পছন্দের তালিকায় রাখুন")}
              title={isWish ? (isEn ? "Remove from wishlist" : "পছন্দের তালিকা থেকে সরান") : (isEn ? "Add to wishlist" : "পছন্দের তালিকায় রাখুন")}
              onClick={() => toggleWishlist(product.id)}
              className={`p-2 rounded-xl border transition-all duration-200 flex items-center gap-1.5 text-xs font-semibold ${
                isWish
                  ? "bg-error-container/40 text-error border-error/30"
                  : "bg-surface-subtle text-muted-olive hover:text-error border-border-warm/80"
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px]"
                style={{ fontVariationSettings: isWish ? "'FILL' 1" : "'FILL' 0" }}
              >
                favorite
              </span>
              <span>{isWish ? (isEn ? "Saved" : "সংরক্ষিত") : (isEn ? "Wishlist" : "পছন্দ")}</span>
            </button>
          </div>

          {/* Product Title */}
          <div className="space-y-1">
            <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight leading-tight">
              {productName}
            </h1>
            <p className="font-body-sm text-xs sm:text-sm text-muted-olive">
              {isEn ? product.nameBn : product.name} (SKU: {product.sku})
            </p>
          </div>

          {/* Rating & Social Proof */}
          <div className="flex items-center gap-3 pb-2 bg-surface-container-low p-2.5 rounded-xl border border-border-warm/50">
            <div className="flex items-center text-bamboo-tan">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              ))}
            </div>
            <span className="font-label-lg text-sm font-bold text-on-surface">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-muted-olive font-body-sm text-xs">
              {isEn
                ? `(${product.reviewCount} verified customer reviews)`
                : `(${product.reviewCount}টি ভেরিফায়েড কাস্টমার রিভিউ)`}
            </span>
          </div>

          {/* Price Anchor Box */}
          <div className="bg-surface-cream p-4 sm:p-5 rounded-2xl border border-border-warm space-y-2">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="font-price-lg text-2xl sm:text-3xl text-primary font-bold">
                {formatPrice(product.price, { locale: language })}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="font-body-md text-base text-muted-olive line-through">
                  {formatPrice(product.compareAtPrice, { locale: language })}
                </span>
              )}
              {product.discountBadge && (
                <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label-sm text-xs font-bold tracking-wider uppercase">
                  {product.discountBadge}
                </span>
              )}
            </div>
            {savingsAmount > 0 && (
              <p className="font-label-sm text-xs text-wood-brown font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">
                  savings
                </span>
                <span>
                  {isEn
                    ? `You are saving ${formatPrice(savingsAmount, { locale: language })}!`
                    : `আপনি নগদ সাশ্রয় করছেন ${formatPrice(savingsAmount, { locale: language })} টাকা!`}
                </span>
              </p>
            )}
          </div>

          {/* Order & Quantity Module */}
          <div className="space-y-3 pt-2">
            {/* Quantity Row */}
            <div className="flex items-center justify-between">
              <span className="font-label-lg text-sm font-semibold text-on-surface">
                {isEn ? "Quantity:" : "পরিমাণ (Quantity):"}
              </span>
              <div className="flex items-center rounded-xl bg-surface-subtle p-1 border border-border-warm shadow-sm">
                <button
                  type="button"
                  aria-label={isEn ? "Decrease quantity" : "পরিমাণ কমান"}
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container active:scale-95 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    remove
                  </span>
                </button>
                <span className="w-12 text-center font-headline-sm text-base font-bold text-primary">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label={isEn ? "Increase quantity" : "পরিমাণ বাড়ান"}
                  onClick={() => setQty(qty + 1)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container active:scale-95 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    add
                  </span>
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={handleDirectOrder}
                className="flex-1 py-3.5 px-4 rounded-xl bg-primary-container text-on-primary font-semibold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-success-leaf transition-all shadow-md transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  bolt
                </span>
                <span>{isEn ? "Buy Now" : "এখনই কিনুন"}</span>
              </button>

              <button
                type="button"
                onClick={handleAddToCart}
                className={`flex-1 py-3.5 px-4 rounded-xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all border shadow-sm active:scale-95 cursor-pointer ${
                  isAdded
                    ? "bg-success-leaf text-white border-success-leaf shadow-md scale-[1.02]"
                    : "bg-surface-subtle text-primary hover:bg-surface-container-high border-border-warm"
                }`}
              >
                <span
                  className="material-symbols-outlined text-[20px] transition-transform"
                  style={{ color: isAdded ? "white" : undefined }}
                >
                  {isAdded ? "check_circle" : "shopping_basket"}
                </span>
                <span>
                  {isAdded
                    ? (isEn ? "Added to Cart!" : "কার্টে যুক্ত হয়েছে!")
                    : (isEn ? "Add to Cart" : "কার্টে যোগ করুন")}
                </span>
              </button>
            </div>

            {/* Instant Phone Call Banner */}
            <a
              href={`tel:${siteConfig.hotline}`}
              className="flex items-center justify-center gap-2 p-3 rounded-xl bg-primary text-on-primary hover:bg-wood-brown transition-colors shadow-sm text-xs sm:text-sm"
            >
              <span className="material-symbols-outlined text-[20px] text-bamboo-tan animate-pulse">
                call
              </span>
              <span>
                {isEn ? "Order by phone call: " : "সরাসরি ফোনে অর্ডার করতে কল করুন: "}
                <strong className="text-bamboo-tan tracking-wider">
                  {isEn ? siteConfig.hotline : siteConfig.hotlineDisplay}
                </strong>
              </span>
            </a>
          </div>

          {/* Trust & Guarantee Grid (4 Mini-cards) */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-surface-subtle p-3 rounded-xl border border-border-warm/70 flex items-start gap-2 shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
                local_shipping
              </span>
              <div>
                <p className="font-semibold text-xs text-primary">
                  {isEn ? "Cash on Delivery" : "ক্যাশ অন ডেলিভারি"}
                </p>
                <p className="text-[11px] leading-tight text-muted-olive">
                  {isEn ? "Pay safely after receiving your package" : "পণ্য হাতে পেয়ে দেখে মূল্য পরিশোধ করুন"}
                </p>
              </div>
            </div>

            <div className="bg-surface-subtle p-3 rounded-xl border border-border-warm/70 flex items-start gap-2 shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
                schedule
              </span>
              <div>
                <p className="font-semibold text-xs text-primary">
                  {isEn ? "2-4 Days Delivery" : "২-৪ দিনে ডেলিভারি"}
                </p>
                <p className="text-[11px] leading-tight text-muted-olive">
                  {isEn ? "Fast doorstep delivery nationwide" : "সারা বাংলাদেশে দ্রুততম হোম ডেলিভারি"}
                </p>
              </div>
            </div>

            <div className="bg-surface-subtle p-3 rounded-xl border border-border-warm/70 flex items-start gap-2 shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
                sync
              </span>
              <div>
                <p className="font-semibold text-xs text-primary">
                  {isEn ? "7 Days Warranty" : "৭ দিনের ওয়ারেন্টি"}
                </p>
                <p className="text-[11px] leading-tight text-muted-olive">
                  {isEn ? "Easy replacement for any defect" : "যেকোনো ত্রুটি পেলে সহজ রিপ্লেসমেন্ট"}
                </p>
              </div>
            </div>

            <div className="bg-surface-subtle p-3 rounded-xl border border-border-warm/70 flex items-start gap-2 shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
                verified
              </span>
              <div>
                <p className="font-semibold text-xs text-primary">
                  {isEn ? "100% Authentic" : "১০০% খাঁটি পণ্য"}
                </p>
                <p className="text-[11px] leading-tight text-muted-olive">
                  {isEn ? "Food-grade safe & quality tested" : "খাদ্য-নিরাপদ ও গুণগত মান পরীক্ষিত"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Tabs Section */}
      <ProductTabs product={product} />
    </div>
  );
}
