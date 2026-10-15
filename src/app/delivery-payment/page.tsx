import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { DeliveryPaymentClientView } from "@/components/policies/delivery-payment-client-view";

export const metadata: Metadata = {
  title: "Delivery & Payment Guide",
  description: "SimpleGrove nationwide doorstep delivery timeline, fees, and secure payment methods.",
  alternates: {
    canonical: "/delivery-payment",
  },
  openGraph: {
    type: "website",
    title: "Delivery & Payment Guide | SimpleGrove",
    description: "SimpleGrove nationwide doorstep delivery timeline, fees, and secure payment methods.",
    url: "/delivery-payment",
  },
};

export const revalidate = 0;

export default async function DeliveryPaymentAliasPage() {
  const cms = await cmsService.getCmsData();
  return <DeliveryPaymentClientView cms={cms} />;
}
