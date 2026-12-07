"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CartToast } from "@/components/cart/cart-toast";
import { WhatsAppBubble } from "@/components/layout/whatsapp-bubble";
import { AuthModal } from "@/components/auth/auth-modal";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { CookieConsent } from "@/components/layout/cookie-consent";

interface StoreLayoutShellProps {
  children: React.ReactNode;
}

export function StoreLayoutShell({ children }: StoreLayoutShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/secure-panel") || pathname?.startsWith("/admin");
  const isAccountRoute = pathname?.startsWith("/account");

  if (isAdminRoute) {
    return <div className="min-h-screen bg-surface w-full">{children}</div>;
  }

  return (
    <>
      <AnalyticsScripts />
      {!isAccountRoute && <Header />}
      <main className="flex-1 w-full max-w-full overflow-x-hidden">{children}</main>
      <CartDrawer />
      <CartToast />
      <AuthModal />
      <WhatsAppBubble />
      <CookieConsent />
      {!isAccountRoute && <Footer />}
    </>
  );
}
