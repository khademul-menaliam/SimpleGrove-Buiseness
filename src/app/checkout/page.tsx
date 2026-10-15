import React from "react";
import { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata: Metadata = {
  title: "Fast Cash on Delivery Checkout",
  description:
    "Complete your order quickly and securely with 1-page checkout. Cash on delivery available nationwide across Bangladesh.",
  alternates: {
    canonical: "/checkout",
  },
  openGraph: {
    type: "website",
    title: "Fast Cash on Delivery Checkout | SimpleGrove",
    description: "Complete your order with seamless 1-page checkout and cash on delivery.",
    url: "/checkout",
  },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
