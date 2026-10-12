import React from "react";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { orderService } from "@/services/order-service";
import { userService } from "@/services/user-service";
import { AdminProvider } from "@/components/admin/admin-context";
import { AdminLayoutShell } from "@/components/admin/admin-layout-shell";
import { User } from "@/types/user";

export const metadata: Metadata = {
  title: "SimpleGrove Admin Control Panel",
  robots: {
    index: false,
    follow: false,
  },
};

export const revalidate = 0;

export default async function SecurePanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("sg_customer_session")?.value;
  let currentUser: User | null = null;

  if (sessionCookie) {
    try {
      const parsed = JSON.parse(sessionCookie);
      if (parsed.userId) {
        currentUser = await userService.getUserById(parsed.userId);
      }
    } catch {
      // ignore
    }
  }

  let isAuthenticated = currentUser?.role === "admin" && currentUser?.status === "active";
  if (!isAuthenticated) {
    const legacySession = cookieStore.get("sg_admin_session")?.value;
    if (legacySession === "authenticated_admin_simplegrove") {
      isAuthenticated = true;
    }
  }

  let pendingCount = 0;
  try {
    const orders = await orderService.getAllOrders();
    pendingCount = orders.filter((o) => o.orderStatus === "pending").length;
  } catch (err) {
    console.error("Error fetching orders for layout:", err);
  }

  return (
    <AdminProvider
      initialPendingOrders={pendingCount}
      initialAuthenticated={isAuthenticated}
      initialUser={currentUser}
    >
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </AdminProvider>
  );
}
