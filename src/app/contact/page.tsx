import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { ContactClientView } from "@/components/contact/contact-client-view";

export const metadata: Metadata = {
  title: "Contact Us & Customer Support",
  description: "Get in touch with SimpleGrove customer support via Hotline, WhatsApp, and Email for orders, tracking, and product queries.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    type: "website",
    title: "Contact Us & Customer Support | SimpleGrove",
    description: "Get in touch with SimpleGrove support via Hotline, WhatsApp, and Email.",
    url: "/contact",
  },
};

export const revalidate = 0;

export default async function ContactPage() {
  const cmsData = await cmsService.getCmsData();
  return <ContactClientView cms={cmsData} />;
}
