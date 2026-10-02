import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { orderService } from "@/services/order-service";
import { cmsService } from "@/services/cms-service";
import { AdminPanelClient } from "./admin-panel-client";

export const metadata: Metadata = {
  title: "SimpleGrove Admin Control Panel",
  robots: {
    index: false,
    follow: false,
  },
};

export const revalidate = 0;

export default async function SecureAdminPanelPage() {
  const [products, orders, cmsData] = await Promise.all([
    productService.getAllProducts(),
    orderService.getAllOrders(),
    cmsService.getCmsData(),
  ]);

  return <AdminPanelClient initialProducts={products} initialOrders={orders} initialCms={cmsData} />;
}

