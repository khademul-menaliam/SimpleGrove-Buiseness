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
import {
  CheckCircle2,
  ShoppingCart,
  Store,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Edit2,
  Lock,
  UserCheck,
  ShieldCheck,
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
    total,
    clearCart,
  } = useCart();
  const { user, isAuthenticated, openAuthModal } = useAuth();

  // 2-Step Checkout State
  const [step, setStep] = useState<1 | 2>(1);

  // Delivery / Contact fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Validation error states for Step 2
  const [formErrors, setFormErrors] = useState<{ fullName?: string; phone?: string; address?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Autofill when user is logged in
  useEffect(() => {
    if (user) {
      if (user.name && !fullName) setFullName(user.name);
      if (user.phone && !phone) setPhone(user.phone);
      if (user.defaultAddress && !address) setAddress(user.defaultAddress);
    }
  }, [user]);

  useEffect(() => {
    if (items.length > 0) {
      analytics.initiateCheckout(items, total);
    }
  }, [items, total]);

  const handleProceedToStep2 = () => {
    if (items.length === 0) {
      alert("Your cart is empty! Please add products to cart first.");
      return;
    }
    if (!isAuthenticated || !user) {
      openAuthModal("login");
      return;
    }
    setStep(2);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 80, behavior: "smooth" });
    }
  };

  const validateStep2 = () => {
    const errors: { fullName?: string; phone?: string; address?: string } = {};

    if (!fullName.trim()) {
      errors.fullName = "Please enter your full name.";
    }

    const cleanPhone = phone.trim().replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 11) {
      errors.phone = "Please enter a valid 11-digit mobile number (e.g. 017XXXXXXXX).";
    }

    if (!address.trim()) {
      errors.address = "Please enter your full delivery address.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (items.length === 0) {
      alert("Your cart is empty! Please add products to cart first.");
      return;
    }

    if (!validateStep2()) {
      return;
    }

    // If user is not logged in yet, prompt login modal and stay right on Step 2 after authentication
    if (!isAuthenticated || !user) {
      openAuthModal("login");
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
          userId: user.id,
          customer: shippingAddress,
          items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
          paymentMethod: "cash_on_delivery",
        }),
      });

      const data = await res.json();

      if (data.order && data.success) {
        analytics.purchase(data.order);
        setConfirmedOrder(data.order);
        clearCart();
      } else {
        alert(data.error || "Error placing order. Please try again.");
      }
    } catch {
      alert("Server error. Please contact us via phone or WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // If Order is Placed & Confirmed
  if (confirmedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center">
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/70 shadow-sm space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider">
              Order Confirmed
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-primary mt-2.5">
              {`Thank you, ${confirmedOrder.customer.fullName}!`}
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              Order Number:{" "}
              <strong className="text-primary font-mono text-sm sm:text-base font-bold">
                {confirmedOrder.orderNumber}
              </strong>
            </p>
          </div>

          <div className="bg-stone-50/80 p-4 sm:p-5 rounded-2xl border border-stone-200/50 text-left space-y-2.5 text-xs sm:text-sm">
            <div className="flex justify-between border-b border-stone-200/60 pb-2">
              <span className="text-stone-500">Delivery Address:</span>
              <span className="font-semibold text-primary text-right max-w-[200px] sm:max-w-xs">{confirmedOrder.customer.fullAddress}</span>
            </div>
            <div className="flex justify-between border-b border-stone-200/60 pb-2">
              <span className="text-stone-500">Contact Phone:</span>
              <span className="font-semibold text-primary">{confirmedOrder.customer.phone}</span>
            </div>
            <div className="flex justify-between border-b border-stone-200/60 pb-2">
              <span className="text-stone-500">Payment:</span>
              <span className="font-semibold text-emerald-700">Cash on Delivery (COD)</span>
            </div>
            <div className="flex justify-between pt-1 font-bold text-sm sm:text-base">
              <span className="text-primary">Total to Pay:</span>
              <span className="text-primary font-price-lg">
                {formatPrice(confirmedOrder.totalAmount, { locale: "en" })}
              </span>
            </div>
          </div>

          <p className="text-xs text-stone-500">
            We will call you shortly before dispatching your parcel.
            <br />
            Helpline:{" "}
            <a href={`tel:${siteConfig.hotline}`} className="text-primary font-bold hover:underline">
              {siteConfig.hotline}
            </a>
          </p>

          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2.5">
            <Link
              href="/account"
              className="px-6 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs sm:text-sm hover:opacity-90 transition-opacity"
            >
              Track in Account Dashboard
            </Link>
            <Link
              href="/shop"
              className="px-6 py-2.5 rounded-xl bg-stone-100 text-primary font-semibold text-xs sm:text-sm hover:bg-stone-200 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If Cart is Empty
  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center mx-auto">
          <ShoppingCart className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-primary">
          Your Cart is Empty
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto">
          Please add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm hover:opacity-90 transition-opacity shadow-xs"
        >
          <Store className="w-4 h-4" />
          <span>Explore Products</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full pb-20 bg-[#FDFCF7] min-h-[85vh]">
      {/* Stepper Navigation */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 w-full">
        <div className="flex items-center justify-between gap-2 p-1.5 bg-stone-100/80 rounded-2xl">
          {/* Step 1 Tab */}
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              step === 1
                ? "bg-white text-primary shadow-xs"
                : "text-stone-500 hover:text-primary"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                step === 1 ? "bg-primary text-white" : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {step === 2 ? "✓" : "1"}
            </span>
            <span>1. Order Summary</span>
          </button>

          <span className="text-stone-400 text-xs font-bold select-none">→</span>

          {/* Step 2 Tab */}
          <button
            type="button"
            onClick={() => {
              if (items.length > 0) handleProceedToStep2();
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              step === 2
                ? "bg-white text-primary shadow-xs"
                : "text-stone-500 hover:text-primary"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                step === 2 ? "bg-primary text-white" : "bg-stone-200 text-stone-600"
              }`}
            >
              2
            </span>
            <span>2. Delivery Info</span>
          </button>
        </div>
      </div>

      {/* Main Form Content */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-4 w-full">
        {/* ========================================================================= */}
        {/* STEP 1: ORDER SUMMARY & DESTINATION                                      */}
        {/* ========================================================================= */}
        {step === 1 && (
          <div className="space-y-4">
            {/* Products List Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/60 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-stone-100">
                <h2 className="text-xs sm:text-sm font-bold text-primary">
                  Order Items ({items.length})
                </h2>

                <Link
                  href="/shop"
                  className="text-xs font-semibold text-stone-600 hover:text-primary transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add More</span>
                </Link>
              </div>

              {/* Items List */}
              <div className="divide-y divide-stone-100">
                {items.map((item) => {
                  const prodName = item.product.name;
                  const prodImg = item.product.images[0]?.url || "/brand/logo.svg";

                  return (
                    <div
                      key={item.id}
                      className="py-3 first:pt-1 last:pb-1 flex items-center gap-3"
                    >
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-stone-50 border border-stone-200/40 shrink-0">
                        <Image
                          src={prodImg}
                          alt={prodName}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-xs sm:text-sm font-bold text-primary truncate leading-tight">
                          {prodName}
                        </h3>
                        <div className="text-[11px] text-stone-500 mt-0.5">
                          {formatPrice(item.product.price, { locale: "en" })}
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3 mt-1.5">
                          <div className="flex items-center rounded-md bg-stone-50 border border-stone-200/60 px-1 py-0.5">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              className="w-4 h-4 rounded flex items-center justify-center text-primary hover:bg-stone-200/60 transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center font-bold text-xs text-primary leading-none">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              className="w-4 h-4 rounded flex items-center justify-center text-primary hover:bg-stone-200/60 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.product.id)}
                            aria-label="Remove item"
                            className="text-[11px] text-stone-400 hover:text-red-500 flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-bold text-xs sm:text-sm text-primary">
                          {formatPrice(item.product.price * item.quantity, { locale: "en" })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery Area & Breakdown */}
              <div className="pt-3.5 border-t border-stone-100 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-600">
                    Delivery Area:
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                    <button
                      type="button"
                      onClick={() => setDeliveryArea("inside_dhaka")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        deliveryArea === "inside_dhaka"
                          ? "bg-primary text-white shadow-xs"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200/70"
                      }`}
                    >
                      <span>Inside Dhaka</span>
                      <span className="text-[11px] opacity-80">(৳80)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryArea("outside_dhaka")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        deliveryArea === "outside_dhaka"
                          ? "bg-primary text-white shadow-xs"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200/70"
                      }`}
                    >
                      <span>Outside Dhaka</span>
                      <span className="text-[11px] opacity-80">(৳150)</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-stone-100 space-y-1.5 text-xs">
                  <div className="flex justify-between items-center text-stone-500">
                    <span>Subtotal ({items.length} {items.length === 1 ? "item" : "items"}):</span>
                    <span className="font-semibold text-primary">{formatPrice(subtotal, { locale: "en" })}</span>
                  </div>

                  <div className="flex justify-between items-center text-stone-500">
                    <span>Delivery Charge ({deliveryArea === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"}):</span>
                    <span className="font-semibold text-primary">{formatPrice(deliveryFee, { locale: "en" })}</span>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-stone-100/80 font-bold text-sm sm:text-base text-primary">
                    <span>Total Payable:</span>
                    <span className="text-base sm:text-lg font-bold text-primary font-price-lg">
                      {formatPrice(total, { locale: "en" })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Continue CTA Button */}
            <button
              type="button"
              onClick={handleProceedToStep2}
              className="w-full py-3.5 px-6 rounded-xl bg-primary text-white font-bold text-sm sm:text-base hover:opacity-90 transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <span>Continue to Delivery Info</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-center text-[11px] text-stone-400">
              Cash on Delivery Available • Easy 7-Day Exchange
            </p>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: DELIVERY INFO & CONFIRM ORDER                                    */}
        {/* ========================================================================= */}
        {step === 2 && (
          <form id="checkout-step2-form" onSubmit={handleSubmitOrder} className="space-y-4">
            {/* Minimal Summary Recap Banner */}
            <div className="bg-emerald-50/60 rounded-xl p-3.5 border border-emerald-500/20 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-primary truncate">
                  Total Payable: <span className="text-emerald-800 font-extrabold">{formatPrice(total, { locale: "en" })}</span>
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {deliveryArea === "inside_dhaka" ? "Inside Dhaka (৳80)" : "Outside Dhaka (৳150)"} • Cash on Delivery
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-stone-600 hover:text-primary transition-colors flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-stone-200/60 shrink-0 cursor-pointer"
              >
                <Edit2 className="w-3 h-3" />
                <span>Edit Items</span>
              </button>
            </div>

            {/* If NOT Logged In: Informative Banner prompting Quick Log In / Register */}
            {!isAuthenticated && (
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                <Lock className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
                <div className="text-xs flex-1">
                  <h3 className="font-bold text-emerald-950">Quick Sign In / Register to Complete Order</h3>
                  <p className="text-emerald-900/80 mt-0.5">
                    Your {items.length} cart items and delivery details are preserved. Log in or create an account to confirm your order and track live shipments.
                  </p>
                  <button
                    type="button"
                    onClick={() => openAuthModal("login")}
                    className="mt-2.5 px-4 py-1.5 rounded-xl bg-primary hover:opacity-90 text-white font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Log In / Register (Keeps Your Progress)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Delivery Form Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/60 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <h2 className="text-xs sm:text-sm font-bold text-primary">
                  Customer & Delivery Information
                </h2>

                {isAuthenticated && user && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <UserCheck className="w-3 h-3" />
                    <span>Logged In: {user.name.split(" ")[0]}</span>
                  </span>
                )}
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  Your Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (formErrors.fullName) {
                      setFormErrors((prev) => ({ ...prev, fullName: undefined }));
                    }
                  }}
                  placeholder="e.g. Fahim Ahmed"
                  className={`w-full h-10 bg-stone-50/60 text-primary px-3 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                    formErrors.fullName
                      ? "border-red-400 focus:bg-white"
                      : "border-stone-200/70 focus:border-primary focus:bg-white"
                  }`}
                />
                {formErrors.fullName && (
                  <p className="text-[11px] text-red-500 mt-1">{formErrors.fullName}</p>
                )}
              </div>

              {/* Mobile Phone */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  Mobile Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (formErrors.phone) {
                      setFormErrors((prev) => ({ ...prev, phone: undefined }));
                    }
                  }}
                  placeholder="01XXXXXXXXX (11 digits)"
                  className={`w-full h-10 bg-stone-50/60 text-primary px-3 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                    formErrors.phone
                      ? "border-red-400 focus:bg-white"
                      : "border-stone-200/70 focus:border-primary focus:bg-white"
                  }`}
                />
                {formErrors.phone && (
                  <p className="text-[11px] text-red-500 mt-1">{formErrors.phone}</p>
                )}
              </div>

              {/* Delivery Address */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  Full Delivery Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (formErrors.address) {
                      setFormErrors((prev) => ({ ...prev, address: undefined }));
                    }
                  }}
                  placeholder="House / Flat / Road / Area / City"
                  className={`w-full bg-stone-50/60 text-primary p-3 rounded-xl text-xs sm:text-sm border outline-none resize-none transition-all ${
                    formErrors.address
                      ? "border-red-400 focus:bg-white"
                      : "border-stone-200/70 focus:border-primary focus:bg-white"
                  }`}
                />
                {formErrors.address && (
                  <p className="text-[11px] text-red-500 mt-1">{formErrors.address}</p>
                )}
              </div>

              {/* Order Notes */}
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Special Delivery Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Call before delivery, deliver in afternoon"
                  className="w-full h-10 bg-stone-50/60 text-primary px-3 rounded-xl text-xs sm:text-sm border border-stone-200/70 outline-none focus:border-primary focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Final Order Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 rounded-xl bg-primary text-white font-bold text-sm sm:text-base hover:opacity-90 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Placing Your Order...</span>
                </>
              ) : !isAuthenticated ? (
                <>
                  <Lock className="w-5 h-5 text-bamboo-tan" />
                  <span>Log In / Register to Confirm Order ({formatPrice(total, { locale: "en" })})</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 text-bamboo-tan" />
                  <span>Confirm Order • Cash on Delivery ({formatPrice(total, { locale: "en" })})</span>
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-stone-400">
              By confirming your order, you agree to our terms of service and delivery policy.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
