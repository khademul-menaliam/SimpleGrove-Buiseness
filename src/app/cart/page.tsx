"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { useLanguage } from "@/context/language-context";

export default function CartPage() {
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
  const { isEn, language } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
      <nav className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span>{isEn ? "Home" : "হোম"}</span>
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">{isEn ? "Shopping Cart" : "শপিং কার্ট"}</span>
      </nav>

      <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary mb-8">
        {isEn
          ? `Your Shopping Cart (${itemCount} ${itemCount === 1 ? "item" : "items"})`
          : `আপনার শপিং কার্ট (${itemCount}টি আইটেম)`}
      </h1>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center text-muted-olive">
            <span className="material-symbols-outlined text-[40px]">
              remove_shopping_cart
            </span>
          </div>
          <h2 className="font-headline-sm text-xl font-bold text-primary">
            {isEn ? "Your cart is currently empty" : "কার্ট বর্তমানে খালি রয়েছে"}
          </h2>
          <p className="text-sm text-muted-olive max-w-md">
            {isEn
              ? "You haven't added any products yet. Browse our daily essentials and find what you need."
              : "আপনি এখনও কোনো পণ্য কার্টে যোগ করেননি। আমাদের ক্যাটালগ থেকে আপনার পছন্দের আইটেমটি বেছে নিন।"}
          </p>
          <Link
            href="/shop"
            className="mt-2 px-8 py-3.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-success-leaf transition-colors shadow-md"
          >
            {isEn ? "Return to Shop" : "শপ ক্যাটালগে ফিরে যান"}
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
                        alt={isEn ? item.product.name : item.product.nameBn}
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
                        {isEn ? item.product.name : item.product.nameBn}
                      </Link>
                      <p className="text-xs text-muted-olive mt-0.5">
                        {isEn ? "Unit Price: " : "একক মূল্য: "}
                        {formatPrice(item.product.price, { locale: language })}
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
                        aria-label={isEn ? "Decrease quantity" : "পরিমাণ কমান"}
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
                        aria-label={isEn ? "Increase quantity" : "পরিমাণ বাড়ান"}
                        className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface-container rounded-lg transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          add
                        </span>
                      </button>
                    </div>

                    {/* Total Price */}
                    <span className="font-price-lg text-base font-bold text-primary min-w-[90px] text-right">
                      {formatPrice(item.product.price * item.quantity, { locale: language })}
                    </span>

                    {/* Remove */}
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="text-muted-olive hover:text-error transition-colors p-1"
                      title={isEn ? "Remove item" : "আইটেম সরান"}
                      aria-label={isEn ? "Remove item" : "আইটেম সরান"}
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
              {isEn ? "Order Summary" : "অর্ডার সারসংক্ষেপ"}
            </h3>

            <div className="space-y-2 text-sm text-on-surface">
              <div className="flex justify-between">
                <span className="text-muted-olive">{isEn ? "Subtotal:" : "সাবটোটাল:"}</span>
                <span className="font-semibold">{formatPrice(subtotal, { locale: language })}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-success-leaf font-semibold">
                  <span>{isEn ? `Discount (${appliedCoupon}):` : `ডিসকাউন্ট (${appliedCoupon}):`}</span>
                  <span>- {formatPrice(discountAmount, { locale: language })}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-olive">{isEn ? "Estimated Delivery Fee:" : "আনুমানিক ডেলিভারি ফি:"}</span>
                <span className="font-semibold">
                  {deliveryFee === 0 ? (isEn ? "Free" : "ফ্রি") : formatPrice(deliveryFee, { locale: language })}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-border-warm text-base font-bold text-primary">
                <span>{isEn ? "Total Amount:" : "সর্বমোট:"}</span>
                <span className="font-price-lg text-xl">{formatPrice(total, { locale: language })}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full py-4 rounded-xl bg-primary text-on-primary font-bold text-center block hover:bg-success-leaf transition-colors shadow-md"
            >
              {isEn ? "Proceed to Checkout" : "চেকআউটে এগিয়ে যান"}
            </Link>

            <Link
              href="/shop"
              className="w-full py-2.5 rounded-xl bg-surface-subtle text-primary font-semibold text-center block text-sm hover:bg-surface-container transition-colors border border-border-warm"
            >
              {isEn ? "Add More Products" : "আরও পণ্য যোগ করুন"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
