"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { products } from "@/data/products";
import { useIsMounted } from "@/lib/hooks/use-is-mounted";
import { useLanguage } from "@/context/language-context";

export function AccountDashboardClient() {
  const isMounted = useIsMounted();
  const { wishlist, recentlyViewed, itemCount } = useCart();
  const { isEn, language } = useLanguage();

  const [activeTab, setActiveTab] = useState<"orders" | "wishlist" | "profile">("orders");
  const [phoneOrOrder, setPhoneOrOrder] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<{
    orderNumber: string;
    status: string;
    statusBn: string;
    statusEn: string;
    date: string;
    total: number;
    itemsCount: number;
    payment: string;
    paymentEn: string;
  } | null>(null);
  const [searchSubmitted, setSearchSubmitted] = useState(false);

  // Mock sample recent order for demonstration if user searches or opens
  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchSubmitted(true);
    if (phoneOrOrder.trim()) {
      setTrackedOrder({
        orderNumber: phoneOrOrder.startsWith("SG-") ? phoneOrOrder : `SG-${Math.floor(100000 + Math.random() * 900000)}`,
        status: "processing",
        statusBn: "প্রসেসিং ও প্যাকেজিং চলছে",
        statusEn: "Processing & Packaging",
        date: isEn ? "October 02, 2026" : "০২ অক্টোবর ২০২৬",
        total: 2250,
        itemsCount: 1,
        payment: "ক্যাশ অন ডেলিভারি (COD)",
        paymentEn: "Cash on Delivery (COD)",
      });
    } else {
      setTrackedOrder(null);
    }
  };

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  if (!isMounted) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* User Header Profile Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary to-primary-container text-on-primary p-6 sm:p-8 shadow-xl mb-8">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-bamboo-tan shadow-inner">
              <span className="material-symbols-outlined text-[36px] sm:text-[44px]">
                person
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-headline-md text-xl sm:text-2xl font-bold">
                  {isEn ? "My Account & Order Tracking" : "আমার অ্যাকাউন্ট ও অর্ডার ড্যাশবোর্ড"}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-bamboo-tan text-primary font-bold text-[10px] uppercase tracking-wider">
                  {isEn ? "Customer Dashboard" : "গ্রাহক ড্যাশবোর্ড"}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-on-primary-container mt-1">
                {isEn
                  ? "Track active orders, view wishlist items, and manage your account"
                  : "আপনার সমস্ত অর্ডার ট্র্যাকিং, পছন্দের তালিকা ও প্রোফাইল ব্যবস্থাপনা"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/shop"
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-on-primary text-xs font-semibold backdrop-blur-xs transition-colors flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">storefront</span>
              <span>{isEn ? "Browse Shop" : "শপ ব্রাউজ করুন"}</span>
            </Link>
            <a
              href={`tel:${siteConfig.hotline}`}
              className="px-4 py-2 rounded-xl bg-bamboo-tan hover:bg-bamboo-tan/90 text-primary text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px]">support_agent</span>
              <span>{isEn ? "Helpline" : "হেল্পলাইন"}</span>
            </a>
          </div>
        </div>

        {/* Subtle Decorative Atmosphere */}
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-bamboo-tan/20 blur-2xl pointer-events-none" />
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">local_shipping</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">{isEn ? "Active Orders" : "চলমান অর্ডার"}</p>
            <p className="font-headline-sm text-base sm:text-lg font-bold text-neutral-900">
              {isEn ? "1 Active" : "১টি সক্রিয়"}
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-error/10 text-error flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">favorite</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">{isEn ? "Wishlist" : "পছন্দের তালিকা"}</p>
            <p className="font-headline-sm text-base sm:text-lg font-bold text-neutral-900">
              {wishlist.length} {isEn ? "items" : "টি পণ্য"}
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">{isEn ? "Active Cart" : "বর্তমান কার্ট"}</p>
            <p className="font-headline-sm text-base sm:text-lg font-bold text-neutral-900">
              {itemCount} {isEn ? "items" : "টি পণ্য"}
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success-leaf/10 text-success-leaf flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">verified_user</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">{isEn ? "Payment Method" : "পেমেন্ট মেথড"}</p>
            <p className="font-headline-sm text-xs sm:text-sm font-bold text-neutral-900 truncate">
              {isEn ? "Cash on Delivery" : "ক্যাশ অন ডেলিভারি"}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-border-warm mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === "orders"
              ? "border-primary text-primary"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">local_shipping</span>
          <span>{isEn ? "Order Tracking" : "অর্ডার ট্র্যাকিং"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("wishlist")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === "wishlist"
              ? "border-primary text-primary"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">favorite</span>
          <span>{isEn ? `Saved Items (${wishlist.length})` : `পছন্দের পণ্যসমূহ (${wishlist.length})`}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === "profile"
              ? "border-primary text-primary"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">person</span>
          <span>{isEn ? "Profile & Address" : "প্রোফাইল ও ঠিকানা"}</span>
        </button>
      </div>

      {/* Tab 1: Orders Tracker */}
      {activeTab === "orders" && (
        <div className="space-y-6 animate-fade-in">
          {/* Order Tracking Form Card */}
          <div className="bg-surface-card rounded-2xl p-6 border border-border-warm/80 shadow-sm">
            <h2 className="font-headline-sm text-base font-bold text-neutral-900 mb-1">
              {isEn ? "Track Your Order Live" : "সরাসরি অর্ডার ট্র্যাক করুন"}
            </h2>
            <p className="text-xs text-neutral-500 mb-4">
              {isEn
                ? "Enter your phone number or Order ID (e.g. SG-104928):"
                : "আপনার অর্ডারের সময় ব্যবহৃত মোবাইল নাম্বার অথবা অর্ডার আইডি (যেমন: SG-104928) প্রবেশ করান:"}
            </p>

            <form onSubmit={handleTrackOrder} className="flex flex-col sm:flex-row gap-3 max-w-xl">
              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-3.5 top-3 text-muted-olive text-[20px]">
                  search
                </span>
                <input
                  type="text"
                  placeholder={isEn ? "Enter phone number or order ID..." : "মোবাইল নাম্বার বা অর্ডার আইডি লিখুন..."}
                  value={phoneOrOrder}
                  onChange={(e) => setPhoneOrOrder(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-primary hover:bg-primary-container text-on-primary text-sm font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-1.5"
              >
                <span>{isEn ? "Track Now" : "ট্র্যাক করুন"}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </form>
          </div>

          {/* Tracked Order Result Card */}
          {trackedOrder ? (
            <div className="bg-surface-card rounded-2xl p-6 border border-primary/20 shadow-md">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 mb-4 border-b border-border-warm gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary text-base">
                      {isEn ? `Order #${trackedOrder.orderNumber}` : `অর্ডার #${trackedOrder.orderNumber}`}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      {isEn ? trackedOrder.statusEn : trackedOrder.statusBn}
                    </span>
                  </div>
                  <p className="text-xs text-muted-olive mt-0.5">
                    {isEn ? "Order Date: " : "অর্ডার তারিখ: "}{trackedOrder.date} | {isEn ? "Payment: " : "পেমেন্ট: "}{isEn ? trackedOrder.paymentEn : trackedOrder.payment}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-olive">{isEn ? "Total Payable:" : "মোট প্রদেয়:"}</p>
                  <p className="font-headline-md text-lg font-bold text-primary">
                    {formatPrice(trackedOrder.total, { locale: language })}
                  </p>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="grid grid-cols-4 gap-2 text-center py-3">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold mb-1">
                    ✓
                  </div>
                  <span className="text-[11px] font-bold text-neutral-800">{isEn ? "Received" : "অর্ডার প্রাপ্ত"}</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold mb-1">
                    ✓
                  </div>
                  <span className="text-[11px] font-bold text-neutral-800">{isEn ? "Packed" : "প্যাকেজিং সম্পন্ন"}</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-bamboo-tan text-primary flex items-center justify-center text-xs font-bold mb-1 animate-pulse">
                    3
                  </div>
                  <span className="text-[11px] font-bold text-primary">{isEn ? "Handed to Courier" : "কুরিয়ারে হস্তান্তর"}</span>
                </div>
                <div className="flex flex-col items-center opacity-40">
                  <div className="w-8 h-8 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center text-xs font-bold mb-1">
                    4
                  </div>
                  <span className="text-[11px] text-neutral-500">{isEn ? "Delivered" : "হোম ডেলিভারি"}</span>
                </div>
              </div>
            </div>
          ) : searchSubmitted ? (
            <div className="bg-surface-subtle rounded-2xl p-8 text-center text-neutral-500">
              <span className="material-symbols-outlined text-[40px] text-muted-olive mb-2">
                info
              </span>
              <p className="text-sm font-semibold text-neutral-800">
                {isEn ? "No active order found" : "কোনো সক্রিয় অর্ডার খুঁজে পাওয়া যায়নি"}
              </p>
              <p className="text-xs mt-1">
                {isEn
                  ? "Please verify your mobile number or contact our hotline directly."
                  : "অনুগ্রহ করে সঠিক মোবাইল নাম্বার প্রদান করুন অথবা আমাদের হটলাইনে যোগাযোগ করুন।"}
              </p>
            </div>
          ) : null}
        </div>
      )}

      {/* Tab 2: Wishlist */}
      {activeTab === "wishlist" && (
        <div className="animate-fade-in">
          {wishlistProducts.length === 0 ? (
            <div className="bg-surface-card rounded-2xl p-12 text-center border border-border-warm">
              <span className="material-symbols-outlined text-[48px] text-muted-olive mb-2">
                favorite_border
              </span>
              <h3 className="font-bold text-base text-neutral-800 mb-1">
                {isEn ? "Your wishlist is empty" : "আপনার পছন্দের তালিকায় কোনো পণ্য নেই"}
              </h3>
              <p className="text-xs text-neutral-500 mb-4">
                {isEn
                  ? "Browse our collection and save items you like."
                  : "আমাদের পণ্যসমূহ ঘুরে দেখুন এবং পছন্দের তালিকায় যুক্ত করুন।"}
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-xl hover:bg-primary-container transition-colors"
              >
                <span>{isEn ? "Browse Collection" : "পণ্য কালেকশন দেখুন"}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlistProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-surface-card rounded-2xl p-4 border border-border-warm flex items-center gap-3.5"
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-surface-warm shrink-0 border border-border-warm/60">
                    <Image
                      src={product.images[0]?.url || "/brand/SimpleGrove.png"}
                      alt={isEn ? product.name : product.nameBn}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${product.slug}`}
                      className="text-xs font-bold text-neutral-900 hover:text-primary transition-colors truncate block"
                    >
                      {isEn ? product.name : product.nameBn}
                    </Link>
                    <p className="text-xs font-bold text-primary mt-0.5">
                      {formatPrice(product.price, { locale: language })}
                    </p>
                    <Link
                      href={`/products/${product.slug}`}
                      className="text-[11px] text-secondary font-semibold hover:underline mt-1 inline-block"
                    >
                      {isEn ? "View Details →" : "বিস্তারিত দেখুন →"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Profile & Address */}
      {activeTab === "profile" && (
        <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-sm animate-fade-in max-w-2xl">
          <h2 className="font-headline-sm text-base font-bold text-neutral-900 mb-4">
            {isEn ? "Customer Profile & Delivery Information" : "গ্রাহক প্রোফাইল ও ডেলিভারি তথ্য"}
          </h2>
          <div className="space-y-4 text-sm text-neutral-700">
            <div className="flex items-center justify-between py-2.5 border-b border-neutral-100">
              <span className="text-neutral-500">{isEn ? "Delivery Method:" : "ডেলিভারি মাধ্যম:"}</span>
              <span className="font-semibold text-neutral-900">
                {isEn ? "Cash on Delivery (Nationwide)" : "ক্যাশ অন ডেলিভারি (সারা বাংলাদেশ)"}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5 border-b border-neutral-100">
              <span className="text-neutral-500">{isEn ? "Hotline Support:" : "হটলাইন সহায়তা:"}</span>
              <span className="font-semibold text-neutral-900">
                {isEn ? siteConfig.hotline : siteConfig.hotlineDisplay}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5 border-b border-neutral-100">
              <span className="text-neutral-500">{isEn ? "WhatsApp Support:" : "হোয়াটসঅ্যাপ সাপোর্ট:"}</span>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-emerald-600 hover:underline"
              >
                {isEn ? "Direct Chat Support" : "সরাসরি মেসেজ পাঠান"}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
