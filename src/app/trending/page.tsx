import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { TrendingView } from "@/components/offers/trending-view";

export const metadata: Metadata = {
  title: "Trending & Viral Products | Hot Picks - SimpleGrove",
  description:
    "Discover the most popular viral finds, smart living gadgets, and high-demand baby feeding essentials with cash on delivery across Bangladesh.",
  alternates: {
    canonical: "/trending",
  },
};

export default async function TrendingPage() {
  const products = await productService.getAllProducts();

  return <TrendingView products={products} />;
}
