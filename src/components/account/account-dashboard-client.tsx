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
import { Product } from "@/types/product";
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  User,
  ShieldCheck,
  Headphones,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  Copy,
  Check,
  RotateCcw,
  MessageSquare,
  Store,
  LogOut,
  Phone,
  Mail,
  MapPin,
  Eye,
  EyeOff,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  RefreshCw,
  Receipt,
  ShoppingCart,
  Sparkles,
} from "lucide-react";

type DashboardTab = "overview" | "orders" | "wishlist" | "profile" | "security" | "support";

export function AccountDashboardClient() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const { wishlist, toggleWishlist, addItem, itemCount, setIsCartOpen } = useCart();
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal, logout, updateProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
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

  // Profile form states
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
  const [securityMsg, setSecurityMsg] = useState<{ text: string; isError: boolean } | null>(null);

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
          const res = await fetch(
            `/api/orders?userId=${encodeURIComponent(user.id)}&phone=${encodeURIComponent(user.phone || "")}`
          );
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

  // Password Strength Meter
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

  // Handle Profile Update
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileMsg(null);

    const result = await updateProfile({
      name: editName,
      email: editEmail,
      phone: editPhone,
      defaultAddress: editAddress,
    });

    setIsSavingProfile(false);
    if (result.success) {
      setProfileMsg({ text: result.message || "Profile details updated successfully!", isError: false });
    } else {
      setProfileMsg({ text: result.message || "Failed to update profile.", isError: true });
    }
  };

  // Handle Password Change
  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityMsg(null);

    if (isLockedOut) {
      setSecurityMsg({
        text: "Password change is temporarily locked due to failed attempts. Please try again later.",
        isError: true,
      });
      return;
    }

    if (!currentPassword.trim()) {
      setSecurityMsg({ text: "Please enter your current password.", isError: true });
      return;
    }

    if (!newPassword.trim()) {
      setSecurityMsg({ text: "Please enter a new password.", isError: true });
      return;
    }

    if (newPassword.length < 6 || !/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setSecurityMsg({
        text: "New password must be at least 6 characters long and contain both letters and numbers.",
        isError: true,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityMsg({ text: "New password and confirmation password do not match.", isError: true });
      return;
    }

    setIsSavingProfile(true);
    const result = await updateProfile({
      name: user?.name,
      currentPassword: currentPassword.trim(),
      newPassword: newPassword.trim(),
    });
    setIsSavingProfile(false);

    if (result.success) {
      setSecurityMsg({ text: "Password changed successfully!", isError: false });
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
      setSecurityMsg({ text: result.message || "Failed to update password.", isError: true });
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

  // Orders statistics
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
  const totalSpent = orders
    .filter((o) => o.orderStatus !== "cancelled")
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  // Active / Latest order for tracker
  const activeOrder = orders.find(
    (o) =>
      o.orderStatus === "processing" ||
      o.orderStatus === "confirmed" ||
      o.orderStatus === "shipped" ||
      o.orderStatus === "pending"
  ) || orders[0];

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const handleAddToCart = (product: Product) => {
    addItem(product, 1);
    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId(null), 1800);
  };

  const handleBuyNow = (product: Product) => {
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

  // Helper initials
  const getUserInitials = (name?: string) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  if (!isMounted || isAuthLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#faf8f5]">
        <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-primary">Loading Account Dashboard...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#faf8f5]">
        <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-primary">Redirecting...</p>
      </div>
    );
  }

  // Sidebar Menu Items
  const navItems: { id: DashboardTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
    { id: "orders", label: "My Orders & Tracking", icon: ShoppingBag, badge: totalOrdersCount },
    { id: "wishlist", label: "Saved Wishlist", icon: Heart, badge: wishlist.length },
    { id: "profile", label: "Personal Info & Address", icon: User },
    { id: "security", label: "Password & Security", icon: ShieldCheck },
    { id: "support", label: "Help & Customer Care", icon: Headphones },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col">
      {/* ========================================================= */}
      {/* DEDICATED DASHBOARD TOP APP BAR (Replaces public navbar) */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 bg-surface-card border-b border-border-warm shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo & Portal Badge */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="font-serif font-black text-xl tracking-tight text-neutral-900 group-hover:text-primary transition-colors">
                Simple<span className="text-primary font-normal">Grove</span>
              </span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold border border-primary/20">
              <Sparkles className="w-3 h-3 text-bamboo-tan" />
              <span>Customer Portal</span>
            </span>
          </div>

          {/* Top Right Quick Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-neutral-200 text-xs font-bold text-neutral-800 transition-all"
            >
              <Store className="w-3.5 h-3.5 text-neutral-600" />
              <span>Back to Store</span>
            </Link>

            {/* Cart shortcut */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-xl bg-surface-subtle hover:bg-neutral-200 text-neutral-700 transition-all cursor-pointer"
              title="View Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-white text-[9px] font-black flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Sign Out Shortcut */}
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-500" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Top Mobile Tab Bar */}
        <div className="lg:hidden mb-6 bg-surface-card rounded-2xl p-2 border border-border-warm shadow-xs overflow-x-auto scrollbar-none flex items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-primary text-white shadow-sm font-bold"
                    : "text-neutral-600 hover:text-neutral-900 hover:bg-surface-subtle"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-bamboo-tan" : "text-neutral-500"}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Dashboard Grid: Left Sidebar + Right Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ========================================================= */}
          {/* LEFT SIDEBAR (Desktop Sticky Menu & Profile Card) */}
          {/* ========================================================= */}
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 space-y-5 sticky top-24">
            {/* User Profile Mini Card */}
            <div className="bg-gradient-to-br from-[#0c1222] via-[#0f172a] to-[#1e293b] text-white rounded-2xl p-5 border border-slate-800 shadow-md">
              <div className="flex items-center gap-3.5">
                <div className="w-13 h-13 rounded-2xl bg-white/10 border border-white/20 text-bamboo-tan flex items-center justify-center font-bold text-lg shadow-inner shrink-0">
                  {getUserInitials(user?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm text-white truncate">{user?.name || "Customer"}</h3>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px] font-bold shrink-0">
                      Active
                    </span>
                  </div>
                  <p className="text-xs text-white/70 truncate">{user?.email || user?.phone || "Customer Account"}</p>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-white/10 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="bg-white/5 rounded-xl p-2">
                  <div className="font-extrabold text-white text-sm">{totalOrdersCount}</div>
                  <div className="text-[10px] text-white/60 uppercase tracking-wider font-semibold">Orders</div>
                </div>
                <div className="bg-white/5 rounded-xl p-2">
                  <div className="font-extrabold text-bamboo-tan text-sm">{wishlist.length}</div>
                  <div className="text-[10px] text-white/60 uppercase tracking-wider font-semibold">Wishlist</div>
                </div>
              </div>
            </div>

            {/* Navigation Menu Links */}
            <nav className="bg-surface-card rounded-2xl p-3 border border-border-warm shadow-xs space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-primary text-white shadow-sm font-bold"
                        : "text-neutral-700 hover:text-neutral-900 hover:bg-surface-subtle"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? "text-bamboo-tan" : "text-neutral-500"}`} />
                      <span>{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.badge !== undefined && item.badge > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      <ChevronRight className={`w-3.5 h-3.5 ${isActive ? "text-white/60" : "text-neutral-400"}`} />
                    </div>
                  </button>
                );
              })}

              <div className="pt-3 mt-3 border-t border-border-warm space-y-1">
                <Link
                  href="/shop"
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-surface-subtle transition-all"
                >
                  <Store className="w-4 h-4 text-neutral-500" />
                  <span>Continue Shopping</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </nav>

            {/* Need Help Card */}
            <div className="bg-primary/5 rounded-2xl p-4 border border-primary/15 flex items-start gap-3">
              <Headphones className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="text-xs">
                <h4 className="font-bold text-neutral-900">Need Immediate Help?</h4>
                <p className="text-neutral-600 mt-0.5 text-[11px]">Chat with our support desk anytime for order tracking or returns.</p>
                <button
                  type="button"
                  onClick={() => setActiveTab("support")}
                  className="mt-2 text-primary font-bold text-[11px] inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  Contact Support <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </aside>

          {/* ========================================================= */}
          {/* RIGHT MAIN CONTENT AREA */}
          {/* ========================================================= */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">

            {/* ------------------------------------------------------------- */}
            {/* TAB 1: OVERVIEW */}
            {/* ------------------------------------------------------------- */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Welcome Header */}
                <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-neutral-900">
                      Welcome back, {user?.name ? user.name.split(" ")[0] : "there"}!
                    </h2>
                    <p className="text-xs text-neutral-500 mt-1">
                      Here is what is happening with your orders, saved items, and account activity today.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 text-bamboo-tan" />
                      <span>View Orders</span>
                    </button>
                  </div>
                </div>

                {/* Key Metrics 4-Card Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div
                    onClick={() => {
                      setOrderStatusFilter("all");
                      setActiveTab("orders");
                    }}
                    className="bg-surface-card p-4 rounded-2xl border border-border-warm shadow-xs hover:border-primary/40 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Total Orders</span>
                      <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 text-2xl font-black text-neutral-900">{totalOrdersCount}</div>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Lifetime purchases</p>
                  </div>

                  <div
                    onClick={() => {
                      setOrderStatusFilter("processing");
                      setActiveTab("orders");
                    }}
                    className="bg-surface-card p-4 rounded-2xl border border-border-warm shadow-xs hover:border-amber-400/50 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">In Progress</span>
                      <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Truck className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 text-2xl font-black text-amber-600">{processingOrdersCount}</div>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Being prepared & shipped</p>
                  </div>

                  <div
                    onClick={() => {
                      setOrderStatusFilter("delivered");
                      setActiveTab("orders");
                    }}
                    className="bg-surface-card p-4 rounded-2xl border border-border-warm shadow-xs hover:border-emerald-400/50 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Delivered</span>
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 text-2xl font-black text-emerald-600">{completedOrdersCount}</div>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Successfully received</p>
                  </div>

                  <div className="bg-surface-card p-4 rounded-2xl border border-border-warm shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Total Spent</span>
                      <div className="w-8 h-8 rounded-xl bg-bamboo-tan/20 text-neutral-900 flex items-center justify-center">
                        <Receipt className="w-4 h-4 text-primary" />
                      </div>
                    </div>
                    <div className="mt-3 text-xl font-black text-neutral-900 truncate">{formatPrice(totalSpent)}</div>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Net fulfilled orders</p>
                  </div>
                </div>

                {/* Active Shipment Tracker Card */}
                {activeOrder ? (
                  <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                          <Truck className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-neutral-900">
                            {activeOrder.orderStatus === "delivered" ? "Latest Delivered Order" : "Active Shipment Tracking"}
                          </h3>
                          <p className="text-xs text-neutral-500">Order #{activeOrder.orderNumber}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setExpandedOrderId(activeOrder.id);
                          setActiveTab("orders");
                        }}
                        className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        Full Details <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Step Progress Bar */}
                    <div className="pt-2 pb-1">
                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        {[
                          { key: "pending", label: "Order Placed" },
                          { key: "confirmed", label: "Confirmed" },
                          { key: "shipped", label: "Shipped" },
                          { key: "delivered", label: "Delivered" },
                        ].map((step, idx) => {
                          const statusOrder = ["pending", "confirmed", "shipped", "delivered"];
                          const currentIdx = statusOrder.indexOf(activeOrder.orderStatus);
                          const isDone = currentIdx >= idx;
                          const isCurrent = currentIdx === idx;

                          return (
                            <div key={step.key} className="space-y-2">
                              <div className="relative flex items-center justify-center">
                                <div
                                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs z-10 transition-all ${
                                    isDone
                                      ? "bg-primary text-white shadow-xs"
                                      : "bg-surface-subtle text-neutral-400 border border-border-warm"
                                  }`}
                                >
                                  {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                                </div>
                              </div>
                              <span
                                className={`text-[10px] font-semibold block ${
                                  isCurrent ? "text-primary font-bold" : isDone ? "text-neutral-800" : "text-neutral-400"
                                }`}
                              >
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-surface-subtle rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-neutral-500 shrink-0" />
                        <span className="text-neutral-600 truncate max-w-sm">
                          {activeOrder.customer?.fullAddress || "Delivery address verified"}
                        </span>
                      </div>
                      <div className="font-bold text-neutral-900">{formatPrice(activeOrder.totalAmount)}</div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-surface-card rounded-2xl p-8 border border-border-warm text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-base text-neutral-900">No Orders Placed Yet</h3>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                      Explore our collection of authentic products and place your first order.
                    </p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-sm transition-all"
                    >
                      <Store className="w-4 h-4" />
                      <span>Start Shopping</span>
                    </Link>
                  </div>
                )}

                {/* Quick Navigation Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setActiveTab("wishlist")}
                    className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs hover:border-primary/40 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
                        <Heart className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-neutral-900">Saved Wishlist</h4>
                        <p className="text-xs text-neutral-500">{wishlist.length} products saved for later</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  </div>

                  <div
                    onClick={() => setActiveTab("profile")}
                    className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs hover:border-primary/40 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-neutral-900">Default Shipping Address</h4>
                        <p className="text-xs text-neutral-500 truncate max-w-[180px]">
                          {user?.defaultAddress ? "Saved & verified" : "Set your delivery address"}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  </div>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* TAB 2: ORDERS & TRACKING */}
            {/* ------------------------------------------------------------- */}
            {activeTab === "orders" && (
              <div className="space-y-6">
                {/* Orders Header + Status Filters */}
                <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-black text-neutral-900">My Orders & Shipment Tracking</h2>
                      <p className="text-xs text-neutral-500">Track current parcels, view invoices, or re-order past items.</p>
                    </div>

                    <span className="text-xs font-bold text-neutral-500 bg-surface-subtle px-3 py-1 rounded-full border border-border-warm self-start sm:self-auto">
                      Total: {filteredOrders.length} {filteredOrders.length === 1 ? "Order" : "Orders"}
                    </span>
                  </div>

                  {/* Filter Pill Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border-warm">
                    {[
                      { key: "all", label: `All Orders (${totalOrdersCount})` },
                      { key: "processing", label: `In Progress (${processingOrdersCount})` },
                      { key: "delivered", label: `Delivered (${completedOrdersCount})` },
                      { key: "cancelled", label: `Cancelled (${cancelledOrdersCount})` },
                    ].map((filter) => (
                      <button
                        key={filter.key}
                        type="button"
                        onClick={() => setOrderStatusFilter(filter.key)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          orderStatusFilter === filter.key
                            ? "bg-primary text-white shadow-xs font-bold"
                            : "bg-surface-subtle text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60"
                        }`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Orders List */}
                {loadingOrders ? (
                  <div className="bg-surface-card rounded-2xl p-10 text-center border border-border-warm">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-xs font-semibold text-neutral-600">Loading your orders...</p>
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="bg-surface-card rounded-2xl p-12 text-center border border-border-warm space-y-3">
                    <Package className="w-10 h-10 text-neutral-400 mx-auto" />
                    <h3 className="font-bold text-neutral-900 text-sm">No Orders Found</h3>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                      {orderStatusFilter === "all"
                        ? "You have not placed any orders yet."
                        : `You have no ${orderStatusFilter} orders.`}
                    </p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-sm transition-all"
                    >
                      <Store className="w-4 h-4" />
                      <span>Browse Products</span>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((order) => {
                      const isExpanded = expandedOrderId === order.id;

                      const getStatusBadge = (status: string) => {
                        switch (status) {
                          case "delivered":
                            return (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Delivered
                              </span>
                            );
                          case "cancelled":
                            return (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                                <XCircle className="w-3.5 h-3.5" />
                                Cancelled
                              </span>
                            );
                          default:
                            return (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
                                <Clock className="w-3.5 h-3.5" />
                                Processing
                              </span>
                            );
                        }
                      };

                      return (
                        <div
                          key={order.id}
                          className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden transition-all"
                        >
                          {/* Order Header Summary Row */}
                          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-subtle/50 border-b border-border-warm">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-extrabold text-sm text-neutral-900">
                                  Order #{order.orderNumber}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyOrderId(order.orderNumber)}
                                  className="text-neutral-400 hover:text-primary transition-colors p-1"
                                  title="Copy Order Number"
                                >
                                  {copiedOrderId === order.orderNumber ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                {getStatusBadge(order.orderStatus)}
                              </div>
                              <p className="text-xs text-neutral-500">
                                Placed on {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <div className="text-xs text-neutral-400 font-semibold">Total Amount</div>
                                <div className="font-extrabold text-base text-neutral-900">{formatPrice(order.totalAmount)}</div>
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleOrderDetails(order.id)}
                                className="px-3 py-1.5 rounded-xl border border-border-warm bg-surface-card hover:bg-surface-subtle text-xs font-bold text-neutral-700 transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <span>{isExpanded ? "Hide Details" : "View Details"}</span>
                                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                              </button>
                            </div>
                          </div>

                          {/* Items Preview List */}
                          <div className="p-5 space-y-4">
                            <div className="divide-y divide-border-warm">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-12 h-12 rounded-xl bg-surface-subtle border border-border-warm overflow-hidden shrink-0 relative">
                                      {item.productImage ? (
                                        <Image
                                          src={item.productImage}
                                          alt={item.productName}
                                          fill
                                          className="object-cover"
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-neutral-400">
                                          <Package className="w-5 h-5" />
                                        </div>
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <h4 className="font-bold text-xs text-neutral-900 truncate">{item.productName}</h4>
                                      <p className="text-[11px] text-neutral-500">
                                        Qty: {item.quantity} × {formatPrice(item.price)}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="text-right font-extrabold text-xs text-neutral-900 shrink-0">
                                    {formatPrice(item.price * item.quantity)}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Actions Bar */}
                            <div className="pt-3 border-t border-border-warm flex flex-wrap items-center justify-between gap-3">
                              <div className="text-xs text-neutral-500 flex items-center gap-1.5">
                                <Truck className="w-4 h-4 text-neutral-400" />
                                <span>Delivery: {order.customer?.deliveryArea === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"}</span>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleReorder(order)}
                                  className="px-3.5 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Reorder Items</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Expanded Full Details / Invoice Section */}
                          {isExpanded && (
                            <div className="p-5 bg-surface-subtle/80 border-t border-border-warm space-y-4 text-xs">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <h5 className="font-bold text-neutral-900 text-xs uppercase tracking-wider">
                                    Shipping Details
                                  </h5>
                                  <p className="text-neutral-700 font-semibold">{order.customer?.fullName}</p>
                                  <p className="text-neutral-600">{order.customer?.phone}</p>
                                  <p className="text-neutral-600">{order.customer?.fullAddress}</p>
                                  {order.customer?.city && (
                                    <p className="text-neutral-600">{order.customer.city}</p>
                                  )}
                                </div>

                                <div className="space-y-1 sm:text-right">
                                  <h5 className="font-bold text-neutral-900 text-xs uppercase tracking-wider">
                                    Payment Breakdown
                                  </h5>
                                  <div className="flex justify-between sm:justify-end gap-4 text-neutral-600">
                                    <span>Subtotal:</span>
                                    <span>{formatPrice(order.subtotal || order.totalAmount - (order.deliveryFee || 0))}</span>
                                  </div>
                                  <div className="flex justify-between sm:justify-end gap-4 text-neutral-600">
                                    <span>Delivery Fee:</span>
                                    <span>{formatPrice(order.deliveryFee || 0)}</span>
                                  </div>
                                  <div className="flex justify-between sm:justify-end gap-4 font-black text-neutral-900 text-sm pt-1 border-t border-border-warm">
                                    <span>Total Amount:</span>
                                    <span>{formatPrice(order.totalAmount)}</span>
                                  </div>
                                  <p className="text-[10px] text-neutral-500 uppercase tracking-wider font-semibold mt-1">
                                    Payment Method: {order.paymentMethod === "cash_on_delivery" ? "Cash on Delivery" : order.paymentMethod.toUpperCase()}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* TAB 3: SAVED WISHLIST */}
            {/* ------------------------------------------------------------- */}
            {activeTab === "wishlist" && (
              <div className="space-y-6">
                <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-neutral-900">Saved Wishlist</h2>
                    <p className="text-xs text-neutral-500">Products you have marked to purchase or track.</p>
                  </div>
                  <span className="text-xs font-bold text-neutral-500 bg-surface-subtle px-3 py-1 rounded-full border border-border-warm self-start sm:self-auto">
                    {wishlistProducts.length} Saved {wishlistProducts.length === 1 ? "Item" : "Items"}
                  </span>
                </div>

                {wishlistProducts.length === 0 ? (
                  <div className="bg-surface-card rounded-2xl p-12 text-center border border-border-warm space-y-3">
                    <Heart className="w-10 h-10 text-neutral-400 mx-auto" />
                    <h3 className="font-bold text-neutral-900 text-sm">Your Wishlist is Empty</h3>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                      Save your favorite items here while exploring the store so you can easily purchase them later.
                    </p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-sm transition-all"
                    >
                      <Store className="w-4 h-4" />
                      <span>Explore Catalog</span>
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {wishlistProducts.map((product) => {
                      const displayPrice = product.salePrice ?? product.regularPrice ?? 0;
                      const hasDiscount = product.regularPrice && product.salePrice && product.regularPrice > product.salePrice;
                      const primaryImage = product.images?.[0]?.url || "";

                      return (
                        <div
                          key={product.id}
                          className="bg-surface-card rounded-2xl border border-border-warm overflow-hidden shadow-xs hover:border-primary/40 transition-all flex flex-col"
                        >
                          <div className="relative aspect-square w-full bg-surface-subtle">
                            {primaryImage ? (
                              <Image
                                src={primaryImage}
                                alt={product.name}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-400">
                                <Package className="w-8 h-8" />
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product.id)}
                              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 shadow-sm text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-all cursor-pointer"
                              title="Remove from Wishlist"
                            >
                              <Heart className="w-4 h-4 fill-current" />
                            </button>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                            <div>
                              <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                                {product.categoryName || product.categorySlug || "Product"}
                              </span>
                              <h4 className="font-bold text-xs text-neutral-900 line-clamp-1 mt-0.5">
                                {product.name}
                              </h4>
                              <div className="mt-1 flex items-baseline gap-2">
                                <span className="font-black text-sm text-neutral-900">{formatPrice(displayPrice)}</span>
                                {hasDiscount && product.regularPrice && (
                                  <span className="text-xs text-neutral-400 line-through">
                                    {formatPrice(product.regularPrice)}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t border-border-warm">
                              <button
                                type="button"
                                onClick={() => handleAddToCart(product)}
                                className="flex-1 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                              >
                                {addedProductId === product.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Added!</span>
                                  </>
                                ) : (
                                  <>
                                    <ShoppingCart className="w-3.5 h-3.5" />
                                    <span>Add to Cart</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleBuyNow(product)}
                                className="px-3 py-2 rounded-xl bg-surface-subtle hover:bg-neutral-200 text-neutral-900 text-xs font-bold transition-all cursor-pointer"
                              >
                                Buy Now
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* TAB 4: PERSONAL INFO & ADDRESS */}
            {/* ------------------------------------------------------------- */}
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs">
                  <h2 className="text-lg font-black text-neutral-900">Personal Information & Default Address</h2>
                  <p className="text-xs text-neutral-500">
                    Update your contact details and default delivery address for faster checkouts.
                  </p>
                </div>

                {profileMsg && (
                  <div
                    className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 ${
                      profileMsg.isError
                        ? "bg-rose-50 border-rose-200 text-rose-700"
                        : "bg-emerald-50 border-emerald-200 text-emerald-700"
                    }`}
                  >
                    {profileMsg.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    <span>{profileMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-xs space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-neutral-700">Full Name</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-neutral-700">Phone Number</label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-700">Email Address</label>
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-700">Default Delivery Address</label>
                      <textarea
                        rows={3}
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        placeholder="House / Street / Area / City (e.g. House 12, Road 4, Dhanmondi, Dhaka)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                      />
                      <p className="text-[11px] text-neutral-400">
                        This address will automatically pre-fill your checkout form.
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border-warm flex justify-end">
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSavingProfile ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* TAB 5: PASSWORD & SECURITY */}
            {/* ------------------------------------------------------------- */}
            {activeTab === "security" && (
              <div className="space-y-6">
                <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs">
                  <h2 className="text-lg font-black text-neutral-900">Password & Security Settings</h2>
                  <p className="text-xs text-neutral-500">
                    Change your password to keep your account safe and protected.
                  </p>
                </div>

                {securityMsg && (
                  <div
                    className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 ${
                      securityMsg.isError
                        ? "bg-rose-50 border-rose-200 text-rose-700"
                        : "bg-emerald-50 border-emerald-200 text-emerald-700"
                    }`}
                  >
                    {securityMsg.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    <span>{securityMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleSavePassword} className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-xs space-y-5">
                  <div className="space-y-4 max-w-lg">
                    {/* Current Password */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-neutral-700">Current Password</label>
                      <div className="relative">
                        <input
                          type={showCurrentPassword ? "text" : "password"}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-warm bg-surface-subtle text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                        >
                          {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* New Password */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-neutral-700">New Password</label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="At least 6 characters (letters + numbers)"
                          className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-warm bg-surface-subtle text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* Password Strength Meter */}
                      {newPassword.length > 0 && (
                        <div className="space-y-1 pt-1">
                          <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${getPasswordStrength(newPassword).color} ${
                                getPasswordStrength(newPassword).width
                              }`}
                            />
                          </div>
                          <p className={`text-[10px] font-bold ${getPasswordStrength(newPassword).text}`}>
                            Strength: {getPasswordStrength(newPassword).label}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Confirm New Password */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-neutral-700">Confirm New Password</label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-type new password"
                          className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-warm bg-surface-subtle text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border-warm flex justify-start">
                    <button
                      type="submit"
                      disabled={isSavingProfile || isLockedOut}
                      className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <ShieldCheck className="w-4 h-4 text-bamboo-tan" />
                      <span>Update Password</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* TAB 6: HELP & SUPPORT */}
            {/* ------------------------------------------------------------- */}
            {activeTab === "support" && (
              <div className="space-y-6">
                <div className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs">
                  <h2 className="text-lg font-black text-neutral-900">Customer Support & Assistance</h2>
                  <p className="text-xs text-neutral-500">
                    Have questions about an order or delivery? Our support team is ready to help.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* WhatsApp Support */}
                  <a
                    href={siteConfig.whatsappUrl || `https://wa.me/${siteConfig.whatsappNumber.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs hover:border-emerald-500/40 transition-all flex items-start gap-4 group"
                  >
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-neutral-900">Direct WhatsApp Chat</h4>
                      <p className="text-xs text-neutral-500">Instant answers from our customer service team.</p>
                      <span className="text-xs font-bold text-emerald-600 inline-flex items-center gap-1 mt-1">
                        Chat on WhatsApp <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </a>

                  {/* Phone Hotline */}
                  <a
                    href={`tel:${siteConfig.hotline}`}
                    className="bg-surface-card rounded-2xl p-5 border border-border-warm shadow-xs hover:border-primary/40 transition-all flex items-start gap-4 group"
                  >
                    <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-neutral-900">Phone Support</h4>
                      <p className="text-xs text-neutral-500">Call us directly during business hours (9 AM - 10 PM).</p>
                      <span className="text-xs font-bold text-primary inline-flex items-center gap-1 mt-1">
                        {siteConfig.hotlineDisplay || siteConfig.hotline} <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </a>
                </div>

                {/* Policies & FAQ Card */}
                <div className="bg-surface-card rounded-2xl p-6 border border-border-warm shadow-xs space-y-4">
                  <h3 className="font-bold text-sm text-neutral-900">Frequently Asked Inquiries</h3>
                  <div className="divide-y divide-border-warm text-xs space-y-3">
                    <div className="pt-2 first:pt-0">
                      <h5 className="font-bold text-neutral-800">How do I track my delivery parcel?</h5>
                      <p className="text-neutral-600 mt-1">
                        Go to the <strong>My Orders & Tracking</strong> tab on the left sidebar. You can copy your order ID and see live status updates.
                      </p>
                    </div>

                    <div className="pt-3">
                      <h5 className="font-bold text-neutral-800">What is the return & replacement policy?</h5>
                      <p className="text-neutral-600 mt-1">
                        We offer a 7-day hassle-free replacement for damaged or incorrect items upon delivery verification.
                      </p>
                    </div>

                    <div className="pt-3">
                      <h5 className="font-bold text-neutral-800">Can I modify my shipping address after ordering?</h5>
                      <p className="text-neutral-600 mt-1">
                        If your order is still in <em>Processing</em>, message us on WhatsApp with your Order ID to update the address immediately.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}
