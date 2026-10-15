"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";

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
  } = useCart();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
      <nav className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span>Home</span>
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">Shopping Cart</span>
      </nav>

      <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary mb-8">
        {`Your Shopping Cart (${itemCount} ${itemCount === 1 ? "item" : "items"})`}
      </h1>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center text-muted-olive">
            <span className="material-symbols-outlined text-[40px]">
              remove_shopping_cart
            </span>
          </div>
          <h2 className="font-headline-sm text-xl font-bold text-primary">
            Your cart is currently empty
          </h2>
          <p className="text-sm text-muted-olive max-w-md">
            You haven&apos;t added any products yet. Browse our daily essentials and find what you need.
          </p>
          <Link
            href="/shop"
            className="mt-2 px-8 py-3.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-success-leaf transition-colors shadow-md"
          >
            Return to Shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items Table (8 Cols) */}
          <div className="lg:col-span-8 bg-surface-card rounded-2xl border border-border-warm p-6 shadow-sm space-y-4">
            <div className="divide-y divide-border-warm">
              {items.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-surface-container border border-border-warm/60">
                      <Image
                        src={item.product.images[0]?.url || "/brand/logo.svg"}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                    <div>
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="font-headline-sm text-base font-bold text-primary hover:text-success-leaf transition-colors line-clamp-1"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-muted-olive mt-0.5">
                        Unit Price: {formatPrice(item.product.price, { locale: "en" })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6">
                    {/* Quantity Stepper */}
                    <div className="flex items-center rounded-xl bg-surface-subtle p-1 border border-border-warm">
                      <button
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface-container rounded-lg transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          remove
                        </span>
                      </button>
                      <span className="w-10 text-center text-sm font-bold text-primary">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface-container rounded-lg transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          add
                        </span>
                      </button>
                    </div>

                    {/* Total Price */}
                    <span className="font-price-lg text-base font-bold text-primary min-w-[90px] text-right">
                      {formatPrice(item.product.price * item.quantity, { locale: "en" })}
                    </span>

                    {/* Remove */}
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="text-muted-olive hover:text-error transition-colors p-1"
                      title="Remove item"
                      aria-label="Remove item"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        delete
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary (4 Cols) */}
          <div className="lg:col-span-4 bg-surface-card rounded-2xl border border-border-warm p-6 shadow-sm space-y-4">
            <h3 className="font-headline-sm text-lg font-bold text-primary pb-3 border-b border-border-warm">
              Order Summary
            </h3>

            <div className="space-y-2 text-sm text-on-surface">
              <div className="flex justify-between">
                <span className="text-muted-olive">Subtotal:</span>
                <span className="font-semibold">{formatPrice(subtotal, { locale: "en" })}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-success-leaf font-semibold">
                  <span>{`Discount (${appliedCoupon}):`}</span>
                  <span>- {formatPrice(discountAmount, { locale: "en" })}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-olive">Estimated Delivery Fee:</span>
                <span className="font-semibold">
                  {deliveryFee === 0 ? "Free" : formatPrice(deliveryFee, { locale: "en" })}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-border-warm text-base font-bold text-primary">
                <span>Total Amount:</span>
                <span className="font-price-lg text-xl">{formatPrice(total, { locale: "en" })}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsCheckingOut(true);
                router.push("/checkout");
              }}
              disabled={isCheckingOut}
              className="w-full py-4 rounded-xl bg-primary text-on-primary font-bold text-center hover:bg-success-leaf transition-all shadow-md active:scale-98 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-85"
            >
              {isCheckingOut ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Loading Checkout...</span>
                </div>
              ) : (
                <span>Proceed to Checkout</span>
              )}
            </button>

            <Link
              href="/shop"
              className="w-full py-2.5 rounded-xl bg-surface-subtle text-primary font-semibold text-center block text-sm hover:bg-surface-container transition-colors border border-border-warm"
            >
              Add More Products
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

