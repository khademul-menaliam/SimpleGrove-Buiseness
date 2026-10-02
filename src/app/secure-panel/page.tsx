import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { orderService } from "@/services/order-service";
import { OverviewView } from "@/components/admin/overview-view";

export const metadata: Metadata = {
  title: "Dashboard Overview | SimpleGrove Admin",
};

export const revalidate = 0;

export default async function SecureAdminPanelPage() {
  const [products, orders] = await Promise.all([
    productService.getAllProducts(),
    orderService.getAllOrders(),
  ]);

  return <OverviewView products={products} orders={orders} />;
}
