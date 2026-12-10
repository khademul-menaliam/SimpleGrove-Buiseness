import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { userService } from "@/services/user-service";
import { getSessionFromCookies } from "@/lib/session";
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

export default async function AccountPage() {
  const session = await getSessionFromCookies();

  if (session?.userId) {
    const user = await userService.getUserById(session.userId);
    if (user?.role === "admin") {
      redirect("/secure-panel");
    }
  }

  return (
    <div className="min-h-[70vh] bg-surface-subtle">
      <AccountDashboardClient />
    </div>
  );
}
