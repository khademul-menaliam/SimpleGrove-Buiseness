import React from "react";
import { Metadata } from "next";
import { AccountDashboardClient } from "@/components/account/account-dashboard-client";

export const metadata: Metadata = {
  title: "My Account & Order History",
  description: "Track your active orders, view past shipments, manage your wishlist, and update your profile.",
  alternates: {
    canonical: "/account",
  },
  openGraph: {
    type: "website",
    title: "My Account & Order History | SimpleGrove",
    description: "Track your active orders and manage your profile.",
    url: "/account",
  },
};

export default function AccountPage() {
  return (
    <div className="min-h-[70vh] bg-surface-subtle">
      <AccountDashboardClient />
    </div>
  );
}
