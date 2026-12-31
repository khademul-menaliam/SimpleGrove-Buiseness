"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { formatPrice } from "@/lib/utils";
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
  Menu,
  X,
  Lock,
  ArrowLeft,
  MailCheck,
  KeyRound,
} from "lucide-react";

type DashboardTab = "overview" | "orders" | "wishlist" | "profile" | "security" | "support";

interface NavItemConfig {
  id: DashboardTab;
  label: string;
  sublabel: string;
  icon: React.ElementType;
  badge?: number;
}

export function AccountDashboardClient() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const { wishlist, toggleWishlist, addItem, itemCount, setIsCartOpen } = useCart();
  const { user, isAuthenticated, isLoading: isAuthLoading, login, register, sendOtp, openAuthModal, logout, updateProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

  // In-page login states for unauthenticated users
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authIdentifier, setAuthIdentifier] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [regStep, setRegStep] = useState<"details" | "otp">("details");
  const [regOtpCode, setRegOtpCode] = useState("");
  const [regOtpCooldown, setRegOtpCooldown] = useState(0);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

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
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [securityMsg, setSecurityMsg] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    if (!isAuthLoading && isAuthenticated && user) {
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
  }, [isAuthLoading, isAuthenticated, user, router]);

  // OTP Resend Cooldown Countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (regOtpCooldown > 0) {
      timer = setInterval(() => {
        setRegOtpCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [regOtpCooldown]);

  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setAuthSubmitting(true);
    const res = await login(authIdentifier, authPassword);
    setAuthSubmitting(false);
    if (!res.success) {
      setAuthError(res.message || "Invalid credentials. Please check phone/email and password.");
    }
  };

  const handleInlineRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    // STEP 1: Validate Registration Inputs & Request Verification OTP
    if (regStep === "details") {
      if (!regName.trim()) {
        setAuthError("Please enter your full name.");
        return;
      }
      const cleanPhone = regPhone.trim().replace(/\D/g, "");
      if (!regPhone.trim() || cleanPhone.length < 11) {
        setAuthError("Please enter a valid 11-digit mobile number.");
        return;
      }
      if (!regEmail.trim() || !regEmail.includes("@")) {
        setAuthError("Please provide a valid email address to receive your OTP.");
        return;
      }
      if (regPassword.length < 6) {
        setAuthError("Password must be at least 6 characters long.");
        return;
      }
      if (regPassword !== regConfirmPassword) {
        setAuthError("Passwords do not match. Please verify your confirm password.");
        return;
      }

      setAuthSubmitting(true);
      const otpRes = await sendOtp(regEmail.trim(), regPhone.trim(), "register");
      setAuthSubmitting(false);

      if (otpRes.success) {
        setRegStep("otp");
        setRegOtpCooldown(60);
        setAuthSuccess(
          otpRes.simulated
            ? "Demo Mode: Verification OTP generated."
            : `A 6-digit verification code has been sent to ${regEmail.trim()}`
        );
      } else {
        if (otpRes.cooldownRemaining) {
          setRegOtpCooldown(otpRes.cooldownRemaining);
        }
        setAuthError(otpRes.message || "Failed to send verification code. Please try again.");
      }
      return;
    }

    // STEP 2: Verify OTP Code and Finalize Registration
    if (!regOtpCode.trim() || regOtpCode.trim().length < 6) {
      setAuthError("Please enter the complete 6-digit verification code.");
      return;
    }

    setAuthSubmitting(true);
    const res = await register({
      name: regName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim(),
      password: regPassword,
      otpCode: regOtpCode.trim(),
    });
    setAuthSubmitting(false);

    if (res.success) {
      router.refresh();
    } else {
      setAuthError(res.message || "Verification failed. Please check the code and try again.");
    }
  };

  const handleResendInlineOtp = async () => {
    if (regOtpCooldown > 0) return;
    setAuthError(null);
    setAuthSuccess(null);
    setAuthSubmitting(true);
    const res = await sendOtp(regEmail.trim(), regPhone.trim(), "register");
    setAuthSubmitting(false);
    if (res.success) {
      setRegOtpCooldown(60);
      setAuthSuccess(`A new 6-digit verification code was sent to ${regEmail.trim()}`);
    } else {
      setAuthError(res.message || "Failed to resend verification code.");
    }
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };

  // Password Strength Meter
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: "", color: "", width: "w-0" };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[a-zA-Z]/.test(pass) && /[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500", text: "text-rose-600", width: "w-1/3" };
    if (score === 2 || score === 3) return { score: 2, label: "Medium", color: "bg-amber-500", text: "text-amber-600", width: "w-2/3" };
    return { score: 3, label: "Strong", color: "bg-emerald-600", text: "text-emerald-600", width: "w-full" };
  };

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
        text: "New password must be at least 6 characters with both letters and numbers.",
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
      setIsLockedOut(false);
    } else {
      if (result.isLocked) {
        setIsLockedOut(true);
      }
      setSecurityMsg({ text: result.message || "Failed to update password.", isError: true });
    }
  };

  // Filtered orders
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

  const activeOrder = orders.find(
    (o) =>
      o.orderStatus === "processing" ||
      o.orderStatus === "confirmed" ||
      o.orderStatus === "shipped" ||
      o.orderStatus === "pending"
  ) || orders[0];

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

  const wishlistProducts = liveProducts.filter((p) => wishlist.includes(p.id));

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
      const matchProduct = liveProducts.find((p) => p.id === item.productId);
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

  const getUserInitials = (name?: string) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Nav Items
  const navItems: NavItemConfig[] = [
    { id: "overview", label: "Dashboard Overview", sublabel: "Summary & activity", icon: LayoutDashboard },
    { id: "orders", label: "My Orders & Tracking", sublabel: "Live parcels & receipts", icon: ShoppingBag, badge: totalOrdersCount },
    { id: "wishlist", label: "Saved Wishlist", sublabel: "Saved items to buy", icon: Heart, badge: wishlist.length },
    { id: "profile", label: "Personal Info & Address", sublabel: "Delivery details", icon: User },
    { id: "security", label: "Password & Security", sublabel: "Password & safety", icon: ShieldCheck },
    { id: "support", label: "Help & Customer Care", sublabel: "WhatsApp & hotline", icon: Headphones },
  ];

  const selectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Hydration safety mount guard & auth loading state
  if (!isMounted || isAuthLoading) {
    return (
      <div className="min-h-[70vh] bg-[#faf8f5] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // -------------------------------------------------------------
  // 1. UNAUTHENTICATED STATE: Clean, Direct In-Page Sign In
  // -------------------------------------------------------------
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-10 bg-[#faf8f5]">
        <div className="w-full max-w-md bg-white rounded-2xl p-6 sm:p-8 border border-border-warm shadow-sm space-y-6">
          <div className="text-center space-y-1.5">
            <Link href="/" className="inline-block font-serif font-black text-2xl text-neutral-900">
              Simple<span className="text-primary font-normal">Grove</span>
            </Link>
            <h1 className="text-lg font-bold text-neutral-900">
              {authMode === "login"
                ? "Sign In to Your Account"
                : regStep === "otp"
                ? "Verify Your Email"
                : "Create a Customer Account"}
            </h1>
            <p className="text-xs text-neutral-500">
              {authMode === "login"
                ? "Track active orders, view receipts, and manage saved items."
                : regStep === "otp"
                ? `Enter the 6-digit verification code sent to ${regEmail}`
                : "Join SimpleGrove for fast checkouts and live parcel tracking."}
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{authSuccess}</span>
            </div>
          )}

          {authMode === "login" ? (
            <form onSubmit={handleInlineLogin} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-neutral-700">Phone Number or Email</label>
                <input
                  type="text"
                  required
                  value={authIdentifier}
                  onChange={(e) => setAuthIdentifier(e.target.value)}
                  placeholder="01712345678 or name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-neutral-700">Password</label>
                  <button
                    type="button"
                    onClick={() => openAuthModal("login")}
                    className="text-[11px] text-primary hover:underline font-semibold cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showAuthPassword ? "text" : "password"}
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthPassword(!showAuthPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    aria-label={showAuthPassword ? "Hide password" : "Show password"}
                  >
                    {showAuthPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {authSubmitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5 text-bamboo-tan" />}
                <span>{authSubmitting ? "Signing in..." : "Sign In to Dashboard"}</span>
              </button>
            </form>
          ) : regStep === "otp" ? (
            <form onSubmit={handleInlineRegister} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-neutral-700">6-Digit Verification Code</label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={regOtpCode}
                  onChange={(e) => setRegOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full px-3.5 py-3 rounded-xl border border-border-warm bg-surface-subtle text-center text-lg tracking-widest font-mono font-bold text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setRegStep("details");
                    setAuthError(null);
                    setAuthSuccess(null);
                  }}
                  className="text-neutral-500 hover:text-neutral-800 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Edit details</span>
                </button>

                <button
                  type="button"
                  disabled={regOtpCooldown > 0 || authSubmitting}
                  onClick={handleResendInlineOtp}
                  className="text-primary font-bold hover:underline cursor-pointer disabled:text-neutral-400 disabled:no-underline"
                >
                  {regOtpCooldown > 0 ? `Resend Code (${regOtpCooldown}s)` : "Resend Code"}
                </button>
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {authSubmitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <MailCheck className="w-3.5 h-3.5 text-bamboo-tan" />}
                <span>{authSubmitting ? "Verifying..." : "Verify & Complete Registration"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleInlineRegister} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-neutral-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-700">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-700">Email Address</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-700">Password</label>
                <div className="relative">
                  <input
                    type={showRegPassword ? "text" : "password"}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    aria-label={showRegPassword ? "Hide password" : "Show password"}
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-700">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showRegConfirmPassword ? "text" : "password"}
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Re-type password"
                    className={`w-full px-3.5 py-2.5 pr-10 rounded-xl border bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 transition-all ${
                      regConfirmPassword && regConfirmPassword !== regPassword
                        ? "border-rose-400 focus:ring-rose-200 focus:border-rose-500"
                        : "border-border-warm focus:ring-primary/20 focus:border-primary"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    aria-label={showRegConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showRegConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {regConfirmPassword && regConfirmPassword !== regPassword && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1">Passwords do not match</p>
                )}
                {regConfirmPassword && regConfirmPassword === regPassword && regPassword.length >= 6 && (
                  <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Passwords match</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {authSubmitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-bamboo-tan" />}
                <span>{authSubmitting ? "Sending verification code..." : "Continue to Verification"}</span>
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-border-warm flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setAuthSuccess(null);
                setRegStep("details");
                setAuthMode(authMode === "login" ? "register" : "login");
              }}
              className="text-primary font-bold hover:underline cursor-pointer"
            >
              {authMode === "login" ? "Don't have an account? Register" : "Already have an account? Sign In"}
            </button>

            <Link href="/shop" className="text-neutral-500 hover:text-neutral-800">
              Return to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // 2. AUTHENTICATED STATE: Clean, Optimized Dashboard
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col text-neutral-900 selection:bg-neutral-900 selection:text-white">
      {/* Dedicated Top App Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-border-warm shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Left: Menu Trigger (Mobile/Tablet) + Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-neutral-200 text-neutral-800 text-xs font-bold border border-border-warm transition-all cursor-pointer"
              title="Open Navigation Menu"
            >
              <Menu className="w-4 h-4 text-neutral-700" />
              <span>Menu</span>
            </button>

            <Link href="/" className="flex items-center gap-2 group">
              <span className="font-serif font-black text-xl tracking-tight text-neutral-900 group-hover:text-primary transition-colors">
                Simple<span className="text-primary font-normal">Grove</span>
              </span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold border border-primary/20">
              <Sparkles className="w-3 h-3 text-bamboo-tan" />
              <span>Customer Portal</span>
            </span>
          </div>

          {/* Right: Quick Store & Sign Out */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-neutral-200 text-xs font-bold text-neutral-800 transition-all border border-border-warm"
            >
              <Store className="w-3.5 h-3.5 text-neutral-600" />
              <span className="hidden sm:inline">Back to Store</span>
              <span className="sm:hidden">Store</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-xl bg-surface-subtle hover:bg-neutral-200 text-neutral-700 transition-all cursor-pointer border border-border-warm"
              title="View Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-white text-[9px] font-black flex items-center justify-center shadow-xs">
                  {itemCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-500" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile/Tablet Left Slide-Over Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-neutral-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          <div className="relative mr-auto w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-250">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-[#0c1222] text-white">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 text-bamboo-tan flex items-center justify-center font-bold text-base">
                  {getUserInitials(user?.name)}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-white truncate">{user?.name || "Customer Account"}</div>
                  <div className="text-xs text-white/70 truncate">{user?.phone || user?.email || "Signed In"}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all cursor-pointer ${
                      isActive
                        ? "bg-primary text-white shadow-sm font-bold"
                        : "hover:bg-neutral-100 text-neutral-700"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-4 h-4 ${isActive ? "text-bamboo-tan" : "text-neutral-500"}`} />
                      <span className="text-xs font-semibold truncate">{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {user?.role === "admin" && (
                <Link
                  href="/secure-panel"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full flex items-center justify-between p-3 rounded-xl text-left transition-colors bg-brand-soft text-brand hover:bg-brand hover:text-white mt-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-bold truncate">Admin Panel</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </Link>
              )}
            </div>

            <div className="p-4 border-t border-neutral-200 bg-neutral-50 space-y-2">
              <Link
                href="/shop"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white border border-neutral-200 text-xs font-bold text-neutral-800 shadow-xs"
              >
                <Store className="w-4 h-4 text-neutral-600" />
                <span>Continue Shopping</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200/70 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-rose-600" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Left Desktop Sticky Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 space-y-4 sticky top-24">
            <div className="bg-gradient-to-br from-[#0c1222] via-[#0f172a] to-[#1e293b] text-white rounded-2xl p-5 border border-slate-800 shadow-md">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 text-bamboo-tan flex items-center justify-center font-bold text-base shadow-inner shrink-0">
                  {getUserInitials(user?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm text-white truncate">{user?.name || "Customer"}</h3>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px] font-bold">
                      Active
                    </span>
                  </div>
                  <p className="text-xs text-white/70 truncate mt-0.5">{user?.phone || user?.email}</p>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-white/10 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="bg-white/5 rounded-xl p-2">
                  <div className="font-extrabold text-white text-sm">{totalOrdersCount}</div>
                  <div className="text-[10px] text-white/60 uppercase font-semibold">Orders</div>
                </div>
                <div className="bg-white/5 rounded-xl p-2">
                  <div className="font-extrabold text-bamboo-tan text-sm">{wishlist.length}</div>
                  <div className="text-[10px] text-white/60 uppercase font-semibold">Wishlist</div>
                </div>
              </div>
            </div>

            <nav className="bg-white rounded-2xl p-3 border border-border-warm shadow-xs space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-primary text-white shadow-sm font-bold"
                        : "text-neutral-700 hover:text-neutral-900 hover:bg-surface-subtle"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-bamboo-tan" : "text-neutral-500"}`} />
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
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

              {user?.role === "admin" && (
                <Link
                  href="/secure-panel"
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors bg-brand-soft text-brand hover:bg-brand hover:text-white mt-1"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span className="truncate">Admin Panel</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </Link>
              )}

              <div className="pt-2.5 mt-2.5 border-t border-border-warm space-y-1">
                <Link
                  href="/shop"
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-surface-subtle transition-all"
                >
                  <Store className="w-4 h-4 text-neutral-500" />
                  <span>Continue Shopping</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Right Content Area */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">

            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-border-warm shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-neutral-900">
                      Welcome, {user?.name ? user.name.split(" ")[0] : "there"}!
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Monitor your parcels in real-time, view verified receipts, or manage profile details.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab("orders")}
                    className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-all flex items-center gap-1.5 shadow-sm cursor-pointer self-start sm:self-auto"
                  >
                    <ShoppingBag className="w-4 h-4 text-bamboo-tan" />
                    <span>View Orders</span>
                  </button>
                </div>

                {/* Key Metrics 4-Card Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div
                    onClick={() => {
                      setOrderStatusFilter("all");
                      selectTab("orders");
                    }}
                    className="bg-white p-4 rounded-2xl border border-border-warm shadow-xs hover:border-primary/40 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase">Total Orders</span>
                      <ShoppingBag className="w-4 h-4 text-primary" />
                    </div>
                    <div className="mt-2 text-2xl font-black text-neutral-900">{totalOrdersCount}</div>
                  </div>

                  <div
                    onClick={() => {
                      setOrderStatusFilter("processing");
                      selectTab("orders");
                    }}
                    className="bg-white p-4 rounded-2xl border border-border-warm shadow-xs hover:border-amber-400 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase">In Progress</span>
                      <Truck className="w-4 h-4 text-amber-600" />
                    </div>
                    <div className="mt-2 text-2xl font-black text-amber-600">{processingOrdersCount}</div>
                  </div>

                  <div
                    onClick={() => {
                      setOrderStatusFilter("delivered");
                      selectTab("orders");
                    }}
                    className="bg-white p-4 rounded-2xl border border-border-warm shadow-xs hover:border-emerald-400 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase">Delivered</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="mt-2 text-2xl font-black text-emerald-600">{completedOrdersCount}</div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-border-warm shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-500 uppercase">Total Spent</span>
                      <Receipt className="w-4 h-4 text-primary" />
                    </div>
                    <div className="mt-2 text-lg font-black text-neutral-900 truncate">{formatPrice(totalSpent)}</div>
                  </div>
                </div>

                {/* Active Shipment Tracker */}
                {activeOrder ? (
                  <div className="bg-white rounded-2xl p-5 sm:p-6 border border-border-warm shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-100">
                      <div className="flex items-center gap-3">
                        <Truck className="w-5 h-5 text-primary" />
                        <div>
                          <h3 className="font-bold text-sm text-neutral-900">
                            {activeOrder.orderStatus === "delivered" ? "Latest Delivered Order" : "Active Shipment Tracker"}
                          </h3>
                          <p className="text-xs text-neutral-500">Order #{activeOrder.orderNumber}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setExpandedOrderId(activeOrder.id);
                          selectTab("orders");
                        }}
                        className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        Details <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="py-1">
                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        {[
                          { key: "pending", label: "Placed" },
                          { key: "confirmed", label: "Confirmed" },
                          { key: "shipped", label: "Shipped" },
                          { key: "delivered", label: "Delivered" },
                        ].map((step, idx) => {
                          const statusOrder = ["pending", "confirmed", "shipped", "delivered"];
                          const currentIdx = statusOrder.indexOf(activeOrder.orderStatus);
                          const isDone = currentIdx >= idx;
                          const isCurrent = currentIdx === idx;

                          return (
                            <div key={step.key} className="space-y-1.5">
                              <div className="flex items-center justify-center">
                                <div
                                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                                    isDone ? "bg-primary text-white" : "bg-neutral-100 text-neutral-400"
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
                  </div>
                ) : null}

                {/* Quick Navigation Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div
                    onClick={() => selectTab("wishlist")}
                    className="bg-white rounded-2xl p-4 border border-border-warm shadow-xs hover:border-primary/40 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
                        <Heart className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-neutral-900">Saved Wishlist</h4>
                        <p className="text-[11px] text-neutral-500">{wishlist.length} saved products</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  </div>

                  <div
                    onClick={() => selectTab("profile")}
                    className="bg-white rounded-2xl p-4 border border-border-warm shadow-xs hover:border-primary/40 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-neutral-900">Default Shipping Address</h4>
                        <p className="text-[11px] text-neutral-500 truncate max-w-[170px]">
                          {user?.defaultAddress ? "Saved & active" : "Add address"}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ORDERS */}
            {activeTab === "orders" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-border-warm shadow-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-neutral-900">My Orders & Tracking</h2>
                    <span className="text-xs font-semibold text-neutral-500">
                      Total: {filteredOrders.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-100">
                    {[
                      { key: "all", label: `All (${totalOrdersCount})` },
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
                            ? "bg-primary text-white shadow-2xs font-bold"
                            : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                        }`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                </div>

                {loadingOrders ? (
                  <div className="bg-white rounded-2xl p-10 text-center border border-border-warm">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-xs text-neutral-600 font-semibold">Loading orders...</p>
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="bg-white rounded-2xl p-10 text-center border border-border-warm space-y-3">
                    <Package className="w-10 h-10 text-neutral-400 mx-auto" />
                    <h3 className="font-bold text-neutral-900 text-sm">No Orders Found</h3>
                    <p className="text-xs text-neutral-500">You currently have no orders in this status.</p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-sm transition-all"
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>Explore Catalog</span>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((order) => {
                      const isExpanded = expandedOrderId === order.id;

                      return (
                        <div key={order.id} className="bg-white rounded-2xl border border-border-warm shadow-xs overflow-hidden">
                          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-neutral-50/60 border-b border-border-warm">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-extrabold text-sm text-neutral-900">
                                  Order #{order.orderNumber}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyOrderId(order.orderNumber)}
                                  className="text-neutral-400 hover:text-primary transition-colors p-0.5"
                                  title="Copy Order ID"
                                >
                                  {copiedOrderId === order.orderNumber ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                                  {order.orderStatus.toUpperCase()}
                                </span>
                              </div>
                              <p className="text-[11px] text-neutral-500">
                                {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <div className="text-[10px] text-neutral-400 font-semibold uppercase">Total</div>
                                <div className="font-black text-sm text-neutral-900">{formatPrice(order.totalAmount)}</div>
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleOrderDetails(order.id)}
                                className="px-3 py-1.5 rounded-xl border border-border-warm bg-white hover:bg-neutral-100 text-xs font-bold text-neutral-700 flex items-center gap-1 cursor-pointer"
                              >
                                <span>{isExpanded ? "Hide" : "Details"}</span>
                                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                              </button>
                            </div>
                          </div>

                          <div className="p-4 space-y-3">
                            <div className="divide-y divide-neutral-100">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-11 h-11 rounded-xl bg-neutral-100 border border-border-warm overflow-hidden shrink-0 relative">
                                      {item.productImage ? (
                                        <Image
                                          src={item.productImage}
                                          alt={item.productName}
                                          fill
                                          className="object-cover"
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-neutral-400">
                                          <Package className="w-4 h-4" />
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

                                  <div className="text-right font-black text-xs text-neutral-900 shrink-0">
                                    {formatPrice(item.price * item.quantity)}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                              <span className="text-[11px] text-neutral-500">
                                Delivery: {order.customer?.deliveryArea === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"}
                              </span>

                              <button
                                type="button"
                                onClick={() => handleReorder(order)}
                                className="px-3 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Reorder</span>
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="p-4 bg-neutral-50/80 border-t border-neutral-200 text-xs space-y-2">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <h5 className="font-bold text-neutral-800 text-[11px] uppercase">Shipping Address</h5>
                                  <p className="text-neutral-700">{order.customer?.fullName} ({order.customer?.phone})</p>
                                  <p className="text-neutral-600">{order.customer?.fullAddress}</p>
                                </div>
                                <div className="sm:text-right">
                                  <h5 className="font-bold text-neutral-800 text-[11px] uppercase">Payment</h5>
                                  <p className="text-neutral-600">Subtotal: {formatPrice(order.subtotal || order.totalAmount - (order.deliveryFee || 0))}</p>
                                  <p className="text-neutral-600">Delivery Fee: {formatPrice(order.deliveryFee || 0)}</p>
                                  <p className="font-black text-neutral-900">Total: {formatPrice(order.totalAmount)}</p>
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

            {/* TAB 3: WISHLIST */}
            {activeTab === "wishlist" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-border-warm shadow-xs flex items-center justify-between">
                  <h2 className="text-base font-bold text-neutral-900">Saved Wishlist</h2>
                  <span className="text-xs text-neutral-500 font-semibold">{wishlistProducts.length} Items</span>
                </div>

                {wishlistProducts.length === 0 ? (
                  <div className="bg-white rounded-2xl p-10 text-center border border-border-warm space-y-3">
                    <Heart className="w-10 h-10 text-neutral-400 mx-auto" />
                    <h3 className="font-bold text-neutral-900 text-sm">Your Wishlist is Empty</h3>
                    <p className="text-xs text-neutral-500">Save products while browsing to easily buy them later.</p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-sm transition-all"
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>Browse Store</span>
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {wishlistProducts.map((product) => {
                      const displayPrice = product.salePrice ?? product.regularPrice ?? 0;
                      const primaryImage = product.images?.[0]?.url || "";

                      return (
                        <div key={product.id} className="bg-white rounded-2xl border border-border-warm overflow-hidden shadow-xs flex flex-col">
                          <div className="relative aspect-square w-full bg-neutral-100">
                            {primaryImage ? (
                              <Image src={primaryImage} alt={product.name} fill className="object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-400">
                                <Package className="w-6 h-6" />
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product.id)}
                              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white shadow-sm text-rose-500 flex items-center justify-center cursor-pointer"
                            >
                              <Heart className="w-4 h-4 fill-current" />
                            </button>
                          </div>

                          <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
                            <div>
                              <h4 className="font-bold text-xs text-neutral-900 line-clamp-1">{product.name}</h4>
                              <div className="font-black text-sm text-neutral-900 mt-1">{formatPrice(displayPrice)}</div>
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
                              <button
                                type="button"
                                onClick={() => handleAddToCart(product)}
                                className="flex-1 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                {addedProductId === product.id ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                                <span>{addedProductId === product.id ? "Added!" : "Add"}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleBuyNow(product)}
                                className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold cursor-pointer"
                              >
                                Buy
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

            {/* TAB 4: PROFILE */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-border-warm shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-bold text-neutral-900">Personal Info & Default Delivery Address</h2>
                  <p className="text-xs text-neutral-500">Update your details to automatically pre-fill future checkouts.</p>
                </div>

                {profileMsg && (
                  <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${profileMsg.isError ? "bg-rose-50 border-rose-200 text-rose-700" : "bg-emerald-50 border-emerald-200 text-emerald-700"}`}>
                    {profileMsg.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    <span>{profileMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="font-bold text-neutral-700">Full Name</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-neutral-700">Phone Number</label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-neutral-700">Email Address</label>
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-neutral-700">Default Delivery Address</label>
                      <textarea
                        rows={3}
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        placeholder="House, Street, Area, City"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2 border-t border-neutral-100">
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      {isSavingProfile ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 5: SECURITY */}
            {activeTab === "security" && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-border-warm shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-bold text-neutral-900">Change Account Password</h2>
                  <p className="text-xs text-neutral-500">Update your credentials to keep your account safe.</p>
                </div>

                {securityMsg && (
                  <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${securityMsg.isError ? "bg-rose-50 border-rose-200 text-rose-700" : "bg-emerald-50 border-emerald-200 text-emerald-700"}`}>
                    {securityMsg.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    <span>{securityMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleSavePassword} className="space-y-3.5 max-w-md text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-neutral-700">Current Password</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
                      >
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-neutral-700">New Password</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 characters (letters & digits)"
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {newPassword.length > 0 && (
                      <div className="space-y-1 pt-1">
                        <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                          <div className={`h-full transition-all duration-300 ${getPasswordStrength(newPassword).color} ${getPasswordStrength(newPassword).width}`} />
                        </div>
                        <p className={`text-[10px] font-bold ${getPasswordStrength(newPassword).text}`}>
                          Strength: {getPasswordStrength(newPassword).label}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-neutral-700">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-warm bg-surface-subtle text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingProfile || isLockedOut}
                    className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {isSavingProfile ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>
            )}

            {/* TAB 6: SUPPORT */}
            {activeTab === "support" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-5 border border-border-warm shadow-xs">
                  <h2 className="text-base font-bold text-neutral-900">Customer Support & Assistance</h2>
                  <p className="text-xs text-neutral-500">Contact our support team anytime for order tracking or returns.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <a
                    href={siteConfig.whatsappUrl || `https://wa.me/${siteConfig.whatsappNumber.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white rounded-2xl p-4 border border-border-warm shadow-xs hover:border-emerald-500 transition-all flex items-center gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-neutral-900">Direct WhatsApp Chat</h4>
                      <p className="text-[11px] text-neutral-500">Instant customer desk replies</p>
                    </div>
                  </a>

                  <a
                    href={`tel:${siteConfig.hotline}`}
                    className="bg-white rounded-2xl p-4 border border-border-warm shadow-xs hover:border-primary transition-all flex items-center gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-neutral-900">Phone Support</h4>
                      <p className="text-[11px] text-neutral-500">{siteConfig.hotlineDisplay || siteConfig.hotline}</p>
                    </div>
                  </a>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}
