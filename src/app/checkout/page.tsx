import React from "react";
import { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata: Metadata = {
  title: "Cash on Delivery Checkout | SimpleGrove",
  description:
    "Complete your order quickly and securely with 1-page checkout. Cash on delivery available nationwide across Bangladesh.",
  alternates: {
    canonical: "/checkout",
  },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
