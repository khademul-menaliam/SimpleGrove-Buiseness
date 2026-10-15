"use client";

import React from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { useLanguage } from "@/context/language-context";
import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";

interface DeliveryPaymentClientViewProps {
  cms?: FullCmsData;
}

export function DeliveryPaymentClientView({ cms = defaultCmsData }: DeliveryPaymentClientViewProps) {
  const { isEn, language } = useLanguage();
  const dp = cms.deliveryPaymentPage || defaultCmsData.deliveryPaymentPage;
  const site = cms.siteSettings || defaultCmsData.siteSettings;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <nav className="flex items-center gap-2 text-xs text-muted-olive mb-6">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span>{isEn ? "Home" : "হোম"}</span>
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-primary font-semibold">
          {isEn ? dp.title.en : dp.title.bn}
        </span>
      </nav>

      <div className="bg-surface-card rounded-2xl p-6 sm:p-10 border border-border-warm shadow-sm space-y-6 text-on-surface-variant text-sm sm:text-base leading-relaxed">
        <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary">
          {isEn ? dp.title.en : dp.title.bn}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-xl bg-surface-subtle border border-border-warm">
            <h3 className="font-bold text-primary text-base mb-1">
              {isEn ? dp.insideDhakaTitle.en : dp.insideDhakaTitle.bn}
            </h3>
            <p className="text-sm text-muted-olive">
              {isEn ? `Timeline: ${dp.insideDhakaTimeline.en}` : `সময়: ${dp.insideDhakaTimeline.bn}`}
            </p>
            <p className="font-bold text-primary mt-2">
              {isEn ? "Standard Fee: " : "চার্জ: "}
              {formatPrice(site.insideDhakaFee || dp.insideDhakaFee, { locale: language })}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-surface-subtle border border-border-warm">
            <h3 className="font-bold text-primary text-base mb-1">
              {isEn ? dp.outsideDhakaTitle.en : dp.outsideDhakaTitle.bn}
            </h3>
            <p className="text-sm text-muted-olive">
              {isEn ? `Timeline: ${dp.outsideDhakaTimeline.en}` : `সময়: ${dp.outsideDhakaTimeline.bn}`}
            </p>
            <p className="font-bold text-primary mt-2">
              {isEn ? "Standard Fee: " : "চার্জ: "}
              {formatPrice(site.outsideDhakaFee || dp.outsideDhakaFee, { locale: language })}
            </p>
          </div>
        </div>

        {dp.promoNotice && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-secondary/15 to-bamboo-tan/20 text-on-surface border border-secondary/30 flex items-start sm:items-center gap-3.5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center shrink-0 text-secondary">
              <span className="material-symbols-outlined text-[24px]">
                local_fire_department
              </span>
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary mb-0.5">
                {isEn ? "Special Delivery Offer" : "বিশেষ ডেলিভারি অফার"}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-neutral-800">
                {isEn ? dp.promoNotice.en : dp.promoNotice.bn}
              </p>
            </div>
          </div>
        )}

        {dp.paymentMethods && dp.paymentMethods.length > 0 && (
          <div className="pt-6 border-t border-border-warm space-y-6">
            <div>
              <h2 className="font-headline-sm text-xl font-bold text-primary">
                {isEn ? dp.paymentMethodsTitle.en : dp.paymentMethodsTitle.bn}
              </h2>
              {dp.paymentMethodsSubtitle && (
                <p className="text-xs sm:text-sm text-muted-olive mt-1">
                  {isEn ? dp.paymentMethodsSubtitle.en : dp.paymentMethodsSubtitle.bn}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dp.paymentMethods.map((pm, idx) => (
                <div
                  key={pm.id || idx}
                  className="p-5 rounded-2xl bg-surface-subtle border border-border-warm flex flex-col justify-between hover:border-bamboo-tan/60 transition-all shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[22px]">
                          {pm.icon || "payments"}
                        </span>
                      </div>
                      {pm.badge && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-bamboo-tan/20 text-wood-brown border border-bamboo-tan/30">
                          {isEn ? pm.badge.en : pm.badge.bn}
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-primary text-base mb-1.5">
                      {isEn ? pm.title.en : pm.title.bn}
                    </h4>
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {isEn ? pm.content.en : pm.content.bn}
                    </p>
                  </div>

                  {pm.instruction && (
                    <div className="mt-4 pt-3 border-t border-border-warm/60 flex items-center gap-1.5 text-[11px] font-medium text-muted-olive">
                      <span className="material-symbols-outlined text-[15px] text-primary">info</span>
                      <span>{isEn ? pm.instruction.en : pm.instruction.bn}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
