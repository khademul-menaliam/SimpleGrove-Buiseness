import React, { Suspense } from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { ShopCatalogClient } from "@/components/shop/shop-catalog-client";

export const metadata: Metadata = {
  title: "Shop Catalog | All Products - SimpleGrove",
  description:
    "Explore our complete catalog of baby feeding essentials, insulated drinkware, smart living gadgets, and artisanal decor. Fast nationwide delivery with cash on delivery.",
  alternates: {
    canonical: "/shop",
  },
};

export default async function ShopPage() {
  const products = await productService.getAllProducts();
  const categories = await productService.getAllCategories();

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-olive font-medium">Loading store catalog...</p>
        </div>
      }
    >
      <ShopCatalogClient initialProducts={products} categories={categories} />
    </Suspense>
  );
}
