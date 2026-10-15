import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { ComboOffersView } from "@/components/offers/combo-offers-view";

import { cmsService } from "@/services/cms-service";
import { siteConfig } from "@/config/site";

export async function generateMetadata(): Promise<Metadata> {
  const [products, cmsData] = await Promise.all([
    productService.getAllProducts({ includeInactive: false }),
    cmsService.getCmsData(),
  ]);

  const comboProducts = products.filter((p) => p.isCombo);
  const siteName = cmsData.siteSettings?.siteName?.en || siteConfig.name;
  const promoImage =
    comboProducts[0]?.images[0]?.url ||
    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85";

  return {
    title: "Combo Offers & Value Bundles",
    description:
      "Explore curated bundle offers, baby feeding complete sets, and hydration combos. Save more with special bundle discounts and free nationwide shipping.",
    alternates: {
      canonical: "/combo-offers",
    },
    openGraph: {
      type: "website",
      siteName,
      title: `Combo Offers & Value Bundles | ${siteName}`,
      description: "Curated value bundles and combo sets with special discounts and free shipping.",
      url: "/combo-offers",
      images: [
        {
          url: promoImage,
          width: 1200,
          height: 630,
          alt: `${siteName} Combo Offers`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Combo Offers & Value Bundles | ${siteName}`,
      description: "Curated value bundles and combo sets with special discounts.",
      images: [promoImage],
    },
  };
}

export default async function ComboOffersPage() {
  const products = await productService.getAllProducts();

  return <ComboOffersView products={products} />;
}
