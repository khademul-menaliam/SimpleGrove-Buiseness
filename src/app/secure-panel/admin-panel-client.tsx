"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { Order } from "@/types/order";
import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/utils";

interface AdminPanelClientProps {
  initialProducts: Product[];
  initialOrders: Order[];
  initialCms?: FullCmsData;
}

export function AdminPanelClient({
  initialProducts,
  initialOrders,
  initialCms = defaultCmsData,
}: AdminPanelClientProps) {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<
    "overview" | "homepage-cms" | "pages-cms" | "products" | "orders" | "settings" | "media"
  >("overview");

  // Sub-tabs for CMS
  const [cmsSubTab, setCmsSubTab] = useState<
    "hero" | "announcement" | "trust" | "sections" | "brand" | "teaser" | "reviews"
  >("hero");

  const [pageCmsSubTab, setPageCmsSubTab] = useState<
    "contact" | "delivery" | "return" | "terms" | "privacy"
  >("contact");

  // Data States
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [cmsData, setCmsData] = useState<FullCmsData>(initialCms);

  // Filter States
  const [productSearch, setProductSearch] = useState("");
  const [selectedOrderFilter, setSelectedOrderFilter] = useState<string>("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Saving CMS state
  const [isSavingCms, setIsSavingCms] = useState(false);

  // Media upload state
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");

  // Product modal state
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    name: "",
    nameBn: "",
    sku: "",
    categorySlug: "baby-care",
    categoryNameBn: "বেবি কেয়ার ও ফিডিং",
    price: 990,
    compareAtPrice: 1250,
    stockQuantity: 20,
    bambooVariety: "Medical Grade Silicone",
    shortDescriptionBn: "",
    isFeatured: true,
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
        setAuthError(data.message || "Invalid Admin Password. Please try again.");
      }
    } catch {
      setAuthError("Server communication error. Please try again.");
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
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, targetCallback?: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "simplegrove/cms");

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success && data.url) {
        setUploadedImageUrl(data.url);
        if (targetCallback) {
          targetCallback(data.url);
        }
        showNotification("success", "Image uploaded to Cloudinary successfully!");
      } else {
        showNotification("error", data.message || "Image upload failed.");
      }
    } catch {
      showNotification("error", "Error uploading image to server.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Save full CMS data
  const handleSaveCms = async (updatedData?: FullCmsData) => {
    setIsSavingCms(true);
    const payload = updatedData || cmsData;

    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        setCmsData(data.data);
        showNotification("success", "CMS content saved and published live successfully!");
      } else {
        showNotification("error", data.error || "Failed to save CMS settings.");
      }
    } catch {
      showNotification("error", "Network error while saving CMS data.");
    } finally {
      setIsSavingCms(false);
    }
  };

  // Reset CMS to default
  const handleResetCms = async () => {
    if (!confirm("Are you sure you want to reset all CMS content to default brand settings?")) {
      return;
    }

    try {
      const res = await fetch("/api/admin/cms", { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setCmsData(data.data);
        showNotification("success", "CMS reset to factory defaults.");
      }
    } catch {
      showNotification("error", "Failed to reset CMS.");
    }
  };

  // Product Actions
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
                url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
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
        showNotification("success", "New product added to catalog successfully!");
      } else {
        showNotification("error", data.message || "Failed to add product.");
      }
    } catch {
      showNotification("error", "Error connecting to server.");
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
      const data = await res.json();

      if (data.success) {
        setProducts(products.filter((p) => p.id !== id));
        showNotification("success", "Product removed from catalog.");
      }
    } catch {
      showNotification("error", "Failed to delete product.");
    }
  };

  // Order Actions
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
        showNotification("success", `Order status updated to '${status}'.`);
      }
    } catch {
      showNotification("error", "Failed to update order status.");
    }
  };

  // If loading auth state
  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-surface">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-primary">Verifying Admin Authorization...</p>
      </div>
    );
  }

  // If unauthenticated: Modern English Admin Login Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-surface">
        <div className="max-w-md w-full bg-surface-card rounded-2xl border border-border-warm p-8 shadow-xl">
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-[32px]">admin_panel_settings</span>
            </div>
            <h1 className="font-headline-md text-2xl font-bold text-primary">
              SimpleGrove Admin Panel
            </h1>
            <p className="text-xs text-muted-olive mt-1">
              Enter your master secret password to access store management and CMS.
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
                Admin Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-border-warm bg-surface-subtle focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmittingAuth}
              className="w-full py-3 rounded-xl bg-primary text-on-primary font-bold text-sm shadow hover:bg-forest-deep transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmittingAuth ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">lock_open</span>
                  <span>Enter Dashboard</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-border-warm/60 text-center">
            <Link href="/" className="text-xs text-muted-olive hover:text-primary transition-colors">
              ← Return to Live Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Metric Computations
  const totalSalesRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingOrdersCount = orders.filter((o) => o.orderStatus === "confirmed" || o.orderStatus === "pending").length;

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.nameBn.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredOrders = orders.filter((o) => {
    const matchStatus = selectedOrderFilter === "all" ? true : o.orderStatus === selectedOrderFilter;
    const matchQuery = orderSearch
      ? o.customer?.fullName?.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.customer?.phone?.includes(orderSearch) ||
        o.id.toLowerCase().includes(orderSearch.toLowerCase())
      : true;
    return matchStatus && matchQuery;
  });

  return (
    <div className="min-h-screen bg-surface-subtle text-on-surface">
      {/* Toast Notification */}
      {statusMessage && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold flex items-center gap-2 transition-all ${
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

      {/* Admin Top Header Navigation Bar */}
      <header className="sticky top-0 z-40 bg-surface-card border-b border-border-warm shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-[20px]">store</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-headline-md text-base font-bold text-primary">SimpleGrove</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-success-leaf/10 text-success-leaf uppercase">
                  CMS Admin
                </span>
              </div>
              <p className="text-[11px] text-muted-olive hidden sm:block">Production Store Management</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="px-3 py-1.5 rounded-xl bg-surface-subtle border border-border-warm text-xs font-semibold text-primary hover:bg-surface-warm transition-colors flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">visibility</span>
              <span className="hidden sm:inline">View Live Store</span>
            </Link>

            {(activeTab === "homepage-cms" || activeTab === "pages-cms" || activeTab === "settings") && (
              <button
                onClick={() => handleSaveCms()}
                disabled={isSavingCms}
                className="px-4 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                {isSavingCms ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="material-symbols-outlined text-[16px]">save</span>
                )}
                <span>Save & Publish</span>
              </button>
            )}

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-xl bg-destructive/10 text-destructive text-xs font-semibold hover:bg-destructive/20 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto scrollbar-none border-t border-border-warm/50 text-xs font-semibold">
          {[
            { key: "overview", label: "Dashboard", icon: "dashboard" },
            { key: "homepage-cms", label: "Homepage CMS", icon: "home_app_logo" },
            { key: "pages-cms", label: "Pages & Policies", icon: "article" },
            { key: "products", label: "Products Catalog", icon: "inventory_2" },
            { key: "orders", label: "Orders Manager", icon: "shopping_bag" },
            { key: "settings", label: "Site Settings", icon: "settings" },
            { key: "media", label: "Media Library", icon: "photo_library" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-3 px-3 flex items-center gap-1.5 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.key
                  ? "border-primary text-primary font-bold bg-primary/5"
                  : "border-transparent text-muted-olive hover:text-primary"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* =========================================================================
            TAB 1: OVERVIEW DASHBOARD
            ========================================================================= */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-olive font-semibold uppercase">Total Sales Revenue</p>
                  <p className="font-headline-lg text-2xl font-bold text-primary mt-1">
                    {formatPrice(totalSalesRevenue)}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-success-leaf/10 text-success-leaf flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">payments</span>
                </div>
              </div>

              <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-olive font-semibold uppercase">Total Orders</p>
                  <p className="font-headline-lg text-2xl font-bold text-primary mt-1">{orders.length}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">shopping_cart</span>
                </div>
              </div>

              <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-olive font-semibold uppercase">Pending Orders</p>
                  <p className="font-headline-lg text-2xl font-bold text-amber-600 mt-1">{pendingOrdersCount}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">pending_actions</span>
                </div>
              </div>

              <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-olive font-semibold uppercase">Live Catalog Products</p>
                  <p className="font-headline-lg text-2xl font-bold text-primary mt-1">{products.length}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">category</span>
                </div>
              </div>
            </div>

            {/* Quick Actions Strip */}
            <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs">
              <h2 className="font-headline-sm text-base font-bold text-primary mb-4">Quick Management Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  onClick={() => setIsAddProductOpen(true)}
                  className="p-3 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">add_box</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-primary">Add New Product</p>
                    <p className="text-[11px] text-muted-olive">Upload image & pricing</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setActiveTab("homepage-cms");
                    setCmsSubTab("hero");
                  }}
                  className="p-3 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-bamboo-tan/30 text-wood-brown flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">view_carousel</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-primary">Edit Hero Banner</p>
                    <p className="text-[11px] text-muted-olive">Bilingual texts & image</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setActiveTab("pages-cms");
                    setPageCmsSubTab("contact");
                  }}
                  className="p-3 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-success-leaf/15 text-success-leaf flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">contact_phone</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-primary">Contact & FAQ CMS</p>
                    <p className="text-[11px] text-muted-olive">Card wordings & hotline</p>
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab("orders")}
                  className="p-3 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">local_shipping</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-primary">Process Orders</p>
                    <p className="text-[11px] text-muted-olive">{pendingOrdersCount} awaiting dispatch</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Recent Orders Overview */}
            <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
              <div className="p-5 border-b border-border-warm flex items-center justify-between">
                <div>
                  <h3 className="font-headline-sm text-base font-bold text-primary">Recent Customer Orders</h3>
                  <p className="text-xs text-muted-olive">Latest customer checkouts from the storefront</p>
                </div>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  View All Orders →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-subtle border-b border-border-warm text-muted-olive uppercase font-semibold">
                    <tr>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order.id} className="hover:bg-surface-subtle/50">
                        <td className="py-3 px-4 font-mono font-bold text-primary">{order.id}</td>
                        <td className="py-3 px-4 font-medium">{order.customer?.fullName || "Customer"}</td>
                        <td className="py-3 px-4 text-muted-olive">{order.customer?.phone || "N/A"}</td>
                        <td className="py-3 px-4 font-bold text-primary">{formatPrice(order.totalAmount)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              order.orderStatus === "delivered"
                                ? "bg-success-leaf/10 text-success-leaf"
                                : order.orderStatus === "shipped"
                                ? "bg-primary/10 text-primary"
                                : order.orderStatus === "cancelled"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-amber-500/10 text-amber-600"
                            }`}
                          >
                            {order.orderStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <select
                            value={order.orderStatus}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as any)}
                            className="text-[11px] px-2 py-1 rounded-lg border border-border-warm bg-white font-medium cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: HOMEPAGE CMS (BILINGUAL DUAL-FIELD EDITOR)
            ========================================================================= */}
        {activeTab === "homepage-cms" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
              <div>
                <h2 className="font-headline-sm text-lg font-bold text-primary">Homepage Bilingual CMS</h2>
                <p className="text-xs text-muted-olive mt-0.5">
                  Update any text, banners, and collections for both English & বাংলা live on the storefront.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetCms}
                  className="px-3 py-1.5 rounded-xl border border-border-warm text-xs font-semibold text-muted-olive hover:text-destructive transition-colors cursor-pointer"
                >
                  Reset Defaults
                </button>
                <button
                  onClick={() => handleSaveCms()}
                  disabled={isSavingCms}
                  className="px-4 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {isSavingCms ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="material-symbols-outlined text-[16px]">publish</span>
                  )}
                  <span>Publish Changes</span>
                </button>
              </div>
            </div>

            {/* CMS Section Sub-tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {[
                { key: "hero", label: "1. Hero Banner" },
                { key: "announcement", label: "2. Announcement Bar" },
                { key: "trust", label: "3. Trust Badges" },
                { key: "sections", label: "4. Featured Sections" },
                { key: "brand", label: "5. Brand Promise" },
                { key: "teaser", label: "6. Teaser Strip" },
                { key: "reviews", label: "7. Customer Reviews" },
              ].map((sub) => (
                <button
                  key={sub.key}
                  onClick={() => setCmsSubTab(sub.key as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    cmsSubTab === sub.key
                      ? "bg-primary text-on-primary shadow-xs"
                      : "bg-surface-card border border-border-warm text-primary hover:bg-surface-warm"
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* 1. HERO BANNER CMS */}
            {cmsSubTab === "hero" && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
                  Hero Section Setup
                </h3>

                {/* Pill Badge */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">
                      Pill Badge (English)
                    </label>
                    <input
                      type="text"
                      value={cmsData.heroBanner.pillBadge.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          heroBanner: {
                            ...cmsData.heroBanner,
                            pillBadge: { ...cmsData.heroBanner.pillBadge, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">
                      Pill Badge (বাংলা - Bengali)
                    </label>
                    <input
                      type="text"
                      value={cmsData.heroBanner.pillBadge.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          heroBanner: {
                            ...cmsData.heroBanner,
                            pillBadge: { ...cmsData.heroBanner.pillBadge, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                </div>

                {/* Main Headline */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">
                      Main Headline (English)
                    </label>
                    <input
                      type="text"
                      value={cmsData.heroBanner.headline.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          heroBanner: {
                            ...cmsData.heroBanner,
                            headline: { ...cmsData.heroBanner.headline, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">
                      Main Headline (বাংলা - Bengali)
                    </label>
                    <input
                      type="text"
                      value={cmsData.heroBanner.headline.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          heroBanner: {
                            ...cmsData.heroBanner,
                            headline: { ...cmsData.heroBanner.headline, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
                    />
                  </div>
                </div>

                {/* Sub Headline */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">
                      Sub-Headline / Description (English)
                    </label>
                    <textarea
                      rows={3}
                      value={cmsData.heroBanner.subHeadline.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          heroBanner: {
                            ...cmsData.heroBanner,
                            subHeadline: { ...cmsData.heroBanner.subHeadline, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">
                      Sub-Headline / Description (বাংলা - Bengali)
                    </label>
                    <textarea
                      rows={3}
                      value={cmsData.heroBanner.subHeadline.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          heroBanner: {
                            ...cmsData.heroBanner,
                            subHeadline: { ...cmsData.heroBanner.subHeadline, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                </div>

                {/* Primary & Secondary CTA Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border-warm/60">
                  <div className="space-y-3 p-4 rounded-xl bg-surface-subtle">
                    <p className="text-xs font-bold text-primary">Primary CTA Button</p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Button Text (EN)"
                        value={cmsData.heroBanner.primaryCtaText.en}
                        onChange={(e) =>
                          setCmsData({
                            ...cmsData,
                            heroBanner: {
                              ...cmsData.heroBanner,
                              primaryCtaText: { ...cmsData.heroBanner.primaryCtaText, en: e.target.value },
                            },
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="বাটন টেক্সট (BN)"
                        value={cmsData.heroBanner.primaryCtaText.bn}
                        onChange={(e) =>
                          setCmsData({
                            ...cmsData,
                            heroBanner: {
                              ...cmsData.heroBanner,
                              primaryCtaText: { ...cmsData.heroBanner.primaryCtaText, bn: e.target.value },
                            },
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Link URL (e.g. /shop?category=baby-care)"
                      value={cmsData.heroBanner.primaryCtaLink}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          heroBanner: { ...cmsData.heroBanner, primaryCtaLink: e.target.value },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                  </div>

                  <div className="space-y-3 p-4 rounded-xl bg-surface-subtle">
                    <p className="text-xs font-bold text-primary">Secondary CTA Button</p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Button Text (EN)"
                        value={cmsData.heroBanner.secondaryCtaText.en}
                        onChange={(e) =>
                          setCmsData({
                            ...cmsData,
                            heroBanner: {
                              ...cmsData.heroBanner,
                              secondaryCtaText: { ...cmsData.heroBanner.secondaryCtaText, en: e.target.value },
                            },
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="বাটন টেক্সট (BN)"
                        value={cmsData.heroBanner.secondaryCtaText.bn}
                        onChange={(e) =>
                          setCmsData({
                            ...cmsData,
                            heroBanner: {
                              ...cmsData.heroBanner,
                              secondaryCtaText: { ...cmsData.heroBanner.secondaryCtaText, bn: e.target.value },
                            },
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Link URL (e.g. /shop)"
                      value={cmsData.heroBanner.secondaryCtaLink}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          heroBanner: { ...cmsData.heroBanner, secondaryCtaLink: e.target.value },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                  </div>
                </div>

                {/* Hero Image URL */}
                <div className="pt-2 border-t border-border-warm/60 space-y-3">
                  <label className="block text-xs font-bold text-primary">
                    Hero Showcase Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={cmsData.heroBanner.imageUrl}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          heroBanner: { ...cmsData.heroBanner, imageUrl: e.target.value },
                        })
                      }
                      className="flex-1 px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
                    />
                    <label className="px-3 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold cursor-pointer hover:bg-forest-deep flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">upload</span>
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e, (url) => {
                            setCmsData({
                              ...cmsData,
                              heroBanner: { ...cmsData.heroBanner, imageUrl: url },
                            });
                          })
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ANNOUNCEMENT BAR CMS */}
            {cmsSubTab === "announcement" && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-border-warm pb-3">
                  <h3 className="font-headline-sm text-base font-bold text-primary">
                    Top Announcement Bar
                  </h3>
                  <label className="flex items-center gap-2 text-xs font-bold text-primary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cmsData.announcementBar.enabled}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          announcementBar: { ...cmsData.announcementBar, enabled: e.target.checked },
                        })
                      }
                      className="w-4 h-4 rounded text-primary"
                    />
                    <span>Show Announcement Bar</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Badge Text (English)</label>
                    <input
                      type="text"
                      value={cmsData.announcementBar.badge.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          announcementBar: {
                            ...cmsData.announcementBar,
                            badge: { ...cmsData.announcementBar.badge, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Badge Text (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={cmsData.announcementBar.badge.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          announcementBar: {
                            ...cmsData.announcementBar,
                            badge: { ...cmsData.announcementBar.badge, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Message Text (English)</label>
                    <input
                      type="text"
                      value={cmsData.announcementBar.text.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          announcementBar: {
                            ...cmsData.announcementBar,
                            text: { ...cmsData.announcementBar.text, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Message Text (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={cmsData.announcementBar.text.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          announcementBar: {
                            ...cmsData.announcementBar,
                            text: { ...cmsData.announcementBar.text, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Action Button Text (EN)</label>
                    <input
                      type="text"
                      value={cmsData.announcementBar.linkText.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          announcementBar: {
                            ...cmsData.announcementBar,
                            linkText: { ...cmsData.announcementBar.linkText, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Action Button Text (BN)</label>
                    <input
                      type="text"
                      value={cmsData.announcementBar.linkText.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          announcementBar: {
                            ...cmsData.announcementBar,
                            linkText: { ...cmsData.announcementBar.linkText, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Link URL</label>
                    <input
                      type="text"
                      value={cmsData.announcementBar.linkUrl}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          announcementBar: { ...cmsData.announcementBar, linkUrl: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. TRUST BADGES CMS */}
            {cmsSubTab === "trust" && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
                  Trust & Value Badges (4 Feature Strip)
                </h3>

                <div className="space-y-4">
                  {cmsData.trustBadges.map((badge, idx) => (
                    <div key={badge.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary">Badge #{idx + 1}</span>
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] text-muted-olive font-semibold">Icon:</label>
                          <input
                            type="text"
                            value={badge.icon}
                            onChange={(e) => {
                              const updated = [...cmsData.trustBadges];
                              updated[idx].icon = e.target.value;
                              setCmsData({ ...cmsData, trustBadges: updated });
                            }}
                            className="px-2 py-1 rounded border border-border-warm bg-white text-xs w-36 font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Title (English)</label>
                          <input
                            type="text"
                            value={badge.title.en}
                            onChange={(e) => {
                              const updated = [...cmsData.trustBadges];
                              updated[idx].title.en = e.target.value;
                              setCmsData({ ...cmsData, trustBadges: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Title (বাংলা - Bengali)</label>
                          <input
                            type="text"
                            value={badge.title.bn}
                            onChange={(e) => {
                              const updated = [...cmsData.trustBadges];
                              updated[idx].title.bn = e.target.value;
                              setCmsData({ ...cmsData, trustBadges: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Description (English)</label>
                          <input
                            type="text"
                            value={badge.description.en}
                            onChange={(e) => {
                              const updated = [...cmsData.trustBadges];
                              updated[idx].description.en = e.target.value;
                              setCmsData({ ...cmsData, trustBadges: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Description (বাংলা - Bengali)</label>
                          <input
                            type="text"
                            value={badge.description.bn}
                            onChange={(e) => {
                              const updated = [...cmsData.trustBadges];
                              updated[idx].description.bn = e.target.value;
                              setCmsData({ ...cmsData, trustBadges: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. FEATURED PRODUCT SECTIONS CMS */}
            {cmsSubTab === "sections" && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
                  Featured Category Product Sections
                </h3>

                <div className="space-y-6">
                  {cmsData.featuredSections.map((sec, idx) => (
                    <div key={sec.id || idx} className="p-5 rounded-xl bg-surface-subtle border border-border-warm space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm/60 pb-2">
                        <span className="text-xs font-bold text-primary">Section #{idx + 1} ({sec.categorySlug})</span>
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] text-muted-olive font-semibold">Category Slug:</label>
                          <input
                            type="text"
                            value={sec.categorySlug}
                            onChange={(e) => {
                              const updated = [...cmsData.featuredSections];
                              updated[idx].categorySlug = e.target.value;
                              setCmsData({ ...cmsData, featuredSections: updated });
                            }}
                            className="px-2 py-1 rounded border border-border-warm bg-white text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Tag */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Tag (English)</label>
                          <input
                            type="text"
                            value={sec.tag.en}
                            onChange={(e) => {
                              const updated = [...cmsData.featuredSections];
                              updated[idx].tag.en = e.target.value;
                              setCmsData({ ...cmsData, featuredSections: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Tag (বাংলা - Bengali)</label>
                          <input
                            type="text"
                            value={sec.tag.bn}
                            onChange={(e) => {
                              const updated = [...cmsData.featuredSections];
                              updated[idx].tag.bn = e.target.value;
                              setCmsData({ ...cmsData, featuredSections: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                          />
                        </div>
                      </div>

                      {/* Title */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Section Title (English)</label>
                          <input
                            type="text"
                            value={sec.title.en}
                            onChange={(e) => {
                              const updated = [...cmsData.featuredSections];
                              updated[idx].title.en = e.target.value;
                              setCmsData({ ...cmsData, featuredSections: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Section Title (বাংলা - Bengali)</label>
                          <input
                            type="text"
                            value={sec.title.bn}
                            onChange={(e) => {
                              const updated = [...cmsData.featuredSections];
                              updated[idx].title.bn = e.target.value;
                              setCmsData({ ...cmsData, featuredSections: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                          />
                        </div>
                      </div>

                      {/* Description */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Description (English)</label>
                          <textarea
                            rows={2}
                            value={sec.description.en}
                            onChange={(e) => {
                              const updated = [...cmsData.featuredSections];
                              updated[idx].description.en = e.target.value;
                              setCmsData({ ...cmsData, featuredSections: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Description (বাংলা - Bengali)</label>
                          <textarea
                            rows={2}
                            value={sec.description.bn}
                            onChange={(e) => {
                              const updated = [...cmsData.featuredSections];
                              updated[idx].description.bn = e.target.value;
                              setCmsData({ ...cmsData, featuredSections: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. BRAND PROMISE CMS */}
            {cmsSubTab === "brand" && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
                  Brand Promise & Quality Guarantee Section
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Tag (English)</label>
                    <input
                      type="text"
                      value={cmsData.brandPromise.tag.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          brandPromise: { ...cmsData.brandPromise, tag: { ...cmsData.brandPromise.tag, en: e.target.value } },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Tag (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={cmsData.brandPromise.tag.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          brandPromise: { ...cmsData.brandPromise, tag: { ...cmsData.brandPromise.tag, bn: e.target.value } },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Title (English)</label>
                    <input
                      type="text"
                      value={cmsData.brandPromise.title.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          brandPromise: { ...cmsData.brandPromise, title: { ...cmsData.brandPromise.title, en: e.target.value } },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Title (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={cmsData.brandPromise.title.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          brandPromise: { ...cmsData.brandPromise, title: { ...cmsData.brandPromise.title, bn: e.target.value } },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Quote Paragraph (English)</label>
                    <textarea
                      rows={4}
                      value={cmsData.brandPromise.quote.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          brandPromise: { ...cmsData.brandPromise, quote: { ...cmsData.brandPromise.quote, en: e.target.value } },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Quote Paragraph (বাংলা - Bengali)</label>
                    <textarea
                      rows={4}
                      value={cmsData.brandPromise.quote.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          brandPromise: { ...cmsData.brandPromise, quote: { ...cmsData.brandPromise.quote, bn: e.target.value } },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 6. TEASER STRIP CMS */}
            {cmsSubTab === "teaser" && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-border-warm pb-3">
                  <h3 className="font-headline-sm text-base font-bold text-primary">
                    Future Collection Teaser Strip
                  </h3>
                  <label className="flex items-center gap-2 text-xs font-bold text-primary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cmsData.teaserBanner.enabled}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          teaserBanner: { ...cmsData.teaserBanner, enabled: e.target.checked },
                        })
                      }
                      className="w-4 h-4 rounded text-primary"
                    />
                    <span>Show Teaser Strip</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Title (English)</label>
                    <input
                      type="text"
                      value={cmsData.teaserBanner.title.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          teaserBanner: {
                            ...cmsData.teaserBanner,
                            title: { ...cmsData.teaserBanner.title, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Title (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={cmsData.teaserBanner.title.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          teaserBanner: {
                            ...cmsData.teaserBanner,
                            title: { ...cmsData.teaserBanner.title, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Description (English)</label>
                    <textarea
                      rows={2}
                      value={cmsData.teaserBanner.description.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          teaserBanner: {
                            ...cmsData.teaserBanner,
                            description: { ...cmsData.teaserBanner.description, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Description (বাংলা - Bengali)</label>
                    <textarea
                      rows={2}
                      value={cmsData.teaserBanner.description.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          teaserBanner: {
                            ...cmsData.teaserBanner,
                            description: { ...cmsData.teaserBanner.description, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 7. CUSTOMER REVIEWS CMS */}
            {cmsSubTab === "reviews" && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-border-warm pb-3">
                  <h3 className="font-headline-sm text-base font-bold text-primary">
                    Customer Testimonials & Reviews
                  </h3>
                  <button
                    onClick={() => {
                      const newReview = {
                        id: `rev-${Date.now()}`,
                        name: { en: "Customer Name", bn: "গ্রাহকের নাম" },
                        location: { en: "Dhaka, Bangladesh", bn: "ঢাকা, বাংলাদেশ" },
                        rating: 5,
                        comment: {
                          en: "“Excellent product quality and fast delivery!”",
                          bn: "“অসাধারণ প্রোডাক্ট কোয়ালিটি ও দ্রুত ডেলিভারি!”",
                        },
                        isVerified: true,
                      };
                      setCmsData({
                        ...cmsData,
                        customerReviews: [newReview, ...cmsData.customerReviews],
                      });
                    }}
                    className="px-3 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    <span>Add Review</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {cmsData.customerReviews.map((rev, idx) => (
                    <div key={rev.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary">Review #{idx + 1}</span>
                        <button
                          onClick={() => {
                            const updated = cmsData.customerReviews.filter((_, i) => i !== idx);
                            setCmsData({ ...cmsData, customerReviews: updated });
                          }}
                          className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Customer Name (EN)</label>
                          <input
                            type="text"
                            value={rev.name.en}
                            onChange={(e) => {
                              const updated = [...cmsData.customerReviews];
                              updated[idx].name.en = e.target.value;
                              setCmsData({ ...cmsData, customerReviews: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Customer Name (BN)</label>
                          <input
                            type="text"
                            value={rev.name.bn}
                            onChange={(e) => {
                              const updated = [...cmsData.customerReviews];
                              updated[idx].name.bn = e.target.value;
                              setCmsData({ ...cmsData, customerReviews: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Comment (EN)</label>
                          <textarea
                            rows={2}
                            value={rev.comment.en}
                            onChange={(e) => {
                              const updated = [...cmsData.customerReviews];
                              updated[idx].comment.en = e.target.value;
                              setCmsData({ ...cmsData, customerReviews: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Comment (BN)</label>
                          <textarea
                            rows={2}
                            value={rev.comment.bn}
                            onChange={(e) => {
                              const updated = [...cmsData.customerReviews];
                              updated[idx].comment.bn = e.target.value;
                              setCmsData({ ...cmsData, customerReviews: updated });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 3: PAGES & POLICIES CMS (DETAILED BILINGUAL CONTACT & POLICIES)
            ========================================================================= */}
        {activeTab === "pages-cms" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
              <div>
                <h2 className="font-headline-sm text-lg font-bold text-primary">Pages & Policies Bilingual CMS</h2>
                <p className="text-xs text-muted-olive mt-0.5">
                  Manage static informational pages, contact card wordings, FAQs, and store policies in English and বাংলা.
                </p>
              </div>

              <button
                onClick={() => handleSaveCms()}
                disabled={isSavingCms}
                className="px-4 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                {isSavingCms ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="material-symbols-outlined text-[16px]">save</span>
                )}
                <span>Save All Pages</span>
              </button>
            </div>

            {/* Sub Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {[
                { key: "contact", label: "Contact Us & FAQs" },
                { key: "delivery", label: "Delivery & Payment" },
                { key: "return", label: "Return & Refund" },
                { key: "terms", label: "Terms & Conditions" },
                { key: "privacy", label: "Privacy Policy" },
              ].map((sub) => (
                <button
                  key={sub.key}
                  onClick={() => setPageCmsSubTab(sub.key as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    pageCmsSubTab === sub.key
                      ? "bg-primary text-on-primary shadow-xs"
                      : "bg-surface-card border border-border-warm text-primary hover:bg-surface-warm"
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* CONTACT PAGE CMS */}
            {pageCmsSubTab === "contact" && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
                  Contact Page Content, Card Wordings & FAQs
                </h3>

                {/* Main Header texts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Page Title (English)</label>
                    <input
                      type="text"
                      value={cmsData.contactPage.title.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          contactPage: {
                            ...cmsData.contactPage,
                            title: { ...cmsData.contactPage.title, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Page Title (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={cmsData.contactPage.title.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          contactPage: {
                            ...cmsData.contactPage,
                            title: { ...cmsData.contactPage.title, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Subtitle (English)</label>
                    <textarea
                      rows={2}
                      value={cmsData.contactPage.subtitle.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          contactPage: {
                            ...cmsData.contactPage,
                            subtitle: { ...cmsData.contactPage.subtitle, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Subtitle (বাংলা - Bengali)</label>
                    <textarea
                      rows={2}
                      value={cmsData.contactPage.subtitle.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          contactPage: {
                            ...cmsData.contactPage,
                            subtitle: { ...cmsData.contactPage.subtitle, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                </div>

                {/* 4 Contact Cards Wordings Customizer */}
                <div className="pt-4 border-t border-border-warm space-y-4">
                  <h4 className="text-xs font-bold text-primary uppercase">4 Contact Cards Dynamic Wordings</h4>

                  {/* Card 1: Hotline */}
                  <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                    <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">phone_in_talk</span>
                      <span>Card 1: Direct Hotline Card Wordings</span>
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Badge Tag (EN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.hotlineBadge?.en || "Hotline Support"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                hotlineBadge: { ...(cmsData.contactPage.hotlineBadge || { en: "", bn: "" }), en: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Badge Tag (BN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.hotlineBadge?.bn || "হটলাইন সাপোর্ট"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                hotlineBadge: { ...(cmsData.contactPage.hotlineBadge || { en: "", bn: "" }), bn: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Card Heading (EN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.hotlineTitle?.en || "Call Directly"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                hotlineTitle: { ...(cmsData.contactPage.hotlineTitle || { en: "", bn: "" }), en: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Card Heading (BN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.hotlineTitle?.bn || "সরাসরি কল করুন"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                hotlineTitle: { ...(cmsData.contactPage.hotlineTitle || { en: "", bn: "" }), bn: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Description (EN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.hotlineSubtitle?.en || ""}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                hotlineSubtitle: { ...(cmsData.contactPage.hotlineSubtitle || { en: "", bn: "" }), en: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Description (BN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.hotlineSubtitle?.bn || ""}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                hotlineSubtitle: { ...(cmsData.contactPage.hotlineSubtitle || { en: "", bn: "" }), bn: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Operating Hours Tag (EN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.hotlineHours?.en || "9:00 AM - 10:00 PM (Daily)"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                hotlineHours: { ...(cmsData.contactPage.hotlineHours || { en: "", bn: "" }), en: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Operating Hours Tag (BN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.hotlineHours?.bn || "সকাল ৯টা - রাত ১০টা (প্রতিদিন)"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                hotlineHours: { ...(cmsData.contactPage.hotlineHours || { en: "", bn: "" }), bn: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card 2: WhatsApp */}
                  <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                    <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-success-leaf">chat</span>
                      <span>Card 2: WhatsApp Chat Card Wordings</span>
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Heading (EN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.whatsappTitle?.en || "WhatsApp Chat"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                whatsappTitle: { ...(cmsData.contactPage.whatsappTitle || { en: "", bn: "" }), en: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Heading (BN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.whatsappTitle?.bn || "হোয়াটসঅ্যাপ চ্যাট"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                whatsappTitle: { ...(cmsData.contactPage.whatsappTitle || { en: "", bn: "" }), bn: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Button Text (EN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.whatsappButtonText?.en || "Chat on WhatsApp"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                whatsappButtonText: { ...(cmsData.contactPage.whatsappButtonText || { en: "", bn: "" }), en: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Button Text (BN)</label>
                        <input
                          type="text"
                          value={cmsData.contactPage.whatsappButtonText?.bn || "হোয়াটসঅ্যাপে চ্যাট করুন"}
                          onChange={(e) =>
                            setCmsData({
                              ...cmsData,
                              contactPage: {
                                ...cmsData.contactPage,
                                whatsappButtonText: { ...(cmsData.contactPage.whatsappButtonText || { en: "", bn: "" }), bn: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* FAQ Items */}
                <div className="pt-4 border-t border-border-warm space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-primary uppercase">Frequently Asked Questions (FAQs)</h4>
                    <button
                      onClick={() => {
                        const newFaq = {
                          id: `faq-${Date.now()}`,
                          question: { en: "New Question?", bn: "নতুন প্রশ্ন?" },
                          answer: { en: "Answer details here.", bn: "উত্তর এখানে লিখুন।" },
                        };
                        setCmsData({
                          ...cmsData,
                          contactPage: {
                            ...cmsData.contactPage,
                            faqs: [...cmsData.contactPage.faqs, newFaq],
                          },
                        });
                      }}
                      className="px-3 py-1 rounded-lg bg-primary text-on-primary text-[11px] font-bold cursor-pointer"
                    >
                      + Add FAQ
                    </button>
                  </div>

                  {cmsData.contactPage.faqs.map((faq, fIdx) => (
                    <div key={faq.id || fIdx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary">FAQ #{fIdx + 1}</span>
                        <button
                          onClick={() => {
                            const updated = cmsData.contactPage.faqs.filter((_, i) => i !== fIdx);
                            setCmsData({
                              ...cmsData,
                              contactPage: { ...cmsData.contactPage, faqs: updated },
                            });
                          }}
                          className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Question (EN)"
                          value={faq.question.en}
                          onChange={(e) => {
                            const updated = [...cmsData.contactPage.faqs];
                            updated[fIdx].question.en = e.target.value;
                            setCmsData({
                              ...cmsData,
                              contactPage: { ...cmsData.contactPage, faqs: updated },
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                        />
                        <input
                          type="text"
                          placeholder="প্রশ্ন (BN)"
                          value={faq.question.bn}
                          onChange={(e) => {
                            const updated = [...cmsData.contactPage.faqs];
                            updated[fIdx].question.bn = e.target.value;
                            setCmsData({
                              ...cmsData,
                              contactPage: { ...cmsData.contactPage, faqs: updated },
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <textarea
                          rows={2}
                          placeholder="Answer (EN)"
                          value={faq.answer.en}
                          onChange={(e) => {
                            const updated = [...cmsData.contactPage.faqs];
                            updated[fIdx].answer.en = e.target.value;
                            setCmsData({
                              ...cmsData,
                              contactPage: { ...cmsData.contactPage, faqs: updated },
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                        />
                        <textarea
                          rows={2}
                          placeholder="উত্তর (BN)"
                          value={faq.answer.bn}
                          onChange={(e) => {
                            const updated = [...cmsData.contactPage.faqs];
                            updated[fIdx].answer.bn = e.target.value;
                            setCmsData({
                              ...cmsData,
                              contactPage: { ...cmsData.contactPage, faqs: updated },
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DELIVERY & PAYMENT CMS */}
            {pageCmsSubTab === "delivery" && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
                  Delivery & Payment Policy Setup
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Page Title (English)</label>
                    <input
                      type="text"
                      value={cmsData.deliveryPaymentPage.title.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            title: { ...cmsData.deliveryPaymentPage.title, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Page Title (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={cmsData.deliveryPaymentPage.title.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            title: { ...cmsData.deliveryPaymentPage.title, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-surface-subtle space-y-2">
                    <p className="text-xs font-bold text-primary">Inside Dhaka Settings</p>
                    <input
                      type="text"
                      placeholder="Timeline (EN - e.g. 24 - 48 Hours)"
                      value={cmsData.deliveryPaymentPage.insideDhakaTimeline.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            insideDhakaTimeline: { ...cmsData.deliveryPaymentPage.insideDhakaTimeline, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="সময় (BN - যেমন: ২৪ - ৪৮ ঘণ্টা)"
                      value={cmsData.deliveryPaymentPage.insideDhakaTimeline.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            insideDhakaTimeline: { ...cmsData.deliveryPaymentPage.insideDhakaTimeline, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-surface-subtle space-y-2">
                    <p className="text-xs font-bold text-primary">Outside Dhaka Settings</p>
                    <input
                      type="text"
                      placeholder="Timeline (EN - e.g. 2 - 4 Working Days)"
                      value={cmsData.deliveryPaymentPage.outsideDhakaTimeline.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            outsideDhakaTimeline: { ...cmsData.deliveryPaymentPage.outsideDhakaTimeline, en: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="সময় (BN - যেমন: ২ - ৪ কর্মদিবস)"
                      value={cmsData.deliveryPaymentPage.outsideDhakaTimeline.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            outsideDhakaTimeline: { ...cmsData.deliveryPaymentPage.outsideDhakaTimeline, bn: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* RETURN, TERMS, PRIVACY POLICIES */}
            {(pageCmsSubTab === "return" || pageCmsSubTab === "terms" || pageCmsSubTab === "privacy") && (
              <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
                {(() => {
                  const policyKey =
                    pageCmsSubTab === "return"
                      ? "returnRefundPage"
                      : pageCmsSubTab === "terms"
                      ? "termsPage"
                      : "privacyPage";
                  const policy = cmsData[policyKey];

                  return (
                    <>
                      <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
                        {pageCmsSubTab === "return"
                          ? "Return & Refund Policy Content"
                          : pageCmsSubTab === "terms"
                          ? "Terms & Conditions Content"
                          : "Privacy Policy Content"}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-primary mb-1">Page Title (English)</label>
                          <input
                            type="text"
                            value={policy.title.en}
                            onChange={(e) =>
                              setCmsData({
                                ...cmsData,
                                [policyKey]: { ...policy, title: { ...policy.title, en: e.target.value } },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-primary mb-1">Page Title (বাংলা - Bengali)</label>
                          <input
                            type="text"
                            value={policy.title.bn}
                            onChange={(e) =>
                              setCmsData({
                                ...cmsData,
                                [policyKey]: { ...policy, title: { ...policy.title, bn: e.target.value } },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
                          />
                        </div>
                      </div>

                      {/* Policy Sections */}
                      <div className="space-y-4 pt-2 border-t border-border-warm">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-primary uppercase">Policy Paragraphs</h4>
                          <button
                            onClick={() => {
                              const newSec = {
                                id: `sec-${Date.now()}`,
                                title: { en: "Section Heading", bn: "অনুচ্ছেদের শিরোনাম" },
                                content: { en: "Policy clause text...", bn: "নীতিমালার বিবরণ..." },
                              };
                              setCmsData({
                                ...cmsData,
                                [policyKey]: { ...policy, sections: [...policy.sections, newSec] },
                              });
                            }}
                            className="px-3 py-1 rounded-lg bg-primary text-on-primary text-[11px] font-bold cursor-pointer"
                          >
                            + Add Paragraph
                          </button>
                        </div>

                        {policy.sections.map((sec, sIdx) => (
                          <div key={sec.id || sIdx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-primary">Paragraph #{sIdx + 1}</span>
                              <button
                                onClick={() => {
                                  const updated = policy.sections.filter((_, i) => i !== sIdx);
                                  setCmsData({
                                    ...cmsData,
                                    [policyKey]: { ...policy, sections: updated },
                                  });
                                }}
                                className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <input
                                type="text"
                                placeholder="Heading (EN)"
                                value={sec.title.en}
                                onChange={(e) => {
                                  const updated = [...policy.sections];
                                  updated[sIdx].title.en = e.target.value;
                                  setCmsData({
                                    ...cmsData,
                                    [policyKey]: { ...policy, sections: updated },
                                  });
                                }}
                                className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                              />
                              <input
                                type="text"
                                placeholder="শিরোনাম (BN)"
                                value={sec.title.bn}
                                onChange={(e) => {
                                  const updated = [...policy.sections];
                                  updated[sIdx].title.bn = e.target.value;
                                  setCmsData({
                                    ...cmsData,
                                    [policyKey]: { ...policy, sections: updated },
                                  });
                                }}
                                className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                              />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <textarea
                                rows={3}
                                placeholder="Content (EN)"
                                value={sec.content.en}
                                onChange={(e) => {
                                  const updated = [...policy.sections];
                                  updated[sIdx].content.en = e.target.value;
                                  setCmsData({
                                    ...cmsData,
                                    [policyKey]: { ...policy, sections: updated },
                                  });
                                }}
                                className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                              />
                              <textarea
                                rows={3}
                                placeholder="বিবরণ (BN)"
                                value={sec.content.bn}
                                onChange={(e) => {
                                  const updated = [...policy.sections];
                                  updated[sIdx].content.bn = e.target.value;
                                  setCmsData({
                                    ...cmsData,
                                    [policyKey]: { ...policy, sections: updated },
                                  });
                                }}
                                className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 4: PRODUCTS CATALOG
            ========================================================================= */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
              <div>
                <h2 className="font-headline-sm text-lg font-bold text-primary">Products Catalog Manager</h2>
                <p className="text-xs text-muted-olive mt-0.5">
                  Manage inventory, pricing, feature flags, and add new bilingual product items.
                </p>
              </div>

              <button
                onClick={() => setIsAddProductOpen(true)}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <span className="material-symbols-outlined text-[18px]">add_box</span>
                <span>Add New Product</span>
              </button>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-surface-card p-4 rounded-xl border border-border-warm flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-olive text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Search products by title, Bangla name, SKU..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                />
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-subtle border-b border-border-warm text-muted-olive uppercase font-semibold">
                    <tr>
                      <th className="py-3 px-4">Item</th>
                      <th className="py-3 px-4">SKU</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Stock</th>
                      <th className="py-3 px-4">Featured</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-surface-subtle/50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-surface-warm relative overflow-hidden shrink-0 border border-border-warm">
                              {p.images?.[0]?.url && (
                                <img
                                  src={p.images[0].url}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-primary">{p.name}</p>
                              <p className="text-[11px] text-muted-olive font-bangla">{p.nameBn}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px]">{p.sku}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-surface-subtle border border-border-warm font-medium">
                            {p.categorySlug}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-primary">{formatPrice(p.price)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.inStock
                                ? "bg-success-leaf/10 text-success-leaf"
                                : "bg-destructive/10 text-destructive"
                            }`}
                          >
                            {p.inStock ? `${p.stockQuantity} in stock` : "Out of stock"}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {p.isFeatured ? (
                            <span className="text-amber-500 font-bold">★ Featured</span>
                          ) : (
                            <span className="text-muted-olive">-</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                            title="Delete Product"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 5: ORDERS MANAGER
            ========================================================================= */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
              <div>
                <h2 className="font-headline-sm text-lg font-bold text-primary">Customer Orders Manager</h2>
                <p className="text-xs text-muted-olive mt-0.5">
                  View, filter, and update customer order fulfillment statuses nationwide.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedOrderFilter}
                  onChange={(e) => setSelectedOrderFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold cursor-pointer"
                >
                  <option value="all">All Orders ({orders.length})</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Orders List Table */}
            <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
              <div className="p-4 border-b border-border-warm">
                <input
                  type="text"
                  placeholder="Search orders by customer name, phone number, or Order ID..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-subtle border-b border-border-warm text-muted-olive uppercase font-semibold">
                    <tr>
                      <th className="py-3 px-4">Order ID & Date</th>
                      <th className="py-3 px-4">Customer Details</th>
                      <th className="py-3 px-4">Delivery Address</th>
                      <th className="py-3 px-4">Items</th>
                      <th className="py-3 px-4">Total Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Update Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-surface-subtle/50">
                        <td className="py-3 px-4">
                          <p className="font-mono font-bold text-primary">{o.id}</p>
                          <p className="text-[10px] text-muted-olive">
                            {new Date(o.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-neutral-900">{o.customer?.fullName || "Customer"}</p>
                          <a
                            href={`tel:${o.customer?.phone}`}
                            className="text-[11px] text-primary hover:underline font-mono"
                          >
                            {o.customer?.phone}
                          </a>
                        </td>
                        <td className="py-3 px-4 text-muted-olive max-w-xs truncate">
                          {o.customer?.fullAddress}, {o.customer?.city || ""}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold">{o.items?.length || 1} items</span>
                        </td>
                        <td className="py-3 px-4 font-bold text-primary">{formatPrice(o.totalAmount)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              o.orderStatus === "delivered"
                                ? "bg-success-leaf/10 text-success-leaf"
                                : orderStatusColor(o.orderStatus)
                            }`}
                          >
                            {o.orderStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <select
                            value={o.orderStatus}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as any)}
                            className="text-[11px] px-2 py-1 rounded-lg border border-border-warm bg-white font-medium cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 6: SITE & SEO SETTINGS
            ========================================================================= */}
        {activeTab === "settings" && (
          <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-border-warm pb-3">
              <div>
                <h2 className="font-headline-sm text-lg font-bold text-primary">Store & Contact Settings</h2>
                <p className="text-xs text-muted-olive">Configure store branding, hotlines, shipping rates, and pixels.</p>
              </div>

              <button
                onClick={() => handleSaveCms()}
                disabled={isSavingCms}
                className="px-4 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {isSavingCms ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="material-symbols-outlined text-[16px]">save</span>
                )}
                <span>Save Settings</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Store Name (English)</label>
                <input
                  type="text"
                  value={cmsData.siteSettings.siteName.en}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      siteSettings: {
                        ...cmsData.siteSettings,
                        siteName: { ...cmsData.siteSettings.siteName, en: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Store Name (বাংলা - Bengali)</label>
                <input
                  type="text"
                  value={cmsData.siteSettings.siteName.bn}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      siteSettings: {
                        ...cmsData.siteSettings,
                        siteName: { ...cmsData.siteSettings.siteName, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Customer Hotline Phone</label>
                <input
                  type="text"
                  value={cmsData.siteSettings.hotline}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      siteSettings: { ...cmsData.siteSettings, hotline: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1">WhatsApp Number (e.g. 8801640305021)</label>
                <input
                  type="text"
                  value={cmsData.siteSettings.whatsappNumber}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      siteSettings: { ...cmsData.siteSettings, whatsappNumber: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Customer Support Email</label>
                <input
                  type="email"
                  value={cmsData.siteSettings.email}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      siteSettings: { ...cmsData.siteSettings, email: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Meta Pixel ID (Optional Analytics)</label>
                <input
                  type="text"
                  placeholder="e.g. 123456789012345"
                  value={cmsData.siteSettings.metaPixelId || ""}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      siteSettings: { ...cmsData.siteSettings, metaPixelId: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
                />
              </div>
            </div>

            {/* Shipping Rates */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-border-warm">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Inside Dhaka Fee (BDT)</label>
                <input
                  type="number"
                  value={cmsData.siteSettings.insideDhakaFee}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      siteSettings: { ...cmsData.siteSettings, insideDhakaFee: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Outside Dhaka Fee (BDT)</label>
                <input
                  type="number"
                  value={cmsData.siteSettings.outsideDhakaFee}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      siteSettings: { ...cmsData.siteSettings, outsideDhakaFee: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Free Shipping Min Qty</label>
                <input
                  type="number"
                  value={cmsData.siteSettings.freeShippingMinQty}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      siteSettings: { ...cmsData.siteSettings, freeShippingMinQty: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
                />
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 7: MEDIA LIBRARY
            ========================================================================= */}
        {activeTab === "media" && (
          <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
            <div>
              <h2 className="font-headline-sm text-lg font-bold text-primary">Cloudinary Media Library</h2>
              <p className="text-xs text-muted-olive mt-0.5">
                Upload images directly to high-speed CDN and copy permanent image URLs.
              </p>
            </div>

            <div className="p-8 border-2 border-dashed border-border-warm rounded-2xl text-center bg-surface-subtle hover:bg-surface-warm/50 transition-colors">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[32px]">cloud_upload</span>
              </div>
              <h3 className="font-bold text-primary text-sm mb-1">Upload image to Cloudinary CDN</h3>
              <p className="text-xs text-muted-olive mb-4">JPG, PNG, WEBP supported (Max 10MB)</p>

              <label className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all cursor-pointer inline-flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
                <span>Select & Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e)}
                />
              </label>

              {isUploadingImage && (
                <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-primary">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span>Uploading to Cloudinary...</span>
                </div>
              )}

              {uploadedImageUrl && (
                <div className="mt-6 p-4 rounded-xl bg-surface-card border border-border-warm max-w-lg mx-auto text-left space-y-2">
                  <p className="text-xs font-bold text-success-leaf">Upload Successful!</p>
                  <div className="aspect-video relative rounded-lg overflow-hidden border border-border-warm">
                    <img src={uploadedImageUrl} alt="Uploaded" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={uploadedImageUrl}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-border-warm bg-surface-subtle text-xs font-mono truncate"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(uploadedImageUrl);
                        showNotification("success", "Image URL copied to clipboard!");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold cursor-pointer"
                    >
                      Copy URL
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ADD NEW PRODUCT MODAL (BILINGUAL DUAL-FIELD) */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface-card rounded-2xl border border-border-warm max-w-2xl w-full p-6 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-border-warm pb-3">
              <h3 className="font-headline-sm text-lg font-bold text-primary">Add New Product to Store</h3>
              <button
                onClick={() => setIsAddProductOpen(false)}
                className="text-muted-olive hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-primary mb-1">Product Title (English)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Silicone Baby Feeding Bowl"
                    value={newProductForm.name}
                    onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-primary mb-1">পণ্যের নাম (বাংলা - Bengali)</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ফুড-গ্রেড সিলিকন বেবি ফিডিং বোল"
                    value={newProductForm.nameBn}
                    onChange={(e) => setNewProductForm({ ...newProductForm, nameBn: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-primary mb-1">Category</label>
                  <select
                    value={newProductForm.categorySlug}
                    onChange={(e) => {
                      const slug = e.target.value;
                      const bnNames: Record<string, string> = {
                        "baby-care": "বেবি কেয়ার ও ফিডিং",
                        "drinkware": "প্রিমিয়াম ওয়াটার বোতল",
                        "trending": "স্মার্ট লাইফস্টাইল গ্যাজেট",
                      };
                      setNewProductForm({
                        ...newProductForm,
                        categorySlug: slug,
                        categoryNameBn: bnNames[slug] || "লাইফস্টাইল",
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  >
                    <option value="baby-care">Baby Care & Feeding</option>
                    <option value="drinkware">Hydration & Drinkware</option>
                    <option value="trending">Smart Lifestyle Gadgets</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-primary mb-1">Selling Price (BDT)</label>
                  <input
                    type="number"
                    required
                    value={newProductForm.price}
                    onChange={(e) => setNewProductForm({ ...newProductForm, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-primary mb-1">Regular Price (BDT)</label>
                  <input
                    type="number"
                    value={newProductForm.compareAtPrice}
                    onChange={(e) => setNewProductForm({ ...newProductForm, compareAtPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-primary mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    value={newProductForm.stockQuantity}
                    onChange={(e) => setNewProductForm({ ...newProductForm, stockQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-primary mb-1">Material / Variety</label>
                  <input
                    type="text"
                    placeholder="e.g. Food Grade Silicone / BPA-Free"
                    value={newProductForm.bambooVariety}
                    onChange={(e) => setNewProductForm({ ...newProductForm, bambooVariety: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block font-bold text-primary mb-1">Product Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter image URL or upload below..."
                    value={uploadedImageUrl}
                    onChange={(e) => setUploadedImageUrl(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
                  />
                  <label className="px-3 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold cursor-pointer hover:bg-forest-deep flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">upload</span>
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e)}
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-border-warm flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border-warm text-muted-olive hover:text-primary font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-on-primary font-bold shadow hover:bg-forest-deep transition-all cursor-pointer"
                >
                  Create & Publish Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function orderStatusColor(status: Order["orderStatus"]) {
  switch (status) {
    case "shipped":
      return "bg-primary/10 text-primary";
    case "cancelled":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-amber-500/10 text-amber-600";
  }
}
