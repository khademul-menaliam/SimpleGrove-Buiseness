import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { BestSellersView } from "@/components/offers/best-sellers-view";

export const metadata: Metadata = {
  title: "Best Sellers & Customer Favorites - SimpleGrove",
  description:
    "Explore top-rated bestsellers at SimpleGrove. Premium baby feeding bottles, leak-proof smart flasks, and durable everyday essentials trusted by thousands.",
  alternates: {
    canonical: "/best-sellers",
  },
};

export default async function BestSellersPage() {
  const products = await productService.getAllProducts();

  return <BestSellersView products={products} />;
}
