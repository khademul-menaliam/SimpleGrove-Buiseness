import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { TrendingView } from "@/components/offers/trending-view";

import { cmsService } from "@/services/cms-service";
import { siteConfig } from "@/config/site";

export async function generateMetadata(): Promise<Metadata> {
  const [products, cmsData] = await Promise.all([
    productService.getAllProducts({ includeInactive: false }),
    cmsService.getCmsData(),
  ]);

  const trendingProducts = products.filter((p) => p.isFeatured || p.isBestSeller || p.categorySlug === "trending");
  const siteName = cmsData.siteSettings?.siteName?.en || siteConfig.name;
  const promoImage =
    trendingProducts[0]?.images[0]?.url ||
    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85";

  return {
    title: "Trending & Viral Hot Picks",
    description:
      "Discover the most popular viral finds, smart living gadgets, and high-demand baby feeding essentials with cash on delivery across Bangladesh.",
    alternates: {
      canonical: "/trending",
    },
    openGraph: {
      type: "website",
      siteName,
      title: `Trending & Viral Hot Picks | ${siteName}`,
      description: "Discover viral finds, smart living gadgets, and high-demand daily essentials.",
      url: "/trending",
      images: [
        {
          url: promoImage,
          width: 1200,
          height: 630,
          alt: `${siteName} Trending Items`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Trending & Viral Hot Picks | ${siteName}`,
      description: "Discover viral finds and high-demand daily essentials.",
      images: [promoImage],
    },
  };
}

export default async function TrendingPage() {
  const products = await productService.getAllProducts();

  return <TrendingView products={products} />;
}
