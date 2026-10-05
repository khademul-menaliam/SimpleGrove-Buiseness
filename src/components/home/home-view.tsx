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
import { formatPrice } from "@/lib/utils";
import { FlashSaleCountdown } from "./flash-sale-countdown";
import { MobileAutoSlider } from "./mobile-auto-slider";

interface HomeViewProps {
  products: Product[];
  categories: Category[];
  cms?: FullCmsData;
}

export function HomeView({ products, categories, cms = defaultCmsData }: HomeViewProps) {
  const hero = cms.heroBanner || defaultCmsData.heroBanner;
  const trustBadges = cms.trustBadges || defaultCmsData.trustBadges;
  const reviews = cms.customerReviews || defaultCmsData.customerReviews;

  // Catalog Section States
  const [catalogCategory, setCatalogCategory] = useState<string>("all");
  const [catalogVisibleCount, setCatalogVisibleCount] = useState<number>(8);
  const [isLoadingMoreCatalog, setIsLoadingMoreCatalog] = useState<boolean>(false);

  const handleSelectCatalogCategory = (catSlug: string) => {
    setCatalogCategory(catSlug);
    setCatalogVisibleCount(8);
  };

  const handleLoadMoreCatalog = () => {
    setIsLoadingMoreCatalog(true);
    setTimeout(() => {
      setCatalogVisibleCount((prev) => prev + 8);
      setIsLoadingMoreCatalog(false);
    }, 150);
  };

  // Grouped Product Collections for High-Converting Showcases
  const flashSaleProducts = useMemo(() => {
    return products.filter((p) => (p.compareAtPrice && p.compareAtPrice > p.price) || p.discountBadge);
  }, [products]);

  const comboProducts = useMemo(() => {
    return products
      .filter((p) => (p.compareAtPrice && p.compareAtPrice - p.price >= 400) || p.isBestSeller)
      .slice(0, 5);
  }, [products]);

  const trendingProducts = useMemo(() => {
    return products.filter((p) => p.isFeatured || p.isBestSeller || p.rating >= 4.8);
  }, [products]);

  // Filtered list for "All Products" section
  const filteredCatalogProducts = useMemo(() => {
    if (catalogCategory === "all") return products;
    return products.filter((p) => p.categorySlug === catalogCategory);
  }, [products, catalogCategory]);

  const heroFeaturedProduct = products[0] || null;

  return (
    <div className="flex flex-col w-full pb-10 sm:pb-16">
      {/* ========================================================
          1. CLEAN & COMPACT HERO SECTION
          ======================================================== */}
      <section className="relative w-full pt-3 sm:pt-5 pb-4 sm:pb-6 overflow-hidden bg-surface-subtle border-b border-border-warm/70">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 items-center">
            {/* Left Column: Headline & Action Triggers */}
            <div className="md:col-span-7 flex flex-col gap-2 sm:gap-2.5">
              {/* Trust Badge Pill */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-card w-fit shadow-2xs border border-border-warm text-[10px] sm:text-[11px] font-bold text-primary">
                <span className="w-1.5 h-1.5 rounded-full bg-success-leaf animate-pulse" />
                <span>100% Authentic • Cash on Delivery</span>
              </div>

              {/* Main Headline */}
              <h1 className="font-headline-lg text-lg sm:text-2xl md:text-3xl font-extrabold text-primary tracking-tight leading-tight">
                {hero.headline.en}
              </h1>

              {/* Sub-headline */}
              <p className="font-body-md text-[11px] sm:text-xs text-neutral-600 max-w-lg leading-relaxed">
                {hero.subHeadline.en}
              </p>

              {/* Action Buttons (Compact & Minimal) */}
              <div className="flex items-center gap-2 pt-0.5">
                <Link
                  href="/shop"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-bold text-[11px] sm:text-xs shadow-2xs hover:bg-success-leaf transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">shopping_bag</span>
                  <span>Shop All</span>
                </Link>

                <a
                  href="#flash-sale"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-on-secondary font-bold text-[11px] sm:text-xs shadow-2xs hover:bg-wood-brown transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
                  <span>Flash Deals</span>
                </a>
              </div>

              {/* Ultra-Compact 1-Row Trust Strip */}
              <div className="flex items-center gap-1.5 sm:gap-2.5 pt-0.5 text-[9px] sm:text-[10.5px] text-muted-olive font-medium whitespace-nowrap overflow-hidden">
                <span className="inline-flex items-center gap-0.5 shrink-0">
                  <span className="material-symbols-outlined text-[12px] sm:text-[13px] text-success-leaf">check_circle</span>
                  <span>100% Safe</span>
                </span>
                <span className="opacity-30 shrink-0">•</span>
                <span className="inline-flex items-center gap-0.5 shrink-0">
                  <span className="material-symbols-outlined text-[12px] sm:text-[13px] text-success-leaf">local_shipping</span>
                  <span>Fast COD</span>
                </span>
                <span className="opacity-30 shrink-0">•</span>
                <span className="inline-flex items-center gap-0.5 shrink-0">
                  <span className="material-symbols-outlined text-[12px] sm:text-[13px] text-success-leaf">published_with_changes</span>
                  <span>7-Day Return</span>
                </span>
              </div>
            </div>

            {/* Right Column: Clean, Frameless Hero Visual Banner */}
            <div className="md:col-span-5 relative">
              {heroFeaturedProduct ? (
                <Link
                  href={`/products/${heroFeaturedProduct.slug}`}
                  className="group relative block w-full aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border border-border-warm/80 shadow-xs hover:shadow-md transition-all duration-300"
                  aria-label={heroFeaturedProduct.name}
                >
                  <Image
                    src={heroFeaturedProduct.images[0]?.url || hero.imageUrl || "/brand/logo.svg"}
                    alt={heroFeaturedProduct.name}
                    fill
                    priority
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />

                  {/* Gradient Overlay & Floating Pill */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent flex flex-col justify-between p-3 sm:p-3.5">
                    {/* Top Tag */}
                    <div className="flex items-center justify-between">
                      {heroFeaturedProduct.discountBadge ? (
                        <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-bold text-[10px] shadow-xs">
                          {heroFeaturedProduct.discountBadge}
                        </span>
                      ) : <span />}
                      <span className="px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-xs text-white text-[9px] font-semibold">
                        Featured
                      </span>
                    </div>

                    {/* Bottom Info Bar */}
                    <div className="flex items-end justify-between gap-2 text-white">
                      <div className="min-w-0">
                        <p className="text-[11px] sm:text-xs font-bold line-clamp-1 group-hover:text-bamboo-tan transition-colors">
                          {heroFeaturedProduct.name}
                        </p>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-xs sm:text-sm font-extrabold text-white">
                            {formatPrice(heroFeaturedProduct.price, { locale: "en" })}
                          </span>
                          {heroFeaturedProduct.compareAtPrice && heroFeaturedProduct.compareAtPrice > heroFeaturedProduct.price && (
                            <span className="text-[10px] text-white/70 line-through">
                              {formatPrice(heroFeaturedProduct.compareAtPrice, { locale: "en" })}
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shrink-0 group-hover:bg-primary group-hover:scale-110 transition-all">
                        <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                      </span>
                    </div>
                  </div>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. QUICK CATEGORY TILES (5 IN A ROW ON MD+, AUTO SLIDER ON MOBILE)
          ======================================================== */}
      <section id="categories" className="py-5 sm:py-7 bg-surface border-b border-border-warm/70">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          <div className="flex items-end justify-between mb-3.5 sm:mb-5">
            <div>
              <span className="text-[10px] sm:text-[11px] font-bold text-bamboo-tan uppercase tracking-widest block">
                EXPLORE CATALOG
              </span>
              <h2 className="font-headline-lg text-base sm:text-xl font-bold text-primary tracking-tight mt-0.5">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-bold text-primary hover:text-success-leaf transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </Link>
          </div>

          {/* DESKTOP VIEW: EXACT 5 IN A ROW */}
          <div className="hidden md:grid md:grid-cols-5 gap-3 lg:gap-3.5">
            {categories.map((cat) => {
              const isUpcoming = cat.status === "upcoming";
              return (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="product-item group flex flex-col rounded-2xl bg-surface-card border border-border-warm/80 shadow-2xs hover:shadow-md transition-all duration-300 overflow-hidden hover:border-primary/40"
                >
                  <div className="relative aspect-[4/3] bg-surface-subtle overflow-hidden">
                    <Image
                      src={cat.imageUrl}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 1024px) 20vw, 15vw"
                      className="object-cover group-hover:scale-108 transition-transform duration-500"
                    />
                    {isUpcoming ? (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500 text-white font-label-sm text-[9px] font-bold shadow-xs">
                        Upcoming
                      </span>
                    ) : (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-primary/90 text-on-primary font-label-sm text-[9px] font-bold shadow-xs pointer-events-none">
                        {cat.itemCount}+ Items
                      </span>
                    )}
                  </div>

                  <div className="p-2.5 flex flex-col flex-1 justify-between gap-1">
                    <div>
                      <h3 className="font-headline-sm text-xs font-bold text-primary line-clamp-1 group-hover:text-success-leaf transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-[10px] text-muted-olive truncate mt-0.5">
                        {cat.description}
                      </p>
                    </div>

                    <div className="mt-1 pt-1.5 border-t border-border-warm/60 flex items-center justify-between text-[11px] font-bold text-primary group-hover:text-success-leaf">
                      <span>Explore</span>
                      <span className="material-symbols-outlined text-[13px] group-hover:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* MOBILE VIEW: SMOOTH AUTO-MOVING SLIDER (NO SCROLLBAR) */}
          <div className="block md:hidden">
            <MobileAutoSlider intervalMs={3200}>
              {categories.map((cat) => {
                const isUpcoming = cat.status === "upcoming";
                return (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${cat.slug}`}
                    className="w-[150px] sm:w-[170px] shrink-0 snap-start mr-2.5 group flex flex-col rounded-2xl bg-surface-card border border-border-warm/80 shadow-2xs overflow-hidden"
                  >
                    <div className="relative aspect-[4/3] bg-surface-subtle overflow-hidden">
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="170px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {isUpcoming ? (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500 text-white font-label-sm text-[9px] font-bold shadow-xs">
                          Upcoming
                        </span>
                      ) : (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-primary/90 text-on-primary font-label-sm text-[9px] font-bold shadow-xs pointer-events-none">
                          {cat.itemCount}+ Items
                        </span>
                      )}
                    </div>

                    <div className="p-2.5 flex flex-col flex-1 justify-between gap-1">
                      <div>
                        <h3 className="font-headline-sm text-xs font-bold text-primary line-clamp-1">
                          {cat.name}
                        </h3>
                        <p className="text-[10px] text-muted-olive truncate mt-0.5">
                          {cat.description}
                        </p>
                      </div>

                      <div className="mt-1 pt-1.5 border-t border-border-warm/60 flex items-center justify-between text-[10px] font-bold text-primary">
                        <span>Explore</span>
                        <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                      </div>
                    </div>
                  </Link>
                );
              })}

              {/* Mobile "See All Categories" Card */}
              <Link
                href="/shop"
                className="w-[135px] sm:w-[155px] shrink-0 snap-start rounded-2xl bg-primary/5 border-2 border-dashed border-primary/30 p-3 flex flex-col items-center justify-center text-center gap-1.5 hover:bg-primary/10 transition-colors group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[18px]">grid_view</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-primary">See All</p>
                  <p className="text-[9px] text-muted-olive font-medium mt-0.5">Categories</p>
                </div>
                <span className="material-symbols-outlined text-[15px] text-primary group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </Link>
            </MobileAutoSlider>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. ⚡ FLASH SALE / HOT DEALS (AUTO SLIDER ON MOBILE, 5-GRID ON DESKTOP)
          ======================================================== */}
      {flashSaleProducts.length > 0 && (
        <section id="flash-sale" className="py-5 sm:py-8 bg-surface-card border-b border-border-warm/70">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-4 sm:mb-5">
              <div>
                <span className="font-label-md text-[10px] sm:text-[11px] font-bold text-secondary uppercase tracking-widest inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
                  LIMITED TIME CAMPAIGN
                </span>
                <h2 className="font-headline-lg text-base sm:text-xl font-extrabold text-primary tracking-tight mt-0.5">
                  Flash Sale & Mega Deals
                </h2>
                <p className="text-[11px] sm:text-xs text-muted-olive mt-0.5">
                  Special discount pricing with instant checkout and nationwide delivery.
                </p>
              </div>

              {/* Countdown Timer */}
              <div className="shrink-0">
                <FlashSaleCountdown />
              </div>
            </div>

            {/* Desktop 5-Column Grid */}
            <div className="hidden md:grid md:grid-cols-5 gap-3 lg:gap-3.5">
              {flashSaleProducts.slice(0, 5).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Mobile Auto Slider */}
            <div className="block md:hidden">
              <MobileAutoSlider intervalMs={3600}>
                {flashSaleProducts.slice(0, 6).map((product) => (
                  <div key={product.id} className="w-[160px] sm:w-[180px] shrink-0 snap-start mr-2.5">
                    <ProductCard product={product} />
                  </div>
                ))}
                {/* Mobile "See All Flash Deals" Card */}
                <Link
                  href="/shop"
                  className="w-[140px] sm:w-[160px] shrink-0 snap-start rounded-2xl bg-secondary/5 border-2 border-dashed border-secondary/30 p-3 flex flex-col items-center justify-center text-center gap-1.5 hover:bg-secondary/10 transition-colors group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-secondary text-on-secondary flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-[18px]">local_fire_department</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-secondary">See All</p>
                    <p className="text-[9px] text-muted-olive font-medium mt-0.5">Flash Deals</p>
                  </div>
                  <span className="material-symbols-outlined text-[15px] text-secondary group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </Link>
              </MobileAutoSlider>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          4. SLIM ADVERTISEMENT / PROMO BANNER SLOTS (COMPACT DEMO)
          ======================================================== */}
      <section className="py-3 sm:py-4 bg-surface-subtle border-b border-border-warm/70">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3.5">
            {/* Ad Slot 1: Baby Feeding Essentials */}
            <Link
              href="/shop?category=baby-care"
              className="group relative rounded-xl overflow-hidden bg-surface-card border border-border-warm/90 hover:border-primary/50 p-2.5 sm:p-3 flex items-center justify-between gap-3 transition-all shadow-2xs hover:shadow-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                  <span className="material-symbols-outlined text-[20px] text-primary">child_care</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8.5px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-primary/10 text-primary">
                      Ad • Special
                    </span>
                    <span className="text-[10px] text-muted-olive font-medium truncate">100% BPA-Free</span>
                  </div>
                  <h4 className="text-xs sm:text-[13px] font-bold text-primary truncate mt-0.5 group-hover:text-success-leaf transition-colors">
                    Baby Feeding & Weaning Sets
                  </h4>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-primary text-on-primary text-[10px] sm:text-[11px] font-bold shrink-0 shadow-2xs group-hover:bg-success-leaf transition-colors flex items-center gap-0.5">
                <span>Shop</span>
                <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
              </span>
            </Link>

            {/* Ad Slot 2: Thermal Hydration Gear */}
            <Link
              href="/shop?category=drinkware"
              className="group relative rounded-xl overflow-hidden bg-surface-card border border-border-warm/90 hover:border-secondary/50 p-2.5 sm:p-3 flex items-center justify-between gap-3 transition-all shadow-2xs hover:shadow-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg overflow-hidden bg-secondary/10 flex items-center justify-center shrink-0 border border-secondary/20">
                  <span className="material-symbols-outlined text-[20px] text-secondary">water_bottle</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8.5px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-secondary/10 text-secondary">
                      Ad • Featured
                    </span>
                    <span className="text-[10px] text-muted-olive font-medium truncate">12h Thermal Lock</span>
                  </div>
                  <h4 className="text-xs sm:text-[13px] font-bold text-primary truncate mt-0.5 group-hover:text-secondary transition-colors">
                    Insulated Vacuum Bottles & Flasks
                  </h4>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-secondary text-on-secondary text-[10px] sm:text-[11px] font-bold shrink-0 shadow-2xs group-hover:bg-wood-brown transition-colors flex items-center gap-0.5">
                <span>Shop</span>
                <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. 🎁 COMBO OFFERS & SAVINGS BUNDLES
          ======================================================== */}
      {comboProducts.length > 0 && (
        <section id="combo-offers" className="py-5 sm:py-8 bg-surface border-b border-border-warm/70">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
            <div className="flex items-end justify-between mb-3.5 sm:mb-5">
              <div>
                <span className="font-label-md text-[10px] sm:text-[11px] font-bold text-bamboo-tan uppercase tracking-widest inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">redeem</span>
                  VALUE PACKS
                </span>
                <h2 className="font-headline-lg text-base sm:text-xl font-extrabold text-primary tracking-tight mt-0.5">
                  Combo Offers & Savings Sets
                </h2>
                <p className="text-[11px] sm:text-xs text-muted-olive mt-0.5">
                  Curated bundles combining our best essentials with maximum cost savings.
                </p>
              </div>
              <Link
                href="/shop?category=combo"
                className="text-xs font-bold text-primary hover:text-success-leaf transition-colors hidden sm:flex items-center gap-1"
              >
                <span>View All Combos</span>
                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
              </Link>
            </div>

            {/* Desktop 5-Column Grid */}
            <div className="hidden md:grid md:grid-cols-5 gap-3 lg:gap-3.5">
              {comboProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Mobile Auto Slider */}
            <div className="block md:hidden">
              <MobileAutoSlider intervalMs={3800}>
                {comboProducts.map((product) => (
                  <div key={product.id} className="w-[160px] sm:w-[180px] shrink-0 snap-start mr-2.5">
                    <ProductCard product={product} />
                  </div>
                ))}
                {/* Mobile "See All Combos" Card */}
                <Link
                  href="/shop?category=combo"
                  className="w-[140px] sm:w-[160px] shrink-0 snap-start rounded-2xl bg-primary/5 border-2 border-dashed border-primary/30 p-3 flex flex-col items-center justify-center text-center gap-1.5 hover:bg-primary/10 transition-colors group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-[18px]">redeem</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-primary">See All</p>
                    <p className="text-[9px] text-muted-olive font-medium mt-0.5">Combo Packs</p>
                  </div>
                  <span className="material-symbols-outlined text-[15px] text-primary group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </Link>
              </MobileAutoSlider>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          6. 🔥 TRENDING & BEST SELLERS SECTION
          ======================================================== */}
      {trendingProducts.length > 0 && (
        <section className="py-5 sm:py-8 bg-surface-card border-b border-border-warm/70">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
            <div className="flex items-end justify-between mb-3.5 sm:mb-5">
              <div>
                <span className="font-label-md text-[10px] sm:text-[11px] font-bold text-bamboo-tan uppercase tracking-widest inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">trending_up</span>
                  MOST POPULAR PICKS
                </span>
                <h2 className="font-headline-lg text-base sm:text-xl font-extrabold text-primary tracking-tight mt-0.5">
                  Trending & Best Sellers
                </h2>
                <p className="text-[11px] sm:text-xs text-muted-olive mt-0.5">
                  Top-rated daily lifestyle gear backed by verified customer satisfaction.
                </p>
              </div>
              <Link
                href="/shop?category=trending"
                className="text-xs font-bold text-primary hover:text-success-leaf transition-colors hidden sm:flex items-center gap-1"
              >
                <span>View Trending</span>
                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
              </Link>
            </div>

            {/* Desktop 5-Column Grid */}
            <div className="hidden md:grid md:grid-cols-5 gap-3 lg:gap-3.5">
              {trendingProducts.slice(0, 5).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Mobile Auto Slider */}
            <div className="block md:hidden">
              <MobileAutoSlider intervalMs={3400}>
                {trendingProducts.slice(0, 6).map((product) => (
                  <div key={product.id} className="w-[160px] sm:w-[180px] shrink-0 snap-start mr-2.5">
                    <ProductCard product={product} />
                  </div>
                ))}
                {/* Mobile "See All Trending" Card */}
                <Link
                  href="/shop?category=trending"
                  className="w-[140px] sm:w-[160px] shrink-0 snap-start rounded-2xl bg-bamboo-tan/10 border-2 border-dashed border-bamboo-tan/40 p-3 flex flex-col items-center justify-center text-center gap-1.5 hover:bg-bamboo-tan/20 transition-colors group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-bamboo-tan text-primary flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-[18px]">trending_up</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-primary">See All</p>
                    <p className="text-[9px] text-muted-olive font-medium mt-0.5">Trending</p>
                  </div>
                  <span className="material-symbols-outlined text-[15px] text-primary group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </Link>
              </MobileAutoSlider>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          7. 🛍️ ALL PRODUCTS CATALOG (CURATED DISPLAY + SEE MORE REDIRECT)
          ======================================================== */}
      <section id="all-products" className="py-6 sm:py-9 bg-surface-subtle border-b border-border-warm/70">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-6">
            <span className="font-label-md text-[10px] sm:text-[11px] font-bold text-bamboo-tan uppercase tracking-widest">
              DISCOVER EVERYTHING
            </span>
            <h2 className="font-headline-lg text-base sm:text-xl font-extrabold text-primary tracking-tight mt-0.5">
              Explore All Store Products
            </h2>
            <p className="text-[11px] sm:text-xs text-muted-olive mt-0.5">
              Browse top picks or visit the full shop catalog with advanced filters.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1 mb-5 [scrollbar-width:none]">
            <button
              type="button"
              onClick={() => handleSelectCatalogCategory("all")}
              className={`px-3 py-1 rounded-full font-label-md text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                catalogCategory === "all"
                  ? "bg-primary text-on-primary shadow-2xs"
                  : "bg-surface-card hover:bg-surface-container text-on-surface border border-border-warm"
              }`}
            >
              All Items ({products.length})
            </button>

            {categories.map((cat) => {
              const isSelected = catalogCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCatalogCategory(cat.slug)}
                  className={`px-3 py-1 rounded-full font-label-md text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? "bg-primary text-on-primary shadow-2xs"
                      : "bg-surface-card hover:bg-surface-container text-on-surface border border-border-warm"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Catalog Products Grid (Responsive: 2 mobile, 3 sm, 4 md/lg, 5 xl) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-2.5 md:gap-3">
            {filteredCatalogProducts.slice(0, catalogVisibleCount).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Action Buttons: Simple & Clean Load More + See All */}
          <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {catalogVisibleCount < filteredCatalogProducts.length && (
              <button
                type="button"
                onClick={handleLoadMoreCatalog}
                disabled={isLoadingMoreCatalog}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs sm:text-[13px] shadow-2xs transition-all active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-85"
              >
                {isLoadingMoreCatalog ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Loading...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">expand_circle_down</span>
                    <span>Load More</span>
                  </>
                )}
              </button>
            )}

            <Link
              href={catalogCategory === "all" ? "/shop" : `/shop?category=${catalogCategory}`}
              className="px-5 py-2.5 rounded-xl bg-surface-card hover:bg-surface-container text-primary border border-border-warm hover:border-primary/40 font-bold text-xs sm:text-[13px] shadow-2xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer group"
            >
              <span>See All</span>
              <span className="material-symbols-outlined text-[15px] group-hover:translate-x-0.5 transition-transform">
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================
          8. 4-POINT TRUST & GUARANTEE STRIP
          ======================================================== */}
      {trustBadges && trustBadges.length > 0 && (
        <section className="w-full bg-surface-card py-6 sm:py-8 border-b border-border-warm/70">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {trustBadges.map((badge, idx) => {
                const bgStyles = [
                  "bg-success-leaf/10 text-success-leaf",
                  "bg-bamboo-tan/15 text-wood-brown",
                  "bg-primary/10 text-primary",
                  "bg-secondary/10 text-secondary",
                ];
                return (
                  <div key={badge.id || idx} className="flex items-start gap-3 p-3 rounded-2xl bg-surface-subtle border border-border-warm/70 hover:border-primary/30 transition-all">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bgStyles[idx % bgStyles.length]}`}>
                      <span className="material-symbols-outlined text-[22px]">
                        {badge.icon || "verified"}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-headline-sm text-xs sm:text-sm font-bold text-neutral-900">
                        {badge.title.en || (badge.title as unknown as string)}
                      </h4>
                      <p className="font-body-sm text-[11px] text-neutral-600 mt-0.5 leading-relaxed">
                        {badge.description.en || (badge.description as unknown as string)}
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
          9. VERIFIED CUSTOMER REVIEWS
          ======================================================== */}
      {reviews && reviews.length > 0 && (
        <section className="py-8 sm:py-12 bg-surface">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
            <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
              <span className="font-label-md text-[10px] sm:text-xs font-bold text-bamboo-tan uppercase tracking-widest">
                VERIFIED COMMUNITY FEEDBACK
              </span>
              <h2 className="font-headline-lg text-lg sm:text-2xl font-extrabold text-primary tracking-tight mt-0.5">
                What Our Customers Say
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
              {reviews
                .filter((r) => r.featured !== false)
                .slice(0, 3)
                .map((rev, rIdx) => {
                  const ratingVal = Math.max(1, Math.min(5, rev.rating || 5));
                  const nameStr =
                    typeof rev.name === "string"
                      ? rev.name
                      : rev.name?.en || "Customer";
                  const initial = (nameStr || "C").charAt(0).toUpperCase();
                  const commentStr =
                    typeof rev.comment === "string"
                      ? rev.comment
                      : rev.comment?.en || "";
                  const locationStr =
                    typeof rev.location === "string"
                      ? rev.location
                      : rev.location?.en || "";

                  return (
                    <div
                      key={rev.id || rIdx}
                      className="bg-surface-card p-4 rounded-2xl border border-border-warm/80 flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-0.5 text-amber-500">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className={`text-[13px] ${
                                  star <= ratingVal ? "text-amber-500" : "text-neutral-300"
                                }`}
                              >
                                ★
                              </span>
                            ))}
                            <span className="text-xs font-bold text-neutral-800 ml-1">
                              {ratingVal}.0
                            </span>
                          </div>
                          {rev.isVerified && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-leaf/10 text-success-leaf text-[9px] font-bold">
                              <span className="material-symbols-outlined text-[11px]">verified</span>
                              <span>Verified Buyer</span>
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] sm:text-xs text-neutral-700 italic mb-3 leading-relaxed line-clamp-3">
                          &ldquo;{commentStr}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 pt-2.5 border-t border-border-warm/60">
                        <div className="w-7 h-7 rounded-full bg-primary/15 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                          {initial}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-neutral-900 leading-tight">
                            {nameStr}
                          </p>
                          {locationStr && (
                            <p className="text-[10px] text-muted-olive leading-tight mt-0.5">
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
