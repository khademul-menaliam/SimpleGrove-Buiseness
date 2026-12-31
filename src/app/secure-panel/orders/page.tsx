import React from "react";
import { Metadata } from "next";
import { orderService } from "@/services/order-service";
import { OrdersView } from "@/components/admin/orders-view";

export const metadata: Metadata = {
  title: "Orders Manager | SimpleGrove Admin",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function OrdersPage() {
  const orders = await orderService.getAllOrders({ forceRefresh: true });
  return <OrdersView initialOrders={orders} />;
}
