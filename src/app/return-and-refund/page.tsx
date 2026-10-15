import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PolicyClientView } from "@/components/policies/policy-client-view";

export const metadata: Metadata = {
  title: "7-Day Return & Refund Policy",
  description: "SimpleGrove 7-day return, replacement, and refund policy.",
  alternates: {
    canonical: "/return-and-refund",
  },
  openGraph: {
    type: "website",
    title: "7-Day Return & Refund Policy | SimpleGrove",
    description: "SimpleGrove 7-day return, replacement, and refund policy.",
    url: "/return-and-refund",
  },
};

export const revalidate = 0;

export default async function ReturnAndRefundPage() {
  const cms = await cmsService.getCmsData();
  return <PolicyClientView policy={cms.returnRefundPage} />;
}
