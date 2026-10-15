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
import { Order } from "@/types/order";

export function AccountDashboardClient() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const { wishlist, toggleWishlist, addItem } = useCart();
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal, logout, updateProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<"orders" | "wishlist" | "profile">("orders");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const isLoggingOutRef = React.useRef(false);

  // Auto-redirect unauthenticated users to home and open login modal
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
      setProfileMsg({ text: "Profile updated successfully!", isError: false });
      setNewPassword("");
    } else {
      setProfileMsg({ text: result.message || "Failed to update profile.", isError: true });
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
        <p className="text-xs font-semibold text-primary">Loading Account...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-primary">Redirecting to Home...</p>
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
                  {user?.name || "Customer Account"}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-bamboo-tan text-primary font-bold text-[11px] uppercase tracking-wider">
                  Verified Customer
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
              <span>Browse Shop</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 hover:text-white text-xs font-bold transition-colors flex items-center gap-1.5 border border-rose-400/30 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>Sign Out</span>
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
            <p className="text-xs text-muted-olive">Total Orders</p>
            <p className="text-base sm:text-lg font-bold text-primary">
              {totalOrdersCount} Orders
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">task_alt</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">Completed</p>
            <p className="text-base sm:text-lg font-bold text-emerald-700">
              {completedOrdersCount} Delivered
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">pending_actions</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">Processing</p>
            <p className="text-base sm:text-lg font-bold text-amber-700">
              {processingOrdersCount} Active
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">cancel</span>
          </div>
          <div>
            <p className="text-xs text-muted-olive">Cancelled</p>
            <p className="text-base sm:text-lg font-bold text-rose-700">
              {cancelledOrdersCount} Cancelled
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
          <span>{`Order History (${orders.length})`}</span>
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
          <span>{`Saved Favorites (${wishlist.length})`}</span>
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
          <span>Profile & Security</span>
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
                All Orders ({totalOrdersCount})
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
                Delivered ({completedOrdersCount})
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
                Processing ({processingOrdersCount})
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
                Cancelled ({cancelledOrdersCount})
              </button>
            </div>

            <span className="text-xs text-muted-olive hidden sm:inline">
              {`Showing ${filteredOrders.length} records`}
            </span>
          </div>

          {loadingOrders ? (
            <div className="py-16 text-center">
              <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs text-muted-olive">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-surface-card rounded-2xl p-12 text-center border border-border-warm flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-surface-subtle flex items-center justify-center text-muted-olive">
                <span className="material-symbols-outlined text-[32px]">receipt</span>
              </div>
              <h3 className="font-bold text-base text-primary">
                No orders found for your account
              </h3>
              <p className="text-xs text-muted-olive max-w-sm">
                Explore our curated catalog and place your first order today.
              </p>
              <Link
                href="/shop"
                className="mt-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl hover:bg-success-leaf transition-colors shadow-xs"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const statusBadge =
                  order.orderStatus === "delivered"
                    ? {
                        label: "Delivered",
                        cls: "bg-emerald-100 text-emerald-800 border-emerald-300",
                        icon: "check_circle",
                      }
                    : order.orderStatus === "cancelled"
                    ? {
                        label: "Cancelled",
                        cls: "bg-rose-100 text-rose-800 border-rose-300",
                        icon: "cancel",
                      }
                    : {
                        label: "Processing / Shipped",
                        cls: "bg-amber-100 text-amber-800 border-amber-300",
                        icon: "local_shipping",
                      };

                const paymentLabel =
                  order.paymentMethod === "bkash"
                    ? "bKash"
                    : order.paymentMethod === "nagad"
                    ? "Nagad"
                    : "Cash on Delivery";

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
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        <span className="font-bold text-primary font-price-md text-sm sm:text-base">
                          {formatPrice(order.totalAmount, { locale: "en" })}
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
                                alt={item.productName}
                                fill
                                className="object-cover"
                                sizes="44px"
                              />
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm font-semibold text-neutral-900 leading-snug">
                                {item.productName}
                              </p>
                              <p className="text-xs text-muted-olive">
                                {`Quantity: ${item.quantity}`} × {formatPrice(item.price, { locale: "en" })}
                              </p>
                            </div>
                          </div>
                          <span className="font-price-md text-xs sm:text-sm font-bold text-primary shrink-0">
                            {formatPrice(item.total, { locale: "en" })}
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
                              <span>Shipping Address</span>
                            </span>
                            <p className="text-xs text-neutral-800 font-semibold">{order.customer.fullName}</p>
                            <p className="text-xs text-neutral-600">{order.customer.phone}</p>
                            <p className="text-xs text-neutral-600 leading-relaxed">{order.customer.fullAddress}</p>
                            {order.customer.specialNotes && (
                              <p className="text-[11px] text-wood-brown bg-wood-brown/5 p-2 rounded-lg mt-1">
                                <strong>Note: </strong>
                                {order.customer.specialNotes}
                              </p>
                            )}
                          </div>

                          <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm space-y-1.5">
                            <span className="text-xs font-bold text-primary block flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px]">receipt</span>
                              <span>Payment & Pricing Summary</span>
                            </span>
                            <div className="flex justify-between text-xs py-0.5 text-neutral-600">
                              <span>Items Subtotal:</span>
                              <span className="font-semibold">{formatPrice(order.subtotal, { locale: "en" })}</span>
                            </div>
                            {order.discountAmount > 0 && (
                              <div className="flex justify-between text-xs py-0.5 text-emerald-600 font-semibold">
                                <span>Discount:</span>
                                <span>- {formatPrice(order.discountAmount, { locale: "en" })}</span>
                              </div>
                            )}
                            <div className="flex justify-between text-xs py-0.5 text-neutral-600">
                              <span>Delivery Charge:</span>
                              <span className="font-semibold">
                                {order.deliveryFee === 0 ? "Free" : formatPrice(order.deliveryFee, { locale: "en" })}
                              </span>
                            </div>
                            <div className="flex justify-between text-xs sm:text-sm py-1 border-t border-border-warm font-bold text-primary">
                              <span>Total Amount:</span>
                              <span className="font-price-md text-primary font-bold">
                                {formatPrice(order.totalAmount, { locale: "en" })}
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
                        <span>{isExpanded ? "Hide Details" : "View Order Details"}</span>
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
                        <span>Order Help</span>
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
                Your Wishlist is Empty
              </h3>
              <p className="text-xs text-muted-olive max-w-sm">
                Explore our safe baby feeding essentials and hydration products, and save your favorites here.
              </p>
              <Link
                href="/shop"
                className="mt-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl hover:bg-success-leaf transition-colors shadow-xs flex items-center gap-1.5"
              >
                <span>Browse Shop Catalog</span>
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
                          alt={product.name}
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
                          {product.name}
                        </Link>

                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-sm font-bold text-primary font-price-md">
                            {formatPrice(product.price, { locale: "en" })}
                          </span>
                          {product.compareAtPrice && product.compareAtPrice > product.price && (
                            <span className="text-xs text-muted-olive line-through">
                              {formatPrice(product.compareAtPrice, { locale: "en" })}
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
                        <span>{isJustAdded ? "Added!" : "Add to Cart"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => handleBuyNow(product)}
                        className={`py-2 px-2.5 rounded-xl font-bold text-xs transition-colors flex items-center justify-center shadow-xs cursor-pointer ${
                          product.inStock
                            ? "bg-primary hover:bg-success-leaf text-white"
                            : "bg-neutral-200 text-neutral-400 cursor-not-allowed"
                        }`}
                      >
                        <span>Buy Now</span>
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
                Manage Profile & Delivery Address
              </h2>
              <p className="text-xs text-muted-olive mt-0.5">
                Update your personal information and default shipping address for faster 1-click checkout.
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
                  Full Name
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
                    Mobile Phone (1-to-1 Bound)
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
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="name@email.com (Add your email)"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  Default Shipping Address
                </label>
                <textarea
                  rows={3}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="House #, Road #, Area, District"
                  className="w-full px-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>

              <div className="pt-2 border-t border-border-warm/60">
                <label className="block text-xs font-bold text-primary mb-1">
                  Change Password (Leave blank to keep unchanged)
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
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">save</span>
                    <span>Save Profile Changes</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="space-y-4">
            <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
                <span>Account Security</span>
              </h3>
              <p className="text-xs text-muted-olive leading-relaxed">
                Your mobile number and email address are linked 1-to-1 for highest checkout security and fast delivery tracking.
              </p>
              <div className="p-3 bg-surface-subtle rounded-xl text-xs space-y-1">
                <div className="text-muted-olive text-[11px]">User ID:</div>
                <div className="font-mono font-bold text-primary truncate">{user?.id}</div>
              </div>
            </div>

            <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">support_agent</span>
                <span>Direct Helpline</span>
              </h3>
              <p className="text-xs text-muted-olive">
                Need help with your order or account?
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

