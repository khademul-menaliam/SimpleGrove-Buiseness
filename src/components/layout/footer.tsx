import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { footerNavigation } from "@/config/navigation";

export function Footer() {
  return (
    <footer className="w-full bg-primary text-on-primary pt-12 pb-8 border-t border-primary-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Brand Info */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative h-10 w-36 overflow-hidden rounded-md flex items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={siteConfig.logo.src}
                  alt={siteConfig.logo.alt}
                  className="h-9 w-auto max-w-full object-contain brightness-0 invert"
                />
              </div>
            </Link>
            <p className="font-body-sm text-sm text-on-primary-container leading-relaxed">
              {siteConfig.descriptionBn}
            </p>
            <div className="flex items-center gap-2 text-bamboo-tan text-xs font-medium">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span>শতভাগ প্রাকৃতিক পাহাড়ি তল্লা বাঁশ ও লোকজ কারিগর মর্যাদা</span>
            </div>
          </div>

          {/* Col 2: Categories */}
          <div className="flex flex-col gap-3">
            <h3 className="font-headline-md text-lg font-semibold tracking-tight text-on-primary mb-1">
              প্রোডাক্ট ক্যাটাগরি
            </h3>
            <nav className="flex flex-col gap-2">
              {footerNavigation.categories.map((cat, idx) => (
                <Link
                  key={idx}
                  href={cat.href}
                  className="text-sm text-on-primary-container hover:text-on-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[14px] text-bamboo-tan">chevron_right</span>
                  <span>{cat.titleBn}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Col 3: Customer Service & Policies */}
          <div className="flex flex-col gap-3">
            <h3 className="font-headline-md text-lg font-semibold tracking-tight text-on-primary mb-1">
              গ্রাহক সেবা ও নীতি
            </h3>
            <nav className="flex flex-col gap-2">
              {footerNavigation.customerService.map((item, idx) => (
                <Link
                  key={idx}
                  href={item.href}
                  className="text-sm text-on-primary-container hover:text-on-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[14px] text-bamboo-tan">chevron_right</span>
                  <span>{item.titleBn}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Col 4: Contact & Social */}
          <div className="flex flex-col gap-3">
            <h3 className="font-headline-md text-lg font-semibold tracking-tight text-on-primary mb-1">
              যোগাযোগ ও ঠিকানা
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
                <a href={`tel:${siteConfig.hotline}`} className="hover:underline">
                  হটলাইন: {siteConfig.hotlineDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-bamboo-tan shrink-0">
                  mail
                </span>
                <a href={`mailto:${siteConfig.email}`} className="hover:underline">
                  {siteConfig.email}
                </a>
              </p>
            </div>

            {/* Social Icons */}
            <div className="mt-2">
              <p className="font-label-sm text-xs text-on-primary uppercase tracking-wider mb-2">
                সোশ্যাল মিডিয়ায় যুক্ত থাকুন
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
          </div>
        </div>

        {/* Payment Partner Trust Badges */}
        <div className="pt-6 pb-6 border-t border-primary-container/80 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-on-primary-container">
            <span>নিরাপদ পেমেন্ট পার্টনারস:</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs">
              bKash
            </span>
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs">
              Nagad
            </span>
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs">
              Rocket
            </span>
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs">
              Cash On Delivery
            </span>
            <span className="px-3 py-1 rounded bg-surface-cream text-primary font-bold text-xs">
              Visa / Mastercard
            </span>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-xs text-on-primary-container/80 border-t border-primary-container/40 pt-6">
          <p>
            © {new Date().getFullYear()} {siteConfig.name} ({siteConfig.url.replace(/^https?:\/\//, "")}). সর্বস্বত্ব সংরক্ষিত। গ্রামীণ ঐতিহ্যের টেকসই হস্তশিল্প।
          </p>
        </div>
      </div>
    </footer>
  );
}
