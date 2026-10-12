import React from "react";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { userService } from "@/services/user-service";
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
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("sg_customer_session")?.value;

  if (sessionCookie) {
    try {
      const parsed = JSON.parse(sessionCookie);
      if (parsed.userId) {
        const user = await userService.getUserById(parsed.userId);
        if (user?.role === "admin") {
          redirect("/secure-panel");
        }
      }
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-[70vh] bg-surface-subtle">
      <AccountDashboardClient />
    </div>
  );
}
