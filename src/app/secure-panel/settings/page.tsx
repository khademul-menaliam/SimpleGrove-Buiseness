import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { SettingsView } from "@/components/admin/settings-view";

export const metadata: Metadata = {
  title: "Site Settings | SimpleGrove Admin",
};

export const revalidate = 0;

export default async function SettingsPage() {
  const cmsData = await cmsService.getCmsData();
  return <SettingsView initialCms={cmsData} />;
}
