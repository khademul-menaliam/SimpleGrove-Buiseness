import React from "react";
import { Metadata } from "next";
import { orderService } from "@/services/order-service";
import { userService } from "@/services/user-service";
import { getSessionFromCookies } from "@/lib/session";
import { AdminProvider } from "@/components/admin/admin-context";
import { AdminLayoutShell } from "@/components/admin/admin-layout-shell";
import { AdminLoginView } from "@/components/admin/admin-login-view";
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
  const session = await getSessionFromCookies();
  let currentUser: User | null = null;

  if (session?.userId) {
    currentUser = await userService.getUserById(session.userId);
  }

  // Render dedicated Admin Login screen when not signed in as an active admin
  if (!currentUser || currentUser.role !== "admin" || currentUser.status !== "active") {
    return <AdminLoginView />;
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
      initialAuthenticated={true}
      initialUser={currentUser}
    >
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </AdminProvider>
  );
}
