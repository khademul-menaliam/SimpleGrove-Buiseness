"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { Product } from "@/types/product";
import { products as staticProducts } from "@/data/products";
import { ProductCard } from "@/components/product/product-card";
import { useIsMounted } from "@/lib/hooks/use-is-mounted";
import { useLanguage } from "@/context/language-context";

export default function RecentlyViewedPage() {
  const { recentlyViewed, clearRecentlyViewed } = useCart();
  const isMounted = useIsMounted();
  const { isEn } = useLanguage();

  // Map recently viewed product IDs to product objects maintaining latest-first order
  const recentProducts: Product[] = isMounted
    ? recentlyViewed
        .map((id) => staticProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
    : [];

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
        <span className="text-primary font-semibold">
          {isEn ? "Recently Viewed Products" : "সম্প্রতি দেখা পণ্য (Recently Viewed)"}
        </span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border-warm mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-primary text-xs font-semibold uppercase tracking-wider mb-2 border border-border-warm">
            <span className="material-symbols-outlined text-[15px] text-secondary">
              history
            </span>
            <span>{isEn ? "Browsing History" : "ব্রাউজিং ইতিহাস"}</span>
          </div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl lg:text-4xl font-bold text-primary tracking-tight">
            {isEn
              ? `Recently Viewed Products (${isMounted ? recentProducts.length : 0})`
              : `সম্প্রতি দেখা পণ্য (${isMounted ? recentProducts.length : 0})`}
          </h1>
          <p className="font-body-md text-xs sm:text-sm text-on-surface-variant mt-1">
            {isEn
              ? "Products you have recently explored or inspected."
              : "যেসব পণ্য আপনি সম্প্রতি ব্রাউজ বা পরিদর্শন করেছেন।"}
          </p>
        </div>

        {isMounted && recentProducts.length > 0 && (
          <button
            type="button"
            onClick={clearRecentlyViewed}
            className="px-3.5 py-2.5 rounded-xl bg-surface-subtle text-muted-olive hover:text-error text-xs sm:text-sm font-medium transition-colors border border-border-warm flex items-center gap-1 active:scale-95 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">
              delete_sweep
            </span>
            <span>{isEn ? "Clear History" : "হিস্ট্রি মুছে ফেলুন"}</span>
          </button>
        )}
      </div>

      {/* Main Content */}
      {!isMounted ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 bg-surface-container rounded-2xl" />
          ))}
        </div>
      ) : recentProducts.length === 0 ? (
        <div className="text-center py-20 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-4 max-w-2xl mx-auto shadow-sm">
          <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center text-muted-olive">
            <span className="material-symbols-outlined text-[42px] text-muted-olive/80">
              manage_search
            </span>
          </div>
          <h2 className="font-headline-sm text-xl sm:text-2xl font-bold text-primary">
            {isEn ? "No recently viewed products" : "আপনি সম্প্রতি কোনো পণ্য দেখেননি"}
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant max-w-md leading-relaxed">
            {isEn
              ? "Explore our product catalog, and products you view will automatically appear here."
              : "আমাদের ক্যাটালগ থেকে বিভিন্ন পণ্য দেখুন, সেগুলো স্বয়ংক্রিয়ভাবে এখানে সংরক্ষিত হবে।"}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/shop"
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold text-xs sm:text-sm hover:bg-success-leaf transition-colors shadow-md active:scale-95"
            >
              {isEn ? "Browse Shop Catalog" : "ক্যাটালগ ব্রাউজ করুন"}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
