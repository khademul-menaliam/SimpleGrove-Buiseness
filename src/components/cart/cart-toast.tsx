"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";

export function CartToast() {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const { cartNotification, clearNotification, setIsCartOpen } = useCart();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!cartNotification) return;

    const timer = setTimeout(() => {
      clearNotification();
    }, 3500);

    return () => clearTimeout(timer);
  }, [cartNotification?.id, clearNotification]);

  if (!cartNotification) return null;

  const { product } = cartNotification;
  const productName = product.name;
  const productImage = product.images[0]?.url || "/brand/logo.svg";

  const handleOpenCart = () => {
    clearNotification();
    setIsCartOpen(true);
  };

  return (
    <aside
      aria-live="polite"
      aria-label="Item added to cart notification"
      className="fixed top-20 sm:top-24 left-1/2 -translate-x-1/2 sm:translate-x-0 sm:left-auto sm:right-6 z-50 w-auto max-w-[92vw] sm:max-w-[380px] bg-white text-neutral-900 border border-neutral-200/90 shadow-xl rounded-full py-1.5 px-3 sm:px-3.5 flex items-center justify-between gap-2.5 sm:gap-3.5 transition-all duration-300 animate-in fade-in slide-in-from-top-3"
    >
      <div className="flex items-center gap-2 min-w-0">
        <div className="relative w-7 h-7 rounded-full overflow-hidden shrink-0 border border-neutral-200 bg-neutral-100">
          <Image
            src={productImage}
            alt={productName}
            fill
            sizes="28px"
            className="object-cover"
          />
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="material-symbols-outlined text-success-leaf text-[16px] shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            check_circle
          </span>
          <span className="text-xs font-bold text-neutral-800 truncate">
            Added to Cart
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={handleOpenCart}
          className="text-[11px] font-bold bg-primary hover:bg-success-leaf text-white px-2.5 py-1 rounded-full transition-colors cursor-pointer active:scale-95 shadow-2xs"
        >
          View Cart
        </button>
        <button
          type="button"
          onClick={clearNotification}
          aria-label="Dismiss notification"
          className="w-5 h-5 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[15px]">close</span>
        </button>
      </div>
    </aside>
  );
}

