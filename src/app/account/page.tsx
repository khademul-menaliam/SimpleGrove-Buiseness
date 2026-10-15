import React from "react";
import { Metadata } from "next";
import { AccountDashboardClient } from "@/components/account/account-dashboard-client";

export const metadata: Metadata = {
  title: "My Account & Orders | SimpleGrove",
  description: "Track your active orders, manage your wishlist, and update your profile.",
  alternates: {
    canonical: "/account",
  },
};

export default function AccountPage() {
  return (
    <div className="min-h-[70vh] bg-surface-subtle">
      <AccountDashboardClient />
    </div>
  );
}
