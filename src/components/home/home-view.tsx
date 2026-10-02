"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { ProductCard } from "@/components/product/product-card";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { useLanguage } from "@/context/language-context";

interface HomeViewProps {
  products: Product[];
  categories: Category[];
}

export function HomeView({ products, categories }: HomeViewProps) {
  const { isEn } = useLanguage();

  const babyProducts = products.filter((p) => p.categorySlug === "baby-care");
  const hydrationProducts = products.filter((p) => p.categorySlug === "drinkware");
  const trendingProducts = products.filter((p) => p.categorySlug === "trending");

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
                  {isEn
                    ? "100% Authentic & Trusted • Free Delivery on Pre-Payment"
                    : "১০০% Authentic & Trusted • প্রি-পেমেন্টে ফ্রি ডেলিভারি"}
                </span>
              </div>

              {/* Headline */}
              <h1 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-bold text-primary tracking-tight leading-[1.2]">
                {isEn
                  ? "Daily Essentials Made Safe, Simple & Stylish."
                  : "নিরাপদ, সহজ ও আধুনিক দৈনন্দিন লাইফস্টাইল পণ্য।"}
              </h1>

              {/* Sub-headline */}
              <p className="font-body-lg text-base sm:text-lg text-neutral-700 max-w-2xl leading-relaxed">
                {isEn
                  ? "Thoughtfully curated baby feeding sets, premium hydration gear, and everyday lifestyle finds delivered directly to your doorstep."
                  : "বাচ্চাদের নিরাপদ ফিডিং সেট, প্রিমিয়াম পানির বোতল ও প্রয়োজনীয় লাইফস্টাইল গ্যাজেট পৌঁছে দিচ্ছি আপনার দোরগোড়ায়।"}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/shop?category=baby-care"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-on-primary font-semibold text-sm sm:text-base shadow-md hover:bg-primary-container hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    child_care
                  </span>
                  <span>{isEn ? "Shop Baby Feeding" : "বেবি ফিডিং পণ্য দেখুন"}</span>
                </Link>

                <Link
                  href="/shop"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-surface-card text-primary border border-border-warm font-semibold text-sm sm:text-base shadow-xs hover:bg-surface-warm transition-all duration-200"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    grid_view
                  </span>
                  <span>{isEn ? "Explore All Products" : "সকল পণ্য দেখুন"}</span>
                </Link>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-3 gap-3 pt-4 max-w-lg">
                <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm/80 shadow-xs">
                  <p className="font-headline-md text-base sm:text-lg text-primary font-bold">
                    {isEn ? "100%" : "১০০%"}
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    {isEn ? "Authentic & Safe" : "অথেনটিক ও সেফ"}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm/80 shadow-xs">
                  <p className="font-headline-md text-base sm:text-lg text-primary font-bold">
                    {isEn ? "Free Shipping" : "ফ্রি শিপিং"}
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    {isEn ? "On Pre-Payment" : "প্রি-পেমেন্ট অর্ডারে"}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm/80 shadow-xs">
                  <p className="font-headline-md text-base sm:text-lg text-primary font-bold">
                    {isEn ? "COD Available" : "ক্যাশ অন"}
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    {isEn ? "Nationwide Delivery" : "ডেলিভারি সুবিধা"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-surface-card aspect-[4/5] group border border-border-warm/80">
                <Image
                  src="https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1000&q=80"
                  alt="SimpleGrove Daily Essentials"
                  fill
                  priority
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/20">
                  <span className="px-2.5 py-1 rounded-full bg-bamboo-tan text-primary font-bold text-[11px] uppercase tracking-wider mb-2 inline-block">
                    {isEn ? "PREMIUM COLLECTION" : "প্রিমিয়াম কালেকশন"}
                  </span>
                  <h3 className="font-headline-sm text-lg font-bold text-white">
                    {isEn ? "Safe & Modern Lifestyle Care" : "নিরাপদ ও আধুনিক লাইফস্টাইল কেয়ার"}
                  </h3>
                  <p className="text-xs text-white/80 mt-0.5">
                    {isEn
                      ? "Every product is tested for food safety and long-term durability."
                      : "প্রতিটি পণ্য খাদ্য-নিরাপত্তা ও দীর্ঘস্থায়ী ব্যবহারের জন্য পরীক্ষিত।"}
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
      <section className="w-full bg-surface-card py-8 border-b border-border-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-surface-subtle transition-colors">
              <div className="w-12 h-12 rounded-xl bg-success-leaf/10 flex items-center justify-center text-success-leaf shrink-0">
                <span className="material-symbols-outlined text-[26px]">
                  verified_user
                </span>
              </div>
              <div>
                <h4 className="font-headline-sm text-sm font-bold text-neutral-900">
                  {isEn ? "100% Safe Materials" : "১০০% নিরাপদ উপকরণ"}
                </h4>
                <p className="font-body-sm text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  {isEn
                    ? "Food-grade silicone & BPA-free glass baby care."
                    : "ফুড-গ্রেড সিলিকন ও বিপিএ-মুক্ত উপাদান।"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-surface-subtle transition-colors">
              <div className="w-12 h-12 rounded-xl bg-bamboo-tan/15 flex items-center justify-center text-wood-brown shrink-0">
                <span className="material-symbols-outlined text-[26px]">
                  fact_check
                </span>
              </div>
              <div>
                <h4 className="font-headline-sm text-sm font-bold text-neutral-900">
                  {isEn ? "Carefully Tested" : "গুণগত মান পরীক্ষিত"}
                </h4>
                <p className="font-body-sm text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  {isEn
                    ? "Quality-checked products for long-term everyday use."
                    : "দীর্ঘস্থায়ী ও নির্ভরযোগ্য ব্যবহারের উপযোগী।"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-surface-subtle transition-colors">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-[26px]">
                  local_shipping
                </span>
              </div>
              <div>
                <h4 className="font-headline-sm text-sm font-bold text-neutral-900">
                  {isEn ? "Fast & Reliable Delivery" : "দ্রুত ও নিরাপদ ডেলিভারি"}
                </h4>
                <p className="font-body-sm text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  {isEn
                    ? "Safe packaging & Cash on Delivery directly to hands."
                    : "সতর্ক প্যাকেজিং ও সারাদেশে ক্যাশ অন ডেলিভারি।"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-surface-subtle transition-colors">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                <span className="material-symbols-outlined text-[26px]">
                  support_agent
                </span>
              </div>
              <div>
                <h4 className="font-headline-sm text-sm font-bold text-neutral-900">
                  {isEn ? "Dedicated Support" : "গ্রাহক সেবা ও সহায়তা"}
                </h4>
                <p className="font-body-sm text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  {isEn
                    ? "Quick assistance via WhatsApp & Hotline."
                    : "হটলাইন ও হোয়াটসঅ্যাপে সার্বক্ষণিক সহযোগিতা।"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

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
          4. FEATURED SECTION 1: BABY FEEDING & CARE
          ======================================================== */}
      <section className="py-14 sm:py-18 bg-surface-card border-b border-border-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-label-md text-xs font-bold text-bamboo-tan uppercase tracking-widest">
                {isEn ? "Gentle Care for Little Ones" : "ছোটদের যত্ন ও পুষ্টি"}
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                {isEn ? "Safe, Mess-Free Baby Feeding Essentials" : "নিরাপদ ও সহজে ব্যবহারযোগ্য বেবি ফিডিং সামগ্রী"}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
                {isEn
                  ? "Designed with medical-grade silicone and durable glass to make weaning, feeding, and self-eating easy and safe."
                  : "ফুড-গ্রেড সিলিকন ও নিরাপদ গ্লাসে তৈরি বাটি, চামচ ও ফিডার সেট যা শিশুর প্রথম খাবারকে করে তোলে আনন্দময় ও নিরাপদ।"}
              </p>
            </div>
            <Link
              href="/shop?category=baby-care"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-primary-container transition-colors shadow-xs"
            >
              <span>{isEn ? "View All Baby Feeding" : "সকল বেবি ফিডিং আইটেম দেখুন"}</span>
              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-5">
            {babyProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          5. FEATURED SECTION 2: EVERYDAY HYDRATION
          ======================================================== */}
      <section className="py-14 sm:py-18 bg-surface-subtle border-b border-border-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-label-md text-xs font-bold text-bamboo-tan uppercase tracking-widest">
                {isEn ? "Stay Refreshed" : "সুস্থ থাকুন প্রতিদিন"}
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                {isEn ? "Premium Water Bottles for Work, Gym & Travel" : "অফিস, জিম ও ট্রাভেলের জন্য প্রিমিয়াম ওয়াটার বোতল"}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
                {isEn
                  ? "Leakproof, ergonomic, and built to keep your drinks fresh and at the ideal temperature all day long."
                  : "লিকপ্রুফ, দীর্ঘস্থায়ী এবং পানিকে দীর্ঘক্ষণ আদর্শ তাপমাত্রায় ধরে রাখার সেরা সমাধান।"}
              </p>
            </div>
            <Link
              href="/shop?category=drinkware"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-primary-container transition-colors shadow-xs"
            >
              <span>{isEn ? "Shop Water Bottles" : "ওয়াটার বোতল কালেকশন"}</span>
              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-5">
            {hydrationProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          6. FEATURED SECTION 3: CURATED & RECOMMENDED FINDS
          ======================================================== */}
      <section className="py-14 sm:py-18 bg-surface-card border-b border-border-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-label-md text-xs font-bold text-bamboo-tan uppercase tracking-widest">
                {isEn ? "Handpicked For You" : "আপনার জন্য বাছাইকৃত"}
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                {isEn ? "Smart Gadgets & Trending Finds" : "স্মার্ট গ্যাজেট ও ট্রেন্ডিং লাইফস্টাইল পণ্য"}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
                {isEn
                  ? "Useful small gadgets and everyday problem-solvers tested and recommended by our team."
                  : "দৈনন্দিন জীবনকে সহজ ও আরামদায়ক করতে আমাদের টিমের পরীক্ষিত দরকারি ছোট গ্যাজেট।"}
              </p>
            </div>
            <Link
              href="/shop?category=trending"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-primary-container transition-colors shadow-xs"
            >
              <span>{isEn ? "Explore Deals" : "অফার ও ডিল দেখুন"}</span>
              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-5">
            {trendingProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          7. BRAND PROMISE / "WHY CHOOSE US"
          ======================================================== */}
      <section className="py-16 bg-primary text-on-primary relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-bamboo-tan/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 text-center">
          <span className="px-3.5 py-1 rounded-full bg-white/10 text-bamboo-tan font-bold text-xs uppercase tracking-widest mb-4 inline-block backdrop-blur-xs">
            {isEn ? "OUR PROMISE" : "আমাদের অঙ্গীকার"}
          </span>
          <h2 className="font-headline-lg text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-6">
            {isEn ? "Quality You Can Rely On Every Day" : "যে মানে আপনি প্রতিদিন নির্ভর করতে পারেন"}
          </h2>
          <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-primary-container leading-relaxed max-w-3xl mx-auto">
            {isEn
              ? "“We believe everyday products shouldn’t be complicated or low-quality. Whether it’s toxin-free feeding sets for your newborn or durable daily essentials, every single item in our store is handpicked for safety, durability, and practicality.”"
              : "“আমরা বিশ্বাস করি দৈনন্দিন ব্যবহার্য পণ্য যেমন নিরাপদ হওয়া উচিত, তেমনি হওয়া উচিত টেকসই ও আকর্ষণীয়। আপনার শিশুর প্রথম ফিডিং সেট থেকে শুরু করে নিত্যদিনের লাইফস্টাইল প্রয়োজনীয় প্রতিটি পণ্যই আমরা বেছে নিই সর্বোচ্চ গুণমান নিশ্চিত করে।”"}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/shop"
              className="px-6 py-3 rounded-xl bg-bamboo-tan text-primary font-bold text-sm shadow-md hover:bg-bamboo-tan/90 transition-colors"
            >
              {isEn ? "Start Shopping" : "শপিং শুরু করুন"}
            </Link>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors border border-white/20"
            >
              {isEn ? "Contact Directly" : "সরাসরি যোগাযোগ করুন"}
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================
          8. FUTURE TEASER STRIP
          ======================================================== */}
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
                  {isEn
                    ? "Coming Soon: Handcrafted Decor, Artisan Goods & Boutique Fashion."
                    : "শীঘ্রই আসছে: হস্তশিল্প, কারুশিল্প সামগ্রী ও বুটিক ফ্যাশন।"}
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {isEn
                    ? "Follow us on WhatsApp & social channels to get first access when our artisan and handmade collections drop."
                    : "আমাদের ঐতিহ্যবাহী হস্তশিল্প ও নতুন কালেকশন উন্মুক্ত হওয়ার সাথে সাথে আপডেট পেতে যুক্ত থাকুন।"}
                </p>
              </div>
            </div>

            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-success-leaf hover:bg-primary text-on-primary text-xs font-bold transition-colors whitespace-nowrap shadow-xs flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">chat</span>
              <span>{isEn ? "Stay Connected" : "যুক্ত থাকুন"}</span>
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================
          9. CUSTOMER REVIEWS
          ======================================================== */}
      <section className="py-14 sm:py-18 bg-surface-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="font-label-md text-xs font-bold text-bamboo-tan uppercase tracking-widest">
              {isEn ? "CUSTOMER REVIEWS" : "গ্রাহক সন্তুষ্টি"}
            </span>
            <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
              {isEn ? "What Our Customers Say" : "আমাদের পণ্য সম্পর্কে গ্রাহকদের রিভিউ"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-surface-subtle p-6 rounded-2xl border border-border-warm">
              <div className="flex items-center gap-1 text-amber-500 mb-3">
                {"★★★★★"}
              </div>
              <p className="text-xs sm:text-sm text-neutral-700 italic mb-4 leading-relaxed">
                {isEn
                  ? "“The baby feeding bowl and spoon set is fantastic! The suction base keeps the bowl firmly in place. High food-grade quality and super soft.”"
                  : "“বেবি ফিডিং বোল ও চামচ সেটটি দারুণ! বাটি টেবিল থেকে উল্টে পড়ার কোনো ভয় নেই। সিলিকন কোয়ালিটি সত্যিই ফুড-গ্রেড এবং সফট।”"}
              </p>
              <div>
                <p className="text-xs font-bold text-neutral-900">
                  {isEn ? "Nusrat Jahan" : "নুসরাত জাহান"}
                </p>
                <p className="text-[11px] text-muted-olive">
                  {isEn ? "Uttara, Dhaka (Verified Buyer)" : "উত্তরা, ঢাকা (ভেরিফাইড ক্রেতা)"}
                </p>
              </div>
            </div>

            <div className="bg-surface-subtle p-6 rounded-2xl border border-border-warm">
              <div className="flex items-center gap-1 text-amber-500 mb-3">
                {"★★★★★"}
              </div>
              <p className="text-xs sm:text-sm text-neutral-700 italic mb-4 leading-relaxed">
                {isEn
                  ? "“The insulated tumbler keeps water ice-cold throughout the day. Perfect companion for office and gym workouts.”"
                  : "“ইনসুলেটেড বোতলটি সত্যিই সারাদিন পানি বরফ ঠান্ডা রাখে। জিম এবং অফিসের জন্য নিখুঁত পছন্দ।”"}
              </p>
              <div>
                <p className="text-xs font-bold text-neutral-900">
                  {isEn ? "Asif Iqbal" : "আসিফ ইকবাল"}
                </p>
                <p className="text-[11px] text-muted-olive">
                  {isEn ? "Mirpur, Dhaka (Verified Buyer)" : "মিরপুর, ঢাকা (ভেরিফাইড ক্রেতা)"}
                </p>
              </div>
            </div>

            <div className="bg-surface-subtle p-6 rounded-2xl border border-border-warm">
              <div className="flex items-center gap-1 text-amber-500 mb-3">
                {"★★★★★"}
              </div>
              <p className="text-xs sm:text-sm text-neutral-700 italic mb-4 leading-relaxed">
                {isEn
                  ? "“Smart temperature flask and blender are both super useful. Received in 2 days with Cash on Delivery!”"
                  : "“স্মার্ট টেম্পারেচার ফ্লাস্ক ও পোর্টেবল ব্লেন্ডার দুটোই দারুণ কার্যকর। ক্যাশ অন ডেলিভারিতে ২ দিনেই হাতে পেয়েছি।”"}
              </p>
              <div>
                <p className="text-xs font-bold text-neutral-900">
                  {isEn ? "Farhana Karim" : "ফারহানা করিম"}
                </p>
                <p className="text-[11px] text-muted-olive">
                  {isEn ? "Dhanmondi, Dhaka (Verified Buyer)" : "ধানমন্ডি, ঢাকা (ভেরিফাইড ক্রেতা)"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
