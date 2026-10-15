"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { Product } from "@/types/product";
import { products as staticProducts } from "@/data/products";
import { ProductCard } from "@/components/product/product-card";
import { useIsMounted } from "@/lib/hooks/use-is-mounted";
import { useLanguage } from "@/context/language-context";

export default function WishlistPage() {
  const { wishlist, clearWishlist, addItem } = useCart();
  const isMounted = useIsMounted();
  const { isEn } = useLanguage();

  // Filter products that are in the user's wishlist
  const wishlistProducts: Product[] = isMounted
    ? staticProducts.filter((p) => wishlist.includes(p.id))
    : [];

  const handleAddAllToCart = () => {
    wishlistProducts.forEach((prod) => {
      addItem(prod, 1);
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full pb-16">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span>{isEn ? "Home" : "হোম"}</span>
        </Link>
        <span className="opacity-40">/</span>
        <Link href="/shop" className="hover:text-primary transition-colors">
          {isEn ? "Shop" : "শপ"}
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">{isEn ? "Wishlist" : "পছন্দের তালিকা (Wishlist)"}</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border-warm mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-error-container/40 text-error text-xs font-semibold uppercase tracking-wider mb-2 border border-error/20">
            <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              favorite
            </span>
            <span>{isEn ? "Saved Items" : "সংরক্ষিত পণ্য"}</span>
          </div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl lg:text-4xl font-bold text-primary tracking-tight">
            {isEn
              ? `Your Wishlist (${isMounted ? wishlist.length : 0})`
              : `আপনার পছন্দের তালিকা (${isMounted ? wishlist.length : 0})`}
          </h1>
          <p className="font-body-md text-xs sm:text-sm text-on-surface-variant mt-1">
            {isEn
              ? "Items you have saved to purchase later or keep track of."
              : "যেসব পণ্য আপনি পরবর্তীতে কেনার জন্য সংরক্ষণ করে রেখেছেন।"}
          </p>
        </div>

        {isMounted && wishlistProducts.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleAddAllToCart}
              className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-success-leaf transition-colors flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">
                shopping_cart_checkout
              </span>
              <span>{isEn ? "Add All to Cart" : "সবগুলো কার্টে যোগ করুন"}</span>
            </button>
            <button
              type="button"
              onClick={clearWishlist}
              className="px-3.5 py-2.5 rounded-xl bg-surface-subtle text-muted-olive hover:text-error text-xs sm:text-sm font-medium transition-colors border border-border-warm flex items-center gap-1 active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">
                delete_sweep
              </span>
              <span>{isEn ? "Clear Wishlist" : "মুছে ফেলুন"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {!isMounted ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 bg-surface-container rounded-2xl" />
          ))}
        </div>
      ) : wishlistProducts.length === 0 ? (
        <div className="text-center py-20 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-4 max-w-2xl mx-auto shadow-sm">
          <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center text-muted-olive">
            <span className="material-symbols-outlined text-[42px] text-muted-olive/80">
              favorite_border
            </span>
          </div>
          <h2 className="font-headline-sm text-xl sm:text-2xl font-bold text-primary">
            {isEn ? "Your wishlist is empty" : "আপনার পছন্দের তালিকা বর্তমানে খালি"}
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant max-w-md leading-relaxed">
            {isEn
              ? "Click the heart icon on any product to save it here for future easy access."
              : "কোনো পণ্য আপনার পছন্দ হলে পণ্যের ওপরের হার্ট (Heart) আইকনে ক্লিক করে এখানে সংরক্ষণ করে রাখতে পারেন।"}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/shop"
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold text-xs sm:text-sm hover:bg-success-leaf transition-colors shadow-md active:scale-95"
            >
              {isEn ? "Explore Shop (Shop All)" : "কালেকশন দেখুন (Shop All)"}
            </Link>
            <Link
              href="/shop?category=baby-care"
              className="px-6 py-3 rounded-xl bg-surface-subtle text-primary font-semibold text-xs sm:text-sm hover:bg-surface-container transition-colors border border-border-warm active:scale-95"
            >
              {isEn ? "Baby Care Essentials" : "বেবি কেয়ার সামগ্রী"}
            </Link>
          </div>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Quick Info Strip */}
          <div className="mt-12 p-6 rounded-2xl bg-surface-subtle border border-border-warm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-[28px]">
                local_shipping
              </span>
              <div>
                <h3 className="font-headline-sm text-sm font-bold text-primary">
                  {isEn ? "Fast Doorstep Delivery Nationwide" : "সারা বাংলাদেশে দ্রুততম হোম ডেলিভারি"}
                </h3>
                <p className="text-xs text-muted-olive">
                  {isEn
                    ? "Inside Dhaka ৳80, Outside Dhaka ৳150. Free shipping on pre-payment orders!"
                    : "ঢাকার ভিতরে ৮০ টাকা, ঢাকার বাইরে ১৫০ টাকা। প্রি-পেমেন্ট অর্ডারে ফ্রি ডেলিভারি!"}
                </p>
              </div>
            </div>
            <Link
              href="/shop"
              className="text-xs sm:text-sm text-primary font-bold hover:underline shrink-0 flex items-center gap-1"
            >
              <span>{isEn ? "Discover more products" : "আরও পণ্য খুঁজুন"}</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
