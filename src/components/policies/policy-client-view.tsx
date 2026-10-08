"use client";

import React from "react";
import Link from "next/link";
import { PolicyPageConfig } from "@/types/cms";
import { Home } from "lucide-react";

interface PolicyClientViewProps {
  policy: PolicyPageConfig;
}

export function PolicyClientView({ policy }: PolicyClientViewProps) {
  const policyTitle = policy.title.en || (policy.title as unknown as string);
  const policySubtitle = policy.subtitle ? (policy.subtitle.en || (policy.subtitle as unknown as string)) : "";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
      <nav className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-secondary transition-colors flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">
          {policyTitle}
        </span>
      </nav>

      <div className="bg-surface-card rounded-2xl p-6 sm:p-10 border border-border-warm shadow-xs space-y-6 text-on-surface text-sm sm:text-base leading-relaxed">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {policyTitle}
          </h1>
          {policySubtitle && (
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              {policySubtitle}
            </p>
          )}
        </div>

        <div className="space-y-6 divide-y divide-gray-100 pt-2">
          {policy.sections && policy.sections.map((sec, idx) => (
            <div key={sec.id || idx} className="pt-5 first:pt-0">
              <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-2">
                {sec.title.en || (sec.title as unknown as string)}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {sec.content.en || (sec.content as unknown as string)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

