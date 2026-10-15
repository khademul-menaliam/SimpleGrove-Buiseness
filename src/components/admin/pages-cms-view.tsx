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
    "contact" | "delivery" | "return" | "terms" | "privacy"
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
          <h2 className="font-headline-sm text-lg font-bold text-primary">Pages & Policies Bilingual CMS</h2>
          <p className="text-xs text-muted-olive mt-0.5">
            Manage static informational pages, contact card wordings, FAQs, and store policies in English and বাংলা.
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title (English)</label>
              <input
                type="text"
                value={cmsData.contactPage.title.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      title: { ...cmsData.contactPage.title, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title (বাংলা - Bengali)</label>
              <input
                type="text"
                value={cmsData.contactPage.title.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      title: { ...cmsData.contactPage.title, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Subtitle (English)</label>
              <textarea
                rows={2}
                value={cmsData.contactPage.subtitle.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      subtitle: { ...cmsData.contactPage.subtitle, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Subtitle (বাংলা - Bengali)</label>
              <textarea
                rows={2}
                value={cmsData.contactPage.subtitle.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      subtitle: { ...cmsData.contactPage.subtitle, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
          </div>

          {/* 4 Contact Cards Wordings Customizer */}
          <div className="pt-4 border-t border-border-warm space-y-4">
            <h4 className="text-xs font-bold text-primary uppercase">4 Contact Cards Dynamic Wordings</h4>

            {/* Card 1: Hotline */}
            <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
              <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">phone_in_talk</span>
                <span>Card 1: Direct Hotline Card Wordings</span>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Badge Tag (EN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineBadge?.en || "Hotline Support"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineBadge: { ...(cmsData.contactPage.hotlineBadge || { en: "", bn: "" }), en: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Badge Tag (BN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineBadge?.bn || "হটলাইন সাপোর্ট"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineBadge: { ...(cmsData.contactPage.hotlineBadge || { en: "", bn: "" }), bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Card Heading (EN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineTitle?.en || "Call Directly"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineTitle: { ...(cmsData.contactPage.hotlineTitle || { en: "", bn: "" }), en: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Card Heading (BN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineTitle?.bn || "সরাসরি কল করুন"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineTitle: { ...(cmsData.contactPage.hotlineTitle || { en: "", bn: "" }), bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Description (EN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineSubtitle?.en || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineSubtitle: { ...(cmsData.contactPage.hotlineSubtitle || { en: "", bn: "" }), en: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Description (BN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineSubtitle?.bn || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineSubtitle: { ...(cmsData.contactPage.hotlineSubtitle || { en: "", bn: "" }), bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Operating Hours Tag (EN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineHours?.en || "9:00 AM - 10:00 PM (Daily)"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineHours: { ...(cmsData.contactPage.hotlineHours || { en: "", bn: "" }), en: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Operating Hours Tag (BN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.hotlineHours?.bn || "সকাল ৯টা - রাত ১০টা (প্রতিদিন)"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          hotlineHours: { ...(cmsData.contactPage.hotlineHours || { en: "", bn: "" }), bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                  />
                </div>
              </div>
            </div>

            {/* Card 2: WhatsApp */}
            <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
              <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-success-leaf">chat</span>
                <span>Card 2: WhatsApp Chat Card Wordings</span>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Heading (EN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.whatsappTitle?.en || "WhatsApp Chat"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          whatsappTitle: { ...(cmsData.contactPage.whatsappTitle || { en: "", bn: "" }), en: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Heading (BN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.whatsappTitle?.bn || "হোয়াটসঅ্যাপ চ্যাট"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          whatsappTitle: { ...(cmsData.contactPage.whatsappTitle || { en: "", bn: "" }), bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Button Text (EN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.whatsappButtonText?.en || "Chat on WhatsApp"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          whatsappButtonText: { ...(cmsData.contactPage.whatsappButtonText || { en: "", bn: "" }), en: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">Button Text (BN)</label>
                  <input
                    type="text"
                    value={cmsData.contactPage.whatsappButtonText?.bn || "হোয়াটসঅ্যাপে চ্যাট করুন"}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        contactPage: {
                          ...cmsData.contactPage,
                          whatsappButtonText: { ...(cmsData.contactPage.whatsappButtonText || { en: "", bn: "" }), bn: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Items */}
          <div className="pt-4 border-t border-border-warm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-primary uppercase">Frequently Asked Questions (FAQs)</h4>
              <button
                type="button"
                onClick={() => {
                  const newFaq = {
                    id: `faq-${Date.now()}`,
                    question: { en: "New Question?", bn: "নতুন প্রশ্ন?" },
                    answer: { en: "Answer details here.", bn: "উত্তর এখানে লিখুন।" },
                  };
                  setCmsData({
                    ...cmsData,
                    contactPage: {
                      ...cmsData.contactPage,
                      faqs: [...cmsData.contactPage.faqs, newFaq],
                    },
                  });
                }}
                className="px-3 py-1 rounded-lg bg-primary text-on-primary text-[11px] font-bold cursor-pointer"
              >
                + Add FAQ
              </button>
            </div>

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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Question (EN)"
                    value={faq.question.en}
                    onChange={(e) => {
                      const updated = [...cmsData.contactPage.faqs];
                      updated[fIdx].question.en = e.target.value;
                      setCmsData({
                        ...cmsData,
                        contactPage: { ...cmsData.contactPage, faqs: updated },
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                  />
                  <input
                    type="text"
                    placeholder="প্রশ্ন (BN)"
                    value={faq.question.bn}
                    onChange={(e) => {
                      const updated = [...cmsData.contactPage.faqs];
                      updated[fIdx].question.bn = e.target.value;
                      setCmsData({
                        ...cmsData,
                        contactPage: { ...cmsData.contactPage, faqs: updated },
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <textarea
                    rows={2}
                    placeholder="Answer (EN)"
                    value={faq.answer.en}
                    onChange={(e) => {
                      const updated = [...cmsData.contactPage.faqs];
                      updated[fIdx].answer.en = e.target.value;
                      setCmsData({
                        ...cmsData,
                        contactPage: { ...cmsData.contactPage, faqs: updated },
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="উত্তর (BN)"
                    value={faq.answer.bn}
                    onChange={(e) => {
                      const updated = [...cmsData.contactPage.faqs];
                      updated[fIdx].answer.bn = e.target.value;
                      setCmsData({
                        ...cmsData,
                        contactPage: { ...cmsData.contactPage, faqs: updated },
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DELIVERY & PAYMENT CMS */}
      {pageCmsSubTab === "delivery" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            Delivery & Payment Policy Setup
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title (English)</label>
              <input
                type="text"
                value={cmsData.deliveryPaymentPage.title.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      title: { ...cmsData.deliveryPaymentPage.title, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Page Title (বাংলা - Bengali)</label>
              <input
                type="text"
                value={cmsData.deliveryPaymentPage.title.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      title: { ...cmsData.deliveryPaymentPage.title, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
          </div>

          {/* Promotion Offer Notice */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-secondary/10 to-bamboo-tan/10 border border-secondary/20 space-y-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[20px]">local_fire_department</span>
              <p className="text-xs font-bold text-primary">Special Delivery / Promotion Offer Notice</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-primary mb-1">Promo Wording (EN)</label>
                <input
                  type="text"
                  placeholder="e.g. Free nationwide delivery on orders with 3+ items or pre-payment!"
                  value={cmsData.deliveryPaymentPage.promoNotice?.en || ""}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      deliveryPaymentPage: {
                        ...cmsData.deliveryPaymentPage,
                        promoNotice: { ...(cmsData.deliveryPaymentPage.promoNotice || { en: "", bn: "" }), en: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-primary mb-1">প্রমোশন টেক্সট (BN)</label>
                <input
                  type="text"
                  placeholder="যেমন: ৩টি বা তার বেশি পণ্য অর্ডারে অথবা প্রি-পেমেন্টে ফ্রি ডেলিভারি!"
                  value={cmsData.deliveryPaymentPage.promoNotice?.bn || ""}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      deliveryPaymentPage: {
                        ...cmsData.deliveryPaymentPage,
                        promoNotice: { ...(cmsData.deliveryPaymentPage.promoNotice || { en: "", bn: "" }), bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                />
              </div>
            </div>
          </div>

          {/* Inside & Outside Dhaka Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-surface-subtle space-y-2">
              <p className="text-xs font-bold text-primary">Inside Dhaka Delivery Timeline</p>
              <input
                type="text"
                placeholder="Timeline (EN - e.g. 24 - 48 Hours)"
                value={cmsData.deliveryPaymentPage.insideDhakaTimeline.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      insideDhakaTimeline: { ...cmsData.deliveryPaymentPage.insideDhakaTimeline, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
              />
              <input
                type="text"
                placeholder="সময় (BN - যেমন: ২৪ - ৪৮ ঘণ্টা)"
                value={cmsData.deliveryPaymentPage.insideDhakaTimeline.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      insideDhakaTimeline: { ...cmsData.deliveryPaymentPage.insideDhakaTimeline, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
              />
            </div>

            <div className="p-4 rounded-xl bg-surface-subtle space-y-2">
              <p className="text-xs font-bold text-primary">Outside Dhaka Delivery Timeline</p>
              <input
                type="text"
                placeholder="Timeline (EN - e.g. 2 - 4 Working Days)"
                value={cmsData.deliveryPaymentPage.outsideDhakaTimeline.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      outsideDhakaTimeline: { ...cmsData.deliveryPaymentPage.outsideDhakaTimeline, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
              />
              <input
                type="text"
                placeholder="সময় (BN - যেমন: ২ - ৪ কর্মদিবস)"
                value={cmsData.deliveryPaymentPage.outsideDhakaTimeline.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    deliveryPaymentPage: {
                      ...cmsData.deliveryPaymentPage,
                      outsideDhakaTimeline: { ...cmsData.deliveryPaymentPage.outsideDhakaTimeline, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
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
                  Add, configure, and customize payment options shown on the delivery and payment page.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const newPm = {
                    id: `pm-${Date.now()}`,
                    icon: "payments",
                    badge: { en: "Fast & Safe", bn: "নিরাপদ ও দ্রুত" },
                    title: { en: "New Payment Method", bn: "নতুন পেমেন্ট মাধ্যম" },
                    content: {
                      en: "Payment description and instructions for customer checkout.",
                      bn: "পেমেন্টের নিয়মাবলী ও নির্দেশনাসমূহ।",
                    },
                    instruction: { en: "Follow payment gateway instructions.", bn: "পেমেন্ট গেটওয়ের নিয়ম মেনে চলুন।" },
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-xl bg-surface-subtle border border-border-warm">
              <div>
                <label className="block text-[11px] font-semibold text-primary mb-1">Section Title (EN)</label>
                <input
                  type="text"
                  value={cmsData.deliveryPaymentPage.paymentMethodsTitle?.en || "Available Payment Methods"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      deliveryPaymentPage: {
                        ...cmsData.deliveryPaymentPage,
                        paymentMethodsTitle: {
                          ...(cmsData.deliveryPaymentPage.paymentMethodsTitle || { en: "", bn: "" }),
                          en: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-primary mb-1">সেকশন শিরোনাম (BN)</label>
                <input
                  type="text"
                  value={cmsData.deliveryPaymentPage.paymentMethodsTitle?.bn || "পেমেন্ট মাধ্যমসমূহ"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      deliveryPaymentPage: {
                        ...cmsData.deliveryPaymentPage,
                        paymentMethodsTitle: {
                          ...(cmsData.deliveryPaymentPage.paymentMethodsTitle || { en: "", bn: "" }),
                          bn: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                />
              </div>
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
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">Icon Symbol</label>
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
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">Badge Text (EN)</label>
                      <input
                        type="text"
                        placeholder="e.g. Most Popular"
                        value={pm.badge?.en || ""}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = {
                            ...updated[pmIdx],
                            badge: { ...(updated[pmIdx].badge || { en: "", bn: "" }), en: e.target.value },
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
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">ব্যাজ টেক্সট (BN)</label>
                      <input
                        type="text"
                        placeholder="e.g. সবচেয়ে জনপ্রিয়"
                        value={pm.badge?.bn || ""}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = {
                            ...updated[pmIdx],
                            badge: { ...(updated[pmIdx].badge || { en: "", bn: "" }), bn: e.target.value },
                          };
                          setCmsData({
                            ...cmsData,
                            deliveryPaymentPage: {
                              ...cmsData.deliveryPaymentPage,
                              paymentMethods: updated,
                            },
                          });
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">Method Title (EN)</label>
                      <input
                        type="text"
                        value={pm.title.en}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = { ...updated[pmIdx], title: { ...updated[pmIdx].title, en: e.target.value } };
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
                    <div>
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">পদ্ধতির নাম (BN)</label>
                      <input
                        type="text"
                        value={pm.title.bn}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = { ...updated[pmIdx], title: { ...updated[pmIdx].title, bn: e.target.value } };
                          setCmsData({
                            ...cmsData,
                            deliveryPaymentPage: {
                              ...cmsData.deliveryPaymentPage,
                              paymentMethods: updated,
                            },
                          });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">Description (EN)</label>
                      <textarea
                        rows={2}
                        value={pm.content.en}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = { ...updated[pmIdx], content: { ...updated[pmIdx].content, en: e.target.value } };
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
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">বিবরণ (BN)</label>
                      <textarea
                        rows={2}
                        value={pm.content.bn}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = { ...updated[pmIdx], content: { ...updated[pmIdx].content, bn: e.target.value } };
                          setCmsData({
                            ...cmsData,
                            deliveryPaymentPage: {
                              ...cmsData.deliveryPaymentPage,
                              paymentMethods: updated,
                            },
                          });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">Instruction / Tip (EN)</label>
                      <input
                        type="text"
                        placeholder="e.g. Have exact cash ready at delivery"
                        value={pm.instruction?.en || ""}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = {
                            ...updated[pmIdx],
                            instruction: { ...(updated[pmIdx].instruction || { en: "", bn: "" }), en: e.target.value },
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
                      <label className="block text-[10px] font-semibold text-primary mb-0.5">নির্দেশনা / টিপ (BN)</label>
                      <input
                        type="text"
                        placeholder="যেমন: ডেলিভারির সময় নির্ধারিত টাকা সাথে রাখুন"
                        value={pm.instruction?.bn || ""}
                        onChange={(e) => {
                          const updated = [...cmsData.deliveryPaymentPage.paymentMethods];
                          updated[pmIdx] = {
                            ...updated[pmIdx],
                            instruction: { ...(updated[pmIdx].instruction || { en: "", bn: "" }), bn: e.target.value },
                          };
                          setCmsData({
                            ...cmsData,
                            deliveryPaymentPage: {
                              ...cmsData.deliveryPaymentPage,
                              paymentMethods: updated,
                            },
                          });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                      />
                    </div>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Page Title (English)</label>
                    <input
                      type="text"
                      value={policy.title.en}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          [policyKey]: { ...policy, title: { ...policy.title, en: e.target.value } },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">Page Title (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={policy.title.bn}
                      onChange={(e) =>
                        setCmsData({
                          ...cmsData,
                          [policyKey]: { ...policy, title: { ...policy.title, bn: e.target.value } },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
                    />
                  </div>
                </div>

                {/* Policy Sections */}
                <div className="space-y-4 pt-2 border-t border-border-warm">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-primary uppercase">Policy Paragraphs</h4>
                    <button
                      type="button"
                      onClick={() => {
                        const newSec = {
                          id: `sec-${Date.now()}`,
                          title: { en: "Section Heading", bn: "অনুচ্ছেদের শিরোনাম" },
                          content: { en: "Policy clause text...", bn: "নীতিমালার বিবরণ..." },
                        };
                        setCmsData({
                          ...cmsData,
                          [policyKey]: { ...policy, sections: [...policy.sections, newSec] },
                        });
                      }}
                      className="px-3 py-1 rounded-lg bg-primary text-on-primary text-[11px] font-bold cursor-pointer"
                    >
                      + Add Paragraph
                    </button>
                  </div>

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

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Heading (EN)"
                          value={sec.title.en}
                          onChange={(e) => {
                            const updated = [...policy.sections];
                            updated[sIdx].title.en = e.target.value;
                            setCmsData({
                              ...cmsData,
                              [policyKey]: { ...policy, sections: updated },
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                        />
                        <input
                          type="text"
                          placeholder="শিরোনাম (BN)"
                          value={sec.title.bn}
                          onChange={(e) => {
                            const updated = [...policy.sections];
                            updated[sIdx].title.bn = e.target.value;
                            setCmsData({
                              ...cmsData,
                              [policyKey]: { ...policy, sections: updated },
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <textarea
                          rows={3}
                          placeholder="Content (EN)"
                          value={sec.content.en}
                          onChange={(e) => {
                            const updated = [...policy.sections];
                            updated[sIdx].content.en = e.target.value;
                            setCmsData({
                              ...cmsData,
                              [policyKey]: { ...policy, sections: updated },
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                        />
                        <textarea
                          rows={3}
                          placeholder="বিবরণ (BN)"
                          value={sec.content.bn}
                          onChange={(e) => {
                            const updated = [...policy.sections];
                            updated[sIdx].content.bn = e.target.value;
                            setCmsData({
                              ...cmsData,
                              [policyKey]: { ...policy, sections: updated },
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
