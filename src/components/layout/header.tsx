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
  ChevronRight,
  User,
  HelpCircle,
  ArrowRight,
  Zap,
  ShieldCheck,
  MapPin,
  MoreHorizontal,
  MessageCircle,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { products } from "@/data/products";
import { categories as defaultCategories } from "@/data/categories";
import { Category } from "@/types/category";
import { useAuth } from "@/context/auth-context";

function HeaderContent({ initialCategories }: { initialCategories?: Category[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { itemCount, setIsCartOpen, wishlist } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [categoriesList, setCategoriesList] = useState<Category[]>(
    initialCategories && initialCategories.length > 0 ? initialCategories : defaultCategories
  );
  const [expandedMobileCatId, setExpandedMobileCatId] = useState<string | null>(null);
  const [activeMegaCatId, setActiveMegaCatId] = useState<string | null>(
    (initialCategories && initialCategories[0]?.id) || defaultCategories[0]?.id || null
  );
  const [hoveredNavCat, setHoveredNavCat] = useState<{ cat: Category; left: number } | null>(null);
  const tier3BarRef = useRef<HTMLDivElement>(null);
  const tier3WrapperRef = useRef<HTMLDivElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [isCategoryBarPinned, setIsCategoryBarPinned] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      if (!tier3WrapperRef.current || window.innerWidth < 1024) {
        setIsCategoryBarPinned(false);
        return;
      }
      const rect = tier3WrapperRef.current.getBoundingClientRect();
      setIsCategoryBarPinned(rect.top <= 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  // Load dynamic categories only if not provided by server layout, or on live update event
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
    if (!initialCategories || initialCategories.length === 0) {
      loadDynamicCategories();
    }

    const handleCategoriesUpdated = () => {
      loadDynamicCategories();
    };
    window.addEventListener("categories-updated", handleCategoriesUpdated);

    return () => {
      isMounted = false;
      window.removeEventListener("categories-updated", handleCategoriesUpdated);
    };
  }, [initialCategories]);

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

  // Handle clicking outside search suggestions and more dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchFocused(false);
      }
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setMoreMenuOpen(false);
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
        setMoreMenuOpen(false);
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
    setMoreMenuOpen(false);
  };

  const activeMegaCategory = useMemo(() => {
    return (
      categoriesList.find((c) => c.id === activeMegaCatId) ||
      categoriesList[0] ||
      null
    );
  }, [categoriesList, activeMegaCatId]);

  return (
    <header className="sticky top-0 z-40 lg:relative bg-surface w-full">
      {/* =========================================================================
          MAIN BRAND, CENTRAL SEARCH & USER ACTIONS BAR
          ========================================================================= */}
      <div className="relative z-[45] h-[56px] lg:h-[78px] bg-surface-card border-b border-border-warm/70">
        <div className="relative h-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between gap-2 sm:gap-4 md:gap-6">
          {/* Left: Mobile Menu Toggle & Brand Logo (Centered on Mobile, Left on Desktop) */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden -ml-1.5 p-2 rounded-xl text-ink hover:bg-surface-subtle transition-colors outline-none select-none cursor-pointer shrink-0"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="w-5.5 h-5.5" />
            </button>

            <Link
              href="/"
              onClick={closeAllMenus}
              className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 flex items-center group outline-none select-none cursor-pointer"
              aria-label={`${siteConfig.name} Home`}
            >
              <div className="relative h-8 sm:h-9 w-28 sm:w-36 flex items-center">
                <Image
                  src={siteConfig.logo.src}
                  alt={siteConfig.logo.alt}
                  fill
                  priority
                  className="object-contain object-center lg:object-left group-hover:opacity-90 transition-opacity"
                  sizes="(max-width: 640px) 112px, 144px"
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

          {/* Right: User Actions (Mobile Search Trigger, Track Order, Sign in, Wishlist, Cart, More) */}
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-5 shrink-0">
            {/* Mobile Search Trigger */}
            <button
              type="button"
              aria-label="Open mobile search"
              onClick={() => setMobileSearchOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-ink hover:bg-surface-subtle transition-colors focus:outline-none cursor-pointer shrink-0"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Track Order (Desktop) */}
            <Link
              href="/track-order"
              onClick={closeAllMenus}
              className="hidden lg:flex flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors shrink-0"
            >
              <MapPin className="w-5 h-5 stroke-[1.75]" />
              <span className="text-[11px] font-medium text-ink-muted hover:text-brand whitespace-nowrap">
                Track Order
              </span>
            </Link>

            {/* Sign in / Customer Account (Mobile + Desktop) */}
            {isAuthenticated && user ? (
              <Link
                href={user.role === "admin" ? "/secure-panel" : "/account"}
                title={user.role === "admin" ? "Admin Control Panel" : `Account: ${user.name}`}
                aria-label={user.role === "admin" ? "Admin Control Panel" : "My Account"}
                onClick={closeAllMenus}
                className="flex group flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors focus:outline-none shrink-0 p-1 lg:p-0"
              >
                <User className="w-5 h-5 stroke-[1.75] text-brand" />
                <span className="hidden lg:block text-[11px] font-medium text-ink-muted group-hover:text-brand max-w-[72px] truncate">
                  {user.role === "admin" ? "Admin" : user.name.split(" ")[0]}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={closeAllMenus}
                title="Sign in"
                aria-label="Sign in"
                className="flex group flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors focus:outline-none cursor-pointer shrink-0 p-1 lg:p-0"
              >
                <User className="w-5 h-5 stroke-[1.75]" />
                <span className="hidden lg:block text-[11px] font-medium text-ink-muted group-hover:text-brand whitespace-nowrap">
                  Sign in
                </span>
              </Link>
            )}

            {/* Wishlist Link (Desktop) */}
            <Link
              aria-label="Wishlist"
              href="/wishlist"
              onClick={closeAllMenus}
              className="hidden lg:flex group flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors focus:outline-none shrink-0"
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
              <span className="text-[11px] font-medium text-ink-muted group-hover:text-brand whitespace-nowrap">
                Wishlist
              </span>
            </Link>

            {/* Shopping Cart Button */}
            <button
              type="button"
              aria-label="Open shopping cart"
              onClick={() => setIsCartOpen(true)}
              className="group flex flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors focus:outline-none cursor-pointer shrink-0 p-1 lg:p-0"
            >
              <div className="relative flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 stroke-[1.75]" />
                {itemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[10px] flex items-center justify-center font-bold ring-2 ring-white shadow-xs">
                    {itemCount}
                  </span>
                )}
              </div>
              <span className="hidden lg:block text-[11px] font-medium text-ink-muted group-hover:text-brand whitespace-nowrap">
                Cart
              </span>
            </button>

            {/* More Dropdown (Desktop: Hotline, WhatsApp, Help & Policies) */}
            <div ref={moreMenuRef} className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                aria-expanded={moreMenuOpen}
                className="group flex flex-col items-center justify-center gap-0.5 text-ink hover:text-brand transition-colors focus:outline-none cursor-pointer shrink-0"
              >
                <MoreHorizontal className="w-5 h-5 stroke-[1.75]" />
                <span className="text-[11px] font-medium text-ink-muted group-hover:text-brand whitespace-nowrap">
                  More
                </span>
              </button>

              {moreMenuOpen && (
                <div className="absolute top-full right-0 mt-3 w-60 rounded-xl border border-border-warm bg-white py-2 text-sm shadow-xl z-50 animate-fade-in">
                  <a
                    href={`tel:${siteConfig.hotline}`}
                    className="flex items-center gap-2.5 px-4 py-2 font-semibold text-ink hover:bg-surface-subtle hover:text-brand transition-colors"
                  >
                    <Phone className="w-4 h-4 text-brand shrink-0" />
                    <span>Hotline: {siteConfig.hotline}</span>
                  </a>
                  <a
                    href={siteConfig.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 px-4 py-2 text-ink hover:bg-surface-subtle hover:text-brand transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>WhatsApp Support</span>
                  </a>
                  <Link
                    href="/track-order"
                    onClick={closeAllMenus}
                    className="block px-4 py-2 text-ink hover:bg-surface-subtle hover:text-brand transition-colors"
                  >
                    Track Order
                  </Link>
                  <div className="my-1.5 border-t border-border-warm/60" />
                  <Link
                    href="/delivery-and-payment"
                    onClick={closeAllMenus}
                    className="block px-4 py-2 text-ink-muted hover:bg-surface-subtle hover:text-brand transition-colors"
                  >
                    Delivery & Payment FAQ
                  </Link>
                  <Link
                    href="/return-and-refund"
                    onClick={closeAllMenus}
                    className="block px-4 py-2 text-ink-muted hover:bg-surface-subtle hover:text-brand transition-colors"
                  >
                    Return & Refund Policy
                  </Link>
                  <Link
                    href="/contact"
                    onClick={closeAllMenus}
                    className="block px-4 py-2 text-ink-muted hover:bg-surface-subtle hover:text-brand transition-colors"
                  >
                    Contact Us
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Slide-Down Search Overlay */}
        {mobileSearchOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Search Products">
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-xs animate-fade-in"
              onClick={() => setMobileSearchOpen(false)}
            />
            <div className="absolute inset-x-0 top-0 bg-white shadow-xl animate-fade-in">
              <div className="flex h-10 items-center justify-between border-b border-border-warm px-4">
                <p className="text-sm font-bold text-ink">Search Products</p>
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen(false)}
                  className="grid w-7 h-7 place-items-center rounded-full bg-red-50 text-red-600 cursor-pointer"
                  aria-label="Close search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSearchSubmit} className="relative mx-4 py-3">
                <input
                  ref={mobileSearchInputRef}
                  type="search"
                  placeholder="Search products, models, categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10.5 w-full rounded-lg border border-border-warm bg-white py-2.5 pr-12 pl-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="absolute top-3 right-0 grid h-10.5 w-12 place-items-center rounded-r-lg bg-brand text-white cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          CATEGORY & QUICK NAVIGATION BAR (DESKTOP - PINS TO TOP ON SCROLL)
          ========================================================================= */}
      {pathname !== "/cart" && (
      <div ref={tier3WrapperRef} className="hidden lg:block h-11.5">
      <div className={`bg-white border-b border-border-warm/80 ${isCategoryBarPinned ? "hs-pinned" : ""}`}>
        <div
          ref={tier3BarRef}
          onMouseLeave={() => setHoveredNavCat(null)}
          className="relative max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 h-11.5 flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {/* Compact Icon-Only All Categories Mega Trigger */}
            <div className="relative group/category-menu shrink-0">
              <button
                type="button"
                aria-label="All Categories"
                title="All Categories"
                className="w-8.5 h-8 rounded-lg bg-brand text-white inline-flex items-center justify-center shadow-2xs hover:bg-brand-hover transition-colors cursor-pointer"
              >
                <Menu className="w-4 h-4 shrink-0" />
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

            {/* Primary Storefront Categories (Compact, Readable Font) */}
            <nav
              aria-label="Main Navigation"
              className="flex-1 min-w-0 flex items-center gap-0.5 xl:gap-1 overflow-hidden"
            >
              <Link
                href="/shop"
                prefetch={true}
                onMouseEnter={() => setHoveredNavCat(null)}
                className={`h-8 px-2 rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap inline-flex items-center shrink-0 ${
                  isNavActive("/shop")
                    ? "text-brand bg-brand-soft font-semibold"
                    : "text-ink/85 hover:text-brand hover:bg-surface-subtle"
                }`}
              >
                All Products
              </Link>

              {categoriesList.slice(0, isCategoryBarPinned ? 4 : 5).map((cat, idx) => {
                const catHref = `/shop?category=${cat.slug}`;
                const active = isNavActive(catHref);
                const hasSubs = cat.subcategories && cat.subcategories.length > 0;
                const responsiveVis = isCategoryBarPinned
                  ? idx >= 4
                    ? "hidden 2xl:inline-flex"
                    : idx >= 3
                    ? "hidden xl:inline-flex"
                    : "inline-flex"
                  : idx >= 4
                  ? "hidden 2xl:inline-flex"
                  : idx >= 3
                  ? "hidden xl:inline-flex"
                  : "inline-flex";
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
                    className={`h-8 px-2 rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap items-center gap-1 shrink-0 ${responsiveVis} ${
                      active || hoveredNavCat?.cat.id === cat.id
                        ? "text-brand bg-brand-soft font-semibold"
                        : "text-ink/85 hover:text-brand hover:bg-surface-subtle"
                    }`}
                  >
                    <span>{cat.name}</span>
                    {hasSubs && (
                      <ChevronDown className="w-3 h-3 opacity-55 shrink-0" />
                    )}
                  </Link>
                );
              })}
            </nav>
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

          {/* Right: Pinned Promotional Anchors + Scroll Quick Actions (Account & Cart) */}
          <div className="flex items-center gap-1.5 text-[12.5px] font-medium shrink-0">
            {!isCategoryBarPinned && (
              <Link
                href="/trending"
                prefetch={true}
                onMouseEnter={() => setHoveredNavCat(null)}
                className={`hidden xl:inline-flex h-8 px-2 rounded-lg items-center transition-colors whitespace-nowrap ${
                  isNavActive("/trending")
                    ? "text-brand bg-brand-soft font-semibold"
                    : "text-ink/80 hover:text-brand hover:bg-surface-subtle"
                }`}
              >
                Trending
              </Link>
            )}
            <Link
              href="/flash-sale"
              prefetch={true}
              onMouseEnter={() => setHoveredNavCat(null)}
              className={`h-8 px-2.5 rounded-full font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1 ${
                isNavActive("/flash-sale")
                  ? "text-white bg-brand"
                  : "text-brand bg-brand-soft hover:bg-brand hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Flash Sale</span>
            </Link>

            {isCategoryBarPinned && (
              <div className="flex items-center gap-1.5 pl-2 ml-1 border-l border-border-warm">
                <Link
                  href={
                    isAuthenticated && user
                      ? user.role === "admin"
                        ? "/secure-panel"
                        : "/account"
                      : "/login"
                  }
                  onClick={closeAllMenus}
                  className="h-8 px-2.5 rounded-lg text-xs font-semibold text-ink hover:text-brand hover:bg-surface-subtle inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <User className="w-4 h-4 text-brand shrink-0" />
                  <span>
                    {isAuthenticated && user
                      ? user.role === "admin"
                        ? "Admin"
                        : user.name.split(" ")[0]
                      : "Sign in"}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  aria-label="Open shopping cart"
                  className="relative h-8 px-2.5 rounded-lg text-xs font-semibold text-ink hover:text-brand hover:bg-surface-subtle inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 shrink-0" />
                  {itemCount > 0 && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[10px] flex items-center justify-center font-bold">
                      {itemCount}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
      )}

      {/* =========================================================================
          MOBILE OFF-CANVAS DRAWER MENU (Reference-Inspired Layout)
          ========================================================================= */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          {/* Full-screen Dark Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-fade-in"
            onClick={closeAllMenus}
            aria-hidden="true"
          />

          {/* Floating Close Button on Dimmed Backdrop */}
          <button
            type="button"
            onClick={closeAllMenus}
            aria-label="Close menu"
            className="fixed top-6 left-[min(315px,calc(100%-36px))] z-20 w-8 h-8 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Slide-over 296px Drawer Sheet */}
          <div
            className="absolute inset-y-0 left-0 w-[296px] max-w-[calc(100%-44px)] bg-white shadow-2xl z-10 overflow-y-auto px-4 pt-5 pb-24 animate-slide-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Greeting / Account Card */}
            <div className="mb-4 flex h-16 items-center gap-3 rounded-xl bg-brand p-3 text-white shadow-xs">
              <span className="grid w-10 h-10 shrink-0 place-items-center rounded-full bg-white/20 text-white">
                <User className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] leading-tight font-semibold">
                  {isAuthenticated && user ? `Hello, ${user.name.split(" ")[0]}!` : "Hello there!"}
                </p>
                <Link
                  href={isAuthenticated && user ? (user.role === "admin" ? "/secure-panel" : "/account") : "/login"}
                  onClick={closeAllMenus}
                  className="block text-[13px] text-white/90 hover:underline mt-0.5"
                >
                  {isAuthenticated && user ? (user.role === "admin" ? "Admin Panel" : "My account") : "Sign in"}
                </Link>
              </div>
            </div>

            {/* Categories List (Directly Visible) */}
            <div className="py-2">
              <ul className="rounded-xl bg-surface-subtle border border-border-warm/60 px-3.5 py-1.5 text-[13px] text-ink">
                <li className="border-b border-border-warm/80">
                  <Link
                    href="/flash-sale"
                    onClick={closeAllMenus}
                    className="flex items-center gap-1.5 py-2.5 font-semibold text-brand"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>Flash Sale & Offers</span>
                  </Link>
                </li>
                {categoriesList.map((cat) => {
                  const isExpanded = expandedMobileCatId === cat.id;
                  const hasSub = cat.subcategories && cat.subcategories.length > 0;
                  return (
                    <li key={cat.id} className="border-b border-border-warm/80 last:border-b-0">
                      <div className="relative flex items-center justify-between">
                        <Link
                          href={`/shop?category=${cat.slug}`}
                          onClick={closeAllMenus}
                          className={`block flex-1 py-2.5 pr-2 font-medium transition-colors ${
                            isExpanded ? "text-brand font-semibold" : "text-ink hover:text-brand"
                          }`}
                        >
                          {cat.name}
                        </Link>
                        {hasSub && (
                          <button
                            type="button"
                            onClick={() => setExpandedMobileCatId(isExpanded ? null : cat.id)}
                            aria-expanded={isExpanded}
                            aria-label={`Toggle ${cat.name} subcategories`}
                            className={`grid w-7 h-7 place-items-center rounded-md transition-colors cursor-pointer ${
                              isExpanded ? "text-brand bg-brand-soft" : "text-ink-muted hover:text-ink"
                            }`}
                          >
                            <ChevronRight
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isExpanded ? "rotate-90" : ""
                              }`}
                            />
                          </button>
                        )}
                      </div>
                      {hasSub && isExpanded && (
                        <ul className="pb-2 pl-4 space-y-1 animate-fade-in">
                          {cat.subcategories.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                href={`/shop?category=${cat.slug}&subCategory=${sub.slug}`}
                                onClick={closeAllMenus}
                                className="block py-1.5 text-[12.5px] text-ink-muted hover:text-brand transition-colors"
                              >
                                {sub.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
                <li className="pt-1 pb-1">
                  <Link
                    href="/shop"
                    onClick={closeAllMenus}
                    className="flex items-center justify-between py-2 text-xs font-bold text-brand"
                  >
                    <span>All Products</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </li>
              </ul>
            </div>

            {/* Quick Links */}
            <div className="mt-4">
              <p className="relative mb-3 pb-2 text-[14px] font-semibold text-ink-muted before:absolute before:bottom-0 before:left-0 before:h-[2px] before:w-8 before:bg-brand">
                Quick Links
              </p>
              <ul className="rounded-xl bg-surface-subtle border border-border-warm/60 p-3 space-y-2.5 text-[13.5px] text-ink">
                <li>
                  <Link href="/wishlist" onClick={closeAllMenus} className="flex items-center gap-2.5 hover:text-brand transition-colors">
                    <Heart className="w-4.5 h-4.5 text-ink-muted" />
                    <span>Wishlist ({wishlist.length})</span>
                  </Link>
                </li>
                <li>
                  <Link href="/track-order" onClick={closeAllMenus} className="flex items-center gap-2.5 hover:text-brand transition-colors">
                    <MapPin className="w-4.5 h-4.5 text-ink-muted" />
                    <span>Track Order</span>
                  </Link>
                </li>
                <li>
                  <Link href="/delivery-and-payment" onClick={closeAllMenus} className="flex items-center gap-2.5 hover:text-brand transition-colors">
                    <HelpCircle className="w-4.5 h-4.5 text-ink-muted" />
                    <span>Delivery & FAQ</span>
                  </Link>
                </li>
                <li>
                  <Link href="/contact" onClick={closeAllMenus} className="flex items-center gap-2.5 hover:text-brand transition-colors">
                    <Phone className="w-4.5 h-4.5 text-ink-muted" />
                    <span>Contact Us</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Actions: Call Hotline & WhatsApp */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href={`tel:${siteConfig.hotline}`}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-surface-subtle border border-border-warm text-ink hover:text-brand text-xs font-bold transition-colors"
              >
                <Phone className="w-4 h-4 text-brand" />
                <span>Call Hotline</span>
              </a>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#20a564]/10 text-[#20a564] border border-[#20a564]/20 hover:bg-[#20a564]/20 text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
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

export function Header({ initialCategories }: { initialCategories?: Category[] }) {
  return (
    <React.Suspense fallback={<HeaderSkeleton />}>
      <HeaderContent initialCategories={initialCategories} />
    </React.Suspense>
  );
}
