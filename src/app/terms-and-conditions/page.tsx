import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "ব্যবহারের নিয়মাবলী (Terms & Conditions)",
  description: `${siteConfig.name} এর ই-কমার্স সেবা ব্যবহারের শর্তাবলী ও নিয়মাবলী।`,
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <nav className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span>হোম</span>
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">ব্যবহারের নিয়মাবলী</span>
      </nav>

      <div className="bg-surface-card rounded-2xl p-6 sm:p-10 border border-border-warm shadow-sm space-y-6 text-on-surface-variant text-sm sm:text-base leading-relaxed">
        <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary">
          ব্যবহারের নিয়মাবলী (Terms & Conditions)
        </h1>

        <p>
          <strong>{siteConfig.name}</strong> ওয়েবসাইটে আপনাকে স্বাগতম। এই সাইটটি ব্রাউজ বা এখান থেকে কেনাকাটা করার মাধ্যমে আপনি আমাদের নিয়ম ও শর্তাবলীতে সম্মতি জ্ঞাপন করছেন।
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          ১. হস্তশিল্পের স্বাভাবিক বৈশিষ্ট্য
        </h2>
        <p>
          যেহেতু আমাদের প্রতিটি পণ্য প্রাকৃতিক বাঁশ ও বেত দিয়ে গ্রামীণ কারিগরদের হাতে তৈরি, তাই সামান্য বুনন বা প্রাকৃতিক কাঠের রঙের বৈচিত্র্য থাকতে পারে যা প্রতিটি হস্তশিল্পকে অনন্য করে তোলে।
        </p>

        <h2 className="font-headline-sm text-lg font-bold text-primary pt-2">
          ২. মূল্য ও স্টক
        </h2>
        <p>
          ওয়েবসাইটে প্রদর্শিত সকল পণ্যের মূল্য বাংলাদেশী টাকায় (BDT) নির্ধারিত। কোনো পণ্যের স্টক ফুরিয়ে গেলে আমাদের টিম যোগাযোগ করে বিকল্প পরামর্শ বা স্টক আসার সম্ভাব্য সময় জানাবে।
        </p>
      </div>
    </div>
  );
}
