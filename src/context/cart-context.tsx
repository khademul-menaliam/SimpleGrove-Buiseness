"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product } from "@/types/product";
import { CartItem } from "@/types/cart";
import { siteConfig } from "@/config/site";
import { analytics } from "@/lib/analytics/events";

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
      id: "prod-1",
      slug: "jinuk-bamboo-ceiling-lampshade",
      sku: "JH-204",
      name: "Jinuk Handcrafted Organic Bamboo Ceiling Lamp",
      nameBn: "ঝিনুক বাঁশের সিলিং ল্যাম্পশেড",
      categorySlug: "lampshade",
      categoryNameBn: "বাঁশের ল্যাম্পশেড",
      shortDescriptionBn: "সাগরের ঝিনুকের স্নিগ্ধ মোড়কে হাতে বোনা সিলিং পেন্ডেন্ট ল্যাম্প।",
      descriptionBn: "",
      price: 2250,
      compareAtPrice: 2900,
      discountBadge: "ছাড় ৳৬৫০!",
      rating: 5.0,
      reviewCount: 42,
      inStock: true,
      stockQuantity: 28,
      bambooVariety: "তল্লা বাঁশ",
      images: [
        {
          id: "img-1-1",
          url: "https://lh3.googleusercontent.com/aida-public/AB6AXuADJzjKH6hIfpTxeANnVK-U38eJaTGEoFZjZc_1pj-tqRrCphnaDKeb0v_LyMm9gE2VaxrdNhiBZ7EQT7n3vEin81MM7mNFPXVxx5WJWPL_VAJIDfUDNB1M4Ni-baHNGR0m3pAKj_6NTsC2oTCtY9y1J7HhIvldF7TwN0lZOeT_nJB7o-CH1eEJHmWEHXiNM657qSNTJa6mSSd6jmbcFKgUHd4vi9nNFWGXzVb27uKwHR0pV_hBTn3KYQ",
          alt: "ঝিনুক বাঁশের সিলিং ল্যাম্পশেড",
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
      id: "prod-5",
      slug: "handwoven-organic-bamboo-fruit-basket",
      sku: "BK-501",
      name: "Handwoven Organic Bamboo Dining Fruit Basket",
      nameBn: "হাতে বোনা প্রাকৃতিক বাঁশের ফলের ঝুড়ি",
      categorySlug: "basket",
      categoryNameBn: "র‍্যাক ও বাস্কেট",
      shortDescriptionBn: "ডাইনিং টেবিলের জন্য টেকসই বাঁশের ফলঝুড়ি।",
      descriptionBn: "",
      price: 850,
      compareAtPrice: 1100,
      rating: 4.9,
      reviewCount: 34,
      inStock: true,
      stockQuantity: 40,
      bambooVariety: "তল্লা বাঁশ",
      images: [
        {
          id: "img-5-1",
          url: "https://lh3.googleusercontent.com/aida-public/AB6AXuCpF8yqgIYp4jsi3yyHrWjH42mZfoaAyKmB8eJZMjbXdEIqMz_7uO6RD6-8VG_u0hLyM1pTkD3xUg050gnfnVvkmAkAcR36XMVdm8vDxwjLBM2ebKoVbH6B7-nI87KtqCu3BcO2FvzzUg5UGOhh9i1p6jQ9ODcpV9b1Ybzbicr3da8ojfcIdxivUHq5DttplfjymOqWtrImxqXdt-lJRfvdKN8HwlOHyRgucxNe7GBMNzWybqRHKs61bg",
          alt: "হাতে বোনা প্রাকৃতিক বাঁশের ফলের ঝুড়ি",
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
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { id: `cart_${Date.now()}_${product.id}`, product, quantity }];
    });

    analytics.addToCart(product, quantity);

    if (options?.openDrawer) {
      setIsCartOpen(true);
    } else {
      setCartNotification({
        id: `${Date.now()}_${product.id}`,
        product,
        quantity,
      });
    }
  };

  const clearNotification = () => {
    setCartNotification(null);
  };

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

  const clearCart = () => {
    setItems([]);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const clearWishlist = () => {
    setWishlist([]);
  };

  const addRecentlyViewed = (productId: string) => {
    if (!productId) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      // Keep up to 12 most recent items
      return [productId, ...filtered].slice(0, 12);
    });
  };

  const clearRecentlyViewed = () => {
    setRecentlyViewed([]);
  };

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
