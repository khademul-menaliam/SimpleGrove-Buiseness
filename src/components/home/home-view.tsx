"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Flame, Star, ArrowRight, ShieldCheck, CreditCard, Truck, RotateCcw } from "lucide-react";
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
  // Group collections - sized for wide responsive grids
  const flashSaleProducts = useMemo(() => {
    const list = products.filter((p) => (p.compareAtPrice && p.compareAtPrice > p.price) || p.discountBadge || p.isFlashSale);
    return list.length >= 10 ? list.slice(0, 10) : list.length >= 8 ? list.slice(0, 8) : list.slice(0, 4);
  }, [products]);

  const bestSellerProducts = useMemo(() => {
    const list = products.filter((p) => p.isBestSeller || p.rating >= 4.8 || p.isFeatured);
    return list.length >= 10 ? list.slice(0, 10) : list.length >= 8 ? list.slice(0, 8) : list.slice(0, 4);
  }, [products]);

  const trendingCatalogProducts = useMemo(() => {
    return products.slice(0, 10);
  }, [products]);

  return (
    <div className="flex flex-col w-full bg-[#f8f9fa] pb-12 sm:pb-16 min-h-screen">
      {/* 1. FULL WIDTH HERO BANNER CAROUSEL */}
      <HeroCarousel cms={cms} />

      {/* 2. CIRCULAR CATEGORY QUICK ICONS */}
      <CategoryIconBar categories={categories} />

      {/* 3. ⚡ FLASH SALE SECTION (MOTION VIEW STYLE) */}
      {flashSaleProducts.length > 0 && (
        <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5">
          <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-200/80 shadow-xs">
            {/* Header with Title, Timer & View All */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <Flame className="w-6 h-6 text-secondary fill-secondary" />
                  <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900">
                    Flash Sale & Special Deals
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
                  className="text-xs sm:text-sm font-bold text-primary hover:underline inline-flex items-center gap-1.5 shrink-0"
                >
                  <span>View All Deals</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Product Grid: 2 cols on mobile, 4 on desktop, 5 on wide screens */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-2.5 md:gap-3 pt-4">
              {flashSaleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. ⭐ BEST SELLERS / POPULAR PRODUCTS */}
      {bestSellerProducts.length > 0 && (
        <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5">
          <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-200/80 shadow-xs">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900">
                  Best Selling Products
                </h2>
              </div>
              <Link
                href="/best-sellers"
                className="text-xs sm:text-sm font-bold text-primary hover:underline inline-flex items-center gap-1.5"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Product Grid: 2 cols on mobile, 4 on desktop, 5 on wide screens */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-2.5 md:gap-3 pt-4">
              {bestSellerProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 📦 EXPLORE ALL PRODUCTS (CLEAN & DIRECT LINK TO SHOP PAGE) */}
      <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5">
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-200/80 shadow-xs">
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
              className="text-xs sm:text-sm font-bold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Product Grid: 2 cols on mobile, 4 on desktop, 5 on wide screens */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-2.5 md:gap-3 pt-4">
            {trendingCatalogProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Bottom Direct CTA Button to Shop Page */}
          <div className="flex justify-center mt-3 pt-2 border-t border-gray-100">
            <Link
              href="/shop"
              className="px-5 sm:px-6 py-2 sm:py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white font-bold text-xs sm:text-sm transition-all duration-150 shadow-xs active:scale-95 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. 🛡️ TRUST ASSURANCE FOOTER STRIP */}
      <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 pt-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-xs">
          {cms?.trustBadges && cms.trustBadges.length >= 4 ? (
            cms.trustBadges.slice(0, 4).map((badge, idx) => {
              const colors = [
                { bg: "bg-emerald-50 text-emerald-600", icon: ShieldCheck },
                { bg: "bg-blue-50 text-blue-600", icon: CreditCard },
                { bg: "bg-amber-50 text-amber-600", icon: Truck },
                { bg: "bg-purple-50 text-purple-600", icon: RotateCcw },
              ];
              const theme = colors[idx % colors.length];
              const IconComp = theme.icon;
              const title = typeof badge.title === "string" ? badge.title : badge.title?.en || badge.title?.bn || "Guaranteed";
              const desc = typeof badge.description === "string" ? badge.description : badge.description?.en || badge.description?.bn || "";

              return (
                <div key={badge.id || idx} className="flex items-center gap-3 p-2">
                  <div className={`w-10 h-10 rounded-full ${theme.bg} flex items-center justify-center shrink-0`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-gray-900">{title}</p>
                    <p className="text-[11px] text-gray-500">{desc}</p>
                  </div>
                </div>
              );
            })
          ) : (
            <>
              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">100% Authentic</p>
                  <p className="text-[11px] text-gray-500">Genuine quality assured</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">Cash on Delivery</p>
                  <p className="text-[11px] text-gray-500">Pay upon package arrival</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">Fast Express Shipping</p>
                  <p className="text-[11px] text-gray-500">24-48 hrs inside Dhaka</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">7 Days Return</p>
                  <p className="text-[11px] text-gray-500">Easy replacement policy</p>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
