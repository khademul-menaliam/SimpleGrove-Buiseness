"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";

import { useLanguage } from "@/context/language-context";

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    items,
    removeItem,
    updateQuantity,
    subtotal,
    itemCount,
  } = useCart();
  const { isEn, language } = useLanguage();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-surface-card shadow-2xl flex flex-col">
          {/* Drawer Header */}
          <div className="p-4 sm:p-6 bg-surface-subtle border-b border-border-warm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[24px]">
                shopping_bag
              </span>
              <h2 className="font-headline-sm text-lg font-bold text-primary">
                {isEn ? `Your Shopping Cart (${itemCount})` : `আপনার শপিং কার্ট (${itemCount})`}
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 rounded-lg text-muted-olive hover:text-on-surface hover:bg-surface-container transition-colors"
              aria-label={isEn ? "Close cart" : "কার্ট বন্ধ করুন"}
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>

          {/* Drawer Body: Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-12 flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-muted-olive">
                  <span className="material-symbols-outlined text-[32px]">
                    remove_shopping_cart
                  </span>
                </div>
                <h3 className="font-headline-sm text-base text-primary font-semibold">
                  {isEn ? "Your cart is empty" : "কার্ট বর্তমানে খালি"}
                </h3>
                <p className="text-sm text-muted-olive max-w-xs">
                  {isEn
                    ? "Add your favorite baby care sets, hydration bottles, or lifestyle finds."
                    : "আপনার পছন্দের বেবি কেয়ার সেট, পানির বোতল বা ট্রেন্ডিং আইটেম যোগ করুন।"}
                </p>
                <Link
                  href="/shop"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-success-leaf transition-colors"
                >
                  {isEn ? "Explore Shop Catalog" : "শপ ক্যাটালগ দেখুন"}
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 rounded-xl bg-surface-subtle border border-border-warm/60"
                >
                  {/* Thumbnail */}
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-surface-container">
                    <Image
                      src={item.product.images[0]?.url || "/brand/logo.svg"}
                      alt={isEn ? item.product.name : item.product.nameBn}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <Link
                          href={`/products/${item.product.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-label-lg text-sm font-semibold text-primary hover:text-success-leaf transition-colors line-clamp-1"
                        >
                          {isEn ? item.product.name : item.product.nameBn}
                        </Link>
                        <button
                          onClick={() => removeItem(item.product.id)}
                          className="text-muted-olive hover:text-error transition-colors"
                          title={isEn ? "Remove item" : "মুছে ফেলুন"}
                          aria-label={isEn ? "Remove item" : "মুছে ফেলুন"}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            delete
                          </span>
                        </button>
                      </div>
                      <span className="text-xs text-muted-olive">
                        {isEn ? (item.product.categoryName || item.product.categoryNameBn) : item.product.categoryNameBn}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {/* Quantity Controls */}
                      <div className="flex items-center rounded-lg bg-surface-card border border-border-warm">
                        <button
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity - 1)
                          }
                          className="w-7 h-7 flex items-center justify-center text-primary hover:bg-surface-container transition-colors"
                          aria-label={isEn ? "Decrease quantity" : "পরিমাণ কমান"}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            remove
                          </span>
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-primary">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity + 1)
                          }
                          className="w-7 h-7 flex items-center justify-center text-primary hover:bg-surface-container transition-colors"
                          aria-label={isEn ? "Increase quantity" : "পরিমাণ বাড়ান"}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            add
                          </span>
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <span className="font-price-md text-sm font-bold text-primary">
                          {formatPrice(item.product.price * item.quantity, { locale: language })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer */}
          {items.length > 0 && (
            <div className="p-4 sm:p-6 bg-surface-card border-t border-border-warm space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-olive font-medium">{isEn ? "Subtotal:" : "মোট সাবটোটাল:"}</span>
                <span className="font-price-lg text-lg font-bold text-primary">
                  {formatPrice(subtotal, { locale: language })}
                </span>
              </div>
              <p className="text-xs text-muted-olive">
                {isEn
                  ? "* Delivery fees calculated at checkout. Cash on delivery available nationwide."
                  : "* ডেলিভারি চার্জ চেকআউট ধাপে হিসাব করা হবে। সারা দেশে ক্যাশ অন ডেলিভারি প্রযোজ্য।"}
              </p>

              <div className="flex flex-col gap-2 pt-1">
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-3.5 px-4 rounded-lg bg-primary text-on-primary font-semibold text-center hover:bg-success-leaf transition-colors flex items-center justify-center gap-2 shadow-md"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    shopping_cart_checkout
                  </span>
                  <span>{isEn ? "Proceed to Checkout" : "সরাসরি চেকআউটে যান"}</span>
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-2.5 px-4 rounded-lg bg-surface-subtle text-primary font-medium text-center text-sm hover:bg-surface-container transition-colors"
                >
                  {isEn ? "View Full Cart" : "সম্পূর্ণ কার্ট পেজ দেখুন"}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
