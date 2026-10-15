import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PolicyClientView } from "@/components/policies/policy-client-view";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি | SimpleGrove Privacy Policy",
  description: "SimpleGrove গ্রাহকদের ব্যক্তিগত তথ্য সুরক্ষার প্রতিশ্রুতি ও নীতিমালা।",
};

export const revalidate = 0;

export default async function PrivacyPolicyPage() {
  const cms = await cmsService.getCmsData();
  return <PolicyClientView policy={cms.privacyPage} />;
}
