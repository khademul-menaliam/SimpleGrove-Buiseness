"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { getEffectivePrice } from "@/lib/pricing";
import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
} from "lucide-react";

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    subtotal,
    itemCount,
    discountAmount,
    appliedCoupon,
  } = useCart();

  return (
    <div className="min-h-[75vh] bg-white pt-4 pb-10 px-3 sm:px-6 lg:px-8 xl:px-10">
      <div className="max-w-[1680px] mx-auto space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-lg sm:text-xl font-semibold text-ink tracking-tight">
            Cart{" "}
            {itemCount > 0 && (
              <span className="text-xs sm:text-sm font-normal text-ink-muted tabular-nums">
                ({itemCount})
              </span>
            )}
          </h1>
          <Link href="/shop" className="text-xs sm:text-[13px] font-medium text-brand hover:underline">
            Continue shopping →
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-surface-subtle border border-border-warm flex items-center justify-center text-ink-muted">
              <ShoppingCart className="w-5 h-5 stroke-[1.5]" />
            </div>
            <h2 className="text-base font-medium text-ink">Your cart is empty</h2>
            <p className="text-xs sm:text-sm text-ink-muted max-w-sm">
              Browse our catalog and add items to get started.
            </p>
            <Link
              href="/shop"
              className="mt-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-medium text-xs sm:text-sm transition-colors"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Clean Borderless Product Rows with Hairline Dividers (8 Cols) */}
            <div className="lg:col-span-8 divide-y divide-border-warm border-t border-b border-border-warm">
              {items.map((item) => {
                const unitPrice = getEffectivePrice(item.product).price;
                const showCategory =
                  item.product.categoryName &&
                  item.product.categoryName.toLowerCase() !== "category";
                const metaParts = [
                  showCategory ? item.product.categoryName : null,
                  item.product.sku ? `SKU: ${item.product.sku}` : null,
                ].filter(Boolean);

                return (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
                  >
                    {/* Left: Thumbnail + Title + Meta */}
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="relative w-15 h-15 sm:w-16 sm:h-16 rounded-lg overflow-hidden shrink-0 bg-surface-subtle border border-border-warm"
                      >
                        <Image
                          src={item.product.images[0]?.url || "/brand/logo.svg"}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${item.product.slug}`}
                          className="block text-[13.5px] sm:text-sm font-medium text-ink hover:text-brand transition-colors line-clamp-1"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-[11.5px] text-ink-muted mt-0.5 truncate">
                          {metaParts.length > 0 ? `${metaParts.join(" · ")} · ` : ""}
                          <span className="tabular-nums">
                            {formatPrice(unitPrice, { locale: "en" })} each
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Right: Quantity + Subtotal + Remove (No Dead Space) */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pl-18.5 sm:pl-0 shrink-0">
                      <div className="inline-flex items-center h-7.5 rounded-md bg-white border border-border-warm">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7.5 h-full flex items-center justify-center text-ink-muted hover:text-ink transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3 stroke-[1.5]" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium text-ink tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7.5 h-full flex items-center justify-center text-ink-muted hover:text-ink transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3 stroke-[1.5]" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-ink tabular-nums min-w-[72px] text-right">
                        {formatPrice(unitPrice * item.quantity, { locale: "en" })}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        className="p-1.5 rounded-md text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        aria-label="Remove item"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4 stroke-[1.5]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: Clean Order Summary Card (4 Cols, Subtotal Only) */}
            <div className="lg:col-span-4 lg:sticky lg:top-16 bg-surface-subtle/60 rounded-xl border border-border-warm p-4 sm:p-5 space-y-3.5">
              <h2 className="text-[15px] font-semibold text-ink pb-2.5 border-b border-border-warm">
                Order summary
              </h2>

              <div className="space-y-2 text-[13px]">
                <div className="flex justify-between items-center">
                  <span className="text-ink-muted">Subtotal</span>
                  <span className="text-base font-semibold text-ink tabular-nums">
                    {formatPrice(subtotal, { locale: "en" })}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Discount ({appliedCoupon})</span>
                    <span className="tabular-nums">
                      -{formatPrice(discountAmount, { locale: "en" })}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1 pt-2.5 border-t border-border-warm text-[11px] text-ink-muted leading-relaxed">
                <p>Delivery fee and final total are calculated at checkout.</p>
                <p>Have a coupon? Apply it on the checkout step.</p>
              </div>

              <Link
                href="/checkout"
                className="w-full h-11 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-medium text-[13px] transition-colors flex items-center justify-center gap-2"
              >
                <span>Proceed to checkout</span>
                <ArrowRight className="w-4 h-4 stroke-[1.5]" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
