import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PolicyClientView } from "@/components/policies/policy-client-view";

export const metadata: Metadata = {
  title: "Privacy Policy | SimpleGrove",
  description: "SimpleGrove customer privacy policy and data security protection commitment.",
};

export const revalidate = 0;

export default async function PrivacyPolicyPage() {
  const cms = await cmsService.getCmsData();
  return <PolicyClientView policy={cms.privacyPage} />;
}
