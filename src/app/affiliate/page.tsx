import React from "react";
import { Metadata } from "next";
import { affiliateProducts } from "@/data/affiliate-products";
import { AffiliateShowcaseView } from "@/components/offers/affiliate-showcase-view";

export const metadata: Metadata = {
  title: "Affiliate & Partner Products Showcase - SimpleGrove",
  description:
    "Explore curated partner recommendations from Amazon, Daraz, and verified artisan brands. High-quality daily finds tested and recommended by SimpleGrove.",
  alternates: {
    canonical: "/affiliate",
  },
};

export default function AffiliatePage() {
  return <AffiliateShowcaseView products={affiliateProducts} />;
}
