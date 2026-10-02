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
          <div className="p-4 rounded-xl bg-secondary-fixed/30 text-on-secondary-fixed border border-secondary/20 flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary text-[24px] shrink-0">
              local_fire_department
            </span>
            <p className="text-xs sm:text-sm font-semibold">
              {isEn ? dp.promoNotice.en : dp.promoNotice.bn}
            </p>
          </div>
        )}

        {dp.paymentMethods && dp.paymentMethods.length > 0 && (
          <div className="pt-4 border-t border-border-warm space-y-4">
            <h2 className="font-headline-sm text-lg font-bold text-primary">
              {isEn ? dp.paymentMethodsTitle.en : dp.paymentMethodsTitle.bn}
            </h2>
            <div className="space-y-4">
              {dp.paymentMethods.map((pm, idx) => (
                <div key={pm.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm">
                  <h4 className="font-bold text-primary text-sm sm:text-base mb-1">
                    {isEn ? pm.title.en : pm.title.bn}
                  </h4>
                  <p className="text-xs sm:text-sm text-muted-olive">
                    {isEn ? pm.content.en : pm.content.bn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
