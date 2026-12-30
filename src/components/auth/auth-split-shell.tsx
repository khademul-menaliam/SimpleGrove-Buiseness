"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck, Truck, CreditCard } from "lucide-react";
import { siteConfig } from "@/config/site";
import { AuthCard } from "./auth-card";

interface AuthSplitShellProps {
  mode: "login" | "register";
}

export function AuthSplitShell({ mode }: AuthSplitShellProps) {
  const router = useRouter();
  const isRegister = mode === "register";

  const highlights = [
    {
      icon: Truck,
      title: "24–48h Dhaka dispatch",
      desc: "Tracked doorstep courier delivery across Bangladesh.",
    },
    {
      icon: CreditCard,
      title: "Cash on Delivery",
      desc: "Inspect your order on arrival and pay with confidence.",
    },
    {
      icon: ShieldCheck,
      title: "7-day replacement",
      desc: "Verified quality with live order tracking and simple returns.",
    },
  ];

  return (
    <div className="min-h-dvh w-full grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left: Quiet Brand Panel (Desktop & Tablet Landscape lg+) */}
      <div className="hidden lg:flex flex-col justify-between bg-[#0f172a] text-white p-6 xl:p-10 border-r border-white/10 min-h-dvh">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center bg-white px-3 py-1.5 rounded-lg hover:opacity-95 transition-opacity"
            aria-label={`${siteConfig.name} Home`}
          >
            <Image
              src={siteConfig.logo.src}
              alt={siteConfig.logo.alt}
              width={siteConfig.logo.width}
              height={siteConfig.logo.height}
              priority
              className="h-9 w-auto object-contain"
            />
          </Link>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white border border-white/15 hover:border-white/30 px-3 py-1.5 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to shop</span>
          </Link>
        </div>

        {/* Center Content */}
        <div className="my-auto py-2 max-w-md">
          <p className="text-xs font-medium text-blue-300 mb-2">
            {isRegister ? "New customer account" : "Customer account"}
          </p>

          <h1 className="text-2xl xl:text-3xl font-semibold leading-snug tracking-tight text-white">
            {isRegister
              ? "Smart living essentials, delivered to your door"
              : "Sign in for faster checkout and live order tracking"}
          </h1>

          <p className="mt-2 text-xs xl:text-sm text-slate-300 leading-relaxed">
            {isRegister
              ? "Create your account to save delivery addresses, follow courier updates, and check out in seconds."
              : "Access your saved wishlist, review past orders, and check out with Cash on Delivery or online payment."}
          </p>

          <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/8 border border-white/10 flex items-center justify-center shrink-0 mt-0.5 text-blue-300">
                    <Icon className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white leading-tight">{item.title}</p>
                    <p className="text-xs text-slate-400 leading-snug mt-0.5">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Support Line */}
        <div className="flex items-center justify-between gap-2 pt-4 border-t border-white/10 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} {siteConfig.name}</span>
          <span>
            Hotline:{" "}
            <a href={`tel:${siteConfig.hotline}`} className="font-medium text-white hover:underline">
              {siteConfig.hotline}
            </a>
          </span>
        </div>
      </div>

      {/* Right: Clean Form Area */}
      <div className="flex flex-col min-h-dvh bg-surface-subtle lg:bg-white">
        {/* Sticky Mobile & Tablet Header (< lg) */}
        <header className="lg:hidden sticky top-0 z-20 h-14 shrink-0 border-b border-border-warm bg-white/95 backdrop-blur-xs px-4 sm:px-6 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center shrink-0" aria-label={`${siteConfig.name} Home`}>
            <Image
              src={siteConfig.logo.src}
              alt={siteConfig.logo.alt}
              width={siteConfig.logo.width}
              height={siteConfig.logo.height}
              priority
              className="h-9 w-auto object-contain object-left"
            />
          </Link>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink border border-border-warm px-3 py-1.5 rounded-lg transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to shop</span>
          </Link>
        </header>

        {/* Vertically Centered Form Container + Legal Note */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 sm:px-8 lg:px-12 lg:py-8">
          <div className="w-full max-w-[420px] bg-white rounded-xl border border-border-warm p-5 sm:p-6 shadow-xs lg:border-0 lg:p-0 lg:shadow-none lg:rounded-none">
            <AuthCard
              defaultMode={mode}
              variant="split"
              onSuccess={() => router.push("/account")}
            />
          </div>

          <p className="mt-4 max-w-[420px] text-center text-xs text-ink-muted leading-relaxed">
            By continuing, you agree to {siteConfig.name}&apos;s{" "}
            <Link href="/terms-and-conditions" className="text-brand hover:underline font-medium">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="text-brand hover:underline font-medium">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
