"use client";

import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { useLanguage } from "@/context/language-context";

export default function PrivacyPolicyPage() {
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
          {isEn ? "Privacy Policy" : "গোপনীয়তা নীতি"}
        </span>
      </nav>

      <div className="bg-surface-card rounded-2xl p-6 sm:p-10 border border-border-warm shadow-sm space-y-6 text-on-surface-variant text-sm sm:text-base leading-relaxed">
        <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary">
          {isEn ? "Privacy Policy" : "গোপনীয়তা নীতি (Privacy Policy)"}
        </h1>

        <p>
          {isEn ? (
            <>
              At <strong>{siteConfig.name}</strong>, safeguarding our customers&apos; personal information and maintaining complete privacy is our foremost priority. This policy outlines how we collect, store, and utilize your information.
            </>
          ) : (
            <>
              <strong>{siteConfig.name}</strong> এ গ্রাহকের ব্যক্তিগত তথ্যের সুরক্ষা এবং সর্বোচ্চ গোপনীয়তা রক্ষা করা আমাদের অন্যতম প্রধান প্রতিশ্রুতি। এই নীতিমালায় বর্ণিত হয়েছে আমরা কীভাবে আপনার তথ্য সংগ্রহ, সংরক্ষণ ও ব্যবহার করি।
            </>
          )}
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          {isEn ? "1. What Information We Collect" : "১. কি ধরণের তথ্য সংগ্রহ করা হয়"}
        </h2>
        <p>
          {isEn
            ? "To process orders and ensure safe doorstep delivery, we only collect essential details: your name, contact phone number, and full shipping address. We never store unnecessary or sensitive banking/credit card credentials on our servers."
            : "অর্ডার প্রক্রিয়াকরণ ও হোম ডেলিভারি নিশ্চিত করার জন্য আমরা গ্রাহকের নাম, মোবাইল নম্বর এবং সম্পূর্ণ ডেলিভারি ঠিকানা সংগ্রহ করি। কোনো অপ্রয়োজনীয় বা গোপনীয় ব্যাংকিং তথ্য সংরক্ষণ করা হয় না।"}
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          {isEn ? "2. Data Security & Usage" : "২. তথ্যের নিরাপত্তা ও ব্যবহার"}
        </h2>
        <p>
          {isEn
            ? "Your information is strictly used for dispatching packages, order updates, and customer support. We strictly never sell, lease, or share your private information with any third-party advertisers."
            : "আপনার প্রদত্ত তথ্য শুধুমাত্র পার্সেল ডেলিভারি এবং কাস্টমার সাপোর্টের প্রয়োজনে ব্যবহৃত হয়। আমরা কখনোই কোনো তৃতীয় পক্ষের কাছে আপনার ব্যক্তিগত তথ্য শেয়ার বা বিক্রি করি না।"}
        </p>
      </div>
    </div>
  );
}
