import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PolicyClientView } from "@/components/policies/policy-client-view";

export const metadata: Metadata = {
  title: "Privacy Policy & Data Security",
  description: "SimpleGrove customer privacy policy and data security protection commitment.",
  alternates: {
    canonical: "/privacy-policy",
  },
  openGraph: {
    type: "website",
    title: "Privacy Policy & Data Security | SimpleGrove",
    description: "SimpleGrove customer privacy policy and data protection commitment.",
    url: "/privacy-policy",
  },
};

export const revalidate = 0;

export default async function PrivacyPolicyPage() {
  const cms = await cmsService.getCmsData();
  return <PolicyClientView policy={cms.privacyPage} />;
}
