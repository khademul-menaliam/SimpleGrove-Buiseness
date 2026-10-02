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
    subtotal,
    deliveryArea,
    setDeliveryArea,
    deliveryFee,
    discountAmount,
    total,
    appliedCoupon,
    setAppliedCoupon,
    clearCart,
    setIsCartOpen,
  } = useCart();
  const { isEn, language } = useLanguage();
  const { user, setUser } = useAuth();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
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
      if (user.email) setEmail(user.email);
      if (user.defaultAddress) setAddress(user.defaultAddress);
    }
  }, [user]);

  const [couponInput, setCouponInput] = useState(appliedCoupon);
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(
    appliedCoupon
      ? {
          text: isEn
            ? `'${appliedCoupon}' discount code applied (-${formatPrice(discountAmount, { locale: language })})`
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

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const matched = siteConfig.coupons.find((c) => c.code.toUpperCase() === code);

    if (matched) {
      setAppliedCoupon(code);
      setCouponMessage({
        text: isEn ? `'${code}' discount applied successfully!` : `'${code}' ডিসকাউন্ট কোডটি সফলভাবে প্রযোজ্য হয়েছে!`,
        isError: false,
      });
    } else {
      setCouponMessage({
        text: isEn ? "Invalid or expired coupon code." : "দুঃখিত, কুপন কোডটি সঠিক নয় বা মেয়াদ উত্তীর্ণ।",
        isError: true,
      });
    }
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
      alert(isEn ? "Please enter your full name." : "অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।");
      return;
    }

    if (!phone || phone.trim().length < 11) {
      alert(isEn ? "Please provide a valid 11-digit mobile phone number." : "অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
      return;
    }

    if (!address.trim()) {
      alert(isEn ? "Please enter your full delivery address." : "অনুগ্রহ করে আপনার সম্পূর্ণ ঠিকানা লিখুন।");
      return;
    }

    if ((paymentMethod === "bkash" || paymentMethod === "nagad") && !transactionId.trim()) {
      const confirmProceed = window.confirm(
        isEn
          ? `You have selected ${paymentMethod.toUpperCase()} but haven't entered a Transaction ID. Would you like to place the order and send the TrxID via WhatsApp/SMS later?`
          : `আপনি ${paymentMethod === "bkash" ? "বিকাশ" : "নগদ"} নির্বাচন করেছেন কিন্তু ট্রানজেকশন আইডি (TrxID) দেননি। আপনি কি অর্ডার প্লেস করতে চান এবং পরবর্তীতে হোয়াটসঅ্যাপ/ফোনে TrxID জানাবেন?`
      );
      if (!confirmProceed) return;
    }

    setIsSubmitting(true);

    try {
      const shippingAddress: CustomerShippingAddress = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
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

  const paymentMethodsList = [
    {
      id: "cash_on_delivery" as const,
      name: isEn ? "Cash on Delivery (COD)" : "ক্যাশ অন ডেলিভারি (COD)",
      desc: isEn ? "Pay in cash when you receive the parcel at your doorstep" : "পণ্য হাতে পেয়ে চেক করে সম্পূর্ণ মূল্য পরিশোধ করুন",
      badge: isEn ? "Most Popular" : "জনপ্রিয়",
      badgeColor: "bg-primary/10 text-primary",
      icon: "payments",
    },
    {
      id: "bkash" as const,
      name: isEn ? "bKash Payment / Send Money" : "বিকাশ (bKash পেমেন্ট বা সেন্ড মানি)",
      desc: isEn ? "Instant pre-payment with bKash Personal/Merchant" : "বিকাশ অ্যাপ বা *247# থেকে সেন্ড মানি / পেমেন্ট করুন",
      badge: isEn ? "Free Delivery Offer" : "ফ্রি ডেলিভারি অফার",
      badgeColor: "bg-pink-100 text-pink-700 dark:bg-pink-950/50 dark:text-pink-300",
      icon: "account_balance_wallet",
    },
    {
      id: "nagad" as const,
      name: isEn ? "Nagad Payment / Send Money" : "নগদ (Nagad পেমেন্ট বা সেন্ড মানি)",
      desc: isEn ? "Instant pre-payment with Nagad Personal/Merchant" : "নগদ অ্যাপ বা *167# থেকে সেন্ড মানি / পেমেন্ট করুন",
      badge: isEn ? "Free Delivery Offer" : "ফ্রি ডেলিভারি অফার",
      badgeColor: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
      icon: "smartphone",
    },
  ];

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="p-8 sm:p-12 rounded-3xl bg-surface-card border border-border-warm shadow-xl space-y-6">
          <div className="w-20 h-20 rounded-full bg-success-leaf/15 text-success-leaf flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-[48px]">
              check_circle
            </span>
          </div>

          <div>
            <span className="px-3 py-1 rounded-full bg-success-leaf/10 text-success-leaf text-xs font-bold uppercase tracking-wider">
              {isEn ? "Order Confirmed Successfully" : "অর্ডার সফলভাবে নিশ্চিত হয়েছে"}
            </span>
            <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary mt-2">
              {isEn ? `Thank you, ${confirmedOrder.customer.fullName}!` : `ধন্যবাদ, ${confirmedOrder.customer.fullName}!`}
            </h1>
            <p className="text-sm text-muted-olive mt-1">
              {isEn ? "Order Number: " : "আপনার অর্ডার নম্বর: "}
              <strong className="text-primary font-mono text-base">
                {confirmedOrder.orderNumber}
              </strong>
            </p>
          </div>

          <div className="bg-surface-subtle p-6 rounded-2xl border border-border-warm text-left space-y-3 text-sm">
            <div className="flex justify-between border-b border-border-warm/70 pb-2">
              <span className="text-muted-olive">{isEn ? "Delivery Address:" : "ডেলিভারি ঠিকানা:"}</span>
              <span className="font-semibold text-primary text-right max-w-xs">
                {confirmedOrder.customer.fullAddress}
              </span>
            </div>
            <div className="flex justify-between border-b border-border-warm/70 pb-2">
              <span className="text-muted-olive">{isEn ? "Contact Phone:" : "যোগাযোগের নম্বর:"}</span>
              <span className="font-semibold text-primary">
                {confirmedOrder.customer.phone}
              </span>
            </div>
            <div className="flex justify-between border-b border-border-warm/70 pb-2">
              <span className="text-muted-olive">{isEn ? "Payment Method:" : "পেমেন্ট পদ্ধতি:"}</span>
              <span className="font-semibold text-success-leaf">
                {confirmedOrder.paymentMethod === "bkash"
                  ? "bKash (বিকাশ)"
                  : confirmedOrder.paymentMethod === "nagad"
                  ? "Nagad (নগদ)"
                  : isEn
                  ? "Cash on Delivery"
                  : "ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে পরিশোধ)"}
              </span>
            </div>
            {confirmedOrder.transactionId && (
              <div className="flex justify-between border-b border-border-warm/70 pb-2">
                <span className="text-muted-olive">{isEn ? "Transaction ID (TrxID):" : "ট্রানজেকশন আইডি (TrxID):"}</span>
                <span className="font-mono font-bold text-primary">
                  {confirmedOrder.transactionId}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-1 font-bold text-base">
              <span className="text-primary">{isEn ? "Total Amount:" : "সর্বমোট মূল্য:"}</span>
              <span className="text-primary font-price-lg">
                {formatPrice(confirmedOrder.totalAmount, { locale: language })}
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-on-surface-variant">
            {isEn
              ? "Our representative will contact you shortly to confirm shipment. For queries call: "
              : "আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে ফোনে যোগাযোগ করে ডেলিভারি নিশ্চিত করবেন। কোনো প্রয়োজনে কল করুন: "}
            <a href={`tel:${siteConfig.hotline}`} className="text-primary font-bold hover:underline">
              {isEn ? siteConfig.hotline : siteConfig.hotlineDisplay}
            </a>
          </p>

          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href="/"
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-success-leaf transition-colors"
            >
              {isEn ? "Back to Homepage" : "হোমপেজে ফিরে যান"}
            </Link>
            <Link
              href="/shop"
              className="px-6 py-3 rounded-xl bg-surface-subtle text-primary font-semibold text-sm hover:bg-surface-container transition-colors border border-border-warm"
            >
              {isEn ? "Continue Shopping" : "আরও কেনাকাটা করুন"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Express Checkout Hero Banner */}
      <section className="relative w-full bg-primary text-on-primary py-8 sm:py-10 overflow-hidden border-b border-primary-container">
        <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-bamboo-tan/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -top-20 w-80 h-80 rounded-full bg-success-leaf/15 blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 bg-bamboo-tan/20 text-bamboo-tan px-3 py-1 rounded-full font-label-sm text-xs font-semibold">
                <span className="material-symbols-outlined text-[16px]">bolt</span>
                <span>{isEn ? "Quick 1-Page Express Checkout" : "সহজ ও দ্রুত ১-পৃষ্ঠা চেকআউট"}</span>
              </div>
              <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold tracking-tight text-on-primary">
                {isEn ? "Secure Order Checkout" : "নিরাপদ অর্ডার চেকআউট"}
              </h1>
              <p className="font-body-md text-xs sm:text-sm text-on-primary-container max-w-2xl">
                {isEn
                  ? "No registration required! Order in 30 seconds with Cash on Delivery, bKash, or Nagad."
                  : "কোনো রেজিস্ট্রেশন ছাড়াই মাত্র ৩০ সেকেন্ডে তথ্য দিয়ে অর্ডার সম্পন্ন করুন। ক্যাশ অন ডেলিভারি, বিকাশ ও নগদ পেমেন্ট সুবিধা।"}
              </p>
            </div>

            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 bg-surface-cream text-primary px-4 py-2.5 rounded-xl shadow-md hover:bg-surface-subtle transition-all duration-200 self-start md:self-auto"
            >
              <span className="material-symbols-outlined text-wood-brown">
                shopping_bag
              </span>
              <span className="font-label-lg text-sm font-semibold">
                {isEn ? `View Cart (${items.length})` : `কার্ট দেখুন (${items.length})`}
              </span>
              <span className="bg-secondary text-on-secondary px-2 py-0.5 rounded-full font-label-sm text-[11px] font-bold">
                {formatPrice(subtotal, { locale: language })}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Checkout Interface */}
      <div className="w-full bg-surface-cream py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Trust Indicator Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="flex items-center gap-3 bg-surface-card p-4 rounded-xl border border-border-warm shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-success-leaf/10 text-success-leaf flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  local_shipping
                </span>
              </div>
              <div>
                <h4 className="font-label-lg text-xs sm:text-sm text-primary font-semibold">
                  {isEn ? "Nationwide Delivery" : "সমগ্র বাংলাদেশে ডেলিভারি"}
                </h4>
                <p className="font-body-sm text-xs text-muted-olive">
                  {isEn ? "Within 2-4 working days" : "২ থেকে ৪ কার্যদিবসের মধ্যে"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-surface-card p-4 rounded-xl border border-border-warm shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-bamboo-tan/20 text-wood-brown flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  price_check
                </span>
              </div>
              <div>
                <h4 className="font-label-lg text-xs sm:text-sm text-primary font-semibold">
                  {isEn ? "Multiple Payment Modes" : "পেমেন্ট সুবিধা"}
                </h4>
                <p className="font-body-sm text-xs text-muted-olive">
                  {isEn ? "COD, bKash & Nagad" : "ক্যাশ অন ডেলিভারি, বিকাশ ও নগদ"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-surface-card p-4 rounded-xl border border-border-warm shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  verified
                </span>
              </div>
              <div>
                <h4 className="font-label-lg text-xs sm:text-sm text-primary font-semibold">
                  {isEn ? "100% Quality Assured" : "১০০% নিরাপদ ও মানসম্মত"}
                </h4>
                <p className="font-body-sm text-xs text-muted-olive">
                  {isEn ? "Tested daily essentials" : "টেকসই ও খাদ্য-নিরাপদ সামগ্রী"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-surface-card p-4 rounded-xl border border-border-warm shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  support_agent
                </span>
              </div>
              <div>
                <h4 className="font-label-lg text-xs sm:text-sm text-primary font-semibold">
                  {isEn ? "24/7 Helpline" : "২৪/৭ হেল্পলাইন"}
                </h4>
                <p className="font-body-sm text-xs text-muted-olive">
                  {isEn ? siteConfig.hotline : siteConfig.hotlineDisplay}
                </p>
              </div>
            </div>
          </div>

          {/* Checkout Form Container */}
          <form id="checkout-form" onSubmit={handleSubmitOrder}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Delivery Details & Payment Mode Form (7 Cols) */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                {/* Step 1: Shipping & Contact Form */}
                <div className="bg-surface-card rounded-2xl p-6 sm:p-8 border border-border-warm shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b border-border-warm">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-lg text-sm font-bold">
                        1
                      </span>
                      <div>
                        <h2 className="font-headline-sm text-base sm:text-lg font-bold text-primary">
                          {isEn ? "Shipping & Contact Information" : "ডেলিভারি ও যোগাযোগের তথ্য"}
                        </h2>
                        <p className="text-xs text-muted-olive">
                          {isEn ? "Enter your details to receive your parcel promptly" : "সঠিক তথ্য দিন যাতে আপনার পার্সেল দ্রুত পৌঁছে যায়"}
                        </p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-success-leaf text-[24px]">
                      lock
                    </span>
                  </div>

                  {/* Form Fields */}
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-primary mb-1">
                      {isEn ? "Full Name" : "আপনার পূর্ণ নাম (Full Name)"} <span className="text-error">*</span>
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-3 text-muted-olive text-[20px]">
                        person
                      </span>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={isEn ? "e.g. John Doe" : "যেমন: তারিকুল ইসলাম"}
                        className="w-full bg-surface-cream text-on-surface pl-10 pr-4 py-2.5 rounded-xl text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-primary mb-1">
                      {isEn ? "Active Mobile Phone" : "সচল মোবাইল নম্বর (Active Mobile Number)"}{" "}
                      <span className="text-error">*</span>
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-3 text-muted-olive text-[20px]">
                        call
                      </span>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="017XXXXXXXX / 018XXXXXXXX"
                        className="w-full bg-surface-cream text-on-surface pl-10 pr-4 py-2.5 rounded-xl text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
                      />
                    </div>
                    <p className="text-[11px] text-muted-olive mt-1">
                      {isEn
                        ? "Provide an 11-digit active number for courier confirmation."
                        : "ডেলিভারি সংক্রান্ত কলের জন্য সচল ১১ ডিজিটের নম্বর দিন।"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-primary mb-1">
                      {isEn ? "Email Address (For Order Tracking & Account)" : "ইমেইল ঠিকানা (অর্ডার ট্র্যাকিং ও অ্যাকাউন্ট)"}{" "}
                      <span className="text-muted-olive font-normal text-xs">{isEn ? "(Optional)" : "(ঐচ্ছিক)"}</span>
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-3 text-muted-olive text-[20px]">
                        mail
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@email.com"
                        className="w-full bg-surface-cream text-on-surface pl-10 pr-4 py-2.5 rounded-xl text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-primary mb-1">
                      {isEn ? "Full Street Address" : "সম্পূর্ণ ডেলিভারি ঠিকানা (Full Address)"}{" "}
                      <span className="text-error">*</span>
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-3 text-muted-olive text-[20px]">
                        home_pin
                      </span>
                      <textarea
                        required
                        rows={3}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={
                          isEn
                            ? "House/Flat no, Street/Road, Area/Village, Thana, District..."
                            : "বাসা নং, রোড নং, এলাকা/গ্রাম, থানা/উপজেলা এবং জেলার নাম লিখুন..."
                        }
                        className="w-full bg-surface-cream text-on-surface pl-10 pr-4 py-2.5 rounded-xl text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all resize-none"
                      />
                    </div>
                  </div>

                  {/* Delivery Area Switcher */}
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-primary mb-2">
                      {isEn ? "Select Delivery Area" : "ডেলিভারি এরিয়া নির্বাচন করুন"} <span className="text-error">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label
                        className={`relative flex items-center justify-between p-4 rounded-xl cursor-pointer border transition-all ${
                          deliveryArea === "inside_dhaka"
                            ? "bg-surface-subtle border-primary shadow-sm"
                            : "bg-surface-card border-border-warm hover:bg-surface-container"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="delivery_area"
                            checked={deliveryArea === "inside_dhaka"}
                            onChange={() => setDeliveryArea("inside_dhaka")}
                            className="w-4 h-4 accent-primary cursor-pointer"
                          />
                          <div>
                            <div className="text-sm text-primary font-semibold">
                              {isEn ? "Inside Dhaka" : "ঢাকার ভিতরে"}
                            </div>
                            <div className="text-xs text-muted-olive">
                              {isEn
                                ? `Home Delivery (${siteConfig.shipping.estimatedDeliveryDhaka})`
                                : `হোম ডেলিভারি (${siteConfig.shipping.estimatedDeliveryDhaka})`}
                            </div>
                          </div>
                        </div>
                        <span className="font-price-md text-sm text-primary font-bold">
                          {formatPrice(siteConfig.shipping.insideDhakaFee, { locale: language })}
                        </span>
                      </label>

                      <label
                        className={`relative flex items-center justify-between p-4 rounded-xl cursor-pointer border transition-all ${
                          deliveryArea === "outside_dhaka"
                            ? "bg-surface-subtle border-primary shadow-sm"
                            : "bg-surface-card border-border-warm hover:bg-surface-container"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="delivery_area"
                            checked={deliveryArea === "outside_dhaka"}
                            onChange={() => setDeliveryArea("outside_dhaka")}
                            className="w-4 h-4 accent-primary cursor-pointer"
                          />
                          <div>
                            <div className="text-sm text-primary font-semibold">
                              {isEn ? "Outside Dhaka" : "ঢাকার বাইরে"}
                            </div>
                            <div className="text-xs text-muted-olive">
                              {isEn
                                ? `All Bangladesh (${siteConfig.shipping.estimatedDeliveryOutside})`
                                : `সারা বাংলাদেশে (${siteConfig.shipping.estimatedDeliveryOutside})`}
                            </div>
                          </div>
                        </div>
                        <span className="font-price-md text-sm text-primary font-bold">
                          {formatPrice(siteConfig.shipping.outsideDhakaFee, { locale: language })}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Order Special Notes */}
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-primary mb-1">
                      {isEn ? "Special Delivery Note (Optional)" : "বিশেষ নির্দেশনা (ঐচ্ছিক)"}
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-3 text-muted-olive text-[20px]">
                        edit_note
                      </span>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={
                          isEn
                            ? "e.g. Call before delivery, deliver on Friday, etc."
                            : "যেমন: ডেলিভারির আগে ফোন করবেন, শুক্রবারে চাই ইত্যাদি"
                        }
                        className="w-full bg-surface-cream text-on-surface pl-10 pr-4 py-2.5 rounded-xl text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 2: Payment Method Selector */}
                <div className="bg-surface-card rounded-2xl p-6 sm:p-8 border border-border-warm shadow-sm space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-border-warm">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-lg text-sm font-bold">
                        2
                      </span>
                      <div>
                        <h2 className="font-headline-sm text-base sm:text-lg font-bold text-primary">
                          {isEn ? "Payment Method" : "পেমেন্ট মাধ্যম নির্বাচন করুন"}
                        </h2>
                        <p className="text-xs text-muted-olive">
                          {isEn ? "Choose your preferred payment mode" : "আপনার সুবিধাজনক পেমেন্ট পদ্ধতি বেছে নিন"}
                        </p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-primary text-[24px]">
                      account_balance
                    </span>
                  </div>

                  {/* Payment Method Cards */}
                  <div className="space-y-3">
                    {paymentMethodsList.map((method) => {
                      const isSelected = paymentMethod === method.id;
                      return (
                        <div
                          key={method.id}
                          onClick={() => setPaymentMethod(method.id)}
                          className={`p-4 rounded-xl border cursor-pointer transition-all ${
                            isSelected
                              ? "bg-surface-subtle border-primary shadow-sm ring-1 ring-primary"
                              : "bg-surface-card border-border-warm hover:bg-surface-container/60"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="payment_method"
                                checked={isSelected}
                                onChange={() => setPaymentMethod(method.id)}
                                className="w-4.5 h-4.5 accent-primary cursor-pointer"
                              />
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary text-[20px]">
                                  {method.icon}
                                </span>
                                <div>
                                  <span className="text-sm font-bold text-primary block">
                                    {method.name}
                                  </span>
                                  <span className="text-xs text-muted-olive block">
                                    {method.desc}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${method.badgeColor}`}>
                              {method.badge}
                            </span>
                          </div>

                          {/* Dynamic Payment Instruction Panel */}
                          {isSelected && method.id === "bkash" && (
                            <div className="mt-4 pt-3 border-t border-pink-200 dark:border-pink-900/50 bg-pink-50/70 dark:bg-pink-950/20 p-4 rounded-xl space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-neutral-900 p-3 rounded-lg border border-pink-200">
                                <div>
                                  <span className="text-xs text-muted-olive block">
                                    {isEn ? "bKash Send Money / Merchant Number:" : "বিকাশ পার্সোনাল / সেন্ড মানি নম্বর:"}
                                  </span>
                                  <span className="text-base font-mono font-bold text-pink-700 dark:text-pink-400">
                                    {siteConfig.hotline}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopyPaymentNumber(siteConfig.hotline);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-pink-600 text-white font-semibold text-xs hover:bg-pink-700 transition-colors flex items-center gap-1 shadow-xs"
                                >
                                  <span className="material-symbols-outlined text-[14px]">
                                    {copiedNumber ? "check" : "content_copy"}
                                  </span>
                                  <span>{copiedNumber ? (isEn ? "Copied!" : "কপি হয়েছে!") : (isEn ? "Copy Number" : "নম্বর কপি করুন")}</span>
                                </button>
                              </div>

                              <div className="text-xs text-on-surface-variant space-y-1">
                                <p className="font-semibold text-primary">
                                  {isEn ? "How to pay via bKash:" : "বিকাশের মাধ্যমে পরিশোধের নিয়ম:"}
                                </p>
                                <p>1. {isEn ? `Open bKash App or dial *247# and Send Money to ${siteConfig.hotline}` : `bKash অ্যাপ বা *247# ডায়াল করে ${siteConfig.hotlineDisplay} নম্বরে সেন্ড মানি করুন।`}</p>
                                <p>2. {isEn ? "Enter the total order amount as payment." : "সর্বমোট অর্ডার মূল্য সেন্ড মানি করুন।"}</p>
                                <p>3. {isEn ? "Enter your Sender Mobile Number and Transaction ID (TrxID) below." : "নিচের বক্সে আপনার প্রেরক নম্বর ও ট্রানজেকশন আইডি (TrxID) দিন।"}</p>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                <div>
                                  <label className="block text-xs font-semibold text-primary mb-1">
                                    {isEn ? "Sender bKash Number" : "প্রেরকের বিকাশ নম্বর"}
                                  </label>
                                  <input
                                    type="tel"
                                    value={senderNumber}
                                    onChange={(e) => setSenderNumber(e.target.value)}
                                    placeholder="01XXXXXXXXX"
                                    className="w-full bg-white dark:bg-neutral-900 text-on-surface px-3 py-2 rounded-lg text-xs border border-pink-200 outline-none focus:border-pink-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-primary mb-1">
                                    {isEn ? "bKash Transaction ID (TrxID)" : "ট্রানজেকশন আইডি (TrxID)"}
                                  </label>
                                  <input
                                    type="text"
                                    value={transactionId}
                                    onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
                                    placeholder="e.g. 9J7A6K2L"
                                    className="w-full bg-white dark:bg-neutral-900 text-on-surface px-3 py-2 rounded-lg text-xs font-mono font-bold uppercase border border-pink-200 outline-none focus:border-pink-500"
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {isSelected && method.id === "nagad" && (
                            <div className="mt-4 pt-3 border-t border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 p-4 rounded-xl space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-neutral-900 p-3 rounded-lg border border-amber-200">
                                <div>
                                  <span className="text-xs text-muted-olive block">
                                    {isEn ? "Nagad Send Money Number:" : "নগদ পার্সোনাল / সেন্ড মানি নম্বর:"}
                                  </span>
                                  <span className="text-base font-mono font-bold text-amber-700 dark:text-amber-400">
                                    {siteConfig.hotline}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopyPaymentNumber(siteConfig.hotline);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold text-xs hover:bg-amber-700 transition-colors flex items-center gap-1 shadow-xs"
                                >
                                  <span className="material-symbols-outlined text-[14px]">
                                    {copiedNumber ? "check" : "content_copy"}
                                  </span>
                                  <span>{copiedNumber ? (isEn ? "Copied!" : "কপি হয়েছে!") : (isEn ? "Copy Number" : "নম্বর কপি করুন")}</span>
                                </button>
                              </div>

                              <div className="text-xs text-on-surface-variant space-y-1">
                                <p className="font-semibold text-primary">
                                  {isEn ? "How to pay via Nagad:" : "নগদের মাধ্যমে পরিশোধের নিয়ম:"}
                                </p>
                                <p>1. {isEn ? `Open Nagad App or dial *167# and Send Money to ${siteConfig.hotline}` : `নগদ অ্যাপ বা *167# ডায়াল করে ${siteConfig.hotlineDisplay} নম্বরে সেন্ড মানি করুন।`}</p>
                                <p>2. {isEn ? "Enter the total order amount as payment." : "সর্বমোট অর্ডার মূল্য সেন্ড মানি করুন।"}</p>
                                <p>3. {isEn ? "Enter your Sender Mobile Number and Transaction ID (TrxID) below." : "নিচের বক্সে আপনার প্রেরক নম্বর ও ট্রানজেকশন আইডি (TrxID) দিন।"}</p>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                <div>
                                  <label className="block text-xs font-semibold text-primary mb-1">
                                    {isEn ? "Sender Nagad Number" : "প্রেরকের নগদ নম্বর"}
                                  </label>
                                  <input
                                    type="tel"
                                    value={senderNumber}
                                    onChange={(e) => setSenderNumber(e.target.value)}
                                    placeholder="01XXXXXXXXX"
                                    className="w-full bg-white dark:bg-neutral-900 text-on-surface px-3 py-2 rounded-lg text-xs border border-amber-200 outline-none focus:border-amber-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-primary mb-1">
                                    {isEn ? "Nagad Transaction ID (TrxID)" : "ট্রানজেকশন আইডি (TrxID)"}
                                  </label>
                                  <input
                                    type="text"
                                    value={transactionId}
                                    onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
                                    placeholder="e.g. 7K2M9P4L"
                                    className="w-full bg-white dark:bg-neutral-900 text-on-surface px-3 py-2 rounded-lg text-xs font-mono font-bold uppercase border border-amber-200 outline-none focus:border-amber-500"
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Order Summary & ONE Unified Submit Button (5 Cols) */}
              <div className="lg:col-span-5 flex flex-col gap-6 sticky top-24">
                <div className="bg-surface-card rounded-2xl p-6 sm:p-8 border border-border-warm shadow-sm space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-border-warm">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-lg text-sm font-bold">
                        3
                      </span>
                      <h3 className="font-headline-sm text-base sm:text-lg font-bold text-primary">
                        {isEn ? `Order Summary (${items.length} items)` : `অর্ডার রিভিউ (${items.length}টি পণ্য)`}
                      </h3>
                    </div>
                    <Link
                      href="/cart"
                      className="text-xs text-wood-brown hover:underline flex items-center gap-0.5"
                    >
                      <span>{isEn ? "Edit Cart" : "পরিবর্তন করুন"}</span>
                      <span className="material-symbols-outlined text-[14px]">
                        tune
                      </span>
                    </Link>
                  </div>

                  {/* Items List */}
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-surface-subtle border border-border-warm/60"
                      >
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-surface-container">
                          <Image
                            src={item.product.images[0]?.url || "/brand/logo.svg"}
                            alt={isEn ? item.product.name : item.product.nameBn}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="text-xs sm:text-sm font-semibold text-primary truncate">
                            {isEn ? item.product.name : item.product.nameBn}
                          </h5>
                          <div className="flex items-center gap-2 text-xs text-muted-olive">
                            <span>{isEn ? `Qty: ${item.quantity}` : `পরিমাণ: ${item.quantity} টি`}</span>
                            <span>•</span>
                            <span className="text-success-leaf font-medium">{isEn ? "In Stock" : "ইন স্টক"}</span>
                          </div>
                        </div>
                        <span className="font-price-md text-xs sm:text-sm font-bold text-primary shrink-0">
                          {formatPrice(item.product.price * item.quantity, { locale: language })}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Coupon Code Input */}
                  <div className="bg-surface-cream p-4 rounded-xl border border-border-warm space-y-2">
                    <div className="flex items-center gap-1.5 text-xs text-primary font-semibold">
                      <span className="material-symbols-outlined text-[18px] text-wood-brown">
                        loyalty
                      </span>
                      <span>{isEn ? "Discount / Promo Code" : "ডিসকাউন্ট বা প্রমো কোড"}</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="ECOFREE"
                        className="flex-1 px-3 py-2 rounded-lg bg-surface-card text-xs sm:text-sm font-bold uppercase tracking-wider text-primary border border-border-warm outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-4 py-2 bg-primary text-on-primary text-xs sm:text-sm font-semibold rounded-lg hover:bg-success-leaf transition-colors shrink-0"
                      >
                        {isEn ? "Apply" : "প্রয়োগ করুন"}
                      </button>
                    </div>
                    {couponMessage && (
                      <p
                        className={`text-xs ${
                          couponMessage.isError ? "text-error font-medium" : "text-success-leaf font-semibold"
                        }`}
                      >
                        {couponMessage.text}
                      </p>
                    )}
                  </div>

                  {/* Price Breakdown Calculation */}
                  <div className="space-y-2.5 py-3 border-t border-b border-border-warm text-sm text-on-surface">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-olive">{isEn ? "Items Subtotal:" : "পণ্যগুলোর সাবটোটাল:"}</span>
                      <span className="font-semibold">{formatPrice(subtotal, { locale: language })}</span>
                    </div>

                    {discountAmount > 0 && (
                      <div className="flex justify-between items-center text-success-leaf font-semibold">
                        <span>{isEn ? `Coupon Discount (${appliedCoupon}):` : "কুপন ডিসকাউন্ট:"}</span>
                        <span>- {formatPrice(discountAmount, { locale: language })}</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <span className="text-muted-olive">{isEn ? "Delivery Charge:" : "ডেলিভারি চার্জ:"}</span>
                      <span className="font-semibold">
                        {deliveryFee === 0 ? (isEn ? "Free" : "ফ্রি") : formatPrice(deliveryFee, { locale: language })}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-border-warm/60 font-bold text-base sm:text-lg text-primary">
                      <span>{isEn ? "Total Payable:" : "সর্বমোট প্রদেয় মূল্য:"}</span>
                      <span className="font-price-lg">{formatPrice(total, { locale: language })}</span>
                    </div>
                  </div>

                  {/* ONE Unified Master Confirm Order CTA */}
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={isSubmitting || items.length === 0}
                    className="w-full py-4 px-6 rounded-xl bg-primary text-on-primary font-bold text-base sm:text-lg hover:bg-success-leaf transition-all shadow-xl flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{isEn ? "Processing order..." : "অর্ডার সম্পন্ন হচ্ছে..."}</span>
                      </div>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[22px]">
                          verified_user
                        </span>
                        <span>
                          {paymentMethod === "bkash"
                            ? isEn
                              ? `Confirm bKash Order (${formatPrice(total, { locale: language })})`
                              : `বিকাশ অর্ডার নিশ্চিত করুন (${formatPrice(total, { locale: language })})`
                            : paymentMethod === "nagad"
                            ? isEn
                              ? `Confirm Nagad Order (${formatPrice(total, { locale: language })})`
                              : `নগদ অর্ডার নিশ্চিত করুন (${formatPrice(total, { locale: language })})`
                            : isEn
                            ? `Confirm Order (Cash on Delivery)`
                            : `অর্ডার নিশ্চিত করুন (ক্যাশ অন ডেলিভারি)`}
                        </span>
                        <span className="material-symbols-outlined text-[20px]">
                          arrow_forward
                        </span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-center text-muted-olive leading-tight">
                    {isEn
                      ? "🔒 256-bit Encrypted Checkout. Your information is safe & protected."
                      : "🔒 ২৫৬-বিট নিরাপদ এনক্রিপ্টেড চেকআউট। আপনার তথ্য সম্পূর্ণ সুরক্ষিত।"}
                  </p>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
