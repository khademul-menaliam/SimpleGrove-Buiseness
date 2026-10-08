"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { Product } from "@/types/product";
import { CartItem } from "@/types/cart";
import { siteConfig } from "@/config/site";
import { analytics } from "@/lib/analytics/events";
import { getEffectivePrice } from "@/lib/pricing";
import { useAuth } from "@/context/auth-context";

export interface CartNotification {
  id: string;
  product: Product;
  quantity: number;
}

function mergeCartItems(existingItems: CartItem[], guestItems: CartItem[]): CartItem[] {
  const mergedMap = new Map<string, CartItem>();

  for (const item of existingItems) {
    if (item?.product?.id) {
      mergedMap.set(item.product.id, { ...item });
    }
  }

  for (const guestItem of guestItems) {
    if (guestItem?.product?.id) {
      const existing = mergedMap.get(guestItem.product.id);
      if (existing) {
        mergedMap.set(guestItem.product.id, {
          ...existing,
          quantity: existing.quantity + guestItem.quantity,
        });
      } else {
        mergedMap.set(guestItem.product.id, { ...guestItem });
      }
    }
  }

  return Array.from(mergedMap.values());
}

function mergeWishlists(existingWishlist: string[], guestWishlist: string[]): string[] {
  const set = new Set([...existingWishlist, ...guestWishlist]);
  return Array.from(set);
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, quantity?: number, options?: { openDrawer?: boolean }) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  itemCount: number;
  subtotal: number;
  appliedCoupon: string;
  setAppliedCoupon: (code: string) => void;
  discountAmount: number;
  deliveryArea: "inside_dhaka" | "outside_dhaka";
  setDeliveryArea: (area: "inside_dhaka" | "outside_dhaka") => void;
  deliveryFee: number;
  total: number;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  recentlyViewed: string[];
  addRecentlyViewed: (productId: string) => void;
  clearRecentlyViewed: () => void;
  cartNotification: CartNotification | null;
  clearNotification: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [deliveryArea, setDeliveryArea] = useState<"inside_dhaka" | "outside_dhaka">("inside_dhaka");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  // Sync state with localStorage once after mount
  useEffect(() => {
    const handleHydration = () => {
      try {
        const storedUserRaw = localStorage.getItem("sg_customer_user");
        let initialUserId: string | null = null;
        if (storedUserRaw) {
          try {
            const parsedUser = JSON.parse(storedUserRaw);
            initialUserId = parsedUser?.id || null;
          } catch {
            // ignore
          }
        }

        let savedCart: string | null = null;
        let savedWishlist: string | null = null;

        if (initialUserId) {
          savedCart =
            localStorage.getItem(`sg_user_cart_${initialUserId}`) ||
            localStorage.getItem("sg_cart");
          savedWishlist =
            localStorage.getItem(`sg_user_wishlist_${initialUserId}`) ||
            localStorage.getItem("sg_wishlist");
        } else {
          savedCart =
            localStorage.getItem("sg_guest_cart") ||
            localStorage.getItem("sg_cart");
          savedWishlist =
            localStorage.getItem("sg_guest_wishlist") ||
            localStorage.getItem("sg_wishlist");
        }

        const savedRecent = localStorage.getItem("sg_recently_viewed");
        const savedCoupon = localStorage.getItem("sg_coupon");

        const initialCart = savedCart ? JSON.parse(savedCart) : null;
        const initialWishlist = savedWishlist ? JSON.parse(savedWishlist) : null;
        const initialRecent = savedRecent ? JSON.parse(savedRecent) : null;

        if (initialCart && Array.isArray(initialCart)) {
          // Filter out any legacy demo/mock placeholder items
          const realItems = initialCart.filter(
            (item: CartItem) => item?.id && !item.id.startsWith("init-")
          );
          setItems(realItems);
        }
        if (initialWishlist && Array.isArray(initialWishlist)) {
          setWishlist(initialWishlist);
        }
        if (initialRecent && Array.isArray(initialRecent)) {
          setRecentlyViewed(initialRecent);
        }
        if (savedCoupon !== null && savedCoupon !== "BAMBOO50") {
          setAppliedCoupon(savedCoupon);
        }
      } catch {
        // ignore parsing errors
      } finally {
        setIsHydrated(true);
      }
    };

    const animFrame = requestAnimationFrame(handleHydration);
    return () => cancelAnimationFrame(animFrame);
  }, []);

  // Handle Auth Transitions (Guest -> Login Merge, and Logged In -> Logout Clear)
  useEffect(() => {
    if (!isHydrated) return;

    if (prevUserIdRef.current === undefined) {
      prevUserIdRef.current = user?.id || null;
      return;
    }

    const prevUserId = prevUserIdRef.current;
    const currentUserId = user?.id || null;

    if (prevUserId === currentUserId) return;

    // CASE 1: Guest -> Logged In (LOGIN / REGISTER) => Merge carts
    if (!prevUserId && currentUserId) {
      try {
        const savedUserCartRaw = localStorage.getItem(`sg_user_cart_${currentUserId}`);
        const userSavedItems: CartItem[] = savedUserCartRaw ? JSON.parse(savedUserCartRaw) : [];

        // Merge current guest items into user's existing account cart
        const mergedItems = mergeCartItems(userSavedItems, items);
        setItems(mergedItems);
        localStorage.setItem(`sg_user_cart_${currentUserId}`, JSON.stringify(mergedItems));
        localStorage.setItem("sg_cart", JSON.stringify(mergedItems));
        localStorage.removeItem("sg_guest_cart");

        // Merge Wishlist
        const savedUserWishlistRaw = localStorage.getItem(`sg_user_wishlist_${currentUserId}`);
        const userSavedWishlist: string[] = savedUserWishlistRaw ? JSON.parse(savedUserWishlistRaw) : [];
        const mergedWishlist = mergeWishlists(userSavedWishlist, wishlist);
        setWishlist(mergedWishlist);
        localStorage.setItem(`sg_user_wishlist_${currentUserId}`, JSON.stringify(mergedWishlist));
        localStorage.setItem("sg_wishlist", JSON.stringify(mergedWishlist));
        localStorage.removeItem("sg_guest_wishlist");
      } catch (err) {
        console.warn("Error merging user cart on login:", err);
      }
    }

    // CASE 2: Logged In -> Guest (LOGOUT) => Keep user cart safe, reset active guest screen to empty
    if (prevUserId && !currentUserId) {
      try {
        localStorage.setItem(`sg_user_cart_${prevUserId}`, JSON.stringify(items));
        localStorage.setItem(`sg_user_wishlist_${prevUserId}`, JSON.stringify(wishlist));
      } catch {
        // ignore
      }

      setItems([]);
      setWishlist([]);
      try {
        localStorage.removeItem("sg_guest_cart");
        localStorage.removeItem("sg_guest_wishlist");
        localStorage.removeItem("sg_cart");
        localStorage.removeItem("sg_wishlist");
      } catch {
        // ignore
      }
    }

    prevUserIdRef.current = currentUserId;
  }, [user?.id, isHydrated]);

  // Save changes to localStorage whenever state updates (after hydration)
  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (user?.id) {
        localStorage.setItem(`sg_user_cart_${user.id}`, JSON.stringify(items));
      } else {
        localStorage.setItem("sg_guest_cart", JSON.stringify(items));
      }
      localStorage.setItem("sg_cart", JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, isHydrated, user?.id]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem("sg_coupon", appliedCoupon);
    } catch {
      // ignore storage errors
    }
  }, [appliedCoupon, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (user?.id) {
        localStorage.setItem(`sg_user_wishlist_${user.id}`, JSON.stringify(wishlist));
      } else {
        localStorage.setItem("sg_guest_wishlist", JSON.stringify(wishlist));
      }
      localStorage.setItem("sg_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist, isHydrated, user?.id]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem("sg_recently_viewed", JSON.stringify(recentlyViewed));
    } catch {
      // ignore storage errors
    }
  }, [recentlyViewed, isHydrated]);

  const [cartNotification, setCartNotification] = useState<CartNotification | null>(null);

  const addItem = (product: Product, quantity: number = 1, options?: { openDrawer?: boolean }) => {
    // Resolve dynamic effective price so cart items always charge the true promo/sale price
    const effective = getEffectivePrice(product);
    const resolvedProduct: Product = {
      ...product,
      price: effective.price,
      compareAtPrice: effective.originalPrice || product.compareAtPrice,
      discountBadge: effective.badge || product.discountBadge,
    };

    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, product: resolvedProduct, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { id: `cart_${Date.now()}_${product.id}`, product: resolvedProduct, quantity }];
    });

    analytics.addToCart(resolvedProduct, quantity);

    if (options?.openDrawer) {
      setIsCartOpen(true);
    } else {
      setCartNotification({
        id: `${Date.now()}_${product.id}`,
        product: resolvedProduct,
        quantity,
      });
    }
  };

  const clearNotification = React.useCallback(() => {
    setCartNotification(null);
  }, []);

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = React.useCallback(() => {
    setItems([]);
    try {
      if (user?.id) {
        localStorage.removeItem(`sg_user_cart_${user.id}`);
      }
      localStorage.removeItem("sg_guest_cart");
      localStorage.removeItem("sg_cart");
    } catch {
      // ignore
    }
  }, [user?.id]);

  const toggleWishlist = React.useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isInWishlist = React.useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const clearWishlist = React.useCallback(() => {
    setWishlist([]);
  }, []);

  const addRecentlyViewed = React.useCallback((productId: string) => {
    if (!productId) return;
    setRecentlyViewed((prev) => {
      if (prev[0] === productId) return prev; // Avoid unnecessary re-render if already top
      const filtered = prev.filter((id) => id !== productId);
      // Keep up to 12 most recent items
      return [productId, ...filtered].slice(0, 12);
    });
  }, []);

  const clearRecentlyViewed = React.useCallback(() => {
    setRecentlyViewed([]);
  }, []);

  const itemCount = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const subtotal = items.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);

  // Delivery calculation
  let deliveryFee =
    deliveryArea === "inside_dhaka"
      ? siteConfig.shipping.insideDhakaFee
      : siteConfig.shipping.outsideDhakaFee;

  if (itemCount >= siteConfig.shipping.freeShippingMinQty && (appliedCoupon.toUpperCase() === "FREESHIP" || appliedCoupon.toUpperCase() === "ECOFREE")) {
    deliveryFee = 0;
  }

  // Discount calculation
  let discountAmount = 0;
  if (appliedCoupon) {
    const coupon = siteConfig.coupons.find(
      (c) => c.code.toUpperCase() === appliedCoupon.toUpperCase()
    );
    if (coupon) {
      discountAmount =
        coupon.discountType === "fixed"
          ? coupon.discountValue
          : Math.round((subtotal * coupon.discountValue) / 100);
    }
  }

  const total = Math.max(0, subtotal - discountAmount + deliveryFee);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        itemCount,
        subtotal,
        appliedCoupon,
        setAppliedCoupon,
        discountAmount,
        deliveryArea,
        setDeliveryArea,
        deliveryFee,
        total,
        wishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
        recentlyViewed,
        addRecentlyViewed,
        clearRecentlyViewed,
        cartNotification,
        clearNotification,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
