import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { DeliveryPaymentClientView } from "@/components/policies/delivery-payment-client-view";

export const metadata: Metadata = {
  title: "ডেলিভারি ও পেমেন্ট নীতিমালা | SimpleGrove",
  description: "SimpleGrove এর হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি পেমেন্ট শর্তাবলী।",
};

export const revalidate = 0;

export default async function DeliveryPaymentAliasPage() {
  const cms = await cmsService.getCmsData();
  return <DeliveryPaymentClientView cms={cms} />;
}
