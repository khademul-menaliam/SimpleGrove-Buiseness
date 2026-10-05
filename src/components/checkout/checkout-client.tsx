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
  const { user, setUser } = useAuth();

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

  // Autofill if user is logged in
  useEffect(() => {
    if (user) {
      if (user.name) setFullName(user.name);
      if (user.phone) setPhone(user.phone);
      if (user.defaultAddress) setAddress(user.defaultAddress);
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
          paymentMethod: "cash_on_delivery",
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
            <span className="material-symbols-outlined text-[36px]">check_circle</span>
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
              href="/"
              className="px-6 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs sm:text-sm hover:opacity-90 transition-opacity"
            >
              Back to Homepage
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
          <span className="material-symbols-outlined text-[28px]">remove_shopping_cart</span>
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
          <span className="material-symbols-outlined text-[16px]">storefront</span>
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

          {/* Arrow */}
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
                  <span className="material-symbols-outlined text-[14px]">add</span>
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
                      {/* Product Thumbnail */}
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-stone-50 border border-stone-200/40 shrink-0">
                        <Image
                          src={prodImg}
                          alt={prodName}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>

                      {/* Product Info */}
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
                              <span className="material-symbols-outlined text-[11px] leading-none">remove</span>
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
                              <span className="material-symbols-outlined text-[11px] leading-none">add</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.product.id)}
                            aria-label="Remove item"
                            className="text-[11px] text-stone-400 hover:text-red-500 flex items-center gap-0.5 transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]">delete</span>
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      {/* Item Total */}
                      <div className="text-right shrink-0">
                        <span className="font-bold text-xs sm:text-sm text-primary">
                          {formatPrice(item.product.price * item.quantity, { locale: "en" })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Delivery Destination Choice */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/60 shadow-xs space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-primary">
                Delivery Location
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Inside Dhaka */}
                <label
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all ${
                    deliveryArea === "inside_dhaka"
                      ? "bg-emerald-50/40 border-emerald-500/40"
                      : "bg-stone-50/50 border-stone-200/50 hover:bg-stone-100/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="delivery_area_step1"
                      checked={deliveryArea === "inside_dhaka"}
                      onChange={() => setDeliveryArea("inside_dhaka")}
                      className="w-4 h-4 accent-primary cursor-pointer shrink-0"
                    />
                    <div>
                      <p className="text-xs font-bold text-primary leading-tight">Inside Dhaka</p>
                      <p className="text-[10px] text-stone-500 mt-0.5">{siteConfig.shipping.estimatedDeliveryDhaka}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-primary">
                    {formatPrice(siteConfig.shipping.insideDhakaFee, { locale: "en" })}
                  </span>
                </label>

                {/* Outside Dhaka */}
                <label
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all ${
                    deliveryArea === "outside_dhaka"
                      ? "bg-emerald-50/40 border-emerald-500/40"
                      : "bg-stone-50/50 border-stone-200/50 hover:bg-stone-100/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="delivery_area_step1"
                      checked={deliveryArea === "outside_dhaka"}
                      onChange={() => setDeliveryArea("outside_dhaka")}
                      className="w-4 h-4 accent-primary cursor-pointer shrink-0"
                    />
                    <div>
                      <p className="text-xs font-bold text-primary leading-tight">Outside Dhaka</p>
                      <p className="text-[10px] text-stone-500 mt-0.5">{siteConfig.shipping.estimatedDeliveryOutside}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-primary">
                    {formatPrice(siteConfig.shipping.outsideDhakaFee, { locale: "en" })}
                  </span>
                </label>
              </div>
            </div>

            {/* Price Summary Breakdown */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/60 shadow-xs space-y-2 text-xs">
              <div className="flex justify-between items-center text-stone-600">
                <span>Subtotal ({items.length} items):</span>
                <span className="font-semibold text-primary">{formatPrice(subtotal, { locale: "en" })}</span>
              </div>

              <div className="flex justify-between items-center text-stone-600">
                <span>Delivery Charge:</span>
                <span className="font-semibold text-primary">{formatPrice(deliveryFee, { locale: "en" })}</span>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-stone-100 font-bold text-sm sm:text-base text-primary">
                <span>Total Amount:</span>
                <span className="font-price-lg text-base sm:text-lg text-primary font-bold">
                  {formatPrice(total, { locale: "en" })}
                </span>
              </div>
            </div>

            {/* Continue CTA Button */}
            <button
              type="button"
              onClick={handleProceedToStep2}
              className="w-full py-3.5 px-6 rounded-xl bg-primary text-white font-bold text-sm sm:text-base hover:opacity-90 transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <span>Continue to Delivery Info</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>

            <p className="text-center text-[11px] text-stone-400">
              Cash on Delivery Available • Easy 7-Day Exchange
            </p>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: DELIVERY INFO & CONFIRM ORDER ONLY                               */}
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
                <span className="material-symbols-outlined text-[13px]">edit</span>
                <span>Edit Items</span>
              </button>
            </div>

            {/* Contact & Delivery Form Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/60 shadow-xs space-y-3.5">
              <h2 className="text-xs sm:text-sm font-bold text-primary pb-2 border-b border-stone-100">
                Customer & Delivery Information
              </h2>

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

              {/* Full Address */}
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
                  placeholder="House/Flat no, Road/Area, Thana, District"
                  className={`w-full bg-stone-50/60 text-primary px-3 py-2 rounded-xl text-xs sm:text-sm border outline-none transition-all resize-none min-h-[58px] leading-relaxed ${
                    formErrors.address
                      ? "border-red-400 focus:bg-white"
                      : "border-stone-200/70 focus:border-primary focus:bg-white"
                  }`}
                />
                {formErrors.address && (
                  <p className="text-[11px] text-red-500 mt-1">{formErrors.address}</p>
                )}
              </div>

              {/* Special Note (Optional) */}
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Special Delivery Note (Optional)
                </label>
                <textarea
                  rows={1}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Deliver after 4 PM, call before arrival"
                  className="w-full bg-stone-50/60 text-primary px-3 py-2 rounded-xl text-xs sm:text-sm border border-stone-200/70 focus:border-primary focus:bg-white outline-none transition-all resize-none min-h-[44px]"
                />
              </div>
            </div>

            {/* Action Buttons: Back + Confirm Order */}
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 py-3.5 px-3 rounded-xl bg-stone-100 text-stone-700 font-bold text-xs sm:text-sm hover:bg-stone-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">arrow_back</span>
                <span>Back</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting || items.length === 0}
                className="w-2/3 py-3.5 px-4 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm hover:opacity-90 transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-98"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Placing Order...</span>
                  </div>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    <span>Confirm Order ({formatPrice(total, { locale: "en" })})</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-center text-[11px] text-stone-400">
              100% Safe • Pay Cash When You Receive Products
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
