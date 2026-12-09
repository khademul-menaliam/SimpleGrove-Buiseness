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
  ChevronLeft,
  ChevronRight,
  User,
  HelpCircle,
  Grid,
  ArrowRight,
  Zap,
  ShieldCheck,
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
  const { itemCount, setIsCartOpen, wishlist } = useCart();
  const { user, isAuthenticated, openAuthModal } = useAuth();

  const [categoriesList, setCategoriesList] = useState<Category[]>(defaultCategories);
  const [expandedMobileCatId, setExpandedMobileCatId] = useState<string | null>(null);
  const [activeMegaCatId, setActiveMegaCatId] = useState<string | null>(defaultCategories[0]?.id || null);
  const [hoveredNavCat, setHoveredNavCat] = useState<{ cat: Category; left: number } | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const tier3BarRef = useRef<HTMLDivElement>(null);
  const tier3NavRef = useRef<HTMLElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoryExpanded, setMobileCategoryExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const hideAt = window.innerWidth < 640 ? 220 : 360;
      const showAt = hideAt - 70;
      setIsScrolled((prev) => (y > hideAt ? true : y < showAt ? false : prev));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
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

    return () => {
      isMounted = false;
      window.removeEventListener("categories-updated", handleCategoriesUpdated);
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
    const trimmed = searchQuery.trim();
    if (trimmed) {
      setIsSearchFocused(false);
      setMobileSearchOpen(false);
      setMobileMenuOpen(false);
      router.push(`/shop?search=${encodeURIComponent(trimmed)}`);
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
    setExpandedMobileCatId(null);
    setHoveredNavCat(null);
  };

  const updateTier3ScrollState = () => {
    const el = tier3NavRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  };

  useEffect(() => {
    updateTier3ScrollState();
    window.addEventListener("resize", updateTier3ScrollState);
    return () => window.removeEventListener("resize", updateTier3ScrollState);
  }, [categoriesList]);

  const scrollTier3Nav = (direction: "left" | "right") => {
    if (tier3NavRef.current) {
      const amount = direction === "left" ? -220 : 220;
      tier3NavRef.current.scrollBy({ left: amount, behavior: "smooth" });
    }
  };

  const activeMegaCategory = useMemo(() => {
    return (
      categoriesList.find((c) => c.id === activeMegaCatId) ||
      categoriesList[0] ||
      null
    );
  }, [categoriesList, activeMegaCatId]);

  return (
    <header className="sticky top-0 z-50 shadow-[0_2px_12px_rgba(0,0,0,0.06)] bg-surface w-full">
      {/* =========================================================================
          TIER 1: SIMPLE TOP UTILITY BAR (collapses on scroll)
          ========================================================================= */}
      <div
        className={`bg-brand text-white overflow-hidden transition-all duration-200 ${
          isScrolled
            ? "max-h-0 py-0 opacity-0 border-b-0 pointer-events-none"
            : "max-h-12 py-1.5 opacity-100 border-b border-white/10"
        }`}
      >
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between text-[11px] sm:text-xs">
          {/* Left: Helpline & FAQ */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href={`tel:${siteConfig.hotline}`}
              className="inline-flex items-center gap-1.5 hover:text-blue-100 font-medium transition-colors"
              aria-label={`Helpline ${siteConfig.hotlineDisplay}`}
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>Helpline: {siteConfig.hotline}</span>
            </a>
            <span className="opacity-40">|</span>
            <Link
              href="/delivery-and-payment"
              onClick={closeAllMenus}
              className="hover:text-blue-100 font-medium transition-colors"
            >
              FAQ
            </Link>
            <span className="hidden sm:inline opacity-40">|</span>
            <Link
              href="/track-order"
              onClick={closeAllMenus}
              className="hidden sm:inline-flex items-center gap-1 hover:text-blue-100 font-medium transition-colors"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Track Order</span>
            </Link>
          </div>

          {/* Right: Follow us on + Social Icons */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden sm:inline text-white/90 font-medium">Follow us on</span>
            <div className="flex items-center gap-2.5">
              <a
                href={siteConfig.social.facebook || "#"}
                target={siteConfig.social.facebook ? "_blank" : undefined}
                rel={siteConfig.social.facebook ? "noopener noreferrer" : undefined}
                aria-label="Facebook"
                className="text-white/90 hover:text-white transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
              <a
                href={siteConfig.social.instagram || "#"}
                target={siteConfig.social.instagram ? "_blank" : undefined}
                rel={siteConfig.social.instagram ? "noopener noreferrer" : undefined}
                aria-label="Instagram"
                className="text-white/90 hover:text-white transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href={siteConfig.social.youtube || "#"}
                target={siteConfig.social.youtube ? "_blank" : undefined}
                rel={siteConfig.social.youtube ? "noopener noreferrer" : undefined}
                aria-label="YouTube"
                className="text-white/90 hover:text-white transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Support"
                className="text-white/90 hover:text-white transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </a>
            </div>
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

          {/* Center: Clean Responsive Pill Search Bar (Searches All Categories) */}
          <div ref={searchContainerRef} className="hidden lg:flex flex-1 max-w-2xl relative">
            <form onSubmit={handleSearchSubmit} className="w-full flex items-center relative">
              <div className="w-full flex items-center bg-surface-subtle rounded-full border border-border-warm focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15 transition-all shadow-2xs overflow-hidden">
                {/* Search Icon */}
                <div className="pl-4 pr-1 flex items-center pointer-events-none text-ink-muted shrink-0">
                  <Search className="w-4 h-4" />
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
                    className="w-full px-2.5 py-2.5 text-xs sm:text-sm bg-transparent text-ink placeholder:text-neutral-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2 text-ink-muted hover:text-brand cursor-pointer p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Submit Search Pill Button */}
                <button
                  type="submit"
                  aria-label="Search"
                  className="h-9.5 m-0.5 px-5 rounded-full bg-brand text-white hover:bg-brand-hover font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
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

          {/* Right: User Actions (Mobile Search Trigger, Sign in, Wishlist, Cart) */}
          <div className="flex items-center gap-3 sm:gap-5 md:gap-6 shrink-0">
            {/* Mobile Search Trigger */}
            <button
              type="button"
              aria-label="Open mobile search"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-ink hover:bg-surface-container transition-colors focus:outline-none cursor-pointer shrink-0"
            >
              {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </button>

            {/* Sign in / Customer Account */}
            {isAuthenticated && user ? (
              <Link
                href={user.role === "admin" ? "/secure-panel" : "/account"}
                title={user.role === "admin" ? "Admin Control Panel" : `Account: ${user.name}`}
                aria-label={user.role === "admin" ? "Admin Control Panel" : "My Account"}
                onClick={closeAllMenus}
                className="group flex flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors focus:outline-none shrink-0"
              >
                <div className="relative flex items-center justify-center">
                  <User className="w-5 h-5 stroke-[1.75] text-brand" />
                </div>
                <span className="hidden sm:block text-[11px] font-medium text-ink-muted group-hover:text-brand max-w-[72px] truncate">
                  {user.role === "admin" ? "Admin" : user.name.split(" ")[0]}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={closeAllMenus}
                title="Sign in"
                aria-label="Sign in"
                className="group flex flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors focus:outline-none cursor-pointer shrink-0"
              >
                <div className="relative flex items-center justify-center">
                  <User className="w-5 h-5 stroke-[1.75]" />
                </div>
                <span className="hidden sm:block text-[11px] font-medium text-ink-muted group-hover:text-brand whitespace-nowrap">
                  Sign in
                </span>
              </Link>
            )}

            {/* Wishlist Link */}
            <Link
              aria-label="Wishlist"
              href="/wishlist"
              onClick={closeAllMenus}
              className="group flex flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors focus:outline-none shrink-0"
              title="Wishlist"
            >
              <div className="relative flex items-center justify-center">
                <Heart className="w-5 h-5 stroke-[1.75]" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-brand text-white text-[10px] flex items-center justify-center font-bold ring-2 ring-white">
                    {wishlist.length}
                  </span>
                )}
              </div>
              <span className="hidden sm:block text-[11px] font-medium text-ink-muted group-hover:text-brand whitespace-nowrap">
                Wishlist
              </span>
            </Link>

            {/* Shopping Cart Button */}
            <button
              type="button"
              aria-label="Open shopping cart"
              onClick={() => setIsCartOpen(true)}
              className="group flex flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors focus:outline-none cursor-pointer shrink-0"
            >
              <div className="relative flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 stroke-[1.75]" />
                {itemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[10px] flex items-center justify-center font-bold ring-2 ring-white shadow-xs">
                    {itemCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:block text-[11px] font-medium text-ink-muted group-hover:text-brand whitespace-nowrap">
                Cart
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
          TIER 3: EVALY-STYLE CATEGORY & QUICK NAVIGATION BAR (DESKTOP)
          ========================================================================= */}
      {pathname !== "/cart" && (
      <div className="hidden lg:block bg-white border-b border-border-warm/80">
        <div
          ref={tier3BarRef}
          onMouseLeave={() => setHoveredNavCat(null)}
          className="relative max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 h-11.5 flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {/* All Categories Dropdown Mega Trigger */}
            <div className="relative group/category-menu shrink-0">
              <button
                type="button"
                className="h-8.5 px-4 rounded-full bg-brand text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-2xs hover:bg-brand-hover transition-colors cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                <span>All Categories</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover/category-menu:rotate-180" />
              </button>

              {/* Evaly-Style 3-Column Desktop Mega Menu */}
              <div className="absolute top-full left-0 pt-2 w-[880px] xl:w-[1060px] max-w-[94vw] opacity-0 translate-y-2 pointer-events-none group-hover/category-menu:opacity-100 group-hover/category-menu:translate-y-0 group-hover/category-menu:pointer-events-auto transition-all duration-200 z-50">
                <div className="bg-white rounded-2xl shadow-2xl border border-border-warm overflow-hidden flex min-h-[340px] max-h-[70vh]">
                  {/* Left Column: Main Categories */}
                  <div className="w-60 xl:w-64 border-r border-gray-100 py-2 overflow-y-auto bg-white shrink-0">
                    {categoriesList.map((cat) => {
                      const isActive = activeMegaCategory?.id === cat.id;
                      return (
                        <Link
                          key={cat.id}
                          href={`/shop?category=${cat.slug}`}
                          prefetch={true}
                          onMouseEnter={() => setActiveMegaCatId(cat.id)}
                          onClick={closeAllMenus}
                          className={`flex items-center justify-between px-4 py-2.5 text-[13px] transition-colors border-l-[3px] ${
                            isActive
                              ? "border-brand bg-surface-subtle text-brand font-bold"
                              : "border-transparent text-ink hover:bg-surface-subtle/70 hover:text-brand font-medium"
                          }`}
                        >
                          <span className="truncate">{cat.name}</span>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? "text-brand" : "text-gray-400"
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </div>

                  {/* Middle Column: Subcategories Grid */}
                  <div className="flex-1 p-5 overflow-y-auto bg-white">
                    {activeMegaCategory ? (
                      <div>
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                            {activeMegaCategory.name}
                          </h3>
                          <Link
                            href={`/shop?category=${activeMegaCategory.slug}`}
                            onClick={closeAllMenus}
                            className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1"
                          >
                            <span>View All</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>

                        {activeMegaCategory.subcategories &&
                        activeMegaCategory.subcategories.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
                            {activeMegaCategory.subcategories.map((sub) => (
                              <Link
                                key={sub.id}
                                href={`/shop?category=${activeMegaCategory.slug}&subCategory=${sub.slug}`}
                                prefetch={true}
                                onClick={closeAllMenus}
                                className="text-[13px] font-medium text-ink/85 hover:text-brand py-1 transition-colors flex items-start gap-2 leading-snug"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-300 shrink-0 mt-1.5" />
                                <span>{sub.name}</span>
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <div className="py-8 text-sm text-ink-muted">
                            <p className="mb-3">
                              Explore all curated products in{" "}
                              <span className="font-semibold text-ink">
                                {activeMegaCategory.name}
                              </span>
                              .
                            </p>
                            <Link
                              href={`/shop?category=${activeMegaCategory.slug}`}
                              onClick={closeAllMenus}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
                            >
                              <span>Browse {activeMegaCategory.name}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>

                  {/* Right Column: Featured Dark Promo Card */}
                  {activeMegaCategory && (
                    <div className="w-64 p-4 bg-white shrink-0 flex">
                      <div className="w-full rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white p-5 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-400">
                            EXPLORE
                          </span>
                          <h4 className="text-lg font-extrabold text-white mt-1 leading-snug">
                            {activeMegaCategory.name}
                          </h4>
                          <p className="text-xs text-slate-300 mt-2 leading-relaxed line-clamp-3">
                            Browse top-rated picks in {activeMegaCategory.name.toLowerCase()} with verified quality.
                          </p>
                        </div>

                        <div className="space-y-3 pt-4">
                          <Link
                            href={`/shop?category=${activeMegaCategory.slug}`}
                            onClick={closeAllMenus}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-bold transition-colors shadow-sm"
                          >
                            <span>Shop now</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>

                          <div className="space-y-1.5 pt-2 border-t border-white/10 text-[11px] text-slate-300">
                            <div className="flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>100% Cash on Delivery</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Truck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>Fast home delivery</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Left Scroll Arrow (Only shown when scrollable left, no block cursor) */}
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => scrollTier3Nav("left")}
                aria-label="Scroll categories left"
                className="w-7 h-7 rounded-full border border-border-warm bg-white hover:border-brand hover:text-brand text-ink flex items-center justify-center shrink-0 transition-colors cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            {/* Scrollable Category & Quick Navigation Links (No Chevron Icons, Compact Spacing) */}
            <nav
              ref={tier3NavRef}
              onScroll={updateTier3ScrollState}
              aria-label="Main Navigation"
              className="flex-1 min-w-0 overflow-x-auto no-scrollbar scroll-smooth flex items-center gap-0.5"
            >
              <Link
                href="/shop"
                prefetch={true}
                onMouseEnter={() => setHoveredNavCat(null)}
                className={`h-8 px-2 rounded-lg text-[12.5px] xl:text-[13px] font-semibold transition-colors whitespace-nowrap inline-flex items-center shrink-0 ${
                  isNavActive("/shop")
                    ? "text-brand bg-brand-soft"
                    : "text-ink/85 hover:text-brand hover:bg-surface-subtle"
                }`}
              >
                All Products
              </Link>

              {categoriesList.map((cat) => {
                const catHref = `/shop?category=${cat.slug}`;
                const active = isNavActive(catHref);
                const hasSubs = cat.subcategories && cat.subcategories.length > 0;
                return (
                  <Link
                    key={cat.id}
                    href={catHref}
                    prefetch={true}
                    onMouseEnter={(e) => {
                      if (!hasSubs || !tier3BarRef.current) {
                        setHoveredNavCat(null);
                        return;
                      }
                      const barRect = tier3BarRef.current.getBoundingClientRect();
                      const itemRect = e.currentTarget.getBoundingClientRect();
                      const left = Math.max(
                        12,
                        Math.min(itemRect.left - barRect.left, barRect.width - 256)
                      );
                      setHoveredNavCat({ cat, left });
                    }}
                    onClick={closeAllMenus}
                    className={`h-8 px-2 rounded-lg text-[12.5px] xl:text-[13px] font-semibold transition-colors whitespace-nowrap inline-flex items-center shrink-0 ${
                      active || hoveredNavCat?.cat.id === cat.id
                        ? "text-brand bg-brand-soft"
                        : "text-ink/85 hover:text-brand hover:bg-surface-subtle"
                    }`}
                  >
                    {cat.name}
                  </Link>
                );
              })}

              <Link
                href="/flash-sale"
                prefetch={true}
                onMouseEnter={() => setHoveredNavCat(null)}
                className={`h-8 px-2 rounded-lg text-[12.5px] xl:text-[13px] font-bold transition-colors whitespace-nowrap inline-flex items-center gap-1 shrink-0 ${
                  isNavActive("/flash-sale")
                    ? "text-white bg-brand"
                    : "text-brand hover:bg-brand-soft"
                }`}
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>Flash Sale</span>
              </Link>

              {mainNavigation
                .filter((item) => item.href === "/trending" || item.href === "/affiliate")
                .map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    onMouseEnter={() => setHoveredNavCat(null)}
                    className={`h-8 px-2 rounded-lg text-[12.5px] xl:text-[13px] font-semibold transition-colors whitespace-nowrap inline-flex items-center shrink-0 ${
                      isNavActive(item.href)
                        ? "text-brand bg-brand-soft"
                        : "text-ink/85 hover:text-brand hover:bg-surface-subtle"
                    }`}
                  >
                    {item.title}
                  </Link>
                ))}
            </nav>

            {/* Right Scroll Arrow (Only shown when scrollable right, no block cursor) */}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => scrollTier3Nav("right")}
                aria-label="Scroll categories right"
                className="w-7 h-7 rounded-full border border-border-warm bg-white hover:border-brand hover:text-brand text-ink flex items-center justify-center shrink-0 transition-colors cursor-pointer shadow-2xs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Unclipped Shaddho-Style Submenu Dropdown on Category Hover */}
          {hoveredNavCat && hoveredNavCat.cat.subcategories?.length > 0 && (
            <div
              style={{ left: `${hoveredNavCat.left}px` }}
              className="absolute top-full pt-1.5 w-60 z-50 animate-fade-in"
            >
              <div className="bg-white rounded-xl shadow-xl border border-border-warm py-2 px-1.5">
                <div className="px-2.5 py-1.5 mb-1 border-b border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted">
                    {hoveredNavCat.cat.name}
                  </span>
                  <Link
                    href={`/shop?category=${hoveredNavCat.cat.slug}`}
                    onClick={closeAllMenus}
                    className="text-[11px] font-bold text-brand hover:underline"
                  >
                    All
                  </Link>
                </div>
                <div className="flex flex-col gap-0.5 max-h-72 overflow-y-auto">
                  {hoveredNavCat.cat.subcategories.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/shop?category=${hoveredNavCat.cat.slug}&subCategory=${sub.slug}`}
                      prefetch={true}
                      onClick={closeAllMenus}
                      className="px-2.5 py-1.5 rounded-lg text-[13px] font-medium text-ink/85 hover:text-brand hover:bg-brand-soft/60 transition-colors flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-300 shrink-0" />
                      <span>{sub.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Right: Direct Quick Help */}
          <div className="flex items-center text-[12.5px] xl:text-[13px] font-semibold shrink-0">
            <Link
              href="/contact"
              prefetch={true}
              className="h-8 px-2 rounded-lg hover:text-brand hover:bg-surface-subtle transition-colors inline-flex items-center gap-1.5 text-ink-muted whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4 text-brand" />
              <span>Need Help?</span>
            </Link>
          </div>
        </div>
      </div>
      )}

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
                  href="/track-order"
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
