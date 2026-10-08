import React from "react";
import { Metadata } from "next";
import { userService } from "@/services/user-service";
import { UsersView } from "@/components/admin/users-view";

export const metadata: Metadata = {
  title: "Customer Accounts & Order History | SimpleGrove Admin",
  description: "View and manage registered customers, 1-to-1 phone/email mappings, and user orders.",
};

export const revalidate = 0;

export default async function AdminUsersPage() {
  const customers = await userService.getAllUsersWithStats();
  return <UsersView initialCustomers={customers} />;
}
