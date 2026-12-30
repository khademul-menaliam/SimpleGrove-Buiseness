"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Camera,
  Video,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { footerNavigation } from "@/config/navigation";
import { categories as defaultCategories } from "@/data/categories";
import { Category } from "@/types/category";

interface PublicSiteSettings {
  streetAddress?: string;
  city?: string;
  country?: string;
  address?: { en: string; bn: string };
  hotline?: string;
  whatsappNumber?: string;
  email?: string;
}

interface FooterProps {
  initialCategories?: Category[];
  initialSiteSettings?: PublicSiteSettings | null;
}

export function Footer({ initialCategories, initialSiteSettings }: FooterProps) {
  const [categories, setCategories] = useState<Category[]>(() => {
    const source =
      initialCategories && initialCategories.length > 0
        ? initialCategories
        : defaultCategories;
    return source.filter((c) => c.showInFooter !== false);
  });
  const [siteSettings, setSiteSettings] = useState<PublicSiteSettings | null>(
    initialSiteSettings ?? null
  );

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0 && initialSiteSettings) {
      return;
    }
    let isMounted = true;
    async function fetchFooterData() {
      try {
        const [catRes, cmsRes] = await Promise.all([
          !initialCategories?.length ? fetch("/api/categories") : Promise.resolve(null),
          !initialSiteSettings ? fetch("/api/cms") : Promise.resolve(null),
        ]);

        if (catRes && catRes.ok) {
          const catData = await catRes.json();
          if (catData.success && Array.isArray(catData.categories) && isMounted) {
            const footerCats = catData.categories.filter(
              (c: Category) =>
                c.showInFooter !== false && (c.status === "active" || c.status === undefined)
            );
            if (footerCats.length > 0) {
              setCategories(footerCats);
            }
          }
        }

        if (cmsRes && cmsRes.ok) {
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
  }, [initialCategories, initialSiteSettings]);

  const footerCategoryLinks =
    categories.length > 0
      ? categories.slice(0, 7).map((cat) => ({
          title: cat.name,
          href: `/shop?category=${cat.slug}`,
        }))
      : footerNavigation.categories;

  const hotline = siteSettings?.hotline || siteConfig.hotline;
  const whatsappDigits = (siteSettings?.whatsappNumber || siteConfig.whatsappNumber || hotline).replace(
    /[^0-9]/g,
    ""
  );
  const email = siteSettings?.email || siteConfig.email;
  const streetAddress =
    siteSettings?.streetAddress || `${siteConfig.address.street}, ${siteConfig.address.area}`;
  const cityCountry =
    siteSettings?.city && siteSettings?.country
      ? `${siteSettings.city}, ${siteSettings.country}`
      : `${siteConfig.address.city}, ${siteConfig.address.country}`;

  return (
    <footer className="w-full border-t border-border-warm bg-white text-[13.5px] sm:text-[14px] text-ink-muted pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-8">
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8 xl:px-10 pt-8 sm:pt-10 lg:pt-12 pb-8">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4 lg:grid-cols-[1.85fr_1fr_1fr_1fr_1fr] lg:gap-8 xl:gap-12">
          {/* Brand & Contact Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center hover:opacity-90 transition-opacity"
              aria-label={`${siteConfig.name} Home`}
            >
              <div className="relative h-9 w-36 sm:w-40 flex items-center">
                <Image
                  src={siteConfig.logo.src}
                  alt={siteConfig.logo.alt}
                  fill
                  className="object-contain object-left"
                  sizes="160px"
                />
              </div>
            </Link>

            <p className="mt-3.5 max-w-md text-[13.5px] leading-relaxed text-ink-muted">
              {siteConfig.description}
            </p>

            <ul className="mt-4 space-y-2.5 text-[13.5px] sm:text-[14px] text-ink">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 w-4.5 h-4.5 text-ink-muted shrink-0" />
                <span className="leading-snug">
                  {streetAddress}, {cityCountry}
                </span>
              </li>
              <li>
                <a
                  href={`tel:${hotline}`}
                  className="inline-flex items-center gap-2.5 hover:text-brand transition-colors"
                >
                  <Phone className="w-4.5 h-4.5 text-ink-muted shrink-0" />
                  <span>{hotline}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2.5 hover:text-brand transition-colors break-all"
                >
                  <Mail className="w-4.5 h-4.5 text-ink-muted shrink-0" />
                  <span>{email}</span>
                </a>
              </li>
            </ul>

            {/* Social Icons */}
            {(siteConfig.social.facebook ||
              siteConfig.social.instagram ||
              siteConfig.social.youtube) && (
              <div className="mt-5 flex items-center gap-2.5">
                {siteConfig.social.facebook && (
                  <a
                    href={siteConfig.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="grid w-9 h-9 place-items-center rounded-full bg-brand-soft text-brand hover:bg-brand hover:text-white transition-colors"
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
                    className="grid w-9 h-9 place-items-center rounded-full bg-brand-soft text-brand hover:bg-brand hover:text-white transition-colors"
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
                    className="grid w-9 h-9 place-items-center rounded-full bg-brand-soft text-brand hover:bg-brand hover:text-white transition-colors"
                  >
                    <Video className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Information */}
          <div>
            <p className="text-[15px] sm:text-[16px] font-semibold text-ink">Information</p>
            <ul className="mt-3.5 space-y-2">
              <li>
                <Link href="/shop" className="hover:text-brand transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/flash-sale" className="hover:text-brand transition-colors">
                  Flash Sale
                </Link>
              </li>
              <li>
                <Link href="/trending" className="hover:text-brand transition-colors">
                  Trending
                </Link>
              </li>
              <li>
                <Link href="/delivery-and-payment" className="hover:text-brand transition-colors">
                  Delivery & Payment
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Shop By */}
          <div>
            <p className="text-[15px] sm:text-[16px] font-semibold text-ink">Shop By</p>
            <ul className="mt-3.5 space-y-2">
              {footerCategoryLinks.map((cat, idx) => (
                <li key={idx}>
                  <Link href={cat.href} className="hover:text-brand transition-colors">
                    {cat.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <p className="text-[15px] sm:text-[16px] font-semibold text-ink">Support</p>
            <ul className="mt-3.5 space-y-2">
              <li>
                <Link href="/track-order" className="hover:text-brand transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <a href={`tel:${hotline}`} className="hover:text-brand transition-colors">
                  Call us
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand transition-colors"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-brand transition-colors">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-brand transition-colors">
                  Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Consumer Policy */}
          <div>
            <p className="text-[15px] sm:text-[16px] font-semibold text-ink">Consumer Policy</p>
            <ul className="mt-3.5 space-y-2">
              <li>
                <Link href="/return-and-refund" className="hover:text-brand transition-colors">
                  Return & Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-brand transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-brand transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Pay With */}
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex flex-col-reverse items-center justify-between gap-4 border-t border-border-warm py-5 text-[13px] text-ink-muted lg:flex-row">
          <p className="text-center lg:text-left">
            Copyright © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 font-semibold text-ink">Pay With</span>
            <span className="px-2.5 py-1 rounded-md bg-surface-subtle border border-border-warm text-ink font-semibold text-xs">
              bKash
            </span>
            <span className="px-2.5 py-1 rounded-md bg-surface-subtle border border-border-warm text-ink font-semibold text-xs">
              Nagad
            </span>
            <span className="px-2.5 py-1 rounded-md bg-surface-subtle border border-border-warm text-ink font-semibold text-xs">
              Rocket
            </span>
            <span className="px-2.5 py-1 rounded-md bg-surface-subtle border border-border-warm text-ink font-semibold text-xs">
              Cash On Delivery
            </span>
            <span className="px-2.5 py-1 rounded-md bg-surface-subtle border border-border-warm text-ink font-semibold text-xs">
              Visa / Mastercard
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
