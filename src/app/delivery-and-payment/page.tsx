import React from "react";
import { Metadata } from "next";
import { cmsService } from "@/services/cms-service";
import { DeliveryPaymentClientView } from "@/components/policies/delivery-payment-client-view";

export const metadata: Metadata = {
  title: "Delivery & Payment Guide",
  description: "SimpleGrove nationwide doorstep delivery timeline, fees (Inside Dhaka ৳80, Outside Dhaka ৳150), and cash on delivery payment methods.",
  alternates: {
    canonical: "/delivery-and-payment",
  },
  openGraph: {
    type: "website",
    title: "Delivery & Payment Guide | SimpleGrove",
    description: "SimpleGrove nationwide doorstep delivery timeline, fees, and secure payment methods.",
    url: "/delivery-and-payment",
  },
};

export const revalidate = 0;

export default async function DeliveryAndPaymentPage() {
  const cms = await cmsService.getCmsData();
  return <DeliveryPaymentClientView cms={cms} />;
}
