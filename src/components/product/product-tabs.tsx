"use client";

import React, { useState } from "react";
import { Product } from "@/types/product";
import { useLanguage } from "@/context/language-context";

export function ProductTabs({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState<"description" | "care" | "reviews">("description");
  const { isEn } = useLanguage();

  const productName = isEn ? product.name : product.nameBn;
  const description = isEn ? (product.description || product.descriptionBn) : product.descriptionBn;
  const features: string[] = (isEn && product.features ? product.features : product.featuresBn) || [];
  const careGuide = isEn ? (product.careGuide || product.careGuideBn) : product.careGuideBn;

  return (
    <div className="w-full mt-10 bg-surface-card rounded-2xl p-4 sm:p-8 shadow-sm border border-border-warm/80">
      {/* Tab Buttons Header */}
      <div className="flex items-center gap-2 pb-4 border-b border-border-warm overflow-x-auto">
        <button
          onClick={() => setActiveTab("description")}
          className={`px-5 py-2.5 rounded-xl font-label-lg text-sm font-semibold transition-all whitespace-nowrap ${
            activeTab === "description"
              ? "bg-primary text-on-primary shadow-sm"
              : "bg-surface-subtle text-on-surface-variant hover:text-primary"
          }`}
        >
          {isEn ? "Description & Features" : "বিস্তারিত বিবরণ (Description)"}
        </button>

        <button
          onClick={() => setActiveTab("care")}
          className={`px-5 py-2.5 rounded-xl font-label-lg text-sm font-semibold transition-all whitespace-nowrap ${
            activeTab === "care"
              ? "bg-primary text-on-primary shadow-sm"
              : "bg-surface-subtle text-on-surface-variant hover:text-primary"
          }`}
        >
          {isEn ? "Care & Usage Guide" : "রক্ষণাবেক্ষণ ও যত্ন (Care Guide)"}
        </button>

        <button
          onClick={() => setActiveTab("reviews")}
          className={`px-5 py-2.5 rounded-xl font-label-lg text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "reviews"
              ? "bg-primary text-on-primary shadow-sm"
              : "bg-surface-subtle text-on-surface-variant hover:text-primary"
          }`}
        >
          <span>{isEn ? "Customer Reviews" : "গ্রাহক রিভিউ"}</span>
          <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full font-bold">
            {product.reviewCount}
          </span>
        </button>
      </div>

      {/* Tab 1: Description & Specs */}
      {activeTab === "description" && (
        <div className="pt-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-7 space-y-4 text-on-surface-variant text-sm sm:text-base leading-relaxed">
            <h2 className="font-headline-md text-xl font-bold text-primary">
              {productName}
            </h2>
            <p className="whitespace-pre-line">{description}</p>

            {features.length > 0 && (
              <div className="pt-2">
                <h3 className="font-headline-sm text-base text-primary font-semibold mb-3">
                  {isEn ? "Key Features & Highlights:" : "প্রধান বৈশিষ্ট্য ও স্থায়িত্ব:"}
                </h3>
                <ul className="space-y-2 list-none text-sm text-on-surface">
                  {features.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-success-leaf shrink-0">
                        check_circle
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Technical Specifications Table */}
          {product.specifications && product.specifications.length > 0 && (
            <div className="md:col-span-5 bg-surface-subtle p-5 rounded-xl border border-border-warm space-y-3">
              <h3 className="font-headline-sm text-base font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-bamboo-tan">
                  tune
                </span>
                <span>{isEn ? "Specifications" : "কারিগরি স্পেসিফিকেশন"}</span>
              </h3>
              <div className="divide-y divide-border-warm/70 text-sm">
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="py-2.5 flex justify-between gap-2">
                    <span className="text-muted-olive">{spec.label}:</span>
                    <span className="font-semibold text-primary text-right">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Care Guide */}
      {activeTab === "care" && (
        <div className="pt-6 max-w-3xl space-y-4 text-on-surface-variant leading-relaxed">
          <h2 className="font-headline-md text-xl font-bold text-primary">
            {isEn ? "Product Care & Cleaning Guidelines" : "সঠিক পরিচর্যা ও ব্যবহার নির্দেশিকা"}
          </h2>
          <p className="text-base">{careGuide}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm flex items-start gap-3">
              <span className="material-symbols-outlined text-[24px] text-success-leaf shrink-0">
                cleaning_services
              </span>
              <div>
                <h4 className="font-semibold text-primary text-sm">
                  {isEn ? "Regular Cleaning" : "নিয়মিত পরিষ্কার"}
                </h4>
                <p className="text-xs text-muted-olive mt-1">
                  {isEn
                    ? "Wash with warm soapy water or clean soft sponge. Suitable for daily sanitization."
                    : "নরম সুতি কাপড় বা মৃদু সাবান পানি দিয়ে সহজে ধুয়ে পরিষ্কার করুন।"}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm flex items-start gap-3">
              <span className="material-symbols-outlined text-[24px] text-wood-brown shrink-0">
                shield
              </span>
              <div>
                <h4 className="font-semibold text-primary text-sm">
                  {isEn ? "Safe Storage" : "নিরাপদ সংরক্ষণ"}
                </h4>
                <p className="text-xs text-muted-olive mt-1">
                  {isEn
                    ? "Store in a dry and clean area away from direct open flames."
                    : "শুকনো ও পরিষ্কার স্থানে সংরক্ষণ করুন।"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Reviews */}
      {activeTab === "reviews" && (
        <div className="pt-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-warm">
            <div>
              <h2 className="font-headline-md text-xl font-bold text-primary">
                {isEn ? "Verified Customer Feedback" : "ক্রেতাদের প্রকৃত মতামত ও রেটিং"}
              </h2>
              <p className="text-sm text-muted-olive">
                {isEn
                  ? `Average Rating: ${product.rating.toFixed(1)} / 5.0 (${product.reviewCount} verified reviews)`
                  : `গড় রেটিং: ${product.rating.toFixed(1)} / ৫.০ (${product.reviewCount}টি ভেরিফায়েড রিভিউ)`}
              </p>
            </div>
            <div className="flex items-center text-bamboo-tan text-xl">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-xs">
                        {rev.author[0]}
                      </div>
                      <div>
                        <span className="font-semibold text-primary text-sm block">
                          {rev.author}
                        </span>
                        <span className="text-xs text-muted-olive">
                          {rev.location} {rev.verifiedPurchase && (isEn ? "• Verified Buyer" : "• ভেরিফাইড ক্রেতা")}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center text-bamboo-tan text-sm">
                      {[...Array(rev.rating)].map((_, i) => (
                        <span
                          key={i}
                          className="material-symbols-outlined text-[16px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-on-surface italic leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-olive">
                {isEn
                  ? "No written reviews yet for this product. Be the first to share your experience after receiving your order!"
                  : "এই পণ্যটিতে এখনো কোনো লিখিত রিভিউ জমা হয়নি। আপনার অর্ডার পাওয়ার পর অভিজ্ঞতা শেয়ার করুন!"}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
