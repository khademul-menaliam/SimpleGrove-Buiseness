"use client";

import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { CustomOrderForm } from "@/components/contact/custom-order-form";
import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";

interface ContactClientViewProps {
  cms?: FullCmsData;
}

export function ContactClientView({ cms = defaultCmsData }: ContactClientViewProps) {
  const contact = cms.contactPage || defaultCmsData.contactPage;
  const site = cms.siteSettings || defaultCmsData.siteSettings;

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Atmosphere & Header */}
      <div className="relative w-full overflow-hidden bg-surface-subtle border-b border-border-warm/60">
        <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-bamboo-tan/10 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-20 w-80 h-80 rounded-full bg-success-leaf/5 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
          <nav className="flex items-center gap-2 text-muted-olive text-xs sm:text-sm mb-4">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">home</span>
              <span>Home</span>
            </Link>
            <span className="opacity-40">/</span>
            <span className="text-primary font-semibold">
              Contact & Support
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-success-leaf text-xs font-semibold uppercase tracking-wider mb-3 shadow-sm border border-border-warm">
                <span className="material-symbols-outlined text-[15px]">verified</span>
                <span>
                  {contact.badge.en}
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl sm:text-4xl font-bold text-primary tracking-tight leading-tight">
                {contact.title.en}
              </h1>
              <p className="font-body-lg text-sm sm:text-base text-on-surface-variant mt-3 max-w-3xl leading-relaxed">
                {contact.subtitle.en}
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
                    Response Time
                  </p>
                  <p className="font-headline-sm text-sm sm:text-base font-bold text-primary">
                    {contact.responseTime.en}
                  </p>
                </div>
              </div>

              <div className="bg-primary text-on-primary p-4 rounded-xl shadow-md flex items-center justify-between border border-primary-container">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-bamboo-tan text-[24px]">
                    local_shipping
                  </span>
                  <span className="font-semibold text-xs sm:text-sm">
                    Nationwide Cash on Delivery
                  </span>
                </div>
                <span className="text-xs text-on-primary-container">
                  64 Districts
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
                {contact.hotlineBadge?.en || "Hotline Support"}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {contact.hotlineTitle?.en || "Call Directly"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {contact.hotlineSubtitle?.en || ""}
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
                {contact.hotlineHours?.en || "9:00 AM - 10:00 PM (Daily)"}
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
                {contact.whatsappBadge?.en || "Instant Assistance"}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {contact.whatsappTitle?.en || "WhatsApp Chat"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {contact.whatsappSubtitle?.en || ""}
              </p>
            </div>
            <a
              href={`https://wa.me/${site.whatsappNumber || siteConfig.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-[#25D366] text-white text-xs font-semibold hover:bg-[#20ba59] transition-colors shadow-sm"
            >
              <span>{contact.whatsappButtonText?.en || "Chat on WhatsApp"}</span>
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
                {contact.addressBadge?.en || "Office & Dispatch"}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {contact.addressTitle?.en || "Office & Warehouse"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {site.address?.en || siteConfig.address.formatted}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-container-low flex items-center gap-1.5 text-muted-olive text-[11px] border border-border-warm/50">
              <span className="material-symbols-outlined text-[16px] text-secondary">
                location_on
              </span>
              <span>{contact.addressLocationTag?.en || "Dhaka, Bangladesh"}</span>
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
                {contact.emailBadge?.en || "Email Support"}
              </span>
              <h2 className="font-headline-sm text-base font-bold text-primary mb-1">
                {contact.emailTitle?.en || "Send an Email"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {contact.emailSubtitle?.en || ""}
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
                {contact.emailTag?.en || site.salesEmail || siteConfig.salesEmail}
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
                <span>{contact.faqsTitle.en}</span>
              </h3>

              <div className="space-y-3 text-xs sm:text-sm divide-y divide-border-warm">
                {contact.faqs && contact.faqs.map((faq, fIdx) => (
                  <div key={faq.id || fIdx} className="pt-2 first:pt-0">
                    <h4 className="font-semibold text-primary mb-1">
                      {faq.question.en}
                    </h4>
                    <p className="text-muted-olive leading-relaxed">
                      {faq.answer.en}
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

