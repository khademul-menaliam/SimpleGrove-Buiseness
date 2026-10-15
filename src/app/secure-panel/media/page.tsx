import React from "react";
import { Metadata } from "next";
import { MediaView } from "@/components/admin/media-view";

export const metadata: Metadata = {
  title: "Media Library | SimpleGrove Admin",
};

export const revalidate = 0;

export default function MediaPage() {
  return <MediaView />;
}
