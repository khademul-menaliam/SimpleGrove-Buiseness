import React, { Suspense } from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { ShopCatalogClient } from "@/components/shop/shop-catalog-client";

import { cmsService } from "@/services/cms-service";
import { serializeProductCards, serializeCategory } from "@/lib/serializers";
import { siteConfig } from "@/config/site";

export async function generateMetadata(): Promise<Metadata> {
  const [products, cmsData] = await Promise.all([
    productService.getAllProducts({ includeInactive: false }),
    cmsService.getCmsData(),
  ]);

  const siteName = cmsData.siteSettings?.siteName?.en || siteConfig.name;
  const promoImage =
    products[0]?.images[0]?.url ||
    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85";

  return {
    title: "Shop All Products & Daily Essentials",
    description:
      "Explore our complete catalog of baby feeding essentials, insulated drinkware, smart living gadgets, and daily home essentials with cash on delivery across Bangladesh.",
    alternates: {
      canonical: "/shop",
    },
    openGraph: {
      type: "website",
      siteName,
      title: `Shop All Products & Daily Essentials | ${siteName}`,
      description:
        "Explore baby feeding essentials, insulated drinkware, and smart living finds with fast nationwide cash on delivery.",
      url: "/shop",
      images: [
        {
          url: promoImage,
          width: 1200,
          height: 630,
          alt: `${siteName} Products Catalog`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Shop All Products & Daily Essentials | ${siteName}`,
      description: "Explore curated daily lifestyle and baby essentials with nationwide delivery.",
      images: [promoImage],
    },
  };
}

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
      <ShopCatalogClient
        initialProducts={serializeProductCards(products)}
        categories={categories.map(serializeCategory)}
      />
    </Suspense>
  );
}
