import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PolicyClientView } from "@/components/policies/policy-client-view";

export const metadata: Metadata = {
  title: "শর্তাবলী ও নীতিমালা | SimpleGrove Terms",
  description: "SimpleGrove এর সাথে কেনাকাটার সাধারণ শর্তাবলী ও নীতিমালা।",
};

export const revalidate = 0;

export default async function TermsAndConditionsAliasPage() {
  const cms = await cmsService.getCmsData();
  return <PolicyClientView policy={cms.termsPage} />;
}
