import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { ContactClientView } from "@/components/contact/contact-client-view";

export const metadata: Metadata = {
  title: "যোগাযোগ ও কাস্টমার সাপোর্ট | SimpleGrove Bangladesh",
  description: "সিম্পলগ্রোভ কাস্টমার সাপোর্ট। হটলাইন, হোয়াটসঅ্যাপ ও লাইভ সাপোর্টের মাধ্যমে যেকোনো প্রশ্নের দ্রুত সমাধান পান।",
};

export const revalidate = 0;

export default async function ContactPage() {
  const cmsData = await cmsService.getCmsData();
  return <ContactClientView cms={cmsData} />;
}
