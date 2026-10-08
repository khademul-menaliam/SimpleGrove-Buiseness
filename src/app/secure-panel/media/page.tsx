import React from "react";
import { Metadata } from "next";
import { mediaService } from "@/services/media-service";
import { MediaView } from "@/components/admin/media-view";

export const metadata: Metadata = {
  title: "Media Library | SimpleGrove Admin",
};

export const revalidate = 0;

export default async function MediaPage() {
  const assets = await mediaService.getAllMedia();
  return <MediaView initialAssets={assets} />;
}
