import React from "react";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";

export const metadata = {
  title: "Sign In | SimpleGrove",
  description: "Sign in to your SimpleGrove account to track orders and manage saved addresses.",
};

export default function LoginPage() {
  return <AuthSplitShell mode="login" />;
}
