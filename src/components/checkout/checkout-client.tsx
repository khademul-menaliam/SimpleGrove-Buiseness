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
  Check,
  CheckCircle2,
  ShoppingCart,
  Store,
  Plus,
  Minus,
  Trash2,
  FileText,
  Truck,
  UserPlus,
  Banknote,
  AlertCircle,
  X,
  Phone,
} from "lucide-react";

export function CheckoutClient() {
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    itemCount,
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
      setSubmitError("Please check the highlighted delivery fields.");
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

  // =========================================================================
  // ORDER CONFIRMATION VIEW (Reference-Inspired Clean Receipt)
  // =========================================================================
  if (confirmedOrder) {
    const trackHref = `/track-order?order=${encodeURIComponent(confirmedOrder.orderNumber)}&phone=${encodeURIComponent(confirmedOrder.customer.phone)}`;
    const invoiceHref = `/orders/invoice?order=${encodeURIComponent(confirmedOrder.orderNumber)}&phone=${encodeURIComponent(confirmedOrder.customer.phone)}`;

    return (
      <div className="min-h-[75vh] bg-white">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
          {/* Top Confirmation Hero */}
          <div className="text-center">
            <span className="mx-auto grid w-14 h-14 place-items-center rounded-full bg-brand-soft text-brand">
              <Check className="w-7 h-7 stroke-[2.2]" />
            </span>
            <h1 className="mt-4 text-xl sm:text-2xl font-bold text-ink">
              Thank you! Your order has been placed.
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              We will call you soon to confirm your order.
            </p>
            <p className="mt-4 inline-block rounded-xl bg-surface-subtle border border-border-warm px-4 py-2 font-mono text-base sm:text-lg font-bold tracking-wider text-ink">
              {confirmedOrder.orderNumber}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Keep this order number to track your order.
            </p>
          </div>

          {/* Itemized Receipt Card */}
          <div className="mt-7 rounded-2xl border border-border-warm overflow-hidden bg-white">
            <ul className="divide-y divide-border-warm/60 px-5 text-sm">
              {confirmedOrder.items.map((item, i) => (
                <li key={`${item.productId}-${i}`} className="flex justify-between gap-4 py-3">
                  <span className="text-ink">
                    {item.productName}{" "}
                    <span className="text-ink-muted">× {item.quantity}</span>
                  </span>
                  <span className="font-semibold text-ink shrink-0">
                    {formatPrice(item.price * item.quantity, { locale: "en" })}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-border-warm bg-surface-subtle px-5 py-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Subtotal</dt>
                <dd className="font-medium text-ink">{formatPrice(confirmedOrder.subtotal, { locale: "en" })}</dd>
              </div>
              {confirmedOrder.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Discount</dt>
                  <dd>-{formatPrice(confirmedOrder.discountAmount, { locale: "en" })}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-muted">Delivery</dt>
                <dd className="font-medium text-ink">
                  {confirmedOrder.deliveryFee ? formatPrice(confirmedOrder.deliveryFee, { locale: "en" }) : "Free"}
                </dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-border-warm text-base font-bold">
                <dt className="text-ink">Total to pay on delivery</dt>
                <dd className="text-brand">{formatPrice(confirmedOrder.totalAmount, { locale: "en" })}</dd>
              </div>
            </dl>
          </div>

          {/* Delivery To Card */}
          <div className="mt-5 rounded-2xl border border-border-warm p-5 text-sm bg-white">
            <p className="font-semibold text-ink">Delivery to</p>
            <p className="mt-1 text-ink-muted">
              {confirmedOrder.customer.fullName} ·{" "}
              <span className="font-mono text-ink">{confirmedOrder.customer.phone}</span>
            </p>
            <p className="mt-0.5 text-ink-muted">
              {confirmedOrder.customer.fullAddress}
              {confirmedOrder.customer.city ? `, ${confirmedOrder.customer.city}` : ""}
              {confirmedOrder.customer.district ? `, ${confirmedOrder.customer.district}` : ""}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <Link
              href="/account"
              className="h-10.5 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <span>My Orders &amp; Profile</span>
            </Link>
            <Link
              href={trackHref}
              className="h-10.5 px-4 rounded-xl bg-white border border-border-warm hover:border-brand text-ink hover:text-brand font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <Truck className="w-4 h-4" />
              <span>Track Order</span>
            </Link>
            <Link
              href={invoiceHref}
              className="h-10.5 px-4 rounded-xl bg-white border border-border-warm hover:border-brand text-ink hover:text-brand font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>View Invoice</span>
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-ink-muted">
            <Link href="/shop" className="font-semibold text-brand hover:underline">
              Continue shopping →
            </Link>
            <span>•</span>
            <a
              href={`tel:${siteConfig.hotline}`}
              className="inline-flex items-center gap-1 hover:text-ink transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Questions? Call {siteConfig.hotline}</span>
            </a>
          </div>

          {!isAuthenticated && (
            <div className="mt-6 rounded-xl bg-surface-subtle border border-border-warm p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-brand shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-ink">Save your details for next time</p>
                  <p className="text-[11px] text-ink-muted">
                    Create a free account to view order history anytime.
                  </p>
                </div>
              </div>
              <Link
                href="/register"
                className="px-3.5 py-2 rounded-lg bg-white border border-border-warm hover:border-brand text-xs font-semibold text-brand shrink-0"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // EMPTY CART STATE
  // =========================================================================
  if (items.length === 0) {
    return (
      <div className="bg-white min-h-[70vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-surface-subtle/60 rounded-2xl border border-border-warm p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-brand-soft text-brand flex items-center justify-center mx-auto">
            <ShoppingCart className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-ink">Your Cart is Empty</h2>
          <p className="text-xs sm:text-sm text-ink-muted">
            Add items to your cart before proceeding to checkout.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-xs sm:text-sm transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>Explore Products</span>
          </Link>
        </div>
      </div>
    );
  }

  // Reusable Order Summary Inner Content (Clean Reference-Style Compact Lines)
  const summaryItemsList = (
    <div className="divide-y divide-border-warm/60">
      {items.map((item) => (
        <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-surface-subtle border border-border-warm shrink-0">
              <Image
                src={item.product.images[0]?.url || "/brand/logo.svg"}
                alt={item.product.name}
                fill
                className="object-cover"
                sizes="40px"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-[13px] font-medium text-ink truncate">
                {item.product.name} <span className="text-ink-muted">× {item.quantity}</span>
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="inline-flex items-center rounded border border-border-warm bg-surface-subtle">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="w-5 h-5 flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <Minus className="w-2.5 h-2.5" />
                  </button>
                  <span className="px-1.5 text-[11px] font-medium text-ink tabular-nums">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="w-5 h-5 flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.product.id)}
                  aria-label="Remove item"
                  className="text-ink-muted hover:text-red-500 cursor-pointer p-0.5"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
          <span className="text-xs sm:text-[13px] font-medium text-ink tabular-nums shrink-0">
            {formatPrice(getEffectivePrice(item.product).price * item.quantity, { locale: "en" })}
          </span>
        </div>
      ))}
    </div>
  );

  const summaryFooter = (
    <div className="space-y-3 pt-3 border-t border-border-warm">
      {/* Promo Code */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
            placeholder="Promo code (if any)"
            className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-border-warm bg-surface-subtle text-xs text-ink outline-none focus:border-brand focus:bg-white"
          />
          <button
            type="button"
            onClick={handleApplyPromo}
            className="h-9 px-3.5 rounded-lg border border-border-warm bg-white hover:border-brand hover:text-brand text-xs font-semibold text-ink transition-colors cursor-pointer shrink-0"
          >
            Apply
          </button>
        </div>
        {promoMessage && (
          <p className={`text-[11px] font-medium ${promoMessage.type === "ok" ? "text-emerald-600" : "text-red-600"}`}>
            {promoMessage.text}
          </p>
        )}
      </div>

      {/* Totals */}
      <div className="space-y-1.5 text-xs sm:text-[13px]">
        <div className="flex justify-between text-ink-muted">
          <span>Subtotal</span>
          <span className="font-medium text-ink">{formatPrice(subtotal, { locale: "en" })}</span>
        </div>
        <div className="flex justify-between text-ink-muted">
          <span>
            Delivery ({deliveryArea === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"})
          </span>
          <span className="font-medium text-ink">{formatPrice(deliveryFee, { locale: "en" })}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-emerald-700 font-medium">
            <span>Discount ({appliedCoupon})</span>
            <span>-{formatPrice(discountAmount, { locale: "en" })}</span>
          </div>
        )}
        <div className="flex justify-between items-center pt-2 border-t border-border-warm text-sm font-semibold">
          <span className="text-ink">Total Payable</span>
          <span className="text-ink text-base tabular-nums">{formatPrice(total, { locale: "en" })}</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // OPTION B: MINIMAL SPLIT-SHEET CHECKOUT (Zero Floating Cards)
  // =========================================================================
  const deliveryEta =
    deliveryArea === "inside_dhaka" ? "24–48h in Dhaka" : "2–4 days nationwide";

  return (
    <div className="w-full bg-white pb-4 lg:pb-6">
      <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 pt-4">
        {/* Compact Page Title Row */}
        <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-border-warm">
          <div className="flex items-baseline gap-3">
            <h1 className="text-lg sm:text-xl font-semibold text-ink tracking-tight">
              Checkout
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <Truck className="w-3.5 h-3.5 text-brand stroke-[1.75]" />
              <span>
                {deliveryArea === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"} ·{" "}
                <strong className="font-medium text-ink">{deliveryEta}</strong>
              </span>
            </span>
          </div>

          <Link href="/cart" className="text-xs sm:text-[13px] font-medium text-brand hover:underline">
            Edit cart →
          </Link>
        </div>

        {/* Full Split Sheet: Delivery Details First (Mobile & Desktop) -> Order Summary After (Mobile) / Right (Desktop) */}
        <form
          id="checkout-form"
          onSubmit={handleSubmitOrder}
          className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          {/* LEFT COLUMN (7 Cols): Borderless Delivery Details Directly on White */}
          <div className="lg:col-span-7 py-4 lg:pr-10 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-warm">
              <div>
                <h2 className="text-[15px] font-medium text-ink">
                  Delivery details
                </h2>
                <p className="text-xs text-ink-muted">
                  Where should we deliver your parcel?
                </p>
              </div>
              {!isAuthenticated && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-subtle border border-border-warm text-[11px] font-medium text-ink shrink-0">
                  <span>Guest</span>
                  <span className="opacity-40">•</span>
                  <Link href="/login" className="text-brand font-medium hover:underline">
                    Sign in
                  </Link>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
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
                  className={`w-full h-9.5 bg-surface-subtle text-ink px-3 rounded-lg text-[13px] border outline-none transition-colors focus:ring-2 focus:ring-brand/15 ${
                    formErrors.fullName
                      ? "border-red-400 focus:bg-white"
                      : "border-border-warm focus:border-brand focus:bg-white"
                  }`}
                />
                {formErrors.fullName && (
                  <p className="text-[11px] text-red-600 mt-1">{formErrors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div
                  className={`flex items-center h-9.5 rounded-lg border bg-surface-subtle overflow-hidden transition-colors focus-within:bg-white focus-within:ring-2 focus-within:ring-brand/15 ${
                    formErrors.phone
                      ? "border-red-400"
                      : "border-border-warm focus-within:border-brand"
                  }`}
                >
                  <span className="px-2.5 text-xs font-medium text-ink-muted border-r border-border-warm h-full flex items-center">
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
                    className="flex-1 min-w-0 h-full px-3 bg-transparent text-ink text-[13px] font-mono outline-none"
                  />
                </div>
                {formErrors.phone && (
                  <p className="text-[11px] text-red-600 mt-1">{formErrors.phone}</p>
                )}
              </div>
            </div>

            {/* District & Thana */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-ink">
                    District <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] font-medium text-brand tabular-nums">
                    {deliveryArea === "inside_dhaka"
                      ? `Delivery ${formatPrice(siteConfig.shipping.insideDhakaFee, { locale: "en" })}`
                      : `Delivery ${formatPrice(siteConfig.shipping.outsideDhakaFee, { locale: "en" })}`}
                  </span>
                </div>
                <select
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full h-9.5 bg-surface-subtle text-ink px-3 rounded-lg text-[13px] border border-border-warm outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15 cursor-pointer"
                >
                  {BD_DISTRICTS.map((d) => (
                    <option key={d.district} value={d.district}>
                      {d.district}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Thana / Area <span className="text-red-500">*</span>
                </label>
                <select
                  value={thana}
                  onChange={(e) => setThana(e.target.value)}
                  className="w-full h-9.5 bg-surface-subtle text-ink px-3 rounded-lg text-[13px] border border-border-warm outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15 cursor-pointer"
                >
                  {availableThanas.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Delivery Address + Optional Note */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label className="block text-xs font-medium text-ink mb-1">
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
                  placeholder="House 14, Road 6, Dhanmondi, Dhaka"
                  className={`w-full h-9.5 bg-surface-subtle text-ink px-3 rounded-lg text-[13px] border outline-none transition-colors focus:ring-2 focus:ring-brand/15 ${
                    formErrors.address
                      ? "border-red-400 focus:bg-white"
                      : "border-border-warm focus:border-brand focus:bg-white"
                  }`}
                />
                {formErrors.address && (
                  <p className="text-[11px] text-red-600 mt-1">{formErrors.address}</p>
                )}
              </div>

              <div className="sm:col-span-5">
                <label className="block text-xs font-medium text-ink-muted mb-1">
                  Order notes (optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Call before delivery"
                  className="w-full h-9.5 bg-surface-subtle text-ink px-3 rounded-lg text-[13px] border border-border-warm outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15 transition-colors"
                />
              </div>
            </div>

            {/* Payment Method: Cash on Delivery */}
            <div className="pt-1.5 border-t border-border-warm">
              <div className="px-3.5 py-2.5 rounded-lg bg-surface-subtle border border-border-warm flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center shrink-0">
                    <Banknote className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink">Cash on Delivery (COD)</p>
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
                className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-800 flex items-start justify-between gap-2"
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
          </div>

          {/* RIGHT COLUMN / MOBILE BOTTOM SECTION (5 Cols): Order Summary + Place Order CTA */}
          <div className="flex lg:col-span-5 flex-col py-2 lg:py-4">
            <div className="rounded-xl bg-surface-subtle/80 border border-border-warm p-4 sm:p-5 flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-border-warm shrink-0">
                <h2 className="text-[15px] font-medium text-ink">Order summary</h2>
                <span className="text-xs font-normal text-ink-muted tabular-nums">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </div>

              {/* Scrollable Product List when many items */}
              <div className="flex-1 min-h-0 max-h-[240px] overflow-y-auto py-3 pr-1">
                {summaryItemsList}
              </div>

              {/* Promo + Totals + Place Order CTA */}
              <div className="shrink-0 space-y-3">
                {summaryFooter}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="hidden lg:flex w-full h-10.5 px-5 rounded-lg bg-brand hover:bg-brand-hover text-white font-medium text-[13px] transition-colors items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Placing your order...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 stroke-[1.5]" />
                      <span>Place order (Cash on Delivery)</span>
                    </>
                  )}
                </button>
                <p className="text-center text-[11px] text-ink-muted">
                  Prices verified server-side before confirming
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Mobile & Tablet Sticky Bottom Place Order Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-border-warm px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between gap-3 max-w-2xl mx-auto">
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
