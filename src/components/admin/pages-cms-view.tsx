"use client";

import React, { useState } from "react";
import { FullCmsData } from "@/types/cms";
import { useAdmin } from "./admin-context";

interface PagesCmsViewProps {
  initialCms: FullCmsData;
}

export function PagesCmsView({ initialCms }: PagesCmsViewProps) {
  const { showNotification } = useAdmin();
  const [cmsData, setCmsData] = useState<FullCmsData>(initialCms);
  const [pageCmsSubTab, setPageCmsSubTab] = useState<
    "contact" | "delivery" | "return" | "terms" | "privacy" | "notfound"
  >("contact");
  const [isSavingCms, setIsSavingCms] = useState(false);

  const handleSaveCms = async (updatedData?: FullCmsData) => {
    setIsSavingCms(true);
    const payload = updatedData || cmsData;

    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        setCmsData(data.data);
        showNotification("success", "Pages & Policies CMS content saved successfully!");
      } else {
        showNotification("error", data.error || "Failed to save CMS settings.");
      }
    } catch {
      showNotification("error", "Network error while saving CMS data.");
    } finally {
      setIsSavingCms(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
        <div>
          <h2 className="font-headline-sm text-lg font-bold text-primary">Pages & Policies CMS</h2>
          <p className="text-xs text-muted-olive mt-0.5">
            Manage static informational pages, contact card wordings, FAQs, store policies, and 404 error page.
          </p>
        </div>

        <button
          onClick={() => handleSaveCms()}
          disabled={isSavingCms}
          className="px-4 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto disabled:opacity-50"
        >
          {isSavingCms ? (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="material-symbols-outlined text-[16px]">save</span>
          )}
          <span>Save All Pages</span>
        </button>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { key: "contact", label: "Contact Us & FAQs" },
          { key: "delivery", label: "Delivery & Payment" },
          { key: "return", label: "Return & Refund" },
          { key: "terms", label: "Terms & Conditions" },
          { key: "privacy", label: "Privacy Policy" },
          { key: "notfound", label: "404 Error Page" },
        ].map((sub) => (
          <button
            key={sub.key}
            onClick={() => setPageCmsSubTab(sub.key as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              pageCmsSubTab === sub.key
                ? "bg-primary text-on-primary shadow-xs"
                : "bg-surface-card border border-border-warm text-primary hover:bg-surface-warm"
            }`}
          >
            {sub.label}
          </button>
        ))}
      </div>

      {/* CONTACT PAGE CMS */}
      {pageCmsSubTab === "contact" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            Contact Page Content, Card Wordings & FAQs
          </h3>

          {/* Main Header texts */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title</label>
              <input
                type="text"
                value={cmsData.contactPage.title.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      title: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold focus:outline-hidden focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Subtitle / Overview Description</label>
              <textarea
                rows={2}
                value={cmsData.contactPage.subtitle.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      subtitle: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Contact Cards Wordings Customizer */}
          <div className="pt-4 border-t border-border-warm space-y-4">
            <h4 className="text-xs font-bold text-primary uppercase">Contact Cards Dynamic Wordings</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: Hotline */}
              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">phone_in_talk</span>
                  <span>Direct Hotline Card</span>
                </p>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Badge Tag</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineBadge?.en || "Hotline Support"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineBadge: { en: e.target.value, bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Card Heading</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineTitle?.en || "Call Directly"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineTitle: { en: e.target.value, bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Description</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineSubtitle?.en || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineSubtitle: { en: e.target.value, bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Operating Hours Tag</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineHours?.en || "9:00 AM - 10:00 PM (Daily)"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineHours: { en: e.target.value, bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>
              </div>

              {/* Card 2: WhatsApp */}
              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-success-leaf">chat</span>
                  <span>WhatsApp Chat Card</span>
                </p>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Heading</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.whatsappTitle?.en || "WhatsApp Chat"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          whatsappTitle: { en: e.target.value, bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Button Text</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.whatsappButtonText?.en || "Chat on WhatsApp"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          whatsappButtonText: { en: e.target.value, bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Items */}
          <div className="pt-4 border-t border-border-warm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-primary uppercase">Frequently Asked Questions (FAQs)</h4>
                <p className="text-[11px] text-muted-olive">Common questions & answers displayed on the contact page.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newFaq = {
                    id: `faq-${Date.now()}`,
                    question: { en: "New Question?", bn: "New Question?" },
                    answer: { en: "Answer details here.", bn: "Answer details here." },
                  };
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      faqs: [...cmsData.contactPage.faqs, newFaq],
                    },
                  });
                }}
                className="px-3 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">add</span>
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-3">
              {cmsData.contactPage.faqs.map((faq, fIdx) => (
                <div key={faq.id || fIdx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-primary">FAQ #{fIdx + 1}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = cmsData.contactPage.faqs.filter((_, i) => i !== fIdx);
                        setCmsData({
                          ...cmsData,
                          contactPage: { ...cmsData.contactPage, faqs: updated },
                        });
                      }}
                      className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Question</label>
                    <input
                      type="text"
                      placeholder="e.g. How long does standard delivery take?"
                      value={faq.question.en}
                      onChange={(e) => {
                        const updated = [...cmsData.contactPage.faqs];
                        updated[fIdx].question = { en: e.target.value, bn: e.target.value };
                        setCmsData({
                          ...cmsData,
                          contactPage: { ...cmsData.contactPage, faqs: updated },
                        });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Answer</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Standard delivery takes 24-48 hours inside Dhaka and 2-4 working days outside Dhaka."
                      value={faq.answer.en}
                      onChange={(e) => {
                        const updated = [...cmsData.contactPage.faqs];
                        updated[fIdx].answer = { en: e.target.value, bn: e.target.value };
                        setCmsData({
                          ...cmsData,
                          contactPage: { ...cmsData.contactPage, faqs: updated },
                        });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DELIVERY & PAYMENT CMS */}
      {pageCmsSubTab === "delivery" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            Delivery & Payment Policy Setup
          </h3>

          <div>
            <label className="block text-xs font-bold text-primary mb-1">Page Title</label>
            <input
              type="text"
              value={cmsData.deliveryPaymentPage.title.en}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  deliveryPaymentPage: {
                    ...cmsData.deliveryPaymentPage,
                    title: { en: e.target.value, bn: e.target.value },
                  },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
            />
          </div>

          {/* Promotion Offer Notice */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-secondary/10 to-bamboo-tan/10 border border-secondary/20 space-y-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[20px]">local_fire_department</span>
              <p className="text-xs font-bold text-primary">Special Delivery / Promotion Offer Notice</p>
            </div>
            <div>
              <input
                type="text"
                placeholder="e.g. Free nationwide delivery on orders with 3+ items or pre-payment!"
                value={cmsData.deliveryPaymentPage.promoNotice?.en || ""}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      promoNotice: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-border-warm bg-white text-xs"
              />
            </div>
          </div>

          {/* Inside & Outside Dhaka Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
              <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-primary">location_city</span>
                <span>Inside Dhaka Delivery Timeline</span>
              </p>
              <input
                type="text"
                placeholder="e.g. 24 - 48 Hours"
                value={cmsData.deliveryPaymentPage.insideDhakaTimeline.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      insideDhakaTimeline: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-border-warm bg-white text-xs font-medium"
              />
            </div>

            <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-2">
              <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-primary">local_shipping</span>
                <span>Outside Dhaka Delivery Timeline</span>
              </p>
              <input
                type="text"
                placeholder="e.g. 2 - 4 Working Days"
                value={cmsData.deliveryPaymentPage.outsideDhakaTimeline.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      outsideDhakaTimeline: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-border-warm bg-white text-xs font-medium"
              />
            </div>
          </div>

          {/* Payment Methods Manager */}
          <div className="pt-4 border-t border-border-warm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-primary uppercase tracking-wider">
                  Available Payment Methods ({cmsData.deliveryPaymentPage.paymentMethods?.length || 0})
                </h4>
                <p className="text-[11px] text-muted-olive">
                  Add and customize payment options shown on the delivery and payment policy page.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const newPm = {
                    id: `pm-${Date.now()}`,
                    icon: "payments",
                    badge: { en: "Fast & Safe", bn: "Fast & Safe" },
                    title: { en: "New Payment Method", bn: "New Payment Method" },
                    content: {
                      en: "Payment description and instructions for customer checkout.",
                      bn: "Payment description and instructions for customer checkout.",
                    },
                    instruction: { en: "Follow payment gateway instructions.", bn: "Follow payment gateway instructions." },
                  };
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      paymentMethods: [...(cmsData.deliveryPaymentPage.paymentMethods || []), newPm],
                    },
                  });
                }}
                className="px-3 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep flex items-center gap-1 cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Add Payment Method</span>
              </button>
            </div>

            {/* Payment Section Titles */}
            <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm">
              <label className="block text-[11px] font-semibold text-primary mb-1">Section Title</label>
              <input
                type="text"
                value={cmsData.deliveryPaymentPage.paymentMethodsTitle?.en || "Available Payment Methods"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      paymentMethodsTitle: {
                        en: e.target.value,
                        bn: e.target.value,
                      },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-border-warm bg-white text-xs font-semibold"
              />
            </div>

            {/* Payment Methods List */}
            <div className="space-y-4">
              {(cmsData.deliveryPaymentPage.paymentMethods || []).map((pm, pmIdx) => (
                <div key={pm.id || pmIdx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[20px] text-primary">
                        {pm.icon || "payments"}
                      </span>
                      <span className="text-xs font-bold text-primary">
                        Payment Method #{pmIdx + 1}: {pm.title.en}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = cmsData.deliveryPaymentPage.paymentMethods.filter((_, i) => i !== pmIdx);
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            paymentMethods: updated,
                          },
                        });
                      }}
                      className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">Icon Symbol (Material Icon)</label>
                      <input
                        type="text"
                        placeholder="e.g. payments, account_balance_wallet, credit_card"
                        value={pm.icon || ""}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = { ...updated[pmIdx], icon: e.target.value };
                          setCmsData({
                            ...cmsData,
                            deliveryPaymentPage: {
                              ...cmsData.deliveryPaymentPage,
                              paymentMethods: updated,
                            },
                          });
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">Badge Text</label>
                      <input
                        type="text"
                        placeholder="e.g. Most Popular"
                        value={pm.badge?.en || ""}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = {
                            ...updated[pmIdx],
                            badge: { en: e.target.value, bn: e.target.value },
                          };
                          setCmsData({
                            ...cmsData,
                            deliveryPaymentPage: {
                              ...cmsData.deliveryPaymentPage,
                              paymentMethods: updated,
                            },
                          });
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">Method Title</label>
                      <input
                        type="text"
                        value={pm.title.en}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = {
                            ...updated[pmIdx],
                            title: { en: e.target.value, bn: e.target.value },
                          };
                          setCmsData({
                            ...cmsData,
                            deliveryPaymentPage: {
                              ...cmsData.deliveryPaymentPage,
                              paymentMethods: updated,
                            },
                          });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-primary mb-0.5">Description</label>
                    <textarea
                      rows={2}
                      value={pm.content.en}
                      onChange={(e) => {
                        const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                        updated[pmIdx] = {
                          ...updated[pmIdx],
                          content: { en: e.target.value, bn: e.target.value },
                        };
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            paymentMethods: updated,
                          },
                        });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-primary mb-0.5">Instruction / Tip</label>
                    <input
                      type="text"
                      placeholder="e.g. Have exact cash ready at delivery"
                      value={pm.instruction?.en || ""}
                      onChange={(e) => {
                        const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                        updated[pmIdx] = {
                          ...updated[pmIdx],
                          instruction: { en: e.target.value, bn: e.target.value },
                        };
                        setCmsData({
                          ...cmsData,
                          deliveryPaymentPage: {
                            ...cmsData.deliveryPaymentPage,
                            paymentMethods: updated,
                          },
                        });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RETURN, TERMS, PRIVACY POLICIES */}
      {(pageCmsSubTab === "return" || pageCmsSubTab === "terms" || pageCmsSubTab === "privacy") && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          {(() => {
            const policyKey =
              pageCmsSubTab === "return"
                ? "returnRefundPage"
                : pageCmsSubTab === "terms"
                ? "termsPage"
                : "privacyPage";
            const policy = cmsData[policyKey];

            return (
              <>
                <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
                  {pageCmsSubTab === "return"
                    ? "Return & Refund Policy Content"
                    : pageCmsSubTab === "terms"
                    ? "Terms & Conditions Content"
                    : "Privacy Policy Content"}
                </h3>

                <div>
                  <label className="block text-xs font-bold text-primary mb-1">Page Title</label>
                  <input
                    type="text"
                    value={policy.title.en}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        [policyKey]: { ...policy, title: { en: e.target.value, bn: e.target.value } },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
                  />
                </div>

                {/* Policy Sections */}
                <div className="space-y-4 pt-2 border-t border-border-warm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-primary uppercase">Policy Paragraphs</h4>
                      <p className="text-[11px] text-muted-olive">Configure the individual clauses and paragraphs.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newSec = {
                          id: `sec-${Date.now()}`,
                          title: { en: "Section Heading", bn: "Section Heading" },
                          content: { en: "Policy clause text...", bn: "Policy clause text..." },
                        };
                        setCmsData({
                          ...cmsData,
                          [policyKey]: { ...policy, sections: [...policy.sections, newSec] },
                        });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">add</span>
                      <span>Add Paragraph</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {policy.sections.map((sec, sIdx) => (
                      <div key={sec.id || sIdx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-primary">Paragraph #{sIdx + 1}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = policy.sections.filter((_, i) => i !== sIdx);
                              setCmsData({
                                ...cmsData,
                                [policyKey]: { ...policy, sections: updated },
                              });
                            }}
                            className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Heading</label>
                          <input
                            type="text"
                            placeholder="e.g. 7-Day Return Window"
                            value={sec.title.en}
                            onChange={(e) => {
                              const updated = [...policy.sections];
                              updated[sIdx].title = { en: e.target.value, bn: e.target.value };
                              setCmsData({
                                ...cmsData,
                                [policyKey]: { ...policy, sections: updated },
                              });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-primary mb-1">Content</label>
                          <textarea
                            rows={3}
                            placeholder="Detailed policy text..."
                            value={sec.content.en}
                            onChange={(e) => {
                              const updated = [...policy.sections];
                              updated[sIdx].content = { en: e.target.value, bn: e.target.value };
                              setCmsData({
                                ...cmsData,
                                [policyKey]: { ...policy, sections: updated },
                              });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* 404 NOT FOUND PAGE CMS */}
      {pageCmsSubTab === "notfound" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-border-warm pb-3">
            <div>
              <h3 className="font-headline-sm text-base font-bold text-primary">
                404 Not Found Page Configuration
              </h3>
              <p className="text-xs text-muted-olive mt-0.5">
                Customize what customers see when they land on an invalid, expired, or deleted URL.
              </p>
            </div>
            <a
              href="/404"
              target="_blank"
              className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
            >
              <span>Preview 404 Page</span>
              <span className="material-symbols-outlined text-[15px]">open_in_new</span>
            </a>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Badge Tag</label>
              <input
                type="text"
                value={cmsData.notFoundPage?.badge?.en || "404 - PAGE NOT FOUND"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    notFoundPage: {
                      ...(cmsData.notFoundPage || {
                        badge: { en: "", bn: "" },
                        title: { en: "", bn: "" },
                        subtitle: { en: "", bn: "" },
                        primaryButtonText: { en: "", bn: "" },
                        primaryButtonLink: "/",
                        secondaryButtonText: { en: "", bn: "" },
                        secondaryButtonLink: "/shop",
                      }),
                      badge: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold text-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Main Heading</label>
              <input
                type="text"
                value={cmsData.notFoundPage?.title?.en || "Oops! We couldn't find that page."}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    notFoundPage: {
                      ...(cmsData.notFoundPage || {
                        badge: { en: "", bn: "" },
                        title: { en: "", bn: "" },
                        subtitle: { en: "", bn: "" },
                        primaryButtonText: { en: "", bn: "" },
                        primaryButtonLink: "/",
                        secondaryButtonText: { en: "", bn: "" },
                        secondaryButtonLink: "/shop",
                      }),
                      title: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold text-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Sub-heading Description</label>
              <textarea
                rows={3}
                value={cmsData.notFoundPage?.subtitle?.en || "The product or page you are looking for might have been moved or removed."}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    notFoundPage: {
                      ...(cmsData.notFoundPage || {
                        badge: { en: "", bn: "" },
                        title: { en: "", bn: "" },
                        subtitle: { en: "", bn: "" },
                        primaryButtonText: { en: "", bn: "" },
                        primaryButtonLink: "/",
                        secondaryButtonText: { en: "", bn: "" },
                        secondaryButtonLink: "/shop",
                      }),
                      subtitle: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs text-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border-warm">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Primary Button Label</label>
                <input
                  type="text"
                  value={cmsData.notFoundPage?.primaryButtonText?.en || "Back to Home"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      notFoundPage: {
                        ...(cmsData.notFoundPage || {
                          badge: { en: "", bn: "" },
                          title: { en: "", bn: "" },
                          subtitle: { en: "", bn: "" },
                          primaryButtonText: { en: "", bn: "" },
                          primaryButtonLink: "/",
                          secondaryButtonText: { en: "", bn: "" },
                          secondaryButtonLink: "/shop",
                        }),
                        primaryButtonText: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs text-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">Primary Button URL</label>
                <input
                  type="text"
                  value={cmsData.notFoundPage?.primaryButtonLink || "/"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      notFoundPage: {
                        ...(cmsData.notFoundPage || {
                          badge: { en: "", bn: "" },
                          title: { en: "", bn: "" },
                          subtitle: { en: "", bn: "" },
                          primaryButtonText: { en: "", bn: "" },
                          primaryButtonLink: "/",
                          secondaryButtonText: { en: "", bn: "" },
                          secondaryButtonLink: "/shop",
                        }),
                        primaryButtonLink: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs text-primary font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Secondary Button Label</label>
                <input
                  type="text"
                  value={cmsData.notFoundPage?.secondaryButtonText?.en || "Explore Shop"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      notFoundPage: {
                        ...(cmsData.notFoundPage || {
                          badge: { en: "", bn: "" },
                          title: { en: "", bn: "" },
                          subtitle: { en: "", bn: "" },
                          primaryButtonText: { en: "", bn: "" },
                          primaryButtonLink: "/",
                          secondaryButtonText: { en: "", bn: "" },
                          secondaryButtonLink: "/shop",
                        }),
                        secondaryButtonText: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs text-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">Secondary Button URL</label>
                <input
                  type="text"
                  value={cmsData.notFoundPage?.secondaryButtonLink || "/shop"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      notFoundPage: {
                        ...(cmsData.notFoundPage || {
                          badge: { en: "", bn: "" },
                          title: { en: "", bn: "" },
                          subtitle: { en: "", bn: "" },
                          primaryButtonText: { en: "", bn: "" },
                          primaryButtonLink: "/",
                          secondaryButtonText: { en: "", bn: "" },
                          secondaryButtonLink: "/shop",
                        }),
                        secondaryButtonLink: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs text-primary font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
