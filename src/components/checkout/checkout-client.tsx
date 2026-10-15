"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { formatPrice } from "@/lib/utils";
import { analytics } from "@/lib/analytics/events";
import { CustomerShippingAddress, Order } from "@/types/order";
import { useLanguage } from "@/context/language-context";

export function CheckoutClient() {
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    deliveryArea,
    setDeliveryArea,
    deliveryFee,
    discountAmount,
    total,
    appliedCoupon,
    setAppliedCoupon,
    clearCart,
  } = useCart();
  const { isEn, language } = useLanguage();
  const { user, setUser } = useAuth();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash_on_delivery" | "bkash" | "nagad">("cash_on_delivery");
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [copiedNumber, setCopiedNumber] = useState(false);

  // Autofill if user is logged in
  useEffect(() => {
    if (user) {
      if (user.name) setFullName(user.name);
      if (user.phone) setPhone(user.phone);
      if (user.defaultAddress) setAddress(user.defaultAddress);
    }
  }, [user]);

  const [couponInput, setCouponInput] = useState(appliedCoupon);
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(
    appliedCoupon
      ? {
          text: isEn
            ? `'${appliedCoupon}' discount applied (-${formatPrice(discountAmount, { locale: language })})`
            : `'${appliedCoupon}' স্পেশাল ডিসকাউন্ট প্রয়োগ হয়েছে (-${formatPrice(discountAmount, { locale: language })})`,
          isError: false,
        }
      : null
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (items.length > 0) {
      analytics.initiateCheckout(items, total);
    }
  }, [items, total]);

  const handleApplyCoupon = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponMessage({
        text: isEn ? "Please enter a coupon code." : "অনুগ্রহ করে কুপন কোড লিখুন।",
        isError: true,
      });
      return;
    }

    const matched = siteConfig.coupons.find((c) => c.code.toUpperCase() === code);

    if (matched) {
      setAppliedCoupon(code);
      setCouponMessage({
        text: isEn ? `'${code}' discount applied (-${formatPrice(matched.discountValue, { locale: language })})` : `'${code}' কুপন সফলভাবে যুক্ত হয়েছে!`,
        isError: false,
      });
    } else {
      setCouponMessage({
        text: isEn ? "Invalid or expired coupon code." : "দুঃখিত, কুপন কোডটি সঠিক নয়।",
        isError: true,
      });
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon("");
    setCouponInput("");
    setCouponMessage(null);
  };

  const handleCopyPaymentNumber = (num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleSubmitOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (items.length === 0) {
      alert(isEn ? "Your cart is empty! Please add products to cart first." : "আপনার কার্ট বর্তমানে খালি! অনুগ্রহ করে পণ্য যোগ করুন।");
      return;
    }

    if (!fullName.trim()) {
      alert(isEn ? "Please enter your full name." : "অনুগ্রহ করে আপনার নাম লিখুন।");
      return;
    }

    if (!phone || phone.trim().length < 11) {
      alert(isEn ? "Please provide a valid 11-digit mobile number." : "অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
      return;
    }

    if (!address.trim()) {
      alert(isEn ? "Please enter your full delivery address." : "অনুগ্রহ করে সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন।");
      return;
    }

    setIsSubmitting(true);

    try {
      const shippingAddress: CustomerShippingAddress = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        fullAddress: address.trim(),
        deliveryArea,
        specialNotes: notes.trim() || undefined,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          customer: shippingAddress,
          items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
          couponCode: appliedCoupon || undefined,
          paymentMethod,
          transactionId: transactionId.trim() || undefined,
          senderNumber: senderNumber.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (data.order) {
        if (data.user) {
          setUser(data.user);
        }
        analytics.purchase(data.order);
        setConfirmedOrder(data.order);
        clearCart();
      } else {
        alert(data.error || (isEn ? "Error placing order." : "অর্ডার প্রক্রিয়াকরণে ত্রুটি হয়েছে।"));
      }
    } catch {
      alert(isEn ? "Server error. Please contact us via phone or WhatsApp." : "সার্ভার ত্রুটি। অনুগ্রহ করে সরাসরি আমাদের ফোন বা হোয়াটসঅ্যাপে যোগাযোগ করুন।");
    } finally {
      setIsSubmitting(false);
    }
  };

  // If Order is Placed & Confirmed
  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className="p-6 sm:p-10 rounded-3xl bg-surface-card border border-border-warm shadow-xl space-y-5">
          <div className="w-16 h-16 rounded-full bg-success-leaf/15 text-success-leaf flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-[40px]">check_circle</span>
          </div>

          <div>
            <span className="px-3 py-1 rounded-full bg-success-leaf/10 text-success-leaf text-xs font-bold uppercase tracking-wider">
              {isEn ? "Order Confirmed Successfully" : "অর্ডার সফলভাবে নিশ্চিত হয়েছে"}
            </span>
            <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary mt-2">
              {isEn ? `Thank you, ${confirmedOrder.customer.fullName}!` : `ধন্যবাদ, ${confirmedOrder.customer.fullName}!`}
            </h1>
            <p className="text-sm text-muted-olive mt-1">
              {isEn ? "Order ID: " : "আপনার অর্ডার নম্বর: "}
              <strong className="text-primary font-mono text-base font-bold">
                {confirmedOrder.orderNumber}
              </strong>
            </p>
          </div>

          <div className="bg-surface-subtle p-5 rounded-2xl border border-border-warm text-left space-y-2.5 text-xs sm:text-sm">
            <div className="flex justify-between border-b border-border-warm/70 pb-2">
              <span className="text-muted-olive">{isEn ? "Address:" : "ডেলিভারি ঠিকানা:"}</span>
              <span className="font-semibold text-primary text-right max-w-xs">{confirmedOrder.customer.fullAddress}</span>
            </div>
            <div className="flex justify-between border-b border-border-warm/70 pb-2">
              <span className="text-muted-olive">{isEn ? "Phone:" : "মোবাইল নম্বর:"}</span>
              <span className="font-semibold text-primary">{confirmedOrder.customer.phone}</span>
            </div>
            <div className="flex justify-between border-b border-border-warm/70 pb-2">
              <span className="text-muted-olive">{isEn ? "Payment:" : "পেমেন্ট পদ্ধতি:"}</span>
              <span className="font-semibold text-success-leaf">
                {confirmedOrder.paymentMethod === "bkash"
                  ? "bKash (বিকাশ)"
                  : confirmedOrder.paymentMethod === "nagad"
                  ? "Nagad (নগদ)"
                  : isEn
                  ? "Cash on Delivery (COD)"
                  : "ক্যাশ অন ডেলিভারি"}
              </span>
            </div>
            <div className="flex justify-between pt-1 font-bold text-sm sm:text-base">
              <span className="text-primary">{isEn ? "Total Amount:" : "সর্বমোট প্রদেয় মূল্য:"}</span>
              <span className="text-primary font-price-lg">
                {formatPrice(confirmedOrder.totalAmount, { locale: language })}
              </span>
            </div>
          </div>

          <p className="text-xs text-muted-olive">
            {isEn
              ? "Our team will contact you shortly before dispatch. Queries? Call: "
              : "আমাদের প্রতিনিধি পার্সেল প্রেরণের পূর্বে আপনার সাথে যোগাযোগ করবেন। হেল্পলাইন: "}
            <a href={`tel:${siteConfig.hotline}`} className="text-primary font-bold hover:underline">
              {siteConfig.hotline}
            </a>
          </p>

          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2.5">
            <Link
              href="/"
              className="px-6 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-xs sm:text-sm hover:bg-success-leaf transition-colors"
            >
              {isEn ? "Back to Homepage" : "হোমপেজে ফিরে যান"}
            </Link>
            <Link
              href="/shop"
              className="px-6 py-2.5 rounded-xl bg-surface-subtle text-primary font-semibold text-xs sm:text-sm hover:bg-surface-container transition-colors border border-border-warm"
            >
              {isEn ? "Continue Shopping" : "আরও কেনাকাটা করুন"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If Cart is Empty
  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-surface-container text-muted-olive flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-[32px]">remove_shopping_cart</span>
        </div>
        <h2 className="font-headline-lg text-xl sm:text-2xl font-bold text-primary">
          {isEn ? "Your Shopping Cart is Empty" : "আপনার শপিং কার্ট বর্তমানে খালি"}
        </h2>
        <p className="text-xs sm:text-sm text-muted-olive max-w-sm mx-auto">
          {isEn
            ? "Add products to your cart before proceeding to checkout."
            : "চেকআউট সম্পন্ন করতে অনুগ্রহ করে আগে আপনার পছন্দের পণ্য কার্টে যোগ করুন।"}
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary font-bold text-xs sm:text-sm hover:bg-success-leaf transition-colors shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px]">storefront</span>
          <span>{isEn ? "Explore Shop Catalog" : "শপ ক্যাটালগ দেখুন"}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full pb-16 bg-surface-subtle min-h-[85vh]">
      {/* Compact Top Checkout Header */}
      <section className="w-full bg-surface-card border-b border-border-warm py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-muted-olive mb-0.5">
              <Link href="/" className="hover:text-primary transition-colors">
                {isEn ? "Home" : "হোম"}
              </Link>
              <span className="opacity-40">/</span>
              <Link href="/shop" className="hover:text-primary transition-colors">
                {isEn ? "Shop" : "শপ"}
              </Link>
              <span className="opacity-40">/</span>
              <span className="text-primary font-semibold">{isEn ? "Checkout" : "চেকআউট"}</span>
            </nav>
            <h1 className="font-headline-lg text-lg sm:text-2xl font-bold text-primary tracking-tight">
              {isEn ? "Fast Express Checkout" : "সহজ ও দ্রুত অর্ডার চেকআউট"}
            </h1>
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-success-leaf/10 text-success-leaf px-3 py-1 rounded-full text-xs font-bold border border-success-leaf/20">
            <span className="material-symbols-outlined text-[16px]">verified_user</span>
            <span>{isEn ? "Cash on Delivery Available" : "ক্যাশ অন ডেলিভারি সুবিধা"}</span>
          </div>
        </div>
      </section>

      {/* Main Unified 2-Column Checkout Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 w-full">
        <form id="checkout-form" onSubmit={handleSubmitOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* ========================================================
                LEFT COLUMN: DELIVERY & PAYMENT DETAILS (7 Cols)
                ======================================================== */}
            <div className="lg:col-span-7 bg-surface-card rounded-2xl p-4 sm:p-6 border border-border-warm shadow-xs space-y-4">
              {/* Card Header (Removed 'Takes ~20 seconds') */}
              <div className="flex items-center justify-between pb-3 border-b border-border-warm">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center text-[11px] font-bold shrink-0 leading-none">
                    1
                  </span>
                  <h2 className="font-headline-sm text-sm sm:text-base font-bold text-primary leading-none">
                    {isEn ? "Delivery & Customer Information" : "ডেলিভারি ও যোগাযোগের তথ্য"}
                  </h2>
                </div>
              </div>

              {/* 1. Name & Phone in SAME ROW with perfect icon alignment across mobile & desktop */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-primary mb-1">
                    {isEn ? "Your Name" : "আপনার নাম"} <span className="text-error">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3 inset-y-0 flex items-center justify-center pointer-events-none text-muted-olive">
                      <span className="material-symbols-outlined text-[18px] leading-none select-none">person</span>
                    </div>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={isEn ? "Full Name" : "যেমন: তারিকুল ইসলাম"}
                      className="w-full h-10 bg-surface-subtle text-on-surface pl-9 pr-3 rounded-xl text-xs sm:text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all leading-normal"
                    />
                  </div>
                </div>

                {/* Mobile Phone */}
                <div>
                  <label className="block text-xs font-semibold text-primary mb-1">
                    {isEn ? "Mobile Phone Number" : "মোবাইল নম্বর"} <span className="text-error">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3 inset-y-0 flex items-center justify-center pointer-events-none text-muted-olive">
                      <span className="material-symbols-outlined text-[18px] leading-none select-none">call</span>
                    </div>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX (11 digits)"
                      className="w-full h-10 bg-surface-subtle text-on-surface pl-9 pr-3 rounded-xl text-xs sm:text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all leading-normal"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Full Address Field */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  {isEn ? "Full Delivery Address" : "সম্পূর্ণ ডেলিভারি ঠিকানা"} <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-2.5 flex items-center justify-center pointer-events-none text-muted-olive">
                    <span className="material-symbols-outlined text-[18px] leading-none select-none">home_pin</span>
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={
                      isEn
                        ? "House/Flat no, Road/Area, Thana, District"
                        : "বাসা নং, রোড, এলাকা, থানা ও জেলার নাম লিখুন..."
                    }
                    className="w-full bg-surface-subtle text-on-surface pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all resize-none min-h-[58px] leading-relaxed"
                  />
                </div>
              </div>

              {/* 3. Delivery Location Selection (Below Address) */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1.5">
                  {isEn ? "Delivery Location" : "ডেলিভারি এরিয়া নির্বাচন করুন"} <span className="text-error">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <label
                    className={`relative flex items-center justify-between p-2.5 sm:p-3 rounded-xl cursor-pointer border transition-all ${
                      deliveryArea === "inside_dhaka"
                        ? "bg-primary/5 border-primary shadow-xs ring-1 ring-primary"
                        : "bg-surface-subtle border-border-warm hover:bg-surface-container/60"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="radio"
                        name="delivery_area"
                        checked={deliveryArea === "inside_dhaka"}
                        onChange={() => setDeliveryArea("inside_dhaka")}
                        className="w-4 h-4 accent-primary cursor-pointer shrink-0"
                      />
                      <div className="flex flex-col justify-center min-w-0">
                        <p className="text-xs font-bold text-primary leading-tight truncate">{isEn ? "Inside Dhaka" : "ঢাকার ভিতরে"}</p>
                        <p className="text-[10px] text-muted-olive leading-tight mt-0.5">{siteConfig.shipping.estimatedDeliveryDhaka}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-primary shrink-0 ml-1.5">
                      {formatPrice(siteConfig.shipping.insideDhakaFee, { locale: language })}
                    </span>
                  </label>

                  <label
                    className={`relative flex items-center justify-between p-2.5 sm:p-3 rounded-xl cursor-pointer border transition-all ${
                      deliveryArea === "outside_dhaka"
                        ? "bg-primary/5 border-primary shadow-xs ring-1 ring-primary"
                        : "bg-surface-subtle border-border-warm hover:bg-surface-container/60"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="radio"
                        name="delivery_area"
                        checked={deliveryArea === "outside_dhaka"}
                        onChange={() => setDeliveryArea("outside_dhaka")}
                        className="w-4 h-4 accent-primary cursor-pointer shrink-0"
                      />
                      <div className="flex flex-col justify-center min-w-0">
                        <p className="text-xs font-bold text-primary leading-tight truncate">{isEn ? "Outside Dhaka" : "ঢাকার বাইরে"}</p>
                        <p className="text-[10px] text-muted-olive leading-tight mt-0.5">{siteConfig.shipping.estimatedDeliveryOutside}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-primary shrink-0 ml-1.5">
                      {formatPrice(siteConfig.shipping.outsideDhakaFee, { locale: language })}
                    </span>
                  </label>
                </div>
              </div>

              {/* 4. Payment Method Selector (COD Active, bKash & Nagad Available Soon) */}
              <div className="pt-2 border-t border-border-warm/60">
                <label className="block text-xs font-semibold text-primary mb-2">
                  {isEn ? "Payment Method" : "পেমেন্ট মাধ্যম"}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {/* Cash on Delivery - Active */}
                  <label
                    className="flex flex-col items-center justify-center p-2 rounded-xl border cursor-pointer text-center transition-all bg-primary/5 border-primary shadow-xs ring-1 ring-primary"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <input
                        type="radio"
                        name="payment_method"
                        checked={true}
                        readOnly
                        className="w-3.5 h-3.5 accent-primary cursor-pointer"
                      />
                      <div className="w-5 h-5 rounded-md bg-emerald-600/15 text-emerald-700 flex items-center justify-center border border-emerald-600/20">
                        <span className="material-symbols-outlined text-[14px] leading-none">payments</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-primary block leading-tight">
                      {isEn ? "Cash on Delivery" : "ক্যাশ অন ডেলিভারি"}
                    </span>
                    <span className="text-[9px] text-muted-olive mt-0.5">
                      {isEn ? "COD (Pay on Hand)" : "হাতে পেয়ে টাকা দিন"}
                    </span>
                  </label>

                  {/* bKash - Available Soon */}
                  <div
                    className="flex flex-col items-center justify-center p-2 rounded-xl border border-dashed border-border-warm/80 bg-surface-subtle/50 text-center relative opacity-70 cursor-not-allowed select-none"
                    title={isEn ? "bKash payment coming soon" : "বিকাশ পেমেন্ট শীঘ্রই চালু হবে"}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      {/* Official bKash Bird Icon */}
                      <svg className="w-4 h-4 shrink-0 grayscale opacity-75" viewBox="0 0 32 32" fill="none">
                        <path d="M16.8 3.5L26.5 12.2L13.8 16.7L16.8 3.5Z" fill="#E2136E"/>
                        <path d="M13.8 16.7L6 12.8L9.7 30.5L13.8 16.7Z" fill="#B80E58"/>
                        <path d="M13.8 16.7L26.5 12.2L20.3 31.2L13.8 16.7Z" fill="#E2136E"/>
                        <path d="M6 12.8L16.8 3.5L13.8 16.7L6 12.8Z" fill="#F34D97"/>
                      </svg>
                    </div>
                    <span className="text-[11px] font-semibold text-muted-olive block leading-tight">
                      {isEn ? "bKash" : "বিকাশ"}
                    </span>
                    <span className="text-[8px] sm:text-[9px] text-amber-700 dark:text-amber-500 font-medium bg-amber-500/10 px-1.5 py-0.5 rounded mt-0.5">
                      {isEn ? "Available Soon" : "শীঘ্রই আসছে"}
                    </span>
                  </div>

                  {/* Nagad - Available Soon */}
                  <div
                    className="flex flex-col items-center justify-center p-2 rounded-xl border border-dashed border-border-warm/80 bg-surface-subtle/50 text-center relative opacity-70 cursor-not-allowed select-none"
                    title={isEn ? "Nagad payment coming soon" : "নগদ পেমেন্ট শীঘ্রই চালু হবে"}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      {/* Official Nagad Swirl Icon */}
                      <svg className="w-4 h-4 shrink-0 grayscale opacity-75" viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="14" fill="url(#nagad-badge-grad-off)" />
                        <path d="M16 7.5C14.5 10.5 12.5 12.8 10 14.2C12.5 15.6 14.5 17.9 16 21C17.5 17.9 19.5 15.6 22 14.2C19.5 12.8 17.5 10.5 16 7.5Z" fill="#FFFFFF"/>
                        <circle cx="16" cy="15.8" r="3" fill="#F7921E"/>
                        <defs>
                          <linearGradient id="nagad-badge-grad-off" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#F7921E"/>
                            <stop offset="1" stopColor="#E01E26"/>
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                    <span className="text-[11px] font-semibold text-muted-olive block leading-tight">
                      {isEn ? "Nagad" : "নগদ"}
                    </span>
                    <span className="text-[8px] sm:text-[9px] text-amber-700 dark:text-amber-500 font-medium bg-amber-500/10 px-1.5 py-0.5 rounded mt-0.5">
                      {isEn ? "Available Soon" : "শীঘ্রই আসছে"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 5. Special Note Field */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  {isEn ? "Special Delivery Note (Optional)" : "বিশেষ কোনো নির্দেশনা (ঐচ্ছিক)"}
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-2.5 flex items-center justify-center pointer-events-none text-muted-olive">
                    <span className="material-symbols-outlined text-[18px] leading-none select-none">edit_note</span>
                  </div>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isEn
                        ? "e.g. Call before delivery, deliver after 4 PM, etc."
                        : "যেমন: ডেলিভারির পূর্বে ফোন করবেন, নির্দিষ্ট কোনো নির্দেশনা থাকলে লিখুন..."
                    }
                    className="w-full bg-surface-subtle text-on-surface pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all resize-none min-h-[58px] leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* ========================================================
                RIGHT COLUMN: ORDER SUMMARY (5 Cols)
                ======================================================== */}
            <div className="lg:col-span-5 bg-surface-card rounded-2xl p-4 sm:p-6 border border-border-warm shadow-xs space-y-4 lg:sticky lg:top-24">
              <div className="flex items-center justify-between pb-3 border-b border-border-warm">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center text-[11px] font-bold shrink-0 leading-none">
                    2
                  </span>
                  <h3 className="font-headline-sm text-sm sm:text-base font-bold text-primary leading-none">
                    {isEn ? `Order Summary (${items.length})` : `অর্ডার সামারি (${items.length}টি পণ্য)`}
                  </h3>
                </div>

                {/* Add More Items Button */}
                <Link
                  href="/shop"
                  className="text-xs font-bold text-primary hover:text-success-leaf transition-colors flex items-center gap-1 bg-surface-subtle px-2.5 py-1 rounded-lg border border-border-warm hover:bg-surface-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px] leading-none">add</span>
                  <span>{isEn ? "Add More" : "+ পণ্য যোগ করুন"}</span>
                </Link>
              </div>

              {/* Clean borderless items list - displays all items fully with zero cutoff */}
              <div className="divide-y divide-border-warm/50">
                {items.map((item) => {
                  const prodName = isEn ? item.product.name : item.product.nameBn;
                  const prodImg = item.product.images[0]?.url || "/brand/logo.svg";

                  return (
                    <div
                      key={item.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3 group"
                    >
                      {/* Product Thumbnail */}
                      <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-surface-subtle shrink-0">
                        <Image
                          src={prodImg}
                          alt={prodName}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>

                      {/* Product Details & Compact Qty */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-primary truncate leading-tight">
                          {prodName}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[11px] text-primary font-medium">
                            {formatPrice(item.product.price, { locale: language })}
                          </span>

                          {/* Minimal Quantity Controls */}
                          <div className="flex items-center rounded-md bg-surface-subtle border border-border-warm px-1 py-0.5">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              className="w-4 h-4 rounded flex items-center justify-center text-primary hover:bg-surface-container active:scale-95 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[11px] leading-none">remove</span>
                            </button>
                            <span className="w-5 text-center font-bold text-[11px] text-primary leading-none">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              className="w-4 h-4 rounded flex items-center justify-center text-primary hover:bg-surface-container active:scale-95 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[11px] leading-none">add</span>
                            </button>
                          </div>

                          {/* Remove Item Button */}
                          <button
                            type="button"
                            onClick={() => removeItem(item.product.id)}
                            aria-label="Remove item"
                            className="text-muted-olive hover:text-red-500 p-0.5 rounded transition-colors cursor-pointer"
                            title={isEn ? "Remove product" : "পণ্যটি বাদ দিন"}
                          >
                            <span className="material-symbols-outlined text-[14px] leading-none">delete</span>
                          </button>
                        </div>
                      </div>

                      {/* Total for this item */}
                      <div className="text-right shrink-0">
                        <span className="font-bold text-xs sm:text-sm text-primary">
                          {formatPrice(item.product.price * item.quantity, { locale: language })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Side-by-Side: Coupon Code Box & Price Breakdown Calculation (Natural Auto Heights) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-border-warm items-start">
                {/* Left: Coupon Code Box (Always accessible, replaces coupon on apply, only 1 coupon active at a time) */}
                <div className="bg-surface-subtle p-2.5 rounded-xl border border-border-warm h-auto space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-primary block">
                      {isEn ? "Coupon Code (Optional)" : "ডিসকাউন্ট কুপন (ঐচ্ছিক)"}
                    </span>
                    {appliedCoupon && discountAmount > 0 && (
                      <span className="text-[10px] text-success-leaf font-semibold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-success-leaf animate-pulse" />
                        {isEn ? "1 Coupon Active" : "১টি কুপন সক্রিয়"}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyCoupon();
                        }
                      }}
                      placeholder={appliedCoupon || "BAMBOO50"}
                      className="flex-1 min-w-0 px-2.5 py-1.5 bg-surface-card rounded-lg text-xs font-bold uppercase tracking-wider text-primary border border-border-warm outline-none focus:border-primary transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      className="px-2.5 py-1.5 bg-primary text-on-primary text-xs font-semibold rounded-lg hover:bg-success-leaf transition-colors cursor-pointer shrink-0"
                    >
                      {isEn ? "Apply" : "প্রয়োগ"}
                    </button>
                  </div>

                  {/* Active Applied Coupon Chip with Quick Remove Button */}
                  {appliedCoupon && discountAmount > 0 ? (
                    <div className="flex items-center justify-between bg-success-leaf/10 border border-success-leaf/30 px-2.5 py-1 rounded-lg">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="material-symbols-outlined text-success-leaf text-[14px] leading-none shrink-0">
                          check_circle
                        </span>
                        <span className="font-mono font-bold text-[11px] text-primary uppercase truncate">
                          {appliedCoupon}
                        </span>
                        <span className="text-[10px] text-success-leaf font-bold shrink-0">
                          (-{formatPrice(discountAmount, { locale: language })})
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="text-[10px] text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 px-1.5 py-0.5 rounded transition-colors font-semibold flex items-center gap-0.5 cursor-pointer shrink-0 ml-1"
                        title={isEn ? "Remove this coupon" : "এই কুপনটি বাদ দিন"}
                      >
                        <span className="material-symbols-outlined text-[12px] leading-none">close</span>
                        <span>{isEn ? "Remove" : "বাতিল"}</span>
                      </button>
                    </div>
                  ) : (
                    couponMessage && (
                      <p
                        className={`text-[10px] ${
                          couponMessage.isError ? "text-error font-medium" : "text-success-leaf font-semibold"
                        }`}
                      >
                        {couponMessage.text}
                      </p>
                    )
                  )}
                </div>

                {/* Right: Clean Price Breakdown Calculation (Subtotal, Coupon Discount, Delivery, Total) */}
                <div className="space-y-1.5 bg-surface-subtle p-2.5 rounded-xl border border-border-warm text-xs text-on-surface h-auto">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-muted-olive">{isEn ? "Subtotal:" : "সাবটোটাল:"}</span>
                    <span className="font-semibold text-primary">{formatPrice(subtotal, { locale: language })}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between items-center text-[11px] text-success-leaf font-semibold">
                      <span>{isEn ? `Coupon (${appliedCoupon}):` : `কুপন ছাড় (${appliedCoupon}):`}</span>
                      <span>- {formatPrice(discountAmount, { locale: language })}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-muted-olive">{isEn ? "Delivery Charge:" : "ডেলিভারি চার্জ:"}</span>
                    <span className="font-semibold text-primary">
                      {deliveryFee === 0 ? (isEn ? "Free" : "ফ্রি") : formatPrice(deliveryFee, { locale: language })}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-1.5 border-t border-border-warm/60 font-bold text-xs sm:text-sm text-primary">
                    <span>{isEn ? "Total Amount:" : "সর্বমোট প্রদেয়:"}</span>
                    <span className="font-price-lg text-sm sm:text-base text-primary font-bold">
                      {formatPrice(total, { locale: language })}
                    </span>
                  </div>
                </div>
              </div>

              {/* ONE High-Converting Confirm Order CTA Button */}
              <button
                type="submit"
                form="checkout-form"
                disabled={isSubmitting || items.length === 0}
                className="w-full py-3.5 px-4 rounded-xl bg-primary text-on-primary font-bold text-sm sm:text-base hover:bg-success-leaf transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{isEn ? "Placing Order..." : "অর্ডার সম্পন্ন হচ্ছে..."}</span>
                  </div>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">verified_user</span>
                    <span>
                      {isEn
                        ? `Confirm Order (${formatPrice(total, { locale: language })})`
                        : `অর্ডার কনফার্ম করুন (${formatPrice(total, { locale: language })})`}
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-muted-olive">
                <span className="material-symbols-outlined text-[14px] text-success-leaf">lock</span>
                <span>{isEn ? "100% Safe • Cash on Delivery" : "১০০% নিরাপদ • ক্যাশ অন ডেলিভারি"}</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
