import React from "react";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { orderService } from "@/services/order-service";
import { AdminProvider } from "@/components/admin/admin-context";
import { AdminLayoutShell } from "@/components/admin/admin-layout-shell";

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
  const isAuthenticated = cookieStore.get("sg_admin_session")?.value === "authenticated_admin_simplegrove";

  let pendingCount = 0;
  try {
    const orders = await orderService.getAllOrders();
    pendingCount = orders.filter((o) => o.orderStatus === "pending").length;
  } catch (err) {
    console.error("Error fetching orders for layout:", err);
  }

  return (
    <AdminProvider initialPendingOrders={pendingCount} initialAuthenticated={isAuthenticated}>
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </AdminProvider>
  );
}

