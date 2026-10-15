"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";

export function FeaturedProductsSection({ products }: { products: Product[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filterTabs = [
    { label: "সবগুলো", value: "all" },
    { label: "সিলিং ল্যাম্প", value: "lampshade" },
    { label: "কম্বো অফার", value: "combo" },
    { label: "ঝুড়ি ও ফুলদানি", value: "baskets-vases" },
  ];

  const filteredProducts = products.filter((p) => {
    if (selectedCategory === "all") return true;
    if (selectedCategory === "baskets-vases") {
      return p.categorySlug === "basket" || p.categorySlug === "vase";
    }
    return p.categorySlug === selectedCategory;
  });

  return (
    <section className="w-full py-12 sm:py-16 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
        {/* Section Header & Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-label-sm text-xs text-bamboo-tan font-bold uppercase tracking-wider">
              জনপ্রিয় ও হট সেলিং পণ্য
            </span>
            <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary mt-1">
              আমাদের সেরা কালেকশন
            </h2>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {filterTabs.map((tab) => {
              const isActive = selectedCategory === tab.value;
              return (
                <button
                  key={tab.value}
                  onClick={() => setSelectedCategory(tab.value)}
                  className={`px-4 py-2 rounded-lg font-label-md text-sm transition-all ${
                    isActive
                      ? "bg-primary text-on-primary shadow-sm font-semibold"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-Column Grid on Desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* View All Button */}
        <div className="flex justify-center pt-4">
          <Link
            href="/shop"
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-surface-container text-primary font-semibold text-sm sm:text-base hover:bg-primary hover:text-on-primary shadow-sm transition-all duration-200"
          >
            <span>সম্পূর্ণ ক্যাটালগ এক্সপ্লোর করুন</span>
            <span className="material-symbols-outlined text-[20px]">
              arrow_downward
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
