"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { siteConfig } from "@/config/site";
import { mainNavigation } from "@/config/navigation";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { products } from "@/data/products";
import { categories } from "@/data/categories";
import { useAuth } from "@/context/auth-context";

function HeaderContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { itemCount, subtotal, setIsCartOpen, wishlist, recentlyViewed } = useCart();
  const { user, isAuthenticated, openAuthModal } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoryExpanded, setMobileCategoryExpanded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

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
      const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchOpen(false);
      setMobileMenuOpen(false);
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Instant live suggestions as user types in search bar
  const liveSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [searchQuery]);

  // Active link check helper
  const isNavActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    if (href.includes("?")) {
      const [targetPath, queryString] = href.split("?");
      const targetParams = new URLSearchParams(queryString);
      const targetCategory = targetParams.get("category");
      const currentCategory = searchParams.get("category");
      return pathname === targetPath && targetCategory === currentCategory;
    }
    return pathname === href && !searchParams.get("category");
  };

  const closeAllMenus = () => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      {/* Top Announcement Strip */}
      <div className="bg-primary text-on-primary py-1 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between font-label-md text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[15px] text-bamboo-tan">
              phone_in_talk
            </span>
            <a
              href={`tel:${siteConfig.hotline}`}
              className="hover:underline font-semibold"
              aria-label={`Hotline call ${siteConfig.hotlineDisplay}`}
            >
              Hotline: {siteConfig.hotline}
            </a>
            <span className="opacity-40">|</span>
            <span className="hidden sm:inline">
              Cash on Delivery Available Nationwide
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a
              className="flex items-center gap-1.5 text-bamboo-tan hover:text-on-primary transition-colors font-medium"
              href={siteConfig.whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              aria-label="WhatsApp Support"
            >
              <svg className="w-3.5 h-3.5 fill-[#25D366] shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
              <span className="hidden md:inline text-xs">
                WhatsApp Support
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="h-14 sm:h-16 bg-surface/95 backdrop-blur-xl border-b border-border-warm/50">
        <div className="h-full max-w-7xl mx-auto px-2.5 sm:px-4 md:px-6 flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Left: Mobile Hamburger & Logo */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="xl:hidden p-1.5 rounded-lg text-primary hover:bg-surface-container transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="material-symbols-outlined text-[20px] sm:text-[22px]">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>

            <Link
              href="/"
              onClick={closeAllMenus}
              className="flex items-center gap-2 group focus:outline-none focus:ring-2 focus:ring-primary rounded-lg"
              aria-label={`${siteConfig.name} Home`}
            >
              <div className="relative h-7.5 w-24 sm:h-8 sm:w-28 md:h-8.5 md:w-32 flex items-center">
                <Image
                  src={siteConfig.logo.src}
                  alt={siteConfig.logo.alt}
                  fill
                  priority
                  className="object-contain object-left group-hover:scale-105 transition-transform"
                  sizes="(max-width: 640px) 96px, 128px"
                />
              </div>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links */}
          <nav aria-label="Main Navigation" className="hidden xl:flex items-center gap-0.5">
            {mainNavigation.map((item) => {
              const active = isNavActive(item.href);
              const isCategory = item.title === "Categories" || item.href.includes("categories");

              if (isCategory) {
                return (
                  <div key={item.href} className="relative group/category">
                    <Link
                      href="/shop#categories"
                      className={`px-2 2xl:px-3 py-1.5 2xl:py-2 rounded-lg font-label-lg text-xs 2xl:text-sm transition-all whitespace-nowrap relative focus:outline-none focus:ring-2 focus:ring-primary inline-flex items-center gap-1 ${
                        active
                          ? "bg-primary-container text-on-primary font-semibold shadow-sm"
                          : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium"
                      }`}
                    >
                      <span>{item.title}</span>
                      <span className="material-symbols-outlined text-[16px] 2xl:text-[18px] transition-transform duration-200 group-hover/category:rotate-180">
                        keyboard_arrow_down
                      </span>
                    </Link>

                    {/* Category Dropdown Menu Card */}
                    <div className="absolute top-full left-0 pt-2 w-72 opacity-0 translate-y-2 pointer-events-none group-hover/category:opacity-100 group-hover/category:translate-y-0 group-hover/category:pointer-events-auto transition-all duration-200 z-50">
                      <div className="bg-surface-card rounded-2xl shadow-2xl border border-border-warm/80 p-3">
                        <div className="text-[11px] font-bold text-muted-olive px-2.5 py-1 uppercase tracking-wider">
                          Product Categories
                        </div>
                        <div className="flex flex-col gap-1 mt-1">
                          {categories.map((cat) => (
                            <Link
                              key={cat.id}
                              href={`/shop?category=${cat.slug}`}
                              onClick={closeAllMenus}
                              className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-subtle transition-colors group/cat"
                            >
                              <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-surface-warm shrink-0 border border-border-warm/60">
                                <Image
                                  src={cat.imageUrl}
                                  alt={cat.name}
                                  fill
                                  sizes="36px"
                                  className="object-cover group-hover/cat:scale-110 transition-transform duration-300"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className="text-xs font-bold text-primary group-hover/cat:text-success-leaf transition-colors truncate">
                                    {cat.name}
                                  </p>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/5 text-primary font-medium">
                                    {cat.itemCount}+
                                  </span>
                                </div>
                                <p className="text-[10px] text-muted-olive truncate">
                                  {cat.description}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                        <div className="mt-2 pt-2 border-t border-border-warm/60">
                          <Link
                            href="/shop"
                            onClick={closeAllMenus}
                            className="flex items-center justify-center gap-1 py-1.5 px-3 rounded-lg bg-primary/5 hover:bg-primary/10 text-primary text-xs font-semibold transition-colors"
                          >
                            <span>View All Products & Filters</span>
                            <span className="material-symbols-outlined text-[14px]">
                              arrow_forward
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2 py-1 rounded-md font-label-lg text-xs transition-all whitespace-nowrap relative focus:outline-none focus:ring-2 focus:ring-primary ${
                    active
                      ? "bg-primary-container text-on-primary font-semibold shadow-2xs"
                      : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium"
                  }`}
                >
                  {item.title}
                  {item.badge && (
                    <span className="ml-1 px-1.5 py-0.5 rounded-full bg-secondary text-on-secondary text-[9px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Search Trigger */}
            <button
              type="button"
              aria-label="Search products"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen(!searchOpen)}
              className={`w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-lg flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                searchOpen
                  ? "bg-primary-container text-on-primary"
                  : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
              }`}
            >
              <span className="material-symbols-outlined text-[19px] sm:text-[20px]">
                {searchOpen ? "close" : "search"}
              </span>
            </button>

            {/* Wishlist Link */}
            <Link
              aria-label="Wishlist"
              href="/wishlist"
              onClick={closeAllMenus}
              className="relative w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
              title="Wishlist"
            >
              <span className="material-symbols-outlined text-[19px] sm:text-[20px]">favorite</span>
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-secondary text-on-secondary font-label-sm text-[9px] flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Interactive Cart Button */}
            <button
              type="button"
              aria-label="Open shopping cart"
              onClick={() => setIsCartOpen(true)}
              className="relative w-8 h-8 sm:w-8.5 sm:h-8.5 md:w-auto md:px-2.5 md:h-8.5 rounded-lg bg-surface-subtle text-primary hover:bg-surface-container transition-all shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-border-warm/60 focus:outline-none focus:ring-2 focus:ring-primary flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[19px] sm:text-[20px] text-primary">
                shopping_bag
              </span>
              {itemCount > 0 && (
                <span className="md:hidden absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-secondary text-on-secondary font-label-sm text-[9px] flex items-center justify-center font-bold shadow-xs">
                  {itemCount}
                </span>
              )}
              <span className="hidden md:inline font-label-lg text-xs font-semibold whitespace-nowrap">
                Cart ({itemCount}) / {formatPrice(subtotal)}
              </span>
            </button>

            {/* Customer Account / Auth Modal Trigger */}
            {isAuthenticated && user ? (
              <Link
                href="/account"
                title={`Account: ${user.name}`}
                aria-label="My Account"
                onClick={closeAllMenus}
                className="relative h-8.5 sm:h-9 2xl:h-10 px-2 sm:px-2.5 2xl:px-3 rounded-lg sm:rounded-xl flex items-center justify-center gap-1 sm:gap-1.5 bg-primary/10 hover:bg-primary/15 text-primary font-bold text-xs transition-colors border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary shrink-0"
              >
                <span className="material-symbols-outlined text-[19px] sm:text-[20px] text-primary shrink-0">
                  account_circle
                </span>
                <span className="hidden sm:inline text-[11px] sm:text-xs max-w-[65px] 2xl:max-w-[100px] truncate">
                  {user.name.split(" ")[0]}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                title="Login or Register"
                aria-label="Login or Register"
                className="relative h-8.5 sm:h-9 2xl:h-10 px-2 sm:px-2.5 2xl:px-3 rounded-lg sm:rounded-xl flex items-center justify-center gap-1 sm:gap-1.5 bg-surface-subtle hover:bg-surface-container text-primary font-bold text-xs transition-colors border border-border-warm/80 shadow-xs focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[19px] sm:text-[20px] text-primary shrink-0">
                  person
                </span>
                <span className="hidden sm:inline text-[11px] sm:text-xs whitespace-nowrap">
                  Log In
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Live Search Bar & Suggestions Overlay */}
        {searchOpen && (
          <div className="bg-surface-card border-b border-border-warm px-4 py-4 shadow-xl animate-fade-in relative z-50">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-muted-olive text-[20px]">
                    search
                  </span>
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search products or models (e.g. Baby bowl, Tumbler, Flask)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-9 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear text"
                      className="absolute right-3 top-2.5 text-muted-olive hover:text-on-surface"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-primary text-on-primary rounded-xl font-medium text-sm hover:bg-success-leaf transition-colors shrink-0"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-2 text-muted-olive hover:text-on-surface rounded-lg"
                  aria-label="Close search"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </form>

              {/* Instant Suggestions Dropdown */}
              {liveSuggestions.length > 0 && (
                <div className="mt-3 bg-surface-subtle rounded-xl p-3 border border-border-warm divide-y divide-border-warm/60">
                  <span className="text-[11px] uppercase tracking-wider text-muted-olive font-semibold px-2 pb-1.5 block">
                    Instant Results:
                  </span>
                  {liveSuggestions.map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}`}
                      onClick={closeAllMenus}
                      className="flex items-center justify-between py-2 px-2 hover:bg-surface-container rounded-lg transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-surface-card shrink-0 border border-border-warm">
                          <Image
                            src={product.images[0]?.url || "/brand/logo.svg"}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="36px"
                          />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-semibold text-primary group-hover:text-success-leaf transition-colors">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-muted-olive">
                            {product.categoryName} • Model: {product.sku}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-primary font-price-md">
                        {formatPrice(product.price)}
                      </span>
                    </Link>
                  ))}
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
                      }}
                      className="text-xs text-primary font-bold hover:underline cursor-pointer"
                    >
                      View all matching products in shop →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Backdrop & Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 top-28 z-40 bg-black/50 backdrop-blur-xs flex flex-col justify-start animate-fade-in">
          <div
            className="w-full bg-surface-card border-b border-border-warm shadow-2xl p-4 max-h-[calc(100vh-7rem)] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Quick Mobile Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative mb-3">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-muted-olive text-[20px]">
                search
              </span>
              <input
                type="text"
                placeholder="Search products or models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </form>

            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
              {mainNavigation.map((item) => {
                const active = isNavActive(item.href);
                const isCategory = item.title === "Categories" || item.href.includes("categories");

                if (isCategory) {
                  return (
                    <div key={item.href} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => setMobileCategoryExpanded((prev) => !prev)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-colors w-full text-left ${
                          active || mobileCategoryExpanded
                            ? "bg-surface-subtle text-primary font-semibold"
                            : "text-primary hover:bg-surface-container"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[20px] text-bamboo-tan">
                            category
                          </span>
                          <span>{item.title}</span>
                        </span>
                        <span
                          className={`material-symbols-outlined text-[20px] transition-transform duration-200 ${
                            mobileCategoryExpanded ? "rotate-180 text-primary" : "text-muted-olive"
                          }`}
                        >
                          keyboard_arrow_down
                        </span>
                      </button>

                      {mobileCategoryExpanded && (
                        <div className="pl-6 pr-2 py-1 flex flex-col gap-1 border-l-2 border-bamboo-tan/40 ml-4 my-1">
                          {categories.map((cat) => (
                            <Link
                              key={cat.id}
                              href={`/shop?category=${cat.slug}`}
                              onClick={closeAllMenus}
                              className="flex items-center justify-between py-2 px-3 rounded-lg text-xs font-medium text-neutral-700 hover:text-primary hover:bg-surface-subtle transition-colors"
                            >
                              <span>{cat.name}</span>
                              <span className="text-[10px] text-muted-olive">({cat.itemCount}+)</span>
                            </Link>
                          ))}
                          <Link
                            href="/shop"
                            onClick={closeAllMenus}
                            className="flex items-center gap-1 py-2 px-3 text-xs font-semibold text-primary hover:underline"
                          >
                            <span>View All Products & Filters</span>
                            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeAllMenus}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-colors ${
                      active
                        ? "bg-primary text-on-primary font-semibold shadow-sm"
                        : "text-primary hover:bg-surface-container"
                    }`}
                  >
                    <span>{item.title}</span>
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-xs font-bold">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              {/* Mobile Quick Links: Visual Quick-Action Cards */}
              <div className="pt-3 border-t border-border-warm mt-2 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {/* Wishlist Card */}
                  <Link
                    href="/wishlist"
                    onClick={closeAllMenus}
                    className="flex items-center gap-2.5 p-3 rounded-2xl bg-rose-50/80 hover:bg-rose-100/70 border border-rose-200/70 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-[20px]">
                        favorite
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-900 truncate">
                        Wishlist
                      </p>
                      <p className="text-[10px] text-rose-700 font-medium">
                        {wishlist.length > 0 ? `${wishlist.length} item(s)` : "Empty"}
                      </p>
                    </div>
                  </Link>

                  {/* Recently Viewed History Card */}
                  <Link
                    href="/recently-viewed"
                    onClick={closeAllMenus}
                    className="flex items-center gap-2.5 p-3 rounded-2xl bg-amber-50/80 hover:bg-amber-100/70 border border-amber-200/70 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-bamboo-tan text-primary flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-[20px]">
                        history
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-900 truncate">
                        Recently Viewed
                      </p>
                      <p className="text-[10px] text-amber-800 font-medium">
                        {recentlyViewed.length > 0 ? `${recentlyViewed.length} items` : "Browse"}
                      </p>
                    </div>
                  </Link>
                </div>

                {/* Account & Order Tracking Card / Login Trigger */}
                {isAuthenticated && user ? (
                  <Link
                    href="/account"
                    onClick={closeAllMenus}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-primary/10 hover:bg-primary/15 border border-primary/25 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-primary truncate">{user.name}</p>
                        <p className="text-[10px] text-muted-olive truncate">{user.phone} • View Account</p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[18px] text-primary group-hover:translate-x-0.5 transition-transform">
                      chevron_right
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      closeAllMenus();
                      openAuthModal("login");
                    }}
                    className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-surface-subtle hover:bg-surface-warm border border-border-warm transition-all group cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                        <span className="material-symbols-outlined text-[20px]">
                          login
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-primary">
                          Login / Create Account
                        </p>
                        <p className="text-[10px] text-muted-olive">
                          Instant order tracking & profile
                        </p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[18px] text-muted-olive group-hover:translate-x-0.5 transition-transform">
                      chevron_right
                    </span>
                  </button>
                )}
              </div>

              {/* Mobile Contact CTAs */}
              <div className="pt-3 border-t border-border-warm mt-2 flex flex-col gap-2">
                <a
                  href={`tel:${siteConfig.hotline}`}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-primary text-on-primary text-sm font-semibold active:scale-98"
                >
                  <span className="material-symbols-outlined text-[20px]">call</span>
                  <span>Call Us: {siteConfig.hotline}</span>
                </a>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-success-leaf text-on-primary text-sm font-semibold active:scale-98"
                >
                  <svg className="w-5 h-5 fill-white shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  <span>WhatsApp Support</span>
                </a>
              </div>
            </nav>
          </div>
          {/* Click outside to close */}
          <div className="flex-1" onClick={closeAllMenus} />
        </div>
      )}
    </header>
  );
}

export function Header() {
  return (
    <React.Suspense fallback={<div className="h-28 bg-surface" />}>
      <HeaderContent />
    </React.Suspense>
  );
}
