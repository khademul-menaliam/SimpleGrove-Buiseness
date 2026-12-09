"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/utils";
import { Home, ShoppingCart, Minus, Plus, Trash2, ArrowRight, ShieldCheck, Truck } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const {
    items,
    removeItem,
    updateQuantity,
    subtotal,
    itemCount,
    deliveryFee,
    discountAmount,
    total,
    appliedCoupon,
    setAppliedCoupon,
  } = useCart();

  const [promoInput, setPromoInput] = useState(appliedCoupon || "");
  const [promoMessage, setPromoMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon("");
      setPromoMessage(null);
      return;
    }
    const validCoupon = siteConfig.coupons?.find((c) => c.code.toUpperCase() === code);
    if (validCoupon || code === "FREESHIP" || code === "ECOFREE") {
      setAppliedCoupon(code);
      setPromoMessage({ type: "ok", text: `Promo "${code}" applied!` });
    } else {
      setPromoMessage({ type: "err", text: "Invalid promo code." });
    }
  };

  return (
    <div className="min-h-[82vh] bg-canvas py-4 sm:py-6 px-3 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-4">
        <nav className="flex items-center gap-2 text-xs text-ink-muted">
          <Link href="/" className="hover:text-brand transition-colors flex items-center gap-1.5">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="opacity-40">/</span>
          <span className="text-ink font-semibold">Shopping Cart</span>
        </nav>

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
            Shopping Cart{" "}
            <span className="text-sm sm:text-base font-semibold text-ink-muted">
              ({itemCount} {itemCount === 1 ? "item" : "items"})
            </span>
          </h1>
          <Link href="/shop" className="text-xs sm:text-sm font-semibold text-brand hover:underline">
            Continue Shopping →
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16 sm:py-20 bg-white rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-4 shadow-2xs">
            <div className="w-16 h-16 rounded-full bg-brand-soft flex items-center justify-center text-brand">
              <ShoppingCart className="w-8 h-8" />
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-ink">
              Your cart is currently empty
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted max-w-md">
              You haven&apos;t added any products yet. Browse our catalog and add items to your cart.
            </p>
            <Link
              href="/shop"
              className="mt-1 px-7 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Items List (8 Cols) */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-border-warm p-4 sm:p-6 shadow-2xs space-y-4">
              <div className="divide-y divide-border-warm">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-surface-subtle border border-border-warm"
                      >
                        <Image
                          src={item.product.images[0]?.url || "/brand/logo.svg"}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </Link>
                      <div className="min-w-0 space-y-1">
                        {item.product.categoryName && (
                          <span className="inline-block text-[10px] font-semibold text-brand bg-brand-soft px-2 py-0.5 rounded">
                            {item.product.categoryName}
                          </span>
                        )}
                        <Link
                          href={`/products/${item.product.slug}`}
                          className="block text-sm sm:text-base font-bold text-ink hover:text-brand transition-colors line-clamp-2 leading-snug"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-xs text-ink-muted">
                          Unit Price:{" "}
                          <span className="font-semibold text-ink">
                            {formatPrice(item.product.price, { locale: "en" })}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 sm:gap-5 pl-21 sm:pl-0">
                      {/* Quantity Stepper */}
                      <div className="inline-flex items-center rounded-xl bg-surface-subtle border border-border-warm">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center text-ink hover:text-brand transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs sm:text-sm font-bold text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center text-ink hover:text-brand transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Line Subtotal */}
                      <div className="text-right min-w-[78px]">
                        <span className="text-sm sm:text-base font-extrabold text-ink block">
                          {formatPrice(item.product.price * item.quantity, { locale: "en" })}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        className="p-2 rounded-lg text-ink-muted hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        aria-label="Remove item"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary (4 Cols) */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-border-warm p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border-warm">
                <h2 className="text-base font-bold text-ink">Order Summary</h2>
                <span className="text-xs font-medium text-ink-muted">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </div>

              {/* Promo Code */}
              <div className="space-y-1.5">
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

              <div className="space-y-2 text-xs sm:text-sm pt-2 border-t border-border-warm">
                <div className="flex justify-between text-ink-muted">
                  <span>Subtotal</span>
                  <span className="font-semibold text-ink">{formatPrice(subtotal, { locale: "en" })}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount ({appliedCoupon})</span>
                    <span>-{formatPrice(discountAmount, { locale: "en" })}</span>
                  </div>
                )}
                <div className="flex justify-between text-ink-muted">
                  <span>Estimated Delivery</span>
                  <span className="font-semibold text-ink">
                    {deliveryFee === 0 ? "Free" : formatPrice(deliveryFee, { locale: "en" })}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-border-warm text-sm sm:text-base font-extrabold">
                  <span className="text-ink">Total Payable</span>
                  <span className="text-brand text-lg">{formatPrice(total, { locale: "en" })}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsCheckingOut(true);
                  router.push("/checkout");
                }}
                disabled={isCheckingOut}
                className="w-full py-3.5 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition-all shadow-xs active:scale-98 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-85"
              >
                {isCheckingOut ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Loading Checkout...</span>
                  </>
                ) : (
                  <>
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-1 flex items-center justify-center gap-4 text-[11px] text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-brand" /> Cash on Delivery
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand" /> 7-Day Return
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
