"use client";

import React from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";
import { Home, Flame, CreditCard, Info } from "lucide-react";

interface DeliveryPaymentClientViewProps {
  cms?: FullCmsData;
}

export function DeliveryPaymentClientView({ cms = defaultCmsData }: DeliveryPaymentClientViewProps) {
  const dp = cms.deliveryPaymentPage || defaultCmsData.deliveryPaymentPage;
  const site = cms.siteSettings || defaultCmsData.siteSettings;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
      <nav className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-600 transition-colors flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-gray-900 font-semibold">
          {dp.title.en}
        </span>
      </nav>

      <div className="bg-white rounded-2xl p-6 sm:p-10 border border-gray-200 shadow-xs space-y-6 text-gray-700 text-sm sm:text-base leading-relaxed">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          {dp.title.en}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-xl bg-gray-50 border border-gray-200">
            <h3 className="font-bold text-gray-900 text-base mb-1">
              {dp.insideDhakaTitle.en}
            </h3>
            <p className="text-sm text-gray-500">
              Timeline: {dp.insideDhakaTimeline.en}
            </p>
            <p className="font-bold text-emerald-700 mt-2">
              Standard Fee: {formatPrice(site.insideDhakaFee || dp.insideDhakaFee, { locale: "en" })}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-gray-50 border border-gray-200">
            <h3 className="font-bold text-gray-900 text-base mb-1">
              {dp.outsideDhakaTitle.en}
            </h3>
            <p className="text-sm text-gray-500">
              Timeline: {dp.outsideDhakaTimeline.en}
            </p>
            <p className="font-bold text-emerald-700 mt-2">
              Standard Fee: {formatPrice(site.outsideDhakaFee || dp.outsideDhakaFee, { locale: "en" })}
            </p>
          </div>
        </div>

        {dp.promoNotice && (
          <div className="p-5 rounded-2xl bg-emerald-50 text-gray-900 border border-emerald-200 flex items-start sm:items-center gap-3.5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700">
              <Flame className="w-6 h-6 fill-emerald-600 text-emerald-600" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-0.5">
                Special Delivery Offer
              </p>
              <p className="text-xs sm:text-sm font-semibold text-gray-800">
                {dp.promoNotice.en}
              </p>
            </div>
          </div>
        )}

        {dp.paymentMethods && dp.paymentMethods.length > 0 && (
          <div className="pt-6 border-t border-gray-100 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {dp.paymentMethodsTitle.en}
              </h2>
              {dp.paymentMethodsSubtitle && (
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  {dp.paymentMethodsSubtitle.en}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dp.paymentMethods.map((pm, idx) => (
                <div
                  key={pm.id || idx}
                  className="p-5 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col justify-between hover:border-emerald-300 transition-all shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      {pm.badge && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          {pm.badge.en}
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-gray-900 text-base mb-1.5">
                      {pm.title.en}
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {pm.content.en}
                    </p>
                  </div>

                  {pm.instruction && (
                    <div className="mt-4 pt-3 border-t border-gray-200 flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
                      <Info className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{pm.instruction.en}</span>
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

