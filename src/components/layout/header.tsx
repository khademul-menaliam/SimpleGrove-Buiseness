"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Phone,
  Truck,
  Search,
  Heart,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  ChevronUp,
  User,
  HelpCircle,
  Grid,
  ArrowRight,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { mainNavigation } from "@/config/navigation";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { products } from "@/data/products";
import { categories as defaultCategories } from "@/data/categories";
import { Category } from "@/types/category";
import { useAuth } from "@/context/auth-context";

function HeaderContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { itemCount, subtotal, setIsCartOpen, wishlist } = useCart();
  const { user, isAuthenticated, openAuthModal } = useAuth();

  const [categoriesList, setCategoriesList] = useState<Category[]>(defaultCategories);
  const [expandedMobileCatId, setExpandedMobileCatId] = useState<string | null>(null);
  const [expandedDesktopCatId, setExpandedDesktopCatId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoryExpanded, setMobileCategoryExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  // Load dynamic categories from backend API
  useEffect(() => {
    let isMounted = true;
    async function loadDynamicCategories() {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.categories) && isMounted) {
            setCategoriesList(data.categories);
          }
        }
      } catch {
        // Fallback is already initialized
      }
    }
    loadDynamicCategories();

    const handleCategoriesUpdated = () => {
      loadDynamicCategories();
    };
    window.addEventListener("categories-updated", handleCategoriesUpdated);
    window.addEventListener("focus", handleCategoriesUpdated);

    return () => {
      isMounted = false;
      window.removeEventListener("categories-updated", handleCategoriesUpdated);
      window.removeEventListener("focus", handleCategoriesUpdated);
    };
  }, []);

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

  // Handle clicking outside search suggestions
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSearchFocused(false);
        setMobileSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchFocused(false);
      setMobileSearchOpen(false);
      setMobileMenuOpen(false);
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Instant live suggestions as user types in search bar
  const liveSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    return products
      .filter((p) => {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q))
        );
      })
      .slice(0, 5);
  }, [searchQuery]);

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
    setIsSearchFocused(false);
    setMobileSearchOpen(false);
    setExpandedDesktopCatId(null);
    setExpandedMobileCatId(null);
  };

  return (
    <header className="sticky top-0 z-50 shadow-[0_2px_12px_rgba(0,0,0,0.06)] bg-surface w-full">
      {/* =========================================================================
          TIER 1: TOP UTILITY & ANNOUNCEMENT BAR
          ========================================================================= */}
      <div className="bg-primary text-on-primary py-1 border-b border-white/10">
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between font-label-md text-[11px] sm:text-xs">
          {/* Left: Hotline & COD Assurance */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-secondary" />
              <a
                href={`tel:${siteConfig.hotline}`}
                className="hover:underline font-bold"
                aria-label={`Hotline call ${siteConfig.hotlineDisplay}`}
              >
                Hotline: {siteConfig.hotline}
              </a>
            </div>
            <span className="opacity-40 hidden md:inline">|</span>
            <span className="hidden md:inline text-on-primary/90">
              Cash on Delivery Available Nationwide
            </span>
          </div>

          {/* Center / Assurance */}
          <div className="hidden lg:flex items-center gap-2 text-on-primary/90">
            <span>⚡ 100% Authentic Products • Fast Nationwide Delivery</span>
          </div>

          {/* Right: Quick Utility Links (Track Order, WhatsApp) */}
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/account"
              onClick={closeAllMenus}
              className="hover:text-secondary transition-colors flex items-center gap-1.5 font-medium"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Track Order</span>
            </Link>
            <span className="opacity-40">|</span>
            <a
              className="flex items-center gap-1.5 text-secondary hover:text-on-primary transition-colors font-semibold"
              href={siteConfig.whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              aria-label="WhatsApp Support"
            >
              <svg className="w-3.5 h-3.5 fill-[#25D366] shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* =========================================================================
          TIER 2: MAIN BRAND, CENTRAL SEARCH & USER ACTIONS BAR
          ========================================================================= */}
      <div className="h-15 sm:h-17 bg-surface-card border-b border-border-warm/70">
        <div className="h-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between gap-2 sm:gap-4 md:gap-6">
          {/* Left: Mobile Menu Toggle & Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-1.5 sm:p-2 rounded-xl text-primary hover:bg-stone-100 transition-colors outline-none focus:outline-none focus:ring-0 select-none cursor-pointer shrink-0"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>

            <Link
              href="/"
              onClick={closeAllMenus}
              className="flex items-center group outline-none focus:outline-none focus:ring-0 focus-visible:outline-none ring-0 select-none cursor-pointer"
              aria-label={`${siteConfig.name} Home`}
            >
              <div className="relative h-8 sm:h-9 w-28 sm:w-32 flex items-center">
                <Image
                  src={siteConfig.logo.src}
                  alt={siteConfig.logo.alt}
                  fill
                  priority
                  className="object-contain object-left group-hover:opacity-90 transition-opacity"
                  sizes="(max-width: 640px) 112px, 128px"
                />
              </div>
            </Link>
          </div>

          {/* Center: Open Wide Desktop Search Bar with Live Suggestions */}
          <div ref={searchContainerRef} className="hidden lg:flex flex-1 max-w-2xl relative">
            <form onSubmit={handleSearchSubmit} className="w-full flex items-center relative">
              <div className="w-full flex items-center bg-surface-subtle rounded-xl border border-border-warm/90 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-2xs overflow-hidden">
                {/* Search Icon */}
                <div className="pl-3.5 pr-1 flex items-center pointer-events-none text-muted-olive">
                  <Search className="w-4.5 h-4.5" />
                </div>

                {/* Main Search Input */}
                <div className="flex-1 relative flex items-center">
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search products, baby care, flasks, gadgets..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    className="w-full px-2.5 py-2.5 text-xs sm:text-sm bg-transparent text-on-surface placeholder:text-neutral-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2 text-muted-olive hover:text-primary cursor-pointer p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Submit Search Button */}
                <button
                  type="submit"
                  aria-label="Search"
                  className="h-10 px-4 bg-primary text-on-primary hover:bg-success-leaf font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span className="hidden xl:inline">Search</span>
                </button>
              </div>
            </form>

            {/* Live Instant Suggestions Dropdown Card */}
            {isSearchFocused && liveSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-surface-card rounded-2xl shadow-2xl border border-border-warm p-3 z-50 animate-fade-in divide-y divide-border-warm/60">
                <div className="flex items-center justify-between px-2 pb-2">
                  <span className="text-[11px] uppercase tracking-wider text-muted-olive font-bold">
                    Suggested Products ({liveSuggestions.length})
                  </span>
                  <span className="text-[10px] text-secondary font-semibold">Live Autocomplete</span>
                </div>
                <div className="flex flex-col gap-1 pt-1.5 max-h-80 overflow-y-auto">
                  {liveSuggestions.map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}`}
                      onClick={closeAllMenus}
                      className="flex items-center justify-between p-2 hover:bg-surface-subtle rounded-xl transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-surface-subtle shrink-0 border border-border-warm">
                          <Image
                            src={product.images[0]?.url || "/brand/logo.svg"}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-primary group-hover:text-success-leaf transition-colors truncate">
                            {product.name}
                          </p>
                          <p className="text-[10px] text-muted-olive truncate">
                            {product.categoryName || "Essentials"} • SKU: {product.sku}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 pl-3">
                        <span className="text-xs sm:text-sm font-bold text-primary font-price-md block">
                          {formatPrice(product.price)}
                        </span>
                        {product.compareAtPrice && product.compareAtPrice > product.price && (
                          <span className="text-[10px] text-muted-olive line-through block">
                            {formatPrice(product.compareAtPrice)}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSearchFocused(false);
                      router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
                    }}
                    className="text-xs text-primary font-bold hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>View all matching results in Shop</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: User Actions (Mobile Search Trigger, Wishlist, Account, Cart) */}
          <div className="flex items-center gap-1 sm:gap-2 md:gap-2.5 shrink-0">
            {/* Mobile Search Trigger */}
            <button
              type="button"
              aria-label="Open mobile search"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="lg:hidden w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-primary hover:bg-surface-container transition-colors focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shrink-0"
            >
              {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </button>

            {/* Wishlist Link */}
            <Link
              aria-label="Wishlist"
              href="/wishlist"
              onClick={closeAllMenus}
              className="relative w-8.5 h-8.5 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-primary hover:bg-surface-container transition-colors focus:outline-none focus:ring-2 focus:ring-primary border border-border-warm/60 shadow-2xs shrink-0"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-0.5 rounded-full bg-secondary text-on-secondary font-label-sm text-[9px] sm:text-[10px] flex items-center justify-center font-bold shadow-xs">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Customer Account / Auth Modal Trigger */}
            {isAuthenticated && user ? (
              <Link
                href={user.role === "admin" ? "/secure-panel" : "/account"}
                title={user.role === "admin" ? "Admin Control Panel" : `Account: ${user.name}`}
                aria-label={user.role === "admin" ? "Admin Control Panel" : "My Account"}
                onClick={closeAllMenus}
                className="relative w-8.5 h-8.5 sm:w-auto sm:h-9 md:h-10 sm:px-2.5 md:px-3 rounded-xl flex items-center justify-center gap-1.5 bg-primary/10 hover:bg-primary/15 text-primary font-bold text-xs transition-colors border border-primary/20 focus:outline-none focus:ring-2 focus:ring-primary shrink-0"
              >
                <User className="w-4.5 h-4.5 text-primary shrink-0" />
                <span className="hidden md:inline text-xs max-w-[90px] truncate">
                  {user.role === "admin" ? "Admin Panel" : user.name.split(" ")[0]}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                title="Login or Register"
                aria-label="Login or Register"
                className="relative w-8.5 h-8.5 sm:w-auto sm:h-9 md:h-10 sm:px-2.5 md:px-3 rounded-xl flex items-center justify-center gap-1.5 bg-surface-subtle hover:bg-surface-container text-primary font-bold text-xs transition-colors border border-border-warm/80 shadow-2xs focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shrink-0"
              >
                <User className="w-4.5 h-4.5 text-primary shrink-0" />
                <span className="hidden md:inline text-xs whitespace-nowrap">
                  Log In
                </span>
              </button>
            )}

            {/* Shopping Cart Button */}
            <button
              type="button"
              aria-label="Open shopping cart"
              onClick={() => setIsCartOpen(true)}
              className="relative w-8.5 h-8.5 sm:w-auto sm:h-9 md:h-10 sm:px-2.5 md:px-3 rounded-xl bg-primary text-on-primary hover:bg-success-leaf transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-primary flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer shrink-0"
            >
              <ShoppingCart className="w-4.5 h-4.5 text-on-primary" />
              <span className="hidden sm:inline font-bold text-xs whitespace-nowrap">
                Cart {itemCount > 0 ? `(${itemCount})` : ""}
              </span>
              {itemCount > 0 && (
                <span className="sm:hidden absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-secondary text-on-secondary font-label-sm text-[9.5px] flex items-center justify-center font-bold shadow-xs">
                  {itemCount}
                </span>
              )}
              <span className="hidden xl:inline text-xs opacity-90">
                • {formatPrice(subtotal)}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Bar */}
        {mobileSearchOpen && (
          <div className="lg:hidden bg-surface-card border-t border-border-warm px-3 py-2.5 animate-fade-in shadow-lg">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4.5 h-4.5 absolute left-3 top-2.5 text-muted-olive" />
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  placeholder="Search products or models..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-2.5 text-muted-olive"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 bg-primary text-on-primary rounded-xl font-bold text-xs shrink-0 cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* =========================================================================
          TIER 3: CATEGORY MEGA-NAVIGATION BAR (DESKTOP)
          ========================================================================= */}
      <div className="hidden lg:block bg-surface-subtle border-b border-border-warm/70">
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 h-11 flex items-center justify-between">
          <div className="flex items-center gap-2 xl:gap-3">
            {/* All Categories Dropdown Mega Trigger */}
            <div className="relative group/category-menu">
              <button
                type="button"
                className="h-8 px-3.5 rounded-lg bg-primary text-on-primary font-bold text-xs inline-flex items-center gap-1.5 shadow-2xs hover:bg-success-leaf transition-colors cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                <span>All Categories</span>
                <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover/category-menu:rotate-180" />
              </button>

              {/* Desktop Categories Dropdown Panel */}
              <div className="absolute top-full left-0 pt-2 w-[340px] sm:w-[360px] opacity-0 translate-y-2 pointer-events-none group-hover/category-menu:opacity-100 group-hover/category-menu:translate-y-0 group-hover/category-menu:pointer-events-auto transition-all duration-200 z-50">
                <div className="bg-surface-card rounded-2xl shadow-2xl border border-border-warm/90 p-3">
                  <div className="rounded-2xl border border-stone-200/80 overflow-hidden bg-stone-50/40 p-2.5 space-y-2.5">
                    {/* Header */}
                    <div className="flex items-center justify-between px-1.5 pt-0.5 text-xs font-bold text-primary">
                      <span className="flex items-center gap-2">
                        <Grid className="w-4 h-4 text-emerald-700" />
                        <span className="text-xs sm:text-sm font-bold text-stone-900">Categories & Subcategories</span>
                      </span>
                      <ChevronUp className="w-4 h-4 text-stone-500" />
                    </div>

                    {/* Single Column Clean Structured Stack */}
                    <div className="space-y-2 max-h-[62vh] overflow-y-auto pr-0.5">
                      {categoriesList.map((cat) => {
                        const hasSubs = cat.subcategories && cat.subcategories.length > 0;
                        const isExpanded = (expandedDesktopCatId ?? categoriesList[0]?.id) === cat.id;
                        return (
                          <div
                            key={cat.id}
                            className="rounded-2xl border border-stone-200/90 overflow-hidden bg-white hover:border-emerald-300/90 transition-all shadow-2xs"
                          >
                            <div
                              onClick={() => {
                                if (hasSubs) {
                                  setExpandedDesktopCatId(isExpanded ? "" : cat.id);
                                }
                              }}
                              className={`flex items-center justify-between px-3 py-2.5 transition-colors ${
                                hasSubs ? "cursor-pointer hover:bg-stone-50/70" : ""
                              }`}
                            >
                              <Link
                                href={`/shop?category=${cat.slug}`}
                                prefetch={true}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  closeAllMenus();
                                }}
                                className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold text-stone-800 hover:text-emerald-700 transition-colors group/cat"
                              >
                                <span className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover/cat:bg-emerald-600 group-hover/cat:text-white transition-colors">
                                  <Grid className="w-4 h-4" />
                                </span>
                                <span className="truncate group-hover/cat:underline underline-offset-2">{cat.name}</span>
                              </Link>

                              {hasSubs && (
                                <div
                                  className="flex-1 flex items-center justify-end pl-2 text-stone-400 hover:text-emerald-700"
                                  aria-label={`Toggle ${cat.name} subcategories`}
                                >
                                  <ChevronDown
                                    className={`w-4 h-4 transition-transform duration-200 ${
                                      isExpanded ? "rotate-180 text-emerald-700" : "text-stone-400"
                                    }`}
                                  />
                                </div>
                              )}
                            </div>

                            {/* Clean vertical subcategory links when expanded */}
                            {hasSubs && isExpanded && (
                              <div className="px-4 pb-3 pt-1 border-t border-stone-100 bg-white flex flex-col gap-2 animate-fade-in">
                                {cat.subcategories.map((sub) => (
                                  <Link
                                    key={sub.id}
                                    href={`/shop?category=${cat.slug}&subCategory=${sub.slug}`}
                                    prefetch={true}
                                    onClick={closeAllMenus}
                                    className="text-xs font-medium text-stone-600 hover:text-emerald-700 flex items-center gap-2.5 py-0.5 transition-colors group/sub"
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 group-hover/sub:bg-emerald-600 transition-colors" />
                                    <span className="group-hover/sub:translate-x-0.5 transition-transform duration-150 truncate">{sub.name}</span>
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* View All Catalog Items Full-Width Button */}
                    <Link
                      href="/shop"
                      prefetch={true}
                      onClick={closeAllMenus}
                      className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-bold hover:bg-success-leaf transition-colors shadow-2xs mt-1"
                    >
                      <span>View All Catalog Items</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle Divider */}
            <div className="h-4 w-[1px] bg-stone-300/80 mx-0.5" />

            {/* Direct Navigation Links */}
            <nav aria-label="Main Navigation" className="flex items-center gap-1 xl:gap-1.5">
              {mainNavigation.map((item) => {
                const active = isNavActive(item.href);
                if (item.title === "Categories") return null;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    className={`h-8 px-2.5 sm:px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap inline-flex items-center gap-1.5 ${
                      active
                        ? "text-primary font-bold bg-primary/10 border border-primary/15 shadow-2xs"
                        : item.badge === "HOT"
                        ? "text-secondary hover:bg-secondary/10"
                        : "text-stone-700 hover:text-primary hover:bg-stone-200/50"
                    }`}
                  >
                    <span>{item.title}</span>
                    {item.badge && (
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                          item.badge === "HOT"
                            ? "bg-secondary text-on-secondary animate-pulse"
                            : "bg-primary text-on-primary"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Direct Quick Help */}
          <div className="flex items-center text-xs font-medium">
            <Link
              href="/contact"
              prefetch={true}
              className="h-8 px-2.5 rounded-lg hover:text-primary hover:bg-stone-200/50 transition-colors inline-flex items-center gap-1.5 text-stone-600 font-semibold"
            >
              <HelpCircle className="w-4 h-4 text-primary" />
              <span>Need Help?</span>
            </Link>
          </div>
        </div>
      </div>

      {/* =========================================================================
          MOBILE OFF-CANVAS DRAWER MENU
          ========================================================================= */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Full-screen Dark Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in"
            onClick={closeAllMenus}
            aria-hidden="true"
          />

          {/* Slide-over Drawer Sheet */}
          <div
            className="relative w-[310px] sm:w-[350px] max-w-[85vw] h-full bg-white shadow-2xl z-10 flex flex-col justify-between overflow-hidden border-r border-stone-200 animate-slide-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header: Brand Logo & Close Button */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-stone-100 bg-stone-50/60 shrink-0">
              <Link href="/" onClick={closeAllMenus} className="flex items-center">
                <div className="relative h-7 w-28">
                  <Image
                    src={siteConfig.logo.src}
                    alt={siteConfig.logo.alt}
                    fill
                    className="object-contain object-left"
                    sizes="112px"
                  />
                </div>
              </Link>
              <button
                type="button"
                onClick={closeAllMenus}
                className="w-8 h-8 rounded-full bg-stone-100 text-stone-500 hover:text-stone-900 hover:bg-stone-200 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Scrollable Navigation Body */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {/* Dynamic Categories & Subcategories Accordion */}
              <div className="rounded-xl border border-stone-200/80 overflow-hidden bg-stone-50/40">
                <button
                  type="button"
                  onClick={() => setMobileCategoryExpanded((prev) => !prev)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold text-primary hover:bg-stone-100/70 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Grid className="w-4 h-4 text-emerald-700" />
                    <span>Categories & Subcategories</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-400 transition-transform duration-200 ${
                      mobileCategoryExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {mobileCategoryExpanded && (
                  <div className="p-2 pt-0 flex flex-col gap-1.5">
                    {categoriesList.map((cat) => {
                      const isExpanded = expandedMobileCatId === cat.id;
                      const hasSub = cat.subcategories && cat.subcategories.length > 0;
                      return (
                        <div key={cat.id} className="rounded-2xl border border-stone-200/90 overflow-hidden bg-white shadow-2xs hover:border-emerald-300/90 transition-all">
                          <div
                            onClick={() => {
                              if (hasSub) {
                                setExpandedMobileCatId(isExpanded ? null : cat.id);
                              }
                            }}
                            className={`flex items-center justify-between px-3 py-2.5 transition-colors ${
                              hasSub ? "cursor-pointer hover:bg-stone-50/70" : ""
                            }`}
                          >
                            <Link
                              href={`/shop?category=${cat.slug}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                closeAllMenus();
                              }}
                              className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold text-stone-800 hover:text-emerald-700 transition-colors group/catname"
                            >
                              <span className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover/catname:bg-emerald-600 group-hover/catname:text-white transition-colors">
                                <Grid className="w-4 h-4" />
                              </span>
                              <span className="truncate group-hover/catname:underline underline-offset-2">{cat.name}</span>
                            </Link>

                            {hasSub && (
                              <div
                                className="flex-1 flex items-center justify-end pl-2 text-stone-400 hover:text-emerald-700"
                                aria-label={`Toggle ${cat.name} subcategories`}
                              >
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform duration-200 ${
                                    isExpanded ? "rotate-180 text-emerald-700" : "text-stone-400"
                                  }`}
                                />
                              </div>
                            )}
                          </div>

                          {/* Subcategories list when expanded */}
                          {hasSub && isExpanded && (
                            <div className="px-4 pb-3 pt-1 border-t border-stone-100 bg-white flex flex-col gap-2 animate-fade-in">
                              {cat.subcategories.map((sub) => (
                                <Link
                                  key={sub.id}
                                  href={`/shop?category=${cat.slug}&subCategory=${sub.slug}`}
                                  onClick={closeAllMenus}
                                  className="text-xs font-medium text-stone-600 hover:text-emerald-700 flex items-center gap-2.5 py-0.5 transition-colors group/sub"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 group-hover/sub:bg-emerald-600 transition-colors" />
                                  <span className="group-hover/sub:translate-x-0.5 transition-transform duration-150 truncate">{sub.name}</span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <Link
                      href="/shop"
                      onClick={closeAllMenus}
                      className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-bold hover:bg-success-leaf transition-colors shadow-2xs mt-1"
                    >
                      <span>View All Catalog Items</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Navigation Links */}
              <nav aria-label="Mobile Navigation Links" className="flex flex-col divide-y divide-stone-100">
                {mainNavigation.map((item) => {
                  if (item.title === "Categories") return null;
                  const active = isNavActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeAllMenus}
                      className={`flex items-center justify-between py-2.5 px-2 text-xs font-bold transition-colors ${
                        active
                          ? "text-primary font-extrabold"
                          : "text-stone-700 hover:text-primary"
                      }`}
                    >
                      <span>{item.title}</span>
                      {item.badge && (
                        <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-semibold">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Quick Links Row: Wishlist & Track Order */}
              <div className="pt-2 border-t border-stone-100 grid grid-cols-2 gap-2">
                <Link
                  href="/wishlist"
                  onClick={closeAllMenus}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-50/80 border border-stone-200/50 hover:bg-stone-100/70 transition-colors"
                >
                  <Heart className="w-4.5 h-4.5 text-rose-500" />
                  <div>
                    <p className="text-xs font-bold text-primary">Wishlist</p>
                    <p className="text-[10px] text-stone-500">{wishlist.length} item(s)</p>
                  </div>
                </Link>

                <Link
                  href="/account"
                  onClick={closeAllMenus}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-50/80 border border-stone-200/50 hover:bg-stone-100/70 transition-colors"
                >
                  <Truck className="w-4.5 h-4.5 text-secondary" />
                  <div>
                    <p className="text-xs font-bold text-primary">Track Order</p>
                    <p className="text-[10px] text-stone-500">Live courier</p>
                  </div>
                </Link>
              </div>

              {/* Contact Actions: Call Hotline & WhatsApp */}
              <div className="pt-2 border-t border-stone-100 grid grid-cols-2 gap-2">
                <a
                  href={`tel:${siteConfig.hotline}`}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-stone-100 text-primary hover:bg-stone-200/80 text-xs font-bold transition-colors"
                >
                  <Phone className="w-4 h-4 text-primary" />
                  <span>Call Hotline</span>
                </a>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#25D366]/10 text-emerald-800 border border-[#25D366]/20 hover:bg-[#25D366]/20 text-xs font-bold transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-[#25D366] shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
          {/* Click outside to close */}
          <div className="flex-1" onClick={closeAllMenus} />
        </div>
      )}
    </header>
  );
}

export function HeaderSkeleton() {
  return (
    <header className="sticky top-0 z-50 shadow-[0_2px_12px_rgba(0,0,0,0.06)] bg-surface w-full animate-pulse">
      {/* Tier 1: Top Utility Bar */}
      <div className="bg-primary text-on-primary py-1 border-b border-white/10">
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between text-[11px] sm:text-xs h-[18px]">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="h-3 w-28 bg-white/25 rounded" />
            <span className="opacity-40 hidden md:inline">|</span>
            <div className="h-3 w-48 bg-white/20 rounded hidden md:block" />
          </div>
          <div className="hidden lg:block h-3 w-64 bg-white/20 rounded" />
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="h-3 w-20 bg-white/25 rounded" />
            <span className="opacity-40">|</span>
            <div className="h-3 w-16 bg-white/25 rounded" />
          </div>
        </div>
      </div>

      {/* Tier 2: Main Brand, Central Search & User Actions Bar */}
      <div className="h-15 sm:h-17 bg-surface-card border-b border-border-warm/70">
        <div className="h-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between gap-2 sm:gap-4 md:gap-6">
          {/* Logo & Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-stone-200 lg:hidden" />
            <div className="h-8 sm:h-9 w-32 sm:w-40 bg-stone-200/90 rounded-lg" />
          </div>

          {/* Central Search Bar (Medium & Large screens) */}
          <div className="flex-1 max-w-2xl hidden md:block">
            <div className="w-full h-11 bg-stone-100 border border-stone-200/80 rounded-full flex items-center px-4 justify-between">
              <div className="h-3.5 w-48 bg-stone-200 rounded" />
              <div className="h-4 w-4 bg-stone-300 rounded-full" />
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-stone-100" />
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-stone-100" />
            <div className="h-9 sm:h-10 w-20 sm:w-24 rounded-xl bg-stone-100 hidden sm:block" />
          </div>
        </div>
      </div>

      {/* Tier 3: Category & Navigation Links Bar (Desktop Only) */}
      <div className="hidden lg:block bg-surface border-b border-stone-200/80 h-10">
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 h-full flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="h-7 w-36 bg-primary/15 rounded-lg" />
            <div className="flex items-center gap-4">
              <div className="h-3.5 w-20 bg-stone-200 rounded" />
              <div className="h-3.5 w-24 bg-stone-200 rounded" />
              <div className="h-3.5 w-20 bg-stone-200 rounded" />
              <div className="h-3.5 w-20 bg-stone-200 rounded" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-3.5 w-16 bg-stone-200 rounded" />
          </div>
        </div>
      </div>
    </header>
  );
}

export function Header() {
  return (
    <React.Suspense fallback={<HeaderSkeleton />}>
      <HeaderContent />
    </React.Suspense>
  );
}
