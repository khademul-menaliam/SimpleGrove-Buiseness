"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdmin } from "./admin-context";

interface AdminLayoutShellProps {
  children: React.ReactNode;
}

export function AdminLayoutShell({ children }: AdminLayoutShellProps) {
  const { isAuthenticated, isLoadingAuth, statusMessage, pendingOrdersCount, login, logout } = useAdmin();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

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
    const handleLoginForm = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmittingAuth(true);
      setAuthError("");
      const result = await login(password);
      if (!result.success) {
        setAuthError(result.message || "Invalid Admin Password. Please try again.");
      }
      setIsSubmittingAuth(false);
    };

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

          <form onSubmit={handleLoginForm} className="space-y-4">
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
                className="w-full px-4 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmittingAuth}
              className="w-full py-3 rounded-xl bg-primary text-on-primary font-bold text-sm shadow hover:bg-forest-deep transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSubmittingAuth ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">lock_open</span>
                  <span>Unlock Admin Panel</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/secure-panel", label: "Dashboard", icon: "dashboard", exact: true },
    { href: "/secure-panel/homepage-cms", label: "Homepage CMS", icon: "home_app_logo" },
    { href: "/secure-panel/pages-cms", label: "Pages & Policies", icon: "article" },
    { href: "/secure-panel/categories", label: "Categories Architecture", icon: "category" },
    { href: "/secure-panel/products", label: "Products Catalog", icon: "inventory_2" },
    {
      href: "/secure-panel/orders",
      label: "Orders Manager",
      icon: "shopping_bag",
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    { href: "/secure-panel/users", label: "Customer Accounts", icon: "group" },
    { href: "/secure-panel/settings", label: "Site Settings", icon: "settings" },
    { href: "/secure-panel/media", label: "Media Library", icon: "photo_library" },
  ];

  const getPageTitle = () => {
    if (pathname === "/secure-panel") return "Dashboard Overview";
    if (pathname.startsWith("/secure-panel/homepage-cms")) return "Homepage Bilingual CMS";
    if (pathname.startsWith("/secure-panel/pages-cms")) return "Pages & Policies CMS";
    if (pathname.startsWith("/secure-panel/categories")) return "Category & Subcategory Architecture";
    if (pathname.startsWith("/secure-panel/products")) return "Products Catalog & Inventory";
    if (pathname.startsWith("/secure-panel/orders")) return "Customer Orders Manager";
    if (pathname.startsWith("/secure-panel/users")) return "Customer Accounts & Order History";
    if (pathname.startsWith("/secure-panel/settings")) return "Global Store Settings";
    if (pathname.startsWith("/secure-panel/media")) return "Cloudinary Media Asset Library";
    return "Admin Panel";
  };

  return (
    <div className="min-h-screen bg-surface-subtle text-on-surface flex">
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

      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-surface-card border-r border-border-warm flex flex-col justify-between transition-transform duration-300 ease-in-out shrink-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Top Brand Section */}
        <div>
          <div className="h-16 px-5 border-b border-border-warm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold shadow-xs">
                <span className="material-symbols-outlined text-[20px]">store</span>
              </div>
              <div>
                <span className="font-headline-md text-base font-bold text-primary block leading-tight">SimpleGrove</span>
                <span className="text-[10px] font-bold text-muted-olive uppercase tracking-wider">CMS Admin Panel</span>
              </div>
            </div>

            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-muted-olive hover:text-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            <p className="px-3 pt-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-olive">
              Management Menu
            </p>
            {navItems.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-primary text-on-primary shadow-xs"
                      : "text-neutral-700 hover:bg-surface-warm hover:text-primary"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`material-symbols-outlined text-[20px] ${isActive ? "text-on-primary" : "text-primary"}`}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive ? "bg-white text-primary" : "bg-amber-500 text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-border-warm space-y-2">
          <Link
            href="/"
            target="_blank"
            className="w-full px-3.5 py-2 rounded-xl bg-surface-subtle border border-border-warm text-xs font-semibold text-primary hover:bg-surface-warm transition-colors flex items-center justify-center gap-2 shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            <span>View Live Store</span>
          </Link>

          <button
            onClick={logout}
            className="w-full px-3.5 py-2 rounded-xl bg-destructive/10 text-destructive text-xs font-semibold hover:bg-destructive/20 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-surface-card border-b border-border-warm px-4 sm:px-8 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-surface-subtle border border-border-warm text-primary hover:bg-surface-warm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>

            <div>
              <h1 className="font-headline-sm text-base sm:text-lg font-bold text-primary capitalize leading-tight">
                {getPageTitle()}
              </h1>
              <p className="text-[11px] text-muted-olive hidden sm:block">
                SimpleGrove Store Administration
              </p>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
