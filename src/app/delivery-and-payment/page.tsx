"use client";

import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/utils";
import { useLanguage } from "@/context/language-context";

export default function DeliveryAndPaymentPage() {
  const { isEn, language } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <nav className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span>{isEn ? "Home" : "হোম"}</span>
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">
          {isEn ? "Delivery & Payment Policy" : "ডেলিভারি ও পেমেন্ট"}
        </span>
      </nav>

      <div className="bg-surface-card rounded-2xl p-6 sm:p-10 border border-border-warm shadow-sm space-y-6 text-on-surface-variant text-sm sm:text-base leading-relaxed">
        <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary">
          {isEn ? "Delivery & Payment Information" : "ডেলিভারি ও পেমেন্ট তথ্য (Delivery & Payment Info)"}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-xl bg-surface-subtle border border-border-warm">
            <h3 className="font-bold text-primary text-base mb-1">
              {isEn ? "Inside Dhaka Delivery" : "ঢাকার ভিতরে ডেলিভারি"}
            </h3>
            <p className="text-sm text-muted-olive">
              {isEn ? `Timeline: ${siteConfig.shipping.estimatedDeliveryDhaka}` : `সময়: ${siteConfig.shipping.estimatedDeliveryDhaka}`}
            </p>
            <p className="font-bold text-primary mt-2">
              {isEn ? "Standard Fee: " : "চার্জ: "}
              {formatPrice(siteConfig.shipping.insideDhakaFee, { locale: language })}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-surface-subtle border border-border-warm">
            <h3 className="font-bold text-primary text-base mb-1">
              {isEn ? "Outside Dhaka (All Bangladesh)" : "ঢাকার বাইরে সারা বাংলাদেশ"}
            </h3>
            <p className="text-sm text-muted-olive">
              {isEn ? `Timeline: ${siteConfig.shipping.estimatedDeliveryOutside}` : `সময়: ${siteConfig.shipping.estimatedDeliveryOutside}`}
            </p>
            <p className="font-bold text-primary mt-2">
              {isEn ? "Standard Fee: " : "চার্জ: "}
              {formatPrice(siteConfig.shipping.outsideDhakaFee, { locale: language })}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-secondary-fixed/30 text-on-secondary-fixed border border-secondary/20 flex items-center gap-3">
          <span className="material-symbols-outlined text-secondary text-[24px] shrink-0">
            local_fire_department
          </span>
          <p className="text-xs sm:text-sm font-semibold">
            {isEn
              ? "Special Promotion: FREE delivery nationwide on all pre-payment orders (bKash / Nagad / Card)!"
              : "স্পেশাল অফার: যেকোনো প্রি-পেমেন্ট অর্ডারে সারা দেশে সম্পূর্ণ ফ্রি ডেলিভারি!"}
          </p>
        </div>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          {isEn ? "1. Cash on Delivery (Inspect Before Paying)" : "১. ক্যাশ অন ডেলিভারি (পণ্য দেখে মূল্য পরিশোধ)"}
        </h2>
        <p>
          {isEn
            ? "We offer 100% Cash on Delivery across all 64 districts in Bangladesh. Check product quality upon delivery and pay the delivery partner directly."
            : "আমরা সমগ্র বাংলাদেশে ১০০% ক্যাশ অন ডেলিভারি সুবিধা প্রদান করি। পার্সেল হাতে পেয়ে গুণগত মান দেখে ডেলিভারিম্যানের কাছে সরাসরি মূল্য পরিশোধ করুন।"}
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          {isEn ? "2. Secure Digital Payments" : "২. ডিজিটাল পেমেন্ট সুবিধা"}
        </h2>
        <p>
          {isEn
            ? "You can easily pay via bKash, Nagad, Rocket, or Debit/Credit Cards during online checkout or at delivery."
            : "আপনি চাইলে বিকাশ (bKash), নগদ (Nagad) বা রকেটের মাধ্যমেও অর্ডার কনফার্মেশনের পর বা ডেলিভারির সময় মূল্য পরিশোধ করতে পারবেন।"}
        </p>
      </div>
    </div>
  );
}
