"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { ProductCard } from "@/components/product/product-card";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";
import { useLanguage } from "@/context/language-context";
import { formatPrice } from "@/lib/utils";
import { FlashSaleCountdown } from "./flash-sale-countdown";

interface HomeViewProps {
  products: Product[];
  categories: Category[];
  cms?: FullCmsData;
}

export function HomeView({ products, categories, cms = defaultCmsData }: HomeViewProps) {
  const { isEn, language } = useLanguage();

  const hero = cms.heroBanner || defaultCmsData.heroBanner;
  const trustBadges = cms.trustBadges || defaultCmsData.trustBadges;
  const reviews = cms.customerReviews || defaultCmsData.customerReviews;

  // Catalog Section States
  const [catalogCategory, setCatalogCategory] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState<number>(8);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  // Grouped Product Collections for Sales Showcases
  const flashSaleProducts = useMemo(() => {
    return products.filter((p) => (p.compareAtPrice && p.compareAtPrice > p.price) || p.discountBadge);
  }, [products]);

  const trendingProducts = useMemo(() => {
    return products.filter((p) => p.isFeatured || p.isBestSeller || p.rating >= 4.8);
  }, [products]);

  const babyCareProducts = useMemo(() => {
    return products.filter((p) => p.categorySlug === "baby-care");
  }, [products]);

  const drinkwareProducts = useMemo(() => {
    return products.filter((p) => p.categorySlug === "drinkware");
  }, [products]);

  const clearanceProducts = useMemo(() => {
    return products
      .filter((p) => p.compareAtPrice && p.compareAtPrice > p.price)
      .sort((a, b) => {
        const discA = (a.compareAtPrice || a.price) - a.price;
        const discB = (b.compareAtPrice || b.price) - b.price;
        return discB - discA;
      });
  }, [products]);

  // Filtered list for "All Products" section
  const filteredCatalogProducts = useMemo(() => {
    if (catalogCategory === "all") return products;
    return products.filter((p) => p.categorySlug === catalogCategory);
  }, [products, catalogCategory]);

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + 8);
      setIsLoadingMore(false);
    }, 300);
  };

  const handleSelectCatalogCategory = (catSlug: string) => {
    setCatalogCategory(catSlug);
    setVisibleCount(8);
  };

  // Primary featured product for compact hero visual card
  const heroFeaturedProduct = products[0] || null;

  return (
    <div className="flex flex-col w-full pb-16">
      {/* ========================================================
          1. COMPACT & HIGH-CONVERTING HERO SECTION
          ======================================================== */}
      <section className="relative w-full -mt-28 pt-32 sm:pt-34 pb-6 sm:pb-8 overflow-hidden bg-surface-subtle border-b border-border-warm/60">
        {/* Ambient Glow */}
        <div className="absolute -top-20 -left-16 w-72 h-72 rounded-full bg-bamboo-tan/15 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column: Compact Headline & CTAs */}
            <div className="lg:col-span-7 flex flex-col gap-3.5">
              {/* Trust Badge Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-card w-fit shadow-xs border border-border-warm text-xs font-semibold text-primary">
                <span className="w-2 h-2 rounded-full bg-success-leaf animate-pulse" />
                <span>{isEn ? "100% Authentic & Safe • Fast Nationwide Delivery" : "১০০% নিরাপদ ও খাঁটি পণ্য • সারা দেশে ক্যাশ অন ডেলিভারি"}</span>
              </div>

              {/* Headline */}
              <h1 className="font-headline-lg text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-primary tracking-tight leading-[1.2]">
                {isEn ? hero.headline.en : hero.headline.bn}
              </h1>

              {/* Sub-headline */}
              <p className="font-body-md text-xs sm:text-sm text-neutral-700 max-w-xl leading-relaxed">
                {isEn ? hero.subHeadline.en : hero.subHeadline.bn}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/shop"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-xs sm:text-sm shadow-md hover:bg-success-leaf transition-all duration-200 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                  <span>{isEn ? "Shop All Products" : "সকল পণ্য দেখুন"}</span>
                </Link>

                <a
                  href="#flash-sale"
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-secondary text-on-secondary font-bold text-xs sm:text-sm shadow-xs hover:bg-wood-brown transition-all duration-200 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">local_fire_department</span>
                  <span>{isEn ? "Flash Deals" : "হট অফার"}</span>
                </a>

                <Link
                  href="/shop?category=baby-care"
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-card text-primary border border-border-warm font-semibold text-xs sm:text-sm shadow-xs hover:bg-surface-container transition-all duration-200"
                >
                  <span className="material-symbols-outlined text-[18px]">child_care</span>
                  <span>{isEn ? "Baby Care" : "বেবি কেয়ার"}</span>
                </Link>
              </div>

              {/* 3 Value Points Strip */}
              <div className="grid grid-cols-3 gap-2 pt-2 max-w-md">
                <div className="p-2.5 rounded-xl bg-surface-card border border-border-warm/80 text-center">
                  <p className="font-bold text-xs sm:text-sm text-primary">100%</p>
                  <p className="text-[10px] text-muted-olive font-medium">{isEn ? "Safe & Tested" : "নিরাপদ উপাদান"}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-surface-card border border-border-warm/80 text-center">
                  <p className="font-bold text-xs sm:text-sm text-primary">{isEn ? "Fast Dispatch" : "দ্রুত ডেলিভারি"}</p>
                  <p className="text-[10px] text-muted-olive font-medium">{isEn ? "Inside & Outside Dhaka" : "সারা দেশে"}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-surface-card border border-border-warm/80 text-center">
                  <p className="font-bold text-xs sm:text-sm text-primary">{isEn ? "COD" : "ক্যাশ অন"}</p>
                  <p className="text-[10px] text-muted-olive font-medium">{isEn ? "Pay on Delivery" : "ডেলিভারি সুবিধা"}</p>
                </div>
              </div>
            </div>

            {/* Right Column: Compact Highlight Visual Card */}
            <div className="lg:col-span-5 relative">
              {heroFeaturedProduct ? (
                <div className="relative rounded-2xl overflow-hidden bg-surface-card border border-border-warm shadow-xl p-3 flex flex-col sm:flex-row lg:flex-col gap-3 group">
                  <div className="relative aspect-[16/10] sm:aspect-square lg:aspect-[16/10] w-full rounded-xl overflow-hidden bg-surface-container">
                    <Image
                      src={heroFeaturedProduct.images[0]?.url || hero.imageUrl || "/brand/logo.svg"}
                      alt={heroFeaturedProduct.name}
                      fill
                      priority
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                    />
                    {heroFeaturedProduct.discountBadge && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-bold text-[11px] shadow-xs">
                        {heroFeaturedProduct.discountBadge}
                      </span>
                    )}
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold">
                      {isEn ? "Featured Item" : "হট স্পটলাইট"}
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col justify-between gap-2 p-1">
                    <div>
                      <span className="text-[10px] font-bold text-muted-olive uppercase tracking-wider">
                        {isEn ? heroFeaturedProduct.categoryName : heroFeaturedProduct.categoryNameBn}
                      </span>
                      <h3 className="font-headline-sm text-sm sm:text-base font-bold text-primary line-clamp-1 mt-0.5">
                        {isEn ? heroFeaturedProduct.name : heroFeaturedProduct.nameBn}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-border-warm/60">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-bold text-base text-primary">
                          {formatPrice(heroFeaturedProduct.price, { locale: language })}
                        </span>
                        {heroFeaturedProduct.compareAtPrice && heroFeaturedProduct.compareAtPrice > heroFeaturedProduct.price && (
                          <span className="text-xs text-muted-olive line-through">
                            {formatPrice(heroFeaturedProduct.compareAtPrice, { locale: language })}
                          </span>
                        )}
                      </div>
                      <Link
                        href={`/products/${heroFeaturedProduct.slug}`}
                        className="px-3.5 py-1.5 rounded-lg bg-primary text-on-primary font-bold text-xs hover:bg-success-leaf transition-colors flex items-center gap-1 shadow-xs"
                      >
                        <span>{isEn ? "View Product" : "বিস্তারিত"}</span>
                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          CATEGORY QUICK-JUMP CHIPS BAR
          ======================================================== */}
      <section className="w-full bg-surface-card py-3 border-b border-border-warm sticky top-20 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-xs font-bold text-muted-olive uppercase tracking-wider shrink-0 hidden sm:inline mr-1">
              {isEn ? "Quick Categories:" : "ক্যাটাগরি:"}
            </span>

            <Link
              href="/shop"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-subtle hover:bg-primary hover:text-on-primary text-primary font-semibold text-xs transition-all border border-border-warm/80 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">apps</span>
              <span>{isEn ? "All Products" : "সকল পণ্য"}</span>
            </Link>

            <a
              href="#flash-sale"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary/10 hover:bg-secondary hover:text-on-secondary text-secondary font-bold text-xs transition-all border border-secondary/20 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">local_fire_department</span>
              <span>{isEn ? "Flash Sale" : "ফ্ল্যাশ সেল"}</span>
            </a>

            <Link
              href="/shop?category=baby-care"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-subtle hover:bg-primary hover:text-on-primary text-primary font-semibold text-xs transition-all border border-border-warm/80 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">child_care</span>
              <span>{isEn ? "Baby Care" : "বেবি কেয়ার"}</span>
            </Link>

            <Link
              href="/shop?category=drinkware"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-subtle hover:bg-primary hover:text-on-primary text-primary font-semibold text-xs transition-all border border-border-warm/80 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">water_bottle</span>
              <span>{isEn ? "Drinkware & Flasks" : "ড্রিঙ্কওয়্যার ও ফ্লাস্ক"}</span>
            </Link>

            <Link
              href="/shop?category=trending"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-subtle hover:bg-primary hover:text-on-primary text-primary font-semibold text-xs transition-all border border-border-warm/80 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span>{isEn ? "Trending Finds" : "ট্রেন্ডিং গ্যাজেট"}</span>
            </Link>

            <Link
              href="/shop?category=lifestyle"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-subtle hover:bg-primary hover:text-on-primary text-primary font-semibold text-xs transition-all border border-border-warm/80 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">home</span>
              <span>{isEn ? "Lifestyle & Decor" : "লাইফস্টাইল ডেকর"}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. ⚡ FLASH SALE / HOT DEALS SECTION (WITH COUNTDOWN)
          ======================================================== */}
      {flashSaleProducts.length > 0 && (
        <section id="flash-sale" className="py-8 sm:py-12 bg-surface-card border-b border-border-warm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            {/* Header with Title, Countdown & View All */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-border-warm/70">
              <div className="flex items-center flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-secondary text-on-secondary flex items-center justify-center shadow-xs">
                    <span className="material-symbols-outlined text-[20px]">
                      local_fire_department
                    </span>
                  </div>
                  <h2 className="font-headline-lg text-lg sm:text-2xl font-bold text-primary tracking-tight">
                    {isEn ? "Flash Sale & Hot Deals" : "ফ্ল্যাশ সেল ও হট অফার"}
                  </h2>
                </div>
                <FlashSaleCountdown />
              </div>

              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-secondary hover:text-wood-brown transition-colors cursor-pointer"
              >
                <span>{isEn ? "View All Flash Deals" : "সকল অফার দেখুন"}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>

            {/* Flash Sale Product Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {flashSaleProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          3. 🔥 TRENDING & POPULAR PRODUCTS SECTION
          ======================================================== */}
      {trendingProducts.length > 0 && (
        <section className="py-8 sm:py-12 bg-surface-subtle border-b border-border-warm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b border-border-warm/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-xs">
                  <span className="material-symbols-outlined text-[20px]">
                    trending_up
                  </span>
                </div>
                <div>
                  <h2 className="font-headline-lg text-lg sm:text-2xl font-bold text-primary tracking-tight">
                    {isEn ? "Trending & Best Sellers" : "জনপ্রিয় ও বেস্ট-সেলার পণ্য"}
                  </h2>
                </div>
              </div>

              <Link
                href="/shop?category=trending"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:text-success-leaf transition-colors cursor-pointer"
              >
                <span>{isEn ? "View All Trending" : "সকল ট্রেন্ডিং দেখুন"}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {trendingProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          4. 👶 BABY CARE & FEEDING SHOWCASE SECTION
          ======================================================== */}
      {babyCareProducts.length > 0 && (
        <section className="py-8 sm:py-12 bg-surface-card border-b border-border-warm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b border-border-warm/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-success-leaf/15 text-success-leaf flex items-center justify-center shadow-xs">
                  <span className="material-symbols-outlined text-[20px]">
                    child_care
                  </span>
                </div>
                <div>
                  <h2 className="font-headline-lg text-lg sm:text-2xl font-bold text-primary tracking-tight">
                    {isEn ? "Baby Care & Feeding Essentials" : "বেবি কেয়ার ও ফিডিং সংকলন"}
                  </h2>
                </div>
              </div>

              <Link
                href="/shop?category=baby-care"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:text-success-leaf transition-colors cursor-pointer"
              >
                <span>{isEn ? "View All Baby Care" : "সকল বেবি কেয়ার দেখুন"}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {babyCareProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          5. 💧 HYDRATION & DRINKWARE SHOWCASE SECTION
          ======================================================== */}
      {drinkwareProducts.length > 0 && (
        <section className="py-8 sm:py-12 bg-surface-subtle border-b border-border-warm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b border-border-warm/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-bamboo-tan/20 text-wood-brown flex items-center justify-center shadow-xs">
                  <span className="material-symbols-outlined text-[20px]">
                    water_bottle
                  </span>
                </div>
                <div>
                  <h2 className="font-headline-lg text-lg sm:text-2xl font-bold text-primary tracking-tight">
                    {isEn ? "Hydration & Insulated Drinkware" : "স্মার্ট ফ্লাস্ক ও ওয়াটার বটল"}
                  </h2>
                </div>
              </div>

              <Link
                href="/shop?category=drinkware"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:text-success-leaf transition-colors cursor-pointer"
              >
                <span>{isEn ? "View All Drinkware" : "সকল ড্রিঙ্কওয়্যার দেখুন"}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {drinkwareProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          6. 🏷️ CLEARANCE & SPECIAL SAVINGS SHOWCASE
          ======================================================== */}
      {clearanceProducts.length > 0 && (
        <section className="py-8 sm:py-12 bg-surface-card border-b border-border-warm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b border-border-warm/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shadow-xs">
                  <span className="material-symbols-outlined text-[20px]">
                    sell
                  </span>
                </div>
                <div>
                  <h2 className="font-headline-lg text-lg sm:text-2xl font-bold text-primary tracking-tight">
                    {isEn ? "Clearance & Mega Savings Deals" : "ক্লিয়ারেন্স ও মেগা ডিসকাউন্ট"}
                  </h2>
                </div>
              </div>

              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-secondary hover:text-wood-brown transition-colors cursor-pointer"
              >
                <span>{isEn ? "View All Clearance" : "সকল ক্লিয়ারেন্স দেখুন"}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {clearanceProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          7. 🛍️ ALL PRODUCTS CATALOG WITH "LOAD MORE" (NO PAGINATION)
          ======================================================== */}
      <section id="all-products" className="py-10 sm:py-14 bg-surface-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="font-label-md text-xs font-bold text-bamboo-tan uppercase tracking-widest">
              {isEn ? "DISCOVER EVERYTHING" : "আমাদের সম্পূর্ণ ক্যাটালগ"}
            </span>
            <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
              {isEn ? "Explore All Store Products" : "সকল প্রডাক্ট সংকলন"}
            </h2>
            <p className="text-xs sm:text-sm text-muted-olive mt-1.5">
              {isEn
                ? "Browse by category and easily load more items without leaving the page."
                : "ক্যাটাগরি ফিল্টার করুন এবং সহজেই আরো পণ্য লোড করুন।"}
            </p>
          </div>

          {/* Interactive Filter Pills */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar py-2 mb-8">
            <button
              type="button"
              onClick={() => handleSelectCatalogCategory("all")}
              className={`px-4 py-2 rounded-full font-label-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                catalogCategory === "all"
                  ? "bg-primary text-on-primary shadow-xs font-bold"
                  : "bg-surface-card hover:bg-surface-container text-on-surface border border-border-warm"
              }`}
            >
              {isEn ? `All Items (${products.length})` : `সকল পণ্য (${products.length})`}
            </button>

            {categories.map((cat) => {
              const isSelected = catalogCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCatalogCategory(cat.slug)}
                  className={`px-4 py-2 rounded-full font-label-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? "bg-primary text-on-primary shadow-xs font-bold"
                      : "bg-surface-card hover:bg-surface-container text-on-surface border border-border-warm"
                  }`}
                >
                  {isEn ? cat.name : cat.nameBn}
                </button>
              );
            })}
          </div>

          {/* Catalog Products Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {filteredCatalogProducts.slice(0, visibleCount).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* "Load More" Action Area */}
          <div className="mt-10 flex flex-col items-center justify-center gap-3">
            <p className="text-xs text-muted-olive font-medium">
              {isEn
                ? `Showing ${Math.min(visibleCount, filteredCatalogProducts.length)} of ${filteredCatalogProducts.length} products`
                : `মোট ${filteredCatalogProducts.length}টির মধ্যে ${Math.min(visibleCount, filteredCatalogProducts.length)}টি পণ্য দেখাচ্ছে`}
            </p>

            {visibleCount < filteredCatalogProducts.length ? (
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="px-8 py-3 rounded-xl bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                {isLoadingMore ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{isEn ? "Loading Products..." : "পণ্য লোড হচ্ছে..."}</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">expand_circle_down</span>
                    <span>{isEn ? "Load More Products" : "আরো পণ্য দেখুন"}</span>
                  </>
                )}
              </button>
            ) : (
              <Link
                href="/shop"
                className="px-6 py-2.5 rounded-xl bg-surface-card border border-border-warm hover:bg-surface-container text-primary font-semibold text-xs transition-colors flex items-center gap-1.5"
              >
                <span>{isEn ? "Visit Full Shop Catalog & Filters" : "সম্পূর্ণ শপ ক্যাটালগ ও ফিল্টার দেখুন"}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================
          8. TRUST BADGES STRIP (4 ICONS)
          ======================================================== */}
      {trustBadges && trustBadges.length > 0 && (
        <section className="w-full bg-surface-card py-8 border-t border-b border-border-warm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {trustBadges.map((badge, idx) => {
                const bgStyles = [
                  "bg-success-leaf/10 text-success-leaf",
                  "bg-bamboo-tan/15 text-wood-brown",
                  "bg-primary/10 text-primary",
                  "bg-secondary/10 text-secondary",
                ];
                return (
                  <div key={badge.id || idx} className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-surface-subtle transition-colors">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${bgStyles[idx % bgStyles.length]}`}>
                      <span className="material-symbols-outlined text-[26px]">
                        {badge.icon || "verified"}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-headline-sm text-sm font-bold text-neutral-900">
                        {isEn ? badge.title.en : badge.title.bn}
                      </h4>
                      <p className="font-body-sm text-xs text-neutral-500 mt-0.5 leading-relaxed">
                        {isEn ? badge.description.en : badge.description.bn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          9. CUSTOMER REVIEWS
          ======================================================== */}
      {reviews && reviews.length > 0 && (
        <section className="py-12 sm:py-16 bg-surface-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="font-label-md text-xs font-bold text-bamboo-tan uppercase tracking-widest">
                {isEn ? "VERIFIED CUSTOMER REVIEWS" : "গ্রাহক সন্তুষ্টি ও মতামত"}
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1.5">
                {isEn ? "What Our Verified Customers Say" : "আমাদের পণ্য সম্পর্কে আসল গ্রাহকদের রিভিউ"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews
                .filter((r) => r.featured !== false)
                .slice(0, 3)
                .map((rev, rIdx) => {
                  const ratingVal = Math.max(1, Math.min(5, rev.rating || 5));
                  const nameStr =
                    typeof rev.name === "string"
                      ? rev.name
                      : (isEn ? rev.name?.en : rev.name?.bn) || "Customer";
                  const initial = (nameStr || "C").charAt(0).toUpperCase();
                  const commentStr =
                    typeof rev.comment === "string"
                      ? rev.comment
                      : (isEn ? rev.comment?.en : rev.comment?.bn) || "";
                  const locationStr =
                    typeof rev.location === "string"
                      ? rev.location
                      : (isEn ? rev.location?.en : rev.location?.bn) || "";

                  return (
                    <div
                      key={rev.id || rIdx}
                      className="bg-surface-card p-5 rounded-2xl border border-border-warm flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-1 text-amber-500">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className={`text-[15px] ${
                                  star <= ratingVal ? "text-amber-500" : "text-neutral-300"
                                }`}
                              >
                                ★
                              </span>
                            ))}
                            <span className="text-xs font-bold text-neutral-700 ml-1">
                              {ratingVal}.0
                            </span>
                          </div>
                          {rev.isVerified && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-leaf/10 text-success-leaf text-[10px] font-bold">
                              <span className="material-symbols-outlined text-[13px]">verified</span>
                              <span>{isEn ? "Verified" : "ভেরিফাইড"}</span>
                            </span>
                          )}
                        </div>

                        <p className="text-xs sm:text-sm text-neutral-700 italic mb-4 leading-relaxed line-clamp-3">
                          &ldquo;{commentStr}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center gap-3 pt-3 border-t border-border-warm/60">
                        <div className="w-8 h-8 rounded-full bg-primary/15 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                          {initial}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-neutral-900 leading-tight">
                            {nameStr}
                          </p>
                          {locationStr && (
                            <p className="text-[11px] text-muted-olive leading-tight mt-0.5">
                              {locationStr}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
