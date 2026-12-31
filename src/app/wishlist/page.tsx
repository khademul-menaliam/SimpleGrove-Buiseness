"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";
import { useIsMounted } from "@/lib/hooks/use-is-mounted";
import { Home, Heart, ShoppingCart, Trash2, Truck, ArrowRight } from "lucide-react";

export default function WishlistPage() {
  const { wishlist, clearWishlist, addItem } = useCart();
  const isMounted = useIsMounted();
  const [liveProducts, setLiveProducts] = useState<Product[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.products)) {
          setLiveProducts(data.products);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Filter products that are in the user's wishlist
  const wishlistProducts: Product[] = isMounted
    ? liveProducts.filter((p) => wishlist.includes(p.id))
    : [];

  const handleAddAllToCart = () => {
    wishlistProducts.forEach((prod) => {
      addItem(prod, 1);
    });
  };

  return (
    <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-4 sm:py-6 w-full pb-16">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-olive mb-4">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1.5">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span className="opacity-40">/</span>
        <Link href="/shop" className="hover:text-primary transition-colors">
          Shop
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">Wishlist</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border-warm mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold uppercase tracking-wider mb-2 border border-rose-200">
            <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
            <span>Saved Items</span>
          </div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl lg:text-4xl font-bold text-primary tracking-tight">
            Your Wishlist ({isMounted ? wishlist.length : 0})
          </h1>
          <p className="font-body-md text-xs sm:text-sm text-on-surface-variant mt-1">
            Items you have saved to purchase later or keep track of.
          </p>
        </div>

        {isMounted && wishlistProducts.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleAddAllToCart}
              className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-success-leaf transition-colors flex items-center gap-2 shadow-sm active:scale-95 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add All to Cart</span>
            </button>
            <button
              type="button"
              onClick={clearWishlist}
              className="px-3.5 py-2.5 rounded-xl bg-surface-subtle text-muted-olive hover:text-error text-xs sm:text-sm font-medium transition-colors border border-border-warm flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Wishlist</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {!isMounted ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 bg-surface-container rounded-2xl" />
          ))}
        </div>
      ) : wishlistProducts.length === 0 ? (
        <div className="text-center py-20 bg-surface-card rounded-2xl border border-border-warm p-8 flex flex-col items-center gap-4 max-w-2xl mx-auto shadow-sm">
          <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center text-muted-olive">
            <Heart className="w-10 h-10 text-muted-olive/80" />
          </div>
          <h2 className="font-headline-sm text-xl sm:text-2xl font-bold text-primary">
            Your wishlist is empty
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant max-w-md leading-relaxed">
            Click the heart icon on any product to save it here for future easy access.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/shop"
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold text-xs sm:text-sm hover:bg-success-leaf transition-colors shadow-md active:scale-95"
            >
              Explore Shop (Shop All)
            </Link>
            <Link
              href="/shop?category=baby-care"
              className="px-6 py-3 rounded-xl bg-surface-subtle text-primary font-semibold text-xs sm:text-sm hover:bg-surface-container transition-colors border border-border-warm active:scale-95"
            >
              Baby Care Essentials
            </Link>
          </div>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
            {wishlistProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Quick Info Strip */}
          <div className="mt-12 p-6 rounded-2xl bg-surface-subtle border border-border-warm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Truck className="w-7 h-7 text-primary shrink-0" />
              <div>
                <h3 className="font-headline-sm text-sm font-bold text-primary">
                  Fast Doorstep Delivery Nationwide
                </h3>
                <p className="text-xs text-muted-olive">
                  Inside Dhaka ৳80, Outside Dhaka ৳150. Free shipping on pre-payment orders!
                </p>
              </div>
            </div>
            <Link
              href="/shop"
              className="text-xs sm:text-sm text-primary font-bold hover:underline shrink-0 flex items-center gap-1.5"
            >
              <span>Discover more products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

