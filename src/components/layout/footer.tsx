"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  Globe,
  Camera,
  Video,
} from "lucide-react";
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
    <footer className="w-full bg-[#0b0f19] text-gray-300 pt-12 pb-8 border-t border-gray-800">
      <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-10">
          {/* Brand Info */}
          <div className="flex flex-col gap-3.5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 bg-white px-3 py-1.5 rounded-xl w-fit shadow-xs hover:opacity-95 transition-opacity"
              aria-label={`${siteConfig.name} Home`}
            >
              <div className="relative h-9 w-40 flex items-center">
                <Image
                  src={siteConfig.footerLogo.src}
                  alt={siteConfig.footerLogo.alt}
                  width={siteConfig.footerLogo.width}
                  height={siteConfig.footerLogo.height}
                  className="h-8 w-auto max-w-full object-contain"
                />
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed max-w-sm">
              {siteConfig.description}
            </p>

            <div className="flex items-center gap-2 text-blue-400 text-xs font-medium pt-1">
              <ShieldCheck className="w-4.5 h-4.5 shrink-0" />
              <span>100% Authentic Quality & Verified Warranty</span>
            </div>
          </div>

          {/* Product Categories */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
              Product Categories
            </h3>
            <nav aria-label="Footer Categories" className="flex flex-col items-start gap-2">
              {footerCategoryLinks.map((cat, idx) => (
                <Link
                  key={idx}
                  href={cat.href}
                  className="w-fit inline-flex items-center gap-1.5 text-xs sm:text-sm text-gray-400 hover:text-blue-400 transition-colors focus:outline-none"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                  <span>{cat.title}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Customer Support */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
              Customer Support
            </h3>
            <nav aria-label="Customer Service & Policies" className="flex flex-col items-start gap-2">
              {footerNavigation.customerService.map((item, idx) => (
                <Link
                  key={idx}
                  href={item.href}
                  className="w-fit inline-flex items-center gap-1.5 text-xs sm:text-sm text-gray-400 hover:text-blue-400 transition-colors focus:outline-none"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                  <span>{item.title}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Contact & Address */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
              Contact & Address
            </h3>
            <div className="flex flex-col items-start gap-3 text-xs sm:text-sm text-gray-400">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5 text-blue-400 shadow-2xs">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="flex flex-col leading-snug pt-0.5">
                  <span className="text-gray-300 font-medium">{siteSettings?.streetAddress || `${siteConfig.address.street}, ${siteConfig.address.area}`}</span>
                  <span className="text-gray-500 text-xs">{siteSettings?.city && siteSettings?.country ? `${siteSettings.city}, ${siteSettings.country}` : `${siteConfig.address.city}, ${siteConfig.address.country}`}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-blue-400 shadow-2xs">
                  <Phone className="w-4 h-4" />
                </div>
                <a
                  href={`tel:${siteSettings?.hotline || siteConfig.hotline}`}
                  className="hover:text-white transition-colors"
                  aria-label={`Call hotline ${siteSettings?.hotline || siteConfig.hotlineDisplay}`}
                >
                  Hotline: <strong className="text-gray-200">{siteSettings?.hotline || siteConfig.hotline}</strong>
                </a>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#25D366]/10 border border-[#25D366]/20 flex items-center justify-center shrink-0 shadow-2xs">
                  <svg className="w-4 h-4 fill-[#25D366]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </div>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                  aria-label="WhatsApp chat link"
                >
                  WhatsApp: <strong className="text-gray-200">{siteConfig.hotline}</strong>
                </a>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-blue-400 shadow-2xs">
                  <Mail className="w-4 h-4" />
                </div>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="hover:text-white transition-colors"
                  aria-label={`Send email to ${siteConfig.email}`}
                >
                  {siteConfig.email}
                </a>
              </div>
            </div>

            {/* Social Icons */}
            {(siteConfig.social.facebook ||
              siteConfig.social.instagram ||
              siteConfig.social.youtube) && (
              <div className="mt-3">
                <div className="flex items-center gap-2.5">
                  {siteConfig.social.facebook && (
                    <a
                      href={siteConfig.social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-blue-600 hover:border-blue-500 hover:text-white transition-all shadow-2xs"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                  {siteConfig.social.instagram && (
                    <a
                      href={siteConfig.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-blue-600 hover:border-blue-500 hover:text-white transition-all shadow-2xs"
                    >
                      <Camera className="w-4 h-4" />
                    </a>
                  )}
                  {siteConfig.social.youtube && (
                    <a
                      href={siteConfig.social.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                      className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-blue-600 hover:border-blue-500 hover:text-white transition-all shadow-2xs"
                    >
                      <Video className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Payment Partner Trust Badges */}
        <div className="pt-6 pb-6 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>Secure Payment Partners:</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="px-3 py-1 rounded-md bg-gray-800 text-gray-200 border border-gray-700 font-semibold text-xs shadow-xs">
              bKash
            </span>
            <span className="px-3 py-1 rounded-md bg-gray-800 text-gray-200 border border-gray-700 font-semibold text-xs shadow-xs">
              Nagad
            </span>
            <span className="px-3 py-1 rounded-md bg-gray-800 text-gray-200 border border-gray-700 font-semibold text-xs shadow-xs">
              Rocket
            </span>
            <span className="px-3 py-1 rounded-md bg-gray-800 text-gray-200 border border-gray-700 font-semibold text-xs shadow-xs">
              Cash On Delivery
            </span>
            <span className="px-3 py-1 rounded-md bg-gray-800 text-gray-200 border border-gray-700 font-semibold text-xs shadow-xs">
              Visa / Mastercard
            </span>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-xs text-gray-500 border-t border-gray-800/60 pt-6">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved. Smart electronics, modern decor & digital lifestyle accessories.
          </p>
        </div>
      </div>
    </footer>
  );
}
