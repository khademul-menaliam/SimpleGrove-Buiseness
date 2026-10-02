import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { PagesCmsView } from "@/components/admin/pages-cms-view";

export const metadata: Metadata = {
  title: "Pages & Policies CMS | SimpleGrove Admin",
};

export const revalidate = 0;

export default async function PagesCmsPage() {
  const cmsData = await cmsService.getCmsData();
  return <PagesCmsView initialCms={cmsData} />;
}
