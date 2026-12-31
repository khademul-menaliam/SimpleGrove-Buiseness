import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { ProductsView } from "@/components/admin/products-view";

export const metadata: Metadata = {
  title: "Products Catalog | SimpleGrove Admin",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    productService.getAllProducts({ includeInactive: true }),
    productService.getAllCategories(true),
  ]);
  return <ProductsView initialProducts={products} initialCategories={categories} />;
}
