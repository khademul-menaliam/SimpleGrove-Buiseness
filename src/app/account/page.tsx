import React from "react";
import { Metadata } from "next";
import { AccountDashboardClient } from "@/components/account/account-dashboard-client";

export const metadata: Metadata = {
  title: "আমার অ্যাকাউন্ট ও অর্ডার ট্র্যাকিং | SimpleGrove",
  description: "আপনার সক্রিয় অর্ডার ট্র্যাক করুন, পছন্দের তালিকা ও প্রোফাইল ব্যবস্থাপনা করুন।",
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
