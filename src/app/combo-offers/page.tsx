import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { ComboOffersView } from "@/components/offers/combo-offers-view";

export const metadata: Metadata = {
  title: "Combo Offers & Value Bundles | Save More - SimpleGrove",
  description:
    "Explore curated bundle offers, baby feeding complete sets, and hydration combos. Save more with special bundle discounts and free nationwide shipping.",
  alternates: {
    canonical: "/combo-offers",
  },
};

export default async function ComboOffersPage() {
  const products = await productService.getAllProducts();

  return <ComboOffersView products={products} />;
}
