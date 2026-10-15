"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/cart-context";

export function MobileBottomBar() {
  const pathname = usePathname();
  const { itemCount, setIsCartOpen, wishlist } = useCart();

  const isHome = pathname === "/";
  const isShop = pathname === "/shop";
  const isWishlist = pathname === "/wishlist";
  const isAccount = pathname === "/account";

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-card/95 backdrop-blur-md border-t border-border-warm shadow-[0_-2px_10px_rgba(0,0,0,0.06)] px-2 py-1.5 safe-area-pb">
      <div className="grid grid-cols-5 items-center text-center">
        {/* Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            isHome ? "text-primary font-bold" : "text-neutral-500 hover:text-primary"
          }`}
        >
          <span
            className="material-symbols-outlined text-[21px]"
            style={{ fontVariationSettings: isHome ? "'FILL' 1" : "'FILL' 0" }}
          >
            home
          </span>
          <span className="text-[10px] mt-0.5 font-medium">Home</span>
        </Link>

        {/* Categories / Shop */}
        <Link
          href="/shop#categories"
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            isShop ? "text-primary font-bold" : "text-neutral-500 hover:text-primary"
          }`}
        >
          <span
            className="material-symbols-outlined text-[21px]"
            style={{ fontVariationSettings: isShop ? "'FILL' 1" : "'FILL' 0" }}
          >
            grid_view
          </span>
          <span className="text-[10px] mt-0.5 font-medium">Categories</span>
        </Link>

        {/* Track / Account */}
        <Link
          href="/account"
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            isAccount ? "text-primary font-bold" : "text-neutral-500 hover:text-primary"
          }`}
        >
          <span
            className="material-symbols-outlined text-[21px]"
            style={{ fontVariationSettings: isAccount ? "'FILL' 1" : "'FILL' 0" }}
          >
            local_shipping
          </span>
          <span className="text-[10px] mt-0.5 font-medium">Track</span>
        </Link>

        {/* Wishlist */}
        <Link
          href="/wishlist"
          className={`relative flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            isWishlist ? "text-primary font-bold" : "text-neutral-500 hover:text-primary"
          }`}
        >
          <span
            className="material-symbols-outlined text-[21px]"
            style={{ fontVariationSettings: isWishlist ? "'FILL' 1" : "'FILL' 0" }}
          >
            favorite
          </span>
          {wishlist.length > 0 && (
            <span className="absolute top-0 right-3.5 w-4 h-4 rounded-full bg-secondary text-on-secondary font-label-sm text-[9px] flex items-center justify-center font-bold shadow-xs">
              {wishlist.length}
            </span>
          )}
          <span className="text-[10px] mt-0.5 font-medium">Wishlist</span>
        </Link>

        {/* Cart Drawer Trigger */}
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center py-1 text-primary rounded-xl cursor-pointer hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[21px]">
            shopping_bag
          </span>
          {itemCount > 0 && (
            <span className="absolute top-0 right-3.5 w-4 h-4 rounded-full bg-secondary text-on-secondary font-label-sm text-[9px] flex items-center justify-center font-bold shadow-xs animate-bounce">
              {itemCount}
            </span>
          )}
          <span className="text-[10px] mt-0.5 font-bold">Cart</span>
        </button>
      </div>
    </div>
  );
}
