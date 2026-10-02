"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { Order } from "@/types/order";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/utils";

interface AdminPanelClientProps {
  initialProducts: Product[];
  initialOrders: Order[];
}

export function AdminPanelClient({ initialProducts, initialOrders }: AdminPanelClientProps) {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "orders" | "media" | "settings">("overview");

  // State
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [productSearch, setProductSearch] = useState("");
  const [selectedOrderFilter, setSelectedOrderFilter] = useState<string>("all");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // New Product Modal Form State
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newProductForm, setNewProductForm] = useState({
    name: "",
    nameBn: "",
    sku: "",
    categorySlug: "pendant-lamps",
    categoryNameBn: "ঝুলন্ত ল্যাম্পশেড",
    price: 1250,
    regularPrice: 1550,
    stockQuantity: 20,
    bambooVariety: "পাহাড়ি তল্লা বাঁশ",
    shortDescriptionBn: "",
    isFeatured: true,
  });

  // Settings State
  const [storeSettings, setStoreSettings] = useState({
    name: siteConfig.name,
    hotline: siteConfig.hotline,
    whatsapp: siteConfig.whatsappNumber,
    email: siteConfig.email,
    insideDhakaFee: siteConfig.shipping.insideDhakaFee,
    outsideDhakaFee: siteConfig.shipping.outsideDhakaFee,
    address: siteConfig.address.formatted,
  });

  // Verify auth on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/auth");
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingAuth(false);
      }
    }
    checkAuth();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingAuth(true);
    setAuthError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (data.success) {
        setIsAuthenticated(true);
      } else {
        setAuthError(data.message || "ভুল পাসওয়ার্ড।");
      }
    } catch (err) {
      setAuthError("সার্ভার ত্রুটি। আবার চেষ্টা করুন।");
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setIsAuthenticated(false);
  };

  const showNotification = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // Image Upload to Cloudinary
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "simplegrove/products");

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        setUploadedImageUrl(data.url);
        showNotification("success", "ক্লাউডিনারিতে ছবি সফলভাবে আপলোড হয়েছে!");
      } else {
        showNotification("error", data.message || "ছবি আপলোড ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      showNotification("error", "ছবি আপলোডে ত্রুটি দেখা দিয়েছে।");
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Create Product Submit
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...newProductForm,
        images: uploadedImageUrl
          ? [{ id: `img-${Date.now()}`, url: uploadedImageUrl, alt: newProductForm.name, isPrimary: true }]
          : [
              {
                id: `img-${Date.now()}`,
                url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
                alt: newProductForm.name,
                isPrimary: true,
              },
            ],
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success && data.product) {
        setProducts([data.product, ...products]);
        setIsAddProductOpen(false);
        setUploadedImageUrl("");
        showNotification("success", "নতুন পণ্য সফলভাবে ক্যাটালগে যুক্ত হয়েছে!");
      } else {
        showNotification("error", data.message || "পণ্য যুক্ত করতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      showNotification("error", "সার্ভার সংযোগে ত্রুটি।");
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`আপনি কি নিশ্চিত যে "${name}" ডিলিট করতে চান?`)) return;

    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
      const data = await res.json();

      if (data.success) {
        setProducts(products.filter((p) => p.id !== id));
        showNotification("success", "পণ্য ডিলিট করা হয়েছে।");
      }
    } catch (err) {
      showNotification("error", "ডিলিট ব্যর্থ হয়েছে।");
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, status: Order["orderStatus"]) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });
      const data = await res.json();

      if (data.success) {
        setOrders(orders.map((o) => (o.id === orderId ? { ...o, orderStatus: status } : o)));
        showNotification("success", `অর্ডারের স্ট্যাটাস '${status}' এ আপডেট করা হয়েছে।`);
      }
    } catch (err) {
      showNotification("error", "অর্ডার স্ট্যাটাস আপডেট ব্যর্থ হয়েছে।");
    }
  };

  // If loading auth state
  if (isLoadingAuth) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-primary">সিকিউর অ্যাডমিন ভেরিফাই হচ্ছে...</p>
      </div>
    );
  }

  // If unauthenticated: Secure Login Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-surface-card rounded-2xl border border-border-warm p-8 shadow-lg">
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-[32px]">admin_panel_settings</span>
            </div>
            <h1 className="font-headline-md text-2xl font-bold text-primary">
              {siteConfig.name} সিকিউর প্যানেল
            </h1>
            <p className="text-xs text-muted-olive mt-1">
              প্রশাসনিক অ্যাক্সেসের জন্য সিক্রেট অ্যাডমিন পাসওয়ার্ড প্রদান করুন
            </p>
          </div>

          {authError && (
            <div className="p-3 mb-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">error</span>
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-primary mb-1">
                অ্যাডমিন পাসওয়ার্ড (Admin Password)
              </label>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-border-warm bg-surface-subtle focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmittingAuth}
              className="w-full py-3 rounded-xl bg-primary text-on-primary font-bold text-sm shadow hover:bg-forest-deep transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmittingAuth ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>যাচাই হচ্ছে...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">lock_open</span>
                  <span>ড্যাশবোর্ডে প্রবেশ করুন</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-border-warm/60 text-center">
            <Link href="/" className="text-xs text-muted-olive hover:text-primary transition-colors">
              ← স্টোরফ্রন্টে ফিরে যান
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Filtered Products
  const filteredProducts = products.filter(
    (p) =>
      p.nameBn.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    if (selectedOrderFilter === "all") return true;
    return o.orderStatus === selectedOrderFilter;
  });

  // Calculate Metrics
  const totalSalesRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingOrdersCount = orders.filter((o) => o.orderStatus === "confirmed" || o.orderStatus === "pending").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 w-full">
      {/* Toast Notification */}
      {statusMessage && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold flex items-center gap-2 transition-all ${
            statusMessage.type === "success"
              ? "bg-primary text-on-primary"
              : "bg-destructive text-destructive-foreground"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {statusMessage.type === "success" ? "check_circle" : "error"}
          </span>
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border-warm mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-primary/10 text-primary uppercase">
              Authenticated Admin
            </span>
            <span className="text-xs text-muted-olive">• {siteConfig.name} CMS</span>
          </div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary mt-1">
            ম্যানেজমেন্ট কন্ট্রোল প্যানেল
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href="/"
            target="_blank"
            className="px-3.5 py-2 rounded-xl bg-surface-card border border-border-warm text-xs sm:text-sm font-semibold text-primary hover:bg-surface-subtle transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">open_in_new</span>
            <span>লাইভ স্টোর</span>
          </Link>

          <button
            onClick={() => setIsAddProductOpen(true)}
            className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">add_box</span>
            <span>নতুন পণ্য যোগ</span>
          </button>

          <button
            onClick={handleLogout}
            className="px-3 py-2 rounded-xl bg-destructive/10 text-destructive text-xs sm:text-sm font-semibold hover:bg-destructive/20 transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span>লগআউট</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 border-b border-border-warm/60 scrollbar-none">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === "overview"
              ? "bg-primary text-on-primary shadow-sm"
              : "bg-surface-subtle text-muted-olive hover:text-primary"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">dashboard</span>
          <span>ওভারভিউ</span>
        </button>

        <button
          onClick={() => setActiveTab("products")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === "products"
              ? "bg-primary text-on-primary shadow-sm"
              : "bg-surface-subtle text-muted-olive hover:text-primary"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">inventory_2</span>
          <span>পণ্য ক্যাটালগ ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("orders")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === "orders"
              ? "bg-primary text-on-primary shadow-sm"
              : "bg-surface-subtle text-muted-olive hover:text-primary"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
          <span>গ্রাহক অর্ডার ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("media")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === "media"
              ? "bg-primary text-on-primary shadow-sm"
              : "bg-surface-subtle text-muted-olive hover:text-primary"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
          <span>ক্লাউডিনারি মিডিয়া</span>
        </button>

        <button
          onClick={() => setActiveTab("settings")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === "settings"
              ? "bg-primary text-on-primary shadow-sm"
              : "bg-surface-subtle text-muted-olive hover:text-primary"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span>স্টোর সেটিংস</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-surface-card border border-border-warm shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">payments</span>
              </div>
              <div>
                <p className="text-xs text-muted-olive font-medium">মোট অর্ডার রেভিনিউ</p>
                <p className="font-headline-sm text-xl font-bold text-primary mt-0.5">
                  {formatPrice(totalSalesRevenue)}
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-border-warm shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success-leaf/10 text-success-leaf flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">local_shipping</span>
              </div>
              <div>
                <p className="text-xs text-muted-olive font-medium">প্রক্রিয়াধীন অর্ডার</p>
                <p className="font-headline-sm text-xl font-bold text-primary mt-0.5">
                  {pendingOrdersCount} টি
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-border-warm shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-bamboo-tan/20 text-wood-brown flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">store</span>
              </div>
              <div>
                <p className="text-xs text-muted-olive font-medium">অ্যাক্টিভ প্রোডাক্ট</p>
                <p className="font-headline-sm text-xl font-bold text-primary mt-0.5">
                  {products.length} টি
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-border-warm shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">cloud_done</span>
              </div>
              <div>
                <p className="text-xs text-muted-olive font-medium">মিডিয়া ইন্টিগ্রেশন</p>
                <p className="font-headline-sm text-sm font-bold text-success-leaf mt-0.5">
                  Cloudinary Connected
                </p>
              </div>
            </div>
          </div>

          {/* Quick Orders & Catalog Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Orders Summary */}
            <div className="lg:col-span-7 bg-surface-card rounded-2xl border border-border-warm p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border-warm">
                <h2 className="font-headline-sm text-base font-bold text-primary">
                  সাম্প্রতিক অর্ডার তালিকা
                </h2>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs text-primary font-bold hover:underline"
                >
                  সব দেখুন →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-border-warm text-muted-olive">
                      <th className="pb-2 font-semibold">অর্ডার নং</th>
                      <th className="pb-2 font-semibold">গ্রাহক</th>
                      <th className="pb-2 font-semibold">মূল্য</th>
                      <th className="pb-2 font-semibold">স্ট্যাটাস</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm/60">
                    {orders.slice(0, 4).map((ord) => (
                      <tr key={ord.id} className="py-2.5">
                        <td className="py-3 font-mono font-bold text-primary">{ord.orderNumber}</td>
                        <td className="py-3">
                          <p className="font-semibold text-primary">{ord.customer.fullName}</p>
                          <p className="text-xs text-muted-olive">{ord.customer.phone}</p>
                        </td>
                        <td className="py-3 font-price-md font-bold">{formatPrice(ord.totalAmount)}</td>
                        <td className="py-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              ord.orderStatus === "delivered"
                                ? "bg-success-leaf/10 text-success-leaf"
                                : ord.orderStatus === "shipped"
                                ? "bg-blue-500/10 text-blue-600"
                                : ord.orderStatus === "cancelled"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-bamboo-tan/20 text-wood-brown"
                            }`}
                          >
                            {ord.orderStatus === "confirmed"
                              ? "নিশ্চিত"
                              : ord.orderStatus === "shipped"
                              ? "পাঠানো হয়েছে"
                              : ord.orderStatus === "delivered"
                              ? "ডেলিভার্ড"
                              : ord.orderStatus === "cancelled"
                              ? "বাতিল"
                              : "পেন্ডিং"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Catalog Snapshot */}
            <div className="lg:col-span-5 bg-surface-card rounded-2xl border border-border-warm p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border-warm">
                <h2 className="font-headline-sm text-base font-bold text-primary">
                  ক্যাটালগ ও স্টক সামারি
                </h2>
                <button
                  onClick={() => setActiveTab("products")}
                  className="text-xs text-primary font-bold hover:underline"
                >
                  ক্যাটালগ পরিচালনা →
                </button>
              </div>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {products.slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle border border-border-warm/60 text-xs sm:text-sm"
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="font-semibold text-primary truncate">{p.nameBn}</p>
                      <p className="text-xs text-muted-olive">
                        {p.sku} • {formatPrice(p.price)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="px-2 py-0.5 rounded bg-surface-card font-bold text-primary border border-border-warm text-xs">
                        {p.stockQuantity} টি
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS MANAGEMENT */}
      {activeTab === "products" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-olive text-[20px]">
                search
              </span>
              <input
                type="text"
                placeholder="পণ্য বা SKU দিয়ে খুঁজুন..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-border-warm bg-surface-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <button
              onClick={() => setIsAddProductOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-sm shadow hover:bg-forest-deep transition-all flex items-center justify-center gap-2 shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>নতুন পণ্য যুক্ত করুন</span>
            </button>
          </div>

          <div className="bg-surface-card rounded-2xl border border-border-warm shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-surface-subtle border-b border-border-warm text-muted-olive">
                  <tr>
                    <th className="py-3 px-4 font-semibold">ছবি</th>
                    <th className="py-3 px-4 font-semibold">পণ্যের নাম ও SKU</th>
                    <th className="py-3 px-4 font-semibold">ক্যাটাগরি</th>
                    <th className="py-3 px-4 font-semibold">মূল্য</th>
                    <th className="py-3 px-4 font-semibold">স্টক</th>
                    <th className="py-3 px-4 font-semibold text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm/60">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-surface-subtle/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-border-warm bg-surface-subtle">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.images[0]?.url || "/brand/placeholder.png"}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-primary">{p.nameBn}</p>
                        <p className="text-xs text-muted-olive">{p.name} (SKU: {p.sku})</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-surface-subtle border border-border-warm text-xs font-medium">
                          {p.categoryNameBn}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-price-md font-bold text-primary">
                        {formatPrice(p.price)}
                        {p.compareAtPrice && p.compareAtPrice > p.price && (
                          <span className="block text-xs text-muted-olive line-through font-normal">
                            {formatPrice(p.compareAtPrice)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-bold ${
                            p.stockQuantity > 5
                              ? "bg-success-leaf/10 text-success-leaf"
                              : "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {p.stockQuantity} টি
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg text-muted-olive hover:text-primary hover:bg-surface-subtle transition-colors"
                            title="ভিউ পেজ"
                          >
                            <span className="material-symbols-outlined text-[18px]">visibility</span>
                          </Link>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.nameBn)}
                            className="p-1.5 rounded-lg text-muted-olive hover:text-destructive hover:bg-destructive/10 transition-colors"
                            title="মুছে ফেলুন"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS TRACKING */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          {/* Order Status Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {["all", "confirmed", "shipped", "delivered", "cancelled"].map((filterKey) => (
              <button
                key={filterKey}
                onClick={() => setSelectedOrderFilter(filterKey)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  selectedOrderFilter === filterKey
                    ? "bg-primary text-on-primary"
                    : "bg-surface-card border border-border-warm text-muted-olive hover:text-primary"
                }`}
              >
                {filterKey === "all"
                  ? "সব অর্ডার"
                  : filterKey === "confirmed"
                  ? "নিশ্চিত (Confirmed)"
                  : filterKey === "shipped"
                  ? "কুরিয়ারে পাঠানো (Shipped)"
                  : filterKey === "delivered"
                  ? "ডেলিভার্ড (Delivered)"
                  : "বাতিল (Cancelled)"}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12 bg-surface-card rounded-2xl border border-border-warm p-6">
                <p className="text-sm font-semibold text-muted-olive">কোনো অর্ডার পাওয়া যায়নি।</p>
              </div>
            ) : (
              filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-surface-card rounded-2xl border border-border-warm p-5 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border-warm/60">
                    <div>
                      <span className="text-xs text-muted-olive">অর্ডার নং:</span>{" "}
                      <span className="font-mono font-bold text-primary">{ord.orderNumber}</span>
                      <span className="text-xs text-muted-olive ml-3">
                        {new Date(ord.createdAt).toLocaleDateString("bn-BD")}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-olive font-medium">স্ট্যাটাস পরিবর্তন:</span>
                      <select
                        value={ord.orderStatus}
                        onChange={(e) =>
                          handleUpdateOrderStatus(ord.id, e.target.value as Order["orderStatus"])
                        }
                        className="px-2.5 py-1 rounded-lg border border-border-warm bg-surface-subtle text-xs font-bold text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="pending">পেন্ডিং</option>
                        <option value="confirmed">নিশ্চিত (Confirmed)</option>
                        <option value="shipped">কুরিয়ারে প্রেরিত (Shipped)</option>
                        <option value="delivered">ডেলিভার্ড (Delivered)</option>
                        <option value="cancelled">বাতিল (Cancelled)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs sm:text-sm">
                    {/* Customer info */}
                    <div className="md:col-span-4 space-y-1">
                      <p className="font-bold text-primary">{ord.customer.fullName}</p>
                      <p className="text-muted-olive">📞 {ord.customer.phone}</p>
                      <p className="text-muted-olive">📍 {ord.customer.fullAddress}</p>
                      {ord.customer.specialNotes && (
                        <p className="text-xs italic text-amber-700 bg-amber-50 p-2 rounded-lg mt-2">
                          নোট: {ord.customer.specialNotes}
                        </p>
                      )}
                    </div>

                    {/* Ordered items */}
                    <div className="md:col-span-5 space-y-2">
                      <p className="font-semibold text-primary">অর্ডারের আইটেম:</p>
                      <div className="space-y-1.5">
                        {ord.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs bg-surface-subtle p-2 rounded-lg">
                            <span className="font-medium text-primary">
                              {item.productNameBn} × {item.quantity}
                            </span>
                            <span className="font-bold">{formatPrice(item.total)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Financials */}
                    <div className="md:col-span-3 text-right space-y-1 border-t md:border-t-0 md:border-l border-border-warm/60 pt-2 md:pt-0 md:pl-4">
                      <p className="text-xs text-muted-olive">
                        পেমেন্ট পদ্ধতি: <span className="font-bold text-primary">{ord.paymentMethod.toUpperCase()}</span>
                      </p>
                      <p className="text-xs text-muted-olive">
                        ডেলিভারি চার্জ: <span className="font-semibold">{formatPrice(ord.deliveryFee)}</span>
                      </p>
                      {ord.discountAmount > 0 && (
                        <p className="text-xs text-success-leaf font-semibold">
                          ছাড়: -{formatPrice(ord.discountAmount)}
                        </p>
                      )}
                      <p className="text-base font-bold text-primary pt-1">
                        সর্বমোট: {formatPrice(ord.totalAmount)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CLOUDINARY MEDIA HUB */}
      {activeTab === "media" && (
        <div className="space-y-6">
          <div className="bg-surface-card rounded-2xl border border-border-warm p-6 shadow-sm">
            <h2 className="font-headline-sm text-lg font-bold text-primary mb-1">
              Cloudinary মিডিয়া আপলোডার
            </h2>
            <p className="text-xs text-muted-olive mb-6">
              সরাসরি ক্লাউডিনারি ক্লাউডে (`cfuyl8uk`) প্রিমিয়াম রেজোলিউশন ইমেজ আপলোড করুন
            </p>

            <div className="border-2 border-dashed border-border-warm rounded-2xl p-8 text-center bg-surface-subtle/50 hover:bg-surface-subtle transition-colors">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[36px]">cloud_upload</span>
              </div>
              <h3 className="font-bold text-primary text-sm mb-1">
                ছবি নির্বাচন করে ক্লাউডিনারিতে আপলোড করুন
              </h3>
              <p className="text-xs text-muted-olive mb-4">PNG, JPG, WEBP ফরম্যাট সমর্থিত</p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingImage}
                className="px-6 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-sm shadow hover:bg-forest-deep transition-all disabled:opacity-50"
              >
                {isUploadingImage ? "আপলোড হচ্ছে..." : "ফাইল সিলেক্ট করুন"}
              </button>
            </div>

            {uploadedImageUrl && (
              <div className="mt-6 p-4 rounded-xl bg-surface-subtle border border-border-warm flex flex-col sm:flex-row items-center gap-4">
                <div className="w-20 h-20 rounded-lg overflow-hidden border border-border-warm shrink-0 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={uploadedImageUrl} alt="Uploaded" className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-success-leaf mb-1">✓ সফলভাবে আপলোড সম্পন্ন!</p>
                  <p className="text-xs font-mono text-muted-olive truncate">{uploadedImageUrl}</p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(uploadedImageUrl);
                    showNotification("success", "URL কপি করা হয়েছে!");
                  }}
                  className="px-3.5 py-2 rounded-xl bg-surface-card border border-border-warm text-xs font-bold text-primary hover:bg-surface-subtle shrink-0"
                >
                  URL কপি করুন
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: STORE SETTINGS */}
      {activeTab === "settings" && (
        <div className="bg-surface-card rounded-2xl border border-border-warm p-6 shadow-sm max-w-2xl space-y-6">
          <div>
            <h2 className="font-headline-sm text-lg font-bold text-primary">স্টোর ও কন্টাক্ট কনফিগারেশন</h2>
            <p className="text-xs text-muted-olive mt-0.5">ব্র্যান্ড ও গ্রাহক পরিষেবা সেটিংস</p>
          </div>

          <div className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block font-semibold text-primary mb-1">স্টোরের নাম</label>
              <input
                type="text"
                value={storeSettings.name}
                onChange={(e) => setStoreSettings({ ...storeSettings, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-primary mb-1">হটলাইন নম্বর</label>
                <input
                  type="text"
                  value={storeSettings.hotline}
                  onChange={(e) => setStoreSettings({ ...storeSettings, hotline: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                />
              </div>
              <div>
                <label className="block font-semibold text-primary mb-1">অফিসিয়াল ইমেইল</label>
                <input
                  type="email"
                  value={storeSettings.email}
                  onChange={(e) => setStoreSettings({ ...storeSettings, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-primary mb-1">ঢাকার ভেতর ডেলিভারি ফি (৳)</label>
                <input
                  type="number"
                  value={storeSettings.insideDhakaFee}
                  onChange={(e) =>
                    setStoreSettings({ ...storeSettings, insideDhakaFee: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                />
              </div>
              <div>
                <label className="block font-semibold text-primary mb-1">ঢাকার বাইরে ডেলিভারি ফি (৳)</label>
                <input
                  type="number"
                  value={storeSettings.outsideDhakaFee}
                  onChange={(e) =>
                    setStoreSettings({ ...storeSettings, outsideDhakaFee: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-primary mb-1">স্টুডিও ও শোরুম ঠিকানা</label>
              <textarea
                rows={2}
                value={storeSettings.address}
                onChange={(e) => setStoreSettings({ ...storeSettings, address: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() => showNotification("success", "স্টোর সেটিংস সফলভাবে সংরক্ষিত হয়েছে!")}
              className="px-6 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-sm shadow hover:bg-forest-deep transition-all"
            >
              সেভ পরিবর্তন
            </button>
          </div>
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="max-w-xl w-full bg-surface-card rounded-2xl border border-border-warm p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-border-warm mb-4">
              <h2 className="font-headline-sm text-lg font-bold text-primary">নতুন পণ্য যুক্ত করুন</h2>
              <button
                onClick={() => setIsAddProductOpen(false)}
                className="p-1 rounded-lg text-muted-olive hover:text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-primary mb-1">পণ্যের নাম (বাংলা) *</label>
                  <input
                    type="text"
                    required
                    placeholder="উদা: পাহাড়ি তল্লা বাঁশ হ্যাঙ্গিং ল্যাম্প"
                    value={newProductForm.nameBn}
                    onChange={(e) => setNewProductForm({ ...newProductForm, nameBn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-primary mb-1">Product Name (English)</label>
                  <input
                    type="text"
                    placeholder="e.g. Hill Bamboo Hanging Lamp"
                    value={newProductForm.name}
                    onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-primary mb-1">ক্যাটাগরি</label>
                  <select
                    value={newProductForm.categorySlug}
                    onChange={(e) => {
                      const catName =
                        e.target.value === "pendant-lamps"
                          ? "ঝুলন্ত ল্যাম্পশেড"
                          : e.target.value === "table-lamps"
                          ? "টেবিল ও নাইট ল্যাম্প"
                          : e.target.value === "floor-lamps"
                          ? "ফ্লোর ও কর্নার ল্যাম্প"
                          : "হোম ডেকর ও প্ল্যান্টার";
                      setNewProductForm({
                        ...newProductForm,
                        categorySlug: e.target.value,
                        categoryNameBn: catName,
                      });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                  >
                    <option value="pendant-lamps">ঝুলন্ত ল্যাম্পশেড</option>
                    <option value="table-lamps">টেবিল ও নাইট ল্যাম্প</option>
                    <option value="floor-lamps">ফ্লোর ও কর্নার ল্যাম্প</option>
                    <option value="home-decor">হোম ডেকর ও প্ল্যান্টার</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-primary mb-1">বিক্রয় মূল্য (৳) *</label>
                  <input
                    type="number"
                    required
                    value={newProductForm.price}
                    onChange={(e) =>
                      setNewProductForm({ ...newProductForm, price: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-primary mb-1">রেগুলার মূল্য (৳)</label>
                  <input
                    type="number"
                    value={newProductForm.regularPrice}
                    onChange={(e) =>
                      setNewProductForm({ ...newProductForm, regularPrice: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-primary mb-1">স্টক পরিমাণ (টি)</label>
                  <input
                    type="number"
                    value={newProductForm.stockQuantity}
                    onChange={(e) =>
                      setNewProductForm({ ...newProductForm, stockQuantity: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-primary mb-1">বাঁশ/উপাদান প্রকার</label>
                  <input
                    type="text"
                    value={newProductForm.bambooVariety}
                    onChange={(e) =>
                      setNewProductForm({ ...newProductForm, bambooVariety: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle"
                  />
                </div>
              </div>

              {/* Cloudinary Image Upload inside Modal */}
              <div>
                <label className="block font-semibold text-primary mb-1">পণ্যের ছবি (Cloudinary)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="text-xs text-muted-olive file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-white"
                  />
                  {isUploadingImage && <span className="text-xs text-primary font-bold">আপলোড হচ্ছে...</span>}
                </div>
                {uploadedImageUrl && (
                  <p className="text-[11px] text-success-leaf font-semibold mt-1">✓ ছবি রেডি: {uploadedImageUrl}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-warm">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="px-4 py-2 rounded-xl bg-surface-subtle border border-border-warm font-semibold text-xs text-muted-olive"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-primary text-on-primary font-bold text-xs shadow hover:bg-forest-deep transition-all"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
