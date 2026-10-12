"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdmin } from "./admin-context";
import { useAuth } from "@/context/auth-context";
import { AuthCard } from "@/components/auth/auth-card";

interface AdminLayoutShellProps {
  children: React.ReactNode;
}

export function AdminLayoutShell({ children }: AdminLayoutShellProps) {
  const { isAuthenticated, isLoadingAuth, adminUser, statusMessage, pendingOrdersCount, logout } = useAdmin();
  const { user: currentAuthUser, logout: authLogout } = useAuth();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // If loading auth state
  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-surface">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-primary">Verifying Admin Authorization...</p>
      </div>
    );
  }

  // If unauthenticated: Modern Unified Login Gate
  if (!isAuthenticated) {
    // Case 1: Signed in as a customer account without admin privileges
    if (currentAuthUser && currentAuthUser.role !== "admin") {
      return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-surface">
          <div className="max-w-md w-full bg-surface-card rounded-2xl border border-border-warm p-8 shadow-xl text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-[32px]">shield_locked</span>
            </div>
            <h1 className="font-headline-md text-2xl font-bold text-primary">
              Access Restricted
            </h1>
            <p className="text-xs text-muted-olive mt-2">
              You are signed in as <strong className="text-primary">{currentAuthUser.name}</strong> ({currentAuthUser.email || currentAuthUser.phone}), but this account does not have administrator privileges.
            </p>
            <div className="mt-4 p-3 bg-surface-subtle border border-border-warm rounded-xl text-left text-xs text-muted-olive">
              <p className="font-semibold text-primary mb-1">To assign administrator access:</p>
              <p>For store security, administrator roles cannot be registered through the website. They must be assigned directly via a database SQL update.</p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                href="/"
                className="flex-1 py-2.5 px-4 rounded-xl bg-surface-subtle border border-border-warm text-xs font-semibold text-primary hover:bg-surface-warm transition-colors text-center"
              >
                Return to Store
              </Link>
              <button
                onClick={async () => {
                  await authLogout();
                  window.location.reload();
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-destructive/10 text-destructive text-xs font-semibold hover:bg-destructive/20 transition-colors cursor-pointer"
              >
                Sign Out / Switch Account
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Case 2: Not signed in: Standard unified login card with Forgot Password & OTP support
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-surface">
        <div className="max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-[32px]">admin_panel_settings</span>
            </div>
            <h1 className="font-headline-md text-2xl font-bold text-primary">
              SimpleGrove Admin Portal
            </h1>
            <p className="text-xs text-muted-olive mt-1">
              Please sign in with your administrator account credentials.
            </p>
          </div>

          <AuthCard
            defaultMode="login"
            onSuccess={() => {
              window.location.reload();
            }}
          />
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
    { href: "/secure-panel/media", label: "Media Library", icon: "photo_library" },
    { href: "/secure-panel/settings", label: "Store & Brand Settings", icon: "settings" },
  ];

  const getPageTitle = () => {
    const matched = navItems.find((item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href)));
    return matched ? matched.label : "Admin Panel";
  };

  const activeAdmin = adminUser || currentAuthUser;

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Toast Notification Alert */}
      {statusMessage && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl border shadow-lg flex items-center gap-3 transition-all animate-in slide-in-from-top-2 ${
            statusMessage.type === "success"
              ? "bg-forest-light text-forest-deep border-primary/20"
              : "bg-destructive/10 text-destructive border-destructive/20"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {statusMessage.type === "success" ? "check_circle" : "error"}
          </span>
          <span className="text-xs font-semibold">{statusMessage.text}</span>
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar Navigation */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-surface-card border-r border-border-warm flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-16 px-6 border-b border-border-warm flex items-center justify-between">
          <Link href="/secure-panel" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center font-bold text-sm">
              SG
            </div>
            <div>
              <span className="font-headline-sm text-base font-bold text-primary block leading-none">
                SimpleGrove
              </span>
              <span className="text-[10px] text-muted-olive font-medium tracking-wider uppercase block mt-0.5">
                Admin Panel
              </span>
            </div>
          </Link>

          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-muted-olive hover:text-primary hover:bg-surface-subtle"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Navigation Items List */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="px-3 text-[10px] font-bold text-muted-olive uppercase tracking-wider mb-2">
            Store Management
          </p>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-primary text-on-primary shadow-xs font-semibold"
                      : "text-primary/80 hover:bg-surface-subtle hover:text-primary"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[20px]">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive
                          ? "bg-surface-card text-primary"
                          : "bg-primary text-on-primary"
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
          {activeAdmin && (
            <div className="px-3 py-2 rounded-xl bg-surface-subtle border border-border-warm text-left mb-2">
              <div className="text-xs font-bold text-primary truncate">{activeAdmin.name}</div>
              <div className="text-[11px] text-muted-olive truncate">{activeAdmin.email || activeAdmin.phone}</div>
              <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary">
                Administrator
              </span>
            </div>
          )}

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
