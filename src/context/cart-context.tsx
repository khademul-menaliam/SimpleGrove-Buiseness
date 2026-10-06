"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product } from "@/types/product";
import { CartItem } from "@/types/cart";
import { siteConfig } from "@/config/site";
import { analytics } from "@/lib/analytics/events";
import { getEffectivePrice } from "@/lib/pricing";

export interface CartNotification {
  id: string;
  product: Product;
  quantity: number;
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

const initialDefaultItems: CartItem[] = [
  {
    id: "init-1",
    product: {
      id: "b0000000-0000-0000-0000-000000000001",
      slug: "anti-colic-glass-baby-feeding-bottle-240ml",
      sku: "SG-BB-101",
      name: "Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)",
      nameBn: "Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)",
      categorySlug: "baby-care",
      categoryNameBn: "Baby Care & Feeding",
      shortDescriptionBn: "BPA-free thermal borosilicate glass feeding bottle with anti-colic teat valve.",
      descriptionBn: "",
      price: 1250,
      compareAtPrice: 1650,
      discountBadge: "Save ৳400!",
      rating: 4.9,
      reviewCount: 38,
      inStock: true,
      stockQuantity: 25,
      bambooVariety: "Medical Grade Glass & Food Silicone",
      images: [
        {
          id: "img-1-1",
          url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
          alt: "Anti-Colic Thermal Glass Baby Feeding Bottle",
          isPrimary: true,
        },
      ],
      specifications: [],
      featuresBn: [],
      createdAt: "",
      updatedAt: "",
    },
    quantity: 1,
  },
  {
    id: "init-2",
    product: {
      id: "b0000000-0000-0000-0000-000000000002",
      slug: "ergonomic-suction-baby-feeding-bowl-spoon",
      sku: "SG-BB-102",
      name: "Ergonomic Suction Baby Feeding Bowl with Spoon",
      nameBn: "Ergonomic Suction Baby Feeding Bowl with Spoon",
      categorySlug: "baby-care",
      categoryNameBn: "Baby Care & Feeding",
      shortDescriptionBn: "Non-slip suction silicone bowl prevents accidental tip-overs with soft gentle spoon.",
      descriptionBn: "",
      price: 890,
      compareAtPrice: 1290,
      discountBadge: "Save ৳400!",
      rating: 5.0,
      reviewCount: 45,
      inStock: true,
      stockQuantity: 30,
      bambooVariety: "100% Food-Grade Silicone",
      images: [
        {
          id: "img-5-1",
          url: "https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80",
          alt: "Ergonomic Suction Baby Feeding Bowl with Spoon",
          isPrimary: true,
        },
      ],
      specifications: [],
      featuresBn: [],
      createdAt: "",
      updatedAt: "",
    },
    quantity: 1,
  },
];

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(initialDefaultItems);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState("BAMBOO50");
  const [deliveryArea, setDeliveryArea] = useState<"inside_dhaka" | "outside_dhaka">("inside_dhaka");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Sync state with localStorage once after mount
  useEffect(() => {
    const handleHydration = () => {
      try {
        const savedCart = localStorage.getItem("sg_cart") || localStorage.getItem("bhd_cart");
        const savedWishlist = localStorage.getItem("sg_wishlist") || localStorage.getItem("bhd_wishlist");
        const savedRecent = localStorage.getItem("sg_recently_viewed");
        const savedCoupon = localStorage.getItem("sg_coupon");

        const initialCart = savedCart ? JSON.parse(savedCart) : null;
        const initialWishlist = savedWishlist ? JSON.parse(savedWishlist) : null;
        const initialRecent = savedRecent ? JSON.parse(savedRecent) : null;

        if (initialCart && Array.isArray(initialCart)) {
          setItems(initialCart);
        }
        if (initialWishlist && Array.isArray(initialWishlist)) {
          setWishlist(initialWishlist);
        }
        if (initialRecent && Array.isArray(initialRecent)) {
          setRecentlyViewed(initialRecent);
        }
        if (savedCoupon !== null) {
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

  // Save changes to localStorage whenever state updates (after hydration)
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem("sg_cart", JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, isHydrated]);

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
      localStorage.setItem("sg_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist, isHydrated]);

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
  }, []);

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

  if (itemCount >= siteConfig.shipping.freeShippingMinQty && appliedCoupon.toUpperCase() === "ECOFREE") {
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
