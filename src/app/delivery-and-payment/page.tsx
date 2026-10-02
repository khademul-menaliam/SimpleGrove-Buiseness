import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "ডেলিভারি ও পেমেন্ট তথ্য",
  description: `${siteConfig.name} এর সমগ্র বাংলাদেশ ডেলিভারি ও নিরাপদ ক্যাশ অন ডেলিভারি পেমেন্ট সম্পর্কিত নিয়মাবলী।`,
};

export default function DeliveryAndPaymentPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <nav className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span>হোম</span>
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">ডেলিভারি ও পেমেন্ট</span>
      </nav>

      <div className="bg-surface-card rounded-2xl p-6 sm:p-10 border border-border-warm shadow-sm space-y-6 text-on-surface-variant text-sm sm:text-base leading-relaxed">
        <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary">
          ডেলিভারি ও পেমেন্ট তথ্য (Delivery & Payment Info)
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-xl bg-surface-subtle border border-border-warm">
            <h3 className="font-bold text-primary text-base mb-1">ঢাকার ভিতরে ডেলিভারি</h3>
            <p className="text-sm text-muted-olive">সময়: {siteConfig.shipping.estimatedDeliveryDhaka}</p>
            <p className="font-bold text-primary mt-2">চার্জ: {formatPrice(siteConfig.shipping.insideDhakaFee)}</p>
          </div>
          <div className="p-5 rounded-xl bg-surface-subtle border border-border-warm">
            <h3 className="font-bold text-primary text-base mb-1">ঢাকার বাইরে সারা বাংলাদেশ</h3>
            <p className="text-sm text-muted-olive">সময়: {siteConfig.shipping.estimatedDeliveryOutside}</p>
            <p className="font-bold text-primary mt-2">চার্জ: {formatPrice(siteConfig.shipping.outsideDhakaFee)}</p>
          </div>
        </div>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          ১. ক্যাশ অন ডেলিভারি (পণ্য দেখে মূল্য পরিশোধ)
        </h2>
        <p>
          আমরা সমগ্র বাংলাদেশে ১০০% ক্যাশ অন ডেলিভারি সুবিধা প্রদান করি। পার্সেল হাতে পেয়ে গুণগত মান দেখে ডেলিভারিম্যানের কাছে সরাসরি মূল্য পরিশোধ করুন।
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          ২. ডিজিটাল পেমেন্ট সুবিধা
        </h2>
        <p>
          আপনি চাইলে বিকাশ (bKash), নগদ (Nagad) বা রকেটের মাধ্যমেও অর্ডার কনফার্মেশনের পর বা ডেলিভারির সময় মূল্য পরিশোধ করতে পারবেন।
        </p>
      </div>
    </div>
  );
}
