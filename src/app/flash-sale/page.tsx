import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { FlashSaleView } from "@/components/offers/flash-sale-view";

import { cmsService } from "@/services/cms-service";
import { siteConfig } from "@/config/site";

export async function generateMetadata(): Promise<Metadata> {
  const [products, cmsData] = await Promise.all([
    productService.getAllProducts({ includeInactive: false }),
    cmsService.getCmsData(),
  ]);

  const flashProducts = products.filter((p) => p.isFlashSale);
  const siteName = cmsData.siteSettings?.siteName?.en || siteConfig.name;
  const promoImage =
    flashProducts[0]?.images[0]?.url ||
    "https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=1200&h=630&q=85";

  return {
    title: "Flash Sale & Limited-Time Deals",
    description:
      "Shop exclusive flash deals on baby feeding sets, thermal insulated drinkware, and smart lifestyle products. Extra savings with cash on delivery across Bangladesh.",
    alternates: {
      canonical: "/flash-sale",
    },
    openGraph: {
      type: "website",
      siteName,
      title: `Flash Sale & Limited-Time Deals | ${siteName}`,
      description: "Exclusive limited-time flash discounts on daily lifestyle and baby essentials.",
      url: "/flash-sale",
      images: [
        {
          url: promoImage,
          width: 1200,
          height: 630,
          alt: `${siteName} Flash Deals`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Flash Sale & Limited-Time Deals | ${siteName}`,
      description: "Exclusive limited-time flash discounts on daily essentials.",
      images: [promoImage],
    },
  };
}

export default async function FlashSalePage() {
  const products = await productService.getAllProducts();

  return <FlashSaleView products={products} />;
}
