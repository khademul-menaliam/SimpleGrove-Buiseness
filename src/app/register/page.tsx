import React from "react";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";

export const metadata = {
  title: "Create Account | SimpleGrove",
  description: "Create a free SimpleGrove account for faster checkout and live order tracking.",
};

export default function RegisterPage() {
  return <AuthSplitShell mode="register" />;
}
