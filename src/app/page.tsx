import React from "react";
import { productService } from "@/services/product-service";
import { HomeView } from "@/components/home/home-view";

export default async function HomePage() {
  const allProducts = await productService.getAllProducts();
  const categories = await productService.getAllCategories();

  return <HomeView products={allProducts} categories={categories} />;
}
