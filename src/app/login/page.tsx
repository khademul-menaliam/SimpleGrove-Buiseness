import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";

export const metadata = {
  title: "Sign In | SimpleGrove",
  description: "Sign in to your SimpleGrove account to track orders and manage saved addresses.",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center py-4 px-3 sm:px-6">
      <div className="w-full max-w-[420px] mb-2.5">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink-muted hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </Link>
      </div>
      <AuthCard defaultMode="login" />
    </div>
  );
}
