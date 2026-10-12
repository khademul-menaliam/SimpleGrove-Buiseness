"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Truck, Heart, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";

export function MobileBottomBar() {
  const pathname = usePathname();
  const { itemCount, setIsCartOpen, wishlist } = useCart();
  const { user, isAuthenticated } = useAuth();

  const isHome = pathname === "/";
  const isShop = pathname === "/shop";
  const isWishlist = pathname === "/wishlist";
  const isAccount = pathname === "/account";
  const isAdmin = isAuthenticated && user?.role === "admin";

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] px-2 py-1.5 safe-area-pb">
      <div className="grid grid-cols-5 items-center text-center">
        {/* Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            isHome ? "text-primary font-bold" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <Home className={`w-5 h-5 ${isHome ? "stroke-[2.5px]" : ""}`} />
          <span className="text-[10px] mt-0.5 font-medium">Home</span>
        </Link>

        {/* Categories / Shop */}
        <Link
          href="/shop#categories"
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            isShop ? "text-primary font-bold" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <LayoutGrid className={`w-5 h-5 ${isShop ? "stroke-[2.5px]" : ""}`} />
          <span className="text-[10px] mt-0.5 font-medium">Categories</span>
        </Link>

        {/* Track / Account / Admin */}
        <Link
          href={isAdmin ? "/secure-panel" : "/account"}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            (isAccount || (isAdmin && pathname.startsWith("/secure-panel"))) ? "text-primary font-bold" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <Truck className={`w-5 h-5 ${(isAccount || (isAdmin && pathname.startsWith("/secure-panel"))) ? "stroke-[2.5px]" : ""}`} />
          <span className="text-[10px] mt-0.5 font-medium">{isAdmin ? "Admin" : "Track"}</span>
        </Link>

        {/* Wishlist */}
        <Link
          href="/wishlist"
          className={`relative flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            isWishlist ? "text-primary font-bold" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <Heart className={`w-5 h-5 ${isWishlist ? "fill-primary stroke-[2.5px]" : ""}`} />
          {wishlist.length > 0 && (
            <span className="absolute top-0 right-3.5 w-4 h-4 rounded-full bg-secondary text-white font-label-sm text-[9px] flex items-center justify-center font-bold shadow-xs">
              {wishlist.length}
            </span>
          )}
          <span className="text-[10px] mt-0.5 font-medium">Wishlist</span>
        </Link>

        {/* Cart Drawer Trigger */}
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center py-1 text-gray-700 hover:text-primary rounded-xl cursor-pointer transition-colors"
        >
          <ShoppingCart className="w-5 h-5" />
          {itemCount > 0 && (
            <span className="absolute top-0 right-3.5 w-4 h-4 rounded-full bg-secondary text-white font-label-sm text-[9px] flex items-center justify-center font-bold shadow-xs animate-bounce">
              {itemCount}
            </span>
          )}
          <span className="text-[10px] mt-0.5 font-bold">Cart</span>
        </button>
      </div>
    </div>
  );
}
