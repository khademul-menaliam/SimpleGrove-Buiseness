"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { formatPrice } from "@/lib/utils";
import { products } from "@/data/products";
import { useIsMounted } from "@/lib/hooks/use-is-mounted";
import { useLanguage } from "@/context/language-context";
import { Order } from "@/types/order";
import { AuthCard } from "@/components/auth/auth-card";

export function AccountDashboardClient() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const { wishlist, toggleWishlist, addItem, setIsCartOpen } = useCart();
  const { isEn, language } = useLanguage();
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal, logout, updateProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<"orders" | "wishlist" | "profile">("orders");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const isLoggingOutRef = React.useRef(false);

  // Auto-redirect unauthenticated users to home and open login modal (only if visiting account while logged out)
  useEffect(() => {
    if (isMounted && !isAuthLoading && !isAuthenticated) {
      if (isLoggingOutRef.current) {
        return;
      }
      router.replace("/");
      openAuthModal("login");
    }
  }, [isMounted, isAuthLoading, isAuthenticated, router, openAuthModal]);

  const handleLogout = async () => {
    isLoggingOutRef.current = true;
    router.replace("/");
    await logout();
  };

  // Profile edit states
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    if (user) {
      setEditName(user.name || "");
      setEditEmail(user.email || "");
      setEditPhone(user.phone || "");
      setEditAddress(user.defaultAddress || "");
    }
  }, [user]);

  // Fetch orders specifically for this user/phone
  useEffect(() => {
    async function loadOrders() {
      if (!isAuthenticated || !user) {
        setOrders([]);
        setLoadingOrders(false);
        return;
      }

      setLoadingOrders(true);
      try {
        const queryParams = new URLSearchParams();
        if (user.id) queryParams.set("userId", user.id);
        if (user.phone) queryParams.set("phone", user.phone);

        const res = await fetch(`/api/orders?${queryParams.toString()}`);
        const data = await res.json();
        if (data.orders && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      } catch (err) {
        console.error("Failed to load customer orders", err);
      } finally {
        setLoadingOrders(false);
      }
    }

    if (isAuthenticated) {
      loadOrders();
    }
  }, [isAuthenticated, user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileMsg(null);

    const result = await updateProfile({
      name: editName,
      email: editEmail,
      phone: editPhone,
      defaultAddress: editAddress,
      newPassword: newPassword.trim() || undefined,
    });

    setIsSavingProfile(false);
    if (result.success) {
      setProfileMsg({ text: isEn ? "Profile updated successfully!" : "প্রোফাইল তথ্য সফলভাবে সংরক্ষিত হয়েছে!", isError: false });
      setNewPassword("");
    } else {
      setProfileMsg({ text: result.message || (isEn ? "Failed to update profile." : "প্রোফাইল আপডেট ব্যর্থ হয়েছে।"), isError: true });
    }
  };

  // Filtered orders list
  const filteredOrders = orders.filter((order) => {
    if (orderStatusFilter === "all") return true;
    if (orderStatusFilter === "delivered") return order.orderStatus === "delivered";
    if (orderStatusFilter === "processing")
      return order.orderStatus === "processing" || order.orderStatus === "confirmed" || order.orderStatus === "shipped" || order.orderStatus === "pending";
    if (orderStatusFilter === "cancelled") return order.orderStatus === "cancelled";
    return true;
  });

  // Orders statistics breakdown
  const totalOrdersCount = orders.length;
  const completedOrdersCount = orders.filter((o) => o.orderStatus === "delivered").length;
  const processingOrdersCount = orders.filter(
    (o) => o.orderStatus === "processing" || o.orderStatus === "confirmed" || o.orderStatus === "shipped" || o.orderStatus === "pending"
  ).length;
  const cancelledOrdersCount = orders.filter((o) => o.orderStatus === "cancelled").length;

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const handleAddToCart = (product: (typeof products)[0]) => {
    addItem(product, 1);
    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId(null), 1800);
  };

  const handleBuyNow = (product: (typeof products)[0]) => {
    addItem(product, 1);
    router.push("/checkout");
  };

  const toggleOrderDetails = (id: string) => {
    setExpandedOrderId((prev) => (prev === id ? null : id));
  };

  if (!isMounted || isAuthLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-primary">{isEn ? "Loading Account..." : "অ্যাকাউন্ট লোড হচ্ছে..."}</p>
      </div>
    );
  }

  // If NOT Logged In: Redirecting to Home
  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-primary">{isEn ? "Redirecting to Home..." : "হোম পেজে নিয়ে যাওয়া হচ্ছে..."}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* High-Contrast User Header Profile Card */}
      <div className="relative overflow-hidden rounded-3xl bg-[#1B4332] text-white p-6 sm:p-8 shadow-xl mb-8 border border-white/10">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-bamboo-tan shadow-inner">
              <span className="material-symbols-outlined text-[36px] sm:text-[44px]">
                account_circle
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {user?.name || (isEn ? "Customer Account" : "গ্রাহক অ্যাকাউন্ট")}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-bamboo-tan text-primary font-bold text-[11px] uppercase tracking-wider">
                  {isEn ? "Verified Customer" : "যাচাইকৃত গ্রাহক"}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-200 mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">call</span>
                  <span>{user?.phone}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">mail</span>
                  <span>{user?.email}</span>
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/shop"
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold backdrop-blur-xs transition-colors flex items-center gap-1.5 border border-white/20"
            >
              <span className="material-symbols-outlined text-[16px]">storefront</span>
              <span>{isEn ? "Browse Shop" : "শপ দেখুন"}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 hover:text-white text-xs font-bold transition-colors flex items-center gap-1.5 border border-rose-400/30 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>{isEn ? "Sign Out" : "লগআউট"}</span>
            </button>
          </div>
        </div>

        {/* Decorative ambient highlights */}
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-bamboo-tan/15 blur-3xl pointer-events-none" />
      </div>

      {/* Quick Overview Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">receipt_long</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">{isEn ? "Total Orders" : "মোট অর্ডার"}</p>
            <p className="text-base sm:text-lg font-bold text-primary">
              {totalOrdersCount} {isEn ? "Orders" : "টি"}
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">task_alt</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">{isEn ? "Completed" : "সম্পন্ন / ডেলিভার্ড"}</p>
            <p className="text-base sm:text-lg font-bold text-emerald-700">
              {completedOrdersCount} {isEn ? "Delivered" : "টি ডেলিভার্ড"}
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">pending_actions</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">{isEn ? "Processing" : "চলমান / প্রসেসিং"}</p>
            <p className="text-base sm:text-lg font-bold text-amber-700">
              {processingOrdersCount} {isEn ? "Active" : "টি সক্রিয়"}
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">cancel</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">{isEn ? "Cancelled" : "বাতিল অর্ডার"}</p>
            <p className="text-base sm:text-lg font-bold text-rose-700">
              {cancelledOrdersCount} {isEn ? "Cancelled" : "টি বাতিল"}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-border-warm mb-6 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`pb-3 px-5 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "orders"
              ? "border-primary text-primary"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
          <span>{isEn ? `Order History (${orders.length})` : `অর্ডারের তালিকা (${orders.length})`}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("wishlist")}
          className={`pb-3 px-5 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "wishlist"
              ? "border-primary text-primary"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">favorite</span>
          <span>{isEn ? `Saved Favorites (${wishlist.length})` : `পছন্দের পণ্যসমূহ (${wishlist.length})`}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`pb-3 px-5 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "profile"
              ? "border-primary text-primary"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">manage_accounts</span>
          <span>{isEn ? "Profile & Security" : "প্রোফাইল ও নিরাপত্তা"}</span>
        </button>
      </div>

      {/* Tab 1: Orders List */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-card p-3 rounded-2xl border border-border-warm">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOrderStatusFilter("all")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  orderStatusFilter === "all"
                    ? "bg-primary text-white shadow-xs"
                    : "bg-surface-subtle text-neutral-700 hover:bg-surface-container"
                }`}
              >
                {isEn ? "All Orders" : "সকল অর্ডার"} ({totalOrdersCount})
              </button>

              <button
                type="button"
                onClick={() => setOrderStatusFilter("delivered")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  orderStatusFilter === "delivered"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-surface-subtle text-emerald-800 hover:bg-emerald-50"
                }`}
              >
                {isEn ? "Delivered" : "সম্পন্ন / ডেলিভার্ড"} ({completedOrdersCount})
              </button>

              <button
                type="button"
                onClick={() => setOrderStatusFilter("processing")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  orderStatusFilter === "processing"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "bg-surface-subtle text-amber-800 hover:bg-amber-50"
                }`}
              >
                {isEn ? "Processing" : "প্রক্রিয়াধীন"} ({processingOrdersCount})
              </button>

              <button
                type="button"
                onClick={() => setOrderStatusFilter("cancelled")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  orderStatusFilter === "cancelled"
                    ? "bg-rose-600 text-white shadow-xs"
                    : "bg-surface-subtle text-rose-800 hover:bg-rose-50"
                }`}
              >
                {isEn ? "Cancelled" : "বাতিল"} ({cancelledOrdersCount})
              </button>
            </div>

            <span className="text-xs text-muted-olive hidden sm:inline">
              {isEn ? `Showing ${filteredOrders.length} records` : `দেখাচ্ছে মোট ${filteredOrders.length}টি রেকর্ড`}
            </span>
          </div>

          {loadingOrders ? (
            <div className="py-16 text-center">
              <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs text-muted-olive">{isEn ? "Loading orders..." : "অর্ডার লোড হচ্ছে..."}</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-surface-card rounded-2xl p-12 text-center border border-border-warm flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-surface-subtle flex items-center justify-center text-muted-olive">
                <span className="material-symbols-outlined text-[32px]">receipt</span>
              </div>
              <h3 className="font-bold text-base text-primary">
                {isEn ? "No orders found for your account" : "আপনার অ্যাকাউন্টে কোনো অর্ডার পাওয়া যায়নি"}
              </h3>
              <p className="text-xs text-muted-olive max-w-sm">
                {isEn
                  ? "Explore our curated catalog and place your first order today."
                  : "আমাদের নিরাপদ বেবি ফিডিং ও প্রিমিয়াম ওয়াটার বোতল কালেকশন থেকে অর্ডার করুন।"}
              </p>
              <Link
                href="/shop"
                className="mt-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl hover:bg-success-leaf transition-colors shadow-xs"
              >
                {isEn ? "Explore Products" : "পণ্য কালেকশন দেখুন"}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const statusBadge =
                  order.orderStatus === "delivered"
                    ? {
                        label: isEn ? "Delivered" : "ডেলিভার্ড সম্পন্ন",
                        cls: "bg-emerald-100 text-emerald-800 border-emerald-300",
                        icon: "check_circle",
                      }
                    : order.orderStatus === "cancelled"
                    ? {
                        label: isEn ? "Cancelled" : "বাতিল",
                        cls: "bg-rose-100 text-rose-800 border-rose-300",
                        icon: "cancel",
                      }
                    : {
                        label: isEn ? "Processing / Shipped" : "প্রক্রিয়াধীন",
                        cls: "bg-amber-100 text-amber-800 border-amber-300",
                        icon: "local_shipping",
                      };

                const paymentLabel =
                  order.paymentMethod === "bkash"
                    ? "bKash (বিকাশ)"
                    : order.paymentMethod === "nagad"
                    ? "Nagad (নগদ)"
                    : isEn
                    ? "Cash on Delivery"
                    : "ক্যাশ অন ডেলিভারি (COD)";

                return (
                  <div
                    key={order.id}
                    className="bg-surface-card rounded-2xl border border-border-warm shadow-xs hover:shadow-sm transition-all overflow-hidden"
                  >
                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-warm/60 bg-surface-subtle/50">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="flex items-center gap-1.5 font-mono font-bold text-primary text-sm sm:text-base">
                          <span className="material-symbols-outlined text-[18px] text-wood-brown">
                            tag
                          </span>
                          <span>{order.orderNumber}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${statusBadge.cls}`}>
                          <span className="material-symbols-outlined text-[13px]">{statusBadge.icon}</span>
                          <span>{statusBadge.label}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 text-[10px] font-semibold">
                          {paymentLabel}
                        </span>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3">
                        <span className="text-xs text-muted-olive">
                          {new Date(order.createdAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        <span className="font-bold text-primary font-price-md text-sm sm:text-base">
                          {formatPrice(order.totalAmount, { locale: language })}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-surface-warm shrink-0 border border-border-warm/60">
                              <Image
                                src={item.productImage || "/brand/SimpleGrove.png"}
                                alt={isEn ? item.productName : item.productNameBn}
                                fill
                                className="object-cover"
                                sizes="44px"
                              />
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm font-semibold text-neutral-900 leading-snug">
                                {isEn ? item.productName : item.productNameBn}
                              </p>
                              <p className="text-xs text-muted-olive">
                                {isEn ? `Quantity: ${item.quantity}` : `পরিমাণ: ${item.quantity} টি`} × {formatPrice(item.price, { locale: language })}
                              </p>
                            </div>
                          </div>
                          <span className="font-price-md text-xs sm:text-sm font-bold text-primary shrink-0">
                            {formatPrice(item.total, { locale: language })}
                          </span>
                        </div>
                      ))}
                    </div>

                    {isExpanded && (
                      <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-border-warm/60 bg-surface-subtle/30 space-y-3 text-xs sm:text-sm animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                          <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm space-y-1.5">
                            <span className="text-xs font-bold text-primary block flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px]">home_pin</span>
                              <span>{isEn ? "Shipping Address" : "ডেলিভারি ঠিকানা"}</span>
                            </span>
                            <p className="text-xs text-neutral-800 font-semibold">{order.customer.fullName}</p>
                            <p className="text-xs text-neutral-600">{order.customer.phone}</p>
                            <p className="text-xs text-neutral-600 leading-relaxed">{order.customer.fullAddress}</p>
                            {order.customer.specialNotes && (
                              <p className="text-[11px] text-wood-brown bg-wood-brown/5 p-2 rounded-lg mt-1">
                                <strong>{isEn ? "Note: " : "নির্দেশনা: "}</strong>
                                {order.customer.specialNotes}
                              </p>
                            )}
                          </div>

                          <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm space-y-1.5">
                            <span className="text-xs font-bold text-primary block flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px]">receipt</span>
                              <span>{isEn ? "Payment & Pricing Summary" : "পেমেন্ট ও প্রাইস বিবরণী"}</span>
                            </span>
                            <div className="flex justify-between text-xs py-0.5 text-neutral-600">
                              <span>{isEn ? "Items Subtotal:" : "পণ্য মূল্য:"}</span>
                              <span className="font-semibold">{formatPrice(order.subtotal, { locale: language })}</span>
                            </div>
                            {order.discountAmount > 0 && (
                              <div className="flex justify-between text-xs py-0.5 text-emerald-600 font-semibold">
                                <span>{isEn ? "Discount:" : "ডিসকাউন্ট:"}</span>
                                <span>- {formatPrice(order.discountAmount, { locale: language })}</span>
                              </div>
                            )}
                            <div className="flex justify-between text-xs py-0.5 text-neutral-600">
                              <span>{isEn ? "Delivery Charge:" : "ডেলিভারি চার্জ:"}</span>
                              <span className="font-semibold">
                                {order.deliveryFee === 0 ? (isEn ? "Free" : "ফ্রি") : formatPrice(order.deliveryFee, { locale: language })}
                              </span>
                            </div>
                            <div className="flex justify-between text-xs sm:text-sm py-1 border-t border-border-warm font-bold text-primary">
                              <span>{isEn ? "Total Amount:" : "সর্বমোট মূল্য:"}</span>
                              <span className="font-price-md text-primary font-bold">
                                {formatPrice(order.totalAmount, { locale: language })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="px-4 sm:px-5 py-3 bg-surface-subtle border-t border-border-warm flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleOrderDetails(order.id)}
                        className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isExpanded ? (isEn ? "Hide Details" : "বিস্তারিত বন্ধ করুন") : (isEn ? "View Order Details" : "বিস্তারিত দেখুন")}</span>
                        <span className={`material-symbols-outlined text-[16px] transition-transform ${isExpanded ? "rotate-180" : ""}`}>
                          expand_more
                        </span>
                      </button>

                      <a
                        href={siteConfig.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-white dark:bg-neutral-800 text-neutral-700 hover:text-emerald-600 border border-border-warm text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]">chat</span>
                        <span>{isEn ? "Order Help" : "সহায়তা"}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Wishlist */}
      {activeTab === "wishlist" && (
        <div className="space-y-6">
          {wishlistProducts.length === 0 ? (
            <div className="bg-surface-card rounded-2xl p-12 text-center border border-border-warm flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[32px]">favorite_border</span>
              </div>
              <h3 className="font-bold text-base text-primary">
                {isEn ? "Your Wishlist is Empty" : "আপনার পছন্দের তালিকায় কোনো পণ্য নেই"}
              </h3>
              <p className="text-xs text-muted-olive max-w-sm">
                {isEn
                  ? "Explore our safe baby feeding essentials and hydration products, and save your favorites here."
                  : "আমাদের নিরাপদ বেবি ফিডিং ও প্রিমিয়াম ওয়াটার বোতল কালেকশন দেখুন এবং পছন্দের পণ্যে হার্ট আইকনে ক্লিক করে সংরক্ষণ করুন।"}
              </p>
              <Link
                href="/shop"
                className="mt-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl hover:bg-success-leaf transition-colors shadow-xs flex items-center gap-1.5"
              >
                <span>{isEn ? "Browse Shop Catalog" : "শপ ক্যাটালগ দেখুন"}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlistProducts.map((product) => {
                const isJustAdded = addedProductId === product.id;
                return (
                  <div
                    key={product.id}
                    className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3 relative group"
                  >
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Remove from wishlist"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-rose-600 hover:bg-rose-50 border border-border-warm flex items-center justify-center transition-colors z-10 shadow-xs cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>

                    <div className="flex items-start gap-3.5">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-surface-warm shrink-0 border border-border-warm/60">
                        <Image
                          src={product.images[0]?.url || "/brand/SimpleGrove.png"}
                          alt={isEn ? product.name : product.nameBn}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                          sizes="80px"
                        />
                      </div>

                      <div className="flex-1 min-w-0 pr-6">
                        <Link
                          href={`/products/${product.slug}`}
                          className="text-xs sm:text-sm font-bold text-primary hover:underline line-clamp-2 leading-tight"
                        >
                          {isEn ? product.name : product.nameBn}
                        </Link>

                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-sm font-bold text-primary font-price-md">
                            {formatPrice(product.price, { locale: language })}
                          </span>
                          {product.compareAtPrice && product.compareAtPrice > product.price && (
                            <span className="text-xs text-muted-olive line-through">
                              {formatPrice(product.compareAtPrice, { locale: language })}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border-warm/60">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => handleAddToCart(product)}
                        className={`py-2 px-2.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer ${
                          product.inStock
                            ? isJustAdded
                              ? "bg-emerald-600 text-white"
                              : "bg-surface-subtle hover:bg-surface-container text-primary border border-border-warm"
                            : "bg-neutral-100 text-neutral-400 cursor-not-allowed border border-neutral-200"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isJustAdded ? "check" : "add_shopping_cart"}
                        </span>
                        <span>{isJustAdded ? (isEn ? "Added!" : "যুক্ত হয়েছে!") : (isEn ? "Add to Cart" : "কার্টে যোগ")}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => handleBuyNow(product)}
                        className={`py-2 px-2.5 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1 shadow-xs cursor-pointer ${
                          product.inStock
                            ? "bg-primary hover:bg-success-leaf text-white"
                            : "bg-neutral-200 text-neutral-400 cursor-not-allowed"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">bolt</span>
                        <span>{isEn ? "Buy Now" : "এখনই কিনুন"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Profile & Settings */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-surface-card rounded-2xl p-6 sm:p-8 border border-border-warm shadow-sm space-y-5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-primary">
                {isEn ? "Manage Profile & Delivery Address" : "প্রোফাইল ও ঠিকানা ব্যবস্থাপনা"}
              </h2>
              <p className="text-xs text-muted-olive mt-0.5">
                {isEn
                  ? "Update your personal information and default shipping address for faster 1-click checkout."
                  : "আপনার নাম, ফোন, ইমেইল এবং ডেলিভারি ঠিকানা আপডেট করুন।"}
              </p>
            </div>

            {profileMsg && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  profileMsg.isError
                    ? "bg-destructive/10 border border-destructive/20 text-destructive"
                    : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-700"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {profileMsg.isError ? "error" : "check_circle"}
                </span>
                <span>{profileMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  {isEn ? "Full Name" : "পূর্ণ নাম"}
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-primary mb-1">
                    {isEn ? "Mobile Phone (1-to-1 Bound)" : "মোবাইল নম্বর"}
                  </label>
                  <input
                    type="tel"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-primary mb-1">
                    {isEn ? "Email Address (1-to-1 Bound)" : "ইমেইল ঠিকানা"}
                  </label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  {isEn ? "Default Shipping Address" : "ডিফল্ট ডেলিভারি ঠিকানা (বাসা/রোড/এলাকা)"}
                </label>
                <textarea
                  rows={3}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder={isEn ? "House #, Road #, Area, District" : "বাসা #, রোড #, এলাকা, জেলা..."}
                  className="w-full px-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>

              <div className="pt-2 border-t border-border-warm/60">
                <label className="block text-xs font-bold text-primary mb-1">
                  {isEn ? "Change Password (Leave blank to keep unchanged)" : "নতুন পাসওয়ার্ড (পরিবর্তন না করতে চাইলে খালি রাখুন)"}
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-forest-deep text-white font-bold text-xs shadow transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSavingProfile ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{isEn ? "Saving..." : "সংরক্ষণ হচ্ছে..."}</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">save</span>
                    <span>{isEn ? "Save Profile Changes" : "পরিবর্তনগুলো সংরক্ষণ করুন"}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="space-y-4">
            <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
                <span>{isEn ? "Account Security" : "অ্যাকাউন্ট নিরাপত্তা"}</span>
              </h3>
              <p className="text-xs text-muted-olive leading-relaxed">
                {isEn
                  ? "Your mobile number and email address are linked 1-to-1 for highest checkout security and fast delivery tracking."
                  : "আপনার মোবাইল নম্বর ও ইমেইল ঠিকানা ১-টু-১ সংযুক্ত থাকায় যেকোনো একটি দিয়ে লগইন করতে পারবেন।"}
              </p>
              <div className="p-3 bg-surface-subtle rounded-xl text-xs space-y-1">
                <div className="text-muted-olive text-[11px]">{isEn ? "User ID:" : "গ্রাহক আইডি:"}</div>
                <div className="font-mono font-bold text-primary truncate">{user?.id}</div>
              </div>
            </div>

            <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">support_agent</span>
                <span>{isEn ? "Direct Helpline" : "সরাসরি সহায়তা"}</span>
              </h3>
              <p className="text-xs text-muted-olive">
                {isEn ? "Need help with your order or account?" : "অর্ডার বা ডেলিভারি নিয়ে যেকোনো প্রয়োজনে:"}
              </p>
              <a
                href={`tel:${siteConfig.hotline}`}
                className="w-full py-2.5 px-3 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
              >
                <span className="material-symbols-outlined text-[16px]">call</span>
                <span>{siteConfig.hotline}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
