import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { CustomOrderForm } from "@/components/contact/custom-order-form";

export const metadata: Metadata = {
  title: "যোগাযোগ ও কাস্টম অর্ডার | হস্তশিল্প কোটেশন রিকোয়েস্ট",
  description:
    "আপনার বাসা, রেস্তোরাঁ বা রিসোর্টের জন্য কাস্টম ডিজাইনে বাঁশের ল্যাম্পশেড বা হোম ডেকর তৈরি করুন। সরাসরি যোগাযোগ ও ফ্রি কোটেশন পান।",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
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
              <span>হোম</span>
            </Link>
            <span className="opacity-40">/</span>
            <span className="text-primary font-semibold">যোগাযোগ ও কাস্টম অর্ডার</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-success-leaf text-xs font-semibold uppercase tracking-wider mb-3 shadow-sm border border-border-warm">
                <span className="material-symbols-outlined text-[15px]">eco</span>
                <span>১০০% পরিবেশবান্ধব স্থানীয় বাঁশ ও বেত কারুশিল্প</span>
              </div>
              <h1 className="font-headline-lg text-2xl sm:text-4xl font-bold text-primary tracking-tight leading-tight">
                আমাদের সাথে যোগাযোগ করুন এবং{" "}
                <span className="italic font-display-lg text-secondary">
                  কাস্টম অর্ডারের
                </span>{" "}
                আবেদন জানান
              </h1>
              <p className="font-body-lg text-sm sm:text-base text-on-surface-variant mt-3 max-w-3xl leading-relaxed">
                আপনার বাসা, রেস্তোরাঁ, রিসোর্ট বা অফিসের জন্য যেকোনো সাইজ ও পছন্দের নান্দনিক ডিজাইনে বাঁশের কারুশিল্প তৈরি করতে আমরা প্রস্তুত। যশোরের ঐতিহ্যবাহী দক্ষ কারিগরদের নিপুণ হাতের ছোঁয়ায় আপনার স্বপ্ন বাস্তবে রূপ দিন।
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
                    সরাসরি রেসপন্স টাইম
                  </p>
                  <p className="font-headline-sm text-sm sm:text-base font-bold text-primary">
                    ২৪ ঘণ্টার মধ্যে কোটেশন
                  </p>
                </div>
              </div>

              <div className="bg-primary text-on-primary p-4 rounded-xl shadow-md flex items-center justify-between border border-primary-container">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-bamboo-tan text-[24px]">
                    verified
                  </span>
                  <span className="font-semibold text-xs sm:text-sm">
                    ৫০+ বাণিজ্যিক প্রকল্প সম্পন্ন
                  </span>
                </div>
                <span className="text-xs text-on-primary-container">বাংলাদেশজুড়ে</span>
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
                হটলাইন সাপোর্ট
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                সরাসরি কল করুন
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                যেকোনো জিজ্ঞাসা বা দ্রুত অর্ডারের জন্য সরাসরি আমাদের কল সেন্টারে কথা বলুন।
              </p>
            </div>
            <div className="pt-2 bg-surface-container-low p-3 rounded-xl border border-border-warm/50">
              <a
                href={`tel:${siteConfig.hotline}`}
                className="font-headline-sm text-sm font-bold text-primary block hover:underline"
              >
                {siteConfig.hotlineDisplay}
              </a>
              <p className="text-[11px] text-muted-olive">সকাল ৯টা - রাত ১০টা</p>
            </div>
          </div>

          {/* Card 2: WhatsApp Chat */}
          <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 rounded-xl bg-success-leaf/10 text-success-leaf group-hover:bg-success-leaf group-hover:text-on-primary transition-colors flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[22px]">chat</span>
              </div>
              <span className="text-[11px] text-muted-olive uppercase tracking-wider block mb-1">
                তাৎক্ষণিক সহায়তা
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                হোয়াটসঅ্যাপ চ্যাট
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                আপনার কাঙ্ক্ষিত ডিজাইনের ছবি বা ড্রয়িং সরাসরি পাঠিয়ে আলোচনা শুরু করুন।
              </p>
            </div>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-success-leaf text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors shadow-sm"
            >
              <span>ছবি ও সাইজ পাঠান</span>
              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </a>
          </div>

          {/* Card 3: Workshop & Showroom */}
          <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 rounded-xl bg-surface-subtle text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[22px]">
                  storefront
                </span>
              </div>
              <span className="text-[11px] text-muted-olive uppercase tracking-wider block mb-1">
                প্রধান কেন্দ্র
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                ওয়ার্কশপ ও শোরুম
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {siteConfig.address.formatted}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-container-low flex items-center gap-1.5 text-muted-olive text-[11px] border border-border-warm/50">
              <span className="material-symbols-outlined text-[16px] text-secondary">
                location_on
              </span>
              <span>সরাসরি পরিদর্শন সময়: শনি-বৃহস্পতি</span>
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
                প্রাতিষ্ঠানিক ইমেইল
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                ইমেইল যোগাযোগ
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                কর্পোরেট গিফট প্রপোজাল এবং বাল্ক অর্ডার কোটেশনের জন্য লিখুন।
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

          {/* FAQ & Why Custom with Us */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-sm space-y-4">
              <h3 className="font-headline-sm text-base font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-bamboo-tan">
                  help
                </span>
                <span>কাস্টম অর্ডারের প্রশ্নোত্তর</span>
              </h3>

              <div className="space-y-3 text-xs sm:text-sm divide-y divide-border-warm">
                <div className="pt-2 first:pt-0">
                  <h4 className="font-semibold text-primary mb-1">
                    কাস্টম অর্ডার তৈরি হতে কতদিন সময় লাগে?
                  </h4>
                  <p className="text-muted-olive leading-relaxed">
                    ডিজাইনের জটিলতা ও পরিমাণের ওপর ভিত্তি করে সাধারণত ৩ থেকে ৭ কর্মদিবস সময় প্রয়োজন হয়।
                  </p>
                </div>

                <div className="pt-3">
                  <h4 className="font-semibold text-primary mb-1">
                    রেস্তোরাঁ বা রিসোর্টের জন্য বাল্ক অর্ডার করা যাবে কি?
                  </h4>
                  <p className="text-muted-olive leading-relaxed">
                    হ্যাঁ, আমরা বাংলাদেশের অসংখ্য শীর্ষস্থানীয় ক্যাফে, রেস্তোরাঁ ও রিসোর্টের জন্য শত শত পিস কাস্টম লাইটিং ও আসবাব সরবরাহ করেছি।
                  </p>
                </div>

                <div className="pt-3">
                  <h4 className="font-semibold text-primary mb-1">
                    পেমেন্ট কীভাবে করতে হবে?
                  </h4>
                  <p className="text-muted-olive leading-relaxed">
                    রেগুলার অর্ডারের মতো কাস্টম ডিজাইনেও প্রাথমিক নিশ্চিতকরণের পর ক্যাশ অন ডেলিভারি বা বিকাশ/নগদে পরিশোধের সুবিধা রয়েছে।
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
