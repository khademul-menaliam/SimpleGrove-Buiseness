import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PolicyClientView } from "@/components/policies/policy-client-view";

export const metadata: Metadata = {
  title: "রিটার্ন ও রিফান্ড পলিসি | SimpleGrove",
  description: "SimpleGrove এর ৭ দিনের রিপ্লেসমেন্ট ও রিফান্ড নীতিমালা।",
};

export const revalidate = 0;

export default async function ReturnRefundPolicyAliasPage() {
  const cms = await cmsService.getCmsData();
  return <PolicyClientView policy={cms.returnRefundPage} />;
}
