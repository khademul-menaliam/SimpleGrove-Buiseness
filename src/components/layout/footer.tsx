"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  MapPin,
  Phone,
  MessageCircle,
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
    whatsappNumber?: string;
    email?: string;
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
    <footer className="w-full bg-[#0b0f19] text-gray-300 pt-8 pb-6 border-t border-gray-800">
      <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-7 sm:gap-8 lg:gap-10 mb-6">
          {/* Brand Info */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-3.5">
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
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-3 pt-5 lg:pt-0 border-t border-gray-800/80 lg:border-t-0">
            <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
              Contact & Address
            </h3>
            <div className="flex flex-col items-start gap-3 text-xs sm:text-sm text-gray-400">
              {/* Location Pin */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5 text-gray-300">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="flex flex-col leading-snug pt-0.5">
                  <span className="text-gray-300 font-medium">{siteSettings?.streetAddress || `${siteConfig.address.street}, ${siteConfig.address.area}`}</span>
                  <span className="text-gray-500 text-xs">{siteSettings?.city && siteSettings?.country ? `${siteSettings.city}, ${siteSettings.country}` : `${siteConfig.address.city}, ${siteConfig.address.country}`}</span>
                </div>
              </div>

              {/* Phone / Hotline */}
              <a
                href={`tel:${siteSettings?.hotline || siteConfig.hotline}`}
                className="group flex items-center gap-3 hover:text-white transition-colors"
                aria-label={`Call hotline ${siteSettings?.hotline || siteConfig.hotlineDisplay}`}
              >
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 group-hover:border-blue-400/40 group-hover:text-blue-400 flex items-center justify-center shrink-0 text-gray-300 transition-colors">
                  <Phone className="w-4 h-4" />
                </div>
                <span>
                  Hotline: <strong className="text-gray-200">{siteSettings?.hotline || siteConfig.hotline}</strong>
                </span>
              </a>

              {/* WhatsApp */}
              <a
                href={`https://wa.me/${(siteSettings?.whatsappNumber || siteConfig.hotline).replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 hover:text-white transition-colors"
                aria-label="WhatsApp chat link"
              >
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 group-hover:border-blue-400/40 group-hover:text-blue-400 flex items-center justify-center shrink-0 text-gray-300 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <span>
                  WhatsApp: <strong className="text-gray-200">{siteSettings?.whatsappNumber || siteSettings?.hotline || siteConfig.hotline}</strong>
                </span>
              </a>

              {/* Email */}
              <a
                href={`mailto:${siteSettings?.email || siteConfig.email}`}
                className="group flex items-center gap-3 hover:text-white transition-colors"
                aria-label={`Send email to ${siteSettings?.email || siteConfig.email}`}
              >
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 group-hover:border-blue-400/40 group-hover:text-blue-400 flex items-center justify-center shrink-0 text-gray-300 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="break-all">{siteSettings?.email || siteConfig.email}</span>
              </a>
            </div>

            {/* Social Icons (Uniform Monochrome Style) */}
            {(siteConfig.social.facebook ||
              siteConfig.social.instagram ||
              siteConfig.social.youtube) && (
              <div className="mt-2">
                <div className="flex items-center gap-2.5">
                  {siteConfig.social.facebook && (
                    <a
                      href={siteConfig.social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:border-blue-400/40 hover:text-blue-400 transition-colors"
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
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:border-blue-400/40 hover:text-blue-400 transition-colors"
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
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:border-blue-400/40 hover:text-blue-400 transition-colors"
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
