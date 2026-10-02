"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { mainNavigation } from "@/config/navigation";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const { itemCount, subtotal, setIsCartOpen, wishlist } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileMenuOpen]);

  // Focus search input when search opens & handle Escape key
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      {/* Top Hotline & Announcement Strip */}
      <div className="bg-primary text-on-primary py-1 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between font-label-md text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[15px] text-bamboo-tan">
              phone_in_talk
            </span>
            <a
              href={`tel:${siteConfig.hotline}`}
              className="hover:underline font-semibold"
            >
              হটলাইন: {siteConfig.hotlineDisplay}
            </a>
            <span className="opacity-40">|</span>
            <span className="hidden sm:inline">ডেলিভারি সারা বাংলাদেশে ক্যাশ অন ডেলিভারি</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              className="flex items-center gap-1 text-bamboo-tan hover:text-on-primary transition-colors font-medium"
              href={siteConfig.whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="material-symbols-outlined text-[15px]">chat</span>
              <span className="hidden md:inline text-xs">WhatsApp চ্যাট</span>
            </a>
            <span className="opacity-40">|</span>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-bamboo-tan">বাংলা</span>
              <span className="opacity-40">/</span>
              <span className="opacity-70 hover:opacity-100 cursor-pointer">ENG</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="h-20 bg-surface/90 backdrop-blur-xl border-b border-border-warm/50">
        <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Mobile Hamburger Button */}
            <button
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="xl:hidden p-2 rounded-lg text-primary hover:bg-surface-container transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="material-symbols-outlined text-[24px]">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative h-10 w-28 sm:w-36 flex items-center">
                <Image
                  src={siteConfig.logo.src}
                  alt={siteConfig.logo.alt}
                  fill
                  priority
                  className="object-contain object-left group-hover:scale-105 transition-transform"
                  sizes="(max-width: 640px) 112px, 144px"
                />
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1">
            {mainNavigation.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg font-label-lg text-sm transition-all whitespace-nowrap relative ${
                    isActive
                      ? "bg-primary-container text-on-primary font-semibold shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium"
                  }`}
                >
                  {item.titleBn}
                  {item.badge && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-secondary text-on-secondary text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Search Trigger */}
            <button
              aria-label="Search catalog"
              onClick={() => setSearchOpen(!searchOpen)}
              className="w-10 h-10 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[22px]">search</span>
            </button>

            {/* Wishlist Icon */}
            <Link
              aria-label="Wishlist"
              href="/shop"
              className="relative w-10 h-10 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[22px]">favorite</span>
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-secondary text-on-secondary font-label-sm text-[10px] flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Interactive Cart Button */}
            <button
              aria-label="Open Cart"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-subtle text-primary hover:bg-surface-container transition-all shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-border-warm/60"
            >
              <span className="material-symbols-outlined text-[20px] text-primary">
                shopping_bag
              </span>
              <span className="font-label-lg text-xs sm:text-sm font-semibold whitespace-nowrap">
                কার্ট ({itemCount}) / {formatPrice(subtotal)}
              </span>
            </button>

            {/* Non-obvious Admin Link Icon */}
            <Link
              href={siteConfig.adminPath}
              title="Secure Panel"
              className="w-8 h-8 rounded-full bg-primary hover:bg-success-leaf transition-colors flex items-center justify-center ml-1 text-on-primary shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
            </Link>
          </div>
        </div>

        {/* Expandable Search Input Bar */}
        {searchOpen && (
          <div className="bg-surface-card border-b border-border-warm px-4 py-3 shadow-md animate-fade-in">
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto flex items-center gap-2">
              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-muted-olive text-[20px]">
                  search
                </span>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="পণ্য বা মডেলের নাম লিখে খুঁজুন (যেমন: ঝিনুক ল্যাম্পশেড, ফলঝুড়ি, কম্বো)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-surface-subtle rounded-lg border border-border-warm text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-on-primary rounded-lg font-medium text-sm hover:bg-success-leaf transition-colors"
              >
                খুঁজুন
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-muted-olive hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Backdrop & Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 top-28 z-40 bg-black/50 backdrop-blur-xs flex flex-col justify-start">
          <div
            className="w-full bg-surface-card border-b border-border-warm shadow-2xl p-4 max-h-[calc(100vh-7rem)] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="flex flex-col space-y-1">
              {mainNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3 rounded-lg text-primary font-medium hover:bg-surface-container transition-colors"
                >
                  <span>{item.titleBn}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-xs font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
              <div className="pt-3 border-t border-border-warm mt-2 flex flex-col gap-2">
                <a
                  href={`tel:${siteConfig.hotline}`}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold"
                >
                  <span className="material-symbols-outlined text-[18px]">call</span>
                  <span>কল করুন: {siteConfig.hotlineDisplay}</span>
                </a>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-success-leaf text-on-primary text-sm font-semibold"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  <span>হোয়াটসঅ্যাপ মেসেজ</span>
                </a>
              </div>
            </nav>
          </div>
          {/* Click outside to close */}
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}
    </header>
  );
}
