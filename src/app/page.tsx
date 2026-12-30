import React from "react";
import { productService } from "@/services/product-service";
import { cmsService } from "@/services/cms-service";
import { serializeProductCards, serializeCategory } from "@/lib/serializers";
import { HomeView } from "@/components/home/home-view";

export const revalidate = 60; // Cache for 60s with instant responses

export default async function HomePage() {
  const [allProducts, categories, cmsData] = await Promise.all([
    productService.getAllProducts(),
    productService.getAllCategories(),
    cmsService.getCmsData(),
  ]);

  return (
    <HomeView
      products={serializeProductCards(allProducts)}
      categories={categories.map(serializeCategory)}
      cms={cmsData}
    />
  );
}

