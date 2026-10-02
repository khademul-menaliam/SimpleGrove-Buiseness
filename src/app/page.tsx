import React from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { productService } from "@/services/product-service";
import { ProductCard } from "@/components/product/product-card";

export default async function HomePage() {
  const allProducts = await productService.getAllProducts();
  const categories = await productService.getAllCategories();

  const babyProducts = allProducts.filter((p) => p.categorySlug === "baby-care");
  const hydrationProducts = allProducts.filter((p) => p.categorySlug === "drinkware");
  const trendingProducts = allProducts.filter((p) => p.categorySlug === "trending");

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
                  ১০০% Authentic & Trusted • প্রি-পেমেন্টে ফ্রি ডেলিভারি
                </span>
              </div>

              {/* Headline */}
              <h1 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-bold text-primary tracking-tight leading-[1.2]">
                Daily Essentials Made Safe, Simple & Stylish.
              </h1>

              {/* Sub-headline */}
              <p className="font-body-lg text-base sm:text-lg text-neutral-700 max-w-2xl leading-relaxed">
                Thoughtfully curated baby feeding sets, premium hydration gear, and everyday lifestyle finds delivered directly to your doorstep.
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
                  <span>Shop Baby Feeding</span>
                </Link>

                <Link
                  href="/shop"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-surface-card text-primary border border-border-warm font-semibold text-sm sm:text-base shadow-xs hover:bg-surface-warm transition-all duration-200"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    grid_view
                  </span>
                  <span>Explore All Products</span>
                </Link>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-3 gap-3 pt-4 max-w-lg">
                <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm/80 shadow-xs">
                  <p className="font-headline-md text-base sm:text-lg text-primary font-bold">
                    ১০০%
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    অথেনটিক ও সেফ
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm/80 shadow-xs">
                  <p className="font-headline-md text-base sm:text-lg text-primary font-bold">
                    ফ্রি শিপিং
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    প্রি-পেমেন্ট অর্ডারে
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm/80 shadow-xs">
                  <p className="font-headline-md text-base sm:text-lg text-primary font-bold">
                    ক্যাশ অন
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    ডেলিভারি সুবিধা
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
                    প্রিমিয়াম কালেকশন
                  </span>
                  <h3 className="font-headline-sm text-lg font-bold text-white">
                    নিরাপদ ও আধুনিক লাইফস্টাইল কেয়ার
                  </h3>
                  <p className="text-xs text-white/80 mt-0.5">
                    প্রতিটি পণ্য খাদ্য-নিরাপত্তা ও দীর্ঘস্থায়ী ব্যবহারের জন্য পরীক্ষিত।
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
                  100% Safe Materials
                </h4>
                <p className="font-body-sm text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  Food-grade silicone & BPA-free glass baby care.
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
                  Carefully Tested
                </h4>
                <p className="font-body-sm text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  Quality-checked products for long-term everyday use.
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
                  Fast & Reliable Delivery
                </h4>
                <p className="font-body-sm text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  Safe packaging & Cash on Delivery directly to hands.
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
                  Dedicated Support
                </h4>
                <p className="font-body-sm text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  Quick assistance via WhatsApp & Hotline.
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
                এক্সপ্লোর করুন
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                প্রধান ক্যাটাগরি কালেকশন
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:text-success-leaf transition-colors"
            >
              <span>সকল পণ্য দেখুন</span>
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
                    alt={cat.nameBn}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-semibold">
                    {cat.itemCount}+ আইটেম
                  </div>
                </div>

                <div className="p-4 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="font-headline-md text-base font-bold text-neutral-900 group-hover:text-primary transition-colors">
                      {cat.nameBn}
                    </h3>
                    <p className="text-xs text-muted-olive mt-1 line-clamp-2 leading-relaxed">
                      {cat.descriptionBn}
                    </p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-border-warm/60 flex items-center justify-between text-xs font-bold text-primary group-hover:text-success-leaf">
                    <span>কালেকশন এক্সপ্লোর করুন</span>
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
                Gentle Care for Little Ones
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                Safe, Mess-Free Baby Feeding Essentials
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
                Designed with medical-grade silicone and durable glass to make weaning, feeding, and self-eating easy and safe.
              </p>
            </div>
            <Link
              href="/shop?category=baby-care"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-primary-container transition-colors shadow-xs"
            >
              <span>View All Baby Feeding</span>
              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {babyProducts.slice(0, 3).map((product) => (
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
                Stay Refreshed
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                Premium Water Bottles for Work, Gym & Travel
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
                Leakproof, ergonomic, and built to keep your drinks fresh and at the ideal temperature all day long.
              </p>
            </div>
            <Link
              href="/shop?category=drinkware"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-primary-container transition-colors shadow-xs"
            >
              <span>Shop Water Bottles</span>
              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {hydrationProducts.slice(0, 3).map((product) => (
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
                Handpicked For You
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                Smart Gadgets & Trending Finds
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
                Useful small gadgets and everyday problem-solvers tested and recommended by our team.
              </p>
            </div>
            <Link
              href="/shop?category=trending"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-primary-container transition-colors shadow-xs"
            >
              <span>Explore Deals</span>
              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingProducts.slice(0, 3).map((product) => (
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
            আমাদের অঙ্গীকার
          </span>
          <h2 className="font-headline-lg text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-6">
            Quality You Can Rely On Every Day
          </h2>
          <p className="font-body-lg text-sm sm:text-base md:text-lg text-on-primary-container leading-relaxed max-w-3xl mx-auto">
            &ldquo;We believe everyday products shouldn’t be complicated or low-quality. Whether it’s toxin-free feeding sets for your newborn or durable daily essentials, every single item in our store is handpicked for safety, durability, and practicality.&rdquo;
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/shop"
              className="px-6 py-3 rounded-xl bg-bamboo-tan text-primary font-bold text-sm shadow-md hover:bg-bamboo-tan/90 transition-colors"
            >
              শপিং শুরু করুন
            </Link>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors border border-white/20"
            >
              সরাসরি যোগাযোগ করুন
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
                  Coming Soon: Handcrafted Decor, Artisan Goods & Boutique Fashion.
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Follow us on WhatsApp & social channels to get first access when our artisan and handmade collections drop.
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
              <span>যুক্ত থাকুন</span>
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
              গ্রাহক সন্তুষ্টি
            </span>
            <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
              আমাদের পণ্য সম্পর্কে গ্রাহকদের রিভিউ
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-surface-subtle p-6 rounded-2xl border border-border-warm">
              <div className="flex items-center gap-1 text-amber-500 mb-3">
                {"★★★★★"}
              </div>
              <p className="text-xs sm:text-sm text-neutral-700 italic mb-4 leading-relaxed">
                “বেবি ফিডিং বোল ও চামচ সেটটি দারুণ! বাটি টেবিল থেকে উল্টে পড়ার কোনো ভয় নেই। সিলিকন কোয়ালিটি সত্যিই ফুড-গ্রেড এবং সফট।”
              </p>
              <div>
                <p className="text-xs font-bold text-neutral-900">নুসরাত জাহান</p>
                <p className="text-[11px] text-muted-olive">উত্তরা, ঢাকা (ভেরিফাইড ক্রেতা)</p>
              </div>
            </div>

            <div className="bg-surface-subtle p-6 rounded-2xl border border-border-warm">
              <div className="flex items-center gap-1 text-amber-500 mb-3">
                {"★★★★★"}
              </div>
              <p className="text-xs sm:text-sm text-neutral-700 italic mb-4 leading-relaxed">
                “ইনসুলেটেড বোতলটি সত্যিই সারাদিন পানি বরফ ঠান্ডা রাখে। জিম এবং অফিসের জন্য নিখুঁত পছন্দ।”
              </p>
              <div>
                <p className="text-xs font-bold text-neutral-900">আসিফ ইকবাল</p>
                <p className="text-[11px] text-muted-olive">মিরপুর, ঢাকা (ভেরিফাইড ক্রেতা)</p>
              </div>
            </div>

            <div className="bg-surface-subtle p-6 rounded-2xl border border-border-warm">
              <div className="flex items-center gap-1 text-amber-500 mb-3">
                {"★★★★★"}
              </div>
              <p className="text-xs sm:text-sm text-neutral-700 italic mb-4 leading-relaxed">
                “স্মার্ট টেম্পারেচার ফ্লাস্ক ও পোর্টেবল ব্লেন্ডার দুটোই দারুণ কার্যকর। ক্যাশ অন ডেলিভারিতে ২ দিনেই হাতে পেয়েছি।”
              </p>
              <div>
                <p className="text-xs font-bold text-neutral-900">ফারহানা করিম</p>
                <p className="text-[11px] text-muted-olive">ধানমন্ডি, ঢাকা (ভেরিফাইড ক্রেতা)</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
