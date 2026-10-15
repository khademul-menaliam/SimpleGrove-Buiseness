import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PolicyClientView } from "@/components/policies/policy-client-view";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for purchasing and using SimpleGrove services.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    type: "website",
    title: "Terms & Conditions | SimpleGrove",
    description: "Terms and conditions for purchasing and using SimpleGrove services.",
    url: "/terms",
  },
};

export const revalidate = 0;

export default async function TermsPage() {
  const cms = await cmsService.getCmsData();
  return <PolicyClientView policy={cms.termsPage} />;
}
