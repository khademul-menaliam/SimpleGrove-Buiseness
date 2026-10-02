"use client";

import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { useLanguage } from "@/context/language-context";

export default function TermsPage() {
  const { isEn } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <nav className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span>{isEn ? "Home" : "হোম"}</span>
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">
          {isEn ? "Terms & Conditions" : "ব্যবহারের নিয়মাবলী"}
        </span>
      </nav>

      <div className="bg-surface-card rounded-2xl p-6 sm:p-10 border border-border-warm shadow-sm space-y-6 text-on-surface-variant text-sm sm:text-base leading-relaxed">
        <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary">
          {isEn ? "Terms & Conditions" : "ব্যবহারের নিয়মাবলী (Terms & Conditions)"}
        </h1>

        <p>
          {isEn ? (
            <>
              Welcome to <strong>{siteConfig.name}</strong>. By browsing our website, placing an order, or utilizing our services, you agree to comply with and be bound by the following terms and conditions.
            </>
          ) : (
            <>
              <strong>{siteConfig.name}</strong> ওয়েবসাইটে আপনাকে স্বাগতম। এই সাইটটি ব্রাউজ বা এখান থেকে কেনাকাটা করার মাধ্যমে আপনি আমাদের নিয়ম ও শর্তাবলীতে সম্মতি জ্ঞাপন করছেন।
            </>
          )}
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          {isEn ? "1. Product Authenticity & Quality Guarantee" : "১. পণ্যের মান ও নিরাপত্তা নিশ্চয়তা"}
        </h2>
        <p>
          {isEn
            ? "All items listed on SimpleGrove—including BPA-free silicone feeding sets, vacuum insulated stainless steel bottles, and smart gadgets—are 100% authentic, brand-new, and quality-tested before packaging."
            : "আমাদের প্রতিটি পণ্য—ফুড-গ্রেড সিলিকন বেবি ফিডিং সেট, ইনসুলেটেড স্টেইনলেস স্টিল বোতল ও স্মার্ট গ্যাজেট—১০০% অথেনটিক এবং ডেলিভারির পূর্বে মান যাচাইকৃত।"}
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          {isEn ? "2. Pricing & Availability" : "২. মূল্য ও স্টক"}
        </h2>
        <p>
          {isEn
            ? "All prices are displayed in Bangladeshi Taka (BDT) inclusive of applicable taxes. In the rare event an item goes out of stock after order submission, our team will promptly contact you with alternatives or immediate refund solutions."
            : "ওয়েবসাইটে প্রদর্শিত সকল পণ্যের মূল্য বাংলাদেশী টাকায় (BDT) নির্ধারিত। কোনো পণ্যের স্টক ফুরিয়ে গেলে আমাদের টিম তাৎক্ষণিক যোগাযোগ করে বিকল্প পরামর্শ বা দ্রুত রিফান্ড নিশ্চিত করবে।"}
        </p>
      </div>
    </div>
  );
}
