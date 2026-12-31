"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAdmin } from "./admin-context";
import { useAuth } from "@/context/auth-context";
import {
  LayoutDashboard,
  Home,
  FileText,
  Layers,
  Package,
  ShoppingBag,
  Users,
  Image as ImageIcon,
  Settings,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Bell,
  ChevronRight,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

interface AdminLayoutShellProps {
  children: React.ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  badge?: number;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export function AdminLayoutShell({ children }: AdminLayoutShellProps) {
  const router = useRouter();
  const { isAuthenticated, isLoadingAuth, adminUser, statusMessage, clearNotification, pendingOrdersCount, logout } = useAdmin();
  const { user: currentAuthUser, logout: authLogout } = useAuth();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Redirect unauthenticated users to storefront login
  useEffect(() => {
    if (!isLoadingAuth && !isAuthenticated) {
      router.replace("/account");
    }
  }, [isLoadingAuth, isAuthenticated, router]);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoadingAuth || !isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#f4f5f7]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-primary">
          {isLoadingAuth ? "Verifying Admin Authorization..." : "Redirecting to login..."}
        </p>
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      await authLogout();
      await logout();
    } finally {
      window.location.href = "/";
    }
  };

  const navGroups: NavGroup[] = [
    {
      title: "Overview",
      items: [
        { href: "/secure-panel", label: "Dashboard", icon: LayoutDashboard, exact: true },
      ],
    },
    {
      title: "E-Commerce",
      items: [
        {
          href: "/secure-panel/orders",
          label: "Orders",
          icon: ShoppingBag,
          badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
        },
        { href: "/secure-panel/products", label: "Products", icon: Package },
        { href: "/secure-panel/categories", label: "Categories", icon: Layers },
        { href: "/secure-panel/users", label: "Customers", icon: Users },
      ],
    },
    {
      title: "Content & Media",
      items: [
        { href: "/secure-panel/homepage-cms", label: "Homepage Banners", icon: Home },
        { href: "/secure-panel/pages-cms", label: "Site Pages & FAQ", icon: FileText },
        { href: "/secure-panel/media", label: "Media Library", icon: ImageIcon },
      ],
    },
    {
      title: "System",
      items: [
        { href: "/secure-panel/settings", label: "Store Settings", icon: Settings },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);

  const getPageTitle = () => {
    const matched = allNavItems.find((item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href)));
    return matched ? matched.label : "Admin Panel";
  };

  const activeAdmin = adminUser || currentAuthUser;
  const adminInitials = (activeAdmin?.name || "A")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="admin-theme min-h-screen flex bg-[#f4f5f7] text-gray-900">
      {/* Toast Notification Alert */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-5 right-5 z-[70] max-w-sm w-[calc(100%-2.5rem)] bg-white rounded-xl border border-gray-200 border-l-4 shadow-xl p-3.5 flex items-start gap-3 transition-all animate-in slide-in-from-top-2 ${
            statusMessage.type === "success"
              ? "border-l-emerald-500"
              : "border-l-rose-500"
          }`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              statusMessage.type === "success"
                ? "bg-emerald-50 text-emerald-600"
                : "bg-rose-50 text-rose-600"
            }`}
          >
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-4.5 h-4.5" />
            ) : (
              <AlertCircle className="w-4.5 h-4.5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-gray-900">
              {statusMessage.type === "success" ? "Success" : "Action Failed"}
            </p>
            <p className="text-xs text-gray-600 mt-0.5 leading-snug break-words">
              {statusMessage.text}
            </p>
          </div>
          <button
            type="button"
            onClick={clearNotification}
            aria-label="Dismiss notification"
            className="p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Rocker-Style Fixed Collapsible Vertical Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-white border-r border-gray-200/90 flex flex-col transition-all duration-300 ease-in-out lg:translate-x-0 shadow-xs lg:shadow-none ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${isCollapsed ? "lg:w-[76px] w-64" : "w-64"}`}
      >
        {/* Sidebar Brand Header */}
        <div className={`h-16 border-b border-gray-200/80 flex items-center justify-between shrink-0 ${isCollapsed ? "lg:justify-center px-3" : "px-5"}`}>
          <Link href="/secure-panel" className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
              SG
            </div>
            <div className={`min-w-0 ${isCollapsed ? "lg:hidden" : ""}`}>
              <span className="text-[15px] font-bold text-gray-900 block leading-none tracking-tight truncate">
                SimpleGrove
              </span>
              <span className="text-[10px] text-gray-500 font-medium tracking-wider uppercase block mt-1">
                Admin Suite
              </span>
            </div>
          </Link>

          <button
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grouped Vertical Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p
                className={`px-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ${
                  isCollapsed ? "lg:hidden" : ""
                }`}
              >
                {group.title}
              </p>

              <nav className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                  const ItemIcon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsSidebarOpen(false)}
                      title={isCollapsed ? item.label : undefined}
                      className={`group relative flex items-center ${
                        isCollapsed ? "lg:justify-center lg:px-2" : "justify-between px-3"
                      } py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                        isActive
                          ? "bg-blue-50 text-blue-600 font-semibold"
                          : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
                      }`}
                    >
                      {/* Rocker-style left active indicator */}
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-blue-600" />
                      )}

                      <div className={`flex items-center gap-3 min-w-0 ${isCollapsed ? "lg:gap-0" : ""}`}>
                        <ItemIcon
                          className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                            isActive ? "text-blue-600" : "text-gray-400 group-hover:text-gray-700"
                          }`}
                        />
                        <span className={`truncate ${isCollapsed ? "lg:hidden" : ""}`}>{item.label}</span>
                      </div>

                      {item.badge !== undefined && (
                        <span
                          className={`${
                            isCollapsed
                              ? "lg:absolute lg:top-1 lg:right-1 lg:w-2 lg:h-2 lg:p-0 lg:text-[0px]"
                              : "px-2 py-0.5 text-[10px]"
                          } rounded-full font-bold bg-amber-500 text-white shrink-0`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Sidebar Bottom Actions */}
        <div className="p-3 border-t border-gray-200/80 space-y-1.5 shrink-0">
          <Link
            href="/"
            target="_blank"
            title={isCollapsed ? "View Live Store" : undefined}
            className={`w-full py-2 rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-200/80 text-xs font-semibold text-gray-700 transition-colors flex items-center justify-center gap-2 ${
              isCollapsed ? "lg:px-2" : "px-3"
            }`}
          >
            <ExternalLink className="w-4 h-4 shrink-0 text-gray-500" />
            <span className={isCollapsed ? "lg:hidden" : ""}>View Live Store</span>
          </Link>

          <button
            onClick={handleLogout}
            title={isCollapsed ? "Logout" : undefined}
            className={`w-full py-2 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              isCollapsed ? "lg:px-2" : "px-3"
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className={isCollapsed ? "lg:hidden" : ""}>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 min-h-screen transition-[padding] duration-300 ease-in-out ${
          isCollapsed ? "lg:pl-[76px]" : "lg:pl-64"
        }`}
      >
        {/* Sticky Top Utility Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200/90 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Drawer Trigger */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open sidebar menu"
              className="lg:hidden p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              onClick={() => setIsCollapsed((prev) => !prev)}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:inline-flex p-2 rounded-lg border border-gray-200/80 text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>

            {/* Breadcrumb / Page Title */}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Link href="/secure-panel" className="hover:text-blue-600 transition-colors hidden sm:inline">
                  Admin
                </Link>
                <ChevronRight className="w-3.5 h-3.5 hidden sm:inline" />
                <span className="text-sm sm:text-base font-bold text-gray-900 truncate">
                  {getPageTitle()}
                </span>
              </div>
            </div>
          </div>

          {/* Right Utilities */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/secure-panel/orders"
              aria-label="Pending orders notifications"
              className="relative p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {pendingOrdersCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {pendingOrdersCount}
                </span>
              )}
            </Link>

            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-semibold text-gray-700 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
              <span>Storefront</span>
            </Link>

            {/* Admin Profile Dropdown */}
            {activeAdmin && (
              <div ref={profileRef} className="relative pl-2 sm:pl-3 border-l border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsProfileOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 rounded-lg py-1 pr-1 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {adminInitials}
                  </div>
                  <div className="hidden md:block text-left leading-tight">
                    <div className="text-xs font-semibold text-gray-900 truncate max-w-[130px]">
                      {activeAdmin.name}
                    </div>
                    <div className="text-[10px] text-gray-500">Administrator</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 hidden md:block" />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-gray-200 shadow-lg py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-gray-100">
                      <p className="text-xs font-bold text-gray-900 truncate">{activeAdmin.name}</p>
                      <p className="text-[11px] text-gray-500 truncate">{activeAdmin.email || activeAdmin.phone}</p>
                    </div>
                    <Link
                      href="/secure-panel/settings"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-700 hover:bg-gray-50"
                    >
                      <Settings className="w-4 h-4 text-gray-400" />
                      <span>Store Settings</span>
                    </Link>
                    <Link
                      href="/"
                      target="_blank"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-700 hover:bg-gray-50"
                    >
                      <ExternalLink className="w-4 h-4 text-gray-400" />
                      <span>View Live Store</span>
                    </Link>
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Page Content Workspace */}
        <main className="p-4 sm:p-6 flex-1 w-full max-w-[1600px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
