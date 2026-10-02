"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { ProductCard } from "@/components/product/product-card";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";
import { useLanguage } from "@/context/language-context";

interface HomeViewProps {
  products: Product[];
  categories: Category[];
  cms?: FullCmsData;
}

export function HomeView({ products, categories, cms = defaultCmsData }: HomeViewProps) {
  const { isEn } = useLanguage();

  const hero = cms.heroBanner || defaultCmsData.heroBanner;
  const trustBadges = cms.trustBadges || defaultCmsData.trustBadges;
  const featuredSections = cms.featuredSections || defaultCmsData.featuredSections;
  const brandPromise = cms.brandPromise || defaultCmsData.brandPromise;
  const teaser = cms.teaserBanner || defaultCmsData.teaserBanner;
  const reviews = cms.customerReviews || defaultCmsData.customerReviews;

  return (
    <div className="flex flex-col w-full">
      {/* ========================================================
          1. HERO BANNER
          ======================================================== */}
      <section className="relative w-full -mt-28 pt-32 sm:pt-36 pb-16 overflow-hidden bg-surface-subtle border-b border-border-warm/60">
        {/* Ambient Organic Glow Background Mesh */}
        <div className="absolute -top-24 -left-20 w-96 h-96 rounded-full bg-bamboo-tan/15 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-32 w-[32rem] h-[32rem] rounded-full bg-primary/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {/* Trust Badge Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high/90 backdrop-blur-md w-fit shadow-xs border border-border-warm/70">
                <span className="w-2.5 h-2.5 rounded-full bg-success-leaf animate-pulse" />
                <span className="font-label-sm text-xs sm:text-sm text-primary font-semibold tracking-wide">
                  {isEn ? hero.pillBadge.en : hero.pillBadge.bn}
                </span>
              </div>

              {/* Headline */}
              <h1 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-bold text-primary tracking-tight leading-[1.2]">
                {isEn ? hero.headline.en : hero.headline.bn}
              </h1>

              {/* Sub-headline */}
              <p className="font-body-lg text-base sm:text-lg text-neutral-700 max-w-2xl leading-relaxed">
                {isEn ? hero.subHeadline.en : hero.subHeadline.bn}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={hero.primaryCtaLink || "/shop"}
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-on-primary font-semibold text-sm sm:text-base shadow-md hover:bg-primary-container hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    child_care
                  </span>
                  <span>{isEn ? hero.primaryCtaText.en : hero.primaryCtaText.bn}</span>
                </Link>

                <Link
                  href={hero.secondaryCtaLink || "/shop"}
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-surface-card text-primary border border-border-warm font-semibold text-sm sm:text-base shadow-xs hover:bg-surface-warm transition-all duration-200"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    grid_view
                  </span>
                  <span>{isEn ? hero.secondaryCtaText.en : hero.secondaryCtaText.bn}</span>
                </Link>
              </div>

              {/* Quick Metrics / 3 Highlight Cards */}
              {hero.metrics && hero.metrics.length > 0 && (
                <div className="grid grid-cols-3 gap-3 pt-4 max-w-lg">
                  {hero.metrics.map((m, idx) => (
                    <div
                      key={m.id || idx}
                      className="p-3.5 rounded-2xl bg-surface-card border border-border-warm/80 shadow-xs hover:border-bamboo-tan/70 transition-colors"
                    >
                      <p className="font-headline-md text-base sm:text-lg text-primary font-bold leading-tight">
                        {isEn ? m.value.en : m.value.bn}
                      </p>
                      <p className="font-body-sm text-xs text-muted-olive leading-tight mt-1">
                        {isEn ? m.label.en : m.label.bn}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Hero Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-surface-card aspect-[4/5] group border border-border-warm/80">
                <Image
                  src={hero.imageUrl || "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1000&q=80"}
                  alt={hero.imageAlt || "SimpleGrove Daily Essentials"}
                  fill
                  priority
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/20">
                  <span className="px-2.5 py-1 rounded-full bg-bamboo-tan text-primary font-bold text-[11px] uppercase tracking-wider mb-2 inline-block">
                    {isEn ? hero.cardBadge.en : hero.cardBadge.bn}
                  </span>
                  <h3 className="font-headline-sm text-lg font-bold text-white">
                    {isEn ? hero.cardTitle.en : hero.cardTitle.bn}
                  </h3>
                  <p className="text-xs text-white/80 mt-0.5">
                    {isEn ? hero.cardSubtitle.en : hero.cardSubtitle.bn}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. TRUST & VALUE BADGES (4-Icon Strip)
          ======================================================== */}
      {trustBadges && trustBadges.length > 0 && (
        <section className="w-full bg-surface-card py-8 border-b border-border-warm">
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
          3. CATEGORIES NAVIGATION CARDS
          ======================================================== */}
      <section id="categories" className="py-14 sm:py-18 bg-surface-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-label-md text-xs font-bold text-bamboo-tan uppercase tracking-widest">
                {isEn ? "EXPLORE CATEGORIES" : "এক্সপ্লোর করুন"}
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                {isEn ? "Featured Category Collections" : "প্রধান ক্যাটাগরি কালেকশন"}
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:text-success-leaf transition-colors"
            >
              <span>{isEn ? "View All Products" : "সকল পণ্য দেখুন"}</span>
              <span className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col bg-surface-card rounded-2xl overflow-hidden border border-border-warm shadow-xs hover:shadow-xl hover:border-bamboo-tan/60 transition-all duration-300"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-warm">
                  <Image
                    src={cat.imageUrl}
                    alt={isEn ? cat.name : cat.nameBn}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-semibold">
                    {cat.itemCount}+ {isEn ? "Items" : "আইটেম"}
                  </div>
                </div>

                <div className="p-4 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="font-headline-md text-base font-bold text-neutral-900 group-hover:text-primary transition-colors">
                      {isEn ? cat.name : cat.nameBn}
                    </h3>
                    <p className="text-xs text-muted-olive mt-1 line-clamp-2 leading-relaxed">
                      {isEn ? cat.description : cat.descriptionBn}
                    </p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-border-warm/60 flex items-center justify-between text-xs font-bold text-primary group-hover:text-success-leaf">
                    <span>{isEn ? "Explore Collection" : "কালেকশন এক্সপ্লোর করুন"}</span>
                    <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          4. DYNAMIC FEATURED PRODUCT SECTIONS (FROM CMS)
          ======================================================== */}
      {featuredSections.map((sec, secIdx) => {
        const secProducts = products.filter(
          (p) => !sec.categorySlug || sec.categorySlug === "all" || p.categorySlug === sec.categorySlug
        );
        const isAlternate = secIdx % 2 === 0;

        return (
          <section
            key={sec.id || secIdx}
            className={`py-14 sm:py-18 border-b border-border-warm ${
              isAlternate ? "bg-surface-card" : "bg-surface-subtle"
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
                <div>
                  <span className="font-label-md text-xs font-bold text-bamboo-tan uppercase tracking-widest">
                    {isEn ? sec.tag.en : sec.tag.bn}
                  </span>
                  <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                    {isEn ? sec.title.en : sec.title.bn}
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
                    {isEn ? sec.description.en : sec.description.bn}
                  </p>
                </div>
                <Link
                  href={sec.ctaLink || `/shop?category=${sec.categorySlug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-primary-container transition-colors shadow-xs"
                >
                  <span>{isEn ? sec.ctaText.en : sec.ctaText.bn}</span>
                  <span className="material-symbols-outlined text-[16px]">
                    arrow_forward
                  </span>
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-5">
                {secProducts.slice(0, sec.maxItems || 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* ========================================================
          5. BRAND PROMISE / "WHY CHOOSE US"
          ======================================================== */}
      {brandPromise && (
        <section className="py-16 bg-primary text-on-primary relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-bamboo-tan/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 text-center">
            <span className="px-3.5 py-1 rounded-full bg-white/10 text-bamboo-tan font-bold text-xs uppercase tracking-widest mb-4 inline-block backdrop-blur-xs">
              {isEn ? brandPromise.tag.en : brandPromise.tag.bn}
            </span>
            <h2 className="font-headline-lg text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-6">
              {isEn ? brandPromise.title.en : brandPromise.title.bn}
            </h2>
            <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-primary-container leading-relaxed max-w-3xl mx-auto">
              {isEn ? brandPromise.quote.en : brandPromise.quote.bn}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={brandPromise.button1Link || "/shop"}
                className="px-6 py-3 rounded-xl bg-bamboo-tan text-primary font-bold text-sm shadow-md hover:bg-bamboo-tan/90 transition-colors"
              >
                {isEn ? brandPromise.button1Text.en : brandPromise.button1Text.bn}
              </Link>
              <a
                href={brandPromise.button2Link || siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors border border-white/20"
              >
                {isEn ? brandPromise.button2Text.en : brandPromise.button2Text.bn}
              </a>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          6. FUTURE TEASER STRIP
          ======================================================== */}
      {teaser && teaser.enabled && (
        <section className="py-10 bg-surface-warm/60 border-b border-border-warm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-2xl bg-surface-card border border-border-warm shadow-xs">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-bamboo-tan/20 flex items-center justify-center text-primary shrink-0">
                  <span className="material-symbols-outlined text-[28px]">
                    auto_awesome
                  </span>
                </div>
                <div>
                  <p className="font-headline-sm text-sm sm:text-base font-bold text-neutral-900">
                    {isEn ? teaser.title.en : teaser.title.bn}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {isEn ? teaser.description.en : teaser.description.bn}
                  </p>
                </div>
              </div>

              <a
                href={teaser.buttonLink || siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-success-leaf hover:bg-primary text-on-primary text-xs font-bold transition-colors whitespace-nowrap shadow-xs flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                <span>{isEn ? teaser.buttonText.en : teaser.buttonText.bn}</span>
              </a>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          7. CUSTOMER REVIEWS (FROM CMS & DB)
          ======================================================== */}
      {reviews && reviews.length > 0 && (
        <section className="py-14 sm:py-20 bg-surface-card border-t border-border-warm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="font-label-md text-xs font-bold text-bamboo-tan uppercase tracking-widest">
                {isEn ? "VERIFIED CUSTOMER REVIEWS" : "গ্রাহক সন্তুষ্টি ও মতামত"}
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl md:text-4xl font-bold text-primary tracking-tight mt-1.5">
                {isEn ? "What Our Verified Customers Say" : "আমাদের পণ্য সম্পর্কে আসল গ্রাহকদের রিভিউ"}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-2">
                {isEn
                  ? "Real experiences from parents & shoppers across Bangladesh."
                  : "সারাদেশের ক্রেতাদের বাস্তব অভিজ্ঞতা ও সন্তুষ্টির প্রমাণ।"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews
                .filter((r) => r.featured !== false)
                .slice(0, 6)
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
                      className="bg-surface-subtle p-6 rounded-2xl border border-border-warm flex flex-col justify-between hover:shadow-md transition-shadow"
                    >
                      <div>
                        {/* Rating Stars & Verified Chip */}
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <div className="flex items-center gap-1 text-amber-500">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className={`text-[16px] ${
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

                        {/* Comment */}
                        <p className="text-xs sm:text-sm text-neutral-700 italic mb-5 leading-relaxed">
                          {commentStr}
                        </p>
                      </div>

                      {/* Author Info */}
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
