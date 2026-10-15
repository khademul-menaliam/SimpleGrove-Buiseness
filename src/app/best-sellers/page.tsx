import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { BestSellersView } from "@/components/offers/best-sellers-view";

import { cmsService } from "@/services/cms-service";
import { siteConfig } from "@/config/site";

export async function generateMetadata(): Promise<Metadata> {
  const [products, cmsData] = await Promise.all([
    productService.getAllProducts({ includeInactive: false }),
    cmsService.getCmsData(),
  ]);

  const bestSellerProducts = products.filter((p) => p.isBestSeller);
  const siteName = cmsData.siteSettings?.siteName?.en || siteConfig.name;
  const promoImage =
    bestSellerProducts[0]?.images[0]?.url ||
    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85";

  return {
    title: "Best Sellers & Customer Favorites",
    description:
      "Explore top-rated bestsellers at SimpleGrove. Premium baby feeding bottles, leak-proof smart flasks, and durable everyday essentials trusted by thousands.",
    alternates: {
      canonical: "/best-sellers",
    },
    openGraph: {
      type: "website",
      siteName,
      title: `Best Sellers & Customer Favorites | ${siteName}`,
      description: "Explore top-rated bestsellers and everyday essentials trusted by thousands.",
      url: "/best-sellers",
      images: [
        {
          url: promoImage,
          width: 1200,
          height: 630,
          alt: `${siteName} Best Sellers`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Best Sellers & Customer Favorites | ${siteName}`,
      description: "Explore top-rated customer favorites and bestsellers.",
      images: [promoImage],
    },
  };
}

export default async function BestSellersPage() {
  const products = await productService.getAllProducts();

  return <BestSellersView products={products} />;
}
