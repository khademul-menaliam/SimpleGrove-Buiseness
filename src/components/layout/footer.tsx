"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  Phone,
  ChevronRight,
  Globe,
  Camera,
  Video,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { footerNavigation } from "@/config/navigation";
import { categories as defaultCategories } from "@/data/categories";
import { Category } from "@/types/category";

// Official Google Maps Pin Logo
function GoogleMapsIcon({ className = "w-4.5 h-4.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 256 367" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M70.5854 271.865C81.1996 285.391 90.8599 299.64 99.4963 314.507C106.87 328.489 109.944 337.97 115.333 354.817C118.638 364.125 121.625 366.903 128.047 366.903C135.045 366.903 138.22 362.177 140.673 354.868C145.767 338.959 149.764 326.816 156.07 315.343C168.444 293.193 183.819 273.51 198.928 254.592C203.019 249.239 229.462 218.048 241.367 193.437C241.367 193.437 256 166.402 256 128.645C256 93.3274 241.569 68.8321 241.569 68.8321L200.024 79.9578L174.793 146.409L168.552 155.572L167.304 157.232L165.644 159.31L162.73 162.629L158.566 166.792L136.099 185.096L79.929 217.528L70.5854 271.865Z" fill="#34A853"/>
      <path d="M12.612 188.892C26.3207 220.205 52.7569 247.731 70.6431 271.887L165.644 159.353C165.644 159.353 152.26 176.857 127.982 176.857C100.939 176.857 79.092 155.262 79.092 128.032C79.092 109.359 90.3259 96.5309 90.3259 96.5309L25.8373 113.811L12.612 188.892Z" fill="#FBBC04"/>
      <path d="M166.705 5.78652C198.257 15.9598 225.263 37.3165 241.598 68.8105L165.673 159.288C165.673 159.288 176.907 146.229 176.907 127.671C176.907 99.8066 153.444 78.991 128.097 78.991C104.128 78.991 90.362 96.466 90.362 96.466V39.4666L166.705 5.78652Z" fill="#4285F4"/>
      <path d="M30.0148 45.7654C48.8607 23.2182 82.0213 0 127.736 0C149.916 0 166.626 5.82259 166.626 5.82259L90.2899 96.5165H36.2054L30.0148 45.7654Z" fill="#1A73E8"/>
      <path d="M12.612 188.892C12.612 188.892 0 164.194 0 128.414C0 94.5973 13.1459 65.037 30.0148 45.7654L90.3331 96.5237L12.612 188.892Z" fill="#EA4335"/>
    </svg>
  );
}

// Official Google Gmail Logo
function GmailIcon({ className = "w-4.5 h-4.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M41.6364 203.028H73.4545V125.755L28 91.6646V189.392C28 196.937 34.1136 203.028 41.6364 203.028Z" fill="#4285F4"/>
      <path d="M182.545 203.028H214.364C221.909 203.028 228 196.915 228 189.392V91.6646L182.545 125.755" fill="#34A853"/>
      <path d="M182.545 66.6643V125.755L228 91.6643V73.4825C228 56.6189 208.75 47.0052 195.273 57.1189" fill="#FBBC04"/>
      <path d="M73.4545 125.755V66.6646L128 107.574L182.545 66.6646V125.755L128 166.665" fill="#EA4335"/>
      <path d="M28 73.4825V91.6643L73.4545 125.755V66.6643L60.7273 57.1189C47.2273 47.0052 28 56.6189 28 73.4825Z" fill="#C5221F"/>
    </svg>
  );
}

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-6">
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
              {/* Location Pin - Google Maps */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#EA4335]/10 border border-[#EA4335]/25 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                  <GoogleMapsIcon className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col leading-snug pt-0.5">
                  <span className="text-gray-300 font-medium">{siteSettings?.streetAddress || `${siteConfig.address.street}, ${siteConfig.address.area}`}</span>
                  <span className="text-gray-500 text-xs">{siteSettings?.city && siteSettings?.country ? `${siteSettings.city}, ${siteSettings.country}` : `${siteConfig.address.city}, ${siteConfig.address.country}`}</span>
                </div>
              </div>

              {/* Phone / Hotline - Telecom Cyan/Blue */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#0EA5E9]/10 border border-[#0EA5E9]/25 flex items-center justify-center shrink-0 text-[#0EA5E9] shadow-2xs">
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

              {/* WhatsApp - Official Brand Green */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#25D366]/10 border border-[#25D366]/25 flex items-center justify-center shrink-0 shadow-2xs">
                  <svg className="w-4 h-4 fill-[#25D366]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </div>
                <a
                  href={`https://wa.me/${(siteSettings?.whatsappNumber || siteConfig.hotline).replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                  aria-label="WhatsApp chat link"
                >
                  WhatsApp: <strong className="text-gray-200">{siteSettings?.whatsappNumber || siteSettings?.hotline || siteConfig.hotline}</strong>
                </a>
              </div>

              {/* Email / Gmail - Official Brand Colors */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 shadow-2xs">
                  <GmailIcon className="w-4 h-4" />
                </div>
                <a
                  href={`mailto:${siteSettings?.email || siteConfig.email}`}
                  className="hover:text-white transition-colors"
                  aria-label={`Send email to ${siteSettings?.email || siteConfig.email}`}
                >
                  {siteSettings?.email || siteConfig.email}
                </a>
              </div>
            </div>

            {/* Social Icons with Official Brand Tones */}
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
                      className="w-8 h-8 rounded-xl bg-[#1877F2]/10 border border-[#1877F2]/25 flex items-center justify-center text-[#1877F2] hover:bg-[#1877F2] hover:text-white transition-all shadow-2xs"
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
                      className="w-8 h-8 rounded-xl bg-[#E1306C]/10 border border-[#E1306C]/25 flex items-center justify-center text-[#E1306C] hover:bg-[#E1306C] hover:text-white transition-all shadow-2xs"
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
                      className="w-8 h-8 rounded-xl bg-[#FF0000]/10 border border-[#FF0000]/25 flex items-center justify-center text-[#FF0000] hover:bg-[#FF0000] hover:text-white transition-all shadow-2xs"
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
