import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PolicyClientView } from "@/components/policies/policy-client-view";

export const metadata: Metadata = {
  title: "Return & Refund Policy | SimpleGrove",
  description: "SimpleGrove 7-day return, replacement, and refund policy.",
};

export const revalidate = 0;

export default async function ReturnRefundPolicyAliasPage() {
  const cms = await cmsService.getCmsData();
  return <PolicyClientView policy={cms.returnRefundPage} />;
}
