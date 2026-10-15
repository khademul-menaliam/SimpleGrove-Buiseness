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
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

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
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    if (user) {
      setEditName(user.name || "");
      setEditEmail(user.email || "");
      setEditPhone(user.phone || "");
      setEditAddress(user.defaultAddress || "");

      // Fetch customer orders
      const fetchOrders = async () => {
        setLoadingOrders(true);
        try {
          const res = await fetch(`/api/orders?userId=${encodeURIComponent(user.id)}&phone=${encodeURIComponent(user.phone || "")}`);
          const data = await res.json();
          if (data.success && Array.isArray(data.orders)) {
            setOrders(data.orders);
          }
        } catch {
          // Fallback gracefully
        } finally {
          setLoadingOrders(false);
        }
      };

      fetchOrders();
    }
  }, [user]);

  // Dynamic Password Strength Meter
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: "", color: "", width: "w-0" };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[a-zA-Z]/.test(pass) && /[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score: 1, label: "Weak (add letters & digits)", color: "bg-rose-500", text: "text-rose-600", width: "w-1/3" };
    if (score === 2 || score === 3) return { score: 2, label: "Medium", color: "bg-amber-500", text: "text-amber-600", width: "w-2/3" };
    return { score: 3, label: "Strong", color: "bg-emerald-600", text: "text-emerald-600", width: "w-full" };
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileMsg(null);

    // Validate password change if any password field is filled
    if (currentPassword.trim() || newPassword.trim() || confirmPassword.trim()) {
      if (isLockedOut) {
        setIsSavingProfile(false);
        setProfileMsg({
          text: "Password change is temporarily locked due to 3 failed attempts. Please try again later.",
          isError: true,
        });
        return;
      }

      if (!currentPassword.trim()) {
        setIsSavingProfile(false);
        setProfileMsg({
          text: "Please enter your current password to authorize this change.",
          isError: true,
        });
        return;
      }

      if (!newPassword.trim()) {
        setIsSavingProfile(false);
        setProfileMsg({
          text: "Please enter a new password.",
          isError: true,
        });
        return;
      }

      const hasMinLength = newPassword.length >= 6;
      const hasLetter = /[a-zA-Z]/.test(newPassword);
      const hasNumber = /[0-9]/.test(newPassword);

      if (!hasMinLength || !hasLetter || !hasNumber) {
        setIsSavingProfile(false);
        setProfileMsg({
          text: "New password must be strong: minimum 6 characters with both letters and numbers.",
          isError: true,
        });
        return;
      }

      if (newPassword !== confirmPassword) {
        setIsSavingProfile(false);
        setProfileMsg({
          text: "New password and confirmation password do not match.",
          isError: true,
        });
        return;
      }
    }

    const result = await updateProfile({
      name: editName,
      email: editEmail,
      phone: editPhone,
      defaultAddress: editAddress,
      currentPassword: currentPassword.trim() || undefined,
      newPassword: newPassword.trim() || undefined,
    });

    setIsSavingProfile(false);
    if (result.success) {
      setProfileMsg({ text: result.message || "Profile updated successfully!", isError: false });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setAttemptsLeft(3);
      setIsLockedOut(false);
    } else {
      if (result.isLocked) {
        setIsLockedOut(true);
        setAttemptsLeft(0);
      } else if (result.remainingAttempts !== undefined) {
        setAttemptsLeft(result.remainingAttempts);
      }
      setProfileMsg({ text: result.message || "Failed to update profile.", isError: true });
    }
  };

  // Filtered orders list
  const filteredOrders = orders.filter((order) => {
    if (orderStatusFilter === "all") return true;
    if (orderStatusFilter === "delivered") return order.orderStatus === "delivered";
    if (orderStatusFilter === "processing")
      return (
        order.orderStatus === "processing" ||
        order.orderStatus === "confirmed" ||
        order.orderStatus === "shipped" ||
        order.orderStatus === "pending"
      );
    if (orderStatusFilter === "cancelled") return order.orderStatus === "cancelled";
    return true;
  });

  // Orders statistics breakdown
  const totalOrdersCount = orders.length;
  const completedOrdersCount = orders.filter((o) => o.orderStatus === "delivered").length;
  const processingOrdersCount = orders.filter(
    (o) =>
      o.orderStatus === "processing" ||
      o.orderStatus === "confirmed" ||
      o.orderStatus === "shipped" ||
      o.orderStatus === "pending"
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

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      const matchProduct = products.find((p) => p.id === item.productId);
      if (matchProduct) {
        addItem(matchProduct, item.quantity);
      }
    });
    router.push("/cart");
  };

  const toggleOrderDetails = (id: string) => {
    setExpandedOrderId((prev) => (prev === id ? null : id));
  };

  const handleCopyOrderId = (orderNumber: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(orderNumber);
      setCopiedOrderId(orderNumber);
      setTimeout(() => setCopiedOrderId(null), 2000);
    }
  };

  const handleSelectStatusFilter = (filterKey: string) => {
    setOrderStatusFilter(filterKey);
    setActiveTab("orders");
  };

  // Helper initials
  const getUserInitials = (name?: string) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  if (!isMounted || isAuthLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-primary">Loading Account...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-primary">Redirecting...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* 1. Header Hero Card: Clean, Compact, Modern */}
      <div className="bg-gradient-to-r from-[#012D1D] via-[#0E3D28] to-[#1B4332] text-white rounded-2xl p-5 sm:p-7 shadow-md border border-emerald-900/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {/* User Initials Avatar */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/10 border border-white/20 text-bamboo-tan flex items-center justify-center font-bold text-lg sm:text-xl shadow-inner shrink-0">
              {getUserInitials(user?.name)}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-white">
                  {user?.name || "Customer Account"}
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-bamboo-tan/20 text-bamboo-tan border border-bamboo-tan/30 text-[10px] font-bold uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[12px]">verified</span>
                  <span>Verified</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/80">
                {user?.phone && (
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-bamboo-tan">call</span>
                    <span>{user.phone}</span>
                  </span>
                )}
                {user?.phone && user?.email && <span className="text-white/40">•</span>}
                {user?.email && (
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-bamboo-tan">mail</span>
                    <span>{user.email}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions Header */}
          <div className="flex items-center gap-2 self-end sm:self-center">
            <Link
              href="/shop"
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">storefront</span>
              <span>Shop</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 hover:text-white text-xs font-semibold border border-rose-400/25 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Interactive Order Status Filter Cards (Eliminates redundant cards + buttons) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {/* All Orders */}
        <button
          type="button"
          onClick={() => handleSelectStatusFilter("all")}
          className={`p-3 sm:p-4 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-3 ${
            activeTab === "orders" && orderStatusFilter === "all"
              ? "bg-primary text-white border-primary shadow-sm ring-2 ring-primary/20"
              : "bg-surface-card hover:bg-surface-subtle border-border-warm text-neutral-800"
          }`}
        >
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              activeTab === "orders" && orderStatusFilter === "all"
                ? "bg-white/15 text-white"
                : "bg-primary/10 text-primary"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">receipt_long</span>
          </div>
          <div className="min-w-0">
            <p
              className={`text-[11px] font-medium leading-none ${
                activeTab === "orders" && orderStatusFilter === "all" ? "text-white/80" : "text-muted-olive"
              }`}
            >
              All Orders
            </p>
            <p className="text-base sm:text-lg font-bold mt-1 leading-none">{totalOrdersCount}</p>
          </div>
        </button>

        {/* Processing / Active */}
        <button
          type="button"
          onClick={() => handleSelectStatusFilter("processing")}
          className={`p-3 sm:p-4 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-3 ${
            activeTab === "orders" && orderStatusFilter === "processing"
              ? "bg-amber-600 text-white border-amber-600 shadow-sm ring-2 ring-amber-400/30"
              : "bg-surface-card hover:bg-surface-subtle border-border-warm text-neutral-800"
          }`}
        >
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              activeTab === "orders" && orderStatusFilter === "processing"
                ? "bg-white/15 text-white"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">pending_actions</span>
          </div>
          <div className="min-w-0">
            <p
              className={`text-[11px] font-medium leading-none ${
                activeTab === "orders" && orderStatusFilter === "processing" ? "text-white/80" : "text-muted-olive"
              }`}
            >
              In Progress
            </p>
            <p className="text-base sm:text-lg font-bold mt-1 leading-none text-amber-700 dark:text-inherit">
              {processingOrdersCount}
            </p>
          </div>
        </button>

        {/* Delivered */}
        <button
          type="button"
          onClick={() => handleSelectStatusFilter("delivered")}
          className={`p-3 sm:p-4 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-3 ${
            activeTab === "orders" && orderStatusFilter === "delivered"
              ? "bg-emerald-700 text-white border-emerald-700 shadow-sm ring-2 ring-emerald-500/30"
              : "bg-surface-card hover:bg-surface-subtle border-border-warm text-neutral-800"
          }`}
        >
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              activeTab === "orders" && orderStatusFilter === "delivered"
                ? "bg-white/15 text-white"
                : "bg-emerald-100 text-emerald-700"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">task_alt</span>
          </div>
          <div className="min-w-0">
            <p
              className={`text-[11px] font-medium leading-none ${
                activeTab === "orders" && orderStatusFilter === "delivered" ? "text-white/80" : "text-muted-olive"
              }`}
            >
              Delivered
            </p>
            <p className="text-base sm:text-lg font-bold mt-1 leading-none text-emerald-700 dark:text-inherit">
              {completedOrdersCount}
            </p>
          </div>
        </button>

        {/* Cancelled */}
        <button
          type="button"
          onClick={() => handleSelectStatusFilter("cancelled")}
          className={`p-3 sm:p-4 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-3 ${
            activeTab === "orders" && orderStatusFilter === "cancelled"
              ? "bg-rose-600 text-white border-rose-600 shadow-sm ring-2 ring-rose-400/30"
              : "bg-surface-card hover:bg-surface-subtle border-border-warm text-neutral-800"
          }`}
        >
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              activeTab === "orders" && orderStatusFilter === "cancelled"
                ? "bg-white/15 text-white"
                : "bg-rose-100 text-rose-700"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">cancel</span>
          </div>
          <div className="min-w-0">
            <p
              className={`text-[11px] font-medium leading-none ${
                activeTab === "orders" && orderStatusFilter === "cancelled" ? "text-white/80" : "text-muted-olive"
              }`}
            >
              Cancelled
            </p>
            <p className="text-base sm:text-lg font-bold mt-1 leading-none text-rose-700 dark:text-inherit">
              {cancelledOrdersCount}
            </p>
          </div>
        </button>
      </div>

      {/* 3. Clean Modern Navigation Tabs */}
      <div className="bg-surface-card rounded-2xl p-1.5 border border-border-warm shadow-xs flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "orders"
              ? "bg-primary text-white shadow-xs"
              : "text-neutral-600 hover:text-neutral-900 hover:bg-surface-subtle"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
          <span>My Orders ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("wishlist")}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "wishlist"
              ? "bg-primary text-white shadow-xs"
              : "text-neutral-600 hover:text-neutral-900 hover:bg-surface-subtle"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">favorite</span>
          <span>Saved Wishlist ({wishlist.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "profile"
              ? "bg-primary text-white shadow-xs"
              : "text-neutral-600 hover:text-neutral-900 hover:bg-surface-subtle"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span>Profile & Address</span>
        </button>
      </div>

      {/* 4. Tab 1: Orders Content */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {/* Active Filter Header */}
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-semibold text-neutral-600">
              {orderStatusFilter === "all"
                ? `All Orders (${orders.length})`
                : orderStatusFilter === "processing"
                ? `In Progress Orders (${processingOrdersCount})`
                : orderStatusFilter === "delivered"
                ? `Delivered Orders (${completedOrdersCount})`
                : `Cancelled Orders (${cancelledOrdersCount})`}
            </p>
            {orderStatusFilter !== "all" && (
              <button
                type="button"
                onClick={() => setOrderStatusFilter("all")}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Show All</span>
                <span className="material-symbols-outlined text-[14px]">refresh</span>
              </button>
            )}
          </div>

          {loadingOrders ? (
            <div className="bg-surface-card rounded-2xl p-12 text-center border border-border-warm shadow-xs">
              <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs text-muted-olive font-medium">Loading your orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-surface-card rounded-2xl p-10 sm:p-14 text-center border border-border-warm shadow-xs flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-surface-subtle flex items-center justify-center text-muted-olive">
                <span className="material-symbols-outlined text-[32px]">inventory_2</span>
              </div>
              <h3 className="font-bold text-base text-neutral-800">
                {orderStatusFilter === "all"
                  ? "No Orders Placed Yet"
                  : `No ${orderStatusFilter} orders found`}
              </h3>
              <p className="text-xs text-muted-olive max-w-sm">
                Explore our catalog for premium baby feeding and hydration essentials.
              </p>
              <Link
                href="/shop"
                className="mt-2 px-5 py-2.5 bg-primary hover:bg-forest-deep text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">shopping_cart</span>
                <span>Start Shopping</span>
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
                        cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
                        icon: "check_circle",
                      }
                    : order.orderStatus === "cancelled"
                    ? {
                        label: "Cancelled",
                        cls: "bg-rose-50 text-rose-700 border-rose-200",
                        icon: "cancel",
                      }
                    : {
                        label: "In Progress",
                        cls: "bg-amber-50 text-amber-700 border-amber-200",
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
                    className="bg-surface-card rounded-2xl border border-border-warm shadow-xs hover:border-primary/20 transition-all overflow-hidden"
                  >
                    {/* Order Top Bar */}
                    <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-surface-subtle/40 border-b border-border-warm/60">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Order Number + Copy */}
                        <button
                          type="button"
                          onClick={() => handleCopyOrderId(order.orderNumber)}
                          title="Click to copy order #"
                          className="flex items-center gap-1 font-mono font-bold text-primary text-xs sm:text-sm bg-surface-card px-2.5 py-1 rounded-lg border border-border-warm hover:bg-surface-subtle transition-colors cursor-pointer"
                        >
                          <span>{order.orderNumber}</span>
                          <span className="material-symbols-outlined text-[14px] text-muted-olive">
                            {copiedOrderId === order.orderNumber ? "check" : "content_copy"}
                          </span>
                        </button>

                        {/* Status Badge */}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${statusBadge.cls}`}
                        >
                          <span className="material-symbols-outlined text-[13px]">{statusBadge.icon}</span>
                          <span>{statusBadge.label}</span>
                        </span>

                        {/* Payment Pill */}
                        <span className="px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 text-[10px] font-semibold">
                          {paymentLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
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

                    {/* Order Items Preview */}
                    <div className="p-4 sm:p-5 divide-y divide-border-warm/40">
                      {order.items.map((item) => (
                        <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-warm shrink-0 border border-border-warm">
                              <Image
                                src={item.productImage || "/brand/SimpleGrove.png"}
                                alt={item.productName}
                                fill
                                className="object-cover"
                                sizes="48px"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-neutral-900 truncate">
                                {item.productName}
                              </p>
                              <p className="text-xs text-muted-olive">
                                Qty: <span className="font-bold text-neutral-800">{item.quantity}</span> ×{" "}
                                {formatPrice(item.price, { locale: "en" })}
                              </p>
                            </div>
                          </div>
                          <span className="font-bold text-xs sm:text-sm text-primary shrink-0">
                            {formatPrice(item.total, { locale: "en" })}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Accordion Details (Shipping & Pricing Breakdown) */}
                    {isExpanded && (
                      <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-border-warm/60 bg-surface-subtle/30 text-xs sm:text-sm animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {/* Shipping Info Card */}
                          <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm space-y-1">
                            <span className="text-xs font-bold text-primary flex items-center gap-1 mb-1.5">
                              <span className="material-symbols-outlined text-[16px] text-wood-brown">local_shipping</span>
                              <span>Delivery Information</span>
                            </span>
                            <p className="font-semibold text-neutral-800">{order.customer.fullName}</p>
                            <p className="text-neutral-600">{order.customer.phone}</p>
                            <p className="text-neutral-600 leading-relaxed">{order.customer.fullAddress}</p>
                            {order.customer.specialNotes && (
                              <p className="text-[11px] text-wood-brown bg-wood-brown/5 p-2 rounded-lg mt-1">
                                <strong>Note: </strong>
                                {order.customer.specialNotes}
                              </p>
                            )}
                          </div>

                          {/* Pricing Summary Card */}
                          <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm space-y-1.5">
                            <span className="text-xs font-bold text-primary flex items-center gap-1 mb-1.5">
                              <span className="material-symbols-outlined text-[16px] text-wood-brown">receipt</span>
                              <span>Payment Summary</span>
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
                              <span>Delivery Fee:</span>
                              <span className="font-semibold">
                                {order.deliveryFee === 0 ? "Free" : formatPrice(order.deliveryFee, { locale: "en" })}
                              </span>
                            </div>
                            <div className="flex justify-between text-xs sm:text-sm pt-2 border-t border-border-warm font-bold text-primary">
                              <span>Total Amount:</span>
                              <span>{formatPrice(order.totalAmount, { locale: "en" })}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Order Action Footer */}
                    <div className="px-4 sm:px-5 py-3 bg-surface-subtle/50 border-t border-border-warm flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleOrderDetails(order.id)}
                        className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isExpanded ? "Hide Details" : "View Order Details"}</span>
                        <span
                          className={`material-symbols-outlined text-[16px] transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        >
                          expand_more
                        </span>
                      </button>

                      <div className="flex items-center gap-2">
                        {/* Buy Again Button */}
                        <button
                          type="button"
                          onClick={() => handleReorder(order)}
                          className="px-3 py-1.5 rounded-lg bg-primary hover:bg-forest-deep text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">replay</span>
                          <span>Buy Again</span>
                        </button>

                        {/* WhatsApp Support Link */}
                        <a
                          href={`${siteConfig.whatsappUrl}?text=${encodeURIComponent(
                            `Hello, I need help with my Order #${order.orderNumber}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-surface-card hover:bg-surface-subtle text-neutral-700 hover:text-emerald-700 border border-border-warm text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[14px] text-emerald-600">chat</span>
                          <span>Need Help?</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. Tab 2: Wishlist Content */}
      {activeTab === "wishlist" && (
        <div className="space-y-4">
          {wishlistProducts.length === 0 ? (
            <div className="bg-surface-card rounded-2xl p-10 sm:p-14 text-center border border-border-warm shadow-xs flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[32px]">favorite_border</span>
              </div>
              <h3 className="font-bold text-base text-neutral-800">Your Wishlist is Empty</h3>
              <p className="text-xs text-muted-olive max-w-sm">
                Save your favorite baby feeding essentials and hydration products here for quick access later.
              </p>
              <Link
                href="/shop"
                className="mt-2 px-5 py-2.5 bg-primary hover:bg-forest-deep text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-2"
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
                      className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/90 text-rose-600 hover:bg-rose-50 border border-border-warm flex items-center justify-center transition-colors z-10 shadow-xs cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>

                    <div className="flex items-start gap-3">
                      <div className="relative w-18 h-18 rounded-xl overflow-hidden bg-surface-warm shrink-0 border border-border-warm">
                        <Image
                          src={product.images[0]?.url || "/brand/SimpleGrove.png"}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                          sizes="72px"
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

      {/* 6. Tab 3: Profile & Delivery Address Settings */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-surface-card rounded-2xl p-5 sm:p-7 border border-border-warm shadow-xs space-y-5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-primary">
                Personal Information & Address
              </h2>
              <p className="text-xs text-muted-olive mt-0.5">
                Your default information is automatically pre-filled at checkout for faster 1-click orders.
              </p>
            </div>

            {profileMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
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
                <label className="block text-xs font-bold text-neutral-800 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="name@email.com"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1">
                  Default Delivery Address
                </label>
                <textarea
                  rows={3}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="House #, Road #, Area, District"
                  className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>

              {/* Strong Password Change Section */}
              <div className="pt-4 border-t border-border-warm/60 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-primary">lock_reset</span>
                    <span>Security & Password</span>
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                      isLockedOut || attemptsLeft <= 1
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-surface-subtle text-neutral-700 border-border-warm"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[13px]">shield</span>
                    <span>
                      {isLockedOut ? "Temporarily Locked" : `${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} allowed`}
                    </span>
                  </span>
                </div>

                {isLockedOut && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0 text-rose-600">lock_clock</span>
                    <span>
                      Password change is locked for 5 minutes due to 3 incorrect attempts.
                    </span>
                  </div>
                )}

                {/* 1. Current / Old Password */}
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      disabled={isLockedOut}
                      placeholder="Enter current password to authorize change"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-800 cursor-pointer"
                      title={showCurrentPassword ? "Hide password" : "Show password"}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showCurrentPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 2. New Password + Strength Meter */}
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    New Password (min. 6 characters with letters & numbers)
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      disabled={isLockedOut}
                      placeholder="Enter strong new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-800 cursor-pointer"
                      title={showNewPassword ? "Hide password" : "Show password"}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showNewPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>

                  {/* Dynamic Strength Progress Bar */}
                  {newPassword.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <div className="h-1.5 w-full bg-neutral-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${getPasswordStrength(newPassword).color} ${
                            getPasswordStrength(newPassword).width
                          }`}
                        />
                      </div>
                      <p className={`text-[11px] font-semibold ${getPasswordStrength(newPassword).text}`}>
                        Strength: {getPasswordStrength(newPassword).label}
                      </p>
                    </div>
                  )}
                </div>

                {/* 3. Confirm New Password */}
                {newPassword.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        disabled={isLockedOut}
                        placeholder="Re-type new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={`w-full pl-3.5 pr-10 py-2.5 bg-surface-subtle rounded-xl border text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 ${
                          confirmPassword && confirmPassword !== newPassword
                            ? "border-rose-400 focus:ring-rose-200"
                            : confirmPassword && confirmPassword === newPassword
                            ? "border-emerald-400 focus:ring-emerald-200"
                            : "border-border-warm focus:ring-primary/20"
                        } disabled:opacity-50`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-800 cursor-pointer"
                        title={showConfirmPassword ? "Hide password" : "Show password"}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {showConfirmPassword ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                    {confirmPassword && confirmPassword !== newPassword && (
                      <p className="text-[11px] text-rose-600 font-semibold mt-1">
                        Passwords do not match.
                      </p>
                    )}
                    {confirmPassword && confirmPassword === newPassword && (
                      <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        <span>Passwords match!</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-forest-deep text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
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

          {/* Quick Help & Clean Account Protection panel (No raw UUID displayed) */}
          <div className="space-y-4">
            <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">support_agent</span>
                <span>Direct Support</span>
              </h3>
              <p className="text-xs text-muted-olive leading-relaxed">
                Need urgent assistance with an active order or delivery inquiry?
              </p>
              <div className="space-y-2 pt-1">
                <a
                  href={`tel:${siteConfig.hotline}`}
                  className="w-full py-2.5 px-3 rounded-xl bg-primary hover:bg-forest-deep text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  <span>{siteConfig.hotline}</span>
                </a>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span>
                  <span>WhatsApp Chat</span>
                </a>
              </div>
            </div>

            <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">security</span>
                <span>Account Protection</span>
              </h3>
              <p className="text-xs text-muted-olive leading-relaxed">
                Your account is protected and tied to your registered phone number.
              </p>
              <div className="p-3 bg-surface-subtle rounded-xl text-xs space-y-2 border border-border-warm/60">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600">Member Status:</span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 text-[11px] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px]">verified</span>
                    <span>Active Member</span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600">Login Phone:</span>
                  <span className="font-bold text-primary">{user?.phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600">Security:</span>
                  <span className="font-medium text-emerald-700 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">lock</span>
                    <span>3-Attempt Protected</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


