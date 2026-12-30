"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { formatPrice } from "@/lib/utils";
import { getEffectivePrice } from "@/lib/pricing";
import { analytics } from "@/lib/analytics/events";
import { CustomerShippingAddress, Order } from "@/types/order";
import { BD_DISTRICTS } from "@/data/bd-locations";
import {
  CheckCircle2,
  ShoppingCart,
  Store,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  FileText,
  Truck,
  UserPlus,
  Banknote,
  AlertCircle,
  X,
} from "lucide-react";

export function CheckoutClient() {
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    deliveryArea,
    setDeliveryArea,
    deliveryFee,
    appliedCoupon,
    setAppliedCoupon,
    discountAmount,
    total,
    clearCart,
  } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [fullName, setFullName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [district, setDistrict] = useState("Dhaka");
  const [thana, setThana] = useState(BD_DISTRICTS[0].thanas[0]);
  const [address, setAddress] = useState(user?.defaultAddress || "");
  const [notes, setNotes] = useState("");
  const [promoInput, setPromoInput] = useState(appliedCoupon || "");
  const [promoMessage, setPromoMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [formErrors, setFormErrors] = useState<{ fullName?: string; phone?: string; address?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [syncedUserId, setSyncedUserId] = useState<string | null>(user?.id || null);

  if (user?.id && user.id !== syncedUserId) {
    setSyncedUserId(user.id);
    if (user.name && !fullName) setFullName(user.name);
    if (user.phone && !phone) setPhone(user.phone);
    if (user.defaultAddress && !address) setAddress(user.defaultAddress);
  }

  useEffect(() => {
    setDeliveryArea(district === "Dhaka" ? "inside_dhaka" : "outside_dhaka");
  }, [district, setDeliveryArea]);

  const availableThanas =
    BD_DISTRICTS.find((d) => d.district === district)?.thanas || BD_DISTRICTS[BD_DISTRICTS.length - 1].thanas;

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const matched = BD_DISTRICTS.find((d) => d.district === nextDistrict);
    setThana(matched?.thanas[0] || "");
  };

  useEffect(() => {
    if (items.length > 0) {
      analytics.initiateCheckout(items, total);
    }
  }, [items, total]);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon("");
      setPromoMessage(null);
      return;
    }
    const validCoupon = siteConfig.coupons?.find((c) => c.code.toUpperCase() === code);
    if (!validCoupon) {
      setPromoMessage({ type: "err", text: "Invalid promo code." });
      return;
    }
    if (validCoupon.minOrderAmount && subtotal < validCoupon.minOrderAmount) {
      setPromoMessage({
        type: "err",
        text: `Minimum order of ${formatPrice(validCoupon.minOrderAmount, { locale: "en" })} required for "${code}".`,
      });
      return;
    }
    setAppliedCoupon(code);
    setPromoMessage({ type: "ok", text: `Promo "${code}" applied!` });
  };

  const validateForm = () => {
    const errors: { fullName?: string; phone?: string; address?: string } = {};
    if (!fullName.trim()) {
      errors.fullName = "Please enter your full name.";
    }
    const cleanPhone = phone.trim().replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      errors.phone = "Please enter a valid mobile number.";
    }
    if (!address.trim()) {
      errors.address = "Please enter your full delivery address.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (items.length === 0) {
      setSubmitError("Your cart is empty. Please add products before placing an order.");
      return;
    }

    if (!validateForm()) {
      setSubmitError("Please check the highlighted delivery fields below.");
      return;
    }

    setIsSubmitting(true);

    try {
      const shippingAddress: CustomerShippingAddress = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        district,
        city: thana,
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
          paymentMethod: "cash_on_delivery",
        }),
      });

      const data = await res.json();

      if (data.order && data.success) {
        analytics.purchase(data.order);
        setConfirmedOrder(data.order);
        clearCart();
      } else {
        setSubmitError(data.error || "Unable to place order. Please try again.");
      }
    } catch {
      setSubmitError("Network error while placing order. Please try again or contact support.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Order Confirmation View
  if (confirmedOrder) {
    const trackHref = `/track-order?order=${encodeURIComponent(confirmedOrder.orderNumber)}&phone=${encodeURIComponent(confirmedOrder.customer.phone)}`;
    const invoiceHref = `/orders/invoice?order=${encodeURIComponent(confirmedOrder.orderNumber)}&phone=${encodeURIComponent(confirmedOrder.customer.phone)}`;

    return (
      <div className="bg-canvas min-h-[82vh] py-10 sm:py-12 px-3 sm:px-6">
        <div className="max-w-xl mx-auto p-6 sm:p-8 rounded-2xl bg-white border border-border-warm shadow-xs space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider">
              Order Confirmed
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-ink mt-2.5">
              {`Thank you, ${confirmedOrder.customer.fullName}!`}
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted mt-1">
              Order Number:{" "}
              <strong className="text-brand font-mono text-sm sm:text-base font-bold">
                {confirmedOrder.orderNumber}
              </strong>
            </p>
          </div>

          <div className="bg-surface-subtle p-4 sm:p-5 rounded-2xl border border-border-warm text-left space-y-2.5 text-xs sm:text-sm">
            <div className="flex justify-between gap-4 border-b border-border-warm pb-2">
              <span className="text-ink-muted">Delivery Address</span>
              <span className="font-semibold text-ink text-right max-w-[210px] sm:max-w-xs">
                {confirmedOrder.customer.fullAddress}
              </span>
            </div>
            <div className="flex justify-between gap-4 border-b border-border-warm pb-2">
              <span className="text-ink-muted">Contact Phone</span>
              <span className="font-semibold text-ink font-mono">{confirmedOrder.customer.phone}</span>
            </div>
            <div className="flex justify-between gap-4 border-b border-border-warm pb-2">
              <span className="text-ink-muted">Payment</span>
              <span className="font-semibold text-emerald-700">Cash on Delivery (COD)</span>
            </div>
            <div className="flex justify-between pt-1 font-bold text-sm sm:text-base">
              <span className="text-ink">Total to Pay</span>
              <span className="text-brand font-extrabold">
                {formatPrice(confirmedOrder.totalAmount, { locale: "en" })}
              </span>
            </div>
          </div>

          {confirmedOrder.items?.length > 0 && (
            <div className="rounded-2xl border border-border-warm overflow-hidden text-left">
              <div className="px-4 py-2.5 bg-surface-subtle border-b border-border-warm text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Items Ordered ({confirmedOrder.items.length})
              </div>
              <div className="divide-y divide-border-warm">
                {confirmedOrder.items.map((item, i) => (
                  <div key={`${item.productId}-${i}`} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-ink truncate">
                      {item.productName} <span className="text-ink-muted">× {item.quantity}</span>
                    </span>
                    <span className="font-bold text-ink shrink-0">
                      {formatPrice(item.price * item.quantity, { locale: "en" })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-ink-muted">
            We will call you shortly before dispatching your parcel. Helpline:{" "}
            <a href={`tel:${siteConfig.hotline}`} className="text-brand font-bold hover:underline">
              {siteConfig.hotline}
            </a>
          </p>

          <div className="pt-1 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <Link
              href="/account"
              className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <span>My Orders &amp; Profile</span>
            </Link>
            <Link
              href={trackHref}
              className="px-4 py-2.5 rounded-xl bg-white border border-border-warm hover:border-brand text-ink hover:text-brand font-bold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <Truck className="w-4 h-4" />
              <span>Track Order</span>
            </Link>
            <Link
              href={invoiceHref}
              className="px-4 py-2.5 rounded-xl bg-white border border-border-warm hover:border-brand text-ink hover:text-brand font-bold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>View Invoice</span>
            </Link>
          </div>

          {!isAuthenticated && (
            <div className="p-4 rounded-2xl bg-brand-soft/60 border border-brand/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
              <div>
                <p className="text-xs font-bold text-ink">Save your details for faster future orders</p>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  Create a free account to view order history anytime.
                </p>
              </div>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </Link>
            </div>
          )}

          <div>
            <Link
              href="/shop"
              className="text-xs font-semibold text-ink-muted hover:text-brand transition-colors"
            >
              Continue Shopping →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty Cart State
  if (items.length === 0) {
    return (
      <div className="bg-canvas min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-border-warm p-8 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-brand-soft text-brand flex items-center justify-center mx-auto">
            <ShoppingCart className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-extrabold text-ink">Your Cart is Empty</h2>
          <p className="text-xs sm:text-sm text-ink-muted">
            Please add items to your cart before proceeding to checkout.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
          >
            <Store className="w-4 h-4" />
            <span>Explore Products</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pb-28 lg:pb-16 bg-canvas min-h-screen">
      {/* Focused Checkout Top Bar */}
      <header className="bg-white border-b border-border-warm">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center shrink-0" aria-label={`${siteConfig.name} Home`}>
            <Image
              src={siteConfig.logo.src}
              alt={siteConfig.logo.alt}
              width={siteConfig.logo.width}
              height={siteConfig.logo.height}
              priority
              className="h-8 w-auto object-contain object-left"
            />
          </Link>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-warm bg-white hover:border-brand text-xs font-semibold text-ink hover:text-brand transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Shopping</span>
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-5 sm:pt-7 space-y-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Cart &amp; Checkout
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            Complete your delivery details and confirm your Cash on Delivery order.
          </p>
        </div>

        {/* 2-Column Checkout Grid: Product Details (1st) -> Contact & Payment (2nd) */}
        <form id="checkout-form" onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* FIRST COLUMN: 1. Product Details / Order Summary (Top on Mobile, Left on Desktop) */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 bg-white rounded-2xl p-4 sm:p-5 border border-border-warm shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-border-warm">
              <h2 className="text-sm sm:text-base font-bold text-ink">Order Summary</h2>
              <span className="text-xs font-medium text-ink-muted">
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
            </div>

            <div className="divide-y divide-border-warm max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-subtle border border-border-warm shrink-0">
                    <Image
                      src={item.product.images[0]?.url || "/brand/logo.svg"}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-ink truncate">
                      {item.product.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="inline-flex items-center rounded-lg bg-surface-subtle border border-border-warm">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 flex items-center justify-center text-ink hover:text-brand cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold text-ink">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 flex items-center justify-center text-ink hover:text-brand cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        aria-label="Remove item"
                        className="text-ink-muted hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-ink shrink-0">
                    {formatPrice(getEffectivePrice(item.product).price * item.quantity, { locale: "en" })}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo Code Row */}
            <div className="space-y-1.5 pt-2 border-t border-border-warm">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (if any)"
                  className="flex-1 min-w-0 h-9.5 px-3 rounded-xl border border-border-warm bg-surface-subtle text-xs text-ink outline-none focus:border-brand focus:bg-white"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="h-9.5 px-4 rounded-xl border border-border-warm bg-white hover:border-brand hover:text-brand text-xs font-bold text-ink transition-colors cursor-pointer shrink-0"
                >
                  Apply
                </button>
              </div>
              {promoMessage && (
                <p className={`text-[11px] font-medium ${promoMessage.type === "ok" ? "text-emerald-600" : "text-red-500"}`}>
                  {promoMessage.text}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="pt-2.5 border-t border-border-warm space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-semibold text-ink">{formatPrice(subtotal, { locale: "en" })}</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>
                  Delivery ({deliveryArea === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"})
                </span>
                <span className="font-semibold text-ink">{formatPrice(deliveryFee, { locale: "en" })}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount ({appliedCoupon})</span>
                  <span>-{formatPrice(discountAmount, { locale: "en" })}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2.5 border-t border-border-warm text-sm sm:text-base font-extrabold">
                <span className="text-ink">Total Payable</span>
                <span className="text-brand">{formatPrice(total, { locale: "en" })}</span>
              </div>
            </div>
          </div>

          {/* SECOND COLUMN: Contact, Delivery Details, Payment Method & Place Order (Unified Card) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-border-warm shadow-2xs space-y-3.5">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border-warm">
                <h2 className="text-sm sm:text-base font-bold text-ink">
                  Contact &amp; Delivery Details
                </h2>
                {isAuthenticated ? (
                  <span className="text-[11px] font-medium text-ink-muted">
                    Bangladesh Shipping
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-soft/70 border border-brand/20 text-[11px] font-semibold text-ink">
                    <span>Guest Mode</span>
                    <span className="opacity-40">•</span>
                    <Link href="/login" className="text-brand font-bold hover:underline">
                      Log In
                    </Link>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (formErrors.fullName) setFormErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    placeholder="Tanvir Ahmed"
                    className={`w-full h-10 bg-surface-subtle text-ink px-3.5 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                      formErrors.fullName
                        ? "border-red-400 focus:bg-white"
                        : "border-border-warm focus:border-brand focus:bg-white"
                    }`}
                  />
                  {formErrors.fullName && (
                    <p className="text-[11px] text-red-500 mt-1">{formErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <div
                    className={`flex items-center h-10 rounded-xl border bg-surface-subtle overflow-hidden transition-all focus-within:bg-white ${
                      formErrors.phone
                        ? "border-red-400"
                        : "border-border-warm focus-within:border-brand"
                    }`}
                  >
                    <span className="px-2.5 text-xs font-semibold text-ink-muted border-r border-border-warm h-full flex items-center bg-surface-subtle">
                      +880
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (formErrors.phone) setFormErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      placeholder="1712-345678"
                      className="flex-1 min-w-0 h-full px-3 bg-transparent text-ink text-xs sm:text-sm font-mono outline-none"
                    />
                  </div>
                  {formErrors.phone && (
                    <p className="text-[11px] text-red-500 mt-1">{formErrors.phone}</p>
                  )}
                </div>
              </div>

              {/* District & Thana Cascading Selectors (Auto-sets Delivery Charge) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    District <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={district}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full h-10 bg-surface-subtle text-ink px-3 rounded-xl text-xs sm:text-sm border border-border-warm outline-none focus:border-brand focus:bg-white cursor-pointer"
                  >
                    {BD_DISTRICTS.map((d) => (
                      <option key={d.district} value={d.district}>
                        {d.district}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Thana / Area <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={thana}
                    onChange={(e) => setThana(e.target.value)}
                    className="w-full h-10 bg-surface-subtle text-ink px-3 rounded-xl text-xs sm:text-sm border border-border-warm outline-none focus:border-brand focus:bg-white cursor-pointer"
                  >
                    {availableThanas.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Delivery Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (formErrors.address) setFormErrors((p) => ({ ...p, address: undefined }));
                  }}
                  placeholder="House 14, Road 6, Dhanmondi, Dhaka 1205"
                  className={`w-full h-10 bg-surface-subtle text-ink px-3.5 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                    formErrors.address
                      ? "border-red-400 focus:bg-white"
                      : "border-border-warm focus:border-brand focus:bg-white"
                  }`}
                />
                {formErrors.address && (
                  <p className="text-[11px] text-red-500 mt-1">{formErrors.address}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1.5">
                  Delivery Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Call before delivery"
                  className="w-full h-10 bg-surface-subtle text-ink px-3.5 rounded-xl text-xs sm:text-sm border border-border-warm outline-none focus:border-brand focus:bg-white transition-all"
                />
              </div>

              {/* Payment Method (Unified inside the same card after delivery info) */}
              <div className="pt-2 border-t border-border-warm space-y-2">
                <label className="block text-xs font-semibold text-ink">Payment Method</label>
                <div className="p-3 rounded-xl bg-brand-soft/40 border border-brand flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center shrink-0">
                      <Banknote className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-ink">Cash on Delivery (COD)</p>
                      <p className="text-[11px] text-ink-muted">Pay in cash when your parcel arrives</p>
                    </div>
                  </div>
                  <span className="w-4 h-4 rounded-full border border-brand flex items-center justify-center shrink-0">
                    <span className="w-2 h-2 rounded-full bg-brand" />
                  </span>
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-800 flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmitError(null)}
                    aria-label="Dismiss error"
                    className="text-red-500 hover:text-red-700 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-5 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Placing Your Order...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Place Order • {formatPrice(total, { locale: "en" })}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Mobile Sticky Bottom Place Order Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-border-warm px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between gap-3 max-w-xl mx-auto">
          <div className="min-w-0">
            <p className="text-[11px] text-ink-muted font-medium">Total Payable</p>
            <p className="text-base font-bold text-brand leading-tight">
              {formatPrice(total, { locale: "en" })}
            </p>
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={isSubmitting}
            className="h-11 px-5 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-60 shrink-0"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Placing...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Place Order</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
