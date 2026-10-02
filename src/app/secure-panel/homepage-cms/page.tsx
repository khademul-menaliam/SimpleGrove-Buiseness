import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { HomepageCmsView } from "@/components/admin/homepage-cms-view";

export const metadata: Metadata = {
  title: "Homepage CMS | SimpleGrove Admin",
};

export const revalidate = 0;

export default async function HomepageCmsPage() {
  const cmsData = await cmsService.getCmsData();
  return <HomepageCmsView initialCms={cmsData} />;
}
