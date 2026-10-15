import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PolicyClientView } from "@/components/policies/policy-client-view";

export const metadata: Metadata = {
  title: "7-Day Return & Refund Policy",
  description: "SimpleGrove 7-day return, replacement, and hassle-free refund policy for customer satisfaction.",
  alternates: {
    canonical: "/return-refund-policy",
  },
  openGraph: {
    type: "website",
    title: "7-Day Return & Refund Policy | SimpleGrove",
    description: "SimpleGrove 7-day return, replacement, and hassle-free refund policy.",
    url: "/return-refund-policy",
  },
};

export const revalidate = 0;

export default async function ReturnRefundPolicyAliasPage() {
  const cms = await cmsService.getCmsData();
  return <PolicyClientView policy={cms.returnRefundPage} />;
}
