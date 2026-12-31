import React from "react";
import Link from "next/link";
import { Flame, Star, ArrowRight, ChevronRight, ShieldCheck, CreditCard, Truck, RotateCcw, Store, MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ProductCard } from "@/components/product/product-card";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";
import { FlashSaleCountdown } from "./flash-sale-countdown";
import { HeroCarousel } from "./hero-carousel";
import { CategoryIconBar } from "./category-icon-bar";
import { ProductRunningRail } from "./product-running-rail";
import { sectionVariants } from "@/config/ui-variants";

interface HomeViewProps {
  products: Product[];
  categories: Category[];
  cms?: FullCmsData;
}

export function HomeView({ products, categories, cms = defaultCmsData }: HomeViewProps) {
  // Group collections - sized for wide responsive grids
  const flashList = products.filter(
    (p) => (p.compareAtPrice && p.compareAtPrice > p.price) || p.discountBadge || p.isFlashSale
  );
  const flashSaleProducts =
    flashList.length >= 10
      ? flashList.slice(0, 10)
      : flashList.length >= 8
      ? flashList.slice(0, 8)
      : flashList.slice(0, 4);

  const bestList = products.filter((p) => p.isBestSeller || p.rating >= 4.8 || p.isFeatured);
  const bestSellerProducts =
    bestList.length >= 10
      ? bestList.slice(0, 10)
      : bestList.length >= 8
      ? bestList.slice(0, 8)
      : bestList.slice(0, 4);

  const trendingCatalogProducts = products.slice(0, 12);

  return (
    <div className="flex flex-col w-full bg-canvas pb-12 sm:pb-16 min-h-screen">
      {/* 1. FULL WIDTH HERO BANNER CAROUSEL */}
      <HeroCarousel cms={cms} />

      {/* 2. CIRCULAR CATEGORY QUICK ICONS */}
      <CategoryIconBar categories={categories} />

      {/* Friendly Empty / Updating Notice when catalog has no products yet */}
      {products.length === 0 && (
        <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-8">
          <div className="rounded-2xl border border-border-warm bg-white p-8 sm:p-12 text-center shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mx-auto mb-4">
              <Store className="w-6 h-6" />
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-ink">
              Our catalog is currently being updated
            </h2>
            <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
              We are adding new products to the store. Please check back in a few minutes or message us on WhatsApp for direct order assistance.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#20a564] text-white text-sm font-semibold hover:brightness-95 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message on WhatsApp</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border-warm bg-white text-ink text-sm font-semibold hover:border-brand hover:text-brand transition-colors"
              >
                <span>Contact Support</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 3. ⚡ FLASH SALE SECTION (EVALY-INSPIRED URGENCY) */}
      {flashSaleProducts.length > 0 && (
        <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5">
          <div className={sectionVariants.flash.container}>
            {/* Header with Title, Timer & View All */}
            <div className={sectionVariants.flash.header}>
              <div className="flex items-center gap-3">
                <div className="relative flex items-center gap-1.5 sm:gap-2">
                  <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-brand fill-brand shrink-0" />
                  <h2 className={sectionVariants.flash.title}>
                    Flash Sale & Special Deals
                  </h2>
                  <span aria-hidden="true" className={sectionVariants.flash.underline} />
                </div>
                <div className="hidden md:block">
                  <FlashSaleCountdown />
                </div>
              </div>

              <Link
                href="/flash-sale"
                className={sectionVariants.flash.viewAll}
              >
                <span>View all</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="mt-2.5 md:hidden">
              <FlashSaleCountdown />
            </div>

            {/* Interactive Auto-Running Product Rail (Mobile, Tablet & Desktop) */}
            <ProductRunningRail products={flashSaleProducts} />
          </div>
        </section>
      )}

      {/* 4. ⭐ BEST SELLERS / POPULAR PRODUCTS */}
      {bestSellerProducts.length > 0 && (
        <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5">
          <div className={sectionVariants.default.container}>
            <div className={sectionVariants.default.header}>
              <div className="relative flex items-center gap-2">
                <Star className="w-5 h-5 text-accent fill-accent shrink-0" />
                <h2 className={sectionVariants.default.title}>
                  Best Selling Products
                </h2>
                <span aria-hidden="true" className={sectionVariants.default.underline} />
              </div>
              <Link
                href="/best-sellers"
                className={sectionVariants.default.viewAll}
              >
                <span>View all</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Interactive Auto-Running Product Rail (Mobile, Tablet & Desktop) */}
            <ProductRunningRail products={bestSellerProducts} />
          </div>
        </section>
      )}

      {/* 5. 📦 EXPLORE ALL PRODUCTS (CLEAN & DIRECT LINK TO SHOP PAGE) */}
      <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5">
        <div className={sectionVariants.default.container}>
          {/* Simple Header with direct redirect to /shop */}
          <div className={sectionVariants.default.header}>
            <div className="relative">
              <h2 className={sectionVariants.default.title}>
                Explore All Products
              </h2>
              <span aria-hidden="true" className={sectionVariants.default.underline} />
            </div>

            <Link
              href="/shop"
              className={sectionVariants.default.viewAll}
            >
              <span>View all</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <p className={sectionVariants.default.subtitle}>
            Handpicked premium quality essentials with nationwide cash on delivery.
          </p>

          {/* Product Grid: 2 cols on mobile, 4 on tablet, 5-6 on desktop */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 pt-4">
            {trendingCatalogProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="compact" />
            ))}
          </div>

          {/* Bottom Direct CTA Button to Shop Page */}
          <div className="flex justify-center mt-5 pt-4 border-t border-border-warm/60">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-ink hover:bg-brand text-white px-6 py-2 text-xs sm:text-sm font-bold transition-colors shadow-xs active:scale-95"
            >
              <span>View More Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. 💬 CUSTOMER REVIEWS (CMS-DRIVEN) */}
      {cms?.customerReviews && cms.customerReviews.length > 0 && (
        <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5">
          <div className={sectionVariants.default.container}>
            <div className={sectionVariants.default.header}>
              <div className="relative flex items-center gap-2">
                <Star className="w-5 h-5 text-accent fill-accent shrink-0" />
                <h2 className={sectionVariants.default.title}>Customer Reviews</h2>
                <span aria-hidden="true" className={sectionVariants.default.underline} />
              </div>
              <span className="text-xs font-medium text-ink-muted">
                Verified buyers across Bangladesh
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
              {[...cms.customerReviews]
                .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
                .slice(0, 4)
                .map((rev) => {
                  const reviewerName =
                    typeof rev.name === "string" ? rev.name : rev.name?.en || rev.name?.bn || "Customer";
                  const reviewerLoc =
                    typeof rev.location === "string"
                      ? rev.location
                      : rev.location?.en || rev.location?.bn || "";
                  const reviewText =
                    typeof rev.comment === "string"
                      ? rev.comment
                      : rev.comment?.en || rev.comment?.bn || "";
                  const stars = Math.min(5, Math.max(1, Math.round(rev.rating || 5)));

                  return (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-border-warm bg-surface-subtle/50 p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5 text-amber-400">
                            {Array.from({ length: stars }).map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-current" />
                            ))}
                          </div>
                          {rev.isVerified && (
                            <span className="text-[10.5px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
                              Verified
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-[13px] text-ink leading-relaxed line-clamp-3">
                          &ldquo;{reviewText}&rdquo;
                        </p>
                      </div>

                      <div className="pt-2 border-t border-border-warm/60 flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-ink truncate">{reviewerName}</span>
                        {reviewerLoc && (
                          <span className="text-[11px] text-ink-muted truncate">{reviewerLoc}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </section>
      )}

      {/* 7. 🛡️ TRUST ASSURANCE FOOTER STRIP */}
      <section className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 pt-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white rounded-xl p-4 sm:p-5 border border-border-warm shadow-xs">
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
