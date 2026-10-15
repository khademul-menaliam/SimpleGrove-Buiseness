"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { footerNavigation } from "@/config/navigation";
import { useLanguage } from "@/context/language-context";

export function Footer() {
  const { isEn } = useLanguage();

  return (
    <footer className="w-full bg-primary text-on-primary pt-14 pb-8 border-t border-primary-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 mb-12">
          {/* Col 1: Brand Info (4 cols on lg) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <Link
              href="/"
              className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-bamboo-tan rounded-lg w-fit"
              aria-label={`${siteConfig.name} Home`}
            >
              <div className="relative h-12 w-48 flex items-center">
                <Image
                  src={siteConfig.footerLogo.src}
                  alt={siteConfig.footerLogo.alt}
                  width={siteConfig.footerLogo.width}
                  height={siteConfig.footerLogo.height}
                  className="h-10 w-auto max-w-full object-contain"
                />
              </div>
            </Link>

            <p className="font-body-sm text-sm text-on-primary-container leading-relaxed">
              {isEn ? siteConfig.description : siteConfig.descriptionBn}
            </p>

            <div className="flex items-center gap-2 text-bamboo-tan text-xs font-medium pt-1">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span>
                {isEn
                  ? "100% Safe Food-Grade Materials & Quality Guarantee"
                  : "শতভাগ নিরাপদ ফুড-গ্রেড উপকরণ ও নির্ভরযোগ্য কোয়ালিটি নিশ্চয়তা"}
              </span>
            </div>
          </div>

          {/* Col 2: Categories (3 cols on lg) */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h3 className="font-headline-md text-base sm:text-lg font-semibold tracking-tight text-on-primary mb-1">
              {isEn ? "Product Categories" : "প্রোডাক্ট ক্যাটাগরি"}
            </h3>
            <nav aria-label="Footer Categories" className="flex flex-col gap-2">
              {footerNavigation.categories.map((cat, idx) => (
                <Link
                  key={idx}
                  href={cat.href}
                  className="text-sm text-on-primary-container hover:text-on-primary transition-colors flex items-center gap-1.5 focus:outline-none focus:underline"
                >
                  <span className="material-symbols-outlined text-[14px] text-bamboo-tan">chevron_right</span>
                  <span>{isEn ? cat.title : cat.titleBn}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Col 3: Customer Service & Policies (2 cols on lg) */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <h3 className="font-headline-md text-base sm:text-lg font-semibold tracking-tight text-on-primary mb-1">
              {isEn ? "Customer Support" : "গ্রাহক সেবা ও নীতি"}
            </h3>
            <nav aria-label="Customer Service & Policies" className="flex flex-col gap-2">
              {footerNavigation.customerService.map((item, idx) => (
                <Link
                  key={idx}
                  href={item.href}
                  className="text-sm text-on-primary-container hover:text-on-primary transition-colors flex items-center gap-1.5 focus:outline-none focus:underline"
                >
                  <span className="material-symbols-outlined text-[14px] text-bamboo-tan">chevron_right</span>
                  <span>{isEn ? item.title : item.titleBn}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Col 4: Verified Contact & Social (3 cols on lg) */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h3 className="font-headline-md text-base sm:text-lg font-semibold tracking-tight text-on-primary mb-1">
              {isEn ? "Contact & Address" : "যোগাযোগ ও ঠিকানা"}
            </h3>
            <div className="flex flex-col gap-2.5 text-sm text-on-primary-container">
              <p className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-bamboo-tan shrink-0 mt-0.5">
                  location_on
                </span>
                <span>{siteConfig.address.formatted}</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-bamboo-tan shrink-0">
                  call
                </span>
                <a
                  href={`tel:${siteConfig.hotline}`}
                  className="hover:underline focus:outline-none focus:ring-1 focus:ring-bamboo-tan rounded"
                  aria-label={`Call hotline ${siteConfig.hotlineDisplay}`}
                >
                  {isEn ? `Hotline: ${siteConfig.hotline}` : `হটলাইন: ${siteConfig.hotlineDisplay}`}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-bamboo-tan shrink-0">
                  chat
                </span>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline focus:outline-none focus:ring-1 focus:ring-bamboo-tan rounded"
                  aria-label="WhatsApp chat link"
                >
                  WhatsApp: {siteConfig.hotline}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-bamboo-tan shrink-0">
                  mail
                </span>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="hover:underline focus:outline-none focus:ring-1 focus:ring-bamboo-tan rounded"
                  aria-label={`Send email to ${siteConfig.email}`}
                >
                  {siteConfig.email}
                </a>
              </p>
            </div>

            {/* Social Icons */}
            {(siteConfig.social.facebook ||
              siteConfig.social.instagram ||
              siteConfig.social.youtube ||
              siteConfig.social.tiktok) && (
              <div className="mt-2">
                <p className="font-label-sm text-xs text-on-primary uppercase tracking-wider mb-2">
                  {isEn ? "Stay Connected" : "সোশ্যাল মিডিয়ায় যুক্ত থাকুন"}
                </p>
                <div className="flex items-center gap-2">
                  {siteConfig.social.facebook && (
                    <a
                      href={siteConfig.social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center text-on-primary hover:bg-success-leaf transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">public</span>
                    </a>
                  )}
                  {siteConfig.social.instagram && (
                    <a
                      href={siteConfig.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center text-on-primary hover:bg-success-leaf transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                    </a>
                  )}
                  {siteConfig.social.youtube && (
                    <a
                      href={siteConfig.social.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                      className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center text-on-primary hover:bg-success-leaf transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">smart_display</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Payment Partner Trust Badges */}
        <div className="pt-6 pb-6 border-t border-primary-container/80 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-on-primary-container">
            <span>{isEn ? "Secure Payment Partners:" : "নিরাপদ পেমেন্ট পার্টনারস:"}</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs shadow-xs">
              bKash
            </span>
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs shadow-xs">
              Nagad
            </span>
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs shadow-xs">
              Rocket
            </span>
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs shadow-xs">
              Cash On Delivery
            </span>
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs shadow-xs">
              Visa / Mastercard
            </span>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-xs text-on-primary-container/80 border-t border-primary-container/40 pt-6">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}.{" "}
            {isEn
              ? "All rights reserved. Safe, trusted, and durable daily lifestyle essentials."
              : "সর্বস্বত্ব সংরক্ষিত। নিরাপদ ও নির্ভরযোগ্য দৈনন্দিন লাইফস্টাইল এসেনশিয়ালস।"}
          </p>
        </div>
      </div>
    </footer>
  );
}
