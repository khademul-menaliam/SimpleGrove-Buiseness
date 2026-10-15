import React from "react";
import { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata: Metadata = {
  title: "ক্যাশ অন ডেলিভারি চেকআউট | নিরাপদ অর্ডার",
  description:
    "সহজ ও দ্রুত ১-পৃষ্ঠা চেকআউটের মাধ্যমে কোনো রেজিস্ট্রেশন ছাড়াই আপনার অর্ডার সম্পন্ন করুন। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা।",
  alternates: {
    canonical: "/checkout",
  },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
