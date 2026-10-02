import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { orderService } from "@/services/order-service";
import { AdminPanelClient } from "./admin-panel-client";

export const metadata: Metadata = {
  title: "SimpleGrove সিকিউর অ্যাডমিন কন্ট্রোল প্যানেল",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SecureAdminPanelPage() {
  const [products, orders] = await Promise.all([
    productService.getAllProducts(),
    orderService.getAllOrders(),
  ]);

  return <AdminPanelClient initialProducts={products} initialOrders={orders} />;
}
