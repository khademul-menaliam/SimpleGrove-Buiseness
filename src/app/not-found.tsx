import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { productService } from "@/services/product-service";
import { ProductCard } from "@/components/product/product-card";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
  description: "The page or product you are looking for could not be found.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function NotFound() {
  const [cmsData, allProducts] = await Promise.all([
    cmsService.getCmsData(),
    productService.getAllProducts(),
  ]);

  const notFoundConfig = cmsData.notFoundPage || {
    badge: { en: "404 - PAGE NOT FOUND", bn: "404 - PAGE NOT FOUND" },
    title: { en: "Oops! We couldn't find that page.", bn: "Oops! We couldn't find that page." },
    subtitle: {
      en: "The product or page you are looking for might have been moved, removed, or does not exist. Explore our trending daily essentials below.",
      bn: "The product or page you are looking for might have been moved, removed, or does not exist. Explore our trending daily essentials below.",
    },
    primaryButtonText: { en: "Back to Home", bn: "Back to Home" },
    primaryButtonLink: "/",
    secondaryButtonText: { en: "Explore Shop", bn: "Explore Shop" },
    secondaryButtonLink: "/shop",
  };

  const trendingProducts = allProducts.slice(0, 5);

  return (
    <div className="min-h-[75vh] flex flex-col justify-center items-center px-4 py-16 sm:py-24 max-w-7xl mx-auto w-full">
      {/* 404 Hero Card */}
      <div className="max-w-2xl w-full text-center bg-surface-card rounded-3xl border border-border-warm p-8 sm:p-12 shadow-sm relative overflow-hidden">
        {/* Glow decorative effect */}
        <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-destructive/10 text-destructive text-xs font-bold uppercase tracking-wider mb-6 border border-destructive/20">
          <span className="material-symbols-outlined text-[16px]">error_outline</span>
          <span>{notFoundConfig.badge.en}</span>
        </div>

        <div className="font-headline-lg text-6xl sm:text-8xl font-extrabold text-primary/20 tracking-tighter mb-2 select-none">
          404
        </div>

        <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary mb-3">
          {notFoundConfig.title.en}
        </h1>

        <p className="font-body-md text-sm sm:text-base text-muted-olive max-w-lg mx-auto mb-8 leading-relaxed">
          {notFoundConfig.subtitle.en}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href={notFoundConfig.primaryButtonLink || "/"}
            className="px-6 py-3.5 rounded-xl bg-primary text-on-primary font-bold text-sm shadow hover:bg-forest-deep transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">home</span>
            <span>{notFoundConfig.primaryButtonText.en}</span>
          </Link>

          <Link
            href={notFoundConfig.secondaryButtonLink || "/shop"}
            className="px-6 py-3.5 rounded-xl bg-surface-subtle text-primary font-bold text-sm border border-border-warm hover:bg-surface-container transition-all flex items-center gap-2 active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>{notFoundConfig.secondaryButtonText.en}</span>
          </Link>
        </div>

        {/* Quick Category Suggestions */}
        <div className="mt-10 pt-8 border-t border-border-warm flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-muted-olive font-semibold mr-2">Popular Sections:</span>
          <Link
            href="/shop?category=baby-care"
            className="px-3 py-1.5 rounded-lg bg-surface-subtle border border-border-warm text-xs font-medium text-primary hover:border-primary transition-colors"
          >
            Baby Care & Feeding
          </Link>
          <Link
            href="/shop?category=smart-living"
            className="px-3 py-1.5 rounded-lg bg-surface-subtle border border-border-warm text-xs font-medium text-primary hover:border-primary transition-colors"
          >
            Hydration & Bottles
          </Link>
          <Link
            href="/flash-sale"
            className="px-3 py-1.5 rounded-lg bg-surface-subtle border border-border-warm text-xs font-medium text-primary hover:border-primary transition-colors"
          >
            Flash Deals
          </Link>
          <Link
            href="/combo-offers"
            className="px-3 py-1.5 rounded-lg bg-surface-subtle border border-border-warm text-xs font-medium text-primary hover:border-primary transition-colors"
          >
            Combo Bundles
          </Link>
        </div>
      </div>

      {/* Suggested Products Grid */}
      {trendingProducts.length > 0 && (
        <div className="w-full mt-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-headline-sm text-lg sm:text-xl font-bold text-primary">
                Popular Customer Favorites
              </h2>
              <p className="text-xs text-muted-olive">You might be interested in these trending finds</p>
            </div>
            <Link
              href="/shop"
              className="text-xs sm:text-sm text-primary font-bold hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {trendingProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
