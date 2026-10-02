"use client";

import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { useLanguage } from "@/context/language-context";

export default function ReturnAndRefundPage() {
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
          {isEn ? "Return & Refund Policy" : "রিটার্ন ও রিফান্ড পলিসি"}
        </span>
      </nav>

      <div className="bg-surface-card rounded-2xl p-6 sm:p-10 border border-border-warm shadow-sm space-y-6 text-on-surface-variant text-sm sm:text-base leading-relaxed">
        <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary">
          {isEn ? "Return & Refund Policy" : "রিটার্ন ও রিফান্ড পলিসি (Return & Refund Policy)"}
        </h1>

        <p>
          {isEn ? (
            <>
              At <strong>{siteConfig.name}</strong>, we are committed to providing premium, tested, and safe lifestyle essentials. If your delivered item has any manufacturing defect, damage during transit, or is incorrect, we offer a hassle-free <strong>7-Day Replacement & Return Policy</strong>.
            </>
          ) : (
            <>
              <strong>{siteConfig.name}</strong> এ আমরা আমাদের প্রতিটি পণ্য পরীক্ষিত ও গুণমান বজায় রেখে পরম যত্নে সরবরাহ করি। তবুও ডেলিভারির সময় কোনো অনাকাঙ্ক্ষিত ক্ষতি বা ত্রুটি ঘটলে আমাদের গ্রাহকদের জন্য রয়েছে সহজ ৭ দিনের রিটার্ন ও রিপ্লেসমেন্ট পলিসি।
            </>
          )}
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          {isEn ? "1. Return Eligibility & Conditions" : "১. রিটার্নের যোগ্যতা ও শর্তাবলী"}
        </h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            {isEn
              ? "Please inspect your parcel upon arrival in the presence of the courier delivery person."
              : "ডেলিভারির সময় পার্সেল খোলার সময় কোনো ভাঙা বা ক্ষতি দেখতে পেলে তাৎক্ষণিক ডেলিভারিম্যান থাকা অবস্থায় চেক করুন।"}
          </li>
          <li>
            {isEn
              ? `Notify us within 7 days of delivery with photos/videos via WhatsApp or Hotline (${siteConfig.hotlineDisplay}).`
              : `পণ্য গ্রহণের ৭ (সাত) দিনের মধ্যে আমাদের হটলাইন (${siteConfig.hotlineDisplay}) বা হোয়াটসঅ্যাপে ছবি ও ভিডিও পাঠিয়ে অবহিত করতে হবে।`}
          </li>
          <li>
            {isEn
              ? "The product must be unused, in its original packaging, and with all accessories included."
              : "পণ্যটি মূল আনইউজড অবস্থায় এবং প্যাকেজিংসহ ফেরত দিতে হবে।"}
          </li>
        </ul>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          {isEn ? "2. Fast & Free Replacement" : "২. ফ্রি রিপ্লেসমেন্ট সুবিধা"}
        </h2>
        <p>
          {isEn
            ? "In case of transit damage or manufacturing fault, we will dispatch a brand new replacement item to your address at zero extra delivery charge."
            : "ডেলিভারি জনিত ত্রুটি বা ম্যানুফ্যাকচারিং সমস্যার ক্ষেত্রে আমরা কোনো অতিরিক্ত চার্জ ছাড়াই দ্রুততম সময়ে নতুন পণ্য আপনার ঠিকানায় রিপ্লেস করে পাঠিয়ে দেব।"}
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          {isEn ? "3. Refund Process" : "৩. রিফান্ড প্রক্রিয়া"}
        </h2>
        <p>
          {isEn
            ? "If a replacement item is temporarily out of stock, we will issue a 100% full refund directly to your bKash, Nagad, or Bank Account within 3 to 5 business days."
            : "যদি কোনো কারণে রিপ্লেসমেন্ট পণ্য স্টকে না থাকে, তবে গ্রাহকের পছন্দ অনুযায়ী ৩ থেকে ৫ কর্মদিবসের মধ্যে বিকাশ, নগদ বা ব্যাংক একাউন্টে সম্পূর্ণ অর্থ রিফান্ড করা হবে।"}
        </p>
      </div>
    </div>
  );
}
