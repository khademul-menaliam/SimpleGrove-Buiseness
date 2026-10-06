import React from "react";
import { Metadata } from "next";
import { productService } from "@/services/product-service";
import { FlashSaleView } from "@/components/offers/flash-sale-view";

export const metadata: Metadata = {
  title: "Flash Sale & Mega Deals | Limited-Time Offers - SimpleGrove",
  description:
    "Shop exclusive flash deals on baby feeding sets, thermal insulated drinkware, and smart lifestyle products. Extra savings with cash on delivery across Bangladesh.",
  alternates: {
    canonical: "/flash-sale",
  },
};

export default async function FlashSalePage() {
  const products = await productService.getAllProducts();

  return <FlashSaleView products={products} />;
}
