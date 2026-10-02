"use client";

import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { CustomOrderForm } from "@/components/contact/custom-order-form";
import { useLanguage } from "@/context/language-context";

export default function ContactPage() {
  const { isEn } = useLanguage();

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Organic Decorative Atmosphere & Header */}
      <div className="relative w-full overflow-hidden bg-surface-subtle border-b border-border-warm/60">
        <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-bamboo-tan/10 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-20 w-80 h-80 rounded-full bg-success-leaf/5 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
          <nav className="flex items-center gap-2 text-muted-olive text-xs sm:text-sm mb-4">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">home</span>
              <span>{isEn ? "Home" : "হোম"}</span>
            </Link>
            <span className="opacity-40">/</span>
            <span className="text-primary font-semibold">
              {isEn ? "Contact & Support" : "যোগাযোগ ও সহায়তা"}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-success-leaf text-xs font-semibold uppercase tracking-wider mb-3 shadow-sm border border-border-warm">
                <span className="material-symbols-outlined text-[15px]">verified</span>
                <span>
                  {isEn
                    ? "Safe, Verified & Premium Everyday Essentials"
                    : "১০০% নিরাপদ ও পরীক্ষিত লাইফস্টাইল পণ্য"}
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl sm:text-4xl font-bold text-primary tracking-tight leading-tight">
                {isEn ? (
                  <>Get in Touch with Our <span className="italic font-display-lg text-secondary">Customer Care</span> Team</>
                ) : (
                  <>আমাদের সাথে যোগাযোগ করুন এবং <span className="italic font-display-lg text-secondary">সরাসরি সহায়তা</span> গ্রহণ করুন</>
                )}
              </h1>
              <p className="font-body-lg text-sm sm:text-base text-on-surface-variant mt-3 max-w-3xl leading-relaxed">
                {isEn
                  ? "Have questions about our baby feeding gear, water bottles, or orders? We are here to assist you through hotline, WhatsApp chat, and direct email."
                  : "আমাদের বেবি ফিডিং পণ্য, ওয়াটার বোতল কিংবা অর্ডার সংক্রান্ত যেকোনো তথ্যের জন্য আমাদের হটলাইন, হোয়াটসঅ্যাপ চ্যাট এবং ইমেইলে সরাসরি যোগাযোগ করুন।"}
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
              <div className="bg-surface-card p-4 rounded-xl border border-border-warm shadow-sm flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-secondary shrink-0">
                  <span className="material-symbols-outlined text-[26px]">
                    schedule
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted-olive uppercase font-medium">
                    {isEn ? "Response Time" : "সরাসরি রেসপন্স টাইম"}
                  </p>
                  <p className="font-headline-sm text-sm sm:text-base font-bold text-primary">
                    {isEn ? "Within 1 - 2 Hours" : "১-২ ঘণ্টার মধ্যে রেসপন্স"}
                  </p>
                </div>
              </div>

              <div className="bg-primary text-on-primary p-4 rounded-xl shadow-md flex items-center justify-between border border-primary-container">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-bamboo-tan text-[24px]">
                    local_shipping
                  </span>
                  <span className="font-semibold text-xs sm:text-sm">
                    {isEn ? "Nationwide Cash on Delivery" : "সারাদেশে ক্যাশ অন ডেলিভারি"}
                  </span>
                </div>
                <span className="text-xs text-on-primary-container">
                  {isEn ? "64 Districts" : "৬৪ জেলায়"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Direct Contact Cards Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-20 w-full mb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Direct Hotline */}
          <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 rounded-xl bg-surface-subtle text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[22px]">
                  phone_in_talk
                </span>
              </div>
              <span className="text-[11px] text-muted-olive uppercase tracking-wider block mb-1">
                {isEn ? "Hotline Support" : "হটলাইন সাপোর্ট"}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {isEn ? "Call Directly" : "সরাসরি কল করুন"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isEn
                  ? "Speak directly with our customer support for inquiries or order confirmations."
                  : "যেকোনো জিজ্ঞাসা বা দ্রুত অর্ডারের জন্য সরাসরি আমাদের কল সেন্টারে কথা বলুন।"}
              </p>
            </div>
            <div className="pt-2 bg-surface-container-low p-3 rounded-xl border border-border-warm/50">
              <a
                href={`tel:${siteConfig.hotline}`}
                className="font-headline-sm text-sm font-bold text-primary block hover:underline"
              >
                {isEn ? siteConfig.hotline : siteConfig.hotlineDisplay}
              </a>
              <p className="text-[11px] text-muted-olive">
                {isEn ? "9:00 AM - 10:00 PM (Daily)" : "সকাল ৯টা - রাত ১০টা"}
              </p>
            </div>
          </div>

          {/* Card 2: WhatsApp Chat */}
          <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#25D366]/15 text-[#128C7E] group-hover:bg-[#25D366] group-hover:text-white transition-colors flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[22px]">chat</span>
              </div>
              <span className="text-[11px] text-muted-olive uppercase tracking-wider block mb-1">
                {isEn ? "Instant Assistance" : "তাৎক্ষণিক সহায়তা"}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {isEn ? "WhatsApp Chat" : "হোয়াটসঅ্যাপ চ্যাট"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isEn
                  ? "Chat with us directly on WhatsApp for product details, photos, and tracking."
                  : "পণ্য বিবরণী, ছবি কিংবা অর্ডার ট্র্যাকিংয়ের জন্য হোয়াটসঅ্যাপে কথা বলুন।"}
              </p>
            </div>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-[#25D366] text-white text-xs font-semibold hover:bg-[#20ba59] transition-colors shadow-sm"
            >
              <span>{isEn ? "Chat on WhatsApp" : "হোয়াটসঅ্যাপে চ্যাট করুন"}</span>
              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </a>
          </div>

          {/* Card 3: Head Office & Distribution */}
          <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 rounded-xl bg-surface-subtle text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[22px]">
                  storefront
                </span>
              </div>
              <span className="text-[11px] text-muted-olive uppercase tracking-wider block mb-1">
                {isEn ? "Office & Dispatch" : "প্রধান কেন্দ্র"}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {isEn ? "Office & Warehouse" : "অফিস ও ওয়্যারহাউজ"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {siteConfig.address.formatted}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-container-low flex items-center gap-1.5 text-muted-olive text-[11px] border border-border-warm/50">
              <span className="material-symbols-outlined text-[16px] text-secondary">
                location_on
              </span>
              <span>{isEn ? "Dhaka, Bangladesh" : "ঢাকা, বাংলাদেশ"}</span>
            </div>
          </div>

          {/* Card 4: Corporate Email */}
          <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 rounded-xl bg-surface-subtle text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[22px]">
                  mark_email_read
                </span>
              </div>
              <span className="text-[11px] text-muted-olive uppercase tracking-wider block mb-1">
                {isEn ? "Email Support" : "ইমেইল যোগাযোগ"}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {isEn ? "Send an Email" : "ইমেইলে লিখুন"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isEn
                  ? "For business collaborations, bulk queries, or customer support:"
                  : "কর্পোরেট গিফট প্রপোজাল এবং বাল্ক অর্ডার কোটেশনের জন্য লিখুন।"}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-container-low truncate border border-border-warm/50">
              <a
                href={`mailto:${siteConfig.email}`}
                className="text-xs text-primary font-semibold hover:underline block truncate"
              >
                {siteConfig.email}
              </a>
              <span className="text-[11px] text-muted-olive block truncate">
                {siteConfig.salesEmail}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Working Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Custom Order Request Form */}
          <div className="lg:col-span-8">
            <CustomOrderForm />
          </div>

          {/* FAQ & Support Details */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-sm space-y-4">
              <h3 className="font-headline-sm text-base font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-bamboo-tan">
                  help
                </span>
                <span>{isEn ? "Frequently Asked Questions" : "সাধারণ প্রশ্নোত্তর"}</span>
              </h3>

              <div className="space-y-3 text-xs sm:text-sm divide-y divide-border-warm">
                <div className="pt-2 first:pt-0">
                  <h4 className="font-semibold text-primary mb-1">
                    {isEn
                      ? "How long does delivery take?"
                      : "ডেলিভারি হতে কতদিন সময় লাগে?"}
                  </h4>
                  <p className="text-muted-olive leading-relaxed">
                    {isEn
                      ? "Inside Dhaka: 24 to 48 hours. Outside Dhaka: 2 to 4 working days."
                      : "ঢাকার ভেতরে ২৪ থেকে ৪৮ ঘণ্টার মধ্যে এবং ঢাকার বাইরে ২ থেকে ৪ কর্মদিবসে পণ্য পৌঁছে দেওয়া হয়।"}
                  </p>
                </div>

                <div className="pt-3">
                  <h4 className="font-semibold text-primary mb-1">
                    {isEn
                      ? "Can I inspect the parcel on delivery?"
                      : "ডেলিভারির সময় পণ্য দেখে নেওয়া যাবে কি?"}
                  </h4>
                  <p className="text-muted-olive leading-relaxed">
                    {isEn
                      ? "Yes, you can check the item in front of the delivery partner before making payment."
                      : "হ্যাঁ, ক্যাশ অন ডেলিভারিতে পার্সেল হাতে পেয়ে ডেলিভারিম্যানের সামনে গুণমান চেক করে মূল্য পরিশোধ করতে পারবেন।"}
                  </p>
                </div>

                <div className="pt-3">
                  <h4 className="font-semibold text-primary mb-1">
                    {isEn
                      ? "Are the baby feeding products food-grade safe?"
                      : "বেবি ফিডিং পণ্যগুলো কি ফুড-গ্রেড ও নিরাপদ?"}
                  </h4>
                  <p className="text-muted-olive leading-relaxed">
                    {isEn
                      ? "100% yes. All our baby feeding sets and bottles are BPA-free, toxin-free, and tested for high-temperature sterilization."
                      : "শতভাগ নিরাপদ। আমাদের সকল বেবি প্রোডাক্ট বিপিএ-মুক্ত, নন-টক্সিক এবং ফুটন্ত পানিতে স্টেরিলাইজেশনের উপযোগী।"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
