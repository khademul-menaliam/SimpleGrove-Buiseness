"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";
import { FlashSaleCountdown } from "./flash-sale-countdown";
import { HeroCarousel } from "./hero-carousel";
import { CategoryIconBar } from "./category-icon-bar";

interface HomeViewProps {
  products: Product[];
  categories: Category[];
  cms?: FullCmsData;
}

export function HomeView({ products, categories, cms = defaultCmsData }: HomeViewProps) {
  // Group collections - sliced in multiples of 4 so every row is completely balanced
  const flashSaleProducts = useMemo(() => {
    const list = products.filter((p) => (p.compareAtPrice && p.compareAtPrice > p.price) || p.discountBadge || p.isFlashSale);
    return list.length >= 8 ? list.slice(0, 8) : list.slice(0, 4);
  }, [products]);

  const bestSellerProducts = useMemo(() => {
    const list = products.filter((p) => p.isBestSeller || p.rating >= 4.8 || p.isFeatured);
    return list.length >= 8 ? list.slice(0, 8) : list.slice(0, 4);
  }, [products]);

  const trendingCatalogProducts = useMemo(() => {
    return products.slice(0, 8);
  }, [products]);

  return (
    <div className="flex flex-col w-full bg-[#f8f9fa] pb-12 sm:pb-16 min-h-screen">
      {/* 1. CLEAN HERO BANNER CAROUSEL */}
      <HeroCarousel cms={cms} />

      {/* 2. CIRCULAR CATEGORY QUICK ICONS */}
      <CategoryIconBar categories={categories} />

      {/* 3. ⚡ FLASH SALE SECTION (MOTION VIEW STYLE) */}
      {flashSaleProducts.length > 0 && (
        <section className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-5">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-xs">
            {/* Header with Title, Timer & View All */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-emerald-600 text-[24px]">local_fire_department</span>
                  <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900">
                    Flash Sale & Special Offers
                  </h2>
                </div>
                <div className="hidden md:block">
                  <FlashSaleCountdown />
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3">
                <div className="block md:hidden">
                  <FlashSaleCountdown />
                </div>
                <Link
                  href="/flash-sale"
                  className="text-xs sm:text-sm font-bold text-emerald-600 hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  <span>View All Deals</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Product Grid: 4 columns on desktop */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4 pt-4">
              {flashSaleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. ⭐ BEST SELLERS / POPULAR PRODUCTS */}
      {bestSellerProducts.length > 0 && (
        <section className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-5">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-xs">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500 text-[22px]">star</span>
                <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900">
                  Best Selling Products
                </h2>
              </div>
              <Link
                href="/best-sellers"
                className="text-xs sm:text-sm font-bold text-emerald-600 hover:underline inline-flex items-center gap-1"
              >
                <span>View All</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>

            {/* Product Grid: 4 columns on desktop */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4 pt-4">
              {bestSellerProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 📦 EXPLORE ALL PRODUCTS (CLEAN & DIRECT LINK TO SHOP PAGE) */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-5">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-xs">
          {/* Simple Header with direct redirect to /shop */}
          <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900">
                Explore All Products
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Handpicked premium quality essentials with nationwide cash on delivery.
              </p>
            </div>

            <Link
              href="/shop"
              className="text-xs sm:text-sm font-bold text-emerald-600 hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>View All ({products.length})</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>

          {/* Product Grid: 4 cols on desktop */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4 pt-4">
            {trendingCatalogProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Bottom Direct CTA Button to Shop Page */}
          <div className="flex justify-center mt-6 pt-4 border-t border-gray-100">
            <Link
              href="/shop"
              className="px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-all duration-200 shadow-sm active:scale-98 inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Visit Shop to See All {products.length} Products</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. 🛡️ TRUST ASSURANCE FOOTER STRIP */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 pt-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white rounded-2xl p-4 border border-gray-200/80">
          <div className="flex items-center gap-3 p-2">
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">verified</span>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-gray-900">100% Authentic</p>
              <p className="text-[11px] text-gray-500">Genuine quality assured</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">payments</span>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-gray-900">Cash on Delivery</p>
              <p className="text-[11px] text-gray-500">Pay upon package arrival</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">local_shipping</span>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-gray-900">Fast Express Shipping</p>
              <p className="text-[11px] text-gray-500">24-48 hrs inside Dhaka</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">published_with_changes</span>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-gray-900">7 Days Return</p>
              <p className="text-[11px] text-gray-500">Easy replacement policy</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
