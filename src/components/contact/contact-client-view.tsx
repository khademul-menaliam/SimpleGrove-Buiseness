"use client";

import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { CustomOrderForm } from "@/components/contact/custom-order-form";
import { useLanguage } from "@/context/language-context";
import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";

interface ContactClientViewProps {
  cms?: FullCmsData;
}

export function ContactClientView({ cms = defaultCmsData }: ContactClientViewProps) {
  const { isEn } = useLanguage();
  const contact = cms.contactPage || defaultCmsData.contactPage;
  const site = cms.siteSettings || defaultCmsData.siteSettings;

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
                  {isEn ? contact.badge.en : contact.badge.bn}
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl sm:text-4xl font-bold text-primary tracking-tight leading-tight">
                {isEn ? contact.title.en : contact.title.bn}
              </h1>
              <p className="font-body-lg text-sm sm:text-base text-on-surface-variant mt-3 max-w-3xl leading-relaxed">
                {isEn ? contact.subtitle.en : contact.subtitle.bn}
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
                    {isEn ? contact.responseTime.en : contact.responseTime.bn}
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
                {isEn ? (contact.hotlineBadge?.en || "Hotline Support") : (contact.hotlineBadge?.bn || "হটলাইন সাপোর্ট")}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {isEn ? (contact.hotlineTitle?.en || "Call Directly") : (contact.hotlineTitle?.bn || "সরাসরি কল করুন")}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isEn ? (contact.hotlineSubtitle?.en || "") : (contact.hotlineSubtitle?.bn || "")}
              </p>
            </div>
            <div className="pt-2 bg-surface-container-low p-3 rounded-xl border border-border-warm/50">
              <a
                href={`tel:${site.hotline || siteConfig.hotline}`}
                className="font-headline-sm text-sm font-bold text-primary block hover:underline"
              >
                {site.hotline || siteConfig.hotline}
              </a>
              <p className="text-[11px] text-muted-olive">
                {isEn ? (contact.hotlineHours?.en || "9:00 AM - 10:00 PM (Daily)") : (contact.hotlineHours?.bn || "সকাল ৯টা - রাত ১০টা (প্রতিদিন)")}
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
                {isEn ? (contact.whatsappBadge?.en || "Instant Assistance") : (contact.whatsappBadge?.bn || "তাৎক্ষণিক সহায়তা")}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {isEn ? (contact.whatsappTitle?.en || "WhatsApp Chat") : (contact.whatsappTitle?.bn || "হোয়াটসঅ্যাপ চ্যাট")}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isEn ? (contact.whatsappSubtitle?.en || "") : (contact.whatsappSubtitle?.bn || "")}
              </p>
            </div>
            <a
              href={`https://wa.me/${site.whatsappNumber || siteConfig.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-[#25D366] text-white text-xs font-semibold hover:bg-[#20ba59] transition-colors shadow-sm"
            >
              <span>{isEn ? (contact.whatsappButtonText?.en || "Chat on WhatsApp") : (contact.whatsappButtonText?.bn || "হোয়াটসঅ্যাপে চ্যাট করুন")}</span>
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
                {isEn ? (contact.addressBadge?.en || "Office & Dispatch") : (contact.addressBadge?.bn || "প্রধান কেন্দ্র")}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {isEn ? (contact.addressTitle?.en || "Office & Warehouse") : (contact.addressTitle?.bn || "অফিস ও ওয়্যারহাউজ")}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isEn ? (site.address?.en || siteConfig.address.formatted) : (site.address?.bn || siteConfig.address.formattedBn)}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-container-low flex items-center gap-1.5 text-muted-olive text-[11px] border border-border-warm/50">
              <span className="material-symbols-outlined text-[16px] text-secondary">
                location_on
              </span>
              <span>{isEn ? (contact.addressLocationTag?.en || "Dhaka, Bangladesh") : (contact.addressLocationTag?.bn || "ঢাকা, বাংলাদেশ")}</span>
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
                {isEn ? (contact.emailBadge?.en || "Email Support") : (contact.emailBadge?.bn || "ইমেইল যোগাযোগ")}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {isEn ? (contact.emailTitle?.en || "Send an Email") : (contact.emailTitle?.bn || "ইমেইলে লিখুন")}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isEn ? (contact.emailSubtitle?.en || "") : (contact.emailSubtitle?.bn || "")}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-container-low truncate border border-border-warm/50">
              <a
                href={`mailto:${site.email || siteConfig.email}`}
                className="text-xs text-primary font-semibold hover:underline block truncate"
              >
                {site.email || siteConfig.email}
              </a>
              <span className="text-[11px] text-muted-olive block truncate">
                {isEn ? (contact.emailTag?.en || site.salesEmail || siteConfig.salesEmail) : (contact.emailTag?.bn || site.salesEmail || siteConfig.salesEmail)}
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

          {/* FAQ & Support Details (from CMS) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-sm space-y-4">
              <h3 className="font-headline-sm text-base font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-bamboo-tan">
                  help
                </span>
                <span>{isEn ? contact.faqsTitle.en : contact.faqsTitle.bn}</span>
              </h3>

              <div className="space-y-3 text-xs sm:text-sm divide-y divide-border-warm">
                {contact.faqs && contact.faqs.map((faq, fIdx) => (
                  <div key={faq.id || fIdx} className="pt-2 first:pt-0">
                    <h4 className="font-semibold text-primary mb-1">
                      {isEn ? faq.question.en : faq.question.bn}
                    </h4>
                    <p className="text-muted-olive leading-relaxed">
                      {isEn ? faq.answer.en : faq.answer.bn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
