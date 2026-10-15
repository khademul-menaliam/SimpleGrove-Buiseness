"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { footerNavigation } from "@/config/navigation";
import { categories as defaultCategories } from "@/data/categories";
import { Category } from "@/types/category";

export function Footer() {
  const [categories, setCategories] = useState<Category[]>(() =>
    defaultCategories.filter((c) => c.showInFooter !== false)
  );
  const [siteSettings, setSiteSettings] = useState<{
    streetAddress?: string;
    city?: string;
    country?: string;
    address?: { en: string; bn: string };
    hotline?: string;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchFooterData() {
      try {
        const [catRes, cmsRes] = await Promise.all([
          fetch("/api/categories"),
          fetch("/api/cms"),
        ]);

        if (catRes.ok) {
          const catData = await catRes.json();
          if (catData.success && Array.isArray(catData.categories) && isMounted) {
            const footerCats = catData.categories.filter(
              (c: Category) => c.showInFooter !== false && (c.status === "active" || c.status === undefined)
            );
            if (footerCats.length > 0) {
              setCategories(footerCats);
            }
          }
        }

        if (cmsRes.ok) {
          const cmsData = await cmsRes.json();
          if (cmsData.success && cmsData.data?.siteSettings && isMounted) {
            setSiteSettings(cmsData.data.siteSettings);
          }
        }
      } catch {
        // Use default fallbacks
      }
    }
    fetchFooterData();
    return () => {
      isMounted = false;
    };
  }, []);

  const footerCategoryLinks =
    categories.length > 0
      ? categories.map((cat) => ({
          title: cat.name,
          href: `/shop?category=${cat.slug}`,
        }))
      : footerNavigation.categories;
  return (
    <footer className="w-full bg-primary text-on-primary pt-14 pb-8 border-t border-primary-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Responsive Grid:
            - Mobile (< md): Brand -> Categories -> Support -> Contact
            - Tablet & Desktop (>= md):
                Row 1: Brand Info (Left) + Contact & Address (Right)
                Row 2: Product Categories (Left) + Customer Support (Right)
        */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8 lg:gap-12 mb-8 md:mb-12">
          {/* Brand Info */}
          <div className="order-1 md:order-1 flex flex-col gap-3">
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

            <p className="font-body-sm text-sm text-on-primary-container leading-relaxed max-w-md">
              {siteConfig.description}
            </p>

            <div className="flex items-center gap-2 text-bamboo-tan text-xs font-medium pt-1">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span>100% Safe Food-Grade Materials & Quality Guarantee</span>
            </div>
          </div>

          {/* Contact & Address (Aligned with Brand Info on md/lg, 4th on mobile) */}
          <div className="order-4 md:order-2 w-fit md:w-auto flex flex-col gap-2.5 pt-4 md:pt-0 border-t border-primary-container/40 md:border-t-0">
            <h3 className="text-base sm:text-lg font-bold text-on-primary tracking-normal mb-0.5">
              Contact & Address
            </h3>
            <div className="flex flex-col items-start gap-2 text-sm text-on-primary-container">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 flex items-center justify-center shrink-0 text-bamboo-tan mt-0.5">
                  <span className="material-symbols-outlined text-[18px]">location_on</span>
                </span>
                <div className="flex flex-col leading-snug">
                  <span>{siteSettings?.streetAddress || `${siteConfig.address.street}, ${siteConfig.address.area}`}</span>
                  <span>{siteSettings?.city && siteSettings?.country ? `${siteSettings.city}, ${siteSettings.country}` : `${siteConfig.address.city}, ${siteConfig.address.country}`}</span>
                </div>
              </div>
              <p className="flex items-center gap-2.5">
                <span className="w-5 h-5 flex items-center justify-center shrink-0 text-bamboo-tan">
                  <span className="material-symbols-outlined text-[18px]">call</span>
                </span>
                <a
                  href={`tel:${siteSettings?.hotline || siteConfig.hotline}`}
                  className="w-fit hover:underline focus:outline-none focus:ring-1 focus:ring-bamboo-tan rounded"
                  aria-label={`Call hotline ${siteSettings?.hotline || siteConfig.hotlineDisplay}`}
                >
                  Hotline: {siteSettings?.hotline || siteConfig.hotline}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <span className="w-5 h-5 flex items-center justify-center shrink-0 text-bamboo-tan">
                  <svg className="w-[18px] h-[18px] fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </span>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit hover:underline focus:outline-none focus:ring-1 focus:ring-bamboo-tan rounded"
                  aria-label="WhatsApp chat link"
                >
                  WhatsApp: {siteConfig.hotline}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <span className="w-5 h-5 flex items-center justify-center shrink-0 text-bamboo-tan">
                  <span className="material-symbols-outlined text-[18px]">mail</span>
                </span>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="w-fit hover:underline focus:outline-none focus:ring-1 focus:ring-bamboo-tan rounded"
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
              <div className="mt-1">
                <p className="font-label-sm text-xs text-on-primary uppercase tracking-wider mb-1.5">
                  Stay Connected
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

          {/* Product Categories (Aligned with Customer Support on md/lg, 2nd on mobile) */}
          <div className="order-2 md:order-3 w-fit md:w-auto flex flex-col gap-2.5 pt-4 md:pt-0 border-t border-primary-container/40 md:border-t-0">
            <h3 className="text-base sm:text-lg font-bold text-on-primary tracking-normal mb-0.5">
              Product Categories
            </h3>
            <nav aria-label="Footer Categories" className="flex flex-col items-start gap-1.5">
              {footerCategoryLinks.map((cat, idx) => (
                <Link
                  key={idx}
                  href={cat.href}
                  className="w-fit inline-flex items-center gap-1.5 text-sm text-on-primary-container hover:text-on-primary transition-colors focus:outline-none focus:underline"
                >
                  <span className="material-symbols-outlined text-[14px] text-bamboo-tan">chevron_right</span>
                  <span>{cat.title}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Customer Support (Aligned with Product Categories on md/lg, 3rd on mobile) */}
          <div className="order-3 md:order-4 w-fit md:w-auto flex flex-col gap-2.5 pt-4 md:pt-0 border-t border-primary-container/40 md:border-t-0">
            <h3 className="text-base sm:text-lg font-bold text-on-primary tracking-normal mb-0.5">
              Customer Support
            </h3>
            <nav aria-label="Customer Service & Policies" className="flex flex-col items-start gap-1.5">
              {footerNavigation.customerService.map((item, idx) => (
                <Link
                  key={idx}
                  href={item.href}
                  className="w-fit inline-flex items-center gap-1.5 text-sm text-on-primary-container hover:text-on-primary transition-colors focus:outline-none focus:underline"
                >
                  <span className="material-symbols-outlined text-[14px] text-bamboo-tan">chevron_right</span>
                  <span>{item.title}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* Payment Partner Trust Badges */}
        <div className="pt-6 pb-6 border-t border-primary-container/80 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-on-primary-container">
            <span>Secure Payment Partners:</span>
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
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved. Safe, trusted, and durable daily lifestyle essentials.
          </p>
        </div>
      </div>
    </footer>
  );
}
