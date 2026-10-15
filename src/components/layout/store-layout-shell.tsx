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

interface StoreLayoutShellProps {
  children: React.ReactNode;
}

export function StoreLayoutShell({ children }: StoreLayoutShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/secure-panel") || pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <div className="min-h-screen bg-surface w-full">{children}</div>;
  }

  return (
    <>
      <AnalyticsScripts />
      <Header />
      <main className="flex-1 pt-24 sm:pt-28 lg:pt-[148px]">{children}</main>
      <CartDrawer />
      <CartToast />
      <AuthModal />
      <WhatsAppBubble />
      <Footer />
    </>
  );
}
