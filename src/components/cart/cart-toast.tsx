"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { useLanguage } from "@/context/language-context";
import { formatPrice } from "@/lib/utils";

export function CartToast() {
  const router = useRouter();
  const { cartNotification, clearNotification, setIsCartOpen } = useCart();
  const { isEn, language } = useLanguage();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!cartNotification) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      clearNotification();
    }, 4000);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [cartNotification, clearNotification]);

  if (!cartNotification) return null;

  const { product, quantity } = cartNotification;
  const productName = isEn ? product.name : product.nameBn;
  const productImage = product.images[0]?.url || "/brand/logo.svg";

  const handleOpenCart = () => {
    clearNotification();
    setIsCartOpen(true);
  };

  const handleGoToCheckout = () => {
    clearNotification();
    router.push("/checkout");
  };

  const handleMouseEnter = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  const handleMouseLeave = () => {
    timerRef.current = setTimeout(() => {
      clearNotification();
    }, 2500);
  };

  return (
    <aside
      aria-live="polite"
      aria-label={isEn ? "Item added to cart notification" : "কার্টে পণ্য যোগ করার নোটিফিকেশন"}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="fixed bottom-20 left-4 right-4 sm:bottom-auto sm:left-auto sm:top-24 sm:right-6 z-50 sm:w-96 bg-surface-card/95 backdrop-blur-md border border-primary/20 rounded-2xl shadow-2xl p-4 transition-all duration-300 animate-in fade-in slide-in-from-bottom-5 sm:slide-in-from-top-5"
    >
      {/* Top Bar with Success Badge and Close */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 text-success-leaf font-semibold text-xs sm:text-sm">
          <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            check_circle
          </span>
          <span>{isEn ? "Added to Cart successfully!" : "কার্টে সফলভাবে যোগ করা হয়েছে!"}</span>
        </div>
        <button
          type="button"
          onClick={clearNotification}
          aria-label={isEn ? "Dismiss notification" : "বিজ্ঞপ্তি বন্ধ করুন"}
          className="w-6 h-6 rounded-full flex items-center justify-center text-muted-olive hover:text-primary hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>

      {/* Product Information Card */}
      <div className="flex items-center gap-3 bg-surface-subtle p-2.5 rounded-xl border border-border-warm/60 mb-3">
        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-surface-container shrink-0 border border-border-warm/80">
          <Image
            src={productImage}
            alt={productName}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-xs sm:text-sm text-primary truncate">
            {productName}
          </h4>
          <p className="text-xs text-muted-olive font-medium mt-0.5">
            {quantity} × {formatPrice(product.price, { locale: language })}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleOpenCart}
          className="w-full py-2 px-3 rounded-xl bg-surface-container text-primary font-semibold text-xs hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1 border border-border-warm/80 active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
          <span>{isEn ? "View Cart" : "কার্ট দেখুন"}</span>
        </button>

        <button
          type="button"
          onClick={handleGoToCheckout}
          className="w-full py-2 px-3 rounded-xl bg-primary-container text-on-primary font-semibold text-xs hover:bg-success-leaf transition-colors flex items-center justify-center gap-1 shadow-xs active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">bolt</span>
          <span>{isEn ? "Buy Now" : "চেকআউট"}</span>
        </button>
      </div>
    </aside>
  );
}
