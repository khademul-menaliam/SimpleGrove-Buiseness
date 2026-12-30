"use client";

import React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartToast } from "@/components/cart/cart-toast";
import { WhatsAppBubble } from "@/components/layout/whatsapp-bubble";
import { BackToTop } from "@/components/layout/back-to-top";
import { Category } from "@/types/category";

// Defer non-critical modals, cookie banner, and analytics scripts to shrink initial JS bundle
const CartDrawer = dynamic(
  () => import("@/components/cart/cart-drawer").then((m) => m.CartDrawer),
  { ssr: false }
);
const AuthModal = dynamic(
  () => import("@/components/auth/auth-modal").then((m) => m.AuthModal),
  { ssr: false }
);
const AnalyticsScripts = dynamic(
  () => import("@/components/analytics/analytics-scripts").then((m) => m.AnalyticsScripts),
  { ssr: false }
);
const CookieConsent = dynamic(
  () => import("@/components/layout/cookie-consent").then((m) => m.CookieConsent),
  { ssr: false }
);

interface PublicSiteSettings {
  streetAddress?: string;
  city?: string;
  country?: string;
  address?: { en: string; bn: string };
  hotline?: string;
  whatsappNumber?: string;
  email?: string;
}

interface StoreLayoutShellProps {
  children: React.ReactNode;
  initialCategories?: Category[];
  initialSiteSettings?: PublicSiteSettings | null;
}

export function StoreLayoutShell({
  children,
  initialCategories,
  initialSiteSettings,
}: StoreLayoutShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/secure-panel") || pathname?.startsWith("/admin");
  const isAccountRoute =
    pathname?.startsWith("/account") ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/checkout";

  if (isAdminRoute) {
    return <div className="min-h-screen bg-surface w-full">{children}</div>;
  }

  return (
    <>
      <AnalyticsScripts />
      {!isAccountRoute && <Header initialCategories={initialCategories} />}
      <main className="flex-1 w-full max-w-full overflow-x-hidden">{children}</main>
      <CartDrawer />
      <CartToast />
      <AuthModal />
      {!isAccountRoute && <BackToTop />}
      {!isAccountRoute && <WhatsAppBubble />}
      <CookieConsent />
      {!isAccountRoute && (
        <Footer
          initialCategories={initialCategories}
          initialSiteSettings={initialSiteSettings}
        />
      )}
    </>
  );
}
